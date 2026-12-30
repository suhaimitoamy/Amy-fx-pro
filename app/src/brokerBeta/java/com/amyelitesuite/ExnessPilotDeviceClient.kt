package com.amyelitesuite

import android.content.Context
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

/** Isolated demo-beta transport. Exness credentials never enter Android. */
internal class ExnessPilotDeviceClient(context: Context) {
    private val prefs=context.getSharedPreferences("exness_pilot_device", Context.MODE_PRIVATE)
    private val alias="amy.exness.demo.pilot.device.v1"
    private val store=KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    private val http=OkHttpClient.Builder().followRedirects(false).followSslRedirects(false)
        .retryOnConnectionFailure(false).connectTimeout(15,TimeUnit.SECONDS)
        .readTimeout(25,TimeUnit.SECONDS).callTimeout(30,TimeUnit.SECONDS).build()
    private val origin="https://amy-exness-demo-private-pilot.suhaimitoamy.workers.dev"
    private fun request(path:String,json:JSONObject):JSONObject {
        require(path in setOf("/device/pair","/device/challenge","/demo/overview","/demo/quote"))
        val req=Request.Builder().url(origin+path).post(json.toString().toRequestBody("application/json".toMediaType())).build()
        http.newCall(req).execute().use { r ->
            val source=r.body?.source() ?: throw ExnessDemoFailure("PILOT_NO_RESPONSE")
            if(source.request(32769)) throw ExnessDemoFailure("PILOT_INVALID_RESPONSE")
            val result=runCatching { JSONObject(source.readUtf8()) }.getOrElse { throw ExnessDemoFailure("PILOT_INVALID_RESPONSE") }
            if(!r.isSuccessful||result.opt("ok")!=true) throw ExnessDemoFailure(result.optString("code","PILOT_FAILED"),r.code)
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
        val result=request("/device/pair",JSONObject().put("code",code).put("publicKey",publicKey))
        val device=result.getString("deviceId");val accountBinding=result.getString("accountBinding")
        require(device.matches(Regex("[A-Za-z0-9_-]{32}"))&&accountBinding.matches(Regex("[A-Za-z0-9_-]{32}")))
        check(prefs.edit().putString("deviceId",device).putString("accountBinding",accountBinding).commit())
    }
    fun paired():Boolean = store.containsAlias(alias)&&prefs.contains("deviceId")&&prefs.contains("accountBinding")
    fun overview():JSONObject = signedRead("/demo/overview")
    fun quote():JSONObject = signedRead("/demo/quote")
    fun forgetPairing(){prefs.edit().clear().commit();if(store.containsAlias(alias))store.deleteEntry(alias)}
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
