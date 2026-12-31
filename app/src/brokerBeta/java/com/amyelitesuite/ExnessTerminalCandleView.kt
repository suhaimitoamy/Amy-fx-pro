package com.amyelitesuite

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.View
import android.view.ViewConfiguration
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

internal class ExnessTerminalCandleView(context:Context):View(context){
    private data class Bar(val time:String,val open:Double,val high:Double,val low:Double,val close:Double,val exact:ExnessCandleBar)
    private data class Plot(val start:Int,val end:Int,val high:Double,val low:Double,val width:Float,val top:Float,val bottom:Float){
        val step:Float get()=width/(end-start).coerceAtLeast(1)
        fun y(v:Double)=bottom-((v-low)/max(high-low,0.001)).toFloat()*(bottom-top)
    }
    private var rows=emptyList<Bar>()
    private var side="Bid"
    private val paint=Paint(Paint.ANTI_ALIAS_FLAG)
    private var visible=40
    private var offset=0
    private var selected=-1
    private var downX=0f
    private var downY=0f
    private var downOffset=0
    private var downStep=1f
    private var gesture=0
    private var scaled=false
    private val slop=ViewConfiguration.get(context).scaledTouchSlop
    private val density get()=resources.displayMetrics.density
    private fun fmt(v:Double)=String.format(java.util.Locale.US,"%.3f",v)
    private fun plot():Plot?{
        if(rows.isEmpty()||width<=0||height<=0)return null
        paint.textSize=12f*resources.displayMetrics.scaledDensity
        val end=(rows.size-offset).coerceIn(1,rows.size)
        val start=max(0,end-visible)
        val shown=rows.subList(start,end)
        val h=shown.maxOf{it.high};val l=shown.minOf{it.low}
        val range=max(h-l,0.001)
        val axis=(0..4).maxOf{paint.measureText(fmt(l+range*it/4))}+14f*density
        val textHeight=paint.fontMetrics.let{it.descent-it.ascent}
        val top=2*textHeight+12f*density
        val bottom=max(top+1f,height-textHeight-10f*density)
        return Plot(start,end,h,l,max(1f,width-axis),top,bottom)
    }
    private fun describeSelection(){
        val b=rows.getOrNull(selected)
        contentDescription=if(b==null)"Chart $side, candle tertutup" else {
            val time=witaTime(b.time);val x=b.exact
            "Chart $side, $time WITA, buka ${x.open.toPlainString()}, tertinggi ${x.high.toPlainString()}, terendah ${x.low.toPlainString()}, tutup ${x.close.toPlainString()}"
        }
    }
    private fun witaTime(value:String)=java.time.Instant.parse(value).atZone(java.time.ZoneId.of("Asia/Makassar")).format(java.time.format.DateTimeFormatter.ofPattern("dd MMM HH:mm",java.util.Locale.US))
    init{importantForAccessibility=IMPORTANT_FOR_ACCESSIBILITY_YES;describeSelection()}
    private fun keepSelection(){val p=plot();if(p==null||selected !in p.start until p.end){selected=-1;describeSelection()}}
    private val scale=ScaleGestureDetector(context,object:ScaleGestureDetector.SimpleOnScaleGestureListener(){
        override fun onScaleBegin(d:ScaleGestureDetector):Boolean{
            scaled=true;gesture=1;parent?.requestDisallowInterceptTouchEvent(true);return true
        }
        override fun onScale(d:ScaleGestureDetector):Boolean{
            visible=(visible/d.scaleFactor).toInt().coerceIn(8,60)
            offset=offset.coerceIn(0,max(0,rows.size-visible));keepSelection();invalidate();return true
        }
    })
    fun clear(sideValue:String="Bid"){rows=emptyList();side=sideValue;selected=-1;offset=0;visible=40;describeSelection();invalidate()}
    fun setCandles(data:List<ExnessCandleBar>,sideValue:String,preserveViewport:Boolean):Int{
        val selectedTime=rows.getOrNull(selected)?.time
        val panned=offset>0
        val endTime=rows.getOrNull(rows.lastIndex-offset)?.time
        rows=data.map{b->Bar(b.time,b.open.toDouble(),b.high.toDouble(),b.low.toDouble(),b.close.toDouble(),b)}
        side=sideValue
        if(!preserveViewport){visible=40;offset=0;selected=-1}
        else{
            // Use candle open time, not index, so a refresh that drops older
            // candles preserves the user's anchor when that candle remains.
            val endIndex=if(panned&&endTime!=null)rows.indexOfLast{java.time.Instant.parse(it.time)<=java.time.Instant.parse(endTime)} else rows.lastIndex
            offset=if(panned&&endIndex>=0)(rows.lastIndex-endIndex).coerceIn(0,max(0,rows.size-visible)) else 0
            selected=if(selectedTime==null)-1 else rows.indexOfFirst{it.time==selectedTime}
        }
        keepSelection();describeSelection();invalidate();return rows.size
    }
    override fun onDraw(c:Canvas){
        super.onDraw(c);c.drawColor(Color.rgb(13,21,32));paint.color=Color.rgb(176,189,204);paint.textSize=12f*resources.displayMetrics.scaledDensity
        val p=plot()
        if(p==null){c.drawText("Belum ada candle tertutup",8f*density,height/2f,paint);return}
        val shown=rows.subList(p.start,p.end)
        val range=max(p.high-p.low,0.001)
        val fm=paint.fontMetrics
        val lh=fm.descent-fm.ascent
        for(i in 0..4){
            val price=p.low+range*i/4;val y=p.y(price)
            paint.color=Color.rgb(44,60,80);c.drawLine(0f,y,p.width,y,paint)
            paint.color=Color.rgb(176,189,204);c.drawText(fmt(price),p.width+5f*density,y.coerceIn(p.top-fm.ascent,p.bottom-fm.descent),paint)
        }
        c.save();c.clipRect(0f,p.top,p.width,p.bottom)
        for((i,b) in shown.withIndex()){
            val x=(i+.5f)*p.step
            paint.color=if(b.close>=b.open)Color.rgb(66,214,170) else Color.rgb(255,133,143)
            c.drawLine(x,p.y(b.high),x,p.y(b.low),paint)
            val a=p.y(max(b.open,b.close));val z=p.y(kotlin.math.min(b.open,b.close))
            c.drawRect(x-p.step*.28f,a,x+p.step*.28f,max(a+1f,z),paint)
        }
        if(selected in p.start until p.end){
            val x=(selected-p.start+.5f)*p.step
            paint.color=Color.rgb(84,181,255);c.drawLine(x,p.top,x,p.bottom,paint)
        }
        c.restore()
        paint.color=Color.rgb(176,189,204)
        val b=rows.getOrNull(selected.takeIf{it in p.start until p.end}?:-1)
        val title=if(b!=null)"$side · O ${b.exact.open.toPlainString()}   H ${b.exact.high.toPlainString()}" else "$side · candle tertutup"
        val y=4f*density-fm.ascent
        c.drawText(title,5f*density,y,paint)
        if(b!=null)c.drawText("L ${b.exact.low.toPlainString()}   C ${b.exact.close.toPlainString()}",5f*density,y+lh,paint)
        val time=witaTime((b?:shown.last()).time)
        c.drawText(time+" WITA",5f*density,height-4f*density-fm.descent,paint)
    }
    override fun onTouchEvent(event:MotionEvent):Boolean{
        if(event.actionMasked==MotionEvent.ACTION_DOWN){
            downX=event.x;downY=event.y;downOffset=offset;downStep=plot()?.step?:1f;gesture=0;scaled=false
            parent?.requestDisallowInterceptTouchEvent(false)
        }
        if(event.pointerCount>1){gesture=1;parent?.requestDisallowInterceptTouchEvent(true)}
        scale.onTouchEvent(event)
        when(event.actionMasked){
            MotionEvent.ACTION_DOWN->return true
            MotionEvent.ACTION_MOVE->{
                val dx=event.x-downX;val dy=event.y-downY
                if(gesture==0&&(abs(dx)>slop||abs(dy)>slop)){
                    gesture=if(abs(dx)>abs(dy))1 else 2
                    if(gesture==1)parent?.requestDisallowInterceptTouchEvent(true)
                }
                if(gesture==1&&!scaled&&event.pointerCount==1){
                    offset=(downOffset+(dx/max(1f,downStep)).toInt()).coerceIn(0,max(0,rows.size-visible));keepSelection();invalidate()
                }
            }
            MotionEvent.ACTION_UP->{
                if(!scaled&&gesture==0){val p=plot();if(p!=null&&event.x in 0f..p.width&&event.y in p.top..p.bottom){
                    selected=p.start+(event.x/p.step).toInt().coerceIn(0,p.end-p.start-1);describeSelection();performClick();invalidate()
                }}
                parent?.requestDisallowInterceptTouchEvent(false)
            }
            MotionEvent.ACTION_CANCEL->parent?.requestDisallowInterceptTouchEvent(false)
        }
        return true
    }
    override fun performClick():Boolean{super.performClick();return true}
}
