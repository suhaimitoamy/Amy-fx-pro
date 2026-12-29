package com.amyelitesuite

import java.io.File
import org.junit.Assert.*
import org.junit.Test

class NewsLanguagePolicyTest {
    @Test fun sharedFinanceFixtures(){
        val file=listOf(File("../tests/fixtures/news-finance-policy.tsv"),File("tests/fixtures/news-finance-policy.tsv")).first{it.isFile}
        file.readLines().filter{it.isNotBlank()}.forEach { raw ->
            val (original,rendered,expected)=raw.split('\t')
            val actual=NewsLanguagePolicy.validate(original,rendered)
            when(expected){
                "invalid"->assertNull(raw,actual)
                "polish"->{assertNotNull(raw,actual);assertNotEquals(rendered,actual)}
                else->{assertEquals(raw,rendered,actual);assertTrue(raw,NewsLanguagePolicy.isEnglish(original))}
            }
        }
    }
    @Test fun languageAndTruncation(){
        assertFalse(NewsLanguagePolicy.isEnglish("Harga emas naik dan dolar turun"))
        assertFalse(NewsLanguagePolicy.isEnglish("Gold rises dan harga emas naik"))
        assertTrue(NewsLanguagePolicy.isEnglish("Gold rises as CPI falls","en"))
        assertTrue(NewsLanguagePolicy.safeBody("Harga emas naik. "+"Berita ".repeat(200)).length<=900)
    }
}
