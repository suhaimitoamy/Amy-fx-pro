package com.amyelitesuite

internal object PriceAlarmWording {
    fun liquidityNotice(note: String, priceStr: String, targetStr: String): Pair<String, String>? {
        val label = when {
            note.contains("SSL", ignoreCase = true) -> "⚡ SSL"
            note.contains("BSL", ignoreCase = true) -> "⚡ BSL"
            note.contains("Asia High", ignoreCase = true) -> "Asia High"
            note.contains("Asia Low", ignoreCase = true) -> "Asia Low"
            note.contains("Sweep", ignoreCase = true) -> "Level liquidity"
            else -> return null
        }
        return Pair(
            "$label tersentuh: XAU/USD $$priceStr",
            "Level liquidity $targetStr tersentuh. Konfirmasi sweep perlu penembusan dan candle close kembali ke sisi asal level."
        )
    }
}
