import test from 'node:test';
import assert from 'node:assert/strict';
import { readCalendar, describeAgenda, calendarUrl, refreshCalendar, CACHE_KEY } from '../app/src/main/assets/home-calendar.js';
const now=Date.parse('2026-12-27T12:00:00Z');
const event=(title,date,impact='high',country='USD')=>({title,date,impact:impact.toLowerCase(),country,timeMode:'exact',source:'biquote'});
function storage(initial){const values=new Map(initial?[[CACHE_KEY,JSON.stringify({...initial,source:'biquote',calendarFreshnessPolicy:'network-only-v2',coverageStart:now-86400000,coverageEnd:now+8*86400000,fetchedAt:initial.savedAt})]]:[]);return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};}
test('home calendar chooses verified high-impact USD event days away, formats WITA even on weekend',()=>{
  const cache=readCalendar(storage({savedAt:now,events:[event('CPI Unknown','2026-12-28T14:00:00Z',''),event('EUR CPI','2026-12-28T14:00:00Z','High','EUR'),{...event('Invalid','2026-12-28T14:00:00'),timeMode:'tentative'},event('FOMC Statement','2026-12-30T14:00:00-05:00')]}));
  const agenda=describeAgenda(cache,now);
  assert.equal(agenda.title,'USD · FOMC Statement'); assert.match(agenda.detail,/03[.:]00 WITA/);assert.match(agenda.detail,/31 Des/);assert.equal(agenda.lock,false);
});
test('agenda changes after news lock expiration; stale/error never say safe',()=>{
  const first=event('CPI','2026-12-27T12:05:00Z'),next=event('FOMC','2026-12-29T12:00:00Z');
  const c=readCalendar(storage({savedAt:now,events:[first,next]}));
  assert.match(describeAgenda(c,now).title,/News Lock · USD · CPI/);
  assert.equal(describeAgenda(c,now+36*60_000).title,'USD · FOMC');
  assert.match(describeAgenda(c,now+36*60_000).detail,/belum diperbarui/);
  assert.equal(describeAgenda(null,now,'failed').title,'Kalender tidak tersedia');
  assert.equal(describeAgenda({source:'biquote',calendarFreshnessPolicy:'network-only-v2',coverageStart:now-86400000,coverageEnd:now+86400000,events:[],fetchedAt:now},now).title,'Belum ada agenda penting dalam data tersedia');
});
test('local versus Pages endpoint and shared cache avoid unnecessary requests',async()=>{
  assert.equal(calendarUrl('localhost',now),calendarUrl('suhaimitoamy.github.io',now));assert.match(calendarUrl('localhost',now),/^https:\/\/biquote\.io\/api\/calendar\?/);
  const {resetBiquoteIntelForTests}=await import('../app/src/main/assets/apps/shared/biquote-intel.js');resetBiquoteIntelForTests();
  const local=storage(), payload=[{id:'a:1',eventId:'a:2',name:'CPI',time:'2026-12-30T12:00:00Z',countryCode:'US',importance:'high',timeMode:'exact',source:'biquote'}];let hits=0;
  const fetcher=async()=>({ok:true,json:async()=>{hits++;return payload;}});
  const [a,b]=await Promise.all([refreshCalendar(local,'suhaimitoamy.github.io',fetcher,now),refreshCalendar(local,'suhaimitoamy.github.io',fetcher,now)]);
  assert.equal(hits,1);assert.equal(a.cache.events[0].title,'CPI');assert.equal(b.cache.events[0].title,'CPI');
  await refreshCalendar(local,'suhaimitoamy.github.io',fetcher,now+5000);assert.equal(hits,1);
});
