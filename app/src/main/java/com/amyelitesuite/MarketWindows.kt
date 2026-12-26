package com.amyelitesuite

import java.time.*
import java.time.format.DateTimeFormatter

object MarketWindows {
    private val ny=ZoneId.of("America/New_York")
    private val wita=ZoneId.of("Asia/Makassar")
    private val time=DateTimeFormatter.ofPattern("HH.mm").withZone(wita)
    data class Rule(val id:String,val label:String,val group:String,val hour:Int,val until:Int?=null,val zone:ZoneId=ny)
    data class Event(val rule:Rule,val start:Instant,val end:Instant?,val origin:LocalDate){
        fun text()=rule.label+" · "+time.format(start)+(end?.let{"–"+time.format(it)}?:"")+" WITA"
    }
    val rules=listOf(
        Rule("tokyo","Tokyo","Sesi pasar",9,null,ZoneId.of("Asia/Tokyo")),
        Rule("london","London","Sesi pasar",8,null,ZoneId.of("Europe/London")),
        Rule("newYork","New York","Sesi pasar",8),
        Rule("asia","ICT Asia Range","ICT",20,24),
        Rule("lkz","London Killzone","ICT",2,5),
        Rule("nkz","NY Killzone","ICT",7,10),
        Rule("lc","London Close","ICT",10,12),
        Rule("sbl","Silver Bullet London","Silver Bullet",3,4),
        Rule("sba","Silver Bullet NY AM","Silver Bullet",10,11),
        Rule("sbp","Silver Bullet NY PM","Silver Bullet",14,15)
    )
    fun status(t:Instant)=if(ny.rules.isDaylightSavings(t))"New York · EDT, DST aktif" else "New York · EST, DST nonaktif"
    fun events(from:Instant,active:Set<String>,closures:Set<String> = emptySet()):List<Event>{
        return rules.filter{it.id in active}.flatMap { rule ->
            val local=from.atZone(rule.zone).toLocalDate()
            (0L..14L).mapNotNull { plus ->
                val date=local.plusDays(plus)
                val weekday=date.dayOfWeek.value
                val valid=if(rule.id=="asia")weekday==7||weekday<=4 else weekday<=5
                if(!valid || (rule.id+"@"+date) in closures)return@mapNotNull null
                fun instant(hour:Int)=date.atStartOfDay().plusHours(hour.toLong()).atZone(rule.zone).toInstant()
                val start=instant(rule.hour)
                if(start<from)null else Event(rule,start,rule.until?.let{instant(it)},date)
            }
        }.sortedBy{it.start}
    }
}
