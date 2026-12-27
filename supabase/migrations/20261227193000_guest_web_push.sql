-- Public-news guest installations. No browser role may read or write these rows directly.
create table public.guest_push_installations (
  id uuid primary key,
  key_fingerprint text not null,
  created_at timestamptz not null default now()
);
create table public.guest_push_nonces (
  nonce uuid primary key,
  installation_id uuid not null references public.guest_push_installations(id) on delete cascade,
  action text not null check(action in ('register','preferences','revoke')),
  ip_hash text not null,
  created_at timestamptz not null default now(),
  consumed_at timestamptz
);
create index guest_nonces_installation_time on public.guest_push_nonces (installation_id,created_at);
create index guest_nonces_ip_time on public.guest_push_nonces (ip_hash,created_at);
create index guest_nonces_time on public.guest_push_nonces (created_at);
create table public.guest_web_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  installation_id uuid not null references public.guest_push_installations(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null, auth text not null,
  expiration_time bigint,
  enabled boolean not null default true,
  failure_count integer not null default 0,
  last_error text,
  last_seen_at timestamptz not null default now()
);
create unique index guest_one_active_endpoint on public.guest_web_push_subscriptions(installation_id) where enabled;
create table public.guest_web_push_logs (
  news_id bigint not null,
  subscription_id uuid not null references public.guest_web_push_subscriptions(id) on delete cascade,
  status text not null check(status in ('claimed','sent','failed')),
  error text,
  updated_at timestamptz not null default now(),
  primary key(news_id,subscription_id)
);
alter table public.guest_push_installations enable row level security;
alter table public.guest_push_nonces enable row level security;
alter table public.guest_web_push_subscriptions enable row level security;
alter table public.guest_web_push_logs enable row level security;
revoke all on public.guest_push_installations,public.guest_push_nonces,public.guest_web_push_subscriptions,public.guest_web_push_logs from public,anon,authenticated;
grant select,insert,update,delete on public.guest_push_installations,public.guest_push_nonces,public.guest_web_push_subscriptions,public.guest_web_push_logs to service_role;
create function public.guest_push_issue_challenge(p_installation uuid,p_key text,p_nonce uuid,p_action text,p_ip text) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare existing text;
begin
  perform pg_advisory_xact_lock(hashtextextended('guest-push-global',0));
  delete from guest_push_nonces where created_at<now()-interval '1 hour';
  delete from guest_push_installations i where i.created_at<now()-interval '1 day' and not exists(select 1 from guest_web_push_subscriptions s where s.installation_id=i.id) and not exists(select 1 from guest_push_nonces n where n.installation_id=i.id);
  if (select count(*) from guest_push_nonces)>=5000 or (select count(*) from guest_push_nonces where ip_hash=p_ip)>=100 or (select count(*) from guest_push_nonces where installation_id=p_installation)>=20 then return 'rate_limited'; end if;
  select key_fingerprint into existing from guest_push_installations where id=p_installation;
  if existing is not null and existing<>p_key then return 'ownership_conflict'; end if;
  if existing is null then
    if p_action<>'register' or (select count(*) from guest_push_installations)>=20000 then return 'installation_unavailable'; end if;
    insert into guest_push_installations(id,key_fingerprint) values(p_installation,p_key);
  end if;
  insert into guest_push_nonces(nonce,installation_id,action,ip_hash) values(p_nonce,p_installation,p_action,p_ip);
  return 'ok';
end $$;
create function public.guest_push_apply(p_installation uuid,p_key text,p_nonce uuid,p_action text,p_endpoint text,p_p256dh text,p_auth text,p_expiration bigint,p_enabled boolean) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare owner_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_endpoint,0));
  perform 1 from guest_push_installations where id=p_installation and key_fingerprint=p_key for update;
  if not found then return 'ownership_conflict'; end if;
  update guest_push_nonces set consumed_at=now() where nonce=p_nonce and installation_id=p_installation and action=p_action and consumed_at is null and created_at>now()-interval '2 minutes';
  if not found then return 'invalid_or_used_nonce'; end if;
  select installation_id into owner_id from guest_web_push_subscriptions where endpoint=p_endpoint;
  if owner_id is not null and owner_id<>p_installation then return 'ownership_conflict'; end if;
  if p_action='revoke' then
    update guest_web_push_subscriptions set enabled=false,last_seen_at=now() where installation_id=p_installation;
    return 'ok';
  end if;
  if exists(select 1 from web_push_subscriptions where endpoint=p_endpoint) then return 'member_endpoint_conflict'; end if;
  if p_action='preferences' then
    if owner_id is null then return 'subscription_not_found'; end if;
    if p_enabled then update guest_web_push_subscriptions set enabled=false where installation_id=p_installation and endpoint<>p_endpoint; end if;
    update guest_web_push_subscriptions set enabled=p_enabled,last_seen_at=now() where installation_id=p_installation and endpoint=p_endpoint;
    return 'ok';
  end if;
  if p_action<>'register' then return 'invalid_action'; end if;
  if owner_id is null and (select count(*) from guest_web_push_subscriptions where installation_id=p_installation)>=20 then return 'rate_limited'; end if;
  update guest_web_push_subscriptions set enabled=false where installation_id=p_installation and endpoint<>p_endpoint;
  insert into guest_web_push_subscriptions(installation_id,endpoint,p256dh,auth,expiration_time,enabled)
  values(p_installation,p_endpoint,p_p256dh,p_auth,p_expiration,true)
  on conflict(endpoint) do update set p256dh=excluded.p256dh,auth=excluded.auth,expiration_time=excluded.expiration_time,enabled=true,failure_count=0,last_error=null,last_seen_at=now()
  where guest_web_push_subscriptions.installation_id=p_installation;
  return 'ok';
end $$;
create function public.prevent_web_push_member_takeover() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.endpoint,0));
  if tg_op='UPDATE' and old.user_id<>new.user_id then raise exception 'web_push_endpoint_owned' using errcode='23505'; end if;
  if exists(select 1 from guest_web_push_subscriptions where endpoint=new.endpoint and enabled) then raise exception 'guest_web_push_endpoint_owned' using errcode='23505'; end if;
  return new;
end $$;
create trigger web_push_member_endpoint_guard before insert or update of endpoint,user_id on public.web_push_subscriptions for each row execute function public.prevent_web_push_member_takeover();
revoke all on function public.guest_push_issue_challenge(uuid,text,uuid,text,text),public.guest_push_apply(uuid,text,uuid,text,text,text,text,bigint,boolean),public.prevent_web_push_member_takeover() from public,anon,authenticated;
grant execute on function public.guest_push_issue_challenge(uuid,text,uuid,text,text),public.guest_push_apply(uuid,text,uuid,text,text,text,text,bigint,boolean),public.prevent_web_push_member_takeover() to service_role;
