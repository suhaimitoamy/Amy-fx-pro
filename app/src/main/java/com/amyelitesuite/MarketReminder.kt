package com.amyelitesuite

import android.app.*
import android.content.*
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import org.json.*
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

class MarketReminder: BroadcastReceiver() {
    companion object {
        private const val CHANNEL="amy.market.windows.v1"
        private const val CODE=99480
        private fun prefs(c:Context)=c.getSharedPreferences(CHANNEL,Context.MODE_PRIVATE)
        private fun active(c:Context)=prefs(c).getStringSet("active",emptySet()).orEmpty()
        private fun exact(c:Context)=Build.VERSION.SDK_INT<31 || c.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()
        private fun allowed(c:Context):Boolean{
            val manager=c.getSystemService(NotificationManager::class.java)
            return manager.areNotificationsEnabled() && manager.getNotificationChannel(CHANNEL)?.importance!=NotificationManager.IMPORTANCE_NONE
        }
        private fun events(c:Context,from:Instant)=MarketWindows.events(from,active(c),prefs(c).getStringSet("verifiedClosures",emptySet()).orEmpty())
        fun settings(c:Context):JSONObject{
            val obj=JSONObject()
            val items=JSONArray()
            val enabled=active(c)
            val now=Instant.now()
            for(r in MarketWindows.rules){
                val next=MarketWindows.events(now,setOf(r.id)).firstOrNull()
                items.put(JSONObject().put("id",r.id).put("group",r.group).put("active",r.id in enabled)
                    .put("label",next?.text()?:r.label))
            }
            val next=events(c,now).firstOrNull()
            return obj.put("items",items).put("allowed",allowed(c)).put("exact",exact(c))
                .put("next",next?.let{it.text()+" · "+MarketWindows.status(it.start)}?:"Nonaktif")
                .put("presence",InstallationPresence.enabled(c)).put("presenceState",InstallationPresence.status(c))
        }
        fun configure(c:Context,value:String){
            val ids=value.split(',').toSet().intersect(MarketWindows.rules.map{it.id}.toSet())
            prefs(c).edit().putStringSet("active",ids).apply()
            schedule(c)
        }
        private fun intent(c:Context,at:Long)=PendingIntent.getBroadcast(c,CODE,
            Intent(c,MarketReminder::class.java).setAction(CHANNEL).putExtra("at",at),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        @Synchronized fun schedule(c:Context){
            val manager=c.getSystemService(AlarmManager::class.java)
            val p=prefs(c)
            val now=System.currentTimeMillis()
            val prior=p.getLong("planned",0L)
            val from=if(now-prior in 0L..300000L && prior>p.getLong("last",0))prior else now+1
            val next=events(c,Instant.ofEpochMilli(from)).firstOrNull{it.start.toEpochMilli()>p.getLong("last",0)}
            if(next==null || !allowed(c)){
                manager.cancel(intent(c,0));p.edit().remove("planned").apply();return
            }
            val at=next.start.toEpochMilli()
            val pi=intent(c,at)
            p.edit().putLong("planned",at).apply()
            try{
                if(exact(c)) manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi)
                else manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi)
            }catch(_:SecurityException){manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi)}
        }
        @Synchronized private fun receive(c:Context,at:Long){
            val p=prefs(c)
            val now=System.currentTimeMillis()
            if(at!=p.getLong("planned",0L)||at<=p.getLong("last",0L)||now-at !in 0L..300000L||!allowed(c))return
            val start=Instant.ofEpochMilli(at)
            val matches=events(c,start).filter{it.start==start && (it.end==null || it.end.toEpochMilli()>now)}
            if(matches.isEmpty())return
            val manager=c.getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(NotificationChannel(CHANNEL,"Jam pasar dan ICT",NotificationManager.IMPORTANCE_HIGH))
            val open=Intent(c,MainActivity::class.java).apply{
                flags=Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                data=Uri.parse("amyfx-internal://market/"+at)
                putExtra("target_url","https://appassets.androidplatform.net/assets/index.html#market-hours")
            }
            val click=PendingIntent.getActivity(c,CODE,open,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val time=DateTimeFormatter.ofPattern("HH.mm").withZone(ZoneId.of("Asia/Makassar")).format(start)
            val text=matches.joinToString("\n"){it.text()}+"\n"+MarketWindows.status(start)+"\nJadwal nominal · Periksa hari libur dan feed."
            val notice=NotificationCompat.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("$time WITA · "+matches.joinToString(" + "){it.rule.label})
                .setContentText(MarketWindows.status(start)).setStyle(NotificationCompat.BigTextStyle().bigText(text))
                .setOnlyAlertOnce(true).setContentIntent(click).setAutoCancel(true).build()
            manager.notify(CHANNEL+at,CODE,notice)
            p.edit().putLong("last",at).putLong("posted",now).remove("planned").commit()
        }
    }
    override fun onReceive(context:Context,intent:Intent){
        try{if(intent.action==CHANNEL)receive(context,intent.getLongExtra("at",0L))}
        finally{schedule(context)}
    }
}
