package com.amyelitesuite

import java.math.BigDecimal
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Test
import org.junit.Assert.*
import com.amyelitesuite.ExnessTerminalPortfolio as P

class PortfolioFixture {
    private val session = P.Session("opaque-session-a", 1)
    private fun state() = P.startSession(P.initial(), session)
    private fun envelope() = JSONObject().put("ok", true).put("isDemo", true).put("checkedAt", "2026-12-31T00:00:00.000Z")
    private fun snapshot(equity: String = "100.30") = envelope().put("currency", "USD").put("balance", "100.10")
        .put("equity", equity).put("usedMargin", "0.00").put("positions", JSONArray()).put("orders", JSONArray())
    private fun run(state: P.State, kind: P.Kind, body: JSONObject): P.Completed {
        val pending = P.begin(state, kind)!!
        return P.accept(pending.state, pending.request, body)
    }
    private fun history(more: Boolean, cursor: String?, vararg rows: JSONObject) = envelope()
        .put("hasMore", more).put("cursor", cursor ?: JSONObject.NULL).put("rows", JSONArray(rows.toList()))
    private fun deal(id: String, type: String = "close", profit: String? = null) = JSONObject()
        .put("id", id).put("positionId", "101").put("type", type).put("time", "2026-12-30T23:00:00.000Z")
        .put("instrument", "XAUUSD").put("direction", "sell").put("volume", "0.01")
        .put("profit", profit ?: JSONObject.NULL).put("currency", if (profit == null) JSONObject.NULL else "USD")
    private fun exposure(id: String, side: String) = JSONObject().put("id", id).put("instrument", "XAUUSD")
        .put("direction", side).put("volume", "0.01").put("price", "3500.123").put("sl", "0").put("tp", "3510.456")

    @Test fun exactAccountPL() {
        for ((equity, pl) in listOf("100.30" to "0.20", "99.90" to "-0.20", "100.10" to "0.00")) {
            val result = run(state(), P.Kind.SNAPSHOT, snapshot(equity))
            assertNull(result.error)
            assertEquals(BigDecimal(pl), result.state.snapshot!!.accountProfit)
            assertNull(result.state.snapshot!!.marginLevel)
            assertEquals(BigDecimal(equity), result.state.snapshot!!.freeMargin)
            assertNull(result.state.snapshot!!.brokerFloatingProfit)
        }
    }
    @Test fun floatingConflictAndMargin() {
        val body = snapshot().put("floatingProfit", "0.21").put("usedMargin", "10.00").put("freeMargin", "999")
            .put("marginLevel", "999")
        val result = run(state(), P.Kind.SNAPSHOT, body).state.snapshot!!
        assertEquals(P.FloatingConsistency.CONFLICT, result.floatingConsistency)
        assertEquals(BigDecimal("0.20"), result.accountProfit)
        assertEquals(BigDecimal("90.30"), result.freeMargin)
        assertEquals(BigDecimal("1003.00"), result.marginLevel)
        assertEquals(P.FloatingConsistency.MATCH, run(state(), P.Kind.SNAPSHOT, snapshot().put("floatingProfit", "0.200")).state.snapshot!!.floatingConsistency)
    }
    @Test fun requiredInvalidNotFlat() {
        val good = run(state(), P.Kind.SNAPSHOT, snapshot()).state
        for (body in listOf(snapshot().put("balance", "NaN"), snapshot().put("usedMargin", "-1"),
            snapshot().apply { remove("equity") }, snapshot().put("positions", "[]"), snapshot().put("currency", "USDX"),
            snapshot().put("ok", "true"), snapshot().put("isDemo", "true"), snapshot().put("isDemo", false),
            snapshot().put("checkedAt", "bad"))) {
            val result = run(good, P.Kind.SNAPSHOT, body)
            assertEquals(P.Error.INVALID_RESPONSE, result.error)
            assertEquals(good.snapshot, result.state.snapshot)
        }
        assertNull(run(state(), P.Kind.SNAPSHOT, snapshot().put("balance", JSONObject.NULL)).state.snapshot)
    }
    @Test fun explicitZeroAndSeparateExposure() {
        val body = snapshot().put("positions", JSONArray(listOf(exposure("1","buy").put("profit", "0").put("currency", "USD"), exposure("2","sell"))))
            .put("orders", JSONArray(listOf(exposure("1","buy").put("orderType", "limit").put("closeEligible", true))))
        val s = run(state(), P.Kind.SNAPSHOT, body).state.snapshot!!
        assertEquals(2, s.positions.size)
        assertEquals(1, s.orders.size)
        assertEquals(BigDecimal.ZERO, s.positions.first().profit)
        assertNull(s.positions[1].profit)
        assertNull(s.positions[1].currentPrice)
        assertEquals(BigDecimal.ZERO, s.positions[1].stopLoss)
        assertEquals(BigDecimal("3510.456"), s.positions[1].takeProfit)
        assertEquals("limit", s.orders.single().orderType)
        assertEquals("sell", s.positions[1].side)
        assertEquals("XAUUSD", s.positions[1].instrument)
        assertEquals(BigDecimal("3500.123"), s.positions[0].openPrice)
    }
    @Test fun partialClosesFeeAndSameTimeOrder() {
        val initial = run(state(), P.Kind.REFRESH_HISTORY, history(true, "p1", deal("2","open"), deal("3","close","1.10"))).state
        val next = run(initial, P.Kind.NEXT_HISTORY, history(false, null, deal("3","close","1.10"),
            deal("4","close","2.20"), deal("5","admin_fee","-0.10"), deal("6","swap_fee"))).state
        assertEquals(listOf("2","3","4","5","6"), next.history.rows.map { it.id })
        assertEquals(listOf(P.DealType.OPEN, P.DealType.CLOSE, P.DealType.CLOSE, P.DealType.ADMIN_FEE, P.DealType.SWAP_FEE), next.history.rows.map { it.type })
        assertEquals(listOf("101"), next.history.rows.map { it.positionId }.distinct())
        assertEquals(BigDecimal("-0.10"), next.history.rows[3].profit)
        assertNull(next.history.rows[4].profit)
        assertNull(next.history.rows[4].currency)
        assertFalse(next.history.hasMore)
        assertNull(P.begin(next, P.Kind.NEXT_HISTORY))
        assertEquals("Eksekusi & biaya", P.HISTORY_HEADING)
    }
    @Test fun conflictingIdRejectsWholePage() {
        val old = run(state(), P.Kind.REFRESH_HISTORY, history(true, "next", deal("3","close","1.10"))).state
        val result = run(old, P.Kind.NEXT_HISTORY, history(true,"after", deal("9"), deal("3","close","2.00")))
        assertEquals(P.Error.DEAL_CONFLICT, result.error)
        assertEquals(old.history, result.state.history)
        val conflictWithin = run(state(), P.Kind.REFRESH_HISTORY, history(false,null,deal("8"),deal("8","open")))
        assertEquals(P.Error.DEAL_CONFLICT, conflictWithin.error)
        assertFalse(conflictWithin.state.history.loaded)
    }
    @Test fun emptyPageNewCursorAndLoopFailure() {
        val one = run(state(), P.Kind.REFRESH_HISTORY, history(true,"first")).state
        assertTrue(one.history.loaded)
        assertTrue(one.history.rows.isEmpty())
        val two = run(one, P.Kind.NEXT_HISTORY, history(true,"second")).state
        assertEquals("second", two.history.cursor)
        for (body in listOf(history(true, "first", deal("9")), history(true, "second"), history(true, null), history(true,"   "), history(true,"bad\n"), history(false,"unexpected"))) {
            val result = run(two, P.Kind.NEXT_HISTORY, body)
            assertEquals(P.Error.CURSOR_INVALID, result.error)
            assertEquals(two.history, result.state.history)
        }
    }
    @Test fun transportAndRefreshAtomicity() {
        val old = run(state(), P.Kind.REFRESH_HISTORY, history(true,"page1",deal("3"))).state
        val next = P.begin(old, P.Kind.NEXT_HISTORY)!!
        val refresh = P.begin(next.state, P.Kind.REFRESH_HISTORY)!!
        val late = P.accept(refresh.state,next.request,history(false,null,deal("9")))
        assertEquals(P.Error.STALE_RESPONSE, late.error)
        assertEquals(refresh.state, late.state)
        val failure = P.transportFailure(refresh.state,refresh.request)
        assertEquals(P.Error.TRANSPORT, failure.error)
        assertEquals(old.history, failure.state.history)
        val replaced = run(failure.state,P.Kind.REFRESH_HISTORY,history(true,"page1",deal("7")))
        assertEquals(listOf("7"),replaced.state.history.rows.map { it.id })
    }
    @Test fun staleSnapshotAndIdentitySwitch() {
        val loaded = run(run(state(), P.Kind.SNAPSHOT, snapshot()).state, P.Kind.REFRESH_HISTORY, history(false,null,deal("4"))).state
        val a = P.begin(loaded,P.Kind.SNAPSHOT)!!
        val b = P.begin(a.state,P.Kind.SNAPSHOT)!!
        assertEquals(P.Error.STALE_RESPONSE, P.accept(b.state,a.request,snapshot("999")).error)
        val changed = P.startSession(b.state,P.Session("opaque-session-b",1))
        assertNull(changed.snapshot)
        assertFalse(changed.history.loaded)
        assertEquals(P.Error.STALE_RESPONSE,P.accept(changed,b.request,snapshot()).error)
        val sameTokenNewGeneration = P.startSession(b.state,P.Session(session.identityToken,2))
        assertNull(sameTokenNewGeneration.snapshot)
        assertEquals(P.Error.STALE_RESPONSE,P.accept(sameTokenNewGeneration,b.request,snapshot()).error)
        val stopped = P.stopSession(b.state)
        assertNull(stopped.session)
        assertNull(stopped.snapshot)
        assertTrue(stopped.history.rows.isEmpty())
        assertNull(P.begin(stopped,P.Kind.SNAPSHOT))
        assertEquals(P.Error.STALE_RESPONSE,P.transportFailure(stopped,b.request).error)
    }
    @Test fun nonDemoHistoryAndMalformedOptionalRejected() {
        val x = run(state(),P.Kind.REFRESH_HISTORY,history(false,null).put("isDemo",1))
        assertEquals(P.Error.INVALID_RESPONSE,x.error)
        assertFalse(x.state.history.loaded)
        val y = run(state(),P.Kind.REFRESH_HISTORY,history(false,null,deal("2").put("profit","junk")))
        assertEquals(P.Error.INVALID_RESPONSE,y.error)
    }
    @Test fun inputAndResultImmutable() {
        val p = exposure("1","buy")
        val body = snapshot().put("positions",JSONArray(listOf(p)))
        val s = run(state(),P.Kind.SNAPSHOT,body).state.snapshot!!
        p.put("direction","sell")
        assertEquals("buy",s.positions[0].side)
        try {
            (s.positions as MutableList).clear()
            fail("mutable position rows")
        } catch (_: UnsupportedOperationException) {}
        val h = run(state(),P.Kind.REFRESH_HISTORY,history(false,null,deal("2"))).state.history
        try {
            (h.rows as MutableList).clear()
            fail("mutable history rows")
        } catch (_: UnsupportedOperationException) {}
    }
}
