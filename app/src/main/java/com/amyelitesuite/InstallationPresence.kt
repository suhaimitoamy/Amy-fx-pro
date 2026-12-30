package com.amyelitesuite

import android.content.Context
import android.os.Handler
import android.os.Looper
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.UUID
import java.util.concurrent.Executors

object InstallationPresence {
    private val loop=Handler(Looper.getMainLooper())
    private val queue=Executors.newSingleThreadExecutor()
    private val client=OkHttpClient.Builder().followRedirects(false).build()
    private var visible=false
    private var job:Runnable?=null
    private fun prefs(c:Context)=c.getSharedPreferences("amy.presence",Context.MODE_PRIVATE)
    fun enabled(c:Context)=prefs(c).getBoolean("optIn",false)
    fun status(c:Context)=prefs(c).getString("status","")?:""
    fun consent(c:Context,yes:Boolean){
        if (BuildConfig.BROKER_BETA) return
        val ctx=c.applicationContext
        loop.post {
            if(!prefs(ctx).edit().putBoolean("optIn",yes).putBoolean("revoke",!yes)
                    .putString("status",if(yes)"Menunggu sinkronisasi" else "Pencabutan tertunda").commit())return@post
            lifecycle(ctx,visible)
        }
    }
    fun lifecycle(c:Context,foreground:Boolean){
        if (BuildConfig.BROKER_BETA) return
        val ctx=c.applicationContext
        visible=foreground
        job?.let{loop.removeCallbacks(it)}
        if(!enabled(ctx) && !prefs(ctx).getBoolean("revoke",false))return
        job=Runnable {
            send(ctx,foreground)
            if(visible && enabled(ctx))job?.let{loop.postDelayed(it,300000L)}
        }
        loop.postDelayed(job!!,if(foreground)0L else 1500L)
    }
    private fun send(ctx:Context,foreground:Boolean){
        queue.execute {
            val p=prefs(ctx)
            val revoke=p.getBoolean("revoke",false)
            if(!revoke && !enabled(ctx))return@execute
            val id=p.getString("id",null)?:UUID.randomUUID().toString()
            val seq=p.getLong("seq",0L)+1
            if(!p.edit().putLong("seq",seq).putString("id",id).commit())return@execute
            val ok=runCatching {
                val row=JSONObject().put("consent",1).put("seq",seq).put("installation",id)
                    .put("state",if(revoke)"revoke" else if(foreground)"foreground" else "background")
                    .put("appVersion",BuildConfig.VERSION_NAME).put("deviceId",FcmDeviceRegistrar.deviceId(ctx))
                val req=Request.Builder().url("https://amy-fx.vercel.app/api/presence")
                    .header("x-amy-device-token",ScalperDeviceIdentity.token(ctx))
                    .post(row.toString().toRequestBody("application/json".toMediaType())).build()
                client.newCall(req).execute().use{it.isSuccessful}
            }.getOrDefault(false)
            if(revoke && ok)p.edit().remove("id").remove("revoke").putString("status","Laporan dicabut").apply()
            else if(!revoke && enabled(ctx))p.edit().putString("status",if(ok)"Tersinkron" else "Sinkronisasi tertunda").apply()
        }
    }
}
