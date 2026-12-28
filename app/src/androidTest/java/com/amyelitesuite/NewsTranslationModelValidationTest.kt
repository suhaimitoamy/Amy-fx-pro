package com.amyelitesuite

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.model.DownloadConditions
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeNoException
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.TimeUnit

/** Synthetic headlines only; no market feed, user content, or trading APIs. */
@RunWith(AndroidJUnit4::class)
class NewsTranslationModelValidationTest {
    @Test
    fun realModelTranslatesFinancialHeadlineAndPreservesMarkers() {
        val opts = TranslatorOptions.Builder()
            .setSourceLanguage(TranslateLanguage.ENGLISH)
            .setTargetLanguage(TranslateLanguage.INDONESIAN).build()
        val translator = Translation.getClient(opts)
        try {
            try {
                Tasks.await(translator.downloadModelIfNeeded(DownloadConditions.Builder().requireWifi().build()), 150, TimeUnit.SECONDS)
            } catch (e: Exception) {
                // A blocked emulator model download is inconclusive, not a translation pass.
                android.util.Log.w("AmyNewsValidation", "MODEL_DOWNLOAD_UNVERIFIED: ${e.javaClass.simpleName}")
                assumeNoException("Official model download not available on emulator", e)
                return
            }
            val plain = "Gold prices rise after economic data."
            val actual = Tasks.await(translator.translate(plain), 30, TimeUnit.SECONDS).trim()
            assertNotEquals(plain, actual)
            assertTrue("Expected Indonesian words in synthetic sample", Regex("(?i)\\b(?:emas|harga|naik|meningkat|menguat)\\b").containsMatchIn(actual))
            val masked = "Gold rises __AMYTX0__ as __AMYTX1__ reacts to __AMYTX2__ and __AMYTX3__."
            val translated = Tasks.await(translator.translate(masked), 30, TimeUnit.SECONDS).trim()
            val markers = Regex("__AMYTX\\d+__").findAll(translated).map { it.value }.toList()
            val expected = listOf("__AMYTX0__", "__AMYTX1__", "__AMYTX2__", "__AMYTX3__")
            assertEquals("Financial marker order must match production restoreHeadline", expected, markers)
            val restored = translated.replace("__AMYTX0__", "0.3%").replace("__AMYTX1__", "XAU/USD").replace("__AMYTX2__", "CPI").replace("__AMYTX3__", "FOMC")
            assertTrue(listOf("0.3%", "XAU/USD", "CPI", "FOMC").all { restored.contains(it) })
            assertNotEquals(masked, translated)
            android.util.Log.i("AmyNewsValidation", "SYNTHETIC_MODEL_AND_MARKERS_PASS")
        } finally {
            translator.close()
        }
    }
}
