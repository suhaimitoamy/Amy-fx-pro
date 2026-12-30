import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../../build/pwa/',import.meta.url)));
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {isolatePersonalStorage,disabledCloudSync} from '../../../tools/pwa-personal-isolation.mjs';
import {pwaSmNewsAccess} from '../../../tools/pwa-sm-news-access.mjs';
const src=path.resolve(process.env.AMYFX_SOURCE_ROOT||process.argv[2]||'../../app/src/main/assets');
const repo=path.resolve(src,'../../../..');
const read=p=>fs.readFileSync(p);
const meta=JSON.parse(read('assets/amyfx-source.json'));
assert.equal(execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),meta.commit);
const files=execFileSync('git',['-C',repo,'ls-files','-z','app/src/main/assets'],{encoding:'utf8',maxBuffer:10*1024*1024}).split('\0').filter(Boolean).map(x=>x.slice('app/src/main/assets/'.length));
const expectedOverlay=new Set(['update-checker.js','app-version.js','app.js','apps/academy/trading-practice/assets/js/indicator-studio.js','apps/journal/app.js','apps/journal/amy-journal-final-fix.js','apps/academy/assets/js/auth.js','apps/shared/market-preferences.js','apps/shared/amyfx-universal-nav.js','apps/shared/amyfx-loading.js']);
let compared=0;
for(const rel of files){
 if(rel.endsWith('.html')||expectedOverlay.has(rel))continue;
 const canonical=read(path.join(src,rel));
 const expected=rel==='apps/market-intel/app.js'?Buffer.from(pwaSmNewsAccess(isolatePersonalStorage(canonical.toString('utf8')))):
   rel==='apps/shared/github-cloud-sync.js'?Buffer.from(disabledCloudSync):
   rel.endsWith('.js')&&!rel.endsWith('.min.js')?Buffer.from(isolatePersonalStorage(canonical.toString('utf8'))):canonical;
 assert.deepEqual(read(path.join('assets',rel)),expected,'asset drift: '+rel);
 compared++;
}
for(let i=1;i<=meta.academyChapters;i++){
 const p=String(i).padStart(2,'0');
 const names=fs.readdirSync(path.join(repo,'docs/academy/bab')).filter(x=>x.startsWith(p+'-')&&x.endsWith('.md'));
 assert.equal(names.length,1);
}
console.log(`${compared} Pro source assets verified against canonical source and guest storage overlay; HTML and other intentional overlays excluded.`);
