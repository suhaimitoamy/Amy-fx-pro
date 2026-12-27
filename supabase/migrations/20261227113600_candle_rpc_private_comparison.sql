-- Comparison only. Caller must supply an authoritative, verified market
-- calendar for every NY trading date requested, including holidays/early close.
-- Calendar entry: {"verified":true,"source":"broker/calendar/revision",
--                  "expected_open_times":[<UTC epoch seconds>, ...]}
-- Explicit verified [] represents a closed day. Absent/invalid = unverified.
-- Source/verified flags attest the caller's verification, NOT independently
-- verified by this function. Calendar must match the specific H1 feed.
BEGIN;
CREATE SCHEMA IF NOT EXISTS amyfx_candle_audit_private;
REVOKE ALL ON SCHEMA amyfx_candle_audit_private FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION amyfx_candle_audit_private.compare_h1_sessions(
  p_symbol text, p_first_day date, p_last_day date, p_calendar jsonb
)
RETURNS TABLE (
  timeframe text, trading_day date, session_start timestamptz,
  session_end timestamptz, status text, expected_count bigint,
  observed_count bigint, missing_open_times bigint[], unexpected_open_times bigint[],
  open_price double precision, high_price double precision,
  low_price double precision, close_price double precision, volume_tick numeric
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
WITH days AS (
  SELECT d::date AS day,
    ((d::date - 1 + time '17:00') AT TIME ZONE 'America/New_York') AS start_at,
    ((d::date + time '17:00') AT TIME ZONE 'America/New_York') AS end_at,
    p_calendar -> to_char(d::date, 'YYYY-MM-DD') AS cal
  FROM generate_series(p_first_day::timestamp,
    CASE WHEN p_last_day-p_first_day BETWEEN 0 AND 370 THEN p_last_day::timestamp END,
    interval '1 day') AS d
  WHERE extract(isodow FROM d) BETWEEN 1 AND 5
    AND p_first_day <= p_last_day AND p_last_day - p_first_day <= 370
), cal_items AS (
  SELECT d.*,
    CASE WHEN jsonb_typeof(d.cal -> 'expected_open_times') = 'array'
         THEN d.cal -> 'expected_open_times' ELSE '[]'::jsonb END AS opens
  FROM days d
), expected_raw AS (
  SELECT c.day, CASE WHEN jsonb_typeof(j.v) = 'number'
      AND j.v::text ~ '^[0-9]{1,12}$' THEN j.v::text::bigint END AS t
  FROM cal_items c CROSS JOIN LATERAL jsonb_array_elements(c.opens) j(v)
), calendar_checked AS (
  SELECT c.*, (
    c.cal -> 'verified' = 'true'::jsonb
    AND jsonb_typeof(c.cal -> 'source') = 'string'
    AND nullif(btrim(c.cal ->> 'source'), '') IS NOT NULL
    AND jsonb_typeof(c.cal -> 'expected_open_times') = 'array'
    AND NOT EXISTS (
      SELECT 1 FROM expected_raw e WHERE e.day = c.day AND (
        e.t IS NULL OR e.t % 3600 <> 0
        OR e.t < extract(epoch FROM c.start_at)
        OR e.t + 3600 > extract(epoch FROM c.end_at)
      )
    )
    AND NOT EXISTS (
      SELECT 1 FROM expected_raw e WHERE e.day = c.day
      GROUP BY e.t HAVING count(*) <> 1
    )
  ) IS TRUE AS verified
  FROM cal_items c
), expected AS (
  SELECT r.day, r.t FROM expected_raw r
  JOIN calendar_checked c USING (day) WHERE c.verified
), seen AS (
  SELECT c.day, h.open_time AS t, h.close_time AS end_t,
    h.open AS o, h.high AS hi, h.low AS lo, h.close AS cl, h.volume_tick AS vol,
    (h.is_closed IS TRUE AND h.close_time = h.open_time + 3600
      AND h.open IS NOT NULL AND h.high IS NOT NULL
      AND h.low IS NOT NULL AND h.close IS NOT NULL
      AND h.open::text NOT IN ('NaN','Infinity','-Infinity')
      AND h.high::text NOT IN ('NaN','Infinity','-Infinity')
      AND h.low::text NOT IN ('NaN','Infinity','-Infinity')
      AND h.close::text NOT IN ('NaN','Infinity','-Infinity')
      AND h.high >= greatest(h.open,h.close,h.low)
      AND h.low <= least(h.open,h.close,h.high)) AS good
  FROM calendar_checked c JOIN public.candles h
    ON h.symbol = p_symbol AND h.timeframe = 'H1'
    AND h.open_time >= extract(epoch FROM c.start_at)::bigint
    AND h.open_time < extract(epoch FROM c.end_at)::bigint
  WHERE c.verified
), valid_seen AS (
  SELECT s.day,s.t FROM seen s
  GROUP BY s.day,s.t HAVING count(*) = 1 AND bool_and(s.good) IS TRUE
), daily_summary AS (
  SELECT c.day,c.start_at,c.end_at,c.verified,
    (SELECT count(*) FROM expected e WHERE e.day=c.day) AS exp,
    (SELECT count(*) FROM seen s WHERE s.day=c.day) AS obs,
    ARRAY(SELECT e.t FROM expected e WHERE e.day=c.day
      AND NOT EXISTS(SELECT 1 FROM valid_seen v WHERE v.day=e.day AND v.t=e.t) ORDER BY e.t) AS missing,
    ARRAY(SELECT DISTINCT s.t FROM seen s WHERE s.day=c.day
      AND NOT EXISTS(SELECT 1 FROM expected e WHERE e.day=s.day AND e.t=s.t) ORDER BY s.t) AS extra
  FROM calendar_checked c
), daily AS (
  SELECT a.*,
    CASE WHEN NOT a.verified THEN 'CALENDAR_UNVERIFIED'
      WHEN a.end_at > statement_timestamp() THEN 'NOT_FINAL'
      WHEN cardinality(a.missing)>0 OR cardinality(a.extra)>0 OR a.exp<>a.obs THEN 'INCOMPLETE'
      WHEN a.exp=0 THEN 'CLOSED'
      ELSE 'COMPLETE' END AS state,
    (SELECT s.o FROM seen s WHERE s.day=a.day ORDER BY s.t LIMIT 1) AS o,
    (SELECT max(s.hi) FROM seen s WHERE s.day=a.day) AS hi,
    (SELECT min(s.lo) FROM seen s WHERE s.day=a.day) AS lo,
    (SELECT s.cl FROM seen s WHERE s.day=a.day ORDER BY s.t DESC LIMIT 1) AS cl,
    (SELECT CASE WHEN count(s.vol)=count(*) THEN sum(s.vol) END FROM seen s WHERE s.day=a.day) AS vol
  FROM daily_summary a
), weekly_summary AS (
  SELECT date_trunc('week', d.day::timestamp)::date AS week_day,
    CASE WHEN count(*)<>5 OR bool_or(d.state='CALENDAR_UNVERIFIED') THEN 'CALENDAR_UNVERIFIED'
      WHEN bool_or(d.state='NOT_FINAL') THEN 'NOT_FINAL'
      WHEN bool_or(d.state='INCOMPLETE') THEN 'INCOMPLETE'
      WHEN bool_and(d.state='CLOSED') THEN 'CLOSED'
      ELSE 'COMPLETE' END AS state,
    sum(d.exp)::bigint AS exp,sum(d.obs)::bigint AS obs,
    (array_agg(d.o ORDER BY d.day) FILTER (WHERE d.state='COMPLETE'))[1] AS o,
    max(d.hi) FILTER (WHERE d.state='COMPLETE') AS hi,
    min(d.lo) FILTER (WHERE d.state='COMPLETE') AS lo,
    (array_agg(d.cl ORDER BY d.day DESC) FILTER (WHERE d.state='COMPLETE'))[1] AS cl,
    CASE WHEN count(d.vol) FILTER (WHERE d.state='COMPLETE') =
              count(*) FILTER (WHERE d.state='COMPLETE')
         THEN sum(d.vol) FILTER (WHERE d.state='COMPLETE') END AS vol
  FROM daily d GROUP BY 1
), all_rows AS (
  SELECT 'D1'::text AS tf,d.day,d.start_at,d.end_at,d.state,d.exp,d.obs,d.missing,d.extra,
    d.o,d.hi,d.lo,d.cl,d.vol FROM daily d
  UNION ALL
  SELECT 'W1',w.week_day,
    ((w.week_day-1 + time '17:00') AT TIME ZONE 'America/New_York'),
    ((w.week_day+4 + time '17:00') AT TIME ZONE 'America/New_York'),
    w.state,w.exp,w.obs,
    ARRAY(SELECT m FROM daily d CROSS JOIN LATERAL unnest(d.missing) m
      WHERE d.day BETWEEN w.week_day AND w.week_day+4 ORDER BY m),
    ARRAY(SELECT m FROM daily d CROSS JOIN LATERAL unnest(d.extra) m
      WHERE d.day BETWEEN w.week_day AND w.week_day+4 ORDER BY m),
    w.o,w.hi,w.lo,w.cl,w.vol FROM weekly_summary w
)
SELECT a.tf,a.day,a.start_at,a.end_at,a.state,
  CASE WHEN a.state<>'CALENDAR_UNVERIFIED' THEN a.exp END,
  CASE WHEN a.state<>'CALENDAR_UNVERIFIED' THEN a.obs END,
  CASE WHEN a.state<>'CALENDAR_UNVERIFIED' THEN a.missing END,
  CASE WHEN a.state<>'CALENDAR_UNVERIFIED' THEN a.extra END,
  CASE WHEN a.state='COMPLETE' THEN a.o END,
  CASE WHEN a.state='COMPLETE' THEN a.hi END,
  CASE WHEN a.state='COMPLETE' THEN a.lo END,
  CASE WHEN a.state='COMPLETE' THEN a.cl END,
  CASE WHEN a.state='COMPLETE' THEN a.vol END
FROM all_rows a ORDER BY a.day,a.tf;
$$;
REVOKE EXECUTE ON FUNCTION amyfx_candle_audit_private.compare_h1_sessions(text,date,date,jsonb)
  FROM PUBLIC, anon, authenticated, service_role;
COMMIT;
