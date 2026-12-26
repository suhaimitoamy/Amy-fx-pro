import fs from 'node:fs';
import path from 'node:path';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/alpharesin/parser.js';
const source=process.argv[2];
if(!source)throw Error('node tools/pine-compatibility.mjs /path/to/reference [bars.json] [minutes.json]');
const bars=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])):Array.from({length:160},(_,i)=>{
  const close=2500+Math.sin(i*.2)*8+i*.05;
  return {time:1736121600+i*300,open:close-.1,high:close+1,low:close-1,close,volume:100};
});
if(fs.existsSync('app/src/main/assets/apps/academy/trading-practice/assets/js/pine-runtime.js'))
  await import('../app/src/main/assets/apps/academy/trading-practice/assets/js/pine-runtime.js');
const minutes=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4])):null;
const report=[];
for(const file of fs.readdirSync(source,{recursive:true}).sort()){
  const name=path.join(source,file);
  if(file.startsWith('.git/')||!fs.statSync(name).isFile()||/\.(jpg|png|zip|pdf)$/i.test(file))continue;
  const src=fs.readFileSync(name,'utf8');
  const match=src.match(/^\s*(indicator|study|strategy|library)\s*\(/m);
  if(!match)continue;
  const text=src.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*$/gm,' ');
  const unique=pattern=>[...new Set([...text.matchAll(pattern)].map(m=>m[1]))].sort();
  const row={file,type:match[1],version:src.match(/\/\/@version\s*=\s*(\d+)/)?.[1],
    namespaces:unique(/\b([A-Za-z_]\w*)\.[A-Za-z_]/g),calls:unique(/\b([\w.]+)\s*\(/g),imports:unique(/^\s*import\s+(\S+)/gm)};
  report.push(row);
  try{
    const ast=parsePine(src);
    const calls=new Set(),namespaces=new Set();
    const dotted=n=>n.kind==='Ident'?n.name:n.kind==='Member'?dotted(n.object)+'.'+n.name:'';
    function inspect(n){
      if(!n||typeof n!=='object')return;
      if(n.kind==='Call')calls.add(dotted(n.callee));
      if(n.kind==='Member'&&n.object.kind==='Ident')namespaces.add(n.object.name);
      for(const value of Object.values(n))inspect(value);
    }
    inspect(ast);
    row.calls=[...calls].filter(Boolean).sort();
    row.namespaces=[...namespaces].sort();
    row.parsed=true;
    if(globalThis.AmyPine&&row.type==='indicator'){
      const out=AmyPine.run({source:src,bars,step:300,minutes,cutoff:bars.at(-1).time+240});
      row.outputs=out.lines.length+out.objects.length;
      row.warnings=out.warnings;
    }
  }catch(e){row.error=e.message}
}
console.log(JSON.stringify(report,null,2));
