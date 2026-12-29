package com.amyelitesuite

object NewsLanguagePolicy {
    private fun rx(s:String)=Regex(s,RegexOption.IGNORE_CASE)
    private val english=rx("\\b(the|and|are|has|have|is|was|were|will|would|could|may|might|said|says|with|from|for|to|on|in|not|after|before|while|of|over|by|reports?|rises?|falls?|cuts?|raises?|prices?|crude|natural gas|gasoline|forecast|revised|vs|less|more|hawkish|dovish|core CPI)\\b")
    private val indonesian=rx("\\b(yang|dan|atau|dengan|untuk|dari|pada|dalam|oleh|ke|di|akan|telah|sudah|tidak|bukan|belum|menjadi|karena|setelah|sebelum|ketika|menurut|naik|turun|harga|minyak|emas|pasar|dolar|negara|pemerintah|mungkin|prakiraan|revisi|bensin|dibanding|dibandingkan|inti)\\b")
    private val financial=rx("\\b(?:XAU/?USD|EUR/?USD|GBP/?USD|USD/?JPY|CPI|FOMC|NFP|PCE|PPI|GDP|PMI|DXY|JPY|EUR|USD|GBP|AUD|CAD|CHF|FED|Treasury|SOFR|OPEC|WTI|Brent|S&P\\s?500|NASDAQ|Dow Jones)\\b|[+−-]?\\s?[\$€£¥]?[+−-]?\\d+(?:[.,:/]\\d+)*(?:\\s?(?:%|bps?\\b|basis points?\\b|percentage points?\\b|percent\\b|[KMBT]\\b|million\\b|billion\\b|trillion\\b))?")
    private val enSemantic=listOf(
        "up" to rx("\\b(rise|rises|rose|rising|higher|gains?|gained|up|climbs?|climbed|increas(?:e|es|ed|ing)|strengthen(?:s|ed|ing)?|surge[sd]?)\\b"),
        "down" to rx("\\b(fall|falls|fell|falling|lower|loss(?:es)?|down|drops?|dropped|declin(?:e|es|ed|ing)|weaken(?:s|ed|ing)?|slump[sed]*|decreas(?:e|es|ed|ing))\\b"),
        "neg" to rx("\\b(not|no|never|without|neither|nor|cannot|can’t|can't|don't|doesn't|didn't|won't|isn't|aren't|wasn't|weren't|hasn't|haven't|wouldn't|couldn't|shouldn't|failed to)\\b"),
        "flat" to rx("\\b(unchanged|steady|flat|stable)\\b"),
        "possible" to rx("\\b(may|might|could|possibly|potentially)\\b"),
        "cut" to rx("\\b(cut|cuts|cutting|lowering)\\b"),
        "forecast" to rx("\\b(forecast|expected|estimate[sd]?)\\b"),
        "revised" to rx("\\b(revised|revision)\\b"),
        "compare" to rx("\\b(vs|versus|compared to|than)\\b")
    )
    private val idSemantic=listOf(
        "up" to rx("\\b(naik|meningkat|kenaikan|menguat|penguatan|lebih tinggi|melonjak|bertambah|peningkatan)\\b"),
        "down" to rx("\\b(turun|menurun|penurunan|melemah|pelemahan|lebih rendah|merosot|berkurang|jatuh|anjlok)\\b"),
        "neg" to rx("\\b(tidak|tak|bukan|tanpa|belum|gagal)\\b"),
        "flat" to rx("\\b(tidak berubah|tetap stabil|stabil|datar|tetap)\\b"),
        "possible" to rx("\\b(mungkin|berpotensi)\\b"),
        "cut" to rx("\\b(memangkas|pemangkasan|pangkas)\\b"),
        "forecast" to rx("\\b(prakiraan|perkiraan|diperkirakan|estimasi)\\b"),
        "revised" to rx("\\b(revisi|direvisi)\\b"),
        "compare" to rx("\\b(vs|dibandingkan|dibanding|daripada)\\b")
    )
    private data class Part(val kind:String,val start:Int,val end:Int)
    private fun signature(text:String,patterns:List<Pair<String,Regex>>):List<String>{
        val parts=patterns.flatMap{(kind,p)->p.findAll(text).map{Part(kind,it.range.first,it.range.last+1)}.toList()}
            .sortedWith(compareBy<Part>{it.start}.thenByDescending{it.end})
        var end=-1
        return parts.filter{if(it.start>=end){end=it.end;true}else false}.map{it.kind}
    }
    fun isEnglish(text:String,declared:String=""):Boolean {
        if(declared.isNotBlank()&&declared!="en")return false
        if(indonesian.containsMatchIn(text))return false
        return declared=="en"||english.findAll(text).count()>=2
    }
    private val terms=listOf(
        rx("\\bcrude oil\\b|\\b(?:WTI|Brent) crude\\b") to rx("\\bminyak mentah\\b"),
        rx("\\boil prices?\\b") to rx("\\bharga minyak\\b"),
        rx("\\boil\\b") to rx("\\bminyak\\b"),
        rx("\\bnatural gas\\b") to rx("\\bgas alam\\b"),
        rx("\\bgasoline\\b") to rx("\\bbensin\\b"),
        rx("\\bgold\\b") to rx("\\bemas\\b"),
        rx("\\bcore CPI\\b") to rx("\\b(?:Core CPI|CPI inti)\\b"),
        rx("\\bhawkish\\b") to rx("\\bhawkish\\b"),
        rx("\\bdovish\\b") to rx("\\bdovish\\b")
    )
    private val enSubjects=listOf(
        "wti" to rx("\\bWTI(?: crude(?: oil)?)?\\b"), "brent" to rx("\\bBrent(?: crude(?: oil)?)?\\b"),
        "gas" to rx("\\bnatural gas\\b"), "gasoline" to rx("\\bgasoline\\b"),
        "gold" to rx("\\bgold\\b"), "oil" to rx("\\b(?:crude oil|oil prices?|oil)\\b"),
        "core-cpi" to rx("\\bcore CPI\\b"), "cpi" to rx("\\bCPI\\b"),
        "less-hawkish" to rx("\\bless hawkish\\b"), "more-hawkish" to rx("\\bmore hawkish\\b"),
        "less-dovish" to rx("\\bless dovish\\b"), "more-dovish" to rx("\\bmore dovish\\b")
    )
    private val idSubjects=listOf(
        "wti" to rx("\\b(?:minyak mentah WTI|WTI(?: minyak mentah)?)\\b"), "brent" to rx("\\b(?:minyak mentah Brent|Brent(?: minyak mentah)?)\\b"),
        "gas" to rx("\\bgas alam\\b"), "gasoline" to rx("\\bbensin\\b"),
        "gold" to rx("\\bemas\\b"), "oil" to rx("\\b(?:harga minyak(?: mentah)?|minyak mentah|minyak)\\b"),
        "core-cpi" to rx("\\b(?:Core CPI|CPI inti)\\b"), "cpi" to rx("\\bCPI\\b"),
        "less-hawkish" to rx("\\bkurang hawkish\\b"), "more-hawkish" to rx("\\blebih hawkish\\b"),
        "less-dovish" to rx("\\bkurang dovish\\b"), "more-dovish" to rx("\\blebih dovish\\b")
    )
    fun preservesSubjects(original:String,translated:String):Boolean {
        val a=signature(original,enSubjects+enSemantic.filter{it.first in listOf("up","down","neg","flat")})
        val b=signature(translated,idSubjects+idSemantic.filter{it.first in listOf("up","down","neg","flat")})
        return a==b
    }
    fun validate(original:String,candidate:String):String? {
        var text=candidate.trim()
        if(text.isBlank()||text==original.trim()||text.length>1200||text.any{it.code<32&&it!='\n'&&it!='\t'})return null
        // Only replace unambiguous mistranslations when the source explicitly supplies the term.
        if(rx("\\bnatural gas\\b").containsMatchIn(original))text=text.replace(rx("\\bgas alami\\b"),"gas alam")
        if(rx("\\bgasoline\\b").containsMatchIn(original))text=text.replace(rx("\\bgasolin\\b"),"bensin")
        if(rx("\\bcrude oil\\b|\\b(?:WTI|Brent) crude\\b").containsMatchIn(original))text=text.replace(rx("\\bminyak kasar\\b"),"minyak mentah")
        if(rx("\\boil\\b|\\b(?:WTI|Brent) crude\\b").containsMatchIn(original)&&!rx("\\bcooking oil\\b").containsMatchIn(original)&&rx("\\bminyak goreng\\b").containsMatchIn(text))return null
        if(terms.any{(from,to)->from.containsMatchIn(original)&&!to.containsMatchIn(text)})return null
        if(financial.findAll(original).map{it.value.trimStart()}.toList()!=financial.findAll(text).map{it.value.trimStart()}.toList())return null
        if(signature(original,enSemantic)!=signature(text,idSemantic)||!preservesSubjects(original,text))return null
        if(!indonesian.containsMatchIn(text))return null
        return text
    }
    fun safeBody(text:String,max:Int=900):String{
        if(text.length<=max)return text
        val clip=text.take(max-1)
        val end=Regex("[.!?](?=\\s)|\\n").findAll(clip).lastOrNull()?.range?.last?:-1
        return if(end>=max/2)clip.take(end+1).trim() else "Berita lengkap tersedia. Ketuk untuk membaca."
    }
}
