package com.amyelitesuite

import android.content.Context
import com.google.android.gms.tasks.Task
import com.google.mlkit.common.model.RemoteModelManager
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.TranslateRemoteModel
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

object NewsLocalTranslator {
    private const val PREFS="amyfx_news_translation"
    data class Preference(val enabled:Boolean,val original:Boolean)
    fun preference(context:Context):Preference {
        val p=context.getSharedPreferences(PREFS,Context.MODE_PRIVATE)
        return Preference(p.getBoolean("enabled",false),p.getBoolean("original",false))
    }
    fun syncPreference(context:Context,enabled:Boolean,original:Boolean){
        context.getSharedPreferences(PREFS,Context.MODE_PRIVATE).edit().putBoolean("enabled",enabled).putBoolean("original",original).apply()
    }
    private suspend fun <T> result(task:Task<T>):T?=suspendCancellableCoroutine{cont->
        task.addOnCompleteListener{if(cont.isActive)cont.resume(if(it.isSuccessful)it.result else null)}
    }
    suspend fun translate(context:Context,original:String,declared:String="",feed:String=""):String{
        val initial=preference(context)
        if(initial.original||!NewsLanguagePolicy.isEnglish(original,declared)||original.length>1000)return original
        val validatedFeed=NewsLanguagePolicy.validate(original,feed)
        if(!initial.enabled)return validatedFeed?:original
        val translated=withTimeoutOrNull(5_000L){
            val model=TranslateRemoteModel.Builder(TranslateLanguage.INDONESIAN).build()
            if(result(RemoteModelManager.getInstance().isModelDownloaded(model))!=true)return@withTimeoutOrNull null
            val local=Translation.getClient(TranslatorOptions.Builder().setSourceLanguage(TranslateLanguage.ENGLISH).setTargetLanguage(TranslateLanguage.INDONESIAN).build())
            val task=try{local.translate(original)}catch(error:Exception){local.close();return@withTimeoutOrNull null}
            task.addOnCompleteListener{local.close()}
            result(task)?.let{NewsLanguagePolicy.validate(original,it)}
        }
        val current=preference(context)
        return if(current.original)original else if(!current.enabled)validatedFeed?:original else translated?:validatedFeed?:original
    }
}
