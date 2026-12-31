package com.amyelitesuite

import android.content.Context
import android.util.Base64
import org.json.JSONObject
import org.json.JSONArray
import java.security.KeyFactory
import java.security.MessageDigest
import java.security.Signature
import java.security.spec.X509EncodedKeySpec
import java.time.Instant
import java.util.UUID

/** Compiled ONLY in the isolated, no-INTERNET CI sandbox. No endpoint connects to any broker. */
internal object ExnessUxFixture {
    private const val demoId="••••1234"
    private const val deviceId="DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"
    private const val binding="BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"
    private const val code="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
    private const val emptyHash="47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"
    private fun token()=UUID.randomUUID().toString().replace("-","")
    private fun now()=Instant.now().toString()
    private fun ok()=JSONObject().put("ok",true).put("isDemo",true)
    private fun canonical(o:JSONObject)=o.toString().replace("\\/","/")
    private fun hash(s:String)=Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(s.toByteArray(Charsets.UTF_8)),Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
    private fun rawToDer(raw:ByteArray):ByteArray{
        require(raw.size==64)
        fun integer(start:Int):ByteArray{var i=start;while(i<start+31&&raw[i]==0.toByte())i++;var bytes=raw.copyOfRange(i,start+32);if(bytes[0].toInt()<0)bytes=byteArrayOf(0)+bytes;return byteArrayOf(2,bytes.size.toByte())+bytes}
        val body=integer(0)+integer(32);return byteArrayOf(0x30,body.size.toByte())+body
    }
    private fun verify(publicKey:String,payload:JSONObject,signed:String):Boolean=runCatching{
        val pub=KeyFactory.getInstance("EC").generatePublic(X509EncodedKeySpec(Base64.decode(publicKey,Base64.NO_WRAP)))
        Signature.getInstance("SHA256withECDSA").run{initVerify(pub);update(canonical(payload).toByteArray(Charsets.UTF_8));verify(rawToDer(Base64.decode(signed,Base64.NO_WRAP)))}
    }.getOrDefault(false)
    @Synchronized fun reply(context:Context,path:String,input:JSONObject):JSONObject {
        check(context.packageName.endsWith(".brokerbeta.uitest"));check(context.checkSelfPermission(android.Manifest.permission.INTERNET)==android.content.pm.PackageManager.PERMISSION_DENIED)
        val p=context.getSharedPreferences("exness_ux_fixture",Context.MODE_PRIVATE)
        val mode=runCatching{java.io.File(context.filesDir,"ux.flags").readText().trim()}.getOrDefault("")
        if(path=="/device/pair"){
            require(input.getString("code")==code&&p.getInt("pairCount",0)==0)
            p.edit().putString("public",input.getString("publicKey")).putString("confirmation",input.getString("confirmationPublicKey")).putInt("pairCount",1).putString("fingerprint",hash(input.getString("publicKey"))).commit()
            return ok().put("deviceId",deviceId).put("accountBinding",binding)
        }
        require(input.getString("deviceId")==deviceId&&p.getInt("pairCount",0)==1)
        val publicKey=p.getString("public",null)?:error("FIXTURE not paired")
        if(path=="/device/challenge"){
            val target=input.getString("path");require(target in setOf("/demo/overview","/demo/quote","/demo/capabilities","/demo/terminal/quote","/demo/terminal/positions","/demo/terminal/candles","/demo/terminal/history","/demo/prepare","/demo/confirm","/demo/status","/demo/cancel","/demo/close/prepare","/demo/close/confirm"))
            val nonce=token();val expires=System.currentTimeMillis()+30000L
            val challenge=JSONObject().put("path",target).put("nonce",nonce).put("expires",expires).put("v",if(input.has("bodyHash"))3 else 1).put("bodyHash",input.optString("bodyHash",emptyHash))
            p.edit().putString("challenge",challenge.toString()).commit();return ok().put("nonce",nonce).put("expires",expires)
        }
        val ch=JSONObject(p.getString("challenge",null)?:error("FIXTURE no challenge"));require(ch.getString("path")==path&&ch.getString("nonce")==input.getString("nonce")&&ch.getLong("expires")>System.currentTimeMillis())
        val payload=JSONObject().put("v",ch.getInt("v")).put("deviceId",deviceId).put("accountBinding",binding).put("method","POST").put("path",path).put("nonce",ch.getString("nonce")).put("expires",ch.getLong("expires")).put("bodyHash",ch.getString("bodyHash"))
        val body=if(ch.getInt("v")==3){val raw=input.getString("payload");require(hash(raw)==ch.getString("bodyHash"));JSONObject(raw)}else JSONObject()
        require(verify(publicKey,payload,input.getString("signature")))
        p.edit().remove("challenge").putInt("signedReads",p.getInt("signedReads",0)+1).commit()
        var position=p.getBoolean("position",false);val rawIntent=p.getString("intent",null);val intent=if(rawIntent==null)null else JSONObject(rawIntent)
        val quote=ok().put("instrument","XAUUSD").put("bid",3500.1).put("ask",3500.3).put("timestamp",now()).put("tradeEnabled",false)
        val balance=ok().put("maskedAccount",demoId).put("currency","USD").put("balance","500.00").put("equity",if(position)"499.80" else "500.00").put("usedMargin",if(position)"1.80" else "0.00").put("checkedAt",now()).put("stale",mode=="stale").put("tradeEnabled",false)
        fun positionRow()=JSONObject().put("id","5678").put("instrument","XAUUSD").put("direction",p.getString("direction","buy")).put("state","open").put("volume","0.01").put("price","3500.3").put("currentPrice","3500.1").put("profit","-0.20").put("currency","USD").put("closeEligible",true)
        when(path){
            "/demo/overview"->return balance.put("positions",if(position)1 else 0).put("orders",0).apply{if(mode=="portfolio-identity"&&p.getBoolean("portfolioIdentityFailed",false))put("stale",true)}
            "/demo/capabilities"->return ok().put("contractVersion",3).put("terminalRead",true).put("tradeEnabled",true).put("closeEnabled",mode!="gate-off"&&mode!="cooldown").put("sharedQuotes",mode!="gate-off"&&mode!="cooldown").put("maxVolume","0.01").put("activeIntent",intent?.let{JSONObject().put("id",it.getString("id")).put("status",it.getString("status"))}?:JSONObject.NULL)
            "/demo/quote","/demo/terminal/quote"->{
                if(mode=="cooldown")throw ExnessPilotCooldown("WS_COOLDOWN",12000)
                val timestamp=when(mode){
                    "quote-rollover"->"2026-01-01T20:15:30Z"
                    "quote-near-stale"->Instant.now().minusMillis(6000).toString()
                    "quote-future"->Instant.now().plusSeconds(60).toString()
                    else->quote.getString("timestamp")
                }
                p.edit().putString("lastQuoteTimestamp",timestamp).commit()
                return quote.put("timestamp",timestamp)
            }
            "/demo/terminal/positions"->{
                val snap=balance.put("positions",if(position)JSONArray().put(positionRow())else JSONArray()).put("orders",JSONArray()).put("floatingProfit",if(position)"-0.20" else "0.00")
                if(mode=="portfolio-missing"){
                    snap.put("equity","500.20");snap.remove("floatingProfit")
                    val first=positionRow().apply{remove("profit");remove("currentPrice");remove("currency")}
                    val second=positionRow().put("id","5679").put("profit","0.00").put("sl","0.00").put("tp","3510.25")
                    snap.put("positions",JSONArray().put(first).put(second)).put("orders",JSONArray().put(positionRow().put("id","5680").put("state","pending")))
                }
                if(mode=="portfolio-conflict")snap.put("equity","500.20").put("floatingProfit","-0.30")
                return snap
            }
            "/demo/terminal/candles"->{
                val tf=body.getString("timeframe");val both=body.optString("priceSide")=="both"
                require(if(both)body.length()==2 else body.length()==1)
                val counter=if(both)"candlesBothCount" else "candlesLegacyCount"
                p.edit().putInt("candlesCount",p.getInt("candlesCount",0)+1).putInt(counter,p.getInt(counter,0)+1).commit()
                if(both&&mode=="candle-legacy")throw ExnessDemoFailure("BAD_REQUEST",400)
                if(both&&mode=="candle-429")throw ExnessPilotCooldown("BROKER_COOLDOWN",12000)
                if(both&&mode=="candle-401")throw ExnessDemoFailure("TERMINAL_AUTH_401",401)
                if(both&&mode=="candle-403")throw ExnessDemoFailure("TERMINAL_AUTH_403",403)
                if(both&&mode=="candle-timeout")throw java.io.IOException("FIXTURE_TIMEOUT")
                require(both||tf in listOf("M1","M5","M15","M30","H1","H4"))
                val step=mapOf("M1" to 60L,"M3" to 180L,"M5" to 300L,"M15" to 900L,"M30" to 1800L,"H1" to 3600L,"H4" to 14400L).getValue(tf)
                val checkedAt=Instant.now();val end=((checkedAt.epochSecond-5)/step)*step
                p.edit().putLong("lastCandleEnd",end).putString("lastCandleTf",tf).commit()
                val rows=JSONArray()
                fun px(n:Int)=String.format(java.util.Locale.US,"%.3f",n/1000.0)
                fun side(o:Int,hi:Int,lo:Int,c:Int)=JSONObject().put("open",px(o)).put("high",px(hi)).put("low",px(lo)).put("close",px(c))
                if(mode!="candle-empty")for(i in 60 downTo 1){
                    if(mode=="candle-gap"&&i==30)continue
                    val o=3500000+(i%7)*120;val c=o+(if(i%2==0)110 else -70)
                    val ao=o+100+(i%3)*20;val ac=c+180+(i%4)*10
                    val row=JSONObject().put("time",Instant.ofEpochSecond(if(mode=="candle-unsealed"&&i==1)end else end-i*step).toString())
                    val bid=side(o,maxOf(o,c)+100,minOf(o,c)-100,c)
                    val ask=side(ao,maxOf(ao,ac)+150,minOf(ao,ac)-50,ac)
                    if(both){
                        row.put("bid",bid)
                        if(!(mode=="candle-missing-ask"&&i==30))row.put("ask",ask)
                        if(mode=="candle-invalid-ohlc"&&i==30)ask.put("high","1")
                    }else for(k in listOf("open","high","low","close"))row.put(k,bid.getString(k))
                    rows.put(row)
                }
                val result=ok().put("checkedAt",checkedAt.toString()).put("timeframe",if(mode=="candle-wrong-tf")"H4" else tf).put("priceSide",if(both)"both" else "bid").put("rows",rows).put("activeCandleAvailable",mode=="candle-active")
                if(both)result.put("contractVersion",if(mode=="candle-rubbish")2 else 3)
                if(mode=="candle-identity")result.put("isDemo",false)
                return result
            }
            "/demo/terminal/history"->{
                val rows=JSONArray()
                if(mode=="portfolio-identity"){
                    if(!body.has("cursor")){
                        p.edit().putBoolean("portfolioIdentityFailed",false).commit()
                        val row=JSONObject().put("id","930").put("type","close").put("time","2026-12-30T23:00:00.000Z").put("profit","8.80").put("currency","USD")
                        return ok().put("checkedAt",now()).put("rows",rows.put(row)).put("hasMore",true).put("cursor","portfolio-bad-identity")
                    }
                    require(body.getString("cursor")=="portfolio-bad-identity")
                    p.edit().putBoolean("portfolioIdentityFailed",true).commit()
                    return ok().put("isDemo",false).put("checkedAt",now()).put("rows",rows).put("hasMore",false).put("cursor",JSONObject.NULL)
                }
                if(mode=="portfolio-pagination"){
                    val cursor=body.optString("cursor","")
                    val stamp="2026-12-30T23:00:00.000Z"
                    fun row(id:String,type:String,amount:String?)=JSONObject().put("id",id).put("positionId","5678").put("type",type).put("instrument","XAUUSD").put("direction","sell").put("time",stamp).put("volume","0.01").put("price","3500.1").put("profit",amount?:JSONObject.NULL).put("currency",if(amount==null)JSONObject.NULL else "USD")
                    if(cursor.isEmpty()){
                        p.edit().putInt("portfolioPage2Attempts",0).commit()
                        return ok().put("checkedAt",now()).put("rows",rows.put(row("920","close","1.10"))).put("hasMore",true).put("cursor","portfolio-page-2")
                    }
                    require(cursor=="portfolio-page-2")
                    val n=p.getInt("portfolioPage2Attempts",0)+1;p.edit().putInt("portfolioPage2Attempts",n).commit()
                    if(n==1)throw java.io.IOException("FIXTURE_TIMEOUT")
                    return ok().put("checkedAt",now()).put("rows",rows.put(row("920","close","1.10")).put(row("921","close","2.20")).put(row("922","admin_fee","-0.10")).put(row("923","swap_fee",null))).put("hasMore",false).put("cursor",JSONObject.NULL)
                }
                if(p.getInt("openCount",0)>0)rows.put(JSONObject().put("id","901").put("type","open").put("instrument","XAUUSD").put("direction","buy").put("time",now()).put("volume","0.01").put("price","3500.3").put("profit",JSONObject.NULL).put("currency","USD"))
                if(p.getInt("closeCount",0)>0)rows.put(JSONObject().put("id","902").put("type","close").put("instrument","XAUUSD").put("direction","sell").put("time",now()).put("volume","0.01").put("price","3500.1").put("profit","-0.20").put("currency","USD"))
                return ok().put("checkedAt",now()).put("rows",rows).put("hasMore",false).put("cursor",JSONObject.NULL)
            }
            "/demo/prepare","/demo/close/prepare"->{val close=path.contains("/close/");require(if(close)position&&body.getString("positionId")=="5678" else !position&&body.getString("volume")=="0.01");require(intent==null||intent.optString("status") in setOf("CONFIRMED","CANCELLED","EXPIRED","FAILED","REJECTED"));val v=ok().put("id",token()).put("nonce",token()).put("expires",System.currentTimeMillis()+30000L).put("instrument","XAUUSD").put("maskedAccount",demoId).put("volume","0.01").put("bid","3500.100").put("ask","3500.300").put("quoteTimestamp",now()).put("status","PREPARED");if(close)v.put("kind","close").put("positionId","5678").put("direction",p.getString("direction","buy"))else v.put("side",body.getString("side")).put("priceTolerance","0").put("marginEstimate","1.80");p.edit().putString("intent",v.toString()).commit();return v}
            "/demo/cancel","/demo/status"->{val v=intent?:error("FIXTURE no intent");require(v.getString("id")==body.getString("id"));if(path.endsWith("cancel")&&v.getString("status")=="PREPARED")v.put("status","CANCELLED");if(path.endsWith("status")&&v.getString("status")=="UNKNOWN"){val n=p.getInt("unknownReads",0)+1;p.edit().putInt("unknownReads",n).commit();if(n>=2)v.put("status","CONFIRMED")};p.edit().putString("intent",v.toString()).commit();return ok().put("id",v.getString("id")).put("status",v.getString("status"))}
            "/demo/confirm","/demo/close/confirm"->{p.edit().putInt("confirmRequests",p.getInt("confirmRequests",0)+1).commit();val close=path.contains("/close/");val v=intent?:error("FIXTURE no intent");require(v.getString("id")==body.getString("id")&&v.optString("kind").equals("close")==close);if(v.getString("status")!="PREPARED")return ok().put("id",v.getString("id")).put("status",v.getString("status"));require(v.getLong("expires")>System.currentTimeMillis());val confirmation=JSONObject().put("v",1).put("type",if(close)"manual-demo-close" else "manual-demo").put("intentId",v.getString("id")).put("deviceId",deviceId).put("accountBinding",binding);for(k in if(close)listOf("instrument","positionId","direction","volume","bid","ask","quoteTimestamp")else listOf("instrument","side","volume","bid","ask","quoteTimestamp","priceTolerance","marginEstimate"))confirmation.put(k,v.getString(k));confirmation.put("expires",v.getLong("expires")).put("nonce",v.getString("nonce"));require(verify(p.getString("confirmation",null)?:error("FIXTURE missing confirmation key"),confirmation,body.getString("signature")));require(if(close)position else !position);position=!close;val unknown=!close&&p.getInt("openCount",0)==1;v.put("status",if(unknown)"UNKNOWN" else "CONFIRMED");val field=if(close)"closeCount" else "openCount";p.edit().putString("intent",v.toString()).putBoolean("position",position).putString("direction",if(close)"buy" else v.getString("side")).putInt(field,p.getInt(field,0)+1).commit();return ok().put("id",v.getString("id")).put("status",v.getString("status"))}
            else->error("FIXTURE route denied")
        }
    }
}
