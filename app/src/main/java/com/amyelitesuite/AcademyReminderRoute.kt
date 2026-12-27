package com.amyelitesuite

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONObject

internal object AcademyReminderRoute {
    private const val BASE = "https://appassets.androidplatform.net/assets/apps/academy/belajar/index.html"
    private val pattern = Regex("""(?:^|/)apps/academy/belajar/index[.]html#bab/([a-z0-9-]+)(?:/([0-9]+))?$""")
    data class Lesson(val title: String, val url: String, val section: String = "", val current: Boolean = false) {
        val display: String get() = listOf(title, section).filter { it.isNotBlank() }.joinToString(" · ")
    }
    val fallback = Lesson("Academy · mulai belajar", BASE)
    fun resolve(context: Context, url: String?, section: String?): Lesson = runCatching {
        val raw = url.orEmpty()
        if (raw.contains("..") || raw.contains("%2e", true) || raw.contains("\\")) return@runCatching fallback
        val match = pattern.find(raw) ?: return@runCatching fallback
        val catalog = context.assets.open("apps/shared/academy-catalog.json").bufferedReader().use { JSONObject(it.readText()) }
        val token = match.groupValues[1]
        val legacy = token.all { it.isDigit() }
        val id = if (legacy) catalog.getJSONObject("legacy").optJSONObject(token)?.optString("id") else token
        val chapters = catalog.getJSONArray("chapters")
        for (i in 0 until chapters.length()) {
            val c = chapters.getJSONObject(i)
            if (c.getString("id") != id) continue
            val n = c.getInt("n").toString().padStart(2, '0')
            val part = if (legacy) 0 else match.groupValues[2].toIntOrNull() ?: 0
            return@runCatching Lesson("Bab $n · ${c.getString("title")}", "$BASE#bab/$id/$part", if (legacy) "" else section.orEmpty(), !legacy)
        }
        fallback
    }.getOrDefault(fallback)
    fun read(context: Context, prefs: SharedPreferences): Lesson = resolve(context,
        prefs.getString(LearningReminderWorker.KEY_LAST_URL, null),
        prefs.getString(LearningReminderWorker.KEY_LAST_SECTION, null))
}
