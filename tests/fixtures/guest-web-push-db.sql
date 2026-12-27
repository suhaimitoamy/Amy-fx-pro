-- Disposable PostgreSQL database only; fixture uses synthetic identifiers and no sends.
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role BYPASSRLS;
CREATE TABLE public.web_push_subscriptions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null, endpoint text unique not null,
 enabled boolean default true
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.web_push_subscriptions TO service_role;
\ir ../../supabase/migrations/20261227193000_guest_web_push.sql
DO $$
BEGIN
 IF has_table_privilege('anon','public.guest_web_push_subscriptions','SELECT')
 OR has_table_privilege('authenticated','public.guest_web_push_subscriptions','INSERT')
 OR has_function_privilege('anon','public.guest_push_issue_challenge(uuid,text,uuid,text,text)','EXECUTE')
 OR has_function_privilege('authenticated','public.guest_push_apply(uuid,text,uuid,text,text,text,text,bigint,boolean)','EXECUTE')
 THEN RAISE EXCEPTION 'Guest tables/RPCs publicly accessible'; END IF;
END $$;
SET ROLE service_role;
DO $$
DECLARE a uuid:='11111111-1111-4111-8111-111111111111';
 b uuid:='22222222-2222-4222-8222-222222222222';
 n uuid:='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 m uuid:='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 r uuid:='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
 z uuid:='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
 endpoint text:='https://fcm.googleapis.com/fcm/send/test-fixture';
BEGIN
 IF public.guest_push_issue_challenge(a,'fingerprint-a',n,'register','fixture-ip-a') <> 'ok' THEN RAISE EXCEPTION 'Challenge A'; END IF;
 IF public.guest_push_apply(a,'fingerprint-a',n,'register',endpoint,'fixture-p','fixture-a',null,true) <> 'ok' THEN RAISE EXCEPTION 'Register A'; END IF;
 IF public.guest_push_apply(a,'fingerprint-a',n,'register',endpoint,'fixture-p','fixture-a',null,true) <> 'invalid_or_used_nonce' THEN RAISE EXCEPTION 'Nonce replay'; END IF;
 IF public.guest_push_issue_challenge(a,'fingerprint-b',m,'register','fixture-ip-b') <> 'ownership_conflict' THEN RAISE EXCEPTION 'Identity takeover'; END IF;
 IF public.guest_push_issue_challenge(b,'fingerprint-b',m,'register','fixture-ip-b') <> 'ok' THEN RAISE EXCEPTION 'Challenge B'; END IF;
 IF public.guest_push_apply(b,'fingerprint-b',m,'register',endpoint,'fixture-p','fixture-a',null,true) <> 'ownership_conflict' THEN RAISE EXCEPTION 'Endpoint takeover'; END IF;
 BEGIN
  INSERT INTO public.web_push_subscriptions(user_id,endpoint) VALUES(b,endpoint);
  RAISE EXCEPTION 'Guest to member takeover not blocked';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 IF public.guest_push_issue_challenge(a,'fingerprint-a',r,'revoke','fixture-ip-a') <> 'ok' THEN RAISE EXCEPTION 'Challenge revoke'; END IF;
 IF public.guest_push_apply(a,'fingerprint-a',r,'revoke',endpoint,'','',null,false) <> 'ok' THEN RAISE EXCEPTION 'Revoke failed'; END IF;
 IF EXISTS(SELECT 1 FROM public.guest_web_push_subscriptions WHERE guest_web_push_subscriptions.endpoint='https://fcm.googleapis.com/fcm/send/test-fixture' AND enabled) THEN RAISE EXCEPTION 'Guest still active'; END IF;
 INSERT INTO public.web_push_subscriptions(user_id,endpoint) VALUES(b,endpoint);
 IF public.guest_push_issue_challenge(a,'fingerprint-a',z,'register','fixture-ip-a') <> 'ok' THEN RAISE EXCEPTION 'Challenge second'; END IF;
 IF public.guest_push_apply(a,'fingerprint-a',z,'register',endpoint,'fixture-p','fixture-a',null,true) <> 'member_endpoint_conflict' THEN RAISE EXCEPTION 'Member to guest takeover'; END IF;
 BEGIN
   UPDATE public.web_push_subscriptions SET user_id=a WHERE user_id=b;
   RAISE EXCEPTION 'Cross-member takeover not blocked';
 EXCEPTION WHEN unique_violation THEN NULL; END;
END $$;
RESET ROLE;
