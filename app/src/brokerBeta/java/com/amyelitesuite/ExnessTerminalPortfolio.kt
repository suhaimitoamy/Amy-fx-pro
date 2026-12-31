package com.amyelitesuite

import java.math.BigDecimal
import java.math.RoundingMode
import java.time.Instant
import java.util.Collections
import org.json.JSONObject
import org.json.JSONArray

/** Read-only projection of responses authenticated by the caller. Never authorizes an order. */
internal object ExnessTerminalPortfolio {
    const val HISTORY_HEADING = "Eksekusi & biaya"

    data class Session(val identityToken: String, val generation: Long) {
        init { require(identityToken.isNotBlank() && generation >= 0) }
    }
    enum class Kind { SNAPSHOT, REFRESH_HISTORY, NEXT_HISTORY }
    data class Request internal constructor(val session: Session, val serial: Long, val kind: Kind, val cursor: String?)
    enum class Error { INVALID_RESPONSE, CURSOR_INVALID, DEAL_CONFLICT, TRANSPORT, STALE_RESPONSE }
    enum class FloatingConsistency { NOT_SUPPLIED, MATCH, CONFLICT }
    data class Exposure(
        val id: String, val instrument: String, val side: String?, val state: String?,
        val volume: BigDecimal?, val openPrice: BigDecimal?, val currentPrice: BigDecimal?,
        val orderType: String?, val stopLoss: BigDecimal?, val takeProfit: BigDecimal?,
        val profit: BigDecimal?, val currency: String?
    )
    data class Snapshot(
        val checkedAt: Instant, val currency: String, val balance: BigDecimal, val equity: BigDecimal,
        val usedMargin: BigDecimal, val freeMargin: BigDecimal, val marginLevel: BigDecimal?,
        val accountProfit: BigDecimal, val brokerFloatingProfit: BigDecimal?,
        val floatingConsistency: FloatingConsistency,
        val positions: List<Exposure>, val orders: List<Exposure>
    )
    enum class DealType(val wire: String) { OPEN("open"), CLOSE("close"), ADMIN_FEE("admin_fee"), SWAP_FEE("swap_fee") }
    data class Deal(
        val id: String, val positionId: String?, val type: DealType, val time: Instant,
        val instrument: String?, val side: String?, val volume: BigDecimal?, val price: BigDecimal?,
        val profit: BigDecimal?, val currency: String?
    )
    data class History internal constructor(
        val rows: List<Deal>, val cursor: String?, val hasMore: Boolean, val loaded: Boolean,
        internal val encounteredCursors: Set<String>
    )
    data class State internal constructor(
        val session: Session?, val snapshot: Snapshot?, val history: History,
        val snapshotError: Error?, val historyError: Error?, internal val serial: Long,
        internal val pendingSnapshot: Request?, internal val pendingHistory: Request?
    )
    data class Started(val state: State, val request: Request)
    data class Completed(val state: State, val error: Error? = null)

    private fun emptyHistory() = History(emptyList(), null, false, false, emptySet())
    fun initial(): State = State(null, null, emptyHistory(), null, null, 0, null, null)

    /** Identity token is supplied by session owner, not taken from a masked broker account label. */
    fun startSession(state: State, session: Session): State =
        if (state.session == session) state else initial().copy(session = session, serial = state.serial)

    fun stopSession(state: State): State = initial().copy(serial = state.serial)

    fun begin(state: State, kind: Kind): Started? {
        val session = state.session ?: return null
        val cursor = when (kind) {
            Kind.NEXT_HISTORY -> {
                if (state.pendingHistory != null || !state.history.loaded || !state.history.hasMore) return null
                state.history.cursor ?: return null
            }
            else -> null
        }
        val seq = Math.addExact(state.serial, 1)
        val req = Request(session, seq, kind, cursor)
        val next = if (kind == Kind.SNAPSHOT) state.copy(serial = seq, pendingSnapshot = req, snapshotError = null)
        else state.copy(serial = seq, pendingHistory = req, historyError = null)
        return Started(next, req)
    }

    private fun matches(state: State, request: Request): Boolean =
        state.session == request.session && (if (request.kind == Kind.SNAPSHOT) state.pendingSnapshot else state.pendingHistory) == request

    fun transportFailure(state: State, request: Request): Completed =
        if (!matches(state, request)) Completed(state, Error.STALE_RESPONSE)
        else failed(state, request, Error.TRANSPORT)

    private fun failed(state: State, request: Request, error: Error): Completed = Completed(
        if (request.kind == Kind.SNAPSHOT) state.copy(pendingSnapshot = null, snapshotError = error)
        else state.copy(pendingHistory = null, historyError = error), error
    )

    fun accept(state: State, request: Request, response: JSONObject): Completed {
        if (!matches(state, request)) return Completed(state, Error.STALE_RESPONSE)
        return try {
            val checkedAt = envelope(response)
            if (request.kind == Kind.SNAPSHOT) Completed(state.copy(
                snapshot = snapshot(response, checkedAt), pendingSnapshot = null, snapshotError = null
            )) else Completed(state.copy(
                history = history(response, if (request.kind == Kind.REFRESH_HISTORY) emptyHistory() else state.history),
                pendingHistory = null, historyError = null
            ))
        } catch (e: Rejected) {
            failed(state, request, e.error)
        } catch (_: Exception) {
            failed(state, request, Error.INVALID_RESPONSE)
        }
    }

    private class Rejected(val error: Error) : IllegalArgumentException()
    private fun reject(error: Error = Error.INVALID_RESPONSE): Nothing = throw Rejected(error)
    private val decimalPattern = Regex("-?[0-9]+(?:\\.[0-9]+)?")
    private val idPattern = Regex("[1-9][0-9]{0,19}")
    private val currencyPattern = Regex("[A-Z]{3}")
    private fun obj(array: JSONArray, i: Int): JSONObject = array.opt(i) as? JSONObject ?: reject()
    private fun array(o: JSONObject, key: String, max: Int): JSONArray =
        (o.opt(key) as? JSONArray ?: reject()).also { if (it.length() > max) reject() }
    private fun missing(o: JSONObject, key: String): Boolean = !o.has(key) || o.isNull(key)
    private fun text(o: JSONObject, key: String, required: Boolean = false): String? {
        if (missing(o, key)) { if (required) reject(); return null }
        return (o.opt(key) as? String ?: reject()).also {
            if (it.isBlank() || it.length > 128 || it.any { ch -> ch.isISOControl() }) reject()
        }
    }
    private fun id(o: JSONObject, key: String, required: Boolean = true): String? =
        text(o, key, required)?.also { if (!idPattern.matches(it)) reject() }
    private fun currency(o: JSONObject, key: String, required: Boolean = false): String? =
        text(o, key, required)?.also { if (!currencyPattern.matches(it)) reject() }
    private fun decimal(o: JSONObject, key: String, required: Boolean = false, nonnegative: Boolean = false): BigDecimal? {
        if (missing(o, key)) { if (required) reject(); return null }
        val wire = o.opt(key) as? String ?: reject()
        if (wire.length > 128 || !decimalPattern.matches(wire)) reject()
        return BigDecimal(wire).also { if (nonnegative && it.signum() < 0) reject() }
    }
    private fun time(o: JSONObject, key: String) = Instant.parse(text(o, key, true)!!)
    private fun envelope(o: JSONObject): Instant {
        if (o.opt("ok") != true || o.opt("isDemo") != true) reject()
        return time(o, "checkedAt")
    }
    private fun <T> frozen(list: Collection<T>): List<T> = Collections.unmodifiableList(ArrayList(list))
    private fun <T> frozenSet(set: Collection<T>): Set<T> = Collections.unmodifiableSet(LinkedHashSet(set))

    private fun exposure(o: JSONObject): Exposure = Exposure(
        id(o, "id")!!, text(o, "instrument", true)!!, text(o, "direction"), text(o, "state"),
        decimal(o, "volume", nonnegative = true), decimal(o, "price", nonnegative = true),
        decimal(o, "currentPrice", nonnegative = true), text(o, "orderType"),
        decimal(o, "sl", nonnegative = true), decimal(o, "tp", nonnegative = true),
        decimal(o, "profit"), currency(o, "currency")
    )

    private fun snapshot(o: JSONObject, checked: Instant): Snapshot {
        val ccy = currency(o, "currency", true)!!
        val balance = decimal(o, "balance", true)!!
        val equity = decimal(o, "equity", true)!!
        val margin = decimal(o, "usedMargin", true, nonnegative = true)!!
        val profit = equity.subtract(balance)
        val broker = decimal(o, "floatingProfit")
        val consistency = when {
            broker == null -> FloatingConsistency.NOT_SUPPLIED
            broker.compareTo(profit) == 0 -> FloatingConsistency.MATCH
            else -> FloatingConsistency.CONFLICT
        }
        val positions = array(o, "positions", 100)
        val orders = array(o, "orders", 100)
        val posRows = (0 until positions.length()).map { exposure(obj(positions, it)) }
        val orderRows = (0 until orders.length()).map { exposure(obj(orders, it)) }
        if (posRows.map { it.id }.toSet().size != posRows.size || orderRows.map { it.id }.toSet().size != orderRows.size) reject()
        // Account projections are derived from the same validated snapshot, never position sums.
        return Snapshot(checked, ccy, balance, equity, margin, equity.subtract(margin),
            if (margin.signum() == 0) null else equity.multiply(BigDecimal(100)).divide(margin, 2, RoundingMode.HALF_UP),
            profit, broker, consistency, frozen(posRows), frozen(orderRows))
    }

    private fun deal(o: JSONObject): Deal {
        val type = DealType.entries.firstOrNull { it.wire == text(o, "type", true) } ?: reject()
        return Deal(id(o, "id")!!, id(o, "positionId", false), type, time(o, "time"),
            text(o, "instrument"), text(o, "direction"), decimal(o, "volume", nonnegative = true),
            decimal(o, "price", nonnegative = true), decimal(o, "profit"), currency(o, "currency"))
    }

    private fun history(o: JSONObject, previous: History): History {
        val more = o.opt("hasMore") as? Boolean ?: reject()
        val cursor = if (missing(o, "cursor")) null else o.opt("cursor") as? String ?: reject(Error.CURSOR_INVALID)
        if (more) {
            if (cursor == null || cursor.isBlank() || cursor.length > 512 || cursor.any { it.isISOControl() } ||
                cursor in previous.encounteredCursors || cursor == previous.cursor) reject(Error.CURSOR_INVALID)
        } else if (cursor != null) reject(Error.CURSOR_INVALID)
        val incoming = array(o, "rows", 40)
        val merged = LinkedHashMap<String, Deal>()
        previous.rows.forEach { merged[it.id] = it }
        for (i in 0 until incoming.length()) {
            val row = deal(obj(incoming, i))
            val old = merged[row.id]
            if (old != null && old != row) reject(Error.DEAL_CONFLICT)
            if (old == null) merged[row.id] = row
        }
        val visited = previous.encounteredCursors.toMutableSet()
        if (cursor != null) visited.add(cursor)
        return History(frozen(merged.values), cursor, more, true, frozenSet(visited))
    }
}
