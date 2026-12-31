package com.amyelitesuite

import android.content.Context
import android.app.KeyguardManager
import android.os.Build
import java.security.MessageDigest
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.Signature
import java.security.spec.ECGenParameterSpec
import java.util.concurrent.TimeUnit

internal class ExnessPilotCooldown(val code:String,val retryAfterMs:Long):java.io.IOException(code)

/** Isolated demo-beta transport. Exness credentials never enter Android. */
internal class ExnessPilotDeviceClient(private val context: Context) {
    private val prefs=context.getSharedPreferences("exness_pilot_device", Context.MODE_PRIVATE)
    private val alias="amy.exness.demo.pilot.device.v1"
    private val confirmAlias="amy.exness.demo.pilot.confirm.v3"
    private val store=KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    private val http=OkHttpClient.Builder().followRedirects(false).followSslRedirects(false)
        .retryOnConnectionFailure(false).connectTimeout(15,TimeUnit.SECONDS)
        .readTimeout(25,TimeUnit.SECONDS).callTimeout(30,TimeUnit.SECONDS).build()
    private val origin="https://amy-exness-demo-private-pilot.suhaimitoamy.workers.dev"
    private fun request(path:String,json:JSONObject):JSONObject {
        require(path in setOf("/device/pair","/device/challenge","/demo/overview","/demo/quote","/demo/capabilities","/demo/prepare","/demo/confirm","/demo/status","/demo/cancel","/demo/terminal/positions","/demo/terminal/candles","/demo/terminal/history","/demo/close/prepare","/demo/close/confirm","/demo/terminal/quote"))
        val req=Request.Builder().url(origin+path).post(json.toString().toRequestBody("application/json".toMediaType())).build()
        http.newCall(req).execute().use { r ->
            val source=r.body?.source() ?: throw ExnessDemoFailure("PILOT_NO_RESPONSE")
            if(source.request(32769)) throw ExnessDemoFailure("PILOT_INVALID_RESPONSE")
            val result=runCatching { JSONObject(source.readUtf8()) }.getOrElse { throw ExnessDemoFailure("PILOT_INVALID_RESPONSE") }
            if(!r.isSuccessful||result.opt("ok")!=true){val retry=result.optLong("retryAfterMs",-1L);if(r.code==429&&retry>=0)throw ExnessPilotCooldown(result.optString("code","PILOT_FAILED"),retry);if(path=="/demo/terminal/candles"&&r.code==400&&result.optString("code")=="BAD_REQUEST"&&(result.opt("ok")!=false||result.opt("code")!="BAD_REQUEST"))throw ExnessDemoFailure("PILOT_INVALID_RESPONSE",r.code);throw ExnessDemoFailure(result.optString("code","PILOT_FAILED"),r.code)}
            return result
        }
    }
    private fun key() : KeyStore.PrivateKeyEntry {
        if(!store.containsAlias(alias)){
            KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC,"AndroidKeyStore").apply{
                initialize(KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY)
                    .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                    .setDigests(KeyProperties.DIGEST_SHA256).build())
                generateKeyPair()
            }
        }
        return store.getEntry(alias,null) as KeyStore.PrivateKeyEntry
    }
    fun pair(code:String){
        require(code.matches(Regex("[A-Za-z0-9_-]{32}")))
        val publicKey=Base64.encodeToString(key().certificate.publicKey.encoded,Base64.NO_WRAP)
        val pairInput=JSONObject().put("code",code).put("publicKey",publicKey)
        val confirmation=runCatching{confirmationKey(true)}.getOrNull()
        if(confirmation!=null)pairInput.put("confirmationPublicKey",Base64.encodeToString(confirmation.certificate.publicKey.encoded,Base64.NO_WRAP))
        val result=request("/device/pair",pairInput)
        val device=result.getString("deviceId");val accountBinding=result.getString("accountBinding")
        require(device.matches(Regex("[A-Za-z0-9_-]{32}"))&&accountBinding.matches(Regex("[A-Za-z0-9_-]{32}")))
        check(prefs.edit().putString("deviceId",device).putString("accountBinding",accountBinding).commit())
    }
    fun paired():Boolean = store.containsAlias(alias)&&prefs.contains("deviceId")&&prefs.contains("accountBinding")
    fun overview():JSONObject = signedRead("/demo/overview")
    fun quote():JSONObject = signedRead("/demo/quote")
    fun forgetPairing(){prefs.edit().clear().commit();if(store.containsAlias(alias))store.deleteEntry(alias);if(store.containsAlias(confirmAlias))store.deleteEntry(confirmAlias)}
    private fun signedRead(path:String):JSONObject {
        require(path in setOf("/demo/overview","/demo/quote")&&paired())
        val device=prefs.getString("deviceId",null)!!;val accountBinding=prefs.getString("accountBinding",null)!!
        val challenge=request("/device/challenge",JSONObject().put("deviceId",device).put("path",path))
        val nonce=challenge.getString("nonce");val expires=challenge.getLong("expires")
        require(nonce.matches(Regex("[A-Za-z0-9_-]{32}"))&&expires>0)
        // Explicit JSON encoding matching Worker; escaped slashes are canonicalized.
        val payload=JSONObject().put("v",1).put("deviceId",device).put("accountBinding",accountBinding).put("method","POST")
            .put("path",path).put("nonce",nonce).put("expires",expires)
            .put("bodyHash","47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU").toString().replace("\\/","/")
        val signature=Signature.getInstance("SHA256withECDSA").apply{initSign(key().privateKey);update(payload.toByteArray(Charsets.UTF_8))}.sign()
        val result=request(path,JSONObject().put("deviceId",device).put("nonce",nonce)
            .put("signature",Base64.encodeToString(derToRaw(signature),Base64.NO_WRAP)))
        require(result.opt("isDemo")==true&&result.opt("tradeEnabled")==false)
        return result
    }
    private fun confirmationKey(create:Boolean=false):KeyStore.PrivateKeyEntry? {
        if(Build.VERSION.SDK_INT<30||!context.getSystemService(KeyguardManager::class.java).isDeviceSecure)return null
        if(!store.containsAlias(confirmAlias)&&create){
            KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC,"AndroidKeyStore").apply{
                initialize(KeyGenParameterSpec.Builder(confirmAlias,KeyProperties.PURPOSE_SIGN)
                    .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                    .setDigests(KeyProperties.DIGEST_SHA256)
                    .setUserAuthenticationRequired(true)
                    .setUserAuthenticationParameters(0,KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL)
                    .build())
                generateKeyPair()
            }
        }
        return store.getEntry(confirmAlias,null) as? KeyStore.PrivateKeyEntry
    }
    fun canConfirm():Boolean=runCatching{confirmationKey()!=null}.getOrDefault(false)
    fun confirmationSignature():Signature=Signature.getInstance("SHA256withECDSA").apply{
        initSign(confirmationKey()?.privateKey?:throw ExnessDemoFailure("DEVICE_AUTH_UNAVAILABLE"))
    }
    private fun canonical(data:JSONObject)=data.toString().replace("\\/","/")
    fun capabilities():JSONObject=signedAction("/demo/capabilities",JSONObject()).also{
        require(it.opt("isDemo")==true&&it.getInt("contractVersion")==3)
    }
    fun sharedQuote():JSONObject=terminalRead("/demo/terminal/quote",JSONObject())
    fun positions():JSONObject=terminalRead("/demo/terminal/positions",JSONObject())
    fun candles(tf:String):JSONObject {
        require(tf in setOf("M1","M5","M15","M30","H1","H4"))
        return terminalRead("/demo/terminal/candles",JSONObject().put("timeframe",tf))
    }
    fun candlesBoth(tf:String):JSONObject{
        require(tf in EXNESS_BOTH_TF)
        return terminalRead("/demo/terminal/candles",JSONObject().put("timeframe",tf).put("priceSide","both"),true)
    }
    fun history(cursor:String?):JSONObject=terminalRead("/demo/terminal/history",JSONObject().apply{if(cursor!=null)put("cursor",cursor)})
    private fun terminalRead(path:String,body:JSONObject,allowBothUnsupported:Boolean=false):JSONObject=signedAction(path,body,allowBothUnsupported=allowBothUnsupported).also{if(path in setOf("/demo/terminal/candles","/demo/terminal/positions","/demo/terminal/history")&&it.opt("isDemo")!=true)throw ExnessDemoFailure("NOT_DEMO");require(it.opt("isDemo")==true)}
    fun prepare(side:String):JSONObject {
        require(side in setOf("buy","sell")&&canConfirm())
        return signedAction("/demo/prepare",JSONObject().put("side",side).put("volume","0.01")).also{
            require(it.getString("side")==side&&it.getString("instrument")=="XAUUSD"&&it.getString("volume")=="0.01")
            require(it.getString("maskedAccount").matches(Regex("••••[0-9]{4}")))
            require(it.getString("priceTolerance")=="0"&&it.getLong("expires")>System.currentTimeMillis())
            for(k in listOf("bid","ask","marginEstimate"))require(it.getString(k).matches(Regex("[0-9]+(\\.[0-9]{1,8})?")))
            for(k in listOf("id","nonce"))require(it.getString(k).matches(Regex("[A-Za-z0-9_-]{32}")))
        }
    }
    fun prepareClose(positionId:String):JSONObject {
        require(positionId.matches(Regex("[1-9][0-9]{0,19}"))&&canConfirm())
        return signedAction("/demo/close/prepare",JSONObject().put("positionId",positionId)).also{
            require(it.optString("kind")=="close"&&it.optString("instrument")=="XAUUSD"&&it.optString("positionId")==positionId&&it.optString("volume")=="0.01"&&it.optString("direction") in setOf("buy","sell")&&it.getLong("expires")>System.currentTimeMillis())
            for(k in listOf("id","nonce"))require(it.optString(k).matches(Regex("[A-Za-z0-9_-]{32}")))
            for(k in listOf("bid","ask"))require(it.optString(k).matches(Regex("[0-9]+(\\.[0-9]{1,8})?")))
        }
    }
    fun signCloseConfirmation(intent:JSONObject,signature:Signature):String {
        require(canConfirm()&&intent.optString("kind")=="close"&&intent.getLong("expires")>System.currentTimeMillis())
        val payload=JSONObject().put("v",1).put("type","manual-demo-close").put("intentId",intent.getString("id"))
            .put("deviceId",prefs.getString("deviceId",null)!!).put("accountBinding",prefs.getString("accountBinding",null)!!)
        for(k in listOf("instrument","positionId","direction","volume","bid","ask","quoteTimestamp"))payload.put(k,intent.getString(k))
        payload.put("expires",intent.getLong("expires")).put("nonce",intent.getString("nonce"))
        signature.update(canonical(payload).toByteArray(Charsets.UTF_8));return Base64.encodeToString(derToRaw(signature.sign()),Base64.NO_WRAP)
    }
    fun confirmClose(id:String,signature:String,isForeground:()->Boolean):JSONObject=signedAction("/demo/close/confirm",JSONObject().put("id",id).put("signature",signature),isForeground)
    fun signConfirmation(intent:JSONObject,signature:Signature):String {
        require(canConfirm()&&intent.getLong("expires")>System.currentTimeMillis())
        val payload=JSONObject().put("v",1).put("type","manual-demo").put("intentId",intent.getString("id"))
            .put("deviceId",prefs.getString("deviceId",null)!!).put("accountBinding",prefs.getString("accountBinding",null)!!)
        for(k in listOf("instrument","side","volume","bid","ask","quoteTimestamp","priceTolerance","marginEstimate"))payload.put(k,intent.getString(k))
        payload.put("expires",intent.getLong("expires")).put("nonce",intent.getString("nonce"))
        signature.update(canonical(payload).toByteArray(Charsets.UTF_8))
        return Base64.encodeToString(derToRaw(signature.sign()),Base64.NO_WRAP)
    }
    fun confirm(id:String,signature:String,isForeground:()->Boolean):JSONObject {
        require(isForeground())
        return signedAction("/demo/confirm",JSONObject().put("id",id).put("signature",signature),isForeground)
    }
    fun status(id:String):JSONObject=signedAction("/demo/status",JSONObject().put("id",id))
    fun cancel(id:String):JSONObject=signedAction("/demo/cancel",JSONObject().put("id",id))
    private fun signedAction(path:String,body:JSONObject,mayDispatch:()->Boolean={true},allowBothUnsupported:Boolean=false):JSONObject {
        require(paired()&&path in setOf("/demo/capabilities","/demo/prepare","/demo/confirm","/demo/status","/demo/cancel","/demo/terminal/positions","/demo/terminal/candles","/demo/terminal/history","/demo/close/prepare","/demo/close/confirm","/demo/terminal/quote"))
        val device=prefs.getString("deviceId",null)!!;val accountBinding=prefs.getString("accountBinding",null)!!
        val raw=canonical(body)
        val hash=Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(raw.toByteArray(Charsets.UTF_8)),Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        require(mayDispatch())
        val challenge=request("/device/challenge",JSONObject().put("deviceId",device).put("path",path).put("bodyHash",hash))
        val nonce=challenge.getString("nonce");val expires=challenge.getLong("expires")
        require(nonce.matches(Regex("[A-Za-z0-9_-]{32}"))&&expires>0)
        val data=JSONObject().put("v",3).put("deviceId",device).put("accountBinding",accountBinding).put("method","POST")
            .put("path",path).put("nonce",nonce).put("expires",expires).put("bodyHash",hash)
        val signature=Signature.getInstance("SHA256withECDSA").apply{initSign(key().privateKey);update(canonical(data).toByteArray(Charsets.UTF_8))}.sign()
        require(mayDispatch())
        // Only the signed target response, never a failed challenge, may opt
        // into the old Worker candle contract.
        return try{request(path,JSONObject().put("deviceId",device).put("nonce",nonce).put("payload",raw)
            .put("signature",Base64.encodeToString(derToRaw(signature),Base64.NO_WRAP)))}
        catch(e:ExnessDemoFailure){
            if(allowBothUnsupported&&path=="/demo/terminal/candles"&&e.httpStatus==400&&e.code=="BAD_REQUEST")throw ExnessBothCandlesUnsupported()
            throw e
        }
    }
    companion object {
        internal fun derToRaw(der:ByteArray):ByteArray {
            require(der.size in 8..72&&der[0].toInt()==0x30&&(der[1].toInt() and 255)==der.size-2)
            var at=2;val result=ByteArray(64)
            for(offset in listOf(0,32)){
                require(der[at++].toInt()==2)
                val n=der[at++].toInt() and 255
                require(n in 1..33&&at+n<=der.size&&der[at].toInt()>=0)
                val skip=if(n==33){require(der[at].toInt()==0);1}else 0
                val count=n-skip;der.copyInto(result,offset+32-count,at+skip,at+n);at+=n
            }
            require(at==der.size);return result
        }
    }
}
