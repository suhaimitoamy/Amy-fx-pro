package com.amyelitesuite

internal object PriceAlarmEvidence {
    data class Bar(val openMs: Long, val open: Double, val high: Double, val low: Double, val close: Double)

    fun closedBars(rows: List<Bar>, activeOpenMs: Long?, nowMs: Long): List<Bar> {
        val ordered = rows.filter { b ->
            b.openMs > 0L && b.openMs % 60000L == 0L && b.openMs != activeOpenMs &&
                nowMs - b.openMs in 60000L..900000L && b.open.isFinite() && b.close.isFinite() &&
                b.high.isFinite() && b.low.isFinite() && b.low > 0.0 &&
                b.open in b.low..b.high && b.close in b.low..b.high
        }.groupBy { it.openMs }.toSortedMap().values
            .mapNotNull { group -> group.distinct().singleOrNull() }
        return if (ordered.lastOrNull()?.let { nowMs - (it.openMs + 60000L) <= 90000L } == true) ordered else emptyList()
    }

    fun validWindow(windowFromMs: Long, sampleMs: Long, nowMs: Long, previousAt: Long,
                    close: Double, high: Double, low: Double): Boolean =
        windowFromMs >= previousAt && windowFromMs % 60000L == 0L &&
            sampleMs - windowFromMs == 60000L && sampleMs <= nowMs &&
            nowMs - windowFromMs <= 900000L && high.isFinite() && low.isFinite() &&
            close.isFinite() && low > 0.0 && close in low..high

    fun remoteWindowAllowed(permission: Boolean, marketOpen: Boolean, now: Long, expiry: Long,
                            created: Long, from: Long, sample: Long, price: Double, target: Double,
                            high: Double, low: Double, direction: String): Boolean =
        permission && marketOpen && expiry >= now && expiry > sample && expiry - sample <= 120000L &&
            created > 0L && sample > created && target.isFinite() && target > 0.0 &&
            validWindow(from, sample, now, created, price, high, low) &&
            when (direction) { "CROSS_ABOVE" -> high >= target; "CROSS_BELOW" -> low <= target; else -> false }

    fun crosses(previous: Double?, target: Double, direction: String, baselinePending: Boolean,
                previousAt: Long, sampleMs: Long, windowFromMs: Long, high: Double, low: Double): Boolean {
        if (baselinePending || previous == null || !previous.isFinite() || previous <= 0.0) return false
        val gap = if (windowFromMs > 0L) windowFromMs - previousAt else sampleMs - previousAt
        if (gap < 0L || if (windowFromMs > 0L) gap >= 60000L else gap > 90000L) return false
        return if (direction == "CROSS_BELOW") previous > target && low <= target else previous < target && high >= target
    }
}
