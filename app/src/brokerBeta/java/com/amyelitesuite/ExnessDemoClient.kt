package com.amyelitesuite

import okhttp3.Call
import okhttp3.CookieJar
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.Protocol
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.URI
import java.math.BigInteger
import java.time.Instant
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

internal data class ExnessCandle(val time: Long, val open: Double, val high: Double, val low: Double, val close: Double)
internal data class ExnessOverview(val maskedAccount: String, val balance: String, val equity: String, val currency: String, val positions: List<String>, val orders: Int)
internal data class ExnessHistory(val records: List<String>, val hasMore: Boolean)
internal class ExnessDemoFailure(val code: String, val httpStatus: Int? = null) : IOException(code)

internal class ExnessDemoClient(
    private val account: String,
    gateway: String,
    private val signer: ExnessDemoSigner,
    private val session: ExnessDemoSession
) : AutoCloseable {
    companion object {
        val periods = linkedMapOf("M1" to 60L,"M5" to 300L,"M15" to 900L,"M30" to 1800L,"H1" to 3600L,"H4" to 14400L)
        fun terminalAuth(code:Int) = code==401||code==403
        fun exactAccount(expected:String,value:Any?):Boolean=(value is String||value is Number)&&value.toString()==expected
        fun verifiedStream(expected:String,actual:Any?,demo:Any?,candidate:Any?):String {
            if(!exactAccount(expected,actual)||demo!=true||candidate !is String||candidate.isBlank()||candidate=="null")throw ExnessDemoFailure("DEMO_UNVERIFIED")
            return candidate
        }
        fun validAccount(value: String) = value.matches(Regex("[1-9][0-9]{0,19}")) && BigInteger(value) <= BigInteger("18446744073709551615")
        fun validatedHost(value: String): HttpUrl {
            val uri = runCatching { URI(value) }.getOrElse { throw ExnessDemoFailure("HOST_INVALID") }
            val host = uri.host?.lowercase() ?: throw ExnessDemoFailure("HOST_INVALID")
            if (uri.scheme != "https" || uri.rawUserInfo != null || uri.rawQuery != null || uri.rawFragment != null ||
                uri.port !in listOf(-1,443) || uri.rawPath !in listOf("","/") ||
                !host.matches(Regex("(?:[a-z0-9-]+\\.)*(?:exness\\.com|exness-api\\.com)"))) throw ExnessDemoFailure("HOST_INVALID")
            return "https://$host/".toHttpUrl()
        }
    }
    private val gatewayUrl = validatedHost(gateway).also {
        require(it.host in setOf("api.exness.com","api.exness-api.com"))
    }
    private val base = "/v1/configuration/accounts/$account"
    private val discovery = "/v1/trading/access-point"
    private val snapshot = "/v1/trading/accounts/$account/snapshot"
    private val candlesPath = "/v1/market-data/accounts/$account/candles"
    private val historyPath = "/v1/history/accounts/$account/deals"
    private var accessPoint: HttpUrl? = null
    private var stream: String? = null
    private var currency: String? = null
    private var verified = false
    private var limits: JSONObject? = null
    private val activeCall = AtomicReference<Call?>()
    private var rateBlockedUntil = 0L
    private val hits = mutableListOf<Pair<Long,String>>()
    init { require(validAccount(account)) }
    private val client = OkHttpClient.Builder()
        .protocols(listOf(Protocol.HTTP_1_1)).followRedirects(false).followSslRedirects(false)
        .retryOnConnectionFailure(false).cookieJar(CookieJar.NO_COOKIES).cache(null)
        .connectTimeout(12,TimeUnit.SECONDS).readTimeout(12,TimeUnit.SECONDS).callTimeout(25,TimeUnit.SECONDS)
        .addNetworkInterceptor { chain ->
            session.requireActive()
            val request = chain.request()
            if (request.method != "GET" || request.body != null || !allowed(request.url)) throw ExnessDemoFailure("ENDPOINT_DENIED")
            val path = request.url.encodedPath + (request.url.encodedQuery?.let { "?$it" } ?: "")
            // Network interceptor runs after connection establishment. Re-sign only here.
            val h = signer.headers(path,System.currentTimeMillis())
            session.requireActive()
            val signed = request.newBuilder().apply { h.forEach { (name,value) -> header(name,value) } }.build()
            val response = chain.proceed(signed)
            if (terminalAuth(response.code)) { session.close(); signer.close(); response.close(); throw ExnessDemoFailure("AUTH_BLOCKED",response.code) }
            response
        }.build()

    private fun allowed(url: HttpUrl): Boolean {
        if (!url.isHttps || url.port != 443 || url.username.isNotEmpty() || url.password.isNotEmpty() || url.fragment != null) return false
        if (url.host == gatewayUrl.host && url.encodedPath == discovery)
            return url.queryParameterNames == setOf("account_id") && url.queryParameterValues("account_id") == listOf(account)
        if (url.host != accessPoint?.host) return false
        if (url.encodedPath == "$base/account") return url.query == null
        if (!verified) return false
        return when(url.encodedPath) {
            "$base/limits","$base/instruments","$base/instruments/XAUUSD/conditions",snapshot -> url.query == null
            candlesPath -> url.queryParameterNames == setOf("instrument","price_type","timeframe","from","to") &&
                url.queryParameterValues("instrument") == listOf("XAUUSD") && url.queryParameterValues("price_type")==listOf("both") &&
                url.queryParameter("timeframe")?.let { it in periods.keys } == true
            historyPath -> url.queryParameterNames == setOf("from","limit")
            else -> false
        }
    }
    private fun url(host: HttpUrl,path: String,params: Map<String,String> = emptyMap()): HttpUrl =
        host.newBuilder().encodedPath(path).apply { params.forEach { (k,v) -> addQueryParameter(k,v) } }.build()
    private fun verifiedHost(): HttpUrl {
        session.requireActive()
        if(!verified) throw ExnessDemoFailure("DEMO_UNVERIFIED")
        return accessPoint ?: throw ExnessDemoFailure("HOST_INVALID")
    }
    private fun nowMs() = android.os.SystemClock.elapsedRealtime()
    private fun rate(path: String) {
        if (nowMs()<rateBlockedUntil) throw ExnessDemoFailure("RATE_LIMITED")
        val rest=limits?.optJSONObject("rest") ?: throw ExnessDemoFailure("LIMITS_INVALID")
        val rules=rest.optJSONArray("methods") ?: throw ExnessDemoFailure("LIMITS_INVALID")
        val methods=(0 until rules.length()).mapNotNull { rules.optJSONObject(it) }.filter {
            it.optString("http_method")=="GET" && it.optString("path").replace("{account_id}",account).replace("{instrument}","XAUUSD")==path
        }
        if(methods.size!=1) throw ExnessDemoFailure("LIMITS_INVALID")
        val m=methods.single();val name=m.optString("api_operation_id");if(name.isBlank())throw ExnessDemoFailure("LIMITS_INVALID")
        val now=nowMs()
        for((rule,scope) in listOf(rest.optJSONObject("global_account_rate") to null,m.optJSONObject("rate_limit") to name)){
            val cap=rule?.optInt("limit",-1) ?: -1;val window=rule?.optDouble("window_seconds",-1.0) ?: -1.0
            if(cap<1||!window.isFinite()||window<=0||window>600)throw ExnessDemoFailure("LIMITS_INVALID")
            if(hits.count { (t,n)->now-t < window*1000 && (scope==null||scope==n) }>=cap)throw ExnessDemoFailure("RATE_LIMITED")
        }
        hits.removeAll{ now-it.first>600_000 };hits.add(now to name)
    }
    private fun get(url: HttpUrl): JSONObject {
        session.requireActive()
        if(!allowed(url))throw ExnessDemoFailure("ENDPOINT_DENIED")
        if(url.encodedPath !in listOf(discovery,"$base/account","$base/limits"))rate(url.encodedPath)
        val call=client.newCall(Request.Builder().url(url).get().header("User-Agent","AmyFXProBrokerBeta/1").header("Accept","application/json").build())
        if(!activeCall.compareAndSet(null,call))throw ExnessDemoFailure("BUSY")
        try {
            session.requireActive()
            call.execute().use { response ->
                if(response.code==429){rateBlockedUntil=nowMs()+60_000;throw ExnessDemoFailure("RATE_LIMITED",429)}
                if(response.code!=200)throw ExnessDemoFailure("BROKER_HTTP_${response.code}",response.code)
                val body=response.body ?: throw ExnessDemoFailure("INVALID_RESPONSE")
                if(body.contentType()?.subtype != "json")throw ExnessDemoFailure("INVALID_RESPONSE")
                val source=body.source()
                if(source.request(4_000_001L))throw ExnessDemoFailure("INVALID_RESPONSE")
                val data=JSONObject(source.readUtf8())
                session.requireActive()
                return data
            }
        } finally { activeCall.compareAndSet(call,null) }
    }
    private fun provenance(value: Any?, expectedInstrument: String? = null) {
        when(value) {
            is JSONObject -> for(key in value.keys()){
                val item=value.get(key)
                when(key){
                    "account_id","accountId" -> if(!exactAccount(account,item))throw ExnessDemoFailure("ACCOUNT_MISMATCH")
                    "stream_id","streamId" -> if(stream==null||item !is String||item!=stream)throw ExnessDemoFailure("ACCOUNT_MISMATCH")
                    "is_demo","isDemo" -> if(item != true)throw ExnessDemoFailure("DEMO_UNVERIFIED")
                    "environment" -> if(item!="demo")throw ExnessDemoFailure("DEMO_UNVERIFIED")
                    "instrument" -> if(expectedInstrument!=null&&item!=expectedInstrument)throw ExnessDemoFailure("INSTRUMENT_MISMATCH")
                }
                if(item is JSONObject||item is JSONArray)provenance(item,expectedInstrument)
            }
            is JSONArray -> for(i in 0 until value.length())provenance(value.get(i),expectedInstrument)
        }
    }
    fun connect(onStage:(ExnessConnectStage)->Unit = {}): ExnessOverview {
        session.requireActive()
        onStage(ExnessConnectStage.DISCOVERY)
        val d=get(url(gatewayUrl,discovery,mapOf("account_id" to account)))
        if(!exactAccount(account,d.opt("account_id")))throw ExnessDemoFailure("ACCOUNT_MISMATCH")
        provenance(d)
        accessPoint=validatedHost(d.getString("access_point"))
        val ap=accessPoint!!
        onStage(ExnessConnectStage.ACCOUNT)
        val a=get(url(ap,"$base/account"))
        stream=verifiedStream(account,a.opt("account_id"),a.opt("is_demo"),a.opt("stream_id"))
        provenance(a)
        currency=a.optJSONObject("settings")?.optString("currency")?.takeIf{it.matches(Regex("[A-Z]{3}"))} ?: throw ExnessDemoFailure("INVALID_RESPONSE")
        verified=true
        onStage(ExnessConnectStage.LIMITS)
        limits=get(url(ap,"$base/limits")).also{provenance(it)}.getJSONObject("limits")
        onStage(ExnessConnectStage.INSTRUMENT)
        val instruments=get(url(ap,"$base/instruments")).also{provenance(it)}.getJSONArray("instruments")
        if((0 until instruments.length()).none{instruments.optString(it)=="XAUUSD"})throw ExnessDemoFailure("INSTRUMENT_MISMATCH")
        provenance(get(url(ap,"$base/instruments/XAUUSD/conditions")),"XAUUSD")
        onStage(ExnessConnectStage.SNAPSHOT)
        return overview()
    }
    fun overview(): ExnessOverview {
        val data=get(url(verifiedHost(),snapshot));provenance(data)
        val s=data.getJSONObject("account_state")
        val positions=data.getJSONArray("positions")
        val orders=data.getJSONArray("orders")
        val rows=(0 until positions.length()).map { positions.getJSONObject(it) }.map {
            // Positions retain actual broker instrument, not XAUUSD label.
            listOf("instrument","direction","volume","price").joinToString(" · "){key->it.optString(key,"—").take(40)}
        }
        fun amount(key:String):String = s.get(key).toString().also {
            require(it.matches(Regex("-?\\d+(?:\\.\\d+)?"))) { "INVALID_RESPONSE" }
        }
        session.requireActive()
        return ExnessOverview("••••"+account.takeLast(4),amount("balance"),amount("equity"),currency!!,rows,orders.length())
    }
    fun candles(tf: String): List<ExnessCandle> {
        val period=periods[tf] ?: throw ExnessDemoFailure("ENDPOINT_DENIED")
        val rest=limits?.getJSONObject("rest") ?: throw ExnessDemoFailure("LIMITS_INVALID")
        val methods=rest.getJSONArray("methods")
        val configs=(0 until methods.length()).map{methods.getJSONObject(it)}.filter{it.optString("path").replace("{account_id}",account)==candlesPath}
        val max=configs.singleOrNull()?.optJSONObject("limits")?.optInt("max_candles_per_request",-1) ?: -1
        if(max<2)throw ExnessDemoFailure("LIMITS_INVALID")
        val count=minOf(80,max-1)
        val end=(Instant.now().epochSecond-5)/period*period
        val start=end-count*period
        val raw=get(url(verifiedHost(),candlesPath,mapOf("instrument" to "XAUUSD","price_type" to "both","timeframe" to tf,"from" to Instant.ofEpochSecond(start).toString(),"to" to Instant.ofEpochSecond(end).toString())))
        provenance(raw,"XAUUSD")
        val rows=raw.getJSONArray("candles");val result=mutableListOf<ExnessCandle>()
        var previous=Long.MIN_VALUE
        for(i in 0 until rows.length()){
            val row=rows.getJSONObject(i);val time=Instant.parse(row.getString("time")).epochSecond
            if(time==end)continue
            if(time<start||time>=end||time<=previous||time%period!=0L)throw ExnessDemoFailure("INVALID_CANDLE")
            previous=time
            fun side(name:String):ExnessCandle{val d=row.getJSONObject(name);return ExnessCandle(time,d.getDouble("open"),d.getDouble("high"),d.getDouble("low"),d.getDouble("close")).also {
                if(listOf(it.open,it.high,it.low,it.close).any{v->!v.isFinite()||v<=0}||it.low>minOf(it.open,it.close)||it.high<maxOf(it.open,it.close)||it.low>it.high)throw ExnessDemoFailure("INVALID_CANDLE")
            }}
            val bid=side("bid");val ask=side("ask");if(ask.open<bid.open||ask.close<bid.close)throw ExnessDemoFailure("INVALID_CANDLE")
            result.add(bid)
        }
        session.requireActive()
        return result
    }
    fun history():ExnessHistory {
        val methods=limits?.getJSONObject("rest")?.getJSONArray("methods")?:throw ExnessDemoFailure("LIMITS_INVALID")
        val cfg=(0 until methods.length()).map{methods.getJSONObject(it)}.singleOrNull{it.optString("path").replace("{account_id}",account)==historyPath}?.optJSONObject("limits")
        val days=minOf(30,cfg?.optInt("history_range_days",30)?:30,cfg?.optInt("history_age_days",30)?:30)
        if(days<1)throw ExnessDemoFailure("LIMITS_INVALID")
        val from=Instant.now().minusSeconds(days*86400L-60).toString()
        val data=get(url(verifiedHost(),historyPath,mapOf("from" to from,"limit" to "100")))
        provenance(data);val items=data.getJSONArray("items")
        if(items.length()>100||data.opt("has_more") !is Boolean)throw ExnessDemoFailure("INVALID_RESPONSE")
        val records=mutableListOf<String>();val ids=mutableMapOf<String,String>()
        for(i in 0 until items.length()){
            val item=items.getJSONObject(i);val d=item.getJSONObject("deal")
            val id=d.optString("deal_id");if(id.isBlank())throw ExnessDemoFailure("INVALID_RESPONSE")
            val old=ids.putIfAbsent(id,item.toString());if(old!=null){if(old!=item.toString())throw ExnessDemoFailure("INVALID_RESPONSE");continue}
            if(d.optString("type") !in listOf("open","close")||d.optString("instrument")!="XAUUSD")continue
            val profit=d.optJSONObject("profit")
            if(profit!=null&&profit.has("currency")&&profit.optString("currency")!=currency)throw ExnessDemoFailure("ACCOUNT_MISMATCH")
            val amount=profit?.opt("amount")?.toString()?.takeIf{it.matches(Regex("-?\\d+(?:\\.\\d+)?"))}
            val pnl=if(amount==null||profit?.optString("currency")!=currency)"profit belum tersedia" else "profit tercatat $amount $currency"
            records.add(listOf(item.optString("event_time").take(30),d.optString("type"),d.optString("direction"),d.optString("volume"),pnl).joinToString(" · "))
        }
        session.requireActive()
        return ExnessHistory(records,data.getBoolean("has_more"))
    }
    fun cancelSession(){session.close();activeCall.getAndSet(null)?.cancel()}
    override fun close(){cancelSession();client.dispatcher.cancelAll();client.connectionPool.evictAll();signer.close();verified=false;stream=null;currency=null;limits=null}
}
