package com.amyelitesuite

import org.json.JSONObject
import java.math.BigDecimal
import java.time.Instant

internal val EXNESS_LEGACY_TF = listOf("M1","M5","M15","M30","H1","H4")
internal val EXNESS_BOTH_TF = listOf("M1","M3","M5","M15","M30","H1","H4")

internal data class ExnessCandleBar(val time:String,val open:BigDecimal,val high:BigDecimal,val low:BigDecimal,val close:BigDecimal)
internal data class ExnessCandlePage(val timeframe:String,val priceSide:String,val bid:List<ExnessCandleBar>,val ask:List<ExnessCandleBar>?)
internal class ExnessBothCandlesUnsupported:java.io.IOException("CANDLES_BOTH_UNSUPPORTED")

/** No interpolation, partial parsing or active candles: validate the complete page before showing either side. */
internal object ExnessTerminalCandlePage {
    private val steps=mapOf("M1" to 60L,"M3" to 180L,"M5" to 300L,"M15" to 900L,"M30" to 1800L,"H1" to 3600L,"H4" to 14400L)
    private fun price(value:Any?):BigDecimal {
        require(value is String || value is Number)
        val raw=value.toString()
        require(raw.length<=40&&raw.matches(Regex("[0-9]+(\\.[0-9]+)?")))
        return BigDecimal(raw).also{require(it.signum()>0&&it.toDouble().isFinite()&&it.toDouble()>0)}
    }
    private fun side(time:String,obj:JSONObject):ExnessCandleBar{
        val open=price(obj.get("open"));val high=price(obj.get("high"))
        val low=price(obj.get("low"));val close=price(obj.get("close"))
        require(high>=open&&high>=close&&low<=open&&low<=close)
        return ExnessCandleBar(time,open,high,low,close)
    }
    private fun crossed(bid:ExnessCandleBar,ask:ExnessCandleBar)=
        ask.open<bid.open||ask.high<bid.high||ask.low<bid.low||ask.close<bid.close

    fun parse(data:JSONObject,tf:String,both:Boolean,now:Instant=Instant.now()):ExnessCandlePage{
        require(tf in (if(both)EXNESS_BOTH_TF else EXNESS_LEGACY_TF))
        require(data.toString().toByteArray(Charsets.UTF_8).size<=32768)
        require(data.opt("ok")==true&&data.opt("isDemo")==true&&data.opt("timeframe")==tf)
        require(data.opt("activeCandleAvailable")==false&&data.opt("priceSide")== (if(both)"both" else "bid"))
        if(both){require(data.opt("contractVersion") is Number&&data.opt("contractVersion").toString()=="3")}
        else require(!data.has("contractVersion"))
        val checkedAt=Instant.parse(data.getString("checkedAt"))
        require(checkedAt>Instant.EPOCH&&checkedAt<=now.plusSeconds(5))
        val rows=data.getJSONArray("rows");require(rows.length()<=60)
        val step=steps.getValue(tf);val bid=ArrayList<ExnessCandleBar>();val ask=if(both)ArrayList<ExnessCandleBar>() else null
        var last:Instant?=null
        for(i in 0 until rows.length()){
            val r=rows.getJSONObject(i);val t=Instant.parse(r.getString("time"))
            require(t.nano==0&&t.epochSecond>=0&&t.epochSecond%step==0L&&(last==null||t>last)&&t.plusSeconds(step)<=checkedAt.minusSeconds(5))
            val time=t.toString();last=t
            if(both){
                val b=side(time,r.getJSONObject("bid"));val a=side(time,r.getJSONObject("ask"))
                require(!crossed(b,a));bid.add(b);ask!!.add(a)
            }else bid.add(side(time,r))
        }
        return ExnessCandlePage(tf,if(both)"both" else "bid",bid.toList(),ask?.toList())
    }
}
