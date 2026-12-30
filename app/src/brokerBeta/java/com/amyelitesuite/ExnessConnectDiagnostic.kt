package com.amyelitesuite

import java.io.InterruptedIOException
import java.net.UnknownHostException
import java.net.SocketTimeoutException
import java.security.GeneralSecurityException
import javax.net.ssl.SSLException
import org.json.JSONException

internal enum class ExnessConnectStage(val label: String) {
    KEY("Memeriksa format dan tanda tangan kunci…"),
    DISCOVERY("Mencari gateway akun demo…"),
    ACCOUNT("Memastikan akun adalah akun demo…"),
    LIMITS("Memeriksa batas akses broker…"),
    INSTRUMENT("Memeriksa ketersediaan XAUUSD…"),
    SNAPSHOT("Mengambil saldo dan posisi demo…")
}

internal data class ExnessConnectDiagnostic(val code: String, val message: String) {
    companion object {
        fun from(stage: ExnessConnectStage, error: Exception): ExnessConnectDiagnostic {
            val (suffix, message) = when {
                error is UnknownHostException -> "DNS" to "Alamat gateway tidak ditemukan."
                error is SSLException -> "TLS" to "Koneksi aman TLS gagal."
                error is SocketTimeoutException || error is InterruptedIOException -> "TIMEOUT" to "Koneksi terlalu lama."
                error is ExnessDemoFailure -> when (error.code) {
                    "AUTH_BLOCKED" -> (if (error.httpStatus == 401) "401" else if (error.httpStatus == 403) "403" else "AUTH") to "Otorisasi ditolak oleh Exness. Periksa kunci dan waktu perangkat."
                    "RATE_LIMITED" -> "429" to "Batas permintaan tercapai. Tunggu satu menit."
                    "DEMO_UNVERIFIED" -> "NOT_DEMO" to "Akun demo tidak dapat diverifikasi."
                    "ACCOUNT_MISMATCH" -> "ACCOUNT_MISMATCH" to "Identitas akun tidak cocok."
                    "HOST_INVALID" -> "HOST_INVALID" to "Gateway tidak valid."
                    "INSTRUMENT_MISMATCH" -> "INSTRUMENT_MISMATCH" to "Instrumen XAUUSD tidak terverifikasi."
                    "LIMITS_INVALID" -> "LIMITS_INVALID" to "Konfigurasi kuota broker tidak valid."
                    "INVALID_RESPONSE", "INVALID_CANDLE" -> "INVALID_RESPONSE" to "Data broker tidak dapat diverifikasi."
                    "ENDPOINT_DENIED" -> "ENDPOINT_DENIED" to "Permintaan diblokir demi keamanan."
                    else -> "HTTP_OR_RESPONSE" to "Server Exness menolak permintaan atau data belum tersedia."
                }
                stage == ExnessConnectStage.KEY && (error is IllegalArgumentException || error is GeneralSecurityException) -> "FORMAT_OR_PAIR" to "Format atau pasangan kunci belum sesuai."
                error is JSONException || error is IllegalArgumentException -> "INVALID_RESPONSE" to "Data broker tidak dapat diverifikasi."
                else -> "FAILED" to "Koneksi belum berhasil."
            }
            return ExnessConnectDiagnostic("${stage.name}_$suffix",message)
        }
    }
}
