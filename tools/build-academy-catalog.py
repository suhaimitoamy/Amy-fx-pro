"""Generate stable Academy lesson catalog and explicit old numeric route mapping."""
import json, re, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
base='3ed4ddc48191d14125d06ad3906b913f522bb137'
# Old chapter ordinal -> closest new subject. Old section indices and mastery evidence never migrate.
target=[1,2,3,4,5,6,9,10,11,12,13,14,15,59,17,18,19,20,21,21,22,24,25,26,27,28,29,29,30,35,36,38,40,40,41,42,41,60,60,61,61,16,62,64,64,65,50,51,52,53,54,56,56,57,58,32,34,39,62,66,48,67,68,71,74,74,75,70,71,72,43,44,46,47,76,77,75,78]
chapters=[]
for p in sorted((root/'docs/academy/bab').glob('*.md')):
 text=p.read_text()
 title=text.splitlines()[0].split(' · ',1)[1]
 m=re.search(r'^<!-- ([a-z0-9-]+)@(\d+) -->$',text,re.M)
 assert m and int(p.name[:2])==len(chapters)+1,p
 chapters.append(dict(n=len(chapters)+1,id=m[1],revision=int(m[2]),title=title))
assert len(chapters)==len(target)==78 and len(set(c['id'] for c in chapters))==78
paths=subprocess.check_output(['git','ls-tree','--name-only',base+':docs/academy/bab'],cwd=root,text=True).splitlines()
legacy={}
for i,p in enumerate(paths,1):
 original=subprocess.check_output(['git','show',base+':docs/academy/bab/'+p],cwd=root,text=True).splitlines()[0].split(' · ',1)[1]
 legacy[str(i)]={'title':original,'id':chapters[target[i-1]-1]['id']}
data={'edition':'academy-78-r1','chapters':chapters,'legacy':legacy}
shared=root/'app/src/main/assets/apps/shared'
raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
(shared/'academy-catalog.json').write_text(raw+'\n')
(shared/'academy-catalog.js').write_text('globalThis.AmyAcademyCatalog = '+raw+';\n')
