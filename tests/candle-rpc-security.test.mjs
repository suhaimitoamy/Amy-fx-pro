import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const hardening = readFileSync('supabase/migrations/20261227113500_candle_rpc_hardening.sql','utf8');
const comparison = readFileSync('supabase/migrations/20261227113600_candle_rpc_private_comparison.sql','utf8');
test('legacy exact signature is revoked and retired without changing cron or candle rows', () => {
  assert.match(hardening,/REVOKE EXECUTE ON FUNCTION public\.amyfx_refresh_daily_weekly_from_h1\(\)\s+FROM PUBLIC, anon, authenticated, service_role/);
  assert.match(hardening,/RETURNS jsonb\s+LANGUAGE sql\s+SECURITY INVOKER/);
  assert.match(hardening,/'writes', 0/);
  assert.doesNotMatch(hardening,/\b(?:UPDATE|INSERT INTO|DELETE FROM|TRUNCATE|DROP)\b/i);
});
test('comparison is private, invoker-only, and never publishes partial OHLC', () => {
  assert.match(comparison,/REVOKE ALL ON SCHEMA amyfx_candle_audit_private FROM PUBLIC, anon, authenticated, service_role/);
  assert.match(comparison,/STABLE\s+SECURITY INVOKER\s+SET search_path = ''/);
  assert.match(comparison,/AND p_last_day - p_first_day <= 370/);
  assert.match(comparison,/c\.cal -> 'verified' = 'true'::jsonb/);
  assert.match(comparison,/calendar_unverified/i);
  assert.match(comparison,/cardinality\(a\.missing\)>0 OR cardinality\(a\.extra\)>0 OR a\.exp<>a\.obs/);
  assert.match(comparison,/count\(\*\)<>5/);
  assert.equal((comparison.match(/CASE WHEN a\.state='COMPLETE' THEN a\./g)||[]).length,5);
  assert.doesNotMatch(comparison,/\b(?:INSERT INTO|DELETE FROM|TRUNCATE|DROP|UPDATE)\b/i);
});
test('NY 17:00 boundary fixtures: summer and winter are different UTC hours', () => {
  const ny = new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',minute:'2-digit'});
  const time = utc => Object.fromEntries(ny.formatToParts(new Date(utc)).map(x=>[x.type,x.value]));
  for (const utc of ['2026-01-04T22:00:00Z','2026-03-08T21:00:00Z','2026-11-01T22:00:00Z','2026-12-25T22:00:00Z']) {
    assert.equal(time(utc).hour,'17');
    assert.equal(time(utc).minute,'00');
  }
  assert.match(comparison,/time '17:00'\) AT TIME ZONE 'America\/New_York'/);
});
