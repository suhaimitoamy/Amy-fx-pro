package com.amyelitesuite

import java.security.KeyFactory
import java.security.MessageDigest
import java.security.PrivateKey
import java.security.Signature
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import java.util.Base64

internal class ExnessDemoSigner(apiId: String, private var privateKey: PrivateKey?) {
    init { require(apiId.matches(Regex("exnsk-[A-Za-z0-9_-]{8,120}"))) }
    private var apiId: String? = apiId
    @Synchronized fun headers(path: String, timestamp: Long): Map<String, String> {
        require(path.startsWith("/") && !path.contains('#') && path.all { it.code in 33..126 })
        val key = privateKey ?: throw IllegalStateException("SESSION_ENDED")
        val id = apiId ?: throw IllegalStateException("SESSION_ENDED")
        val payload = "{\"api_key\":${quote(id)},\"idempotency_key\":\"\",\"timestamp\":$timestamp," +
            "\"sign_version\":1,\"method\":\"GET\",\"path\":${quote(path)},\"body_hash\":${quote(base64Url(MessageDigest.getInstance("SHA-256").digest(byteArrayOf())))}}"
        val raw = payload.toByteArray(Charsets.UTF_8)
        val signature = Signature.getInstance("Ed25519").run { initSign(key); update(raw); sign() }
        return linkedMapOf("EXN-API-KEY" to id, "EXN-IDEMPOTENCY-KEY" to "", "EXN-TIMESTAMP" to timestamp.toString(),
            "EXN-SIGN-VERSION" to "1", "EXN-DATA" to base64Url(raw), "EXN-SIGN" to base64Url(signature))
    }
    @Synchronized fun close() { privateKey = null; apiId=null }

    companion object {
        private fun quote(value: String): String = buildString {
            append('"')
            for (c in value) {
                require(c.code >= 32)
                if (c == '"' || c == '\\') append('\\')
                append(c)
            }
            append('"')
        }
        private fun hex(value: String): ByteArray {
            require(value.length % 2 == 0 && value.matches(Regex("[0-9a-fA-F]+")))
            return ByteArray(value.length / 2) { value.substring(it * 2, it * 2 + 2).toInt(16).toByte() }
        }
        private val privatePrefix = hex("302e020100300506032b657004220420")
        private val publicPrefix = hex("302a300506032b6570032100")
        private fun base64Url(data: ByteArray) = Base64.getUrlEncoder().withoutPadding().encodeToString(data)
        private fun privateFromSeed(seed: ByteArray): PrivateKey =
            KeyFactory.getInstance("Ed25519").generatePrivate(PKCS8EncodedKeySpec(privatePrefix + seed))
        private fun checkPair(seed: ByteArray, public: ByteArray): PrivateKey {
            val k = privateFromSeed(seed)
            val pub = KeyFactory.getInstance("Ed25519").generatePublic(X509EncodedKeySpec(publicPrefix + public))
            val challenge = "AmyFX Exness demo local key validation".toByteArray()
            val sig = Signature.getInstance("Ed25519").run { initSign(k); update(challenge); sign() }
            require(Signature.getInstance("Ed25519").run { initVerify(pub); update(challenge); verify(sig) })
            return k
        }
        fun importPrivate(apiId: String, supplied: CharSequence): ExnessDemoSigner {
            require(supplied.length in 1..4096)
            val raw = supplied.toString().trim()
            val k = if (raw.matches(Regex("[0-9a-fA-F]{128}"))) {
                val bytes = hex(raw)
                try { checkPair(bytes.copyOfRange(0,32), bytes.copyOfRange(32,64)) } finally { bytes.fill(0) }
            } else {
                val body = if (raw.startsWith("-----BEGIN PRIVATE KEY-----") && raw.endsWith("-----END PRIVATE KEY-----"))
                    raw.removePrefix("-----BEGIN PRIVATE KEY-----").removeSuffix("-----END PRIVATE KEY-----").replace(Regex("\\s+"), "")
                    else raw.replace(Regex("\\s+"), "")
                val data = Base64.getDecoder().decode(body)
                try {
                    require(data.size in 48..256)
                    KeyFactory.getInstance("Ed25519").generatePrivate(PKCS8EncodedKeySpec(data))
                } finally { data.fill(0) }
            }
            // Verify that the provider can actually sign before accepting the session.
            Signature.getInstance("Ed25519").run { initSign(k); update(byteArrayOf(1)); require(sign().size == 64) }
            return ExnessDemoSigner(apiId,k)
        }
        fun selfTest(): Boolean = runCatching {
            val seed = hex("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60")
            val public = hex("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a")
            val k = checkPair(seed, public)
            val expected = hex("e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e06522490155" +
                "5fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b")
            Signature.getInstance("Ed25519").run { initSign(k); update(byteArrayOf()); sign().contentEquals(expected) }
        }.getOrDefault(false)
    }
}
