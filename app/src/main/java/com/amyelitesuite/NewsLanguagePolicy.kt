package com.amyelitesuite

object NewsLanguagePolicy {
    private fun rx(s:String)=Regex(s,RegexOption.IGNORE_CASE)
    private val english=rx("\\b(the|and|are|has|have|is|was|were|will|would|could|may|might|said|says|with|from|for|to|on|in|not|after|before|while|of|over|by|reports?|rises?|falls?|cuts?|raises?|prices?|crude|natural gas|gasoline|forecast|revised|vs|less|more|hawkish|dovish|core CPI|temporarily|halts?|halted|flows?|strikes?|yields?|edges?|higher|lower|via|suspend(?:s|ed)?|resumes?|imports?|exports?|holds?|reserves?|critical|ahead|traders?|weighs?|fears?|breaches?|confirmed)\\b")
    private val indonesian=rx("\\b(yang|dan|atau|dengan|untuk|dari|pada|dalam|oleh|ke|di|akan|telah|sudah|tidak|bukan|belum|menjadi|karena|setelah|sebelum|ketika|menurut|naik|turun|harga|minyak|emas|pasar|dolar|negara|pemerintah|mungkin|prakiraan|revisi|bensin|dibanding|dibandingkan|inti|serangan|menghentikan|dihentikan|terhenti|aliran|melalui|sementara|imbal hasil|tipis|tertahan|kembali|impor|ekspor|meningkat|menurun|melemah|menguat|melanjutkan|cadangan|nikel|kobalt|rantai pasok(?:an)?|strategis|penting|menjelang|pedagang|pelaku pasar|mempertimbangkan|risalah|kekhawatiran|pencurian|keamanan|mengonfirmasi|sangat|yakin|waspada|melandai|aplikasi)\\b")
    private val financial=rx("\\b(?:XAU/?USD|EUR/?USD|GBP/?USD|USD/?JPY|CPI|FOMC|NFP|PCE|PPI|GDP|PMI|DXY|JPY|EUR|USD|GBP|AUD|CAD|CHF|FED|Treasury|SOFR|OPEC|WTI|Brent|S&P\\s?500|NASDAQ|Dow Jones)\\b|[+−-]?\\s?[\$€£¥]?[+−-]?\\d+(?:[.,:/]\\d+)*(?:\\s?(?:%|bps?\\b|basis points?\\b|percentage points?\\b|percent\\b|[KMBT]\\b|million\\b|billion\\b|trillion\\b))?")
    private val enSemantic=listOf(
        "up" to rx("\\b(rise|rises|rose|rising|higher|gains?|gained|up|climbs?|climbed|jumps?|jumped|increas(?:e|es|ed|ing)|strengthen(?:s|ed|ing)?|surge[sd]?)\\b"),
        "down" to rx("\\b(fall|falls|fell|falling|lower|loss(?:es)?|down|drops?|dropped|declin(?:e|es|ed|ing)|weaken(?:s|ed|ing)?|slump[sed]*|decreas(?:e|es|ed|ing))\\b"),
        "neg" to rx("\\b(not|no|never|without|neither|nor|cannot|can’t|can't|don't|doesn't|didn't|won't|isn't|aren't|wasn't|weren't|hasn't|haven't|wouldn't|couldn't|shouldn't|fails? to|failed to|unjustified)\\b"),
        "flat" to rx("\\b(unchanged|steady|flat|stable)\\b"),
        "possible" to rx("\\b(may|might|could|possibly|potentially)\\b"),
        "cut" to rx("\\b(cut|cuts|cutting|lowering)\\b"),
        "forecast" to rx("\\b(forecast|expected|estimate[sd]?)\\b"),
        "revised" to rx("\\b(revised|revision)\\b"),
        "compare" to rx("\\b(vs|versus|compared to|than)\\b")
    )
    private val idSemantic=listOf(
        "up" to rx("\\b(naik|meningkat|meningkatkan|ditingkatkan|kenaikan|menguat|penguatan|lebih tinggi|melonjak|bertambah|peningkatan)\\b"),
        "down" to rx("\\b(turun|menurun|penurunan|melemah|pelemahan|lebih rendah|merosot|berkurang|jatuh|anjlok)\\b"),
        "neg" to rx("\\b(tidak|tak|bukan|tanpa|belum|gagal)\\b"),
        "flat" to rx("\\b(tidak berubah|tetap stabil|stabil|datar|tetap(?!\\s+terinformasi))\\b"),
        "possible" to rx("\\b(mungkin|berpotensi)\\b"),
        "cut" to rx("\\b(memangkas|pemangkasan|pangkas)\\b"),
        "forecast" to rx("\\b(prakiraan|perkiraan|diperkirakan|estimasi)\\b"),
        "revised" to rx("\\b(revisi|direvisi)\\b"),
        "compare" to rx("\\b(vs|dibandingkan|dibanding|daripada|(?<=lebih\\s+(?:tinggi|rendah|besar|kecil|cepat|lambat|banyak|sedikit)\\s)dari)\\b")
    )
    private data class Part(val kind:String,val start:Int,val end:Int)
    private fun signature(text:String,patterns:List<Pair<String,Regex>>):List<String>{
        val parts=patterns.flatMap{(kind,p)->p.findAll(text).map{Part(kind,it.range.first,it.range.last+1)}.toList()}
            .sortedWith(compareBy<Part>{it.start}.thenByDescending{it.end})
        var end=-1
        return parts.filter{if(it.start>=end){end=it.end;true}else false}.map{it.kind}
    }
    private val sharedTechnical=rx("^(?:hawkish|dovish|core CPI|vs|traders?|yields?|via)$")
    private fun strongEnglishCount(text:String)=english.findAll(text).count{it.value!="AS"&&!sharedTechnical.matches(it.value)}
    fun isEnglish(text:String,declared:String=""):Boolean {
        if(declared.isNotBlank()&&declared!="en")return false
        if(indonesian.containsMatchIn(text))return false
        val coreComparison=rx("\\bcore CPI\\b").containsMatchIn(text)&&rx("\\bvs\\b").containsMatchIn(text)&&text.any{it.isDigit()}
        return coreComparison||strongEnglishCount(text)>=(if(declared=="en")1 else 2)
    }
    private val terms=listOf(
        rx("\\bcrude oil\\b|\\b(?:WTI|Brent) crude\\b") to rx("\\bminyak mentah\\b"),
        rx("\\boil prices?\\b") to rx("\\bharga minyak\\b"),
        rx("\\boil\\b") to rx("\\bminyak\\b"),
        rx("\\bnatural gas\\b") to rx("\\bgas alam\\b"),
        rx("\\btemporarily\\b") to rx("\\bsementara\\b"),
        rx("\\b(?:halts?|halted)\\b") to rx("\\b(?:menghentikan|dihentikan|terhenti|berhenti)\\b"),
        rx("\\bgas flows?\\b") to rx("\\baliran gas\\b"),
        rx("\\bvia\\b") to rx("\\bmelalui\\b"),
        rx("\\b(?:China|Chinese)\\b") to rx("\\b(?:Tiongkok|Cina)\\b"),
        rx("\\b(?:Germany|German)\\b") to rx("\\bJerman\\b"),
        rx("\\bimports?\\b") to rx("\\bimpor\\b"),
        rx("\\bexports?\\b") to rx("\\bekspor\\b"),
        rx("\\b(?:AI|artificial intelligence)\\b") to rx("\\b(?:AI|kecerdasan buatan|kecerdasan artifisial)\\b"),
        rx("\\btreasury yields?\\b") to rx("\\bimbal hasil\\b"),
        rx("\\b(?:Russia|Russian)\\b") to rx("\\bRusia\\b"),
        rx("\\bUkraine\\b") to rx("\\bUkraina\\b"),
        rx("\\bCuba\\b") to rx("\\bKuba\\b"),
        rx("\\bnickel\\b") to rx("\\bnikel\\b"),
        rx("\\bcobalt\\b") to rx("\\bkobalt\\b"),
        rx("\\bsupply chain\\b") to rx("\\brantai pasok(?:an)?\\b"),
        rx("\\bFed minutes\\b") to rx("\\brisalah\\b"),
        rx("\\bGoogle Gemini\\b") to rx("\\bGoogle Gemini\\b"),
        rx("\\bgasoline\\b") to rx("\\bbensin\\b"),
        rx("\\bgold\\b") to rx("\\bemas\\b"),
        rx("\\bcore CPI\\b") to rx("\\b(?:Core CPI|CPI inti)\\b"),
        rx("\\bhawkish\\b") to rx("\\bhawkish\\b"),
        rx("\\bdovish\\b") to rx("\\bdovish\\b")
    )
    private val enSubjects=listOf(
        "us" to Regex("\\b(?:US|U\\.S\\.?)(?=\\W|$)"), "us" to rx("\\bUnited States(?: of America)?\\b"),
        "uk" to Regex("\\b(?:UK|U\\.K\\.?)(?=\\W|$)"), "uk" to rx("\\b(?:United Kingdom|Britain|British)\\b"),
        "china" to rx("\\b(?:China|Chinese)\\b"), "germany" to rx("\\b(?:Germany|German)\\b"),
        "us-import" to rx("\\b(?:US|U\\.S\\.|United States)\\s+imports?\\b"), "us-export" to rx("\\b(?:US|U\\.S\\.|United States)\\s+exports?\\b"),
        "import" to rx("\\bimports?\\b"), "export" to rx("\\bexports?\\b"), "via" to rx("\\bvia\\b"), "origin" to rx("\\bfrom\\b"),
        "ai" to rx("\\b(?:AI|artificial intelligence)\\b"), "google-gemini" to rx("\\bGoogle Gemini\\b"),
        "russia" to rx("\\b(?:Russia|Russian)\\b"), "ukraine" to rx("\\bUkraine\\b"), "cuba" to rx("\\bCuba\\b"),
        "halt" to rx("\\b(?:halts?|halted)\\b"), "gasflow" to rx("\\bgas flows?\\b"),
        "wti" to rx("\\bWTI(?: crude(?: oil)?)?\\b"), "brent" to rx("\\bBrent(?: crude(?: oil)?)?\\b"),
        "gas" to rx("\\bnatural gas\\b"), "gasoline" to rx("\\bgasoline\\b"),
        "gold" to rx("\\bgold\\b"), "oil" to rx("\\b(?:crude oil|oil prices?|oil)\\b"),
        "core-cpi" to rx("\\bcore CPI\\b"), "cpi" to rx("\\bCPI\\b"),
        "less-hawkish" to rx("\\bless hawkish\\b"), "more-hawkish" to rx("\\bmore hawkish\\b"),
        "less-dovish" to rx("\\bless dovish\\b"), "more-dovish" to rx("\\bmore dovish\\b")
    )
    private val idSubjects=listOf(
        "us" to Regex("\\bAS\\b"), "us" to rx("\\bAmerika Serikat\\b"),
        "uk" to rx("\\b(?:Inggris|Britania Raya|Kerajaan Bersatu)\\b"),
        "china" to rx("\\b(?:Tiongkok|Cina)\\b"), "germany" to rx("\\bJerman\\b"),
        "us-import" to rx("\\bimpor\\s+(?:AS|Amerika Serikat)\\b"), "us-export" to rx("\\bekspor\\s+(?:AS|Amerika Serikat)\\b"),
        "import" to rx("\\bimpor\\b"), "export" to rx("\\bekspor\\b"), "via" to rx("\\bmelalui\\b"), "origin" to rx("\\bdari\\b"),
        "ai" to rx("\\b(?:AI|kecerdasan buatan|kecerdasan artifisial)\\b"), "google-gemini" to rx("\\bGoogle Gemini\\b"),
        "russia" to rx("\\bRusia\\b"), "ukraine" to rx("\\bUkraina\\b"), "cuba" to rx("\\bKuba\\b"),
        "halt" to rx("\\b(?:menghentikan|dihentikan|terhenti|berhenti)\\b"), "gasflow" to rx("\\baliran gas\\b"),
        "wti" to rx("\\b(?:minyak mentah WTI|WTI(?: minyak mentah)?)\\b"), "brent" to rx("\\b(?:minyak mentah Brent|Brent(?: minyak mentah)?)\\b"),
        "gas" to rx("\\bgas alam\\b"), "gasoline" to rx("\\bbensin\\b"),
        "gold" to rx("\\bemas\\b"), "oil" to rx("\\b(?:harga minyak(?: mentah)?|minyak mentah|minyak)\\b"),
        "core-cpi" to rx("\\b(?:Core CPI|CPI inti)\\b"), "cpi" to rx("\\bCPI\\b"),
        "less-hawkish" to rx("\\bkurang hawkish\\b"), "more-hawkish" to rx("\\blebih hawkish\\b"),
        "less-dovish" to rx("\\bkurang dovish\\b"), "more-dovish" to rx("\\blebih dovish\\b")
    )
    private data class StrikeCountry(val kind:String,val en:String,val id:String)
    private val strikeCountries=listOf(
        StrikeCountry("russia","(?:Russia|Russian)","Rusia"), StrikeCountry("ukraine","(?:Ukraine|Ukrainian)","Ukraina"),
        StrikeCountry("cuba","(?:Cuba|Cuban)","Kuba"), StrikeCountry("china","(?:China|Chinese)","(?:Tiongkok|Cina)"),
        StrikeCountry("germany","(?:Germany|German)","Jerman"),
        StrikeCountry("us","(?:US|U[.]S[.]?|United States(?: of America)?)","(?:AS|Amerika Serikat)"),
        StrikeCountry("uk","(?:UK|U[.]K[.]?|United Kingdom|Britain|British)","(?:Inggris|Britania Raya|Kerajaan Bersatu)")
    )
    private fun strikeRolePatterns(english:Boolean)=strikeCountries.flatMap{ (kind,en,id)->
        if(english) listOf(
            "strike-actor:$kind" to rx("\\b"+en+"(?:['’]s)?\\s+(?:strikes?|struck|striking)\\b"),
            "strike-target:$kind" to rx("\\b(?:on|against|at|targeting)\\s+"+en+"(?=\\W|$)"),
            "strike-agent:$kind" to rx("\\bby\\s+"+en+"(?=\\W|$)")
        )else listOf(
            "strike-actor:$kind" to rx("\\b(?:serangan(?:\\s+(?:oleh|dari|yang dilakukan))?\\s+"+id+"|"+id+"\\s+(?:menyerang|melancarkan serangan))\\b"),
            "strike-target:$kind" to rx("\\b(?:terhadap|ke arah|ke|atas|yang menargetkan|menargetkan)\\s+"+id+"\\b"),
            "strike-agent:$kind" to rx("\\boleh\\s+"+id+"\\b")
        )
    }
    private val amount=rx("[+−-]?\\s?[\$€£¥]?[+−-]?\\d+(?:[.,:/]\\d+)*(?:\\s?(?:%|bps?\\b|basis points?\\b|percentage points?\\b|percent\\b|[KMBT]\\b|million\\b|billion\\b|trillion\\b))?")
    fun preservesSubjects(original:String,translated:String):Boolean {
        val via=rx("\\bvia\\b").containsMatchIn(original)
        val route=rx("\\bgas flows?\\b").containsMatchIn(original)&&rx("\\b(?:via|from)\\b").containsMatchIn(original)
        val strike=rx("\\b(?:strike|strikes|struck|striking)\\b").containsMatchIn(original)
        fun patterns(english:Boolean,subjects:List<Pair<String,Regex>>,semantics:List<Pair<String,Regex>>)=
            (if(strike)strikeRolePatterns(english) else emptyList())+subjects.filter{(it.first!="via"||route||via)&&(it.first!="origin"||route)}+semantics.filter{it.first in listOf("up","down","neg","flat")}+("amount" to amount)
        val a=signature(original,patterns(true,enSubjects,enSemantic))
        val b=signature(translated,patterns(false,idSubjects,idSemantic))
        return a==b
    }
    fun validate(original:String,candidate:String):String? {
        var text=candidate.trim()
        if(text.isBlank()||text==original.trim()||text.length>1200||text.any{it.code<32&&it!='\n'&&it!='\t'})return null
        // Only replace unambiguous mistranslations when the source explicitly supplies the term.
        if(rx("\\bnatural gas\\b").containsMatchIn(original))text=text.replace(rx("\\bgas alami\\b"),"gas alam")
        if(rx("\\bgasoline\\b").containsMatchIn(original))text=text.replace(rx("\\bgasolin\\b"),"bensin")
        if(rx("\\btreasury yields?\\b").containsMatchIn(original))text=text.replace(rx("\\b(?:yields? Treasury|Treasury yields?)\\b"),"imbal hasil Treasury")
        if(rx("\\bvia\\b").containsMatchIn(original))text=text.replace(rx("\\bvia\\b"),"melalui")
        if(rx("\\bedges? higher\\b").containsMatchIn(original))text=text.replace(rx("\\bbergerak lebih tinggi\\b"),"naik tipis")
        if(rx("\\bI feel strongly that\\b").containsMatchIn(original))text=text.replace(rx("\\bmerasa kuat bahwa\\b"),"sangat yakin bahwa")
        if(rx("\\bcrude oil\\b|\\b(?:WTI|Brent) crude\\b").containsMatchIn(original))text=text.replace(rx("\\bminyak kasar\\b"),"minyak mentah")
        if(rx("\\boil\\b|\\b(?:WTI|Brent) crude\\b").containsMatchIn(original)&&!rx("\\bcooking oil\\b").containsMatchIn(original)&&rx("\\bminyak goreng\\b").containsMatchIn(text))return null
        if(terms.any{(from,to)->from.containsMatchIn(original)&&!to.containsMatchIn(text)})return null
        val before=financial.findAll(original).map{it.value.trimStart()}.toList()
        val after=financial.findAll(text).map{it.value.trimStart()}.toList()
        if(before.size!=after.size)return null
        var i=0
        while(i<before.size){
            val same=before[i]==after[i]||(!before[i].any{it.isDigit()}&&before[i].equals(after[i],ignoreCase=true))
            if(!same){
                val tenorSwap=i+1<before.size&&before[i].all{it.isDigit()}&&before[i+1].equals("treasury",ignoreCase=true)&&
                    before[i]==after[i+1]&&before[i+1].equals(after[i],ignoreCase=true)
                if(!tenorSwap)return null
                i+=2
            }else i++
        }
        if(signature(original,enSemantic)!=signature(text,idSemantic)||!preservesSubjects(original,text))return null
        val idCount=indonesian.findAll(text).count()
        val enCount=strongEnglishCount(text)
        if(idCount==0||enCount>idCount)return null
        return text
    }
    fun notificationBody(original:String,selected:String,preferOriginal:Boolean,translationEnabled:Boolean,declared:String=""):String{
        val note=if(selected!=original)"(Terjemahan otomatis)"
            else if(!preferOriginal&&translationEnabled&&isEnglish(original,declared))"(Terjemahan belum tersedia)"
            else ""
        val safe=safeBody(selected,900-if(note.isNotBlank())note.length+1 else 0)
        return if(note.isNotBlank()&&safe.isNotBlank())"$safe\n$note" else safe
    }
    fun safeBody(text:String,max:Int=900):String{
        if(text.length<=max)return text
        val clip=text.take(max-1)
        val end=Regex("[.!?](?=\\s)|\\n").findAll(clip).lastOrNull()?.range?.last?:-1
        return if(end>=max/2)clip.take(end+1).trim() else "Berita lengkap tersedia. Ketuk untuk membaca."
    }
}
