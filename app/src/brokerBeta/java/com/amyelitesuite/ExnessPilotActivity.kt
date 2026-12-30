package com.amyelitesuite

import android.app.Activity
import android.os.Bundle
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
    private var foreground=false
    private var generation=0L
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
        root.addView(label("Buy/Sell demo belum diaktifkan. Harga Biquote dan aplikasi utama tetap utuh."))
        try{client=ExnessPilotDeviceClient(this)}catch(_:Exception){
            status.text="Penyimpanan kunci aman tidak tersedia di HP ini. Sambungan belum dibuat."
            for(v in listOf(code,connect,refresh,quote,forget))v.isEnabled=false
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
        if(!paired&&!busy&&status.text=="Memeriksa sambungan…")status.text="Belum terhubung."
    }
    private fun runTask(message:String,work:()->JSONObject){
        if(busy||!foreground||!::client.isInitialized)return
        busy=true;status.text=message;showControls()
        val epoch=generation
        executor.execute{
            val result=runCatching{work()}
            runOnUiThread{
                if(isFinishing||isDestroyed||epoch!=generation||!foreground)return@runOnUiThread
                busy=false
                result.fold(onSuccess={data->
                    status.text=if(data.optString("instrument")=="XAUUSD"){
                        "XAUUSD · Harga Exness\nBid: ${data.getDouble("bid")}\nAsk: ${data.getDouble("ask")}\n${data.optString("timestamp")}"
                    }else{
                        val stale=data.opt("stale")==true
                        "DEMO ${data.optString("maskedAccount")}\nSaldo: ${data.optString("balance")} ${data.optString("currency")}\nEkuitas: ${data.optString("equity")}\n"+if(stale)"Data terakhir (belum diperbarui)." else "Terverifikasi."
                    }
                },onFailure={error->status.text=explainFailure(error,runCatching{client.paired()}.getOrDefault(false))})
                showControls()
            }
        }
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
    override fun onStart(){super.onStart();foreground=true;showControls();if(::client.isInitialized&&runCatching{client.paired()}.getOrDefault(false))runTask("Memeriksa akun demo…"){client.overview()}}
    override fun onStop(){foreground=false;generation++;busy=false;code.text.clear();status.text="Sesi tampilan ditutup.";super.onStop()}
    override fun onDestroy(){executor.shutdownNow();super.onDestroy()}
}
