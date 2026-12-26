package com.amyelitesuite

import android.Manifest
import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

class GoldWatchService : Service() {
    private val tasks = Executors.newScheduledThreadPool(2)
    private val network = http.newBuilder().readTimeout(25, TimeUnit.SECONDS)
        .callTimeout(65, TimeUnit.SECONDS).build()
    @Volatile private var connection: okhttp3.Call? = null
    private var started = false

    override fun onBind(intent: Intent?) = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "pause" || paused(this) || !allowed(this) || !open() || FcmDeviceRegistrar.isServerPushReady(this)) {
            if (intent?.action == "pause") prefs(this).edit().putBoolean("paused",true).apply()
            stopSelf()
            return START_NOT_STICKY
        }
        if (started) return START_STICKY
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.createNotificationChannel(NotificationChannel("gold_watch","Status pemantauan",NotificationManager.IMPORTANCE_LOW))
        val pause = PendingIntent.getService(this, 4, Intent(this,GoldWatchService::class.java).setAction("pause"),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val notice = NotificationCompat.Builder(this,"gold_watch")
            .setSmallIcon(R.drawable.ic_stat_amy_fx).setContentTitle("Amy FX · Pemantauan XAU/USD")
            .setContentText("Setup M5 dan alarm harga · Ketuk untuk membuka Mapping")
            .setContentIntent(mappingIntent(this)).setOngoing(true).setOnlyAlertOnce(true)
            .addAction(0,"Jeda sampai aplikasi dibuka",pause).build()
        startForeground(50301,notice)
        started = true
        active = this
        tasks.scheduleWithFixedDelay(Runnable {
            runCatching { if (open() && !paused(this)) poll(this) }
        },0,60,TimeUnit.SECONDS)
        tasks.execute { connect() }
        return START_STICKY
    }

    override fun onDestroy() {
        active = null
        tasks.shutdownNow()
        connection?.cancel()
        super.onDestroy()
    }

    private fun connect() {
        if (tasks.isShutdown) return
        var delay = 5L
        try {
            if (!open()) { delay=60; return }
            val alarms = JSONArray(PriceAlertNativeEvaluator.getAlertsJson(this))
            val levels = JSONArray()
            for (i in 0 until alarms.length()) {
                val a=alarms.optJSONObject(i) ?: continue
                if (a.optString("status")!="ACTIVE") continue
                levels.put(JSONObject().put("index",i).put("target",a.optDouble("targetPrice"))
                    .put("baselinePending",a.optBoolean("baselinePending"))
                    .put("prev",a.optDouble("lastCheckedPrice",a.optDouble("createdPrice",0.0)))
                    .put("above",a.optString("direction")!="CROSS_BELOW")
                    .put("since",maxOf(a.optLong("createdAt"),a.optLong("sampleAt"))))
            }
            val raw=prefs(this).getString("pending",null)?.takeIf {
                JSONObject(it).getJSONObject("decision").optLong("expiresAt")>System.currentTimeMillis()
            }
            if (levels.length()==0 && raw==null) return
            val payload=JSONObject().put("alarms",levels)
            if (raw!=null) payload.put("mapping",JSONObject(raw))
            val request=Request.Builder().url(BASE+"live-price?mode=watch")
                .post(payload.toString().toRequestBody("application/json".toMediaType())).build()
            val call=network.newCall(request)
            connection=call
            call.execute().use { response ->
                if (!response.isSuccessful) {
                    if (response.code in listOf(400,404,405) && levels.length()>0) readTicks()
                    else delay=30
                    return
                }
                val input=response.body?.source() ?: return
                while (!tasks.isShutdown) {
                    val line=input.readUtf8Line() ?: break
                    if (!line.startsWith("data:")) continue
                    val msg=JSONObject(line.substringAfter(':'))
                    if (msg.optString("event")=="mapping") {
                        setup(this,msg.getJSONObject("mapping"))
                        continue
                    }
                    val hits=msg.optJSONArray("hits") ?: continue
                    val time=msg.optLong("timestamp")
                    if (kotlin.math.abs(System.currentTimeMillis()-time)>60000) continue
                    for (i in 0 until hits.length()) {
                        val a=alarms.optJSONObject(hits.optInt(i)) ?: continue
                        val proof=msg.optJSONObject("evidence")?.optJSONObject(hits.optInt(i).toString())
                        if (proof!=null && proof.optLong("time")<time && time-proof.optLong("time")<=90000L)
                            PriceAlertNativeEvaluator.evaluate(this,proof.optDouble("price"),
                                directId=a.optString("id"),directCreated=a.optLong("createdAt"),sampleMs=proof.optLong("time"))
                        PriceAlertNativeEvaluator.evaluate(this,msg.optDouble("price"),
                            directId=a.optString("id"),directCreated=a.optLong("createdAt"),sampleMs=time)
                    }
                }
                delay=2
            }
        } catch (_: Exception) {
            delay=if (connection?.isCanceled()==true) 1 else 15
        } finally {
            connection=null
            if (!tasks.isShutdown) tasks.schedule(Runnable { connect() },delay,TimeUnit.SECONDS)
        }
    }

    private fun readTicks() {
        val call=network.newCall(Request.Builder().url(BASE+"live-price").build())
        connection=call
        call.execute().use { response ->
            if (!response.isSuccessful) return
            val input=response.body?.source() ?: return
            while (!tasks.isShutdown) {
                val line=input.readUtf8Line() ?: break
                if (!line.startsWith("data:")) continue
                val tick=JSONObject(line.substringAfter(':'))
                val time=tick.optLong("timestamp")
                if (tick.optString("event")=="price" && kotlin.math.abs(System.currentTimeMillis()-time)<30000)
                    PriceAlertNativeEvaluator.evaluate(this,tick.optDouble("price"),sampleMs=time)
            }
        }
    }

    companion object {
        private const val BASE="https://amy-fx.vercel.app/api/"
        @Volatile private var active: GoldWatchService? = null
        fun refresh() { active?.connection?.cancel() }
        fun stopIfServerActive(c: Context) {
            if (FcmDeviceRegistrar.isServerPushReady(c)) {
                runCatching { c.stopService(Intent(c, GoldWatchService::class.java)) }
                if (FcmDeviceRegistrar.hasAlarmEvidence(c)) PriceAlertSyncWorker.cancel(c)
                else if (PriceAlertNativeEvaluator.hasActiveAlerts(c)) PriceAlertSyncWorker.scheduleNext(c)
            }
        }
        private val http=OkHttpClient.Builder().callTimeout(22,TimeUnit.SECONDS).build()
        private fun prefs(c:Context)=c.getSharedPreferences("gold_watch",Context.MODE_PRIVATE)
        fun paused(c:Context)=prefs(c).getBoolean("paused",false)
        fun open()=SessionClock.isGoldMarketOpen() && AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())
        private fun allowed(c:Context)=NotificationManagerCompat.from(c).areNotificationsEnabled() &&
            (Build.VERSION.SDK_INT<33 || ContextCompat.checkSelfPermission(c,Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)

        fun ensure(c:Context,resume:Boolean=false) {
            if (FcmDeviceRegistrar.isServerPushReady(c)) {
                stopIfServerActive(c)
                return
            }
            if (resume && paused(c)) {
                prefs(c).edit().putBoolean("paused",false).apply()
                DriverSetupSyncWorker.scheduleNextCandleSync(c)
                PriceAlertSyncWorker.scheduleNext(c)
            }
            if (!allowed(c) || paused(c) || !open()) {
                if (!open()) runCatching { c.stopService(Intent(c, GoldWatchService::class.java)) }
                return
            }
            try {
                ContextCompat.startForegroundService(c,Intent(c,GoldWatchService::class.java))
            } catch (_: IllegalStateException) {
                DriverSetupSyncWorker.scheduleNextCandleSync(c)
            } catch (_: SecurityException) {
                DriverSetupSyncWorker.scheduleNextCandleSync(c)
            }
        }

        fun poll(c:Context) {
            val cost=prefs(c).getString("cost","0.35")?.toDoubleOrNull() ?: 0.35
            val request=Request.Builder().url(BASE+"scalper-setups?mode=watch&cost="+cost).build()
            http.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return
                val data=JSONObject(response.body?.string() ?: return)
                val ctx=data.optJSONObject("context") ?: return
                if (!data.optBoolean("ok") || data.optBoolean("staleFallback") || !ctx.optBoolean("fresh") ||
                    ctx.optBoolean("degraded") || ctx.optString("session")=="PASAR TUTUP") return
                setup(c,ctx.optJSONObject("liquidityMap") ?: return)
            }
        }

        private fun mappingIntent(c:Context)=PendingIntent.getActivity(c,50302,
            Intent(c,MainActivity::class.java).apply {
                flags=Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra("target_url","https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard")
                putExtra("amyfx_route","Mapping")
            },PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

        @Synchronized fun setup(c:Context,m:JSONObject) {
            val d=m.optJSONObject("decision") ?: return
            val now=System.currentTimeMillis()
            val pref=prefs(c)
            if (!allowed(c) || paused(c) || !open() || pref.getBoolean("blocked",false) ||
                !d.optBoolean("fresh") || d.optLong("expiresAt")<=now || d.optString("news")!="SAFE") return
            val id=d.optString("id")
            if (!id.startsWith("L2L_")) return
            val code=d.optString("code")
            val cost=pref.getString("cost","0.35")?.toDoubleOrNull() ?: 0.35
            if (kotlin.math.abs(cost-m.optDouble("cost",0.35))>0.00001) return
            val end="end_"+id
            if (code=="INVALIDATED" || code=="MISSED") {
                pref.edit().putLong(end,now).remove("pending").apply()
                return
            }
            if (pref.contains(end)) return
            val ready=code=="ENTRY_READY" && d.optBoolean("confirmed")
            if (!ready && code!="WAIT_RETRACEMENT") return
            if (!ready && m.optJSONObject("pending")!=null) pref.edit().putString("pending",m.toString()).apply()
            val key="seen_"+id+"_"+code
            if (pref.contains(key)) return
            if (!ready) refresh()
            val title:String
            val body:String
            if (ready) {
                val plan=m.optJSONObject("executionPlan") ?: return
                val side=plan.optString("side")
                if (!plan.optBoolean("hasSetup") || side !in listOf("BUY","SELL")) return
                fun price(k:String)=String.format(Locale.US,"%.2f",plan.optDouble(k))
                if (!listOf("entry","sl","swingTp").all { plan.optDouble(it)>0.0 }) return
                title="Setup "+side+" · XAU/USD M5"
                body="Entry "+price("entry")+" · SL "+price("sl")+" · TP1 "+price("swingTp")+
                    (if (plan.optDouble("maxRunnerPrice")>0.0) " · TP2 "+price("maxRunnerPrice") else "")
            } else {
                title="XAU/USD M5 · Tunggu retracement"
                body=d.optString("reason","Konfirmasi M5 terbentuk. Periksa Mapping.")
            }
            val manager=c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel="amy_mapping_m5_v2"
            manager.createNotificationChannel(NotificationChannel(channel,"Setup Mapping M5",NotificationManager.IMPORTANCE_HIGH).apply {
                enableVibration(true)
                setSound(android.net.Uri.parse("android.resource://"+c.packageName+"/"+R.raw.amy_gold_chime),
                    android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_EVENT).build())
            })
            if (manager.getNotificationChannel(channel)?.importance==NotificationManager.IMPORTANCE_NONE) return
            val notification=NotificationCompat.Builder(c,channel)
                .setSmallIcon(R.drawable.ic_stat_amy_fx).setContentTitle(title).setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body)).setContentIntent(mappingIntent(c))
                .setPriority(NotificationCompat.PRIORITY_HIGH).setCategory(NotificationCompat.CATEGORY_EVENT)
                .setAutoCancel(true).build()
            manager.notify(id,50303,notification)
            val edit=pref.edit().putLong(key,now)
            if (ready) edit.putLong(end,now).remove("pending")
            for ((k,v) in pref.all) if (v is Long && now-v>86400000L) edit.remove(k)
            edit.apply()
        }
    }
}
