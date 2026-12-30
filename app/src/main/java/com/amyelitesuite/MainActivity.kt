package com.amyelitesuite

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.DownloadManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.PowerManager
import android.os.SystemClock
import android.provider.MediaStore
import android.provider.Settings
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import java.util.Locale
import android.util.Base64
import android.view.Gravity
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.ConsoleMessage
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebChromeClient.FileChooserParams
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.UUID
import org.json.JSONArray
import org.json.JSONObject

private const val APP_ASSET_HOST = "appassets.androidplatform.net"
private const val APP_ASSET_PREFIX = "https://appassets.androidplatform.net/assets/"
private const val LEGACY_ASSET_PREFIX = "file:///android_asset/"
private const val HOME_URL = "${APP_ASSET_PREFIX}index.html"
private const val ERROR_URL = "${APP_ASSET_PREFIX}error.html"

private data class BackgroundVideoTransferSession(
    val id: String,
    val file: File,
    val outputStream: FileOutputStream,
    val expectedSize: Long,
    var nextChunkIndex: Int = 0,
    var writtenBytes: Long = 0L
)

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private lateinit var nativeUpdater: NativeAppUpdater
    private lateinit var twelveDataPriceBridge: TwelveDataPriceBridge
    private var newsTranslationBridge: NewsTranslationBridge? = null
    private var exnessBetaListenerRegistered = false
    private var lastExnessBetaLaunchAt = -2000L
    private fun openExnessBetaActivity(): Boolean {
        if (!BuildConfig.BROKER_BETA || isFinishing || isDestroyed) return false
        val now = SystemClock.elapsedRealtime()
        if (now - lastExnessBetaLaunchAt < 1200L) return true
        val target = Intent().setClassName(this, "com.amyelitesuite.ExnessPilotActivity")
        return try {
            startActivity(target)
            lastExnessBetaLaunchAt = now
            true
        } catch (_: Exception) {
            Toast.makeText(this, "Gagal membuka Exness Demo. Coba dari Profil.", Toast.LENGTH_LONG).show()
            false
        }
    }
    private lateinit var assetLoader: WebViewAssetLoader
    private lateinit var swipeRefreshLayout: SwipeRefreshLayout
    private var refreshPageUrl: String? = null
    private var homeChartFullscreen = false
    private var jsRefreshEnabled = true
    private lateinit var rootLayout: FrameLayout
    private lateinit var permissionGate: LinearLayout
    private lateinit var batteryStatusText: TextView
    private lateinit var notificationStatusText: TextView
    private lateinit var scannerStatusText: TextView
    private lateinit var manageFilesStatusText: TextView
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private val FILE_CHOOSER_REQUEST_CODE = 100
    private val NOTIFICATION_REQUEST_CODE = 2
    private val MANAGE_FILES_REQUEST_CODE = 3
    private val RECORD_AUDIO_REQUEST_CODE = 4
    private val AMY_DICTATION_REQUEST = 402
    private var amyDictationId: String? = null
    private var amyDictationPage: String? = null
    private var amyTts: TextToSpeech? = null
    private var amyVoiceEpoch = 0L
    private var amyForeground = false

    private fun amyStopTts() {
        amyVoiceEpoch++
        amyTts?.stop()
        amyTts?.shutdown()
        amyTts = null
    }

    private fun amyLocalPage(): Boolean = ::webView.isInitialized &&
        webView.url?.startsWith(APP_ASSET_PREFIX) == true

    private fun amyDeliverDictation(id: String, page: String?, text: String) {
        if (!amyLocalPage() || page != webView.url) return
        webView.evaluateJavascript(
            "window.AmyLiveDictationResult?.("+JSONObject.quote(id)+","+JSONObject.quote(text.take(2000))+");",
            null
        )
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val matchParentParams = android.view.ViewGroup.LayoutParams(
            android.view.ViewGroup.LayoutParams.MATCH_PARENT,
            android.view.ViewGroup.LayoutParams.MATCH_PARENT
        )

        createNotificationChannels()
        PriceAlertNativeEvaluator.createAlarmChannel(this)
        if (!BuildConfig.BROKER_BETA) try {
            androidx.work.WorkManager.getInstance(this).enqueue(
                androidx.work.OneTimeWorkRequestBuilder<NewsSyncWorker>().build()
            )
            GoldWatchService.ensure(this)
        } catch (_: Exception) {}

        rootLayout = FrameLayout(this)
        rootLayout.layoutParams = matchParentParams

        swipeRefreshLayout = SwipeRefreshLayout(this)
        swipeRefreshLayout.layoutParams = matchParentParams

        webView = WebView(this)
        nativeUpdater = NativeAppUpdater(this, webView)
        twelveDataPriceBridge = TwelveDataPriceBridge(this, webView)
        webView.layoutParams = matchParentParams
        swipeRefreshLayout.addView(webView)
        rootLayout.addView(swipeRefreshLayout)

        permissionGate = buildPermissionGate()
        rootLayout.addView(permissionGate)

        setContentView(rootLayout)

        val webSettings: WebSettings = webView.settings
        webSettings.javaScriptEnabled = true
        webSettings.domStorageEnabled = true
        webSettings.mediaPlaybackRequiresUserGesture = false
        webSettings.loadWithOverviewMode = true
        webSettings.useWideViewPort = true
        webSettings.cacheMode = if (BuildConfig.DEBUG) WebSettings.LOAD_NO_CACHE else WebSettings.LOAD_DEFAULT
        if (BuildConfig.DEBUG) webView.clearCache(true)
        webSettings.allowFileAccess = false
        webSettings.allowContentAccess = true
        webSettings.allowFileAccessFromFileURLs = false
        webSettings.allowUniversalAccessFromFileURLs = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            webSettings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }

        assetLoader = WebViewAssetLoader.Builder()
            .setDomain(APP_ASSET_HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.addJavascriptInterface(WebAppInterface(this), "Android")
        webView.addJavascriptInterface(twelveDataPriceBridge, "AmyLivePrice")
        webView.addJavascriptInterface(AmyFxAiProviderRepairBridge(this), "AmyNativeAIRepair")
        webView.addJavascriptInterface(AmyFxAiBridge(this, webView), "AmyNativeAI")
        newsTranslationBridge = NewsTranslationBridge(this, webView).also { it.register() }
        if (BuildConfig.BROKER_BETA && androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.WEB_MESSAGE_LISTENER)) {
            val target = Intent().setClassName(this, "com.amyelitesuite.ExnessPilotActivity")
            if (target.resolveActivity(packageManager) != null) {
                androidx.webkit.WebViewCompat.addWebMessageListener(webView, "AmyExnessBeta", setOf("https://appassets.androidplatform.net")) { view, message, origin, mainFrame, replyProxy ->
                    val page = runCatching { Uri.parse(view.url ?: "") }.getOrNull()
                    val permitted = BuildConfig.BROKER_BETA && mainFrame && view === webView &&
                        origin.toString().trimEnd('/') == "https://appassets.androidplatform.net" &&
                        page != null && page.scheme == "https" && page.host == APP_ASSET_HOST && page.port in listOf(-1, 443) &&
                        page.userInfo == null && page.path == "/assets/index.html" &&
                        message.data == "open" && amyForeground && !isFinishing && !isDestroyed
                    val response = if (!permitted) "denied" else if (openExnessBetaActivity()) "opening" else "launch_failed"
                    runCatching { replyProxy.postMessage(response) }
                }
                exnessBetaListenerRegistered = true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                if (BuildConfig.DEBUG && consoleMessage != null) {
                    android.util.Log.d("AmyFX-WebView", "${consoleMessage.message()} @ ${consoleMessage.sourceId()}:${consoleMessage.lineNumber()}")
                }
                return true
            }

            override fun onPermissionRequest(request: PermissionRequest?) {
                if (request == null) return
                val requested = request.resources ?: return
                if (requested.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                    request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                } else {
                    request.grant(requested)
                }
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = filePathCallback

                val baseIntent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "image/*"
                }

                val chooser = Intent.createChooser(baseIntent, "Pilih Screenshot MT5").apply {
                    if (baseIntent.hasExtra(Intent.EXTRA_ALLOW_MULTIPLE)) {
                        putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                    }
                }

                try {
                    startActivityForResult(chooser, FILE_CHOOSER_REQUEST_CODE)
                } catch (e: ActivityNotFoundException) {
                    try {
                        startActivityForResult(baseIntent, FILE_CHOOSER_REQUEST_CODE)
                    } catch (e2: Exception) {
                        fileUploadCallback?.onReceiveValue(null)
                        fileUploadCallback = null
                        Toast.makeText(this@MainActivity, "Cannot Open File Chooser", Toast.LENGTH_LONG).show()
                        return false
                    }
                }
                return true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return super.shouldInterceptRequest(view, request)
                SmNewsDirectProxy.intercept(request)?.let { return it }
                return assetLoader.shouldInterceptRequest(uri)
                    ?: super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val uri = request?.url ?: return true
                if (uri.host == APP_ASSET_HOST) {
                    val path = uri.path ?: ""
                    if (path == "/index.html" || path == "/" || path.isEmpty()) {
                        view?.loadUrl(HOME_URL)
                        return true
                    }
                    if (!path.startsWith("/assets/")) {
                        val correctedUrl = "$APP_ASSET_PREFIX${path.removePrefix("/")}"
                        view?.loadUrl(correctedUrl)
                        return true
                    }
                    if (request.isForMainFrame) updateRefreshPolicy(uri.toString())
                    return false
                }
                if (isTrustedLocalUri(uri)) {
                    if (request.isForMainFrame) updateRefreshPolicy(uri.toString())
                    return false
                }
                if (uri.scheme == "https" || uri.scheme == "http") {
                    try { startActivity(Intent(Intent.ACTION_VIEW, uri)) } catch (_: Exception) {}
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                homeChartFullscreen = false
                jsRefreshEnabled = true
                updateRefreshPolicy(url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                swipeRefreshLayout.isRefreshing = false
                injectHomeButtonForLocalModule(url)
                applyAmyFxRoute(this@MainActivity.intent?.getStringExtra("amyfx_route"))
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    swipeRefreshLayout.isRefreshing = false
                    view?.loadUrl(ERROR_URL)
                }
            }
        }

        swipeRefreshLayout.setOnChildScrollUpCallback { _, _ ->
            // Native interception happens before DOM touch-action/preventDefault.
            isReplayRefreshBlocked() || webView.canScrollVertically(-1)
        }
        swipeRefreshLayout.setOnRefreshListener {
            if (isReplayRefreshBlocked()) {
                swipeRefreshLayout.isRefreshing = false
            } else {
                webView.reload()
            }
        }

        webView.setDownloadListener { url, userAgent, contentDisposition, mimetype, contentLength ->
            if (url.startsWith("blob:")) {
                webView.evaluateJavascript("""
                    (function() {
                        try {
                            var targetUrl = '$url';
                            var anchor = document.querySelector('a[href="' + targetUrl + '"]');
                            var filename = (anchor && anchor.getAttribute('download')) || '';
                            fetch(targetUrl)
                                .then(function(res) { return res.blob(); })
                                .then(function(blob) {
                                    var ext = '';
                                    if (blob.type.indexOf('csv') !== -1) ext = '.csv';
                                    else if (blob.type.indexOf('json') !== -1) ext = '.json';
                                    else if (blob.type.indexOf('pdf') !== -1) ext = '.pdf';
                                    else if (blob.type.indexOf('zip') !== -1) ext = '.zip';
                                    else if (blob.type.indexOf('png') !== -1) ext = '.png';
                                    else if (blob.type.indexOf('jpeg') !== -1 || blob.type.indexOf('jpg') !== -1) ext = '.jpg';
                                    else ext = '.bin';

                                    if (!filename) {
                                        filename = 'Trading_Export_' + Date.now() + ext;
                                    } else if (filename.indexOf('.') === -1 && ext) {
                                        filename = filename + ext;
                                    }
                                    var reader = new FileReader();
                                    reader.readAsDataURL(blob);
                                    reader.onloadend = function() {
                                        Android.saveBlob(reader.result, filename);
                                    };
                                });
                        } catch (e) {}
                    })();
                """.trimIndent(), null)
                Toast.makeText(this, "Mengunduh file...", Toast.LENGTH_SHORT).show()
            } else if (url.startsWith("http")) {
                try {
                    val request = DownloadManager.Request(Uri.parse(url))
                    request.setMimeType(mimetype)
                    request.addRequestHeader("User-Agent", userAgent)
                    request.setDescription("Downloading file...")
                    request.setTitle("Amy FX Download")
                    request.allowScanningByMediaScanner()
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "Amy_Elite_Download_${System.currentTimeMillis()}")
                    val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                    dm.enqueue(request)
                    Toast.makeText(this, "Downloading File...", Toast.LENGTH_LONG).show()
                } catch (e: Exception) {
                    Toast.makeText(this, "Download failed", Toast.LENGTH_SHORT).show()
                }
            }
        }

        if (!BuildConfig.BROKER_BETA && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(arrayOf(Manifest.permission.WRITE_EXTERNAL_STORAGE), 1)
            }
        }

        if (!BuildConfig.BROKER_BETA && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), RECORD_AUDIO_REQUEST_CODE)
            }
        }

        val targetUrl = normalizeLocalUrl(intent.getStringExtra("target_url")) ?: HOME_URL
        webView.loadUrl(targetUrl)

        updatePermissionGate()
        if (!BuildConfig.BROKER_BETA) maybeRequestNotificationPermission()
        else if (savedInstanceState == null && intent.action == Intent.ACTION_MAIN && intent.hasCategory(Intent.CATEGORY_LAUNCHER)) {
            // A fresh launcher tap opens the demo once. Back returns to beta Home; no resume launch.
            openExnessBetaActivity()
        }
    }

    override fun onPause() {
        amyForeground = false
        amyStopTts()
        if (!BuildConfig.BROKER_BETA) InstallationPresence.lifecycle(this,false)
        if (::webView.isInitialized) {
            webView.evaluateJavascript(
                "window.AmyLivePause?.(); window.AmyBackgroundVideo?.handoffFromNativeLifecycle?.();",
                null
            )
            webView.onPause()
        }
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        amyForeground = true
        if (!BuildConfig.BROKER_BETA) {
            InstallationPresence.lifecycle(this,true)
            MarketReminder.schedule(this)
            runCatching { DisciplineReminder.schedule(this) }
            ProUpdateWorker.checkOnResume(this)
            FcmDeviceRegistrar.registerCurrentToken(this)
            FcmDeviceRegistrar.flushPendingSync(this)
            GoldWatchService.ensure(this, resume = true)
        }
        if (::webView.isInitialized) {
            webView.onResume()
            webView.post {
                webView.evaluateJavascript(
                    "window.AmyBackgroundVideo?.resumeFromNativeLifecycle?.();",
                    null
                )
            }
        }
        if (!BuildConfig.BROKER_BETA && ::nativeUpdater.isInitialized) nativeUpdater.resumePendingInstall()
        updatePermissionGate()
    }

    override fun onDestroy() {
        amyForeground = false
        amyDictationId = null
        amyStopTts()
        if (::twelveDataPriceBridge.isInitialized) twelveDataPriceBridge.close()
        newsTranslationBridge?.close()
        newsTranslationBridge = null
        if (::webView.isInitialized) {
            (webView.parent as? android.view.ViewGroup)?.removeView(webView)
            webView.stopLoading()
            if (exnessBetaListenerRegistered) androidx.webkit.WebViewCompat.removeWebMessageListener(webView, "AmyExnessBeta")
            exnessBetaListenerRegistered = false
            webView.removeJavascriptInterface("Android")
            webView.removeJavascriptInterface("AmyLivePrice")
            webView.removeJavascriptInterface("AmyNativeAIRepair")
            webView.removeJavascriptInterface("AmyNativeAI")
            webView.destroy()
        }
        super.onDestroy()
    }

    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (level >= TRIM_MEMORY_RUNNING_LOW && ::webView.isInitialized) {
            webView.clearCache(false)
        }
    }

    override fun onLowMemory() {
        if (::webView.isInitialized) webView.clearCache(false)
        super.onLowMemory()
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == NOTIFICATION_REQUEST_CODE) {
            if (!BuildConfig.BROKER_BETA) GoldWatchService.ensure(this)
            updatePermissionGate()
        }
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "amy_heads_up_v5",
                "Amy FX Heads-Up Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "High priority trading signals"
                enableLights(true)
                lightColor = Color.GREEN
                enableVibration(true)
                val audioAttributes = android.media.AudioAttributes.Builder()
                    .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION)
                    .build()
                setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), audioAttributes)
            }
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)

            val goldAudioAttributes = android.media.AudioAttributes.Builder()
                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .build()
            val goldSoundUri = android.net.Uri.parse("android.resource://$packageName/${R.raw.amy_gold_chime}")
            val goldChannel = NotificationChannel(
                AmyFxApplication.GOLD_SIGNAL_CHANNEL_ID,
                "Amy FX Sinyal Emas A+",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifikasi khusus sinyal Grade A+ dengan denting bel emas kristal"
                enableLights(true)
                lightColor = Color.rgb(255, 215, 0)
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 80, 50, 80, 50, 120)
                setShowBadge(true)
                setSound(goldSoundUri, goldAudioAttributes)
            }
            nm.createNotificationChannel(goldChannel)
        }
    }

    private fun buildPermissionGate(): LinearLayout {
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.rgb(10, 10, 10))
            setPadding(dp(22), dp(22), dp(22), dp(22))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val title = TextView(this).apply {
            text = "Amy FX Permission Center"
            setTextColor(Color.rgb(212, 175, 55))
            textSize = 22f
            gravity = Gravity.CENTER
        }

        val subtitle = TextView(this).apply {
            text = "Aktifkan izin wajib agar scanner dan notifikasi tetap hidup di background."
            setTextColor(Color.WHITE)
            textSize = 14f
            gravity = Gravity.CENTER
            setPadding(0, dp(10), 0, dp(20))
        }

        batteryStatusText = statusText()
        notificationStatusText = statusText()
        scannerStatusText = statusText()

        val batteryButton = goldButton("Buka Battery Optimization") {
            openBatteryOptimizationRequest()
        }

        val notificationButton = goldButton("Aktifkan Notifikasi") {
            requestNotificationPermission()
        }

        // manageFilesButton removed as MediaStore is used
        val appSettingsButton = darkButton("Buka Detail Aplikasi") {
            openAppSettings()
        }

        val recheckButton = darkButton("Cek Ulang Izin") {
            updatePermissionGate(true)
        }

        container.addView(title)
        container.addView(subtitle)
        container.addView(batteryStatusText)
        container.addView(notificationStatusText)
        container.addView(scannerStatusText)
        container.addView(batteryButton)
        container.addView(notificationButton)
        // container.addView(manageFilesButton)
        container.addView(appSettingsButton)
        container.addView(recheckButton)

        return container
    }

    private fun statusText(): TextView {
        return TextView(this).apply {
            setTextColor(Color.WHITE)
            textSize = 15f
            setPadding(0, dp(6), 0, dp(6))
            gravity = Gravity.CENTER
        }
    }

    private fun goldButton(label: String, action: () -> Unit): Button {
        return Button(this).apply {
            text = label
            setTextColor(Color.BLACK)
            setBackgroundColor(Color.rgb(212, 175, 55))
            setOnClickListener { action() }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { setMargins(0, dp(10), 0, 0) }
        }
    }

    private fun darkButton(label: String, action: () -> Unit): Button {
        return Button(this).apply {
            text = label
            setTextColor(Color.WHITE)
            setBackgroundColor(Color.rgb(35, 35, 35))
            setOnClickListener { action() }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { setMargins(0, dp(10), 0, 0) }
        }
    }

    private fun isReplayRefreshBlocked(): Boolean =
        ReplayRefreshPolicy.blocksPullToRefresh(refreshPageUrl, homeChartFullscreen) ||
            ReplayRefreshPolicy.blocksPullToRefresh(webView.url, homeChartFullscreen)

    private fun updateRefreshPolicy(url: String? = refreshPageUrl) {
        refreshPageUrl = url
        val enabled = jsRefreshEnabled && !ReplayRefreshPolicy.blocksPullToRefresh(url, homeChartFullscreen)
        swipeRefreshLayout.isEnabled = enabled
        if (!enabled) swipeRefreshLayout.isRefreshing = false
    }

    private fun updatePermissionGate(forceToast: Boolean = false) {
        if (!::permissionGate.isInitialized) return

        val batteryOk = isBatteryOptimizationDisabled()
        val notificationOk = isNotificationPermissionGranted()

        batteryStatusText.text = if (batteryOk) "✅ Battery Optimization: Unrestricted" else "⚠️ Battery Optimization: belum Unrestricted"
        notificationStatusText.text = if (notificationOk) "✅ Notifikasi: aktif" else "⚠️ Notifikasi: belum aktif"
        scannerStatusText.text = if (notificationOk) "✅ Scanner: bisa jalan" else "⛔ Scanner: butuh izin notifikasi"

        // Izin background tidak boleh memblokir halaman Mapping atau modul lain.
        permissionGate.visibility = View.GONE
        updateRefreshPolicy()

        if (forceToast) {
            val message = if (notificationOk && batteryOk) {
                "Notifikasi dan background scanner siap."
            } else {
                "Aplikasi tetap bisa dipakai. Lengkapi izin hanya untuk notifikasi dan scanner background."
            }
            Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
        }
    }

    private fun isNotificationPermissionGranted(): Boolean {
        return if (Build.VERSION.SDK_INT >= 33) {
            checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    private fun isBatteryOptimizationDisabled(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(packageName)
    }

    private fun hasRequiredPermissions(): Boolean {
        return isNotificationPermissionGranted()
    }

    private fun isManageAllFilesGranted(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Environment.isExternalStorageManager()
        } else {
            true
        }
    }

    private fun maybeRequestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 && !isNotificationPermissionGranted()) {
            requestPermissions(arrayOf("android.permission.POST_NOTIFICATIONS"), NOTIFICATION_REQUEST_CODE)
        }
    }

    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 && !isNotificationPermissionGranted()) {
            requestPermissions(arrayOf("android.permission.POST_NOTIFICATIONS"), NOTIFICATION_REQUEST_CODE)
        } else {
            updatePermissionGate(true)
        }
    }

    private fun openBatteryOptimizationRequest() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            updatePermissionGate(true)
            return
        }
        try {
            val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                data = Uri.parse("package:$packageName")
            }
            startActivity(intent)
        } catch (e: Exception) {
            openAppSettings()
        }
    }

    private fun openManageAllFilesAccess() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            updatePermissionGate(true)
            return
        }
        try {
            val intent = Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION).apply {
                data = Uri.parse("package:$packageName")
            }
            startActivity(intent)
        } catch (e: Exception) {
            try {
                startActivity(Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION))
            } catch (ex: Exception) {
                openAppSettings()
            }
        }
    }

    private fun openAppSettings() {
        try {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:$packageName")
            }
            startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(this, "Buka Settings > Apps > Amy FX", Toast.LENGTH_LONG).show()
        }
    }

    private fun openManageAllFilesSettingsInternal() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            openAppSettings()
            return
        }
        try {
            val intent = Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION).apply {
                data = Uri.parse("package:$packageName")
            }
            startActivity(intent)
        } catch (e: Exception) {
            try {
                startActivity(Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION))
            } catch (ignored: Exception) {
                openAppSettings()
            }
        }
    }

    private fun isTrustedLocalUri(uri: Uri): Boolean {
        return uri.scheme == "https" &&
            uri.host == APP_ASSET_HOST &&
            (uri.path?.startsWith("/assets/") == true || uri.path == "/index.html" || uri.path == "/")
    }

    private fun normalizeLocalUrl(rawUrl: String?): String? {
        if (rawUrl.isNullOrBlank()) return null
        return when {
            rawUrl.startsWith(APP_ASSET_PREFIX) -> rawUrl
            rawUrl.startsWith(LEGACY_ASSET_PREFIX) ->
                APP_ASSET_PREFIX + rawUrl.removePrefix(LEGACY_ASSET_PREFIX)
            rawUrl.startsWith("/assets/") ->
                "https://${APP_ASSET_HOST}${rawUrl}"
            rawUrl.startsWith("assets/") ->
                "https://${APP_ASSET_HOST}/${rawUrl}"
            rawUrl.startsWith("/apps/") ->
                "${APP_ASSET_PREFIX}${rawUrl.removePrefix("/")}"
            rawUrl.startsWith("apps/") ->
                "${APP_ASSET_PREFIX}${rawUrl}"
            else -> null
        }
    }

    private fun injectHomeButtonForLocalModule(url: String?) {
        // Floating DOM back button is retired in favor of native header back buttons.
        return
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }

    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        normalizeLocalUrl(intent?.getStringExtra("target_url"))?.let { targetUrl ->
            if (webView.url != targetUrl) webView.loadUrl(targetUrl)
        }
        applyAmyFxRoute(intent?.getStringExtra("amyfx_route"))
    }

    private fun applyAmyFxRoute(route: String?) {
        val safeRoute = when (route) {
            "Dashboard", "Analyze", "Setups", "History", "Settings",
            "Mapping", "MarketIntel", "Academy", "Practice", "Journal", "News" -> route
            else -> return
        }
        if (!::webView.isInitialized) return
        webView.post {
            webView.evaluateJavascript(
                "(function(){try{localStorage.setItem('amyfx.notification.route','$safeRoute');if(typeof setTab==='function')setTab('$safeRoute');}catch(e){}})();",
                null
            )
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == AMY_DICTATION_REQUEST) {
            val id = amyDictationId
            val page = amyDictationPage
            amyDictationId = null
            amyDictationPage = null
            val result = if (resultCode == Activity.RESULT_OK)
                data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull().orEmpty() else ""
            if (id != null) amyDeliverDictation(id, page, result)
            return
        }
        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (fileUploadCallback == null) return
            var results: Array<Uri>? = null
            if (resultCode == Activity.RESULT_OK && data != null) {
                results = WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                if (results == null) {
                    if (data.data != null) {
                        results = arrayOf(data.data!!)
                    } else if (data.clipData != null) {
                        val clip = data.clipData!!
                        results = Array(clip.itemCount) { i -> clip.getItemAt(i).uri }
                    }
                }
            }
            fileUploadCallback?.onReceiveValue(results)
            fileUploadCallback = null
        } else {
            super.onActivityResult(requestCode, resultCode, data)
        }
    }

    inner class WebAppInterface(private val mContext: Context) {
        @JavascriptInterface
        fun isBrokerBeta(): Boolean = BuildConfig.BROKER_BETA
        private var backgroundVideoTransfer: BackgroundVideoTransferSession? = null

        private var lastCalendarShareAt = -1000L

        @JavascriptInterface
        fun shareCalendarText(text: String) {
            this@MainActivity.runOnUiThread {
                val page = webView.url?.substringBefore('#')?.substringBefore('?')
                if (!amyForeground || !amyLocalPage() || page != "${APP_ASSET_PREFIX}apps/market-intel/index.html" ||
                    text.isBlank() || text.length > 2000 || !text.startsWith("AMY FX PRO | Kalender Ekonomi\n")) return@runOnUiThread
                val now = SystemClock.elapsedRealtime()
                if (now - lastCalendarShareAt < 1000L) return@runOnUiThread
                lastCalendarShareAt = now
                try {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    startActivity(Intent.createChooser(intent, "Bagikan agenda"))
                } catch (_: Exception) {
                    Toast.makeText(mContext, "Gagal membuka pilihan berbagi. Coba Salin teks.", Toast.LENGTH_LONG).show()
                }
            }
        }


        @JavascriptInterface
        fun amyStartDictation(id: String) {
            this@MainActivity.runOnUiThread {
                if (!amyForeground || !amyLocalPage() || !id.matches(Regex("[a-zA-Z0-9-]{8,80}")) || amyDictationId != null) return@runOnUiThread
                amyStopTts()
                amyDictationId = id
                amyDictationPage = webView.url
                try {
                    val speech = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
                        .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
                    startActivityForResult(speech, AMY_DICTATION_REQUEST)
                } catch (_: Exception) {
                    val page = amyDictationPage
                    amyDictationId = null
                    amyDictationPage = null
                    amyDeliverDictation(id, page, "")
                }
            }
        }

        @JavascriptInterface
        fun amyStopSpeech() {
            this@MainActivity.runOnUiThread { amyStopTts() }
        }

        @JavascriptInterface
        fun amySpeakPublic(text: String) {
            this@MainActivity.runOnUiThread {
                if (!amyForeground || !amyLocalPage() || text.isBlank() || text.length > 2000) return@runOnUiThread
                amyStopTts()
                val ticket = amyVoiceEpoch
                amyTts = TextToSpeech(this@MainActivity) { status ->
                    this@MainActivity.runOnUiThread {
                        val voice = amyTts
                        if(status == TextToSpeech.SUCCESS && ticket == amyVoiceEpoch && amyForeground && amyLocalPage() && voice != null) {
                            voice.language = Locale("id", "ID")
                            voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "amy-public-$ticket")
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun getScalperDeviceToken(): String = ScalperDeviceIdentity.token(mContext)

        @JavascriptInterface
        fun getElapsedRealtimeMs(): Long {
            return SystemClock.elapsedRealtime()
        }

        @JavascriptInterface
        fun goHome() {
            (mContext as Activity).runOnUiThread {
                this@MainActivity.webView.loadUrl(HOME_URL)
            }
        }

        @JavascriptInterface
        fun openManageFilesPermission() {
            (mContext as Activity).runOnUiThread {
                this@MainActivity.openManageAllFilesAccess()
            }
        }

        @JavascriptInterface
        fun showAppToast(message: String) {
            (mContext as Activity).runOnUiThread {
                Toast.makeText(mContext, message, Toast.LENGTH_SHORT).show()
            }
        }

        @JavascriptInterface
        fun openPdfDocument(filePath: String?) {
            (mContext as Activity).runOnUiThread {
                try {
                    val rawPath = filePath?.trim()
                    if (rawPath.isNullOrEmpty()) {
                        Toast.makeText(mContext, "Jalur file PDF tidak valid", Toast.LENGTH_SHORT).show()
                        return@runOnUiThread
                    }
                    val initialFile = File(rawPath)
                    val file = if (initialFile.exists()) {
                        initialFile
                    } else {
                        val downloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                        val inDownloads = File(downloads, rawPath)
                        if (inDownloads.exists()) inDownloads else initialFile
                    }
                    if (!file.exists()) {
                        Toast.makeText(mContext, "File PDF tidak ditemukan: ${file.name}", Toast.LENGTH_SHORT).show()
                        return@runOnUiThread
                    }
                    val uri = FileProvider.getUriForFile(
                        mContext,
                        "${mContext.packageName}.fileprovider",
                        file
                    )
                    val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(uri, "application/pdf")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    val chooser = Intent.createChooser(intent, "Buka Dokumen PDF Amy FX")
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    mContext.startActivity(chooser)
                } catch (e: Exception) {
                    android.util.Log.e("AmyFX-MainActivity", "Gagal membuka PDF via Intent", e)
                    Toast.makeText(mContext, "Gagal membuka PDF: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun openPdf(filePath: String?) {
            openPdfDocument(filePath)
        }

        @JavascriptInterface
        fun setSystemUiTheme(theme: String?) {
            (mContext as Activity).runOnUiThread {
                val light = theme.equals("light", ignoreCase = true)
                window.statusBarColor = Color.parseColor(if (light) "#EEF4FA" else "#070B12")
                window.navigationBarColor = Color.parseColor(if (light) "#F7FAFD" else "#070B12")
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    var flags = window.decorView.systemUiVisibility
                    flags = if (light) {
                        flags or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                    } else {
                        flags and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv()
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        flags = if (light) {
                            flags or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
                        } else {
                            flags and View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR.inv()
                        }
                    }
                    window.decorView.systemUiVisibility = flags
                }
            }
        }

        @JavascriptInterface
        fun startAppUpdate(downloadUrl: String?, versionName: String?, versionCode: Int) {
            nativeUpdater.start(downloadUrl.orEmpty(), versionName.orEmpty(), versionCode)
        }

        @JavascriptInterface
        fun startAppUpdate(downloadUrl: String?, versionName: String?, versionCode: Int, sha256: String?) {
            nativeUpdater.start(downloadUrl.orEmpty(), versionName.orEmpty(), versionCode, sha256)
        }

        @JavascriptInterface
        fun cancelAppUpdate() {
            nativeUpdater.cancel(deletePending = true)
        }

        @JavascriptInterface
        fun openManageAllFilesSettings() {
            (mContext as Activity).runOnUiThread {
                this@MainActivity.openManageAllFilesSettingsInternal()
            }
        }

        @JavascriptInterface
        fun triggerHaptic(pattern: Int) {
            try {
                val vibrator = mContext.getSystemService(Context.VIBRATOR_SERVICE) as android.os.Vibrator
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(android.os.VibrationEffect.createOneShot(pattern.toLong(), android.os.VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(pattern.toLong())
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun triggerPatternHaptic(patternType: String?) {
            try {
                val vibrator = mContext.getSystemService(Context.VIBRATOR_SERVICE) as android.os.Vibrator
                val pattern = when (patternType?.uppercase()?.trim()) {
                    "REJECTION", "FVG", "TOUCH" -> longArrayOf(0, 50, 40, 60)
                    "BREAK", "MSS", "BOS" -> longArrayOf(0, 100, 60, 150)
                    "TARGET", "TP", "SL", "GOLD_A_PLUS" -> longArrayOf(0, 80, 50, 80, 50, 120)
                    else -> longArrayOf(0, 40)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(android.os.VibrationEffect.createWaveform(pattern, -1))
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(pattern, -1)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun playNotificationSound() {
            playNotificationSound("default")
        }

        @JavascriptInterface
        fun playNotificationSound(soundType: String?) {
            try {
                if (soundType == "gold" || soundType == "crystal" || soundType == "GOLD_A_PLUS") {
                    playNativeChime(soundType)
                    return
                }
                val notificationUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                val ringtone = RingtoneManager.getRingtone(mContext, notificationUri)
                ringtone?.play()
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun playNativeChime(chimeType: String?) {
            try {
                val mp = android.media.MediaPlayer.create(mContext, R.raw.amy_gold_chime)
                if (mp != null) {
                    mp.setOnCompletionListener { it.release() }
                    mp.start()
                    return
                }
            } catch (e: Exception) {
                // Fallback
            }
            playGoldChime()
        }

        @JavascriptInterface
        fun playChime(soundType: String?) {
            playNativeChime(soundType)
        }

        @JavascriptInterface
        fun playGoldChime() {
            try {
                val mp = android.media.MediaPlayer.create(mContext, R.raw.amy_gold_chime)
                if (mp != null) {
                    mp.setOnCompletionListener { it.release() }
                    mp.start()
                    return
                }
            } catch (e: Exception) {
                // Fallback
            }
            try {
                val toneGen = android.media.ToneGenerator(android.media.AudioManager.STREAM_NOTIFICATION, 100)
                toneGen.startTone(android.media.ToneGenerator.TONE_PROP_BEEP2, 350)
            } catch (e: Exception) {
                try {
                    val notificationUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    val ringtone = RingtoneManager.getRingtone(mContext, notificationUri)
                    ringtone?.play()
                } catch (err: Exception) {
                    err.printStackTrace()
                }
            }
        }

        @JavascriptInterface
        fun startBackgroundScanner(apiKey: String?, bsl: String?, ssl: String?) {
            // ScannerService is a retired compatibility stub.
            // Redundant SharedPreferences writes and service launches removed to eliminate flash wear and CPU wakeups.
            try {
                SecurePrefs.remove(mContext, "api_key")
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun setSwipeRefreshEnabled(enabled: Boolean) {
            (mContext as Activity).runOnUiThread {
                this@MainActivity.jsRefreshEnabled = enabled
                this@MainActivity.updateRefreshPolicy()
            }
        }

        @JavascriptInterface
        fun setHomeChartFullscreen(active: Boolean) {
            (mContext as Activity).runOnUiThread {
                val activity = this@MainActivity
                if (!ReplayRefreshPolicy.isHome(activity.webView.url)) return@runOnUiThread
                activity.homeChartFullscreen = active
                activity.updateRefreshPolicy()
            }
        }

        @JavascriptInterface
        fun stopBackgroundScanner() {
            // Retired compatibility stub; no-op to eliminate redundant disk writes.
        }

        @JavascriptInterface
        @Synchronized
        fun beginBackgroundVideoTransfer(
            transferId: String,
            filename: String,
            mimeType: String,
            expectedSizeText: String,
            title: String
        ): Boolean {
            return try {
                abortBackgroundVideoTransferInternal()
                cleanupStaleBackgroundVideoCache()
                val safeTransferId = transferId.replace(Regex("[^A-Za-z0-9._-]"), "_").take(100)
                if (safeTransferId.isBlank()) return false
                val extension = File(filename).extension.lowercase().takeIf { it.matches(Regex("[a-z0-9]{1,8}")) } ?: "mp4"
                val directory = File(mContext.cacheDir, "background-video").apply { mkdirs() }
                val file = File(directory, "${UUID.randomUUID()}-$safeTransferId.$extension")
                val output = FileOutputStream(file, false)
                backgroundVideoTransfer = BackgroundVideoTransferSession(
                    id = transferId,
                    file = file,
                    outputStream = output,
                    expectedSize = expectedSizeText.toLongOrNull()?.coerceAtLeast(0L) ?: 0L
                )
                true
            } catch (error: Exception) {
                error.printStackTrace()
                abortBackgroundVideoTransferInternal()
                false
            }
        }

        @JavascriptInterface
        @Synchronized
        fun appendBackgroundVideoChunk(transferId: String, chunkIndex: Int, base64Chunk: String): Boolean {
            val session = backgroundVideoTransfer ?: return false
            if (session.id != transferId || chunkIndex != session.nextChunkIndex) return false
            return try {
                val bytes = Base64.decode(base64Chunk, Base64.NO_WRAP)
                session.outputStream.write(bytes)
                session.writtenBytes += bytes.size.toLong()
                session.nextChunkIndex += 1
                true
            } catch (error: Exception) {
                error.printStackTrace()
                abortBackgroundVideoTransferInternal()
                false
            }
        }

        @JavascriptInterface
        @Synchronized
        fun finishBackgroundVideoTransfer(transferId: String, expectedChunks: Int): String {
            val session = backgroundVideoTransfer ?: return ""
            if (session.id != transferId || session.nextChunkIndex != expectedChunks) {
                abortBackgroundVideoTransferInternal()
                return ""
            }
            return try {
                session.outputStream.flush()
                session.outputStream.fd.sync()
                session.outputStream.close()
                val sizeMatches = session.expectedSize <= 0L || session.expectedSize == session.writtenBytes
                val diskMatches = session.file.length() == session.writtenBytes
                backgroundVideoTransfer = null
                if (!sizeMatches || !diskMatches || session.writtenBytes <= 0L) {
                    session.file.delete()
                    ""
                } else {
                    session.file.absolutePath
                }
            } catch (error: Exception) {
                error.printStackTrace()
                abortBackgroundVideoTransferInternal()
                ""
            }
        }

        @JavascriptInterface
        @Synchronized
        fun abortBackgroundVideoTransfer(transferId: String) {
            if (backgroundVideoTransfer?.id == transferId) abortBackgroundVideoTransferInternal()
        }

        @Synchronized
        private fun abortBackgroundVideoTransferInternal() {
            val session = backgroundVideoTransfer
            backgroundVideoTransfer = null
            try { session?.outputStream?.close() } catch (_: Exception) {}
            try { session?.file?.delete() } catch (_: Exception) {}
        }

        private fun cleanupStaleBackgroundVideoCache() {
            val directory = File(mContext.cacheDir, "background-video")
            val cutoff = System.currentTimeMillis() - 24L * 60L * 60L * 1000L
            directory.listFiles()?.forEach { file ->
                if (file.isFile && file.lastModified() < cutoff) file.delete()
            }
        }

        @JavascriptInterface
        fun playBackgroundVideo(
            source: String,
            sourceKey: String,
            title: String,
            positionMsText: String,
            loop: Boolean,
            tempPath: String
        ): Boolean {
            val callerUrl = if (::webView.isInitialized) webView.url else null
            return playBackgroundVideoWithTarget(source, sourceKey, title, positionMsText, loop, tempPath, callerUrl)
        }

        @JavascriptInterface
        fun playBackgroundVideoWithTarget(
            source: String,
            sourceKey: String,
            title: String,
            positionMsText: String,
            loop: Boolean,
            tempPath: String,
            targetUrl: String?
        ): Boolean {
            if (source.isBlank()) return false
            return try {
                val resolvedTarget = targetUrl?.takeIf { it.isNotBlank() }
                    ?: (if (::webView.isInitialized) webView.url else null)
                    ?: BackgroundVideoPlaybackService.DEFAULT_TARGET_URL
                val intent = Intent(mContext, BackgroundVideoPlaybackService::class.java).apply {
                    action = BackgroundVideoPlaybackService.ACTION_PLAY
                    putExtra(BackgroundVideoPlaybackService.EXTRA_SOURCE, source)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_SOURCE_KEY, sourceKey)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_TITLE, title)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_POSITION_MS, positionMsText.toLongOrNull() ?: 0L)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_LOOP, loop)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_TEMP_PATH, tempPath)
                    putExtra(BackgroundVideoPlaybackService.EXTRA_TARGET_URL, resolvedTarget)
                }
                ContextCompat.startForegroundService(mContext, intent)
                true
            } catch (error: Exception) {
                error.printStackTrace()
                false
            }
        }

        @JavascriptInterface
        fun pauseBackgroundVideo() {
            sendBackgroundVideoAction(BackgroundVideoPlaybackService.ACTION_PAUSE)
        }

        @JavascriptInterface
        fun resumeBackgroundVideo() {
            sendBackgroundVideoAction(BackgroundVideoPlaybackService.ACTION_RESUME)
        }

        @JavascriptInterface
        fun seekBackgroundVideo(positionMsText: String) {
            sendBackgroundVideoAction(
                BackgroundVideoPlaybackService.ACTION_SEEK,
                positionMsText.toLongOrNull()?.coerceAtLeast(0L) ?: 0L
            )
        }

        @JavascriptInterface
        fun setBackgroundVideoLoop(loop: Boolean) {
            try {
                val intent = Intent(mContext, BackgroundVideoPlaybackService::class.java).apply {
                    action = BackgroundVideoPlaybackService.ACTION_SET_LOOP
                    putExtra(BackgroundVideoPlaybackService.EXTRA_LOOP, loop)
                }
                mContext.startService(intent)
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun stopBackgroundVideo() {
            sendBackgroundVideoAction(BackgroundVideoPlaybackService.ACTION_STOP)
        }

        private fun sendBackgroundVideoAction(actionName: String, positionMs: Long? = null) {
            try {
                val intent = Intent(mContext, BackgroundVideoPlaybackService::class.java).apply {
                    action = actionName
                    if (positionMs != null) putExtra(BackgroundVideoPlaybackService.EXTRA_POSITION_MS, positionMs)
                }
                mContext.startService(intent)
            } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun getBackgroundVideoStateJson(): String = getBackgroundVideoState()

        @JavascriptInterface
        fun setPullToRefreshEnabled(enabled: Boolean) = setSwipeRefreshEnabled(enabled)

        @JavascriptInterface
        fun getBackgroundVideoState(): String {
            val prefs = mContext.getSharedPreferences(BackgroundVideoPlaybackService.STATE_PREFS, Context.MODE_PRIVATE)
            return JSONObject()
                .put("active", prefs.getBoolean(BackgroundVideoPlaybackService.STATE_ACTIVE, false))
                .put("playing", prefs.getBoolean(BackgroundVideoPlaybackService.STATE_PLAYING, false))
                .put("positionMs", prefs.getLong(BackgroundVideoPlaybackService.STATE_POSITION_MS, 0L))
                .put("durationMs", prefs.getLong(BackgroundVideoPlaybackService.STATE_DURATION_MS, 0L))
                .put("sourceKey", prefs.getString(BackgroundVideoPlaybackService.STATE_SOURCE_KEY, ""))
                .put("title", prefs.getString(BackgroundVideoPlaybackService.STATE_TITLE, ""))
                .put("loop", prefs.getBoolean(BackgroundVideoPlaybackService.STATE_LOOP, true))
                .put("error", prefs.getString(BackgroundVideoPlaybackService.STATE_ERROR, ""))
                .put("updatedAt", prefs.getLong(BackgroundVideoPlaybackService.STATE_UPDATED_AT, 0L))
                .toString()
        }

        @JavascriptInterface
        fun getNativeCandles(symbol: String?, timeframe: String?, limit: String?): String {
            return try {
                val safeSymbol = if (symbol.isNullOrBlank() || symbol == "undefined") "XAU/USD" else symbol
                val safeTimeframe = if (timeframe.isNullOrBlank() || timeframe == "undefined") "M5" else timeframe
                val safeLimit = limit?.toIntOrNull()?.coerceIn(1, 1000) ?: 300
                val rows = CandleStore(mContext).getLatest(safeSymbol, safeTimeframe, safeLimit)
                val arr = JSONArray()
                rows.forEach { c ->
                    val obj = JSONObject()
                    obj.put("symbol", c.symbol)
                    obj.put("timeframe", c.timeframe)
                    obj.put("time", c.openTime)
                    obj.put("open_time", c.openTime)
                    obj.put("close_time", c.closeTime)
                    obj.put("open", c.open)
                    obj.put("high", c.high)
                    obj.put("low", c.low)
                    obj.put("close", c.close)
                    obj.put("tickCount", c.volumeTick)
                    obj.put("isClosed", c.isClosed)
                    arr.put(obj)
                }
                arr.toString()
            } catch (e: Exception) {
                "[]"
            }
        }

        @JavascriptInterface
        fun clearWebViewCache() {
            (mContext as Activity).runOnUiThread {
                this@MainActivity.webView.clearCache(true)
                Toast.makeText(mContext, "Cache WebView dibersihkan", Toast.LENGTH_SHORT).show()
            }
        }

        @JavascriptInterface
        fun getScannerHealth(): String {
            val prefs = mContext.getSharedPreferences("AmyFXPrefs", Context.MODE_PRIVATE)
            val enabled = prefs.getBoolean("scanner_enabled", false)
            val targetAt = prefs.getLong("scanner_target_updated_at", 0L)
            val bsl = prefs.getString("scanner_bsl_target", "")
            val ssl = prefs.getString("scanner_ssl_target", "")
            return JSONObject()
                .put("enabled", enabled)
                .put("targetUpdatedAt", targetAt)
                .put("bsl", bsl)
                .put("ssl", ssl)
                .toString()
        }

        @JavascriptInterface
        fun announceProUpdate(code: Int, name: String): Boolean =
            ProUpdateWorker.announce(mContext, code, name)

        @JavascriptInterface
        fun syncMappingWatch(cost: Double, blocked: Boolean) {
            if (!cost.isFinite() || cost < 0) return
            mContext.getSharedPreferences("gold_watch", Context.MODE_PRIVATE).edit()
                .putBoolean("blocked", blocked).putString("cost", cost.toString()).apply()
        }

        @JavascriptInterface
        fun syncMappingState(rawJson: String?) {
            if (rawJson.isNullOrBlank() || rawJson.length > 32768) return
            runCatching {
                val obj = JSONObject(rawJson)
                val edit = mContext.getSharedPreferences("gold_watch", Context.MODE_PRIVATE).edit()
                if (obj.has("cost")) {
                    val cost = obj.optDouble("cost")
                    if (cost.isFinite() && cost >= 0) edit.putString("cost", cost.toString())
                }
                if (obj.has("dailyGuard")) {
                    edit.putString("daily_guard", obj.optString("dailyGuard", "OK"))
                }
                if (obj.has("blocked")) {
                    edit.putBoolean("blocked", obj.optBoolean("blocked"))
                }
                edit.apply()
                FcmDeviceRegistrar.syncMappingState(mContext, rawJson)
            }
        }

        @JavascriptInterface
        fun requestFcmTestPush(): String {
            return FcmDeviceRegistrar.requestTestPush(mContext)
        }

        @JavascriptInterface
        fun notifyMappingSetup(raw: String) {
            if (raw.length <= 16384) runCatching {
                GoldWatchService.setup(mContext, org.json.JSONObject(raw))
            }
        }

        @JavascriptInterface
        fun evaluatePriceSample(price: Double, sampleMs: Long): Boolean {
            if (System.currentTimeMillis() - sampleMs !in -5000L..90000L) return false
            return PriceAlertNativeEvaluator.evaluate(mContext, price, sampleMs = sampleMs)
        }

        @JavascriptInterface
        fun syncPriceAlerts(alertsJson: String?) {
            PriceAlertNativeEvaluator.syncAlerts(applicationContext, alertsJson)
        }

        @JavascriptInterface
        fun getSyncedPriceAlerts(): String {
            return PriceAlertNativeEvaluator.getAlertsJson(applicationContext)
        }

        @JavascriptInterface
        fun showNotification(title: String, message: String) {
            showNotificationWithUrl(title, message, null)
        }

        @JavascriptInterface
        fun showNotificationWithUrl(title: String, message: String, url: String?) {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                    ContextCompat.checkSelfPermission(mContext, Manifest.permission.POST_NOTIFICATIONS) !=
                    PackageManager.PERMISSION_GRANTED
                ) {
                    return
                }

                val route = AmyFxNotificationGate.routeFor(title, message)
                if (route == "News") {
                    val normalized = this@MainActivity.normalizeLocalUrl(url)
                    val fragment = normalized?.let { Uri.parse(it).fragment }.orEmpty()
                    val id = if (fragment.startsWith("news=")) Uri.decode(fragment.removePrefix("news=")) else ""
                    val source = if (id.isNotBlank() && id.all { it.isDigit() }) "SM_News_24h" else if (id.isNotBlank()) "biquote" else ""
                    NewsNotificationDispatcher.enqueue(applicationContext, source, id, title, message,
                        time = java.time.Instant.now().toString())
                    return
                }
                val intent = Intent(mContext, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
                    val destination = this@MainActivity.normalizeLocalUrl(url)
                        ?: AmyFxNotificationGate.routeUrl(route)
                    val routedUrl = if (destination.contains("apps/mapping/index.html") && !destination.contains("#")) "$destination#$route" else destination
                    putExtra("target_url", routedUrl)
                    putExtra("amyfx_route", route)
                }
                val requestCode = (title + "|" + message + "|" + System.currentTimeMillis()).hashCode()
                val pendingIntent = PendingIntent.getActivity(
                    mContext, requestCode, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                val tLower = title.lowercase(java.util.Locale.ROOT)
                val isUserPriceAlarm = tLower.contains("alarm harga") || tLower.contains("tes alarm") || tLower.contains("tes notifikasi")
                val isLearning = tLower.contains("tingkatkan skill") || tLower.contains("materi terakhir") || tLower.contains("belajar")
                val isPositionUpdate = tLower.contains("tp1") || tLower.contains("tp2") || tLower.contains("break even")
                    || tLower.contains("trailing") || tLower.contains("bep") || tLower.contains("sl tersentuh")
                val isSetupTrading = tLower.contains("setup buy") || tLower.contains("setup sell")
                    || tLower.contains("retracement") || tLower.contains("entry")
                    || tLower.contains("terkonfirmasi m5") || tLower.contains("siaga di lokasi")
                    || tLower.contains("setup batal") || tLower.contains("sentuh") || tLower.contains("disentuh")
                    || tLower.contains("a+") || tLower.contains("peluru utama")

                val channelId = when {
                    isUserPriceAlarm -> PriceAlertNativeEvaluator.CHANNEL_ID
                    isLearning -> AmyFxApplication.LEARNING_REMINDER_CHANNEL_ID
                    isPositionUpdate -> AmyFxApplication.POSITION_MGMT_CHANNEL_ID
                    isSetupTrading -> AmyFxApplication.SETUP_TRADING_CHANNEL_ID
                    else -> "amy_heads_up_v5"
                }

                val notification = NotificationCompat.Builder(mContext, channelId)
                    .setSmallIcon(R.drawable.ic_stat_amy_fx)
                    .setContentTitle(title)
                    .setContentText(message)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(message))
                    .setAutoCancel(true)
                    .setContentIntent(pendingIntent)
                    .setCategory(if (isLearning) NotificationCompat.CATEGORY_REMINDER else NotificationCompat.CATEGORY_ALARM)
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setDefaults(NotificationCompat.DEFAULT_ALL)
                    .build()

                val nm = mContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                val gateKey = "global|" + title + "|" + message
                val bypassGate = isUserPriceAlarm || isLearning
                if (bypassGate || AmyFxNotificationGate.shouldNotify(applicationContext, gateKey, System.currentTimeMillis())) {
                    val notifId = if (bypassGate) {
                        Math.abs((title + "|" + System.currentTimeMillis()).hashCode() % 100000) + 100000
                    } else {
                        AmyFxNotificationGate.stableId(gateKey, requestCode)
                    }
                    nm.notify(notifId, notification)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun recordOpenedLessonV3(raw: String): Boolean = runCatching {
            val lesson=org.json.JSONObject(raw)
            val title=lesson.getString("title").trim()
            val at=lesson.getLong("openedAt")
            val url=this@MainActivity.normalizeLocalUrl(lesson.getString("url")) ?: return@runCatching false
            val resolved=AcademyReminderRoute.resolve(mContext,url,lesson.optString("section"))
            if (title.isBlank() || resolved==AcademyReminderRoute.fallback ||
                at !in 1L..(System.currentTimeMillis()+5000L)) return@runCatching false
            val prefs=mContext.getSharedPreferences(LearningReminderWorker.PREFS,Context.MODE_PRIVATE)
            val old=prefs.getLong(LearningReminderWorker.KEY_LAST_TIME,0L)
            if (old in (at+1)..(System.currentTimeMillis()+5000L) && prefs.getString(LearningReminderWorker.KEY_LAST_URL,"")?.contains("#bab/")==true) return@runCatching false
            val previous=AcademyReminderRoute.read(mContext,prefs)
            if(previous.current&&!resolved.current) return@runCatching false
            val ok=prefs.edit().putString(LearningReminderWorker.KEY_LAST_TITLE,resolved.title)
                .putString(LearningReminderWorker.KEY_LAST_URL,resolved.url)
                .putString(LearningReminderWorker.KEY_LAST_SECTION,resolved.section)
                .putLong(LearningReminderWorker.KEY_LAST_TIME,at).commit()
            if(ok) LearningReminderWorker.refreshActiveNotificationIfShowing(mContext)
            ok
        }.getOrDefault(false)

        @JavascriptInterface
        fun recordLastStudiedLesson(title: String?, url: String?, section: String?) {
            try {
                val cleanTitle = title?.trim()?.takeIf { it.isNotBlank() } ?: return
                val rawUrl = url?.trim().orEmpty()
                val cleanUrl = this@MainActivity.normalizeLocalUrl(rawUrl)
                    ?: return
                if (!cleanUrl.startsWith(APP_ASSET_PREFIX+"apps/academy/") || cleanUrl.contains("..")) return
                val prefs = mContext.getSharedPreferences(LearningReminderWorker.PREFS, Context.MODE_PRIVATE)
                val resolved=AcademyReminderRoute.resolve(mContext,cleanUrl,section)
                if(resolved==AcademyReminderRoute.fallback || (AcademyReminderRoute.read(mContext,prefs).current&&!resolved.current)) return
                prefs.edit().apply {
                    putString(LearningReminderWorker.KEY_LAST_TITLE, resolved.title)
                    putString(LearningReminderWorker.KEY_LAST_URL, resolved.url)
                    putString(LearningReminderWorker.KEY_LAST_SECTION, resolved.section)
                    putLong(LearningReminderWorker.KEY_LAST_TIME, System.currentTimeMillis())
                }.apply()
                LearningReminderWorker.refreshActiveNotificationIfShowing(mContext)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun recordLastStudiedLesson(folderOrTitle: String?, titleOrUrl: String?) {
            try {
                if (folderOrTitle != null && titleOrUrl != null) {
                    if (folderOrTitle.contains("modul-") || folderOrTitle.contains("bagian-")) {
                        val fallbackUrl = "${APP_ASSET_PREFIX}apps/academy/$folderOrTitle/index.html"
                        recordLastStudiedLesson(titleOrUrl, fallbackUrl, folderOrTitle)
                    } else {
                        val resolvedUrl = titleOrUrl.trim().ifBlank { LearningReminderWorker.DEFAULT_LESSON_URL }
                        recordLastStudiedLesson(folderOrTitle, resolvedUrl, "")
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun saveLearningReminderConfig(enabled: Boolean, timeOfDay: String?): Boolean {
            return try {
                val cleanTime = timeOfDay?.trim()?.takeIf { it.matches(Regex("^[0-9:, ]+$")) } ?: "20:00"
                val prefs = mContext.getSharedPreferences(LearningReminderWorker.PREFS, Context.MODE_PRIVATE)
                prefs.edit().apply {
                    putBoolean(LearningReminderWorker.KEY_ENABLED, enabled)
                    putString(LearningReminderWorker.KEY_TIME, cleanTime)
                }.apply()
                LearningReminderReceiver.schedule(mContext)
                LearningReminderWorker.reschedule(mContext)
                true
            } catch (e: Exception) {
                e.printStackTrace()
                false
            }
        }

        @JavascriptInterface
        fun hasSandboxedIndicators(): Boolean = runCatching {
            androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.MULTI_PROCESS) &&
                androidx.webkit.WebViewCompat.isMultiProcessEnabled()
        }.getOrDefault(false)

        @JavascriptInterface
        fun disciplineReminderSettings(): String = DisciplineReminder.settings(mContext).toString()

        @JavascriptInterface
        fun configureDisciplineReminder(enabled: Boolean, timeOfDay: String?): String =
            DisciplineReminder.configure(mContext, enabled, timeOfDay).toString()

        @JavascriptInterface
        fun syncDisciplineReminder(json: String): Boolean = DisciplineReminder.sync(mContext, json)

        @JavascriptInterface
        fun marketPreferences(): String = MarketReminder.settings(mContext).toString()

        @JavascriptInterface
        fun setMarketWindows(value: String): String {
            MarketReminder.configure(mContext, value)
            return marketPreferences()
        }

        @JavascriptInterface
        fun setPresenceConsent(value: Boolean) {
            InstallationPresence.consent(mContext,value)
        }

        @JavascriptInterface
        fun getLearningReminderConfig(): String {
            return try {
                val prefs = mContext.getSharedPreferences(LearningReminderWorker.PREFS, Context.MODE_PRIVATE)
                val enabled = prefs.getBoolean(LearningReminderWorker.KEY_ENABLED, true)
                val time = prefs.getString(LearningReminderWorker.KEY_TIME, "20:00") ?: "20:00"
                val resolved=AcademyReminderRoute.read(mContext,prefs)
                val lastTitle=resolved.title
                val lastUrl=resolved.url
                val lastSection=resolved.section
                val lastTime = prefs.getLong(LearningReminderWorker.KEY_LAST_TIME, 0L)
                JSONObject().apply {
                    put("enabled", enabled)
                    put("time", time)
                    put("lastTitle", lastTitle)
                    put("lastUrl", lastUrl)
                    put("lastSection", lastSection)
                    put("lastTime", lastTime)
                }.toString()
            } catch (e: Exception) {
                "{}"
            }
        }

        @JavascriptInterface
        fun triggerLearningReminderNotification(): Boolean {
            return try {
                val prefs = mContext.getSharedPreferences(LearningReminderWorker.PREFS, Context.MODE_PRIVATE)
                val resolved=AcademyReminderRoute.read(mContext,prefs)
                val lastTitle=resolved.title
                val lastUrl=resolved.url

                val title = "📚 Waktunya Tingkatkan Skill Trading-mu!"
                val message = "Materi terakhir yang kamu pelajari: \"$lastTitle\". Yuk lanjutkan belajar sekarang!"

                val section=resolved.section
                showNotificationWithUrl(title, if(section.isBlank()) message else "$message · $section", lastUrl)
                true
            } catch (e: Exception) {
                e.printStackTrace()
                false
            }
        }

        private var currentFileOutputStream: OutputStream? = null

        @JavascriptInterface
        fun startFile(filename: String) {
            try {
                val extension = File(filename).extension.lowercase()
                val mimeType = android.webkit.MimeTypeMap.getSingleton()
                    .getMimeTypeFromExtension(extension)
                    ?: "application/octet-stream"
                currentFileOutputStream = openDownloadOutputStream(filename, mimeType)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun appendFileChunk(base64Chunk: String) {
            try {
                val cleanBase64 = base64Chunk.replaceFirst("^data:.*?;base64,".toRegex(), "")
                val fileAsBytes = Base64.decode(cleanBase64, 0)
                currentFileOutputStream?.write(fileAsBytes)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        @JavascriptInterface
        fun finishFile() {
            try {
                val os = currentFileOutputStream ?: throw IllegalStateException("Output stream belum siap")
                os.flush()
                os.close()
                currentFileOutputStream = null
                (mContext as Activity).runOnUiThread {
                    Toast.makeText(mContext, "File tersimpan di folder Download", Toast.LENGTH_LONG).show()
                }
            } catch (e: Exception) {
                (mContext as Activity).runOnUiThread {
                    Toast.makeText(mContext, "Gagal menyimpan file", Toast.LENGTH_LONG).show()
                }
            }
        }

        @JavascriptInterface
        fun abortFile() {
            try {
                currentFileOutputStream?.close()
            } catch (_: Exception) {
            } finally {
                currentFileOutputStream = null
            }
        }

        @JavascriptInterface
        fun saveBlob(base64Data: String, filename: String) {
            try {
                val cleanBase64 = base64Data.replaceFirst("^data:.*?;base64,".toRegex(), "")
                val fileAsBytes = Base64.decode(cleanBase64, 0)

                val mimeType = when {
                    filename.endsWith(".csv", ignoreCase = true) -> "text/csv"
                    filename.endsWith(".json", ignoreCase = true) -> "application/json"
                    filename.endsWith(".md", ignoreCase = true) -> "text/markdown"
                    filename.endsWith(".pdf", ignoreCase = true) -> "application/pdf"
                    filename.endsWith(".zip", ignoreCase = true) -> "application/zip"
                    filename.endsWith(".png", ignoreCase = true) -> "image/png"
                    filename.endsWith(".jpg", ignoreCase = true) || filename.endsWith(".jpeg", ignoreCase = true) -> "image/jpeg"
                    else -> "application/octet-stream"
                }

                val os = openDownloadOutputStream(filename, mimeType) ?: throw IllegalStateException("Gagal membuat file")
                os.write(fileAsBytes)
                os.flush()
                os.close()

                (mContext as Activity).runOnUiThread {
                    Toast.makeText(mContext, "File tersimpan: $filename", Toast.LENGTH_LONG).show()
                }
            } catch (e: Exception) {
                (mContext as Activity).runOnUiThread {
                    Toast.makeText(mContext, "Gagal menyimpan file", Toast.LENGTH_LONG).show()
                }
            }
        }

        @JavascriptInterface
        fun saveObsidianMarkdown(filename: String, content: String): Boolean {
            return try {
                val cleanName = if (filename.endsWith(".md", ignoreCase = true)) filename else "$filename.md"
                val downloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                val targetDir = File(downloads, "Obsidian/Catatan Pribadi/Trading Journal").apply { mkdirs() }
                val targetFile = File(targetDir, cleanName)
                targetFile.writeText(content, Charsets.UTF_8)
                (mContext as Activity).runOnUiThread {
                    Toast.makeText(mContext, "Disimpan ke Obsidian: $cleanName", Toast.LENGTH_LONG).show()
                }
                true
            } catch (e: Exception) {
                try {
                    val cleanName = if (filename.endsWith(".md", ignoreCase = true)) filename else "$filename.md"
                    val os = openDownloadOutputStream(cleanName, "text/markdown") ?: return false
                    os.write(content.toByteArray(Charsets.UTF_8))
                    os.flush()
                    os.close()
                    (mContext as Activity).runOnUiThread {
                        Toast.makeText(mContext, "Tersimpan di Download: $cleanName", Toast.LENGTH_LONG).show()
                    }
                    true
                } catch (err: Exception) {
                    false
                }
            }
        }

        @JavascriptInterface
        fun clearAppCache(): String {
            var freedBytes = 0L
            try {
                val updatesDir = File(mContext.cacheDir, "updates")
                if (updatesDir.exists()) {
                    updatesDir.walkBottomUp().forEach { file ->
                        if (file.isFile) {
                            freedBytes += file.length()
                            file.delete()
                        } else if (file != updatesDir) {
                            file.delete()
                        }
                    }
                }

                val videoDir = File(mContext.cacheDir, "background-video")
                if (videoDir.exists()) {
                    videoDir.walkBottomUp().forEach { file ->
                        if (file.isFile) {
                            freedBytes += file.length()
                            file.delete()
                        } else if (file != videoDir) {
                            file.delete()
                        }
                    }
                }

                mContext.cacheDir.listFiles()?.forEach { file ->
                    if (file.isFile && (file.name.endsWith(".part") || file.name.endsWith(".tmp") || file.name.startsWith("Trading_Report_"))) {
                        freedBytes += file.length()
                        file.delete()
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }

            val freedMb = String.format(java.util.Locale.US, "%.1f", freedBytes / (1024.0 * 1024.0))
            (mContext as Activity).runOnUiThread {
                Toast.makeText(mContext, "Berhasil membebaskan $freedMb MB ruang penyimpanan!", Toast.LENGTH_LONG).show()
            }
            return freedMb
        }

        @android.annotation.SuppressLint("MissingPermission")
        @JavascriptInterface
        fun isBiometricAvailable(): Boolean {
            return try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val biometricManager = mContext.getSystemService(android.hardware.biometrics.BiometricManager::class.java)
                    biometricManager?.canAuthenticate() == android.hardware.biometrics.BiometricManager.BIOMETRIC_SUCCESS
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    val fingerprintManager = mContext.getSystemService(android.hardware.fingerprint.FingerprintManager::class.java)
                    fingerprintManager?.isHardwareDetected == true && fingerprintManager.hasEnrolledFingerprints()
                } else {
                    false
                }
            } catch (_: Throwable) {
                false
            }
        }

        @android.annotation.SuppressLint("MissingPermission")
        @JavascriptInterface
        fun authenticateBiometric(title: String, subtitle: String, callbackJs: String) {
            val act = mContext as? Activity ?: return
            act.runOnUiThread {
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        val cancellationSignal = android.os.CancellationSignal()
                        val prompt = android.hardware.biometrics.BiometricPrompt.Builder(act)
                            .setTitle(title.ifBlank { "Buka Kunci Jurnal Amy FX" })
                            .setSubtitle(subtitle.ifBlank { "Sentuh sensor sidik jari atau gunakan pengenalan wajah" })
                            .setNegativeButton("Gunakan PIN", act.mainExecutor, { _, _ ->
                                webView.evaluateJavascript("$callbackJs(false, 'USE_PIN')", null)
                            })
                            .build()

                        prompt.authenticate(cancellationSignal, act.mainExecutor,
                            object : android.hardware.biometrics.BiometricPrompt.AuthenticationCallback() {
                                override fun onAuthenticationSucceeded(result: android.hardware.biometrics.BiometricPrompt.AuthenticationResult?) {
                                    super.onAuthenticationSucceeded(result)
                                    webView.evaluateJavascript("$callbackJs(true, null)", null)
                                }

                                override fun onAuthenticationError(errorCode: Int, errString: CharSequence?) {
                                    super.onAuthenticationError(errorCode, errString)
                                    val safeErr = errString?.toString()?.replace("'", "\\'") ?: "Error"
                                    webView.evaluateJavascript("$callbackJs(false, '$safeErr')", null)
                                }

                                override fun onAuthenticationFailed() {
                                    super.onAuthenticationFailed()
                                    webView.evaluateJavascript("if (typeof window.onBiometricFailed === 'function') window.onBiometricFailed();", null)
                                }
                            })
                    } else {
                        webView.evaluateJavascript("$callbackJs(false, 'BIOMETRIC_UNSUPPORTED')", null)
                    }
                } catch (e: Throwable) {
                    val safeErr = e.message?.replace("'", "\\'") ?: "Exception"
                    webView.evaluateJavascript("$callbackJs(false, '$safeErr')", null)
                }
            }
        }

        private fun openDownloadOutputStream(filename: String, mimeType: String): OutputStream? {
            val safeName = filename.replace(Regex("[\\/:*?\"<>|]"), "_").ifBlank { "Amy_FX_File_${System.currentTimeMillis()}" }
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, mimeType)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    put(MediaStore.Downloads.IS_PENDING, 0)
                }
                val uri = mContext.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                uri?.let { mContext.contentResolver.openOutputStream(it) }
            } else {
                val downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                if (!downloadsDir.exists()) downloadsDir.mkdirs()
                FileOutputStream(File(downloadsDir, safeName), false)
            }
        }
    }
}
