package com.amyelitesuite

import java.net.URI

/** A replay workspace owns vertical swipes even when the WebView is at scrollY=0. */
internal object ReplayRefreshPolicy {
    private val BLOCKED_PATHS = setOf(
        "/assets/apps/academy/trading-practice/candle-replay.html",
        "/assets/apps/academy/trading-practice/chart-analysis.html",
        "/assets/apps/academy/trading-practice/guided-practice.html",
        "/assets/apps/academy/trading-practice/index.html",
        "/assets/apps/mapping/index.html",
        "/assets/apps/mapping/legacy-index.html"
    )

    fun isHome(url: String?): Boolean {
        val uri = runCatching { URI(url ?: return false).normalize() }.getOrNull() ?: return false
        return uri.scheme == "https" && uri.host == "appassets.androidplatform.net" && uri.path == "/assets/index.html"
    }

    fun blocksPullToRefresh(url: String?, homeFullscreen: Boolean = false): Boolean {
        if (homeFullscreen && isHome(url)) return true
        if (url.isNullOrBlank()) return false
        val path = runCatching { URI(url).normalize().path }.getOrNull() ?: return false
        return BLOCKED_PATHS.contains(path) || path.contains("trading-practice")
    }
}
