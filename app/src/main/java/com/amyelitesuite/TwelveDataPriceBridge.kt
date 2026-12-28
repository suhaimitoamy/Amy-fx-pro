package com.amyelitesuite

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import java.time.Instant
import java.io.IOException
import okhttp3.Call
import okhttp3.Callback
import java.util.concurrent.TimeUnit
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONArray
import org.json.JSONObject

/** Direct Biquote SignalR feed. Name retained for WebView compatibility; ticks never confirm structure. */
class TwelveDataPriceBridge(context: Context, private val webView: WebView) {
    private val appContext = context.applicationContext
    private val handler = Handler(Looper.getMainLooper())
    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS).readTimeout(35, TimeUnit.SECONDS)
        .pingInterval(15, TimeUnit.SECONDS).retryOnConnectionFailure(true).build()
    @Volatile private var socket: WebSocket? = null
    @Volatile private var generation = 0L
    @Volatile private var closed = false
    private var lastTimestamp = 0L
    private var lastPrice = Double.NaN
    private var reconnectAttempt = 0
    private var lastFallbackAt = 0L

    @JavascriptInterface fun hasApiKey(): Boolean = true

    @JavascriptInterface @Synchronized fun connect(): Boolean {
        if (closed) return false
        if (socket != null) return true
        val current = ++generation
        val request = Request.Builder().url(STREAM_URL).build()
        emitStatus("CONNECTING", "Menghubungkan harga Biquote.",current)
        socket = client.newWebSocket(request, object : WebSocketListener() {
            private var handshake = false
            private var buffer = ""
            private fun send(ws: WebSocket, value: JSONObject) = ws.send(value.toString()+RS)
            override fun onOpen(ws: WebSocket, response: Response) {
                if (!isCurrent(current)) { ws.close(1000,null); return }
                send(ws, JSONObject().put("protocol","json").put("version",1))
            }
            override fun onMessage(ws: WebSocket, text: String) {
                if (!isCurrent(current)) return
                buffer += text
                if (buffer.length > 262144) { ws.close(1009,null); return }
                while (buffer.contains(RS)) {
                    val frame = buffer.substringBefore(RS)
                    buffer = buffer.substringAfter(RS)
                    val p = try { JSONObject(frame) } catch (_:Exception) { continue }
                    if (!handshake && !p.has("type")) {
                        if (p.has("error")) { ws.close(1000,null); return }
                        handshake = true
                        send(ws, JSONObject().put("type",1).put("target","Subscribe").put("invocationId","1")
                            .put("arguments",JSONArray().put(JSONArray().put("XAUUSD"))))
                        send(ws, JSONObject().put("type",1).put("target","GetLatestTick").put("invocationId","2")
                            .put("arguments",JSONArray().put("XAUUSD")))
                        emitStatus("SUBSCRIBED","Harga Biquote terhubung.",current)
                        scheduleHeartbeat(ws,current)
                        continue
                    }
                    if (p.optInt("type")==7) { ws.close(1000,null); return }
                    val tick = if (p.optString("target")=="ReceiveTick") p.optJSONArray("arguments")?.optJSONObject(0)
                        else if(p.optInt("type")==3 && p.optString("invocationId")=="2") p.optJSONObject("result") else null
                    if(tick!=null) acceptTick(tick,current)
                }
            }
            override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) { reconnect(current,ws) }
            override fun onClosed(ws: WebSocket, code: Int, reason: String) { reconnect(current,ws) }
            override fun onClosing(ws: WebSocket, code: Int, reason: String) { ws.close(1000,null) }
        })
        return true
    }

    @Synchronized private fun acceptTick(tick: JSONObject, expected: Long) {
        if(!isCurrent(expected)||tick.optString("symbol")!="XAUUSD"||tick.optString("source")!="ScoreCM.com"||
            tick.optBoolean("stale",false)|| (tick.has("marketState")&&tick.optString("marketState")!="open"))return
        val price=tick.optDouble("mid",Double.NaN)
        val timestamp=try{Instant.parse(tick.optString("timestamp")).toEpochMilli()}catch(_:Exception){0L}
        val age=System.currentTimeMillis()-timestamp
        if(!price.isFinite()||price<=0||timestamp<=0||age>90_000L||age < -5_000L||timestamp<lastTimestamp||
            (timestamp==lastTimestamp&&price==lastPrice))return
        lastTimestamp=timestamp;lastPrice=price;reconnectAttempt=0
        val payload=JSONObject().put("event","price").put("symbol","XAU/USD").put("source","biquote-scorecm-v1")
            .put("price",price).put("timestamp",timestamp)
        PriceAlertNativeEvaluator.evaluate(appContext,price,sampleMs=timestamp)
        emitEvent(PRICE_EVENT,payload,expected)
    }
    private fun scheduleHeartbeat(ws:WebSocket,expected:Long) {
        handler.postDelayed({
            if(isCurrent(expected)&&socket===ws){ws.send("{\"type\":6}"+RS);scheduleHeartbeat(ws,expected)}
        },15000L)
    }
    private fun fallbackQuote(expected:Long) {
        val now=System.currentTimeMillis()
        if(!isCurrent(expected)||now-lastFallbackAt<10000L)return
        lastFallbackAt=now
        val get=Request.Builder().url("https://biquote.io/api/XAUUSD?allowStale=false").header("Accept","application/json").build()
        client.newCall(get).enqueue(object:Callback{
            override fun onFailure(call:Call,e:IOException){}
            override fun onResponse(call:Call,response:Response){
                response.use{if(it.isSuccessful&&isCurrent(expected)){
                    try{acceptTick(JSONObject(it.body?.string().orEmpty()),expected)}catch(_:Exception){}
                }}
            }
        })
    }
    @Synchronized private fun reconnect(expected:Long,ws:WebSocket) {
        if(!isCurrent(expected)||socket!==ws)return
        socket=null
        emitStatus("CLOSED","Menyambungkan ulang harga Biquote.",expected)
        fallbackQuote(expected)
        val delay=minOf(2000L shl minOf(reconnectAttempt++,4),30000L)
        handler.postDelayed({if(isCurrent(expected))connect()},delay)
    }
    private fun isCurrent(expected:Long)=!closed&&generation==expected
    @JavascriptInterface @Synchronized fun disconnect(){
        generation++;handler.removeCallbacksAndMessages(null);socket?.cancel();socket=null
    }
    fun close(){closed=true;disconnect();client.dispatcher.executorService.shutdown();client.connectionPool.evictAll()}
    private fun emitStatus(status:String,message:String,expected:Long=generation) {
        emitEvent(STATUS_EVENT,JSONObject().put("status",status).put("message",message).put("source","biquote-scorecm-v1"),expected)
    }
    private fun emitEvent(eventName:String,detail:JSONObject,expected:Long){
        val script="window.dispatchEvent(new CustomEvent('$eventName', { detail: $detail }));"
        webView.post{if(isCurrent(expected))webView.evaluateJavascript(script,null)}
    }
    companion object {
        private const val STREAM_URL="wss://biquote.io/hubs/tick"
        private const val RS="\u001e"
        private const val PRICE_EVENT="amyfx:twelvedata-price"
        private const val STATUS_EVENT="amyfx:twelvedata-status"
    }
}
