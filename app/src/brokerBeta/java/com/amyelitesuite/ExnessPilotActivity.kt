package com.amyelitesuite

import android.app.Activity
import android.os.Bundle
import android.os.Build
import android.os.CancellationSignal
import android.hardware.biometrics.BiometricPrompt
import android.app.AlertDialog
import android.graphics.Color
import android.content.res.ColorStateList
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.StateListDrawable
import android.graphics.Typeface
import android.text.InputType
import android.view.View
import android.view.WindowManager
import android.view.Gravity
import android.os.Handler
import android.os.Looper
import android.widget.*
import org.json.JSONObject
import java.util.concurrent.Executors

class ExnessPilotActivity : Activity() {
    private val executor=Executors.newSingleThreadExecutor()
    private lateinit var client:ExnessPilotDeviceClient
    private lateinit var code:EditText
    private lateinit var connectionHelp:TextView
    private lateinit var status:TextView
    private lateinit var terminalTitle:TextView
    private var maskedAccount:String?=null
    private var expectedMaskedAccount:String?=null
    private lateinit var connect:Button
    private lateinit var refresh:Button
    private lateinit var quote:Button
    private lateinit var forget:Button
    private lateinit var body:LinearLayout
    private lateinit var scrollHost:ScrollView
    private lateinit var tabs:LinearLayout
    private lateinit var priceView:QuoteSummary
    private lateinit var accountView:AccountSummary
    private lateinit var candleView:ExnessTerminalCandleView
    private lateinit var chartStatus:TextView
    private lateinit var chartCompatibility:TextView
    private lateinit var chartTitle:TextView
    private lateinit var chartRefresh:Button
    private lateinit var bidSide:Button
    private lateinit var askSide:Button
    private enum class CandleContract { UNKNOWN,BOTH,LEGACY }
    private var candleContract=CandleContract.UNKNOWN
    private var chartPage:ExnessCandlePage?=null
    private var chartSide="Bid"
    private var chartRequestId=0L
    private lateinit var positionView:PositionSummary
    private lateinit var closePosition:Button
    private var closeEnabled=false
    private var selectedPosition:String?=null
    private var exposureKnown=false
    private var exposureCheckedAt=0L
    private var isFlat=false
    private lateinit var historyView:TextView
    private lateinit var moreHistory:Button
    private lateinit var timeframes:LinearLayout
    private val pages=LinkedHashMap<String,LinearLayout>()
    private val nav=LinkedHashMap<String,Button>()
    private var tab="Harga"
    private var timeframe="M5"
    private var portfolio=ExnessTerminalPortfolio.initial()
    private var terminalReadEnabled=false
    private val handler=Handler(Looper.getMainLooper())
    private var sharedQuotes=false
    private var lastQuote:JSONObject?=null
    private var overviewRefreshAt=0L
    private val ticker=object:Runnable{override fun run(){
        if(!foreground)return
        lastQuote?.let{priceView.text=priceText(it)}
        if(System.currentTimeMillis()-exposureCheckedAt>60000L){
            exposureKnown=false;selectedPosition=null
            if(exposureCheckedAt>0L&&portfolio.snapshot!=null){isFlat=false;exposureCheckedAt=0L;positionView.text="Posisi belum tersedia / tertunda.";accountView.text="Data akun tertunda · perbarui kembali."}
            showControls()
        }
        if(!busy&&!manualConfirm&&!unresolved&&capabilitiesKnown&&::client.isInitialized&&client.paired()){
            val now=System.currentTimeMillis()
            if(now>=overviewRefreshAt){overviewRefreshAt=now+60000L;loadOverview()}
            else if(terminalReadEnabled&&tab=="Trade"&&now-exposureCheckedAt>30000L){loadPositions()}
            else if(sharedQuotes&&(tab=="Harga"||tab=="Chart")){loadPrice()}
        }
        handler.postDelayed(this,8000L)
    }}
    private var busy=false
    @Volatile private var foreground=false
    @Volatile private var generation=0L
    private lateinit var trading:TextView
    private lateinit var buy:Button
    private lateinit var sell:Button
    private lateinit var checkTrade:Button
    private lateinit var lastOrder:Button
    private var tradeEnabled=false
    private var unresolved=false
    private var capabilitiesKnown=false
    private var activeId:String?=null
    private var activeStatus:String?=null
    private var auth:CancellationSignal?=null
    private var preview:AlertDialog?=null
    private var manualConfirm=false
    private val terminal=setOf("CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED")
    private fun dp(n:Int)=(n*resources.displayMetrics.density).toInt()
    private val bg=Color.rgb(13,21,32)
    private val surface=Color.rgb(21,34,50)
    private val line=Color.rgb(44,60,80)
    private val ink=Color.rgb(241,245,250)
    private val muted=Color.rgb(176,189,204)
    private val accent=Color.rgb(84,181,255)
    private val positive=Color.rgb(66,214,170)
    private val negative=Color.rgb(255,133,143)
    private val warning=Color.rgb(255,209,102)
    private fun panel(fill:Int=surface,stroke:Int=line,radius:Int=10)=GradientDrawable().apply{
        setColor(fill);cornerRadius=dp(radius).toFloat();setStroke(dp(1),stroke)
    }
    private fun buttonStyle(v:Button,activeColor:Int=accent,tabButton:Boolean=false,tradeButton:Boolean=false){
        v.isAllCaps=false;v.textSize=if(tabButton)11f else 14f
        v.minimumHeight=dp(48);v.minHeight=dp(48);v.minimumWidth=0;v.minWidth=0
        v.setPadding(dp(if(tabButton)3 else 8),dp(6),dp(if(tabButton)3 else 8),dp(6))
        v.background=StateListDrawable().apply{
            addState(intArrayOf(-android.R.attr.state_enabled),panel(bg,line,8))
            addState(intArrayOf(android.R.attr.state_pressed),panel(line,activeColor,8))
            addState(intArrayOf(android.R.attr.state_selected),panel(surface,activeColor,8))
            addState(intArrayOf(),panel(surface,if(tradeButton)activeColor else line,8))
        }
        v.setTextColor(ColorStateList(arrayOf(intArrayOf(-android.R.attr.state_enabled),intArrayOf(android.R.attr.state_selected),intArrayOf()),intArrayOf(muted,activeColor,if(tradeButton)activeColor else ink)))
        v.stateListAnimator=null
    }
    private fun cardText(v:TextView){v.background=panel();v.setPadding(dp(10),dp(8),dp(10),dp(8))}
    private fun addDivider(parent:LinearLayout){parent.addView(View(this).apply{setBackgroundColor(line)},LinearLayout.LayoutParams(-1,dp(1)))}
    private fun valColor(x:String):Int=when{
        x.trim().startsWith("-")->negative
        x.trim().startsWith("+")->positive
        else->ink
    }
    private fun compactRow(parent:LinearLayout,key:String,value:String,highlight:Boolean=false){
        val row=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL;gravity=Gravity.CENTER_VERTICAL;setPadding(0,dp(4),0,dp(4))}
        val k=label(key,if(highlight)14f else 13f).apply{setTextColor(muted);setPadding(0,0,dp(8),0)}
        val v=label(value,if(highlight)20f else 15f).apply{gravity=Gravity.END;setPadding(0,0,0,0);setTextColor(if(highlight)valColor(value) else ink);setTypeface(null,Typeface.BOLD)}
        row.addView(k,LinearLayout.LayoutParams(0,-2,1f));row.addView(v,LinearLayout.LayoutParams(0,-2,1f))
        parent.addView(row)
    }
    private inner class AccountSummary:LinearLayout(this@ExnessPilotActivity){
        var text:CharSequence=""
            set(value){field=value;removeAllViews()
                val lines=value.toString().lines().filter{it.isNotBlank()}
                val gain=lines.firstOrNull{it.startsWith("P/L mengambang:")}
                if(gain!=null){compactRow(this,"P/L mengambang:",gain.substringAfter(":").trim(),true);addDivider(this)}
                for(entry in lines){if(entry==gain)continue
                    if(entry.contains(":")&&!entry.startsWith("Data "))compactRow(this,entry.substringBefore(":")+":",entry.substringAfter(":").trim())
                    else addView(label(entry,13f).apply{setTextColor(muted)})
                }
            }
        init{orientation=VERTICAL;background=panel();setPadding(dp(12),dp(8),dp(12),dp(8))}
    }
    private inner class QuoteSummary:LinearLayout(this@ExnessPilotActivity){
        var text:CharSequence=""
            set(value){field=value;removeAllViews()
                val l=value.toString().lines();val first=l.firstOrNull().orEmpty()
                if(first.startsWith("Bid:")&&first.contains("Ask:")){
                    val row=LinearLayout(this@ExnessPilotActivity).apply{orientation=HORIZONTAL}
                    for((title,amount) in listOf("Bid:" to first.substringAfter("Bid:").substringBefore("Ask:").trim(),"Ask:" to first.substringAfter("Ask:").trim())){
                        val col=LinearLayout(this@ExnessPilotActivity).apply{orientation=VERTICAL;setPadding(dp(10),dp(8),dp(10),dp(8));background=panel()}
                        col.addView(label(title,13f).apply{setTextColor(muted)})
                        col.addView(label(amount,22f).apply{setTypeface(null,Typeface.BOLD)})
                        row.addView(col,LinearLayout.LayoutParams(0,-2,1f).apply{setMargins(dp(3),0,dp(3),0)})
                    }
                    addView(row)
                    if(l.size>1)addView(label(l.drop(1).joinToString("\n"),13f).apply{setTextColor(muted)})
                }else addView(label(value.toString(),15f).apply{setTextColor(muted)})
            }
        init{orientation=VERTICAL}
    }
    private inner class PositionSummary:LinearLayout(this@ExnessPilotActivity){
        var text:CharSequence=""
            set(value){field=value;removeAllViews()
                for(entry in value.toString().lines().filter{it.isNotBlank()}){
                    val section=entry.startsWith("POSISI")||entry.startsWith("ORDER")
                    if(section&&childCount>0)addDivider(this)
                    addView(label(entry,if(section)14f else 13f).apply{setTextColor(if(section)accent else ink);if(section)setTypeface(null,Typeface.BOLD)})
                }
            }
        init{orientation=VERTICAL;background=panel();setPadding(dp(10),dp(5),dp(10),dp(5))}
    }
    override fun onCreate(savedInstanceState:Bundle?){
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        val root=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(12),dp(8),dp(12),dp(12));setBackgroundColor(bg)}
        root.addView(label("AMY FX PRO  ·  TERMINAL",12f).apply{setTextColor(accent);setTypeface(null,Typeface.BOLD);setPadding(0,0,0,dp(2))})
        terminalTitle=TextView(this).apply{text="DEMO · Belum terhubung";textSize=16f;setTextColor(ink);setTypeface(null,Typeface.BOLD)}
        root.addView(terminalTitle)
        status=label("Memeriksa sambungan…",13f);cardText(status);status.accessibilityLiveRegion=View.ACCESSIBILITY_LIVE_REGION_POLITE;root.addView(status)
        val scroll=ScrollView(this).apply{isSaveEnabled=false;isFillViewport=true};scrollHost=scroll
        body=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL}
        scroll.addView(body);root.addView(scroll,LinearLayout.LayoutParams(-1,0,1f))
        tabs=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL;gravity=Gravity.CENTER}
        root.addView(tabs,LinearLayout.LayoutParams(-1,-2));setContentView(root)
        if(Build.VERSION.SDK_INT>=21){root.setOnApplyWindowInsetsListener{v,insets->v.setPadding(dp(12),insets.systemWindowInsetTop+dp(8),dp(12),insets.systemWindowInsetBottom+dp(6));insets};root.requestApplyInsets()}
        for(name in listOf("Harga","Chart","Trade","Riwayat","Koneksi")){
            val page=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;visibility=View.GONE};pages[name]=page;body.addView(page)
            val n=Button(this).apply{text=name;buttonStyle(this,tabButton=true);setOnClickListener{selectTab(name)}};nav[name]=n;tabs.addView(n,LinearLayout.LayoutParams(0,-2,1f).apply{setMargins(dp(2),dp(5),dp(2),0)})
        }
        val market=pages.getValue("Harga");market.addView(label("XAUUSD",20f));priceView=QuoteSummary();priceView.text="Bid: —   Ask: —\nHarga belum tersedia";market.addView(priceView)
        quote=button(market,"Perbarui harga"){loadPrice()};button(market,"Buka tiket transaksi demo"){selectTab("Trade")}
        val chart=pages.getValue("Chart")
        chartTitle=label("XAUUSD · Candle Bid tertutup",18f);chart.addView(chartTitle)
        timeframes=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL}
        val tfScroll=HorizontalScrollView(this).apply{isHorizontalScrollBarEnabled=true;contentDescription="Timeframe chart";addView(timeframes,android.widget.FrameLayout.LayoutParams(-2,-2))}
        chart.addView(tfScroll)
        for(tf in EXNESS_BOTH_TF){
            val btn=Button(this).apply{text=tf;buttonStyle(this,tabButton=true);minimumWidth=dp(48);minWidth=dp(48);isSelected=tf==timeframe
                setOnClickListener{
                    if(!busy&&timeframe!=tf&&(tf!="M3"||candleContract==CandleContract.BOTH)){
                        timeframe=tf;chartPage=null;candleView.clear(chartSide);paintChartSelection();loadCandles()
                    }
                }}
            timeframes.addView(btn,LinearLayout.LayoutParams(-2,-2).apply{setMargins(0,0,dp(4),0)})
        }
        val sides=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL}
        bidSide=Button(this).apply{text="Bid";buttonStyle(this,tabButton=true);isSelected=true;setOnClickListener{selectChartSide("Bid")}}
        askSide=Button(this).apply{text="Ask";buttonStyle(this,tabButton=true);isEnabled=false;setOnClickListener{selectChartSide("Ask")}}
        sides.addView(bidSide,LinearLayout.LayoutParams(0,-2,1f).apply{setMargins(0,0,dp(4),0)})
        sides.addView(askSide,LinearLayout.LayoutParams(0,-2,1f))
        chart.addView(sides)
        chartCompatibility=label("Mode Bid lama; M3 dan Ask belum didukung.",12f).apply{setTextColor(muted);visibility=View.GONE};chart.addView(chartCompatibility)
        chartStatus=label("$timeframe · Candle belum tersedia",12f).apply{setTextColor(muted)};chart.addView(chartStatus)
        candleView=ExnessTerminalCandleView(this);chart.addView(candleView,LinearLayout.LayoutParams(-1,dp(330)))
        scrollHost.addOnLayoutChangeListener{_,_,_,_,_,_,_,_,_->scheduleChartFit()}
        candleView.addOnLayoutChangeListener{_,_,_,_,_,_,_,_,_->scheduleChartFit()}
        chartRefresh=button(chart,"Perbarui chart"){loadCandles()};button(chart,"Buka tiket transaksi demo"){selectTab("Trade")};chart.addView(label("Geser atau cubit untuk mengatur tampilan. Candle aktif belum tersedia.",12f))
        val trade=pages.getValue("Trade");accountView=AccountSummary();accountView.text="Saldo: —\nEkuitas: —";trade.addView(accountView);refresh=button(trade,"Perbarui saldo & posisi"){loadOverview()}
        trading=label("Buy/Sell akun demo terkunci sampai server siap.",13f);cardText(trading);trade.addView(trading)
        checkTrade=button(trade,"Periksa izin Buy/Sell demo"){checkCapabilities()}
        positionView=PositionSummary();positionView.text="Posisi dan order belum diperbarui.";trade.addView(positionView)
        closePosition=button(trade,"Tutup posisi demo 0,01"){selectedPosition?.let{prepareClose(it)}};closePosition.visibility=View.GONE
        val actions=LinearLayout(this).apply{orientation=LinearLayout.HORIZONTAL};trade.addView(actions)
        buy=Button(this).apply{text="BUY · 0,01";buttonStyle(this,positive,tradeButton=true);setOnClickListener{prepare("buy")}};sell=Button(this).apply{text="SELL · 0,01";buttonStyle(this,negative,tradeButton=true);setOnClickListener{prepare("sell")}};actions.addView(sell,LinearLayout.LayoutParams(0,-2,1f).apply{setMargins(0,dp(4),dp(3),0)});actions.addView(buy,LinearLayout.LayoutParams(0,-2,1f).apply{setMargins(dp(3),dp(4),0,0)})
        lastOrder=button(trade,"Periksa status order terakhir"){activeId?.let{refreshOrder(it)}}
        val history=pages.getValue("Riwayat");history.addView(label("${ExnessTerminalPortfolio.HISTORY_HEADING} · hingga 30 hari",20f));button(history,"Perbarui riwayat"){loadHistory(true)};historyView=label("Belum diperbarui.",14f);cardText(historyView);history.addView(historyView);moreHistory=button(history,"Muat berikutnya"){loadHistory(false)};moreHistory.visibility=View.GONE
        val connection=pages.getValue("Koneksi");connection.addView(label("Exness · Akun virtual",22f));connectionHelp=label("Sambungkan HP sekali menggunakan kode dari server (berlaku 5 menit). Kunci Exness tetap di server.",14f);connection.addView(connectionHelp)
        code=EditText(this).apply{hint="Kode sambungan HP (32 karakter)";isSaveEnabled=false;setSingleLine(true);inputType=InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD;transformationMethod=android.text.method.PasswordTransformationMethod.getInstance();setTextColor(ink);setHintTextColor(muted);textSize=15f;minimumHeight=dp(52);setPadding(dp(12),dp(10),dp(12),dp(10));background=StateListDrawable().apply{
            addState(intArrayOf(android.R.attr.state_focused),panel(bg,accent,8));addState(intArrayOf(),panel(surface,line,8))
        }};connection.addView(code)
        connect=button(connection,"Hubungkan demo"){val value=code.text.toString().trim();if(!value.matches(Regex("[A-Za-z0-9_-]{32}"))){status.text="Kode sambungan belum lengkap.";return@button};code.text.clear();runTask("Menyambungkan…",{data->if(paintOverview(data))startPairedSession()}){client.pair(value);client.overview()}}
        forget=button(connection,"Lupakan sambungan HP"){AlertDialog.Builder(this).setMessage("Hapus sambungan di HP ini? Pengelola server harus melepas pairing lama sebelum menyambungkan lagi.").setNegativeButton("Batal",null).setPositiveButton("Lupakan"){_,_->client.forgetPairing();expectedMaskedAccount=null;resetDisplay();status.text="Sambungan dilupakan.";selectTab("Koneksi",false);showControls()}.show()}
        button(connection,"Kembali ke Amy FX Pro"){finish()}
        connection.addView(label("DEMO saja. Tidak ada order otomatis. Aplikasi utama tetap utuh."))
        selectTab("Koneksi",false)
        try{client=ExnessPilotDeviceClient(this)}catch(_:Exception){
            status.text="Penyimpanan kunci aman tidak tersedia di HP ini. Sambungan belum dibuat."
            for(v in listOf(code,connect,refresh,quote,forget,buy,sell,checkTrade,lastOrder))v.isEnabled=false
            return
        }
        showControls()
    }
    private fun label(value:String,size:Float=15f)=TextView(this).apply{text=value;textSize=size;setTextColor(ink);setPadding(0,dp(5),0,dp(5))}
    private fun button(page:LinearLayout,value:String,action:()->Unit)=Button(this).apply{text=value;buttonStyle(this);setOnClickListener{action()};page.addView(this,LinearLayout.LayoutParams(-1,-2).apply{setMargins(0,dp(4),0,dp(2))})}
    private fun scheduleChartFit(){
        if(tab!="Chart"||!::candleView.isInitialized||!::scrollHost.isInitialized)return
        scrollHost.post{
            if(tab!="Chart"||scrollHost.height<=0||candleView.top<=0)return@post
            val available=scrollHost.height-scrollHost.paddingTop-scrollHost.paddingBottom-candleView.top-dp(6)
            // Preserve a usable chart on landscape/tiny screens; scroll when necessary.
            val target=available.coerceIn(dp(200),dp(330))
            val params=candleView.layoutParams
            if(params.height!=target){params.height=target;candleView.layoutParams=params}
        }
    }
    private fun selectTab(name:String,load:Boolean=true){
        if(!pages.containsKey(name)||manualConfirm||name=="Chart"&&tab==name)return
        tab=name;for((k,v) in pages)v.visibility=if(k==name)View.VISIBLE else View.GONE
        for((k,v) in nav){v.isSelected=k==name}
        scrollHost.post{scrollHost.scrollTo(0,0)}
        scheduleChartFit()
        if(load&&foreground&&!busy&&::client.isInitialized&&client.paired())when(name){"Harga"->if(sharedQuotes)loadPrice()else Unit;"Chart"->loadCandles();"Trade"->loadOverview();"Riwayat"->loadHistory(true)}
    }
    private fun resetDisplay(){maskedAccount=null;terminalTitle.text="DEMO · Memeriksa akun";terminalReadEnabled=false;sharedQuotes=false;closeEnabled=false;selectedPosition=null;exposureKnown=false;exposureCheckedAt=0;isFlat=false;lastQuote=null;clearPortfolioSession();priceView.text="Harga belum tersedia";accountView.text="Saldo —\nEkuitas —";positionView.text="Posisi belum diperbarui";historyView.text="Riwayat belum diperbarui";moreHistory.visibility=View.GONE;clearChartSession()}
    private fun value(o:JSONObject?,key:String):String=if(o==null||o.isNull(key))"—" else o.optString(key,"—")
    private fun priceText(d:JSONObject):String{
        val at=runCatching{java.time.Instant.parse(d.getString("timestamp"))}.getOrNull()
        val age=at?.let{System.currentTimeMillis()-it.toEpochMilli()}?:Long.MAX_VALUE
        val time=at?.atZone(java.time.ZoneId.of("Asia/Makassar"))?.format(java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss 'WITA'"))?:"—"
        return "Bid: ${value(d,"bid")}   Ask: ${value(d,"ask")}\n${if(age in 0L..5000L)"Harga terbaru" else "Harga terakhir · bukan live"} · $time"
    }
    private fun loadPrice(){runTask("Memperbarui harga…",{d->lastQuote=d;priceView.text=priceText(d);status.text="Harga Exness diperiksa."},{e->lastQuote=null;priceView.text="Harga belum tersedia / tertunda";status.text=explainFailure(e,true)}){if(sharedQuotes)client.sharedQuote()else client.quote()}}
    private fun lockIdentity(message:String){
        maskedAccount=null;terminalTitle.text="DEMO · Akun belum terverifikasi";tradeEnabled=false;capabilitiesKnown=false;closeEnabled=false;sharedQuotes=false;exposureKnown=false;selectedPosition=null;positionView.text="Data posisi tertunda · perbarui kembali.";terminalReadEnabled=false;clearPortfolioSession();accountView.text="Data akun tertunda · perbarui kembali.";isFlat=false;exposureCheckedAt=0L;clearChartSession();status.text=message
    }
    private fun paintOverview(d:JSONObject):Boolean{
        val identity=d.optString("maskedAccount")
        if(d.opt("ok")!=true||d.optBoolean("stale")||d.opt("isDemo")!=true||!identity.matches(Regex("••••[0-9]{4}"))){lockIdentity("Data akun tertunda · perbarui kembali.");return false}
        if(expectedMaskedAccount!=null&&expectedMaskedAccount!=identity){lockIdentity("Identitas akun berubah. Sambungan perlu diperiksa.");return false}
        expectedMaskedAccount=identity;maskedAccount=identity;terminalTitle.text="DEMO · $identity · XAUUSD";overviewRefreshAt=System.currentTimeMillis()+240000L
        if(!terminalReadEnabled){exposureKnown=!d.isNull("positions")&&!d.isNull("orders");exposureCheckedAt=if(exposureKnown)brokerTime(d) else 0L;isFlat=d.optInt("positions",-1)==0&&d.optInt("orders",-1)==0;accountView.text="Saldo: ${value(d,"balance")} ${value(d,"currency")}\nEkuitas: ${value(d,"equity")}\nMargin: ${value(d,"usedMargin")}\nDEMO $identity"}
        if(terminalReadEnabled&&capabilitiesKnown&&portfolio.session==null){portfolio=ExnessTerminalPortfolio.startSession(portfolio,ExnessTerminalPortfolio.Session(java.util.UUID.randomUUID().toString(),generation))}
        status.text="Akun demo diperiksa.";return true
    }
    private fun brokerTime(d:JSONObject):Long=runCatching{java.time.Instant.parse(d.getString("checkedAt")).toEpochMilli()}.getOrDefault(0L)
    private fun fmtTime(t:Long):String=if(t<=0L)"—" else java.time.Instant.ofEpochMilli(t).atZone(java.time.ZoneId.of("Asia/Makassar")).format(java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"))+" WITA"
    private fun clearPortfolioSession(){
        portfolio=ExnessTerminalPortfolio.stopSession(portfolio)
        historyView.text="Riwayat belum diperbarui";moreHistory.visibility=View.GONE
    }
    private fun amount(n:java.math.BigDecimal?):String=n?.toPlainString()?:"—"
    private fun gain(n:java.math.BigDecimal):String=(if(n.signum()>0)"+" else "")+n.toPlainString()
    private fun taskReady()=!busy&&foreground&&::client.isInitialized
    private fun identityFailure(e:Throwable)=e is ExnessDemoFailure&&(e.httpStatus in listOf(401,403)||e.code in setOf("NOT_DEMO","ACCOUNT_MISMATCH","STREAM_MISMATCH","VERIFY_FIRST","DEVICE_DENIED","TERMINAL_AUTH_401","TERMINAL_AUTH_403"))
    private fun failPositions(message:String){
        exposureKnown=false;selectedPosition=null;isFlat=false;exposureCheckedAt=0L
        positionView.text="Posisi belum tersedia / tertunda.";accountView.text="Data akun tertunda · perbarui kembali.";status.text=message
    }
    private fun loadOverview(){
        runTask("Memperbarui akun…",{d->if(paintOverview(d)){if(!capabilitiesKnown)checkCapabilities()else if(terminalReadEnabled)loadPositions()}else accountView.text="Data akun tertunda · perbarui kembali."},{e->lockIdentity(explainFailure(e,true));accountView.text="Data akun tertunda · perbarui kembali."}){client.overview()}
    }
    private fun loadPositions(){
        if(!terminalReadEnabled||!taskReady())return
        val pending=ExnessTerminalPortfolio.begin(portfolio,ExnessTerminalPortfolio.Kind.SNAPSHOT)?:return
        portfolio=pending.state
        exposureKnown=false;selectedPosition=null;isFlat=false
        positionView.text="Posisi sedang diperbarui.";accountView.text="Saldo: —\nEkuitas: —"
        runTask("Memuat posisi…",{d->
            val result=ExnessTerminalPortfolio.accept(portfolio,pending.request,d)
            if(result.error==ExnessTerminalPortfolio.Error.STALE_RESPONSE)return@runTask
            portfolio=result.state
            if(d.opt("ok")!=true||d.opt("isDemo")!=true){lockIdentity("Akun demo belum terverifikasi.");return@runTask}
            if(result.error!=null){failPositions("Data posisi broker tidak dapat dibaca.");return@runTask}
            val snapshot=portfolio.snapshot?:run{failPositions("Data posisi broker tidak dapat dibaca.");return@runTask}
            exposureCheckedAt=snapshot.checkedAt.toEpochMilli()
            if(System.currentTimeMillis()-exposureCheckedAt !in 0L..60000L){failPositions("Data posisi tertunda · perbarui kembali.");return@runTask}
            exposureKnown=true;isFlat=snapshot.positions.isEmpty()&&snapshot.orders.isEmpty()
            val pL=if(snapshot.floatingConsistency==ExnessTerminalPortfolio.FloatingConsistency.CONFLICT)"— (belum terverifikasi)" else gain(snapshot.accountProfit)
            accountView.text="Saldo: ${amount(snapshot.balance)} ${snapshot.currency}\nEkuitas: ${amount(snapshot.equity)} ${snapshot.currency}\nMargin: ${amount(snapshot.usedMargin)}\nMargin bebas: ${amount(snapshot.freeMargin)}\nLevel margin: ${snapshot.marginLevel?.toPlainString()?.plus("%")?:"—"}\nP/L mengambang: $pL\nData ${fmtTime(exposureCheckedAt)}"
            // Authorization remains exclusively the original signed-response gate, not the display model.
            val positions=d.getJSONArray("positions");val orders=d.getJSONArray("orders");val pos=positions.optJSONObject(0)
            selectedPosition=if(positions.length()==1&&orders.length()==0&&pos!=null&&pos.optString("instrument")=="XAUUSD"&&pos.optBoolean("closeEligible")&&pos.optString("state")=="open"&&pos.optString("volume").matches(Regex("0\\.010*"))&&pos.optString("id").matches(Regex("[1-9][0-9]{0,19}")))pos.optString("id") else null
            val rows=StringBuilder()
            for((heading,items) in listOf("POSISI" to snapshot.positions,"ORDER" to snapshot.orders)){
                rows.append(heading).append(" ( ").append(items.size).append(" )\n")
                for(o in items){rows.append("${o.instrument} · ${o.side?:"—"} · ${amount(o.volume)} lot\nHarga buka: ${amount(o.openPrice)}  Sekarang: ${amount(o.currentPrice)}  Profit: ${amount(o.profit)} ${o.currency?:"—"}\nSL: ${amount(o.stopLoss)}  TP: ${amount(o.takeProfit)}\n")}
            }
            positionView.text=rows.toString();status.text="Posisi dan order diperbarui."
        },{e->
            val result=ExnessTerminalPortfolio.transportFailure(portfolio,pending.request)
            if(result.error==ExnessTerminalPortfolio.Error.STALE_RESPONSE)return@runTask
            portfolio=result.state
            if(identityFailure(e))lockIdentity(explainFailure(e,true))else failPositions(explainFailure(e,true))
        }){client.positions()}
    }
    private fun paintChartSelection(){
        for(i in 0 until timeframes.childCount)timeframes.getChildAt(i).isSelected=(timeframes.getChildAt(i) as? Button)?.text==timeframe
        bidSide.isSelected=chartSide=="Bid";askSide.isSelected=chartSide=="Ask"
        chartTitle.text="XAUUSD · Candle $chartSide tertutup"
        chartCompatibility.visibility=if(candleContract==CandleContract.LEGACY)View.VISIBLE else View.GONE
    }
    private fun clearChartSession(){
        chartRequestId++;chartPage=null;candleContract=CandleContract.UNKNOWN;timeframe="M5";chartSide="Bid"
        candleView.clear(chartSide);paintChartSelection();chartStatus.text="$timeframe · Candle belum tersedia"
    }
    private fun selectChartSide(side:String){
        val page=chartPage?:return
        if(side==chartSide||side !in listOf("Bid","Ask")||side=="Ask"&&page.ask==null)return
        chartSide=side;renderChartPage(page,true);showControls()
    }
    private fun renderChartPage(page:ExnessCandlePage,preserveViewport:Boolean){
        require(page.timeframe==timeframe)
        val rows=if(chartSide=="Ask")requireNotNull(page.ask) else page.bid
        val count=candleView.setCandles(rows,chartSide,preserveViewport)
        paintChartSelection()
        chartStatus.text=if(count>0)"$timeframe · $chartSide · $count candle tertutup" else "$timeframe · $chartSide · Belum ada candle tertutup"
    }
    private fun failChart(message:String){
        chartPage=null;candleView.clear(chartSide);chartStatus.text="$timeframe · $chartSide · Candle belum tersedia";status.text=message
    }
    private fun loadCandles(){
        if(busy||!foreground||!::client.isInitialized||tab!="Chart")return
        val identity=maskedAccount
        if(!terminalReadEnabled||identity==null){failChart("Server terminal belum mendukung chart.");return}
        val tf=timeframe;val requestId=++chartRequestId;val contract=candleContract
        var usedLegacy=contract==CandleContract.LEGACY
        val oldPage=chartPage
        fun current()=requestId==chartRequestId&&tf==timeframe&&identity==maskedAccount&&tab=="Chart"
        chartStatus.text="$tf · $chartSide · Memuat candle…"
        runTask("Memuat candle $tf…",{d->
            if(current()){
                if(usedLegacy){candleContract=CandleContract.LEGACY;chartSide="Bid"}
                val page=runCatching{ExnessTerminalCandlePage.parse(d,tf,!usedLegacy)}.getOrElse{
                    failChart("Data candle broker tidak dapat dibaca.");return@runTask
                }
                if(!usedLegacy)candleContract=CandleContract.BOTH
                chartPage=page;renderChartPage(page,oldPage?.timeframe==tf)
                status.text="Chart Exness diperiksa."
            }
        },{e->
            if(current()){
                if(usedLegacy){candleContract=CandleContract.LEGACY;chartSide="Bid";paintChartSelection()}
                if(e is ExnessDemoFailure&&(e.httpStatus in listOf(401,403)||e.code in setOf("NOT_DEMO","ACCOUNT_MISMATCH","STREAM_MISMATCH","VERIFY_FIRST","DEVICE_DENIED","TERMINAL_AUTH_401","TERMINAL_AUTH_403")))lockIdentity(explainFailure(e,true))
                else failChart(explainFailure(e,true))
            }
        }){
            if(usedLegacy)client.candles(tf)
            else try{client.candlesBoth(tf)}catch(e:ExnessBothCandlesUnsupported){
                if(contract!=CandleContract.UNKNOWN||tf !in EXNESS_LEGACY_TF)throw e
                usedLegacy=true
                client.candles(tf)
            }
        }
    }
    private fun paintHistory(){
        val history=portfolio.history
        historyView.text=when {
            !history.loaded->"Riwayat belum diperbarui"
            history.rows.isEmpty()->"Tidak ada eksekusi pada halaman ini."
            else->history.rows.joinToString("\n\n"){o->
                "${o.type.wire} · ${o.instrument?:"—"} ${o.side?:"—"}\n${o.time} · ${amount(o.volume)} lot @ ${amount(o.price)}\nHasil: ${amount(o.profit)} ${o.currency?:"—"}"
            }
        }
        moreHistory.visibility=if(history.hasMore&&portfolio.historyError in listOf(null,ExnessTerminalPortfolio.Error.TRANSPORT))View.VISIBLE else View.GONE
    }
    private fun loadHistory(refreshPage:Boolean){
        if(!taskReady())return
        if(!terminalReadEnabled){status.text="Server terminal belum mendukung riwayat.";return}
        val pending=ExnessTerminalPortfolio.begin(portfolio,if(refreshPage)ExnessTerminalPortfolio.Kind.REFRESH_HISTORY else ExnessTerminalPortfolio.Kind.NEXT_HISTORY)?:return
        portfolio=pending.state
        runTask("Memuat riwayat…",{d->
            val result=ExnessTerminalPortfolio.accept(portfolio,pending.request,d)
            if(result.error==ExnessTerminalPortfolio.Error.STALE_RESPONSE)return@runTask
            portfolio=result.state
            if(d.opt("ok")!=true||d.opt("isDemo")!=true){lockIdentity("Akun demo belum terverifikasi.");return@runTask}
            paintHistory()
            status.text=if(result.error==null)"Riwayat diperiksa." else "Data riwayat tidak valid. Perbarui riwayat."
        },{e->
            val result=ExnessTerminalPortfolio.transportFailure(portfolio,pending.request)
            if(result.error==ExnessTerminalPortfolio.Error.STALE_RESPONSE)return@runTask
            portfolio=result.state
            if(identityFailure(e))lockIdentity(explainFailure(e,true))else{paintHistory();status.text=explainFailure(e,true)}
        }){client.history(pending.request.cursor)}
    }
    private fun showControls(){
        if(!::client.isInitialized)return
        val paired=runCatching{client.paired()}.getOrDefault(false)
        code.visibility=if(paired)View.GONE else View.VISIBLE
        connect.visibility=if(paired)View.GONE else View.VISIBLE
        connectionHelp.visibility=if(paired)View.GONE else View.VISIBLE
        refresh.visibility=if(paired)View.VISIBLE else View.GONE
        quote.visibility=if(paired)View.VISIBLE else View.GONE
        forget.visibility=if(paired)View.VISIBLE else View.GONE
        for(v in listOf(code,connect,refresh,quote,forget))v.isEnabled=!busy
        val canTrade=paired&&maskedAccount!=null&&capabilitiesKnown&&!busy&&!manualConfirm&&tradeEnabled&&!unresolved&&client.canConfirm()
        buy.isEnabled=canTrade&&exposureKnown&&isFlat;sell.isEnabled=canTrade&&exposureKnown&&isFlat
        for(v in listOf(buy,sell,checkTrade,lastOrder))v.visibility=if(paired)View.VISIBLE else View.GONE
        checkTrade.isEnabled=paired&&!busy&&!manualConfirm
        lastOrder.isEnabled=paired&&!busy&&!manualConfirm&&activeId!=null
        forget.isEnabled=capabilitiesKnown&&!busy&&!manualConfirm&&!unresolved
        refresh.isEnabled=!busy&&!manualConfirm
        quote.isEnabled=!busy&&!manualConfirm
        for((k,v) in nav)v.isEnabled=!manualConfirm&&!busy&&(paired||k=="Koneksi")
        closePosition.visibility=if(closeEnabled&&selectedPosition!=null)View.VISIBLE else View.GONE
        closePosition.isEnabled=canTrade&&exposureKnown&&selectedPosition!=null&&closeEnabled
        moreHistory.isEnabled=!busy&&!manualConfirm&&portfolio.history.hasMore&&portfolio.history.cursor!=null&&portfolio.historyError in listOf(null,ExnessTerminalPortfolio.Error.TRANSPORT)
        for(i in 0 until timeframes.childCount){
            val btn=timeframes.getChildAt(i) as Button
            btn.isEnabled=!busy&&!manualConfirm&&terminalReadEnabled&&(btn.text!="M3"||candleContract==CandleContract.BOTH)
        }
        bidSide.isEnabled=!busy&&!manualConfirm&&chartPage!=null
        askSide.isEnabled=!busy&&!manualConfirm&&candleContract==CandleContract.BOTH&&chartPage?.ask!=null
        chartRefresh.isEnabled=!busy&&!manualConfirm&&terminalReadEnabled&&maskedAccount!=null
        if(!paired&&!busy&&status.text=="Memeriksa sambungan…")status.text="Belum terhubung."
        status.setTextColor(if(unresolved||!capabilitiesKnown||!paired)warning else ink)
        trading.setTextColor(if(unresolved||!tradeEnabled)warning else ink)
    }
    private fun runTask(message:String,onSuccess:((JSONObject)->Unit)?=null,onFailure:((Throwable)->Unit)?=null,work:()->JSONObject){
        if(busy||!foreground||!::client.isInitialized)return
        busy=true;status.text=message;showControls()
        val epoch=generation
        executor.execute{
            val result=runCatching{work()}
            runOnUiThread{
                if(isFinishing||isDestroyed||epoch!=generation||!foreground)return@runOnUiThread
                busy=false
                result.fold(onSuccess={data->
                    if(onSuccess!=null){try{onSuccess(data)}catch(_:Exception){status.text="Data broker tidak dapat dibaca.";exposureKnown=false;selectedPosition=null}}else status.text=if(data.optString("instrument")=="XAUUSD"){
                        "XAUUSD · Harga Exness\nBid: ${data.getDouble("bid")}\nAsk: ${data.getDouble("ask")}\n${data.optString("timestamp")}"
                    }else{
                        val stale=data.opt("stale")==true
                        "DEMO ${data.optString("maskedAccount")}\nSaldo: ${data.optString("balance")} ${data.optString("currency")}\nEkuitas: ${data.optString("equity")}\n"+if(stale)"Data terakhir (belum diperbarui)." else "Terverifikasi."
                    }
                },onFailure={error->if(onFailure!=null)onFailure(error)else status.text=explainFailure(error,runCatching{client.paired()}.getOrDefault(false))})
                showControls()
            }
        }
    }
    private fun checkCapabilities(){
        if(!taskReady())return
        clearPortfolioSession();positionView.text="Posisi belum diperbarui";accountView.text="Saldo: —\nEkuitas: —";isFlat=false;exposureCheckedAt=0L
        tradeEnabled=false;capabilitiesKnown=false;sharedQuotes=false;terminalReadEnabled=false;closeEnabled=false;exposureKnown=false;selectedPosition=null
        runTask("Memeriksa izin demo…",{data->
            if(data.opt("ok")!=true||data.opt("isDemo")!=true){lockIdentity("Akun demo belum terverifikasi.");return@runTask}
            capabilitiesKnown=true;tradeEnabled=data.opt("tradeEnabled")==true&&client.canConfirm();terminalReadEnabled=data.optBoolean("terminalRead");closeEnabled=data.optBoolean("closeEnabled");sharedQuotes=data.optBoolean("sharedQuotes")
            val intent=data.optJSONObject("activeIntent")
            activeId=intent?.optString("id")
            activeStatus=intent?.optString("status")
            unresolved=activeStatus!=null&&activeStatus !in terminal
            trading.text=when{
                unresolved->"Ada order atau pratinjau belum selesai. Periksa status dahulu."
                tradeEnabled->"Buy/Sell manual demo siap. Maksimal 0,01 lot; wajib PIN atau sidik jari."
                else->"Buy/Sell demo masih terkunci. Saldo dan harga tetap dapat dilihat."
            }
            status.text="Izin demo diperiksa.";loadOverview()
        }){client.capabilities()}
    }
    private fun prepare(side:String){
        if(maskedAccount==null||!tradeEnabled||!exposureKnown||!isFlat||System.currentTimeMillis()-exposureCheckedAt>60000L||unresolved||!foreground||!client.canConfirm())return
        tradeEnabled=false
        runTask("Memeriksa kondisi dan harga demo…",{intent->
            activeId=intent.getString("id");activeStatus="PREPARED";unresolved=true
            status.text="Pratinjau order demo."
            showPreview(intent)
        }){client.prepare(side)}
    }
    private fun prepareClose(positionId:String){
        if(maskedAccount==null||!closeEnabled||!tradeEnabled||!exposureKnown||System.currentTimeMillis()-exposureCheckedAt>60000L||unresolved||!foreground||!client.canConfirm())return
        tradeEnabled=false;runTask("Memeriksa posisi demo…",{intent->activeId=intent.getString("id");activeStatus="PREPARED";unresolved=true;showClosePreview(intent)}){client.prepareClose(positionId)}
    }
    private fun showClosePreview(intent:JSONObject){
        if(maskedAccount==null||intent.optString("maskedAccount")!=maskedAccount){lockIdentity("Identitas pratinjau tidak cocok. Tidak ada order dikirim.");cancelPreview(intent.getString("id"));return}
        val id=intent.getString("id");val direction=intent.getString("direction");val price=if(direction=="buy")intent.getString("bid")else intent.getString("ask")
        preview=AlertDialog.Builder(this).setTitle("Tutup posisi DEMO XAUUSD").setMessage("Posisi ${intent.getString("positionId")} · ${direction.uppercase()} 0,01 lot\nTutup seluruh posisi. Harga indikatif: $price. Harga eksekusi dapat berbeda.\nKonfirmasi PIN atau sidik jari HP.")
            .setNegativeButton("Batal"){_,_->cancelPreview(id)}.setPositiveButton("Konfirmasi tutup demo"){_,_->authenticate(intent)}.setOnCancelListener{cancelPreview(id)}.show()
    }
    private fun showPreview(intent:JSONObject){
        if(maskedAccount==null||intent.optString("maskedAccount")!=maskedAccount){lockIdentity("Identitas pratinjau tidak cocok. Tidak ada order dikirim.");cancelPreview(intent.getString("id"));return}
        val side=intent.getString("side")
        val id=intent.getString("id")
        val price=if(side=="buy")intent.getString("ask")else intent.getString("bid")
        val timestamp=runCatching{java.time.Instant.parse(intent.getString("quoteTimestamp")).atZone(java.time.ZoneId.of("Asia/Makassar")).format(java.time.format.DateTimeFormatter.ofPattern("HH:mm:ss"))}.getOrDefault("—")
        val spread=intent.getString("ask").toBigDecimal().subtract(intent.getString("bid").toBigDecimal()).toPlainString()
        preview=AlertDialog.Builder(this)
            .setTitle("${side.uppercase()} DEMO · XAUUSD")
            .setMessage("Akun DEMO ${intent.getString("maskedAccount")} · 0,01 lot\nBid: ${intent.getString("bid")} / Ask: ${intent.getString("ask")}\nSpread: $spread · $timestamp WITA\nHarga indikatif: $price\nPerkiraan margin: ${intent.getString("marginEstimate")} USD\nHarga eksekusi dapat berbeda. Berlaku paling lama 30 detik. Konfirmasi dengan PIN atau sidik jari HP.")
            .setNegativeButton("Batal"){_,_->cancelPreview(id)}
            .setPositiveButton("Konfirmasi demo"){_,_->authenticate(intent)}
            .setOnCancelListener{cancelPreview(id)}.show()
    }
    private fun cancelPreview(id:String){
        manualConfirm=false
        runTask("Membatalkan pratinjau…",{state->paintOrder(state)}){client.cancel(id)}
    }
    private fun authenticate(intent:JSONObject){
        if(maskedAccount==null||intent.optString("maskedAccount")!=maskedAccount||Build.VERSION.SDK_INT<30||!foreground||manualConfirm||intent.getLong("expires")<=System.currentTimeMillis()){
            status.text="Pratinjau kedaluwarsa atau HP tidak mendukung konfirmasi aman. Periksa status.";return
        }
        val signature=runCatching{client.confirmationSignature()}.getOrElse{
            status.text="Konfirmasi aman belum tersedia; order tidak dikirim.";return
        }
        val epoch=generation
        manualConfirm=true;showControls()
        val cancellation=CancellationSignal();auth=cancellation
        try{
            val closing=intent.optString("kind")=="close"
            BiometricPrompt.Builder(this).setTitle(if(closing)"Konfirmasi tutup DEMO" else "Konfirmasi ${intent.getString("side").uppercase()} DEMO")
                .setSubtitle("XAUUSD · 0,01 lot · akun virtual")
                .setAllowedAuthenticators(android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_STRONG or android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                .setConfirmationRequired(true).build()
                .authenticate(BiometricPrompt.CryptoObject(signature),cancellation,mainExecutor,object:BiometricPrompt.AuthenticationCallback(){
                    override fun onAuthenticationSucceeded(result:BiometricPrompt.AuthenticationResult){
                        if(!foreground||generation!=epoch||!manualConfirm)return
                        manualConfirm=false;auth=null
                        val signed=runCatching{val key=result.cryptoObject?.signature?:throw IllegalStateException();if(closing)client.signCloseConfirmation(intent,key)else client.signConfirmation(intent,key)}.getOrElse{
                            status.text="Konfirmasi tidak sah atau kedaluwarsa. Order tidak dikirim.";showControls();return
                        }
                        runTask("Mengirim order demo yang kamu konfirmasi…",{state->paintOrder(state)},{_->
                            tradeEnabled=false;unresolved=true;capabilitiesKnown=false
                            status.text="Hasil order belum diketahui. Jangan mengirim ulang; periksa status terakhir atau Exness."
                        }){
                            if(closing)client.confirmClose(intent.getString("id"),signed){foreground&&generation==epoch}else client.confirm(intent.getString("id"),signed){foreground&&generation==epoch}
                        }
                    }
                    override fun onAuthenticationError(errorCode:Int,errString:CharSequence){
                        if(generation!=epoch)return
                        manualConfirm=false;auth=null;status.text="Konfirmasi dibatalkan. Order tidak dikirim.";showControls()
                    }
                })
        }catch(_:Exception){manualConfirm=false;auth=null;status.text="Konfirmasi HP tidak tersedia. Order tidak dikirim.";showControls()}
    }
    private fun refreshOrder(id:String){
        runTask("Memeriksa status order…",{state->paintOrder(state)}){client.status(id)}
    }
    private fun paintOrder(state:JSONObject){
        activeId=state.getString("id");activeStatus=state.getString("status")
        unresolved=activeStatus !in terminal;tradeEnabled=false
        trading.text=when(activeStatus){
            "CONFIRMED"->"Broker mengonfirmasi order demo."
            "PENDING","SENDING"->"Broker sedang memproses order. Jangan mengirim ulang."
            "UNKNOWN"->"Hasil order belum diketahui. Jangan mengirim ulang; periksa Exness."
            "PREPARED"->"Order belum dikirim. Pratinjau akan kedaluwarsa."
            else->"Status: $activeStatus"
        }
        status.text="Status demo diperiksa.";exposureKnown=false;selectedPosition=null;if(!unresolved&&foreground){checkCapabilities()}
    }
    private fun explainFailure(error:Throwable,paired:Boolean):String {
        val cooldown=error as? ExnessPilotCooldown
        if(cooldown!=null){val seconds=(cooldown.retryAfterMs/1000L)+(if(cooldown.retryAfterMs%1000L>0)1L else 0L);return "Tunggu $seconds detik sebelum mencoba lagi."}
        val code=(error as? ExnessDemoFailure)?.code
        val explanation=when(code){
            "PAIR_EXPIRED" -> "Kode sudah kedaluwarsa. Minta kode sambungan baru."
            "PAIR_INVALID" -> "Kode tidak cocok. Periksa kode dan coba kembali."
            "PAIR_DENIED","DEVICE_ALREADY_PAIRED" -> "Server masih terhubung ke HP lain atau kode tidak sah. Minta pengelola melepas sambungan lama."
            "VERIFY_FIRST" -> "Akun demo perlu diperiksa ulang oleh server. Jangan buat kunci Exness baru."
            "AUTH_RECHECK_ADMIN","AUTH_BLOCKED" -> "Pengelola perlu memeriksa sambungan Exness. Jangan buat kunci baru."
            "DEVICE_DENIED" -> "Sambungan HP ditolak. Minta pengelola memeriksa pairing."
            "PROBE_COOLDOWN","BROKER_COOLDOWN","WS_COOLDOWN","CHALLENGE_COOLDOWN","REQUEST_LIMIT","BUSY" -> "Tunggu sebentar, kemudian coba lagi."
            "QUOTE_OR_HMR_UNAVAILABLE","HMR_UNKNOWN" -> "Harga atau kondisi margin terbaru belum tersedia. Tunggu pemeriksaan ulang."
            "WS_TIMEOUT","WS_CLOSED","WS_UPGRADE_FAILED","WS_SUBSCRIBE_REJECTED" -> "Harga belum tersedia. Pasar mungkin tutup atau koneksi terputus."
            else -> "Koneksi gagal. Periksa jaringan dan coba lagi."
        }
        return (if(paired)"HP sudah terhubung. " else "")+explanation+(if(code!=null)"\nKode: "+code else "")
    }
    private fun startPairedSession(){clearChartSession();selectTab("Harga",false);checkCapabilities();handler.removeCallbacks(ticker);handler.postDelayed(ticker,8000L)}
    override fun onStart(){super.onStart();foreground=true;capabilitiesKnown=false;showControls();if(::client.isInitialized&&runCatching{client.paired()}.getOrDefault(false))startPairedSession()}
    override fun onStop(){handler.removeCallbacks(ticker);sharedQuotes=false;terminalReadEnabled=false;foreground=false;generation++;busy=false;manualConfirm=false;tradeEnabled=false;capabilitiesKnown=false;auth?.cancel();auth=null;preview?.dismiss();preview=null;code.text.clear();resetDisplay();status.text="Sesi tampilan ditutup.";super.onStop()}
    override fun onDestroy(){executor.shutdownNow();super.onDestroy()}
}
