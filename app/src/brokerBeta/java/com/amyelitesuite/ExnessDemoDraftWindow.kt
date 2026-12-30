package com.amyelitesuite

internal class ExnessDemoDraftWindow {
    private var deadline: Long? = null

    fun background(now: Long, mayKeepDraft: Boolean): Boolean {
        deadline = if (mayKeepDraft) now + GRACE_MS else null
        return mayKeepDraft
    }

    fun remaining(now: Long): Long? = deadline?.minus(now)

    fun resume(now: Long): Boolean {
        val expired = remaining(now)?.let { it <= 0L } ?: false
        clear()
        return expired
    }

    fun clear() { deadline = null }

    companion object { const val GRACE_MS = 120_000L }
}
