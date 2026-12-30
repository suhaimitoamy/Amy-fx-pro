package com.amyelitesuite

import org.junit.Assert.*
import org.junit.Test

class ExnessDemoSignerTest {
    private val seed="9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60"
    private val publicKey="d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a"
    @Test fun officialDummyVector(){
        assertTrue(ExnessDemoSigner.selfTest())
        val signer=ExnessDemoSigner.importPrivate("exnsk-synthetic-example",seed+publicKey)
        val h=signer.headers("/v1/trading/access-point?account_id=123456",1773656070123)
        assertEquals("eyJhcGlfa2V5IjoiZXhuc2stc3ludGhldGljLWV4YW1wbGUiLCJpZGVtcG90ZW5jeV9rZXkiOiIiLCJ0aW1lc3RhbXAiOjE3NzM2NTYwNzAxMjMsInNpZ25fdmVyc2lvbiI6MSwibWV0aG9kIjoiR0VUIiwicGF0aCI6Ii92MS90cmFkaW5nL2FjY2Vzcy1wb2ludD9hY2NvdW50X2lkPTEyMzQ1NiIsImJvZHlfaGFzaCI6IjQ3REVRcGo4SEJTYS1fVEltVy01SkNldVFlUmttNU5NcEpXWkczaFN1RlUifQ",h["EXN-DATA"])
        assertEquals("l-H_Acia8YoTjKFMg-3fon3NOEX8TalNVA7c01DQ9dHb7pVBJC4y06qC-DbpETzh1KToiOprqEV6uzN3t69ICQ",h["EXN-SIGN"])
        assertEquals("",h["EXN-IDEMPOTENCY-KEY"]);assertEquals(6,h.size)
        signer.close()
        assertThrows(IllegalStateException::class.java){signer.headers("/v1/trading/access-point",0)}
    }
    @Test fun mismatchedPublicHalfRejected(){
        assertThrows(IllegalArgumentException::class.java){ExnessDemoSigner.importPrivate("exnsk-synthetic-example",seed+"00"+publicKey.substring(2))}
    }
    @Test fun allowedHostAndAccount(){
        assertTrue(ExnessDemoClient.validAccount("123456"))
        assertFalse(ExnessDemoClient.validAccount("18446744073709551616"))
        assertEquals("api.exness-api.com",ExnessDemoClient.validatedHost("https://api.exness-api.com").host)
        for(value in listOf("https://exness.com.evil.test","http://api.exness.com","https://api.exness.com:444","https://api.exness.com/path","https://api.exness.com@evil.test")){
            assertThrows(ExnessDemoFailure::class.java){ExnessDemoClient.validatedHost(value)}
        }
    }
    @Test fun sessionEndsPermanently(){
        val s=ExnessDemoSession();assertTrue(s.isActive());s.close();assertFalse(s.isActive())
        assertThrows(IllegalStateException::class.java){s.requireActive()}
    }
    @Test fun actualDemoAndExactIdentityRequired(){
        assertEquals("demo-stream",ExnessDemoClient.verifiedStream("123456","123456",true,"demo-stream"))
        for(bad in listOf(null,"","null",1,mapOf("stream" to "other"),listOf("demo-stream"))){
            assertThrows(ExnessDemoFailure::class.java){ExnessDemoClient.verifiedStream("123456","123456",true,bad)}
        }
        assertThrows(ExnessDemoFailure::class.java){ExnessDemoClient.verifiedStream("123456","123456",false,"demo-stream")}
        assertThrows(ExnessDemoFailure::class.java){ExnessDemoClient.verifiedStream("123456","999999",true,"demo-stream")}
        assertFalse(ExnessDemoClient.exactAccount("123456",null))
    }
    @Test fun authResponsesAreTerminal(){
        assertTrue(ExnessDemoClient.terminalAuth(401));assertTrue(ExnessDemoClient.terminalAuth(403))
        for(code in listOf(200,429,500))assertFalse(ExnessDemoClient.terminalAuth(code))
    }
}
