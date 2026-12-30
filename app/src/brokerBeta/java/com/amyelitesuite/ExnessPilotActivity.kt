package com.amyelitesuite

import android.app.Activity
import android.os.Bundle
import android.os.Build
import android.os.CancellationSignal
import android.hardware.biometrics.BiometricPrompt
import android.app.AlertDialog
import android.graphics.Color
import android.text.InputType
import android.view.View
import android.view.WindowManager
import android.widget.*
import org.json.JSONObject
import java.util.concurrent.Executors

class ExnessPilotActivity : Activity() {
    private val executor=Executors.newSingleThreadExecutor()
    private lateinit var client:ExnessPilotDeviceClient
    private lateinit var code:EditText
    private lateinit var status:TextView
    private lateinit var connect:Button
    private lateinit var refresh:Button
    private lateinit var quote:Button
    private lateinit var forget:Button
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
    override fun onCreate(savedInstanceState:Bundle?){
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        val root=LinearLayout(this).apply{orientation=LinearLayout.VERTICAL;setPadding(dp(18),dp(16),dp(18),dp(24));setBackgroundColor(Color.rgb(16,27,40))}
        val scroll=ScrollView(this).apply{addView(root);isSaveEnabled=false}
        setContentView(scroll)
        fun label(text:String,size:Float=16f)=TextView(this).apply{this.text=text;textSize=size;setTextColor(Color.WHITE);setPadding(0,dp(8),0,dp(8))}
        fun button(text:String,action:()->Unit)=Button(this).apply{this.text=text;setOnClickListener{action()};root.addView(this)}
        button("Kembali"){finish()}
        root.addView(label("Exness Demo · Beta",24f))
        root.addView(label("Akun virtual. Sambungkan HP sekali dengan kode dari server (berlaku 5 menit). Kunci Exness tetap di server."))
        status=label("Memeriksa sambungan…");status.accessibilityLiveRegion=View.ACCESSIBILITY_LIVE_REGION_POLITE;root.addView(status)
        code=EditText(this).apply{hint="Kode sambungan HP (32 karakter)";inputType=InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD;isSaveEnabled=false;setSingleLine(true);setTextColor(Color.WHITE);setHintTextColor(Color.LTGRAY)}
        root.addView(code)
        connect=button("Hubungkan demo"){val value=code.text.toString().trim();if(!value.matches(Regex("[A-Za-z0-9_-]{32}"))){status.text="Kode sambungan belum lengkap.";return@button};code.text.clear();runTask("Menyambungkan…"){client.pair(value);client.overview()}}
        refresh=button("Perbarui saldo"){runTask("Memperbarui…"){client.overview()}}
        quote=button("Periksa harga XAUUSD"){runTask("Memeriksa harga…"){client.quote()}}
        forget=button("Lupakan sambungan HP"){android.app.AlertDialog.Builder(this).setMessage("Hapus sambungan di HP ini? Pengelola server harus melepas pairing lama sebelum menyambungkan lagi.").setNegativeButton("Batal",null).setPositiveButton("Lupakan"){_,_->client.forgetPairing();status.text="Sambungan dilupakan.";showControls()}.show()}
        trading=label("Buy/Sell akun demo terkunci sampai server siap.");root.addView(trading)
        checkTrade=button("Periksa izin Buy/Sell demo"){checkCapabilities()}
        buy=button("BUY DEMO · 0,01 lot"){prepare("buy")}
        sell=button("SELL DEMO · 0,01 lot"){prepare("sell")}
        lastOrder=button("Periksa status order terakhir"){activeId?.let{refreshOrder(it)}}
        root.addView(label("Hanya XAUUSD dan akun virtual. Tidak ada order otomatis. Harga Biquote dan aplikasi utama tetap utuh."))
        try{client=ExnessPilotDeviceClient(this)}catch(_:Exception){
            status.text="Penyimpanan kunci aman tidak tersedia di HP ini. Sambungan belum dibuat."
            for(v in listOf(code,connect,refresh,quote,forget,buy,sell,checkTrade,lastOrder))v.isEnabled=false
            return
        }
        showControls()
    }
    private fun showControls(){
        if(!::client.isInitialized)return
        val paired=runCatching{client.paired()}.getOrDefault(false)
        code.visibility=if(paired)View.GONE else View.VISIBLE
        connect.visibility=if(paired)View.GONE else View.VISIBLE
        refresh.visibility=if(paired)View.VISIBLE else View.GONE
        quote.visibility=if(paired)View.VISIBLE else View.GONE
        forget.visibility=if(paired)View.VISIBLE else View.GONE
        for(v in listOf(code,connect,refresh,quote,forget))v.isEnabled=!busy
        val canTrade=paired&&capabilitiesKnown&&!busy&&!manualConfirm&&tradeEnabled&&!unresolved&&client.canConfirm()
        buy.isEnabled=canTrade;sell.isEnabled=canTrade
        for(v in listOf(buy,sell,checkTrade,lastOrder))v.visibility=if(paired)View.VISIBLE else View.GONE
        checkTrade.isEnabled=paired&&!busy&&!manualConfirm
        lastOrder.isEnabled=paired&&!busy&&!manualConfirm&&activeId!=null
        forget.isEnabled=capabilitiesKnown&&!busy&&!manualConfirm&&!unresolved
        refresh.isEnabled=!busy&&!manualConfirm
        quote.isEnabled=!busy&&!manualConfirm
        if(!paired&&!busy&&status.text=="Memeriksa sambungan…")status.text="Belum terhubung."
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
                    if(onSuccess!=null){onSuccess(data)}else status.text=if(data.optString("instrument")=="XAUUSD"){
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
        tradeEnabled=false;capabilitiesKnown=false
        runTask("Memeriksa izin demo…",{data->
            capabilitiesKnown=true;tradeEnabled=data.opt("tradeEnabled")==true&&client.canConfirm()
            val intent=data.optJSONObject("activeIntent")
            activeId=intent?.optString("id")
            activeStatus=intent?.optString("status")
            unresolved=activeStatus!=null&&activeStatus !in terminal
            trading.text=when{
                unresolved->"Ada order atau pratinjau belum selesai. Periksa status dahulu."
                tradeEnabled->"Buy/Sell manual demo siap. Maksimal 0,01 lot; wajib PIN atau sidik jari."
                else->"Buy/Sell demo masih terkunci. Saldo dan harga tetap dapat dilihat."
            }
            status.text="Izin demo diperiksa."
        }){client.capabilities()}
    }
    private fun prepare(side:String){
        if(!tradeEnabled||unresolved||!foreground||!client.canConfirm())return
        tradeEnabled=false
        runTask("Memeriksa kondisi dan harga demo…",{intent->
            activeId=intent.getString("id");activeStatus="PREPARED";unresolved=true
            status.text="Pratinjau order demo."
            showPreview(intent)
        }){client.prepare(side)}
    }
    private fun showPreview(intent:JSONObject){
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
        if(Build.VERSION.SDK_INT<30||!foreground||manualConfirm||intent.getLong("expires")<=System.currentTimeMillis()){
            status.text="Pratinjau kedaluwarsa atau HP tidak mendukung konfirmasi aman. Periksa status.";return
        }
        val signature=runCatching{client.confirmationSignature()}.getOrElse{
            status.text="Konfirmasi aman belum tersedia; order tidak dikirim.";return
        }
        val epoch=generation
        manualConfirm=true;showControls()
        val cancellation=CancellationSignal();auth=cancellation
        try{
            BiometricPrompt.Builder(this).setTitle("Konfirmasi ${intent.getString("side").uppercase()} DEMO")
                .setSubtitle("XAUUSD · 0,01 lot · akun virtual")
                .setAllowedAuthenticators(android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_STRONG or android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                .setConfirmationRequired(true).build()
                .authenticate(BiometricPrompt.CryptoObject(signature),cancellation,mainExecutor,object:BiometricPrompt.AuthenticationCallback(){
                    override fun onAuthenticationSucceeded(result:BiometricPrompt.AuthenticationResult){
                        if(!foreground||generation!=epoch||!manualConfirm)return
                        manualConfirm=false;auth=null
                        val signed=runCatching{client.signConfirmation(intent,result.cryptoObject?.signature?:throw IllegalStateException())}.getOrElse{
                            status.text="Konfirmasi tidak sah atau kedaluwarsa. Order tidak dikirim.";showControls();return
                        }
                        runTask("Mengirim order demo yang kamu konfirmasi…",{state->paintOrder(state)},{_->
                            tradeEnabled=false;unresolved=true;capabilitiesKnown=false
                            status.text="Hasil order belum diketahui. Jangan mengirim ulang; periksa status terakhir atau Exness."
                        }){
                            client.confirm(intent.getString("id"),signed){foreground&&generation==epoch}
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
        status.text="Status demo diperiksa."
    }
    private fun explainFailure(error:Throwable,paired:Boolean):String {
        val code=(error as? ExnessDemoFailure)?.code
        val explanation=when(code){
            "PAIR_EXPIRED" -> "Kode sudah kedaluwarsa. Minta kode sambungan baru."
            "PAIR_INVALID" -> "Kode tidak cocok. Periksa kode dan coba kembali."
            "PAIR_DENIED","DEVICE_ALREADY_PAIRED" -> "Server masih terhubung ke HP lain atau kode tidak sah. Minta pengelola melepas sambungan lama."
            "VERIFY_FIRST" -> "Akun demo perlu diperiksa ulang oleh server. Jangan buat kunci Exness baru."
            "AUTH_RECHECK_ADMIN","AUTH_BLOCKED" -> "Pengelola perlu memeriksa sambungan Exness. Jangan buat kunci baru."
            "DEVICE_DENIED" -> "Sambungan HP ditolak. Minta pengelola memeriksa pairing."
            "PROBE_COOLDOWN","BROKER_COOLDOWN","WS_COOLDOWN","CHALLENGE_COOLDOWN","REQUEST_LIMIT","BUSY" -> "Tunggu sebentar, kemudian coba lagi."
            "WS_TIMEOUT","WS_CLOSED","WS_UPGRADE_FAILED","WS_SUBSCRIBE_REJECTED" -> "Harga belum tersedia. Pasar mungkin tutup atau koneksi terputus."
            else -> "Koneksi gagal. Periksa jaringan dan coba lagi."
        }
        return (if(paired)"HP sudah terhubung. " else "")+explanation+(if(code!=null)"\nKode: "+code else "")
    }
    override fun onStart(){super.onStart();foreground=true;capabilitiesKnown=false;showControls();if(::client.isInitialized&&runCatching{client.paired()}.getOrDefault(false))checkCapabilities()}
    override fun onStop(){foreground=false;generation++;busy=false;manualConfirm=false;tradeEnabled=false;capabilitiesKnown=false;auth?.cancel();auth=null;preview?.dismiss();preview=null;code.text.clear();status.text="Sesi tampilan ditutup.";super.onStop()}
    override fun onDestroy(){executor.shutdownNow();super.onDestroy()}
}
