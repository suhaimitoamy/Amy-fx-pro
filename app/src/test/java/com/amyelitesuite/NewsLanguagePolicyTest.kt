package com.amyelitesuite

import java.io.File
import org.junit.Assert.*
import org.junit.Test

class NewsLanguagePolicyTest {
    @Test fun sharedFinanceFixtures(){
        val file=listOf(File("../tests/fixtures/news-finance-policy.tsv"),File("tests/fixtures/news-finance-policy.tsv")).first{it.isFile}
        file.readLines().filter{it.isNotBlank()}.forEach { raw ->
            val (original,rendered,expected)=raw.split('\t')
            if(expected=="not-en"){
                assertFalse(raw,NewsLanguagePolicy.isEnglish(original))
                assertFalse(raw,NewsLanguagePolicy.isEnglish(original,"en"))
                return@forEach
            }
            val actual=NewsLanguagePolicy.validate(original,rendered)
            when(expected){
                "invalid"->assertNull(raw,actual)
                "polish"->{assertNotNull(raw,actual);assertNotEquals(rendered,actual)}
                else->{assertEquals(raw,rendered,actual);assertTrue(raw,NewsLanguagePolicy.isEnglish(original))}
            }
        }
    }
    @Test fun notificationBodyHonestAboutNativeFallback(){
        val source="Russian strike temporarily halts gas flows via Ukraine - Operator"
        val id="Serangan Rusia menghentikan sementara aliran gas melalui Ukraina - Operator"
        assertEquals("$source\n(Terjemahan belum tersedia)",NewsLanguagePolicy.notificationBody(source,source,false,true))
        assertEquals(source,NewsLanguagePolicy.notificationBody(source,source,true,true))
        assertEquals(source,NewsLanguagePolicy.notificationBody(source,source,false,false))
        assertEquals("$id\n(Terjemahan otomatis)",NewsLanguagePolicy.notificationBody(source,id,false,true))
        assertEquals("Harga emas naik",NewsLanguagePolicy.notificationBody("Harga emas naik","Harga emas naik",false,true))
        assertTrue(NewsLanguagePolicy.notificationBody(source.repeat(40),source.repeat(40),false,true).length<=900)
    }
    @Test fun languageAndTruncation(){
        assertFalse(NewsLanguagePolicy.isEnglish("Harga emas naik dan dolar turun"))
        assertFalse(NewsLanguagePolicy.isEnglish("Gold rises dan harga emas naik"))
        assertFalse(NewsLanguagePolicy.isEnglish("Yield Treasury naik tipis menjelang risalah Fed"))
        assertFalse(NewsLanguagePolicy.isEnglish("Treasury, Fed, Google Gemini"))
        assertFalse(NewsLanguagePolicy.isEnglish("XAU/USD +0.3%"))
        assertTrue(NewsLanguagePolicy.isEnglish("Russian strike temporarily halts gas flows via Ukraine - Operator"))
        assertTrue(NewsLanguagePolicy.isEnglish("TREASURY YIELDS EDGE HIGHER AHEAD OF FED MINUTES"))
        assertTrue(NewsLanguagePolicy.isEnglish("Gold rises as CPI falls","en"))
        assertTrue(NewsLanguagePolicy.safeBody("Harga emas naik. "+"Berita ".repeat(200)).length<=900)
    }
}
