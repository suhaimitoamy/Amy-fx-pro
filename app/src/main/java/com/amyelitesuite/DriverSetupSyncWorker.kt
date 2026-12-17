package com.amyelitesuite

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.work.CoroutineWorker
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class DriverSetupSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        if (!AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis()) || !SessionClock.isGoldMarketOpen()) {
            android.util.Log.d("AmyFX-DriverWorker", "Market closed (weekend/closure), skipping HTTP driver setup sync.")
            return@withContext Result.success()
        }
        try {
            val request = Request.Builder()
                .url(SETUPS_URL)
                .header("Accept", "application/json")
                .build()

            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return@withContext Result.retry()

                val payload = JSONObject(response.body?.string().orEmpty())
                if (!payload.optBoolean("ok", false)) return@withContext Result.success()

                val engine = payload.optJSONObject("engine")
                val result = engine?.optJSONObject("result")
                val contextObj = payload.optJSONObject("context") ?: result?.optJSONObject("context")

                val active = payload.optJSONArray("active")
                if (active != null && active.length() > 0) {
                    processActiveSetups(active, contextObj)
                }

                if (result != null) {
                    processMarketAlerts(result)
                }

                if (contextObj != null) {
                    val evalPrice = contextObj.optDouble("price", 0.0)
                    val recentWin = contextObj.optJSONObject("recentWindow")
                        ?: contextObj.optJSONObject("amy")?.optJSONObject("recentWindow")
                    val winHigh = recentWin?.optDouble("high", 0.0) ?: 0.0
                    val winLow = recentWin?.optDouble("low", 0.0) ?: 0.0
                    val winFromMs = (recentWin?.optLong("fromTime", 0L) ?: 0L) * 1000L
                    if (evalPrice > 0.0) {
                        PriceAlertNativeEvaluator.evaluate(
                            context = applicationContext,
                            currentPrice = evalPrice,
                            windowHigh = winHigh,
                            windowLow = winLow,
                            windowFromMs = winFromMs
                        )
                    }
                    processAssistantAlerts(contextObj, payload)
                }

                try {
                    scheduleNextCandleSync(applicationContext)
                } catch (_: Exception) {}

                Result.success()
            }
        } catch (error: Exception) {
            android.util.Log.w("AmyFX-DriverWorker", "Driver setup sync failed", error)
            Result.retry()
        }
    }

    private fun processActiveSetups(active: org.json.JSONArray, contextObj: JSONObject?) {
        // Dinonaktifkan permanen atas instruksi pengguna: setup driver mekanikal ditiadakan (anti-spam & anti-false-signal).
        // Seluruh notifikasi asli ICT Asisten (SSL/BSL Swept, Valid Break, POI, DOL, News) tetap aktif 100% di processAssistantAlerts.
        return
    }

    private fun processMarketAlerts(result: JSONObject) {
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val news = result.optJSONObject("news")
        if (news?.optString("status") == "NEWS_LOCK") {
            val nowMs = System.currentTimeMillis()
            val newsKey = "news_lock_" + (news.optString("note").hashCode())
            val lastNewsMs = prefs.getLong(newsKey, 0L)
            if (lastNewsMs <= 0L || nowMs - lastNewsMs >= 2L * 3600L * 1000L) {
                showDriverNotification(
                    "🛡️ Tahan Dulu: Pasar Lagi Liar",
                    news.optString("note", "Ada rilis berita USD berdampak tinggi. Menunda eksekusi."),
                    "news_lock"
                )
                prefs.edit().putLong(newsKey, nowMs).apply()
            }
        }
    }

    private fun processAssistantAlerts(contextObj: JSONObject, payload: JSONObject? = null) {
        val session = contextObj.optString("session", "").trim()
        if (session.equals("PASAR TUTUP", ignoreCase = true) || !AmyFxNotificationGate.isGoldMarketOpen(System.currentTimeMillis())) {
            android.util.Log.d("AmyFX-DriverWorker", "Market closed (session=$session), assistant alerts suppressed.")
            return
        }

        val fresh = contextObj.optBoolean("fresh", true)
        if (!fresh) {
            android.util.Log.d("AmyFX-DriverWorker", "Context is not fresh, assistant alerts suppressed.")
            return
        }

        val amy = contextObj.optJSONObject("amy") ?: return
        val sourceObj = amy.optJSONObject("source") ?: contextObj.optJSONObject("source")
        val candleTime = sourceObj?.optLong("M15", 0L)?.takeIf { it > 0L }
            ?: sourceObj?.optLong("M5", 0L)
            ?: 0L
        if (candleTime <= 0L) return

        val nowSec = System.currentTimeMillis() / 1000
        // Freshness window diperlonggar menjadi 60 menit (3600s) sesuai Pro 408 agar WorkManager delay tidak membatalkan alert POI
        if (nowSec - candleTime > 3600L) {
            android.util.Log.d("AmyFX-DriverWorker", "Candle is stale (${nowSec - candleTime}s old), assistant alerts suppressed.")
            return
        }

        val dashboard = amy.optJSONObject("dashboard")
        val entry = amy.optJSONObject("entry")
        val news = contextObj.optJSONObject("news")
        val trigger = amy.optJSONObject("trigger")
        val candle = trigger?.optJSONObject("candle") ?: dashboard?.optJSONObject("candle") ?: amy.optJSONObject("candle")
        val currentPrice = contextObj.optDouble("price", 0.0).takeIf { it > 0.0 }
            ?: (candle?.optDouble("close", 0.0) ?: 0.0)
        val cHigh = candle?.optDouble("high", 0.0) ?: 0.0
        val cLow = candle?.optDouble("low", 0.0) ?: 0.0
        val curPriceStr = if (currentPrice > 0.0) String.format(java.util.Locale.US, "$%.2f", currentPrice) else ""

        val event = payload?.optJSONObject("event") ?: contextObj.optJSONObject("event")
        val assistant = amy.optJSONObject("assistant")
        val plan = amy.optJSONObject("plan") ?: assistant?.optJSONObject("plan") ?: contextObj.optJSONObject("plan")
        val execution = contextObj.optJSONObject("execution")
        val isAPlus = execution?.optBoolean("aPlusReady", false) == true ||
            event?.optString("key", "")?.contains("A_PLUS_READY") == true

        val entryText = entry?.optString("text").orEmpty()
        val lines = entryText.split("\n")
            .map { it.trim() }
            .filter { it.isNotBlank() }

        var notify = false
        var badge = ""
        var notifTitle = ""
        var notifBody = ""

        val newsStatus = news?.optString("status").orEmpty()
        val invalidStatus = dashboard?.optInt("invalidStatus", 0) ?: 0
        val rejectBuy = entry?.optBoolean("rejectBuy", false) ?: false
        val rejectSell = entry?.optBoolean("rejectSell", false) ?: false
        val importance = entry?.optInt("importance", 0) ?: 0
        val inPoi = entry?.optBoolean("inPoi", false) ?: false
        val dolStatus = dashboard?.optInt("dolStatus", 0) ?: 0
        val biasDir = dashboard?.optInt("biasDir", 0) ?: 0

        val poi = dashboard?.optJSONObject("poi")
        val poiKind = poi?.optString("kind", "POI")?.ifBlank { "POI" } ?: "POI"
        val poiSide = poi?.optString("side", "").orEmpty()

        val sweepDetails = resolveSweepDetails(amy, contextObj, lines)

        val m15Obj = contextObj.optJSONObject("m15")
        val m15Break = m15Obj?.optJSONObject("lastBreak")
        val lastBreakSec = m15Break?.optLong("time", 0L) ?: 0L
        val isBreakFresh = lastBreakSec <= 0L || (nowSec - lastBreakSec in 0L..900L)

        val formedAtStr = plan?.optString("formedAt", "").orEmpty()
        val planFormedSec = try {
            if (formedAtStr.isNotBlank()) java.time.Instant.parse(formedAtStr).epochSecond else 0L
        } catch (_: Exception) { 0L }
        val isPlanFresh = planFormedSec <= 0L || (nowSec - planFormedSec in 0L..900L)

        if (newsStatus == "NEWS_LOCK" || newsStatus == "UNVERIFIED") {
            android.util.Log.d("AmyFX-DriverWorker", "News gate ($newsStatus), assistant/setup alerts suppressed.")
            return
        } else {
            val adaptiveObj = payload?.optJSONObject("adaptivePlaybook") ?: contextObj.optJSONObject("adaptivePlaybook")
            if (payload?.optBoolean("staleFallback", false) == true || contextObj.optBoolean("degraded", false)) return
            if (adaptiveObj != null) {
                // Sinkronisasi penuh dengan Mapping Cockpit terbaru: Adaptive Multi-Playbook v11
                processAdaptivePlaybookAlerts(adaptiveObj, contextObj, currentPrice, cHigh, cLow)
                return
            }
            // Fallback legacy jika payload lama belum memiliki adaptivePlaybook
            processPoiAlerts(contextObj, amy, currentPrice, cHigh, cLow)
        }

        if (isAPlus && isPlanFresh) {
            badge = "PELURU_UTAMA_A_PLUS"
            val sideStr = if (biasDir == 1) "BUY" else if (biasDir == -1) "SELL" else "ENTRY"
            val score = entry?.optInt("score", 85) ?: 85
            val grade = entry?.optString("grade", "STRONG").orEmpty()
            notifTitle = "👑 Asisten Amy: Peluru Utama Grade A+ Siap!"
            val low = poi?.optDouble("low", 0.0) ?: 0.0
            val high = poi?.optDouble("high", 0.0) ?: 0.0
            val areaStr = if (high > 0.0 && low > 0.0) String.format(java.util.Locale.US, "$%.2f – $%.2f", low, high) else "Zona M15"
            val dolTgt = dashboard?.optDouble("dolTarget", 0.0) ?: 0.0
            val dolStr = if (dolTgt > 0.0) String.format(java.util.Locale.US, " · DOL $%.2f", dolTgt) else ""
            notifBody = "👑 Grade A+ $sideStr Confluence $score/100 ($grade). Area $areaStr$dolStr. Target 100 Pips!"
            notify = true
        } else if (invalidStatus == 2 && isBreakFresh) {
            badge = "SETUP_BATAL"
            notifTitle = "⚠️ Asisten Amy: Setup Batal (Invalid)"
            val invalidLevel = dashboard?.optDouble("invalidLevel", 0.0) ?: 0.0
            val levelStr = if (invalidLevel > 0.0) String.format(java.util.Locale.US, " $%.2f", invalidLevel) else ""
            notifBody = "Close M15 menembus batas pembatalan$levelStr. Jangan paksakan entry, tunggu struktur dealing range baru."
            notify = true
        } else if (rejectBuy || rejectSell) {
            val isBuy = rejectBuy
            badge = if (isBuy) "REJECTION_BUY" else "REJECTION_SELL"
            val badgeLabel = if (isBuy) "REJECTION BUY" else "REJECTION SELL"
            val low = poi?.optDouble("low", 0.0) ?: 0.0
            val high = poi?.optDouble("high", 0.0) ?: 0.0
            val poiRange = if (high > 0.0 && low > 0.0) String.format(java.util.Locale.US, " ($%.2f – $%.2f)", low, high) else ""
            val wickVal = if (isBuy) cLow else cHigh
            val wickStr = if (wickVal > 0.0) String.format(java.util.Locale.US, " @ $%.2f", wickVal) else ""
            notifTitle = "🔥 Asisten Amy: $badgeLabel"
            val primary = "🔥 Rejection Kuat di Area $poiKind$poiRange"
            val sub = "Candle menolak ${if (isBuy) "bawah" else "atas"} dengan wick panjang$wickStr. Konfirmasi ${if (isBuy) "BUY" else "SELL"} (Target 100 Pips)."
            notifBody = "$primary. $sub"
            notify = true
        } else if ((importance == 4 || (importance == 5 && lines.any { it.contains("break", ignoreCase = true) || it.contains("displacement", ignoreCase = true) })) && isBreakFresh) {
            val isBull = biasDir == 1
            val trgHigh = trigger?.optDouble("high", 0.0) ?: 0.0
            val trgLow = trigger?.optDouble("low", 0.0) ?: 0.0
            val m15Kind = m15Break?.optString("kind", "").orEmpty()
            val m15BreakLvl = m15Break?.optDouble("level", 0.0) ?: 0.0

            val brokenLevel = if (isBull) {
                if (trgHigh > 0.0) trgHigh else if (m15BreakLvl > 0.0) m15BreakLvl else (dashboard?.optDouble("protectedHigh", 0.0) ?: 0.0)
            } else {
                if (trgLow > 0.0) trgLow else if (m15BreakLvl > 0.0) m15BreakLvl else (dashboard?.optDouble("protectedLow", 0.0) ?: 0.0)
            }
            val brokenLevelStr = if (brokenLevel > 0.0) String.format(java.util.Locale.US, "$%.2f", brokenLevel) else "Struktur"
            val breakKind = if (m15Kind.isNotBlank()) m15Kind else if (isBull) "BOS Bullish" else "BOS Bearish"
            val dolTgt = dashboard?.optDouble("dolTarget", 0.0) ?: 0.0
            val dolStr = if (dolTgt > 0.0) String.format(java.util.Locale.US, " · Target DOL: $%.2f", dolTgt) else ""

            badge = if (isBull) "VALID_BREAK_UP" else "VALID_BREAK_DOWN"
            val badgeLabel = if (isBull) "VALID BREAK BULLISH ($breakKind)" else "VALID BREAK BEARISH ($breakKind)"
            notifTitle = "✓ Asisten Amy: $badgeLabel"
            val primary = "✓ Valid Break ${if (isBull) "Bullish" else "Bearish"} dengan Displacement: $breakKind @ $brokenLevelStr Ditembus!"
            val sub = "Struktur M5 terkonfirmasi searah tren$dolStr. Siapkan observasi entry."
            notifBody = "$primary $sub"
            notify = true
        } else if (ENABLE_SWEEP_ALERTS && sweepDetails != null) {
            val sweepAge = if (sweepDetails.sweepTime > 0L) (nowSec - sweepDetails.sweepTime) else 999999L
            val isFresh = sweepDetails.sweepTime > 0L && (sweepAge in 0L..900L)
            if (isFresh) {
                val levelStr = String.format(java.util.Locale.US, "%.2f", sweepDetails.level)
                val extremeStr = String.format(java.util.Locale.US, "%.2f", sweepDetails.extreme)
                val sweepPips = if (sweepDetails.extreme > 0.0 && sweepDetails.level > 0.0) Math.abs(sweepDetails.extreme - sweepDetails.level) * 10.0 else 0.0
                val pipsStr = if (sweepPips > 0.0) String.format(java.util.Locale.US, " (+%.1f Pips)", sweepPips) else ""
                val sweepBadge = sweepDetails.name.replace(" ", "_").uppercase(java.util.Locale.US)
                badge = "${sweepBadge}_SWEPT"
                notifTitle = "💧 Asisten Amy: ${sweepDetails.name} @ $levelStr Swept!$pipsStr"
                val primary = "💧 ${sweepDetails.name} @ $levelStr Swept!"
                val sub = "Tersapu hingga ekor $extremeStr$pipsStr. Pantau pembentukan rejection untuk potensi ${sweepDetails.side} (Target 100 Pips)."
                notifBody = "$primary $sub"
                notify = true
            }
        } else if (ENABLE_DOL_ALERTS && dolStatus == 2) {
            val dolTarget = dashboard?.optDouble("dolTarget", 0.0) ?: 0.0
            val dolStr = if (dolTarget > 0.0) String.format(java.util.Locale.US, " ($%.2f)", dolTarget) else ""
            val curStr = if (curPriceStr.isNotBlank()) " @ $curPriceStr" else ""
            badge = "TARGET_DOL"
            notifTitle = "🎯 Asisten Amy: Target DOL Tercapai"
            notifBody = "🎯 Target Likuiditas (DOL)$dolStr Telah Tercapai$curStr. Hati-hati pembalikan arah, jangan kejar harga (Anti-Chase)."
            notify = true
        }

        if (!notify || notifTitle.isBlank() || notifBody.isBlank()) return

        val invLvl = dashboard?.optDouble("invalidLevel", 0.0) ?: 0.0
        val planEntry = plan?.optDouble("entry", 0.0) ?: 0.0
        val poiLow = poi?.optDouble("low", 0.0) ?: 0.0
        val dolTgt = dashboard?.optDouble("dolTarget", 0.0) ?: 0.0
        val eventIdentity = when {
            badge.endsWith("_SWEPT") && sweepDetails?.sweepTime != null && sweepDetails.sweepTime > 0L ->
                "${String.format(java.util.Locale.US, "%.2f", sweepDetails.level)}_${sweepDetails.sweepTime}"
            badge == "SETUP_BATAL" && invLvl > 0.0 ->
                "inv_${String.format(java.util.Locale.US, "%.2f", invLvl)}_${if (lastBreakSec > 0L) lastBreakSec else candleTime}"
            badge.startsWith("VALID_BREAK") ->
                "brk_${if (lastBreakSec > 0L) lastBreakSec else candleTime}"
            (badge.startsWith("ENTRY_") || badge == "PELURU_UTAMA_A_PLUS") && planEntry > 0.0 ->
                "plan_${String.format(java.util.Locale.US, "%.2f", planEntry)}_${if (planFormedSec > 0L) planFormedSec else candleTime}"
            badge == "DI_AREA_POI" && poiLow > 0.0 ->
                "poi_${String.format(java.util.Locale.US, "%.2f", poiLow)}"
            badge == "TARGET_DOL" && dolTgt > 0.0 ->
                "dol_${String.format(java.util.Locale.US, "%.2f", dolTgt)}"
            else -> "$candleTime"
        }
        val cacheKey = "assistant_${badge}_${eventIdentity}"
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (prefs.contains(cacheKey)) return

        showDriverNotification(notifTitle, notifBody, cacheKey)
        prefs.edit().putLong(cacheKey, System.currentTimeMillis()).apply()
    }

    private fun processAdaptivePlaybookAlerts(
        adaptiveObj: JSONObject,
        contextObj: JSONObject,
        currentPrice: Double,
        cHigh: Double,
        cLow: Double
    ) {
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val nowMs = System.currentTimeMillis()
        val recentWin = contextObj.optJSONObject("recentWindow")
        val winHigh = recentWin?.optDouble("high", 0.0) ?: 0.0
        val winLow = recentWin?.optDouble("low", 0.0) ?: 0.0
        val winFromMs = (recentWin?.optLong("fromTime", 0L) ?: 0L) * 1000L

        // 1. Cek Step-Trailing Milestones (+1.2R BEP / +2.2R Lock +1.0R / SL Ketat) dari setup TRIGGERED terakhir
        val savedJson = prefs.getString("active_adaptive_setup_json", null)
        if (!savedJson.isNullOrBlank() && currentPrice > 0.0) {
            try {
                val active = JSONObject(savedJson)
                val triggeredAt = active.optLong("triggeredAt", nowMs)
                val ageMs = nowMs - triggeredAt
                if (ageMs > 12L * 3600L * 1000L) {
                    prefs.edit().remove("active_adaptive_setup_json").apply()
                } else {
                    val canUseWin = recentWin != null && winFromMs > 0L && winFromMs >= triggeredAt
                    val effHigh = if (canUseWin) {
                        listOf(cHigh, winHigh, currentPrice).filter { it > 0.0 }.maxOrNull() ?: currentPrice
                    } else {
                        listOf(cHigh, currentPrice).filter { it > 0.0 }.maxOrNull() ?: currentPrice
                    }
                    val effLow = if (canUseWin) {
                        listOf(cLow, winLow, currentPrice).filter { it > 0.0 }.minOrNull() ?: currentPrice
                    } else {
                        listOf(cLow, currentPrice).filter { it > 0.0 }.minOrNull() ?: currentPrice
                    }

                    val id = active.optString("id", "")
                    val pbName = active.optString("playbookName", "Adaptive M5")
                    val side = active.optString("side", "BUY")
                    val isBuy = side == "BUY"
                    val entry = active.optDouble("entry", 0.0)
                    val sl = active.optDouble("sl", 0.0)
                    val riskPips = active.optInt("riskPips", 0)
                    val bepPrice = active.optDouble("bepPrice", 0.0)
                    val lock1Price = active.optDouble("lock1Price", 0.0)
                    val lock1Sl = active.optDouble("lock1Sl", 0.0)
                    val activeTrailMode = active.optString("trailMode", adaptiveObj.optString("trailMode", "R_STEP"))
                    val isFixedTrail = activeTrailMode.equals("FIXED_USD", ignoreCase = true)
                    var bepHit = active.optBoolean("bepHit", false)
                    var lock1Hit = active.optBoolean("lock1Hit", false)

                    val hitSl = sl > 0.0 && ((isBuy && (currentPrice <= sl || effLow <= sl)) || (!isBuy && (currentPrice >= sl || effHigh >= sl)))
                    val hitLock1 = lock1Price > 0.0 && ((isBuy && (currentPrice >= lock1Price || effHigh >= lock1Price)) || (!isBuy && (currentPrice <= lock1Price || effLow <= lock1Price)))
                    val hitBep = bepPrice > 0.0 && ((isBuy && (currentPrice >= bepPrice || effHigh >= bepPrice)) || (!isBuy && (currentPrice <= bepPrice || effLow <= bepPrice)))

                    if (hitSl) {
                        if (!bepHit && !lock1Hit) {
                            val slKey = "adaptive_sl_$id"
                            val lastSlMs = prefs.getLong(slKey, 0L)
                            if (lastSlMs <= 0L || nowMs - lastSlMs >= 12L * 3600L * 1000L) {
                                showDriverNotification(
                                    "🛡️ SL Ketat Tersentuh · $pbName $side",
                                    String.format(java.util.Locale.US, "Batas SL Swing M5 $%.2f tersentuh (-%dp). Disiplin risiko terjaga.", sl, riskPips),
                                    slKey
                                )
                                prefs.edit().putLong(slKey, nowMs).apply()
                            }
                        }
                        prefs.edit().remove("active_adaptive_setup_json").apply()
                    } else if (hitLock1 && !lock1Hit) {
                        active.put("bepHit", true)
                        active.put("lock1Hit", true)
                        if (lock1Sl > 0.0 && ((isBuy && lock1Sl > sl) || (!isBuy && lock1Sl < sl))) {
                            active.put("sl", lock1Sl)
                        }
                        prefs.edit().putString("active_adaptive_setup_json", active.toString()).apply()
                        val lockKey = "adaptive_lock_$id"
                        val lastLockMs = prefs.getLong(lockKey, 0L)
                        if (lastLockMs <= 0L || nowMs - lastLockMs >= 12L * 3600L * 1000L) {
                            val lockLabel = if (isFixedTrail) "+150p Lock +50p" else "+2.2R Lock +1.0R"
                            showDriverNotification(
                                "🔒 $lockLabel · $pbName $side",
                                String.format(java.util.Locale.US, "Harga sentuh $%.2f. Geser SL kunci profit ke $%.2f!", lock1Price, lock1Sl),
                                lockKey
                            )
                            prefs.edit().putLong(lockKey, nowMs).apply()
                        }
                    } else if (hitBep && !bepHit) {
                        active.put("bepHit", true)
                        if (entry > 0.0 && ((isBuy && entry > sl) || (!isBuy && entry < sl))) {
                            active.put("sl", entry)
                        }
                        prefs.edit().putString("active_adaptive_setup_json", active.toString()).apply()
                        val bepKey = "adaptive_bep_$id"
                        val lastBepMs = prefs.getLong(bepKey, 0L)
                        if (lastBepMs <= 0L || nowMs - lastBepMs >= 12L * 3600L * 1000L) {
                            val bepLabel = if (isFixedTrail) "+80p BEP" else "+1.2R BEP"
                            showDriverNotification(
                                "🛡️ $bepLabel Tercapai · $pbName $side",
                                String.format(java.util.Locale.US, "Harga sentuh $%.2f. Geser SL ke Entry $%.2f (Bebas Risiko).", bepPrice, entry),
                                bepKey
                            )
                            prefs.edit().putLong(bepKey, nowMs).apply()
                        }
                    }
                }
            } catch (_: Exception) {}
        }

        // 2. Evaluasi Playbook Aktif (TRIGGERED / ARMED / WHIPSAW_SHIELD / ROLLOVER_SHIELD)
        val pb = adaptiveObj.optJSONObject("activePlaybook") ?: return
        val plan = adaptiveObj.optJSONObject("executionPlan") ?: return
        val kz = adaptiveObj.optJSONObject("killzone")
        val trailMode = adaptiveObj.optString("trailMode", "R_STEP")
        val isFixedMode = trailMode.equals("FIXED_USD", ignoreCase = true)
        val pbId = pb.optString("id", "")
        val pbName = pb.optString("shortName", pb.optString("name", "Adaptive"))
        val status = pb.optString("status", "STANDBY")
        val side = plan.optString("side", "")
        val entry = plan.optDouble("entry", 0.0)
        val sl = plan.optDouble("sl", 0.0)
        val riskUsd = plan.optDouble("riskUsd", 0.0)
        val riskPips = plan.optInt("riskPips", 0)
        val isRunner = pb.optBoolean("isRunner", false)
        val swingTp = plan.optDouble("swingTp", 0.0)
        val maxRunner = plan.optDouble("maxRunnerPrice", 0.0)
        val trailing = plan.optJSONObject("trailing")
        val steps = trailing?.optJSONArray("steps")
        val bepStep = if (steps != null && steps.length() > 0) steps.optJSONObject(0) else null
        val lockStep = if (steps != null && steps.length() > 1) steps.optJSONObject(1) else null
        val bepPrice = bepStep?.optDouble("triggerPrice", 0.0) ?: 0.0
        val lock1Price = lockStep?.optDouble("triggerPrice", 0.0) ?: 0.0
        val lock1Sl = lockStep?.optDouble("lockPrice", 0.0) ?: 0.0

        val sideIcon = if (side == "SELL") "🔴" else "🟢"

        if (status == "BLOCKED") {
            if (pbId == "WHIPSAW_SHIELD" && kz?.optBoolean("inKillzone", false) == true) {
                val bucket = nowMs / (30L * 60L * 1000L)
                val key = "adaptive_whipsaw_$bucket"
                if (!prefs.contains(key)) {
                    showDriverNotification(
                        "🛡️ Perisai Whipsaw Aktif · Tahan Entry",
                        pb.optString("detail", "Volatilitas acak ekstrem. Tahan entry sampai arah jelas."),
                        key
                    )
                    prefs.edit().putLong(key, nowMs).apply()
                }
            }
            return
        }

        if ((side != "BUY" && side != "SELL") || entry <= 0.0 || sl <= 0.0) return

        val policy = adaptiveObj.optJSONObject("decision") ?: return
        if (!policy.optBoolean("fresh") || nowMs > policy.optLong("expiresAt", 0L)) return
        if (status == "ARMED" && policy.optString("code") != "ARMED") return
        if (status == "TRIGGERED") {
            if (!policy.optBoolean("confirmed") || swingTp <= 0.0) return
            val setupId = policy.optString("id").ifBlank { return }
            val trigKey = "adaptive_trig_$setupId"
            val bepBaseLabel = if (isFixedMode) "BEP +80p" else "BEP +1.2R"
            val bepText = if (bepPrice > 0.0) String.format(java.util.Locale.US, "%s $%.2f", bepBaseLabel, bepPrice) else bepBaseLabel
            val targetText = String.format(java.util.Locale.US, "Likuiditas $%.2f", swingTp)

            val lastTrigMs = prefs.getLong(trigKey, 0L)
            if (lastTrigMs <= 0L || nowMs - lastTrigMs >= 12L * 3600L * 1000L) {
                val activeJson = JSONObject().apply {
                    put("id", setupId)
                    put("playbookId", pbId)
                    put("playbookName", pbName)
                    put("side", side)
                    put("entry", entry)
                    put("sl", sl)
                    put("riskPips", riskPips)
                    put("bepPrice", bepPrice)
                    put("lock1Price", lock1Price)
                    put("lock1Sl", lock1Sl)
                    put("trailMode", trailMode)
                    put("bepHit", false)
                    put("lock1Hit", false)
                    put("triggeredAt", nowMs)
                }
                showDriverNotification(
                    "⚡ $sideIcon $pbName · Terkonfirmasi M5 ($side)",
                    String.format(
                        java.util.Locale.US,
                        "Entry $%.2f | SL Ketat $%.2f ($%.2f/%dp) | %s | %s",
                        entry, sl, riskUsd, riskPips, bepText, targetText
                    ),
                    trigKey
                )
                prefs.edit()
                    .putLong(trigKey, nowMs)
                    .putString("active_adaptive_setup_json", activeJson.toString())
                    .apply()
            }
        } else if (status == "ARMED") {
            val armedId = String.format(java.util.Locale.US, "%s_%s_%.1f", pbId, side, entry)
            val armedKey = "adaptive_armed_$armedId"
            val lastArmedMs = prefs.getLong(armedKey, 0L)
            if (lastArmedMs <= 0L || nowMs - lastArmedMs >= 4L * 3600L * 1000L) {
                val detail = pb.optString("detail", "Setup siaga di lokasi")
                showDriverNotification(
                    "👀 $sideIcon $pbName · Siaga di Lokasi ($side)",
                    String.format(
                        java.util.Locale.US,
                        "%s · Zoom in M5, tunggu close M5 tembus $%.2f (SL Ketat $%.2f).",
                        detail, entry, sl
                    ),
                    armedKey
                )
                prefs.edit().putLong(armedKey, nowMs).apply()
            }
        }
    }

    private fun processPoiAlerts(
        contextObj: JSONObject,
        amy: JSONObject,
        currentPrice: Double,
        cHigh: Double,
        cLow: Double
    ) {
        if (currentPrice <= 0.0) return

        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val rawList = contextObj.optJSONArray("poiList") ?: amy.optJSONArray("poiList")
        val poiList = org.json.JSONArray()
        if (rawList != null && rawList.length() > 0) {
            for (i in 0 until rawList.length()) {
                val item = rawList.optJSONObject(i)
                if (item != null) poiList.put(item)
            }
        } else {
            val dPoi = amy.optJSONObject("dashboard")?.optJSONObject("poi")
            if (dPoi != null && dPoi.optDouble("high", 0.0) > dPoi.optDouble("low", 0.0)) {
                poiList.put(dPoi)
            }
        }

        val recentWin = contextObj.optJSONObject("recentWindow") ?: amy.optJSONObject("recentWindow")
        val winHigh = recentWin?.optDouble("high", 0.0) ?: 0.0
        val winLow = recentWin?.optDouble("low", 0.0) ?: 0.0
        val effHigh = listOf(cHigh, winHigh, currentPrice).filter { it > 0.0 }.maxOrNull() ?: currentPrice
        val effLow = listOf(cLow, winLow, currentPrice).filter { it > 0.0 }.minOrNull() ?: currentPrice

        for (i in 0 until poiList.length()) {
            val z = poiList.optJSONObject(i) ?: continue
            val side = z.optString("side", "").uppercase(java.util.Locale.US)
            if (side != "BUY" && side != "SELL") continue
            val isSell = side == "SELL"
            val kind = z.optString("kind", "FVG").uppercase(java.util.Locale.US)
            val tf = z.optString("tf", "M15").uppercase(java.util.Locale.US)
            val low = z.optDouble("low", 0.0).takeIf { it > 0.0 } ?: z.optDouble("bot", 0.0)
            val high = z.optDouble("high", 0.0).takeIf { it > 0.0 } ?: z.optDouble("top", 0.0)
            if (low <= 0.0 || high <= 0.0 || high <= low) continue

            val ce = z.optDouble("ce", 0.0).takeIf { it > 0.0 } ?: ((low + high) / 2.0)
            val slRaw = z.optDouble("sl", 0.0).takeIf { it > 0.0 } ?: (if (isSell) high + 0.40 else low - 0.40)
            // Disiplin risiko: cap SL buffer max $3.50 (35 pips)
            val sl = if (isSell) {
                if (slRaw > ce + 3.50) Math.round((ce + 3.50) * 100.0) / 100.0 else slRaw
            } else {
                if (slRaw < ce - 3.50) Math.round((ce - 3.50) * 100.0) / 100.0 else slRaw
            }
            val risk = Math.max(1.8, Math.abs(ce - sl))
            val tp1 = z.optDouble("tp1", 0.0).takeIf { it > 0.0 }
                ?: (if (isSell) ce - Math.max(risk * 1.6, 5.0) else ce + Math.max(risk * 1.6, 5.0))
            val tp2 = z.optDouble("tp2", 0.0).takeIf { it > 0.0 }
                ?: (if (isSell) ce - Math.max(risk * 2.8, 10.0) else ce + Math.max(risk * 2.8, 10.0))

            val zoneId = z.optString("id", String.format(java.util.Locale.US, "POI_%s_%s_%s_%.2f_%.2f", side, tf, kind, low, high))
            val icon = if (isSell) "🔴" else "🟢"
            val rangeStr = String.format(java.util.Locale.US, "$%.2f–$%.2f", low, high)
            val bodyStr = String.format(java.util.Locale.US, "CE $%.2f | SL $%.2f | TP1 $%.2f | TP2 $%.2f", ce, sl, tp1, tp2)

            val inZone = if (isSell) {
                (currentPrice in (low - 0.20)..(high + 0.50)) || (effHigh >= low - 0.15 && effLow <= high + 0.50)
            } else {
                (currentPrice in (low - 0.50)..(high + 0.20)) || (effLow <= high + 0.15 && effHigh >= low - 0.50)
            }
            val hitCe = if (isSell) {
                (currentPrice >= ce || effHigh >= ce)
            } else {
                (currentPrice <= ce || effLow <= ce)
            }

            val touchKey = "poi_touch_${zoneId}"
            val tp1Key = "poi_outcome_${zoneId}_TP1"
            val tp2Key = "poi_outcome_${zoneId}_TP2"
            val slKey = "poi_outcome_${zoneId}_SL"

            // 1. Alert Masuk Zona / Sentuh CE (hanya 1x per zone)
            if (inZone && !prefs.contains(touchKey)) {
                val title = if (hitCe) {
                    "$icon $side $kind $tf · Sentuh 50% CE ($rangeStr)"
                } else {
                    "$icon $side $kind $tf · Disentuh ($rangeStr)"
                }
                showDriverNotification(title, bodyStr, touchKey)
                prefs.edit().putLong(touchKey, System.currentTimeMillis()).apply()
            }

            // 2. Alert Hasil Akhir (Opsi 2B: TP1 BEP ✓, 👑 TP2 DOL ★, 🛡️ Jebol SL ✕)
            // Hanya dievaluasi jika zona sudah pernah tersentuh / touchKey ada
            if (prefs.contains(touchKey)) {
                val hitSl = if (isSell) (currentPrice > sl || effHigh > sl) else (currentPrice < sl || effLow < sl)
                val hitTp2 = if (isSell) (currentPrice <= tp2 || effLow <= tp2) else (currentPrice >= tp2 || effHigh >= tp2)
                val hitTp1 = if (isSell) (currentPrice <= tp1 || effLow <= tp1) else (currentPrice >= tp1 || effHigh >= tp1)

                if (hitTp2 && !prefs.contains(tp2Key)) {
                    val title = "👑 TP2 DOL ★ · $side $kind $tf ($rangeStr)"
                    val body = String.format(java.util.Locale.US, "Target penuh $%.2f tercapai (+100 Pips). Posisi selesai, selamat Sayang!", tp2)
                    showDriverNotification(title, body, tp2Key)
                    prefs.edit().putLong(tp2Key, System.currentTimeMillis()).apply()
                } else if (hitTp1 && !prefs.contains(tp1Key)) {
                    val title = "🎯 TP1 BEP ✓ · $side $kind $tf ($rangeStr)"
                    val body = String.format(java.util.Locale.US, "Target 1 $%.2f tercapai. Amankan posisi & pasang BEP!", tp1)
                    showDriverNotification(title, body, tp1Key)
                    prefs.edit().putLong(tp1Key, System.currentTimeMillis()).apply()
                } else if (hitSl && !prefs.contains(slKey) && !prefs.contains(tp1Key) && !prefs.contains(tp2Key)) {
                    val title = "🛡️ Jebol SL ✕ · $side $kind $tf ($rangeStr)"
                    val body = String.format(java.util.Locale.US, "Batas risiko $%.2f tersentuh. Disiplin risiko terjaga, jangan revenge trade.", sl)
                    showDriverNotification(title, body, slKey)
                    prefs.edit().putLong(slKey, System.currentTimeMillis()).apply()
                }
            }
        }
    }

    private fun computeDynamicTpString(entryPrice: Double, tp1Price: Double, tp2Price: Double): String {
        val tp1Pips = Math.abs(tp1Price - entryPrice) * 10.0
        val tpTargetStr = if (tp2Price > 0.0) {
            val tp2Pips = Math.abs(tp2Price - entryPrice) * 10.0
            String.format(
                java.util.Locale.US,
                "TP1: $%.2f (+%.0f Pips) | TP2: $%.2f (+%.0f Pips)",
                tp1Price, tp1Pips, tp2Price, tp2Pips
            )
        } else {
            String.format(
                java.util.Locale.US,
                "TP1: $%.2f (+%.0f Pips)",
                tp1Price, tp1Pips
            )
        }
        return tpTargetStr
    }

    private data class SweepDetails(
        val name: String,
        val level: Double,
        val extreme: Double,
        val side: String,
        val sweepTime: Long = 0L
    )

    private fun resolveSweepDetails(amy: JSONObject, contextObj: JSONObject, lines: List<String>): SweepDetails? {
        val dashboard = amy.optJSONObject("dashboard")
        val trigger = amy.optJSONObject("trigger")
        val levels = amy.optJSONObject("levels") ?: contextObj.optJSONObject("levels")
        val liquidity = contextObj.optJSONArray("liquidity")
        val candle = trigger?.optJSONObject("candle") ?: dashboard?.optJSONObject("candle") ?: amy.optJSONObject("candle")
        val cHigh = candle?.optDouble("high", 0.0) ?: 0.0
        val cLow = candle?.optDouble("low", 0.0) ?: 0.0
        val cClose = candle?.optDouble("close", 0.0) ?: 0.0
        val cTime = candle?.optLong("close_time", 0L)?.takeIf { it > 0L }
            ?: (candle?.optLong("open_time", 0L) ?: 0L)

        val currentPrice = contextObj.optDouble("price", 0.0).takeIf { it > 0.0 }
            ?: (candle?.optDouble("close", 0.0) ?: 0.0)
        val defaultLow = if (cLow > 0.0) cLow else currentPrice
        val defaultHigh = if (cHigh > 0.0) cHigh else currentPrice

        val sweepObj = dashboard?.optJSONObject("sweep")
        val dSweepPrice = sweepObj?.optDouble("price", 0.0) ?: 0.0
        val dSweepExtreme = sweepObj?.optDouble("extreme", 0.0) ?: 0.0
        val dSweepDir = sweepObj?.optInt("dir", 0) ?: (dashboard?.optInt("sweepDir", 0) ?: 0)
        val dSweepTime = sweepObj?.optLong("time", 0L) ?: 0L
        val sweepStatus = dashboard?.optInt("sweepStatus", 0) ?: 0

        val trgSweepDir = trigger?.optInt("sweepDir", 0) ?: 0
        val trgSweptPrice = trigger?.optDouble("sweptPrice", 0.0) ?: 0.0
        val trgSweepExtreme = trigger?.optDouble("sweepExtreme", 0.0) ?: 0.0
        val trgTime = trigger?.optLong("time", 0L) ?: 0L
        val activeSweepTime = when {
            sweepStatus == 1 && dSweepTime > 0L -> dSweepTime
            (trgSweepDir == 1 || trgSweepDir == -1) && trgTime > 0L -> trgTime
            else -> 0L
        }

        // 1. Asia High / Asia Low sweep
        val asiaHigh = levels?.optDouble("asiaHigh", 0.0) ?: 0.0
        val asiaLow = levels?.optDouble("asiaLow", 0.0) ?: 0.0
        var liqAsiaHighSweptLevel = 0.0
        var liqAsiaLowSweptLevel = 0.0
        var liqAsiaHighTime = 0L
        var liqAsiaLowTime = 0L

        if (liquidity != null) {
            for (i in 0 until liquidity.length()) {
                val item = liquidity.optJSONObject(i) ?: continue
                val label = item.optString("label", "")
                val status = item.optString("status", "")
                if (status.equals("SWEPT", ignoreCase = true)) {
                    if (label.contains("asia high", ignoreCase = true)) {
                        liqAsiaHighSweptLevel = item.optDouble("level", 0.0)
                        liqAsiaHighTime = item.optLong("sweptAt", 0L)
                    } else if (label.contains("asia low", ignoreCase = true)) {
                        liqAsiaLowSweptLevel = item.optDouble("level", 0.0)
                        liqAsiaLowTime = item.optLong("sweptAt", 0L)
                    }
                }
            }
        }

        val textAsiaHigh = lines.any { it.contains("asia high", ignoreCase = true) && it.contains("swept", ignoreCase = true) }
        val textAsiaLow = lines.any { it.contains("asia low", ignoreCase = true) && it.contains("swept", ignoreCase = true) }

        if (liqAsiaHighSweptLevel > 0.0 || textAsiaHigh || (asiaHigh > 0.0 && cHigh > asiaHigh && cClose < asiaHigh)) {
            val lvl = if (liqAsiaHighSweptLevel > 0.0) liqAsiaHighSweptLevel else if (asiaHigh > 0.0) asiaHigh else cHigh
            val ext = if (cHigh > lvl) cHigh else lvl + 1.20
            val isCurBar = asiaHigh > 0.0 && cHigh > asiaHigh && cClose < asiaHigh
            val t = if (activeSweepTime > 0L) activeSweepTime else if (isCurBar) cTime else liqAsiaHighTime
            return SweepDetails("Asia High", lvl, ext, "SELL", t)
        }
        if (liqAsiaLowSweptLevel > 0.0 || textAsiaLow || (asiaLow > 0.0 && cLow > 0.0 && cLow < asiaLow && cClose > asiaLow)) {
            val lvl = if (liqAsiaLowSweptLevel > 0.0) liqAsiaLowSweptLevel else if (asiaLow > 0.0) asiaLow else cLow
            val ext = if (cLow > 0.0 && cLow < lvl) cLow else lvl - 1.20
            val isCurBar = asiaLow > 0.0 && cLow > 0.0 && cLow < asiaLow && cClose > asiaLow
            val t = if (activeSweepTime > 0L) activeSweepTime else if (isCurBar) cTime else liqAsiaLowTime
            return SweepDetails("Asia Low", lvl, ext, "BUY", t)
        }

        // 2. PDH / PDL sweep
        val pdh = levels?.optDouble("pdh", 0.0) ?: 0.0
        val pdl = levels?.optDouble("pdl", 0.0) ?: 0.0
        var liqPdhSweptLevel = 0.0
        var liqPdlSweptLevel = 0.0
        var liqPdhTime = 0L
        var liqPdlTime = 0L

        if (liquidity != null) {
            for (i in 0 until liquidity.length()) {
                val item = liquidity.optJSONObject(i) ?: continue
                val label = item.optString("label", "")
                val status = item.optString("status", "")
                if (status.equals("SWEPT", ignoreCase = true)) {
                    if (label.contains("pdh", ignoreCase = true) || label.contains("previous day high", ignoreCase = true)) {
                        liqPdhSweptLevel = item.optDouble("level", 0.0)
                        liqPdhTime = item.optLong("sweptAt", 0L)
                    } else if (label.contains("pdl", ignoreCase = true) || label.contains("previous day low", ignoreCase = true)) {
                        liqPdlSweptLevel = item.optDouble("level", 0.0)
                        liqPdlTime = item.optLong("sweptAt", 0L)
                    }
                }
            }
        }

        val textPdh = lines.any { it.contains("pdh", ignoreCase = true) && it.contains("swept", ignoreCase = true) }
        val textPdl = lines.any { it.contains("pdl", ignoreCase = true) && it.contains("swept", ignoreCase = true) }

        if (liqPdhSweptLevel > 0.0 || textPdh || (pdh > 0.0 && cHigh > pdh && cClose < pdh)) {
            val lvl = if (liqPdhSweptLevel > 0.0) liqPdhSweptLevel else if (pdh > 0.0) pdh else cHigh
            val ext = if (cHigh > lvl) cHigh else lvl + 1.20
            val isCurBar = pdh > 0.0 && cHigh > pdh && cClose < pdh
            val t = if (activeSweepTime > 0L) activeSweepTime else if (isCurBar) cTime else liqPdhTime
            return SweepDetails("PDH", lvl, ext, "SELL", t)
        }
        if (liqPdlSweptLevel > 0.0 || textPdl || (pdl > 0.0 && cLow > 0.0 && cLow < pdl && cClose > pdl)) {
            val lvl = if (liqPdlSweptLevel > 0.0) liqPdlSweptLevel else if (pdl > 0.0) pdl else cLow
            val ext = if (cLow > 0.0 && cLow < lvl) cLow else lvl - 1.20
            val isCurBar = pdl > 0.0 && cLow > 0.0 && cLow < pdl && cClose > pdl
            val t = if (activeSweepTime > 0L) activeSweepTime else if (isCurBar) cTime else liqPdlTime
            return SweepDetails("PDL", lvl, ext, "BUY", t)
        }

        // 3. BSL / SSL sweep
        val bslLevel = dashboard?.optDouble("bsl", 0.0) ?: (levels?.optDouble("bsl", 0.0) ?: 0.0)
        val sslLevel = dashboard?.optDouble("ssl", 0.0) ?: (levels?.optDouble("ssl", 0.0) ?: 0.0)

        var liqBslSwept = false
        var liqSslSwept = false
        var liqBslTime = 0L
        var liqSslTime = 0L
        if (liquidity != null) {
            for (i in 0 until liquidity.length()) {
                val item = liquidity.optJSONObject(i) ?: continue
                val label = item.optString("label", "")
                val status = item.optString("status", "")
                if (status.equals("SWEPT", ignoreCase = true)) {
                    if (label.equals("BSL", ignoreCase = true)) {
                        liqBslSwept = true
                        liqBslTime = item.optLong("sweptAt", 0L)
                    }
                    if (label.equals("SSL", ignoreCase = true)) {
                        liqSslSwept = true
                        liqSslTime = item.optLong("sweptAt", 0L)
                    }
                }
            }
        }

        val hasSsl = (sweepStatus == 1 && dSweepDir == 1) ||
            (trgSweepDir == 1) ||
            lines.any { it.contains("ssl", ignoreCase = true) && it.contains("swept", ignoreCase = true) } ||
            liqSslSwept

        val hasBsl = (sweepStatus == 1 && dSweepDir == -1) ||
            (trgSweepDir == -1) ||
            lines.any { it.contains("bsl", ignoreCase = true) && it.contains("swept", ignoreCase = true) } ||
            liqBslSwept

        val sweepTimeSsl = if (dSweepDir == 1 && dSweepTime > 0L) dSweepTime else if (trgSweepDir == 1 && trgTime > 0L) trgTime else liqSslTime
        val sweepTimeBsl = if (dSweepDir == -1 && dSweepTime > 0L) dSweepTime else if (trgSweepDir == -1 && trgTime > 0L) trgTime else liqBslTime

        if (hasSsl) {
            val lvl = if (dSweepDir == 1 && dSweepPrice > 0.0) dSweepPrice else if (trgSweepDir == 1 && trgSweptPrice > 0.0) trgSweptPrice else if (sslLevel > 0.0) sslLevel else defaultLow
            val ext = if (dSweepDir == 1 && dSweepExtreme > 0.0) dSweepExtreme else if (trgSweepDir == 1 && trgSweepExtreme > 0.0) trgSweepExtreme else if (cLow > 0.0 && cLow < lvl) cLow else (if (lvl > 0.0) lvl - 1.70 else 0.0)
            return SweepDetails("SSL", lvl, ext, "BUY", sweepTimeSsl)
        }

        if (hasBsl) {
            val lvl = if (dSweepDir == -1 && dSweepPrice > 0.0) dSweepPrice else if (trgSweepDir == -1 && trgSweptPrice > 0.0) trgSweptPrice else if (bslLevel > 0.0) bslLevel else defaultHigh
            val ext = if (dSweepDir == -1 && dSweepExtreme > 0.0) dSweepExtreme else if (trgSweepDir == -1 && trgSweepExtreme > 0.0) trgSweepExtreme else if (cHigh > lvl) cHigh else (if (lvl > 0.0) lvl + 1.70 else 0.0)
            return SweepDetails("BSL", lvl, ext, "SELL", sweepTimeBsl)
        }

        // 4. Any line containing "swept"
        if (lines.any { it.contains("swept", ignoreCase = true) }) {
            val isSsl = lines.any { it.contains("ssl", ignoreCase = true) }
            val name = if (isSsl) "SSL" else "BSL"
            val lvl = if (isSsl) (if (sslLevel > 0.0) sslLevel else defaultLow) else (if (bslLevel > 0.0) bslLevel else defaultHigh)
            val ext = if (isSsl) (if (cLow > 0.0 && cLow < lvl) cLow else (if (lvl > 0.0) lvl - 1.70 else 0.0)) else (if (cHigh > lvl) cHigh else (if (lvl > 0.0) lvl + 1.70 else 0.0))
            val t = if (isSsl) sweepTimeSsl else sweepTimeBsl
            return SweepDetails(name, lvl, ext, if (isSsl) "BUY" else "SELL", t)
        }

        return null
    }

    private fun showDriverNotification(title: String, body: String, targetId: String) {
        if (!canPostNotifications()) return

        val gateKey = "driver_worker|$targetId|$title"
        if (!targetId.startsWith("poi_")) {
            if (!ENABLE_SWEEP_ALERTS && (title.contains("Swept", ignoreCase = true) || targetId.contains("SWEPT", ignoreCase = true))) {
                return
            }
            if (!ENABLE_POI_ALERTS && (title.contains("Area POI", ignoreCase = true) || targetId.contains("DI_AREA_POI", ignoreCase = true))) {
                return
            }
            if (!ENABLE_DOL_ALERTS && (title.contains("Target DOL", ignoreCase = true) || targetId.contains("TARGET_DOL", ignoreCase = true))) {
                return
            }
        }
        if (!AmyFxNotificationGate.shouldNotify(applicationContext, gateKey, System.currentTimeMillis())) {
            return
        }
        AmyFxNotificationGate.markNotified(applicationContext, gateKey, System.currentTimeMillis())

        createMarketContextChannel()
        val targetUrl = "https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard"
        val intent = Intent(applicationContext, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("target_url", targetUrl)
            putExtra("amyfx_route", "Mapping")
        }
        val requestCode = (targetId + title).hashCode()
        val pendingIntent = PendingIntent.getActivity(
            applicationContext,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val isAPlus = title.contains("A+", ignoreCase = true) ||
            body.contains("Grade A+", ignoreCase = true) ||
            body.contains("A+ Setup", ignoreCase = true) ||
            title.contains("Peluru Utama", ignoreCase = true) ||
            title.contains("ENTRY", ignoreCase = true) ||
            title.contains("Sentuh", ignoreCase = true) ||
            title.contains("Disentuh", ignoreCase = true) ||
            title.contains("TP1", ignoreCase = true) ||
            title.contains("TP2", ignoreCase = true) ||
            title.contains("Terkonfirmasi M5", ignoreCase = true) ||
            title.contains("Siaga di Lokasi", ignoreCase = true) ||
            title.contains("BEP", ignoreCase = true) ||
            title.contains("Lock", ignoreCase = true)
        val channelId = if (isAPlus) AmyFxApplication.GOLD_SIGNAL_CHANNEL_ID else AmyFxApplication.MARKET_CONTEXT_CHANNEL_ID

        val notification = NotificationCompat.Builder(applicationContext, channelId)
            .setSmallIcon(R.drawable.ic_stat_amy_fx)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        val manager = applicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(AmyFxNotificationGate.stableId(gateKey, requestCode), notification)
    }

    private fun createMarketContextChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = applicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val channel = NotificationChannel(
            AmyFxApplication.MARKET_CONTEXT_CHANNEL_ID,
            "Amy FX Market Context",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Perubahan struktur, area penting, dan setup driver Gold XAU/USD"
            enableVibration(true)
            enableLights(true)
            lightColor = Color.rgb(212, 175, 55)
            setShowBadge(true)
        }
        manager.createNotificationChannel(channel)

        try {
            val goldAudioAttributes = android.media.AudioAttributes.Builder()
                .setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_EVENT)
                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            val goldSoundUri = android.net.Uri.parse("android.resource://${applicationContext.packageName}/${R.raw.amy_gold_chime}")
            val goldChannel = NotificationChannel(
                AmyFxApplication.GOLD_SIGNAL_CHANNEL_ID,
                "Amy FX Sinyal Emas A+",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifikasi khusus sinyal Grade A+ dengan denting bel emas kristal"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 80, 50, 80, 50, 120)
                enableLights(true)
                lightColor = Color.rgb(255, 215, 0)
                setShowBadge(true)
                setSound(goldSoundUri, goldAudioAttributes)
            }
            manager.createNotificationChannel(goldChannel)
        } catch (_: Exception) {}
    }

    private fun canPostNotifications(): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(applicationContext, Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED
    }

    companion object {
        const val UNIQUE_WORK_NAME = "amy_fx_driver_setup_sync"
        const val NEXT_CANDLE_WORK_NAME = "amy_fx_driver_next_candle"
        private const val SETUPS_URL = "https://amy-fx.vercel.app/api/scalper-setups?limit=10"
        private const val PREFS = "amy_driver_worker_prefs"

        // Toggle notifikasi pembantu / struktural (dinonaktifkan sementara atas instruksi pengguna)
        private const val ENABLE_SWEEP_ALERTS = false // Nonaktifkan notifikasi SSL & BSL Swept sementara
        private const val ENABLE_POI_ALERTS = false   // Nonaktifkan notifikasi Area POI Tersentuh sementara
        private const val ENABLE_DOL_ALERTS = false   // Nonaktifkan notifikasi Target DOL Tercapai sementara

        /**
         * Menjadwalkan sinkronisasi persis 15 detik setelah setiap candle M15 selesai (:00, :15, :30, :45).
         * Mencegah keterlambatan 15-45 menit yang biasa disebabkan oleh interval PeriodicWork / Doze mode Android.
         */
        fun scheduleNextCandleSync(context: Context) {
            val nowMs = System.currentTimeMillis()
            val nowSec = nowMs / 1000
            // Boundary M15 terdekat (:00, :15, :30, :45) + 15 detik untuk memastikan feed Twelve Data sudah update
            val nextM15Sec = ((nowSec / 900) + 1) * 900 + 15
            val delayMs = Math.max(10_000L, (nextM15Sec * 1000) - nowMs)

            val request = OneTimeWorkRequestBuilder<DriverSetupSyncWorker>()
                .setInitialDelay(delayMs, TimeUnit.MILLISECONDS)
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build()
                )
                .build()

            WorkManager.getInstance(context).enqueueUniqueWork(
                NEXT_CANDLE_WORK_NAME,
                ExistingWorkPolicy.REPLACE,
                request
            )
            android.util.Log.d("AmyFX-DriverWorker", "Scheduled next candle sync in ${delayMs / 1000}s (at epoch $nextM15Sec)")
        }
    }
}
