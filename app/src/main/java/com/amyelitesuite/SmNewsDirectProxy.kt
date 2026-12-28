package com.amyelitesuite

import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.nio.charset.StandardCharsets
import java.time.Instant
import java.util.concurrent.TimeUnit

/**
 * Temporary Android-only direct SM News proxy while Vercel (amy-fx.vercel.app)
 * is HTTP 402 DEPLOYMENT_DISABLED until free-tier quota resets (27 Jan 2027).
 *
 * Review/switch back to the central backend endpoint once Vercel is restored.
 */
object SmNewsDirectProxy {
    private const val HOST = "appassets.androidplatform.net"
    private const val PATH = "/api/news-sm-direct"
    private const val SOURCE = "SM_News_24h"
    private const val CACHE_TTL_MS = 60_000L
    private const val DEFAULT_LIMIT = 30
    private const val MAX_LIMIT = 50
    private const val USER_AGENT = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 AmyFX/1.0"

    private val TELEGRAM_URLS = listOf(
        "https://telegram.me/s/$SOURCE",
        "https://t.me/s/$SOURCE"
    )

    private val client = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .followRedirects(true)
        .build()

    private val lock = Any()
    @Volatile private var cachedAtMs: Long = 0L
    @Volatile private var cachedPosts: List<JSONObject> = emptyList()

    private val postPattern = Regex("""data-post="SM_News_24h/(\d+)"""")
    private val textPattern = Regex(
        """<div class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>""",
        setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL)
    )
    private val timePattern = Regex("""datetime="([^"]+)"""", RegexOption.IGNORE_CASE)
    private val numericEntityPattern = Regex("""&#(\d+);""")
    private val hexEntityPattern = Regex("""&#x([0-9a-fA-F]+);""")
    private val brPattern = Regex("""<br\s*/?>""", RegexOption.IGNORE_CASE)
    private val tagPattern = Regex("""<[^>]+>""")
    private val zeroWidthPattern = Regex("""[\u200B\u200C\u200D\uFEFF]""")
    private val telegramUrlPattern = Regex("""https?://(?:t\.me|telegram\.me|telegram\.dog)/\S+""", RegexOption.IGNORE_CASE)
    private val handlePattern = Regex("""@?SM[\s_-]*News[\s_-]*(?:24h?|24[\s_-]*jam)?""", RegexOption.IGNORE_CASE)
    private val dividerPattern = Regex("""[_\u2014\u2013\-]{5,}""")
    private val spaceBeforeNewlinePattern = Regex("""[ \t]+\n""")
    private val manyNewlinesPattern = Regex("""\n{3,}""")

    fun intercept(request: WebResourceRequest?): WebResourceResponse? {
        val uri = request?.url ?: return null
        if (!"GET".equals(request.method, ignoreCase = true)) return null
        if (uri.host != HOST || uri.path != PATH) return null

        val limit = uri.getQueryParameter("limit")
            ?.toIntOrNull()
            ?.coerceIn(1, MAX_LIMIT)
            ?: DEFAULT_LIMIT

        return try {
            val payload = fetchNewsPayload(limit)
            if (payload != null) {
                jsonResponse(200, "OK", payload.toString())
            } else {
                val empty = JSONObject()
                    .put("source", SOURCE)
                    .put("updated", Instant.now().toString())
                    .put("count", 0)
                    .put("news", JSONArray())
                    .put("error", "fetch_failed")
                jsonResponse(502, "Bad Gateway", empty.toString())
            }
        } catch (_: Exception) {
            val empty = JSONObject()
                .put("source", SOURCE)
                .put("updated", Instant.now().toString())
                .put("count", 0)
                .put("news", JSONArray())
                .put("error", "fetch_failed")
            jsonResponse(502, "Bad Gateway", empty.toString())
        }
    }

    /**
     * Shared direct SM News fetch helper used by both WebView interception and
     * background NewsSyncWorker while Vercel (amy-fx.vercel.app) is HTTP 402.
     */
    fun fetchNewsPayload(limit: Int = DEFAULT_LIMIT): JSONObject? {
        val safeLimit = limit.coerceIn(1, MAX_LIMIT)
        return try {
            val posts = getPosts()
            val sliced = posts.take(safeLimit)
            val updatedIso = Instant.ofEpochMilli(if (cachedAtMs > 0L) cachedAtMs else System.currentTimeMillis()).toString()
            val newsArray = JSONArray()
            sliced.forEach { newsArray.put(it) }

            JSONObject()
                .put("source", SOURCE)
                .put("updated", updatedIso)
                .put("count", sliced.size)
                .put("backend", "android_direct_temp")
                .put("news", newsArray)
        } catch (_: Exception) {
            val fallback = synchronized(lock) { cachedPosts }
            if (fallback.isNotEmpty()) {
                val sliced = fallback.take(safeLimit)
                val updatedIso = Instant.ofEpochMilli(if (cachedAtMs > 0L) cachedAtMs else System.currentTimeMillis()).toString()
                val newsArray = JSONArray()
                sliced.forEach { newsArray.put(it) }
                JSONObject()
                    .put("source", SOURCE)
                    .put("updated", updatedIso)
                    .put("count", sliced.size)
                    .put("backend", "android_direct_temp_cache")
                    .put("news", newsArray)
            } else {
                null
            }
        }
    }

    private fun getPosts(): List<JSONObject> {
        val now = System.currentTimeMillis()
        synchronized(lock) {
            if (cachedPosts.isNotEmpty() && now - cachedAtMs < CACHE_TTL_MS) {
                return cachedPosts
            }
        }

        val html = fetchTelegramHtml()
        val parsed = extractPosts(html)
        if (parsed.isEmpty()) throw IllegalStateException("SM News empty")

        synchronized(lock) {
            cachedPosts = parsed
            cachedAtMs = System.currentTimeMillis()
        }
        return parsed
    }

    private fun fetchTelegramHtml(): String {
        var lastError: Exception? = null
        val stamp = System.currentTimeMillis()
        for (base in TELEGRAM_URLS) {
            val req = Request.Builder()
                .url("$base?_=$stamp")
                .header("Accept", "text/html,application/xhtml+xml")
                .header("User-Agent", USER_AGENT)
                .build()
            try {
                client.newCall(req).execute().use { resp ->
                    if (!resp.isSuccessful) {
                        throw IllegalStateException("HTTP ${resp.code}")
                    }
                    val body = resp.body?.string().orEmpty()
                    if (!body.contains("data-post=\"$SOURCE/")) {
                        throw IllegalStateException("No posts in response")
                    }
                    return body
                }
            } catch (e: Exception) {
                lastError = e
            }
        }
        throw lastError ?: IllegalStateException("Telegram fetch failed")
    }

    private fun extractPosts(html: String): List<JSONObject> {
        val matches = postPattern.findAll(html).toList()
        if (matches.isEmpty()) return emptyList()

        val posts = ArrayList<Pair<Long, JSONObject>>(matches.size)
        for (i in matches.indices) {
            val match = matches[i]
            val idStr = match.groupValues[1]
            val idNum = idStr.toLongOrNull() ?: continue
            val startIdx = match.range.first
            val endIdx = if (i + 1 < matches.size) matches[i + 1].range.first else html.length
            val chunk = html.substring(startIdx, endIdx)

            val textMatch = textPattern.find(chunk) ?: continue
            val cleanText = sanitizeText(textMatch.groupValues[1])
            if (cleanText.length < 20) continue

            val time = timePattern.find(chunk)?.groupValues?.get(1).orEmpty()
            val obj = JSONObject()
                .put("id", idStr)
                .put("source", SOURCE)
                .put("text", cleanText)
                .put("textOriginal", cleanText)
                .put("link", "https://t.me/$SOURCE/$idStr")
                .put("time", time)
            posts.add(idNum to obj)
        }

        val dedup = LinkedHashMap<Long, JSONObject>()
        posts.sortedByDescending { it.first }.forEach { (id, obj) ->
            dedup.putIfAbsent(id, obj)
        }
        return dedup.values.toList()
    }

    private fun sanitizeText(raw: String): String {
        var out = decodeEntities(raw)
            .replace("\r\n", "\n")
            .replace("\r", "\n")
            .replace(brPattern, "\n")
            .replace(tagPattern, "")
            .replace(zeroWidthPattern, "")

        out = out
            .replace(telegramUrlPattern, "")
            .replace("Please open Telegram to view this post", "", ignoreCase = true)
            .replace("VIEW IN TELEGRAM", "", ignoreCase = true)
            .replace("Buka Telegram untuk melihat postingan ini", "", ignoreCase = true)
            .replace("LIHAT DI TELEGRAM", "", ignoreCase = true)
            .replace(handlePattern, "")
            .replace(dividerPattern, "")
            .replace(spaceBeforeNewlinePattern, "\n")
            .replace(manyNewlinesPattern, "\n\n")
            .trim()

        return out
    }

    private fun decodeEntities(value: String): String {
        var out = hexEntityPattern.replace(value) { m ->
            val cp = m.groupValues[1].toIntOrNull(16)
            if (cp != null && cp in 0..0x10FFFF) String(Character.toChars(cp)) else m.value
        }
        out = numericEntityPattern.replace(out) { m ->
            val cp = m.groupValues[1].toIntOrNull()
            if (cp != null && cp in 0..0x10FFFF) String(Character.toChars(cp)) else m.value
        }
        return out
            .replace("&amp;", "&", ignoreCase = true)
            .replace("&lt;", "<", ignoreCase = true)
            .replace("&gt;", ">", ignoreCase = true)
            .replace("&quot;", "\"", ignoreCase = true)
            .replace("&apos;", "'", ignoreCase = true)
            .replace("&nbsp;", " ", ignoreCase = true)
    }

    private fun jsonResponse(statusCode: Int, reason: String, body: String): WebResourceResponse {
        val headers = mapOf(
            "Cache-Control" to "no-store",
            "X-Content-Type-Options" to "nosniff"
        )
        return WebResourceResponse(
            "application/json",
            "UTF-8",
            statusCode,
            reason,
            headers,
            ByteArrayInputStream(body.toByteArray(StandardCharsets.UTF_8))
        )
    }
}
