package com.amyelitesuite

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.View
import org.json.JSONArray
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

internal class ExnessTerminalCandleView(context:Context):View(context){
    private data class Bar(val time:String,val open:Double,val high:Double,val low:Double,val close:Double)
    private var rows=emptyList<Bar>()
    private val paint=Paint(Paint.ANTI_ALIAS_FLAG)
    private var visible=40
    private var offset=0
    private var selected=-1
    private var downX=0f
    private var downOffset=0
    private var scaling=false
    private val scale=ScaleGestureDetector(context,object:ScaleGestureDetector.SimpleOnScaleGestureListener(){
        override fun onScaleBegin(d:ScaleGestureDetector):Boolean{scaling=true;return true}
        override fun onScale(d:ScaleGestureDetector):Boolean{visible=(visible/d.scaleFactor).toInt().coerceIn(8,60);offset=offset.coerceIn(0,max(0,rows.size-visible));invalidate();return true}
    })
    fun clear(){rows=emptyList();selected=-1;offset=0;invalidate()}
    fun setCandles(data:JSONArray){rows=(0 until data.length()).mapNotNull{i->runCatching{val o=data.getJSONObject(i);val b=Bar(o.getString("time"),o.getDouble("open"),o.getDouble("high"),o.getDouble("low"),o.getDouble("close"));require(listOf(b.open,b.high,b.low,b.close).all{it.isFinite()&&it>0}&&b.high>=max(b.open,b.close)&&b.low<=min(b.open,b.close));b}.getOrNull()};offset=0;selected=-1;invalidate()}
    override fun onDraw(c:Canvas){super.onDraw(c);c.drawColor(Color.rgb(12,20,29));paint.color=Color.LTGRAY;paint.textSize=12f*resources.displayMetrics.scaledDensity
        if(rows.isEmpty()){c.drawText("Belum ada candle tertutup",16f,height/2f,paint);return}
        val end=(rows.size-offset).coerceIn(1,rows.size);val start=max(0,end-visible);val shown=rows.subList(start,end);val h=shown.maxOf{it.high};val l=shown.minOf{it.low};val range=max(h-l,0.001);val plotW=max(1f,width-72f*resources.displayMetrics.density);val density=resources.displayMetrics.density;val top=44f*density;val bottom=max(top+1,height-28f*density);val dx=plotW/shown.size;fun y(v:Double)=bottom-((v-l)/range).toFloat()*(bottom-top)
        for(i in 0..4){val p=l+range*i/4;val yy=y(p);paint.color=Color.rgb(39,52,63);c.drawLine(0f,yy,plotW,yy,paint);paint.color=Color.LTGRAY;c.drawText(String.format(java.util.Locale.US,"%.3f",p),plotW+4f,yy,paint)}
        for((i,b) in shown.withIndex()){val x=(i+.5f)*dx;paint.color=if(b.close>=b.open)Color.rgb(45,205,149) else Color.rgb(240,91,105);c.drawLine(x,y(b.high),x,y(b.low),paint);val a=y(max(b.open,b.close));val z=y(min(b.open,b.close));c.drawRect(x-dx*.28f,a,x+dx*.28f,max(a+1f,z),paint)}
        paint.color=Color.LTGRAY;val selectedBar=rows.getOrNull(selected);val title=if(selectedBar!=null) "O ${selectedBar.open}  H ${selectedBar.high}" else "Bid · candle tertutup";c.drawText(title,4f*density,16f*density,paint);if(selectedBar!=null)c.drawText("L ${selectedBar.low}  C ${selectedBar.close}",4f*density,32f*density,paint);val time=runCatching{java.time.Instant.parse((selectedBar?:shown.last()).time).atZone(java.time.ZoneId.of("Asia/Makassar")).format(java.time.format.DateTimeFormatter.ofPattern("dd MMM HH:mm"))}.getOrDefault("—");c.drawText(time+" WITA",4f*density,height-6f*density,paint)
    }
    override fun onTouchEvent(event:MotionEvent):Boolean{parent?.requestDisallowInterceptTouchEvent(true);scale.onTouchEvent(event);when(event.actionMasked){MotionEvent.ACTION_DOWN->{downX=event.x;downOffset=offset;scaling=false;return true};MotionEvent.ACTION_MOVE->{if(!scaling&&event.pointerCount==1){val dx=max(1f,width.toFloat()/visible);offset=(downOffset+((event.x-downX)/dx).toInt()).coerceIn(0,max(0,rows.size-visible));invalidate()}};MotionEvent.ACTION_UP->{if(!scaling&&abs(event.x-downX)<8&&rows.isNotEmpty()){val end=rows.size-offset;val start=max(0,end-visible);val w=max(1f,width-72f*resources.displayMetrics.density);selected=start+(event.x/w*(end-start)).toInt().coerceIn(0,end-start-1);performClick();invalidate()};parent?.requestDisallowInterceptTouchEvent(false)};MotionEvent.ACTION_CANCEL->{parent?.requestDisallowInterceptTouchEvent(false)}};return true}
    override fun performClick():Boolean{super.performClick();return true}
}
