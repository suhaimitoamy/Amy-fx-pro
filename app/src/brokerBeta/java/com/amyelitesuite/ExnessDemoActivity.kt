package com.amyelitesuite

import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.content.Context
import android.content.ClipData
import android.content.ClipboardManager
import android.graphics.Rect
import android.view.inputmethod.InputMethodManager
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.text.InputType
import android.view.View
import android.view.WindowManager
import android.view.ViewGroup
import android.widget.*
import java.net.UnknownHostException
import java.net.SocketTimeoutException
import javax.net.ssl.SSLException
import java.text.DateFormat
import java.util.Date
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicLong

/** One separately authenticated demo profile per foreground session. No broker credentials enter WebView/storage. */
class ExnessDemoActivity : Activity() {
    private val executor=Executors.newSingleThreadExecutor()
    private val main=Handler(Looper.getMainLooper())
    private val draftWindow=ExnessDemoDraftWindow()
    private val expireDraft=object:Runnable{
        override fun run(){
            val remaining=draftWindow.remaining(SystemClock.elapsedRealtime()) ?: return
            if(remaining<=0L)reset("Isian kedaluwarsa. Isi kembali demi keamanan.")
            else main.postDelayed(this,remaining)
        }
    }
    private val generation=AtomicLong()
    private val sessionLock=Any()
    @Volatile private var broker:ExnessDemoClient?=null
    private var session:ExnessDemoSession?=null
    private var busy=false
    private var signingReady=false
    private var connectBlockedUntil=0L
    private lateinit var scroll:ScrollView
    private lateinit var formFeedback:TextView
    private lateinit var loading:ProgressBar
    private lateinit var copyDiagnostic:Button
    private var diagnostic:ExnessConnectDiagnostic?=null
    private lateinit var form:LinearLayout
    private lateinit var controls:LinearLayout
    private lateinit var account:EditText
    private lateinit var api:EditText
    private lateinit var key:EditText
    private lateinit var confirm:CheckBox
    private lateinit var host:Spinner
    private lateinit var status:TextView
    private lateinit var content:LinearLayout
    private lateinit var chart:ClosedCandleView
    private lateinit var connectButton:Button
    private lateinit var tfSpinner:Spinner
    private val dark=Color.rgb(15,28,40)
    private val light=Color.rgb(226,237,245)
    private fun dp(v:Int)=(v*resources.displayMetrics.density).toInt()
    private fun label(value:String,size:Float=15f)=TextView(this).apply{text=value;textSize=size;setTextColor(light);setPadding(0,dp(6),0,dp(6));isSaveEnabled=false}
    private fun button(name:String,action:()->Unit)=Button(this).apply{text=name;isAllCaps=false;isSaveEnabled=false;setOnClickListener{action()}}
    private fun column()=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;isSaveEnabled=false}
    private fun input(hintText:String,secret:Boolean=false):EditText=EditText(this).apply{
        hint=hintText;setTextColor(light);setHintTextColor(Color.LTGRAY);isSaveEnabled=false
        importantForAutofill=View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
        inputType=if(secret) InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS else InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
        imeOptions=android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING
        setSingleLine(true)
        // Paste is allowed from a user's locally held key; never provide copy/cut of secrets.
        if(secret)customSelectionActionModeCallback=object:android.view.ActionMode.Callback{
            override fun onCreateActionMode(mode:android.view.ActionMode,menu:android.view.Menu):Boolean {
                menu.removeItem(android.R.id.copy);menu.removeItem(android.R.id.cut);menu.removeItem(android.R.id.shareText);return true
            }
            override fun onPrepareActionMode(mode:android.view.ActionMode,menu:android.view.Menu):Boolean=false
            override fun onActionItemClicked(mode:android.view.ActionMode,item:android.view.MenuItem):Boolean=false
            override fun onDestroyActionMode(mode:android.view.ActionMode){}
        }
    }
    private fun spinner(values:List<String>)=Spinner(this).apply{
        isSaveEnabled=false
        adapter=ArrayAdapter(this@ExnessDemoActivity,android.R.layout.simple_spinner_dropdown_item,values)
    }
    override fun onCreate(savedInstanceState:Bundle?){
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        scroll=ScrollView(this).apply{setBackgroundColor(dark);isSaveEnabled=false;importantForAutofill=View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS}
        val root=column().apply{setPadding(dp(18),dp(16),dp(18),dp(24))}
        scroll.addView(root);setContentView(scroll)
        root.addView(button("Kembali"){finish()})
        root.addView(label("Exness Demo · Beta internal",24f))
        root.addView(label("Akun virtual. Hanya baca. Harga Biquote dan Chart utama tidak diubah. Tidak ada transaksi, biaya layanan, atau penyimpanan kunci."))
        status=label("Belum terhubung");root.addView(status)
        form=column();root.addView(form)
        account=input("Nomor akun DEMO").apply{inputType=InputType.TYPE_CLASS_NUMBER}
        api=input("ID kunci API baca-saja",true)
        key=input("Private key PKCS#8 (Base64) atau 128 hex",true)
        host=spinner(listOf("https://api.exness.com","https://api.exness-api.com")).apply{setSelection(1)}
        confirm=CheckBox(this).apply{text="Saya menggunakan akun demo dan kunci yang diberi izin Baca saja.";setTextColor(light);isSaveEnabled=false}
        form.addView(label("Gateway resmi dari Manajemen API Exness"));form.addView(host)
        form.addView(account);form.addView(api);form.addView(key);form.addView(confirm)
        form.addView(label("Kunci hanya dipakai dalam sesi ini. Boleh pindah aplikasi saat mengisi. Isian dihapus setelah 2 menit di luar aplikasi atau saat keluar. Tempel kunci dari penyimpanan privat HP, bukan melalui chat."))
        connectButton=button("Hubungkan demo"){connect()};form.addView(connectButton)
        loading=ProgressBar(this).apply{visibility=View.GONE;isSaveEnabled=false}
        form.addView(loading,LinearLayout.LayoutParams(dp(32),dp(32)))
        formFeedback=label("Belum terhubung");formFeedback.accessibilityLiveRegion=View.ACCESSIBILITY_LIVE_REGION_POLITE
        form.addView(formFeedback)
        copyDiagnostic=button("Salin kode kendala"){
            diagnostic?.let { d ->
                (getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Kode kendala",d.code))
                Toast.makeText(this,"Kode kendala disalin",Toast.LENGTH_SHORT).show()
            }
        }.apply{visibility=View.GONE}
        form.addView(copyDiagnostic)
        controls=column().apply{visibility=View.GONE};root.addView(controls)
        controls.addView(button("Perbarui saldo & posisi"){fetchOverview()})
        tfSpinner=spinner(ExnessDemoClient.periods.keys.toList());controls.addView(tfSpinner)
        tfSpinner.setSelection(2)
        controls.addView(button("Muat candle XAUUSD tertutup"){fetchCandles()})
        controls.addView(button("Riwayat transaksi (terbatas)"){fetchHistory()})
        controls.addView(button("Putuskan / ganti akun"){reset("Sesi ditutup. Hubungkan akun demo lagi.")})
        content=column();root.addView(content)
        chart=ClosedCandleView(this)
        setFormEnabled(false)
        if(Build.VERSION.SDK_INT<33){showFormFeedback("Penandatanganan aman membutuhkan Android 13 atau lebih baru.");return}
        executor.execute {
            val ok=ExnessDemoSigner.selfTest()
            main.post{if(!isFinishing&&!isDestroyed){signingReady=ok;setFormEnabled(ok);showFormFeedback(if(ok)"Belum terhubung" else "Penandatanganan aman belum tersedia di perangkat ini.")}}
        }
    }
    private fun setFormEnabled(enabled:Boolean){
        for(v in listOf(account,api,key,host,confirm,connectButton))v.isEnabled=enabled
        connectButton.isEnabled=enabled&&android.os.SystemClock.elapsedRealtime()>=connectBlockedUntil
    }
    private fun showFormFeedback(message:String, working:Boolean=false, failure:ExnessConnectDiagnostic?=null, reveal:Boolean=false){
        diagnostic=failure
        if(::status.isInitialized)status.text=message
        if(::formFeedback.isInitialized)formFeedback.text=if(failure==null)message else "$message\nKode: ${failure.code}"
        if(::loading.isInitialized)loading.visibility=if(working)View.VISIBLE else View.GONE
        if(::copyDiagnostic.isInitialized)copyDiagnostic.visibility=if(failure!=null)View.VISIBLE else View.GONE
        if(reveal && ::formFeedback.isInitialized)formFeedback.post{
            if(!isFinishing&&!isDestroyed&&::form.isInitialized&&form.visibility==View.VISIBLE){
                val v=if(failure!=null)copyDiagnostic else formFeedback
                v.requestRectangleOnScreen(Rect(0,0,v.width,v.height),false)
            }
        }
    }
    private fun clearPrivateKey(){if(::key.isInitialized)key.text.clear()}
    private fun clearSession(){
        val stale=synchronized(sessionLock) {
            generation.incrementAndGet();session?.close();session=null
            val old=broker;broker=null;old
        }
        stale?.cancelSession()
        if(stale!=null)executor.execute{stale.close()}
        busy=false
        if(::chart.isInitialized)chart.setBars(emptyList())
        if(::content.isInitialized)content.removeAllViews()
    }
    private fun connect(){
        if(busy||!connectButton.isEnabled||android.os.SystemClock.elapsedRealtime()<connectBlockedUntil)return
        val number=account.text.toString().trim()
        if(!confirm.isChecked||!ExnessDemoClient.validAccount(number)){showFormFeedback("Isi nomor akun DEMO dan centang kunci baca-saja.",reveal=true);return}
        val apiText=api.text.toString().trim()
        val privateText=key.text.toString()
        if(apiText.isBlank()||privateText.isBlank()){showFormFeedback("Isi kedua kunci demo.",reveal=true);return}
        val gateway=host.selectedItem.toString()
        clearSession();clearPrivateKey()
        val epoch=generation.get()
        val next=ExnessDemoSession();session=next;busy=true;setFormEnabled(false)
        (getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(connectButton.windowToken,0)
        showFormFeedback(ExnessConnectStage.KEY.label,working=true,reveal=true)
        executor.execute {
            var candidate:ExnessDemoClient?=null
            var stage=ExnessConnectStage.KEY
            try {
                next.requireActive()
                val signer=ExnessDemoSigner.importPrivate(apiText,privateText)
                val connected=try{ExnessDemoClient(number,gateway,signer,next)}catch(e:Exception){signer.close();throw e}
                candidate=connected
                synchronized(sessionLock) {
                    next.requireActive()
                    if(epoch!=generation.get()) throw IllegalStateException("SESSION_ENDED")
                    broker=connected
                }
                val result=connected.connect { reached ->
                    stage=reached
                    main.post{if(epoch==generation.get()&&next.isActive()&&!isDestroyed)showFormFeedback(reached.label,working=true)}
                }
                next.requireActive()
                main.post{
                    if(epoch!=generation.get()||!next.isActive()||isDestroyed){connected.cancelSession();return@post}
                    busy=false;form.visibility=View.GONE;controls.visibility=View.VISIBLE
                    showFormFeedback("Demo terverifikasi · Baca saja · ${DateFormat.getDateTimeInstance().format(Date())}")
                    renderOverview(result)
                    scroll.post{if(!isFinishing&&!isDestroyed)scroll.smoothScrollTo(0,0)}
                }
            }catch(e:Exception){candidate?.close();next.close();main.post{if(epoch==generation.get()&&!isDestroyed){
                applyRateCooldown(e)
                val failure=ExnessConnectDiagnostic.from(stage,e)
                clearSession();clearPrivateKey()
                form.visibility=View.VISIBLE;controls.visibility=View.GONE
                setFormEnabled(signingReady)
                showFormFeedback(failure.message+" Masukkan kembali private key sebelum mencoba lagi.",failure=failure,reveal=true)
            }}}
        }
    }
    private fun <T> fetch(action:(ExnessDemoClient)->T,show:(T)->Unit){
        val c=broker?:return;val active=session?:return
        if(busy||!active.isActive())return
        val epoch=generation.get();busy=true;content.removeAllViews();chart.setBars(emptyList());status.text="Memuat data dari Exness…"
        executor.execute{
            try{
                val result=action(c);active.requireActive()
                main.post{if(epoch==generation.get()&&active.isActive()&&!isDestroyed){busy=false;status.text="Data diperbarui · ${DateFormat.getDateTimeInstance().format(Date())}";show(result)}}
            }catch(e:Exception){
                main.post{if(epoch==generation.get()&&!isDestroyed){busy=false
                    applyRateCooldown(e)
                    if(!active.isActive()||(e is ExnessDemoFailure && e.code in listOf("ACCOUNT_MISMATCH","DEMO_UNVERIFIED","INSTRUMENT_MISMATCH","AUTH_BLOCKED")))reset(errorText(e))
                    else {content.removeAllViews();chart.setBars(emptyList());status.text=errorText(e)}
                }}
            }
        }
    }
    private fun fetchOverview()=fetch({it.overview()},{renderOverview(it)})
    private fun renderOverview(s:ExnessOverview){
        content.removeAllViews();chart.setBars(emptyList())
        content.addView(label("Akun demo "+s.maskedAccount,20f))
        content.addView(label("Saldo virtual: ${s.balance} ${s.currency}\nEkuitas: ${s.equity} ${s.currency}\nPosisi: ${s.positions.size} · Order: ${s.orders}"))
        s.positions.take(100).forEach{content.addView(label(it))}
        if(s.positions.size>100)content.addView(label("Daftar posisi dibatasi 100."))
    }
    private fun fetchCandles(){
        val tf=tfSpinner.selectedItem.toString()
        fetch({it.candles(tf)}){data->
            content.removeAllViews();chart.setBars(data)
            content.addView(label("XAUUSD · $tf · ${data.size} candle tertutup (BID)",18f))
            if(data.isEmpty())content.addView(label("Belum ada candle pada rentang ini."))
            else {
                (chart.parent as? ViewGroup)?.removeView(chart)
                content.addView(chart,LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,dp(240)))
                val last=data.last()
                content.addView(label("Candle terakhir: ${java.time.Instant.ofEpochSecond(last.time)}\nO ${last.open}  H ${last.high}  L ${last.low}  C ${last.close}\nData historis, bukan harga live."))
            }
        }
    }
    private fun fetchHistory()=fetch({it.history()}){h->
        content.removeAllViews();chart.setBars(emptyList());content.addView(label("Riwayat XAUUSD",18f))
        content.addView(label("Maksimal 100 deal pada rentang yang diizinkan. " + if(h.hasMore)"Masih ada data." else "Halaman terakhir."))
        content.addView(label("Biaya dan profit bersih belum direkonsiliasi. Impor jurnal belum aktif."))
        if(h.records.isEmpty())content.addView(label("Tidak ada transaksi XAUUSD di halaman ini."))
        h.records.forEach{content.addView(label(it))}
    }
    private fun errorText(e:Exception):String=when(e){
        is UnknownHostException->"DNS gagal. Periksa jaringan atau pilih gateway resmi alternatif."
        is SSLException->"Koneksi aman TLS gagal. Tidak ada data diterima."
        is SocketTimeoutException->"Koneksi terlalu lama. Coba lagi nanti."
        is ExnessDemoFailure->when(e.code){
            "AUTH_BLOCKED"->"Otorisasi ditolak. Sesi dihentikan; periksa kunci demo dan waktu perangkat."
            "RATE_LIMITED"->"Batas permintaan tercapai. Tunggu sebelum memperbarui."
            "DEMO_UNVERIFIED","ACCOUNT_MISMATCH","INSTRUMENT_MISMATCH"->"Identitas data tidak cocok dengan akun demo. Sesi dihentikan."
            "HOST_INVALID"->"Gateway tidak valid."
            "INVALID_CANDLE","INVALID_RESPONSE","LIMITS_INVALID"->"Data atau kuota broker tidak dapat diverifikasi."
            else->if(e.code.startsWith("BROKER_HTTP_"))"Server Exness menolak permintaan (${e.code.removePrefix("BROKER_HTTP_")})." else "Koneksi demo belum tersedia."
        }
        is IllegalArgumentException->"Format kunci atau data tidak valid."
        else->"Koneksi demo belum berhasil. Tidak ada data palsu."
    }
    private fun applyRateCooldown(e:Exception){
        if(e is ExnessDemoFailure&&e.code=="RATE_LIMITED"){
            connectBlockedUntil=android.os.SystemClock.elapsedRealtime()+60_000
            main.postDelayed({if(!isDestroyed&&!busy&&form.visibility==View.VISIBLE)setFormEnabled(signingReady)},60_100)
        }
    }
    private fun reset(message:String){
        main.removeCallbacks(expireDraft);draftWindow.clear()
        clearSession();clearPrivateKey()
        if(::key.isInitialized){api.text.clear();account.text.clear();confirm.isChecked=false}
        if(::form.isInitialized)form.visibility=View.VISIBLE
        if(::controls.isInitialized)controls.visibility=View.GONE
        if(::connectButton.isInitialized)setFormEnabled(signingReady)
        showFormFeedback(message)
    }
    override fun onStart(){
        super.onStart()
        main.removeCallbacks(expireDraft)
        if(draftWindow.resume(SystemClock.elapsedRealtime()))reset("Isian kedaluwarsa. Isi kembali demi keamanan.")
    }
    override fun onStop(){
        main.removeCallbacks(expireDraft)
        val mayKeepDraft=!isFinishing&&!isChangingConfigurations&&!busy&&session==null&&broker==null&&::form.isInitialized&&form.visibility==View.VISIBLE
        if(draftWindow.background(SystemClock.elapsedRealtime(),mayKeepDraft)){
            main.postDelayed(expireDraft,ExnessDemoDraftWindow.GRACE_MS)
        }else reset("Sesi ditutup demi keamanan. Hubungkan lagi.")
        super.onStop()
    }
    override fun onDestroy(){
        reset("Sesi ditutup demi keamanan.")
        executor.shutdown();main.removeCallbacksAndMessages(null);super.onDestroy()
    }
}
private class ClosedCandleView(context:Context):View(context){
    private var bars:List<ExnessCandle> = emptyList()
    private val paint=Paint(Paint.ANTI_ALIAS_FLAG)
    init{isSaveEnabled=false;contentDescription="Grafik candle historis XAUUSD"}
    fun setBars(value:List<ExnessCandle>){bars=value.toList();invalidate()}
    override fun onDraw(canvas:Canvas){
        super.onDraw(canvas);canvas.drawColor(Color.rgb(23,40,55));if(bars.isEmpty())return
        val hi=bars.maxOf{it.high};val lo=bars.minOf{it.low};val span=(hi-lo).coerceAtLeast(0.001)
        val pad=20f;val available=(width-pad*2).coerceAtLeast(1f);val step=available/bars.size
        fun y(price:Double)=pad+((hi-price)/span*(height-pad*2)).toFloat()
        bars.forEachIndexed{i,b->
            val x=pad+step*(i+.5f);paint.color=if(b.close>=b.open)Color.rgb(70,205,166)else Color.rgb(235,117,128)
            paint.strokeWidth=1.5f;canvas.drawLine(x,y(b.high),x,y(b.low),paint)
            val bodyTop=minOf(y(b.open),y(b.close));val bodyBottom=maxOf(bodyTop+1.5f,maxOf(y(b.open),y(b.close)))
            canvas.drawRect(x-step*.32f,bodyTop,x+step*.32f,bodyBottom,paint)
        }
    }
}
