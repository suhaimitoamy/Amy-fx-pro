package com.amyelitesuite

import android.Manifest
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.work.CoroutineWorker
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.time.Instant

object NewsNotificationDispatcher {
    private const val MAX_AGE=90*60*1000L
    fun enabled(context:Context)=context.getSharedPreferences("amyfx_news_settings",Context.MODE_PRIVATE).getBoolean("news_notifications_enabled",true)
    fun fresh(time:String,now:Long=System.currentTimeMillis(),required:Boolean=true):Boolean{
        if(time.isBlank())return !required
        val ms=runCatching{Instant.parse(time).toEpochMilli()}.getOrNull()?:return false
        return ms in (now-MAX_AGE)..now
    }
    fun sourceKey(source:String,id:String)=when{
        source.equals("biquote",true)||source.equals("BIQUOTE_NEWS",true)->"biquote"
        source.equals("SM_News_24h",true)||source.equals("telegram",true)||source.isBlank()&&id.all{it.isDigit()}&&id.isNotBlank()->"sm"
        else->"other"
    }
    fun validOriginal(text:String)=text.isNotBlank()&&!text.startsWith("Terjemahan Bahasa Indonesia belum tersedia",true)&&!text.startsWith("Berita baru tersedia. Terjemahan Bahasa Indonesia sedang disiapkan",true)
    private fun allowed(context:Context)=enabled(context)&&(Build.VERSION.SDK_INT<Build.VERSION_CODES.TIRAMISU||
        ContextCompat.checkSelfPermission(context,Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)
    suspend fun dispatch(context:Context,source:String,id:String,title:String,original:String,feed:String="",language:String="",time:String="",requiredTime:Boolean=true){
        if(!allowed(context)||!validOriginal(original)||!fresh(time,required=requiredTime))return
        val key=AmyFxNotificationGate.newsIdentityKey(sourceKey(source,id),id,original)
        val translated=try{NewsLocalTranslator.translate(context,original,language,feed)}catch(error:kotlinx.coroutines.CancellationException){throw error}catch(_:Exception){original}
        if(!allowed(context)||!fresh(time,required=requiredTime))return
        if(!AmyFxNotificationGate.shouldNotify(context,key,System.currentTimeMillis()))return
        val selected=if(NewsLocalTranslator.preference(context).original)original else translated
        val safe=NewsLanguagePolicy.safeBody(selected,if(selected!=original)876 else 900)
        val body=if(selected!=original&&safe.isNotBlank())"$safe\n(Terjemahan otomatis)" else safe
        val target="https://appassets.androidplatform.net/assets/apps/market-intel/index.html"+if(id.isNotBlank())"#news=${Uri.encode(id)}" else ""
        val intent=Intent(context,MainActivity::class.java).apply{
            flags=Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("target_url",target)
            putExtra("amyfx_route","MarketIntel")
            data=Uri.parse(target)
        }
        val stableId=AmyFxNotificationGate.stableId(key,0)
        val pending=PendingIntent.getActivity(context,stableId,intent,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val notification=NotificationCompat.Builder(context,AmyFxApplication.NEWS_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_amy_fx).setContentTitle(title).setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body)).setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setDefaults(NotificationCompat.DEFAULT_ALL).setAutoCancel(true).setContentIntent(pending).build()
        (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).notify(stableId,notification)
    }
    fun enqueue(context:Context,source:String,id:String,title:String,original:String,feed:String="",language:String="",time:String="",requiredTime:Boolean=true){
        if(!allowed(context)||!validOriginal(original)||!fresh(time,required=requiredTime))return
        val key=AmyFxNotificationGate.newsIdentityKey(sourceKey(source,id),id,original)
        val data=Data.Builder().putString("source",source.take(48)).putString("id",id.take(200)).putString("title",title.take(120))
            .putString("original",original.take(1500)).putString("feed",feed.take(1200)).putString("language",language.take(12)).putString("time",time.take(50))
            .putBoolean("requiredTime",requiredTime).build()
        val request=OneTimeWorkRequestBuilder<NewsNotificationWorker>().setInputData(data).build()
        WorkManager.getInstance(context).enqueueUniqueWork("amy_news_$key",ExistingWorkPolicy.KEEP,request)
    }
}

class NewsNotificationWorker(context:Context,params:WorkerParameters):CoroutineWorker(context,params){
    override suspend fun doWork():Result{
        val d=inputData
        NewsNotificationDispatcher.dispatch(applicationContext,d.getString("source").orEmpty(),d.getString("id").orEmpty(),d.getString("title")?:"Breaking News XAU/USD",d.getString("original").orEmpty(),d.getString("feed").orEmpty(),d.getString("language").orEmpty(),d.getString("time").orEmpty(),d.getBoolean("requiredTime",true))
        return Result.success()
    }
}
