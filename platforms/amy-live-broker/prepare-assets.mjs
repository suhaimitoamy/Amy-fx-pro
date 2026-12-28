import {mkdirSync,copyFileSync} from 'node:fs';
const base=new URL('./assets/',import.meta.url);mkdirSync(base,{recursive:true});
for(const file of ['amy-live-verify.html','amy-live-verify.js'])copyFileSync(new URL('../../public/'+file,import.meta.url),new URL(file,base));
