import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('Mentor returns real substantive teaching content not merely chapter objective',()=>{
 const src=readFileSync(new URL('../app/src/main/assets/apps/shared/amy-gemini-live-bridge.js',import.meta.url),'utf8');
 const start=src.indexOf('  function publicChapterExcerpt('),end=src.indexOf('  let publicMarketReaderPromise=',start);
 assert.ok(start>=0&&end>start);
 const excerpt=vm.runInNewContext(src.slice(start,end)+'\npublicChapterExcerpt');
 const chapter={parts:[{text:'> Learning goal.'},{text:'## Explanation\n\nThis is teaching content.\n!chart 1/2/3/4'},{text:'## Example\n\nA concrete example.'}]};
 const read=excerpt(chapter,2500);
 assert.match(read,/Learning goal/);assert.match(read,/This is teaching content/);assert.match(read,/A concrete example/);assert.doesNotMatch(read,/!chart|##/);
 assert.match(src,/publicChapterExcerpt\(chapter,2500\)/);
 assert.match(src,/publicChapterExcerpt\(chapter,1800\)/);
});
