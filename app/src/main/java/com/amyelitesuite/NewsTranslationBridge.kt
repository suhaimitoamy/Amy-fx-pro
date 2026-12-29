package com.amyelitesuite

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.webkit.WebView
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.TranslateRemoteModel
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.Translator
import com.google.mlkit.nl.translate.TranslatorOptions
import org.json.JSONObject

/**
 * Origin-scoped, main-frame-only local headline translation.
 * No general-purpose native JavascriptInterface, API credentials, cloud requests,
 * storage of headlines in the native layer, or callbacks into third-party frames.
 */
class NewsTranslationBridge(private val activity: Activity, private val view: WebView) : AutoCloseable {
    companion object {
        private const val ORIGIN = "https://appassets.androidplatform.net"
        private const val PAGE = "/assets/apps/market-intel/index.html"
        private const val NAME = "AmyNewsTranslation"
    }
    private var translator: Translator? = null
    private var ready = false
    private var preparing = false
    private var active = 0
    private var registered = false
    private var closed = false
    private var consentDialog: AlertDialog? = null
    private val model = TranslateRemoteModel.Builder(TranslateLanguage.INDONESIAN).build()

    fun register() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return
        WebViewCompat.addWebMessageListener(view, NAME, setOf(ORIGIN)) { web, message, origin, isMainFrame, replyProxy ->
            if (closed || !isMainFrame || origin.toString().trimEnd('/') != ORIGIN || !marketNewsPage(web.url)) {
                return@addWebMessageListener
            }
            val payload = runCatching { JSONObject(message.data ?: "") }.getOrNull() ?: return@addWebMessageListener
            val id = payload.optString("id")
            if (!Regex("^news-[a-z0-9]+-[a-z0-9]+$").matches(id)) return@addWebMessageListener
            fun tell(ok: Boolean, value: String) {
                if (closed) return
                val result = JSONObject().put("id", id).put("ok", ok)
                    .put(if (ok) "value" else "error", value)
                runCatching { replyProxy.postMessage(result.toString()) }
            }
            when (payload.optString("op")) {
                "status" -> {
                    if (ready) tell(true, "available")
                    else RemoteModelManager.getInstance().isModelDownloaded(model)
                        .addOnSuccessListener { tell(true, if (it) "available" else "downloadable") }
                        .addOnFailureListener { tell(true, "unavailable") }
                }
                "preference" -> {
                    NewsLocalTranslator.syncPreference(activity, payload.optBoolean("enabled"), payload.optBoolean("original"))
                    tell(true, "saved")
                }
                "notify" -> {
                    val source=payload.optString("source")
                    val newsId=payload.optString("newsId")
                    val original=payload.optString("original")
                    if (source !in listOf("biquote","SM_News_24h","telegram") || newsId.isBlank() || original.length>4000) {
                        tell(false, "Berita tidak valid.")
                    } else {
                        NewsNotificationDispatcher.enqueue(activity.applicationContext,source,newsId,payload.optString("title").take(120),
                            original,payload.optString("feed"),payload.optString("language"),payload.optString("time"),
                            onQueued={queued->tell(queued,if(queued)"queued" else "Notifikasi belum dapat dijadwalkan.")})
                    }
                }
                "prepare" -> prepare(::tell)
                "translate" -> {
                    val text = payload.optString("text")
                    val local = translator
                    if (!ready || local == null || text.isBlank() || text.length > 1000 || active >= 2) {
                        tell(false, "Model belum siap atau judul tidak valid.")
                        return@addWebMessageListener
                    }
                    active++
                    local.translate(text)
                        .addOnSuccessListener { tell(true, it) }
                        .addOnFailureListener { tell(false, "Terjemahan tidak tersedia.") }
                        .addOnCompleteListener { active = (active - 1).coerceAtLeast(0) }
                }
                else -> tell(false, "Operasi tidak didukung.")
            }
        }
        registered = true
    }

    private fun marketNewsPage(value: String?): Boolean {
        val uri = runCatching { Uri.parse(value ?: "") }.getOrNull() ?: return false
        return uri.scheme == "https" && uri.host == "appassets.androidplatform.net" &&
            uri.port == -1 && uri.path == PAGE
    }

    private fun wifiConnected(): Boolean {
        val manager = activity.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        return manager.getNetworkCapabilities(manager.activeNetwork)
            ?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
    }

    private fun prepare(tell: (Boolean, String) -> Unit) {
        if (ready) { tell(true, "available"); return }
        if (preparing) { tell(false, "Model sedang disiapkan."); return }
        preparing = true
        fun failed(reason: String) {
            preparing = false
            tell(false, reason)
        }
        RemoteModelManager.getInstance().isModelDownloaded(model)
            .addOnSuccessListener { downloaded ->
                if (closed || !marketNewsPage(view.url)) { preparing = false; return@addOnSuccessListener }
                fun downloadOrOpen() {
                    if (closed || !marketNewsPage(view.url)) { preparing = false; return }
                    val local = translator ?: Translation.getClient(
                        TranslatorOptions.Builder()
                            .setSourceLanguage(TranslateLanguage.ENGLISH)
                            .setTargetLanguage(TranslateLanguage.INDONESIAN)
                            .build()
                    ).also { translator = it }
                    local.downloadModelIfNeeded(DownloadConditions.Builder().requireWifi().build())
                        .addOnSuccessListener {
                            if (!closed) { ready = true; preparing = false; tell(true, "available") }
                        }
                        .addOnFailureListener { failed("Model belum dapat disiapkan.") }
                }
                if (downloaded) downloadOrOpen()
                else if (!wifiConnected()) failed("Sambungkan Wi-Fi untuk mengunduh model.")
                else {
                    // A native confirmation is required before the first model
                    // download. A remote page or subframe cannot trigger it.
                    consentDialog = AlertDialog.Builder(activity)
                        .setTitle("Terjemahkan dengan Google Translate")
                        .setMessage("Unduh model Bahasa Indonesia (sekitar 30 MB per bahasa) melalui Wi-Fi? Judul diterjemahkan di perangkat, tanpa mengirim teks berita ke layanan terjemahan online.")
                        .setPositiveButton("Unduh via Wi-Fi") { _, _ -> consentDialog = null; if (wifiConnected()) downloadOrOpen() else failed("Wi-Fi terputus.") }
                        .setNegativeButton("Batal") { _, _ -> consentDialog = null; failed("Unduhan dibatalkan.") }
                        .setOnCancelListener { consentDialog = null; failed("Unduhan dibatalkan.") }
                        .show()
                }
            }.addOnFailureListener { failed("Model tidak tersedia.") }
    }

    override fun close() {
        closed = true
        consentDialog?.dismiss()
        consentDialog = null
        if (registered) WebViewCompat.removeWebMessageListener(view, NAME)
        translator?.close()
        translator = null
    }
}
