package com.amyelitesuite

import org.junit.Assert.*
import org.junit.Test

class PriceAlarmWordingTest {
    @Test fun currentAndLegacyLiquidityNotesOnlyAssertTouchedTarget() {
        val cases = mapOf(
            "⚡ SSL Sweep (Likuiditas Bawah)" to "⚡ SSL",
            "⚡ BSL Sweep (Likuiditas Atas)" to "⚡ BSL",
            "Asia High Sweep" to "Asia High",
            "Asia Low Sweep" to "Asia Low",
            "⚡ BSL (Likuiditas Atas)" to "⚡ BSL",
            "⚡ SSL (Likuiditas Bawah)" to "⚡ SSL",
            "Asia High (Level Liquidity)" to "Asia High",
            "Asia Low (Level Liquidity)" to "Asia Low",
            "sweep" to "Level liquidity"
        )
        for ((note, label) in cases) {
            val notice = PriceAlarmWording.liquidityNotice(note, "4459.35", "4458.70")
            assertNotNull(notice)
            assertEquals("$label tersentuh: XAU/USD $4459.35", notice!!.first)
            assertEquals(
                "Level liquidity 4458.70 tersentuh. Konfirmasi sweep perlu penembusan dan candle close kembali ke sisi asal level.",
                notice.second
            )
            assertFalse(notice.first.contains("Sweep", ignoreCase = true))
            assertFalse(notice.second.contains("telah tersapu", ignoreCase = true))
        }
    }

    @Test fun unrelatedAlertsRetainTheirExistingNotificationPath() {
        for (note in listOf("", "Alarm Target Harga", "Retest OB M15", "Area POI", "Demand Zone")) {
            assertNull(PriceAlarmWording.liquidityNotice(note, "4459.35", "4458.70"))
        }
    }
}
