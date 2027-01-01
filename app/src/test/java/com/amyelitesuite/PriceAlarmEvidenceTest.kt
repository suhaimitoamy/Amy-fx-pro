package com.amyelitesuite

import org.junit.Assert.*
import org.junit.Test

class PriceAlarmEvidenceTest {
    private val open = 1798448400000L // 2026-12-28T09:00:00Z
    private val end = open + 60000L
    private val row = PriceAlarmEvidence.Bar(open, 3711.25, 3751.0, 3710.0, 3712.0)

    @Test fun closedM1UsesOpenGapAndRetainsTickGap() {
        for (before in listOf(5000L,35000L,59999L)) {
            assertTrue(PriceAlarmEvidence.crosses(3711.25,3750.0,"CROSS_ABOVE",false,open-before,end,open,3751.0,3710.0))
        }
        assertFalse(PriceAlarmEvidence.crosses(3711.25,3750.0,"CROSS_ABOVE",false,open-60000L,end,open,3751.0,3710.0))
        assertFalse(PriceAlarmEvidence.crosses(3711.25,3750.0,"CROSS_ABOVE",false,open-35000L,end,0L,3751.0,3751.0))
        assertTrue(PriceAlarmEvidence.crosses(3711.25,3700.0,"CROSS_BELOW",false,open-35000L,end,open,3715.0,3700.0))
        assertFalse(PriceAlarmEvidence.crosses(null,3750.0,"CROSS_ABOVE",false,open-35000L,end,open,3751.0,3710.0))
        assertFalse(PriceAlarmEvidence.crosses(3711.25,3750.0,"CROSS_ABOVE",true,open-35000L,end,open,3751.0,3710.0))
    }
    @Test fun twoTargetsNeverTriggerUnreachedLevel() {
        val highToHits = listOf(3643.99 to 0,3644.0 to 1,3651.99 to 1,3652.0 to 2)
        for ((high,hits) in highToHits) assertEquals(hits,listOf(3644.0,3652.0).count {
            PriceAlarmEvidence.crosses(3640.0,it,"CROSS_ABOVE",false,open-35000L,end,open,high,3638.0)
        })
    }
    @Test fun rejectsPartialStaleConflictAndInvalidWindow() {
        assertEquals(listOf(row),PriceAlarmEvidence.closedBars(listOf(row,row),null,end))
        assertTrue(PriceAlarmEvidence.closedBars(listOf(row),open,end).isEmpty())
        assertTrue(PriceAlarmEvidence.closedBars(listOf(row,row.copy(open=3712.0)),null,end).isEmpty())
        assertTrue(PriceAlarmEvidence.closedBars(listOf(row),null,end-1).isEmpty())
        assertTrue(PriceAlarmEvidence.closedBars(listOf(row),null,end+90001).isEmpty())
        assertTrue(PriceAlarmEvidence.closedBars(listOf(row.copy(high=3700.0)),null,end).isEmpty())
        assertTrue(PriceAlarmEvidence.validWindow(open,end,end,open-35000,3712.0,3751.0,3710.0))
        assertFalse(PriceAlarmEvidence.validWindow(open,end,end,open+1,3712.0,3751.0,3710.0))
        assertFalse(PriceAlarmEvidence.validWindow(open,end,end-1,open-1,3712.0,3751.0,3710.0))
    }

    @Test fun remotePriceAlarmRejectsMissingPermissionExpiredPartialAndWrongSide() {
        fun allowed(permission: Boolean = true, marketOpen: Boolean = true, expiry: Long = end + 120000L,
                    created: Long = open - 10L, now: Long = end + 5L, high: Double = 3751.0,
                    direction: String = "CROSS_ABOVE") = PriceAlarmEvidence.remoteWindowAllowed(
            permission, marketOpen, now, expiry, created, open, end, 3712.0, 3750.0, high, 3710.0, direction)
        assertTrue(allowed())
        assertFalse(allowed(permission = false))
        assertFalse(allowed(marketOpen = false))
        assertFalse(allowed(expiry = end))
        assertFalse(allowed(created = open + 1))
        assertFalse(allowed(now = end - 1))
        assertFalse(allowed(high = 3749.9))
        assertFalse(allowed(direction = "OTHER"))
    }
}
