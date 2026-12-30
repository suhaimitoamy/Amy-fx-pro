package com.amyelitesuite

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.Signature
import java.security.spec.ECGenParameterSpec

class ExnessPilotDeviceClientTest {
    @Test fun convertsDerToP1363WithoutChangingSignature(){
        val pair=KeyPairGenerator.getInstance("EC").apply{initialize(ECGenParameterSpec("secp256r1"))}.generateKeyPair()
        val payload="""{"v":1,"deviceId":"fixture","accountBinding":"fixture","method":"POST","path":"/demo/overview","nonce":"fixture","expires":1893456000000,"bodyHash":"47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"}""".toByteArray()
        val der=Signature.getInstance("SHA256withECDSA").apply{initSign(pair.private);update(payload)}.sign()
        val raw=ExnessPilotDeviceClient.derToRaw(der)
        org.junit.Assert.assertEquals(64,raw.size)
        org.junit.Assert.assertTrue(Signature.getInstance("SHA256withECDSAinP1363Format").apply{initVerify(pair.public);update(payload)}.verify(raw))
    }
    @Test fun rejectsMalformedDer(){
        assertThrows(IllegalArgumentException::class.java){ExnessPilotDeviceClient.derToRaw(byteArrayOf(1,2,3))}
    }
}
