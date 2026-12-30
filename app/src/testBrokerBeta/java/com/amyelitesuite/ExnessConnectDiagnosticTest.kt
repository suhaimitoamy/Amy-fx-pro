package com.amyelitesuite

import java.io.IOException
import java.net.UnknownHostException
import java.net.SocketTimeoutException
import javax.net.ssl.SSLException
import org.junit.Assert.*
import org.junit.Test

class ExnessConnectDiagnosticTest {
    @Test fun localFormatAndNetworkErrorsHaveSpecificSafeCodes() {
        assertEquals("KEY_FORMAT_OR_PAIR",ExnessConnectDiagnostic.from(ExnessConnectStage.KEY,IllegalArgumentException("dummy")).code)
        assertEquals("DISCOVERY_DNS",ExnessConnectDiagnostic.from(ExnessConnectStage.DISCOVERY,UnknownHostException("dummy")).code)
        assertEquals("DISCOVERY_TLS",ExnessConnectDiagnostic.from(ExnessConnectStage.DISCOVERY,SSLException("dummy")).code)
        assertEquals("SNAPSHOT_TIMEOUT",ExnessConnectDiagnostic.from(ExnessConnectStage.SNAPSHOT,SocketTimeoutException("dummy")).code)
    }
    @Test fun brokerErrorsNeverLoseStageOrAuthStatus() {
        assertEquals("ACCOUNT_401",ExnessConnectDiagnostic.from(ExnessConnectStage.ACCOUNT,ExnessDemoFailure("AUTH_BLOCKED",401)).code)
        assertEquals("ACCOUNT_403",ExnessConnectDiagnostic.from(ExnessConnectStage.ACCOUNT,ExnessDemoFailure("AUTH_BLOCKED",403)).code)
        assertEquals("LIMITS_429",ExnessConnectDiagnostic.from(ExnessConnectStage.LIMITS,ExnessDemoFailure("RATE_LIMITED",429)).code)
        assertEquals("ACCOUNT_NOT_DEMO",ExnessConnectDiagnostic.from(ExnessConnectStage.ACCOUNT,ExnessDemoFailure("DEMO_UNVERIFIED")).code)
        assertEquals("ACCOUNT_ACCOUNT_MISMATCH",ExnessConnectDiagnostic.from(ExnessConnectStage.ACCOUNT,ExnessDemoFailure("ACCOUNT_MISMATCH")).code)
        assertEquals("SNAPSHOT_INVALID_RESPONSE",ExnessConnectDiagnostic.from(ExnessConnectStage.SNAPSHOT,ExnessDemoFailure("INVALID_RESPONSE")).code)
    }
    @Test fun neverIncludeExceptionContentsOrUnrecognizedBrokerCodes() {
        val marker="DUMMY_PRIVATE_KEY_123456"
        for(e in listOf(IOException(marker),ExnessDemoFailure(marker),IllegalArgumentException(marker))) {
            val d=ExnessConnectDiagnostic.from(ExnessConnectStage.SNAPSHOT,e)
            assertFalse(d.code.contains(marker))
            assertFalse(d.message.contains(marker))
        }
    }
}
