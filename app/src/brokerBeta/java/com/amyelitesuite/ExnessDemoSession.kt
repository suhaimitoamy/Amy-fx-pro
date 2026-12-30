package com.amyelitesuite

import java.util.UUID
import java.util.concurrent.atomic.AtomicBoolean

internal class ExnessDemoSession {
    val profileId = UUID.randomUUID().toString()
    private val active = AtomicBoolean(true)
    fun requireActive() { check(active.get()) { "SESSION_ENDED" } }
    fun isActive() = active.get()
    fun close() { active.set(false) }
}
