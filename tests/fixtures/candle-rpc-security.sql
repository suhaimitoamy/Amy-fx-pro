-- Run ONLY on a disposable, empty PostgreSQL database as its owner:
-- psql -v ON_ERROR_STOP=1 -d <disposable_database> -f tests/fixtures/candle-rpc-security.sql
-- Creates synthetic roles/table/function. Never run against Supabase production.
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role;
CREATE TABLE public.candles (
 symbol text, timeframe text, open_time bigint, close_time bigint,
 open double precision, high double precision, low double precision,
 close double precision, volume_tick bigint, is_closed boolean
);
CREATE FUNCTION public.amyfx_refresh_daily_weekly_from_h1()
RETURNS jsonb LANGUAGE sql SECURITY DEFINER AS $$ SELECT '{}'::jsonb $$;
GRANT EXECUTE ON FUNCTION public.amyfx_refresh_daily_weekly_from_h1()
TO anon, authenticated, service_role;
\ir ../../supabase/migrations/20261227113500_candle_rpc_hardening.sql
\ir ../../supabase/migrations/20261227113600_candle_rpc_private_comparison.sql
DO $$
DECLARE cal jsonb; start_epoch bigint; r record; initial_rows bigint;
BEGIN
  IF has_function_privilege('anon','public.amyfx_refresh_daily_weekly_from_h1()','EXECUTE')
    OR has_function_privilege('authenticated','public.amyfx_refresh_daily_weekly_from_h1()','EXECUTE')
    OR has_function_privilege('service_role','public.amyfx_refresh_daily_weekly_from_h1()','EXECUTE')
    OR has_schema_privilege('anon','amyfx_candle_audit_private','USAGE')
    OR has_schema_privilege('authenticated','amyfx_candle_audit_private','USAGE')
    OR has_schema_privilege('service_role','amyfx_candle_audit_private','USAGE') THEN
    RAISE EXCEPTION 'Role access not revoked';
  END IF;
  IF public.amyfx_refresh_daily_weekly_from_h1()->>'status' <> 'retired' THEN
    RAISE EXCEPTION 'Legacy function remains operative';
  END IF;
  start_epoch := extract(epoch FROM timestamptz '2026-01-04 22:00:00+00');
  cal := jsonb_build_object('2026-01-05',jsonb_build_object(
    'verified',true,'source','synthetic early-close calendar',
    'expected_open_times',jsonb_build_array(start_epoch,start_epoch+3600)),
    '2026-01-06','{"verified":true,"source":"fixture holiday","expected_open_times":[]}'::jsonb,
    '2026-01-07','{"verified":true,"source":"fixture holiday","expected_open_times":[]}'::jsonb,
    '2026-01-08','{"verified":true,"source":"fixture holiday","expected_open_times":[]}'::jsonb,
    '2026-01-09','{"verified":true,"source":"fixture holiday","expected_open_times":[]}'::jsonb);
  INSERT INTO public.candles VALUES
    ('XAU/USD','H1',start_epoch,start_epoch+3600,100,110,90,105,4,true),
    ('XAU/USD','H1',start_epoch+3600,start_epoch+7200,105,115,101,112,6,true);
  SELECT count(*) INTO initial_rows FROM public.candles;
  SELECT * INTO r FROM amyfx_candle_audit_private.compare_h1_sessions(
    'XAU/USD','2026-01-05','2026-01-09',cal) WHERE timeframe='W1';
  IF r.status IS DISTINCT FROM 'COMPLETE' OR r.open_price IS DISTINCT FROM 100.0
    OR r.high_price IS DISTINCT FROM 115.0 OR r.low_price IS DISTINCT FROM 90.0
    OR r.close_price IS DISTINCT FROM 112.0 OR r.volume_tick IS DISTINCT FROM 10.0
    OR r.session_start IS DISTINCT FROM timestamptz '2026-01-04 22:00:00+00'
    OR r.session_end IS DISTINCT FROM timestamptz '2026-01-09 22:00:00+00' THEN
    RAISE EXCEPTION 'Weekly aggregate mismatch: %',r;
  END IF;
  SELECT * INTO r FROM amyfx_candle_audit_private.compare_h1_sessions(
    'XAU/USD','2026-01-05','2026-01-09',cal-'2026-01-09') WHERE timeframe='W1';
  IF r.status IS DISTINCT FROM 'CALENDAR_UNVERIFIED' OR r.open_price IS NOT NULL THEN
    RAISE EXCEPTION 'Unverified calendar promoted incorrectly';
  END IF;
  SELECT * INTO r FROM amyfx_candle_audit_private.compare_h1_sessions(
    'XAU/USD','2026-03-09','2026-03-09','{}') WHERE timeframe='D1';
  IF r.session_start IS DISTINCT FROM timestamptz '2026-03-08 21:00:00+00'
    OR r.status IS DISTINCT FROM 'CALENDAR_UNVERIFIED' THEN
    RAISE EXCEPTION 'DST boundary mismatch';
  END IF;
  IF (SELECT count(*) FROM public.candles) <> initial_rows THEN
    RAISE EXCEPTION 'Comparison mutated candles';
  END IF;
  -- Missing, invalid, duplicate and unexpected interval checks:
  UPDATE public.candles SET is_closed=false WHERE open_time=start_epoch;
  SELECT * INTO r FROM amyfx_candle_audit_private.compare_h1_sessions(
    'XAU/USD','2026-01-05','2026-01-09',cal) WHERE timeframe='D1' AND trading_day='2026-01-05';
  IF r.status IS DISTINCT FROM 'INCOMPLETE' OR r.missing_open_times IS DISTINCT FROM ARRAY[start_epoch]
    OR r.close_price IS NOT NULL THEN RAISE EXCEPTION 'Invalid interval promoted'; END IF;
  INSERT INTO public.candles VALUES
    ('XAU/USD','H1',start_epoch+7200,start_epoch+10800,100,110,90,105,4,true);
  SELECT * INTO r FROM amyfx_candle_audit_private.compare_h1_sessions(
    'XAU/USD','2026-01-05','2026-01-09',cal) WHERE timeframe='D1' AND trading_day='2026-01-05';
  IF r.status IS DISTINCT FROM 'INCOMPLETE' OR r.unexpected_open_times IS DISTINCT FROM ARRAY[start_epoch+7200] THEN
    RAISE EXCEPTION 'Unexpected interval promoted';
  END IF;
END $$;
