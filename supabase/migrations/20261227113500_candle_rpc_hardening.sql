-- Staged only. Before applying, save pg_get_functiondef(...) and ACL privately.
-- Read-only audit found cron job 7 (postgres, */3 * * * *) includes this RPC
-- and other statements; preserve that job and its schedule. Do not disable it
-- wholesale. No storage/candles, trigger, RLS, or unrelated function changes.
BEGIN;
REVOKE EXECUTE ON FUNCTION public.amyfx_refresh_daily_weekly_from_h1()
  FROM PUBLIC, anon, authenticated, service_role;

-- Preserve return type and identity so existing owner-run jobs do not fail;
-- retired because the UTC fixed-count calculation is not session-safe.
CREATE OR REPLACE FUNCTION public.amyfx_refresh_daily_weekly_from_h1()
RETURNS jsonb
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT jsonb_build_object('status', 'retired', 'writes', 0,
    'reason', 'Legacy UTC aggregation disabled; comparison only');
$$;
REVOKE EXECUTE ON FUNCTION public.amyfx_refresh_daily_weekly_from_h1()
  FROM PUBLIC, anon, authenticated, service_role;
COMMIT;
