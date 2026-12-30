package com.amyelitesuite

import org.junit.Assert.*
import org.junit.Test

class ExnessDemoDraftWindowTest {
    @Test fun ordinarySwitchesRenewTheDraftWindow() {
        val gate = ExnessDemoDraftWindow()
        repeat(3) { n ->
            val now = n * 200_000L
            assertTrue(gate.background(now, true))
            assertEquals(120_000L, gate.remaining(now))
            assertFalse(gate.resume(now + 119_999L))
            assertNull(gate.remaining(now + 120_000L))
        }
    }

    @Test fun elapsedDeadlineExpiresEvenIfTimerWasDelayed() {
        val gate = ExnessDemoDraftWindow()
        gate.background(100L, true)
        assertEquals(0L, gate.remaining(120_100L))
        assertTrue(gate.resume(300_000L))
        assertNull(gate.remaining(300_000L))
    }

    @Test fun activeSessionExitAndRecreationDoNotRetainDraft() {
        val gate = ExnessDemoDraftWindow()
        gate.background(0L, true)
        assertFalse(gate.background(1L, false))
        assertNull(gate.remaining(2L))
        gate.background(3L, true)
        gate.clear()
        assertFalse(gate.resume(4L))
        assertFalse(ExnessDemoDraftWindow().resume(5L))
    }
}
