import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {isolatePersonalStorage,disabledCloudSync} from './pwa-personal-isolation.mjs';
import {pwaSmNewsAccess} from './pwa-sm-news-access.mjs';

const repo=path.resolve(import.meta.dirname,'..');
const src=path.join(repo,'app/src/main/assets');
const template=path.join(repo,'platforms/pwa');
const buildRoot=path.join(repo,'build');
const root=path.resolve(repo,process.argv[2]||'build/pwa');
if(path.dirname(root)!==buildRoot || root===buildRoot)throw Error('Output must be inside generated build/ directory');
fs.mkdirSync(buildRoot,{recursive:true});
if(fs.lstatSync(buildRoot).isSymbolicLink())throw Error('Build directory must not be a symlink');
const sha=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const branch='main'; // canonical upstream; CI builds the exact checked-out SHA.
if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Expected a Git revision');
if (!fs.existsSync(path.join(src,'apps/mapping/js/ict-workspace/dashboard-v2.js'))) throw Error('Expected current Pro assets');
const read = p=>fs.readFileSync(p,'utf8');
const write=(p,t)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
const version=read(path.join(src,'app-version.js')).match(/name:\s*'([^']+)',\s*code:\s*(\d+)/);
if(!version)throw Error('Source version missing');
const [,name,code]=version;
const gradle=read(path.join(repo,'app/build.gradle.kts'));
if(!gradle.includes(`?: ${code})`)||!gradle.includes(`?: "${name}"`))throw Error('Android version identity mismatch');
const chapterCount=Number(gradle.match(/val chapters = \(1\.\.(\d+)\)/)?.[1]);
if(!Number.isSafeInteger(chapterCount)||chapterCount<1)throw Error('Android Academy chapter count missing');
const temp=fs.mkdtempSync(path.join(buildRoot,'.pwa-build-'));
const staging=path.join(temp,'assets');
fs.mkdirSync(staging);
const publicShell=['.nojekyll','manifest.webmanifest','platform-adapter.js','member-auth.js','pwa-bootstrap.js','pwa-config.json','pwa-live-price-bridge.js','pwa-navigation.js','pwa-push-test.js','pwa-update-bridge.js','pwa-market-reminders.js','service-worker.js','offline.html','robots.txt','icons'];
for(const f of publicShell)fs.cpSync(path.join(template,f),path.join(temp,f),{recursive:true});
const overlayFiles = ['platform-adapter.js','member-auth.js','pwa-live-price-bridge.js','pwa-update-bridge.js','pwa-bootstrap.js','pwa-market-reminders.js'];
const patch = (rel,fn)=>{
  const f=path.join(staging,rel), before=read(f), after=fn(before);
  if(before===after)throw Error('Platform overlay anchor missing: '+rel);
  write(f,after);
};
function overlayHtml(text,prefix,{home=false,base=false}={}){
  const actual = text.replace(/<script\b[^>]*\bsrc=["'][^"']*update-checker\.js[^"']*["'][^>]*>\s*<\/script>/gi,'');
  const head = [
    base?'<base href="./assets/">':'',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    `<link rel="manifest" href="${prefix}manifest.webmanifest">`,
    `<link rel="apple-touch-icon" href="${prefix}icons/amy-fx-180.png">`,
    ...overlayFiles.map(x=>`<script src="${prefix}${x}"></script>`),
  ].filter(Boolean).join('\n');
  let html=actual.replace(/<head(?:\s[^>]*?)?>/i,m=>m+'\n<!-- PWA platform overlay -->\n'+head+'\n');
  if(html===actual)throw Error('Missing HTML head');
  // Inject these at build time so navigation behaves the same before SW control,
  // after a cold launch, and on cached pages.
  const endScripts=['pwa-navigation.js','pwa-push-test.js'].filter(x=>!html.includes(x)).map(x=>`<script defer src="${prefix}${x}"></script>`).join('');
  const discipline = html.includes('discipline-reminder.js') ? '' : `<script defer src="${prefix}assets/apps/shared/discipline-reminder.js"></script>`;
  html=html.replace(/<\/body>/i,endScripts+discipline+'</body>');
  if(home)html=html.replace(/<title>[^<]*<\/title>/i,'<title>Amy FX Pro · PWA</title>');
  return html.split(/\r?\n/).map(line=>line.replace(/[ \t]+$/,'')).join('\n');
}
function walk(dir){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
}
try{
  // Only copy the tracked, public asset tree from the pinned Pro checkout.
  const tracked=execFileSync('git',['-C',repo,'ls-files','-z','app/src/main/assets'],{encoding:'utf8',maxBuffer:10*1024*1024}).split('\0').filter(Boolean);
  for(const file of tracked){
    const rel=file.slice('app/src/main/assets/'.length);
    if(rel==='update-checker.js') continue;
    const target=path.join(staging,rel);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(src,rel),target);
    if(/\.(js|html)$/.test(rel)&&!rel.endsWith('.min.js')){
      const original=read(target),isolated=isolatePersonalStorage(original);
      if(isolated!==original)write(target,isolated);
    }
  }
  // Keep the original Academy text exactly as packaged in the Android build.
  const book=path.join(repo,'docs/academy/bab');
  const chapters=Array.from({length:chapterCount},(_,i)=>{
    const prefix=String(i+1).padStart(2,'0');
    const names=fs.readdirSync(book).filter(x=>x.startsWith(prefix+'-')&&x.endsWith('.md'));
    if(names.length!==1)throw Error('Academy chapter '+prefix+' missing/duplicate');
    const body=read(path.join(book,names[0])).replace(/\r\n/g,'\n');
    const evaluationEnds = [8,16,25,34,42,49,58,66,72,78];
    const isEvaluation = evaluationEnds.includes(i+1);
    const materialOnly = /^<!-- materi-saja -->$/m.test(body);
    const levelAssessment = /^<!-- evaluasi-level -->$/m.test(body);
    const hasPractice = /^## Praktik(?:\s|$)/m.test(body);
    const hasQuiz = /^## Uji paham(?:\s|$)/m.test(body);
    if(!body.startsWith('# Bab '+prefix) || (isEvaluation
      ? !levelAssessment || materialOnly || !hasPractice || !hasQuiz
      : !materialOnly || levelAssessment || hasPractice || hasQuiz))throw Error('Invalid Academy chapter '+prefix);
    const end=body.lastIndexOf('<details>\n<summary>Catatan untuk');
    const lesson=end<0?body:body.slice(0,end);
    if(!/<!-- [a-z0-9-]+@[0-9]+ -->/.test(lesson))throw Error('Chapter identity missing');
    return "'"+Buffer.from(lesson,'utf8').toString('base64')+"'";
  });
  write(path.join(staging,'apps/academy/belajar/chapters.js'),'window.academyChapters = ['+chapters.join(',\n')+'];\n');
  // Never load or expose private cloud backup controls in public PWA.
  write(path.join(staging,'apps/shared/github-cloud-sync.js'),disabledCloudSync);
  patch('app.js',t=>t.replace(/<section class="profile-panel gh-sync-panel slide-up" aria-label="Sinkronisasi Cloud GitHub">[\s\S]*?<\/section>/,'<section class="profile-panel slide-up"><p>Cloud Sync pribadi dinonaktifkan di PWA. Jurnal tersimpan hanya di browser ini.</p></section>'));
  // Pro implementations remain identical, with narrow web-only adapters.
  patch('apps/market-intel/app.js',pwaSmNewsAccess);
  patch('app-version.js',t=>t.replace(/window\.AmyFXUpdateManifestUrl = [^;]+;/,'window.AmyFXUpdateManifestUrl = null;').replaceAll('Amy FX Pro · v','Amy FX Pro PWA · v'));
  patch('apps/shared/market-preferences.js',t=>t.replace('function mount(host){','function mount(host){\n    if(window.AmyPlatform?.isPWA && window.AmyPwaMarketHours)return window.AmyPwaMarketHours.mount(host);'));
  patch('app.js',t=>t.replace('<summary class="settings-group-label">Notifikasi</summary>', '<summary class="settings-group-label">Notifikasi</summary><section id="amy-pwa-guest-control-host" class="profile-panel" hidden></section>'));
  patch('app.js',t=>t.replace("      showLoadingOverlay();\n      setTimeout(() => location.assign(project.target + suffix), 100);", "      location.assign(new URL(project.target + suffix,document.baseURI).href);"));
  // A document restored from browser history must never retain a navigation spinner.
  patch('apps/shared/amyfx-loading.js',t=>t.replace('  window.AmyFXLoading =', "  window.addEventListener('pageshow', () => stop());\n  window.AmyFXLoading ="));
  // Configuration is part of this same public build, not a network prerequisite.
  const auth=path.join(temp,'member-auth.js');
  write(auth,read(auth).replace('const RELEASE_CONFIG = null;', 'const RELEASE_CONFIG = '+JSON.stringify(JSON.parse(read(path.join(temp,'pwa-config.json'))))+';'));
  patch('apps/academy/trading-practice/assets/js/indicator-studio.js',t=>t.replace("job.id==='custom'&&root.Android&&!root.Android.hasSandboxedIndicators?.()","job.id==='custom'&&root.Android&&!root.AmyPlatform?.isPWA&&!root.Android.hasSandboxedIndicators?.()"));
  // Pages is hosted under a repository path, not the domain root. Keep Android
  // unchanged and fix both the actual Journal popstate guard and header back.
  patch('apps/shared/amyfx-universal-nav.js',t=>t
    .replace("return String(pathname || '').startsWith('/assets/') ? '/assets' : '';", "const p=String(pathname || ''); const i=p.indexOf('/assets/apps/'); return i>=0?p.slice(0,i+7):p.startsWith('/assets/')?'/assets':'';")
    .replace('    if (tryCloseActiveOverlay()) return;', `    if (tryCloseActiveOverlay()) return;
    if (pathname.endsWith('/assets/apps/journal/index.html') || pathname.endsWith('/assets/apps/journal/')) {
      window.location.replace(new URL('../../../',window.location.href).href);
      return;
    }`));
  patch('apps/journal/app.js',t=>t.replace("window.location.assign('/index.html');", "window.location.replace(new URL('../../../',window.location.href).href);"));
  patch('apps/journal/index.html',t=>t.replace('</head>', '<style>@media (min-width:760px){body.amyfx-module--journal #journalSheetDialog[open]{transform:none}}</style>\n</head>'));
  // Journal's native-web cleanup must never unregister the PWA root service worker.
  patch('apps/journal/app.js',t=>t.replace('function disableServiceWorkerForWebPage() {','function disableServiceWorkerForWebPage() {\n  if(window.AmyPlatform?.isPWA)return;'));
  fs.renameSync(path.join(staging,'apps/journal/app.js'),path.join(staging,'apps/journal/app-core.js'));
  fs.copyFileSync(path.join(template,'pwa-overlays/journal-loader.js'),path.join(staging,'apps/journal/app.js'));
  if(fs.existsSync(path.join(staging,'apps/journal/amy-journal-final-fix.js'))){
    fs.renameSync(path.join(staging,'apps/journal/amy-journal-final-fix.js'),path.join(staging,'apps/journal/amy-journal-core.js'));
    fs.copyFileSync(path.join(template,'pwa-overlays/journal-enhancement-loader.js'),path.join(staging,'apps/journal/amy-journal-final-fix.js'));
  }
  fs.copyFileSync(path.join(template,'pwa-overlays/academy-auth.js'),path.join(staging,'apps/academy/assets/js/auth.js'));
  // Use the base-bearing root and a working assets/index.html for return routes.
  const home=isolatePersonalStorage(read(path.join(src,'index.html')));
  for(const file of walk(staging).filter(x=>x.endsWith('.html'))){
    const finalPath=path.join(root,'assets',path.relative(staging,file));
    const prefix=path.relative(path.dirname(finalPath),root).split(path.sep).join('/')+'/';
    const html=read(file);
    if(!/<head(?:\s[^>]*?)?>/i.test(html))continue; // HTML snippets, not navigation pages
    write(file,overlayHtml(html,prefix,{home:path.relative(staging,file)==='index.html'}));
  }
  const rootHtml=overlayHtml(home,'../',{home:true,base:true});
  write(path.join(staging,'amyfx-source.json'),JSON.stringify({repository:'suhaimitoamy/Amy-fx-pro',branch,commit:sha,version:name,versionCode:Number(code),academyChapters:chapterCount,strategy:'pro-parity-with-pwa-runtime-overlay'},null,2)+'\n');
  write(path.join(temp,'index.html'),rootHtml);
  const worker=path.join(temp,'service-worker.js');
  const publicFiles=walk(temp).map(f=>path.relative(temp,f).split(path.sep).map(encodeURIComponent).join('/'))
    .filter(f=>/\.(html|css|js|mjs|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|otf|json|txt|pine|webmanifest)$/i.test(f))
    .filter(f=>!['service-worker.js','update.json','assets/amyfx-source.json'].includes(f)).sort();
  write(worker,read(worker)
    .replace(/const VERSION = ['"][^'"]+['"];/,`const VERSION = 'amyfx-${sha.slice(0,12)}-pro-pwa-v3';`)
    .replace('const PUBLIC_FILES = [];','const PUBLIC_FILES = '+JSON.stringify(publicFiles)+';'));
  const manifest={version:name,versionCode:Number(code),platform:'pwa',sourceCommit:sha,updateChannel:'service-worker'};
  write(path.join(temp,'update.json'),JSON.stringify(manifest,null,2)+'\n');
  // Replace only a generated output, and only after the complete new build is ready.
  write(path.join(temp,'.amyfx-pwa-build'),sha+'\n'); // local publication marker; remove from deployed artifacts.
  if(fs.existsSync(root)){
    if(fs.lstatSync(root).isSymbolicLink()||!fs.existsSync(path.join(root,'.amyfx-pwa-build')))throw Error('Refusing to replace non-generated output');
    fs.rmSync(root,{recursive:true,force:true});
  }
  fs.mkdirSync(path.dirname(root),{recursive:true});fs.renameSync(temp,root);
  console.log(`Pro ${name} ${sha} synchronized: ${tracked.length-1} tracked assets, ${chapterCount} Academy chapters; PWA overlays retained.`);
}catch(error){fs.rmSync(temp,{recursive:true,force:true});throw error}
