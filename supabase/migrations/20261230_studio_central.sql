create schema if not exists studio_private;
revoke all on schema studio_private from public, anon, authenticated;
create table studio_private.config (id boolean primary key default true check(id), secret_hash text not null);
create table studio_private.accounts (id text primary key, name text not null, role text not null check(role in ('관리자','사용자')), salt text not null, hash text not null, must_change boolean not null default true);
create table studio_private.sessions (hash text primary key, account_id text not null references studio_private.accounts(id) on delete cascade, expires_at timestamptz not null);
create table studio_private.attempts (id text primary key, count integer not null, started timestamptz not null);
create table studio_private.workspace (id boolean primary key default true check(id), version integer not null default 0, data jsonb, updated_at timestamptz, updated_by text);
insert into studio_private.workspace(id) values(true);
create table studio_private.audit (id bigint generated always as identity primary key, actor text not null, action text not null, target text, at timestamptz not null default now());
alter table studio_private.config enable row level security;
alter table studio_private.accounts enable row level security;
alter table studio_private.sessions enable row level security;
alter table studio_private.attempts enable row level security;
alter table studio_private.workspace enable row level security;
alter table studio_private.audit enable row level security;
revoke all on all tables in schema studio_private from public, anon, authenticated;
create function studio_private.dispatch(p_secret text,p_action text,p_session text,p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a studio_private.accounts%rowtype; n integer; target text; ver integer; payload jsonb;
begin
 if not exists(select 1 from studio_private.config c where c.secret_hash=encode(extensions.digest(p_secret,'sha256'),'hex')) then return jsonb_build_object('error','forbidden','status',403); end if;
 if p_action='login_lookup' then
  target:=p->>'id';
  if target is null or target !~ '^[a-z0-9_.-]{3,32}$' then return jsonb_build_object('error','invalid_login','status',401); end if;
  insert into studio_private.attempts values(target,1,now()) on conflict(id) do update set count=case when studio_private.attempts.started<now()-interval '10 minutes' then 1 else studio_private.attempts.count+1 end, started=case when studio_private.attempts.started<now()-interval '10 minutes' then now() else studio_private.attempts.started end returning count into n;
  if n>10 then return jsonb_build_object('error','rate_limit','status',429); end if;
  select * into a from studio_private.accounts where id=target;
  if not found then return jsonb_build_object('error','invalid_login','status',401); end if;
  return to_jsonb(a);
 elsif p_action='login_issue' then
  select * into a from studio_private.accounts where id=p->>'id' and hash=p->>'hash' for update;
  if not found then return jsonb_build_object('error','invalid_login','status',401); end if;
  delete from studio_private.sessions where expires_at<now();
  insert into studio_private.sessions values(p->>'tokenHash',a.id,now()+interval '8 hours');
  delete from studio_private.attempts where id=a.id;
  insert into studio_private.audit(actor,action) values(a.id,'login');
  return jsonb_build_object('id',a.id,'name',a.name,'role',a.role,'mustChange',a.must_change);
 end if;
 select ac.* into a from studio_private.accounts ac join studio_private.sessions s on s.account_id=ac.id where s.hash=p_session and s.expires_at>now() for update of ac;
 if not found then return jsonb_build_object('error','unauthorized','status',401); end if;
 if p_action='session' then return jsonb_build_object('id',a.id,'name',a.name,'role',a.role,'mustChange',a.must_change); end if;
 if p_action='logout' then delete from studio_private.sessions where hash=p_session; return jsonb_build_object('ok',true); end if;
 if p_action='password_lookup' then return to_jsonb(a); end if;
 if p_action='password_change' then
  if a.hash<>p->>'oldHash' then return jsonb_build_object('error','invalid_login','status',401); end if;
  update studio_private.accounts set salt=p->>'salt',hash=p->>'hash',must_change=false where id=a.id;
  delete from studio_private.sessions where account_id=a.id and hash<>p_session;
  insert into studio_private.audit(actor,action) values(a.id,'password_change');
  return jsonb_build_object('id',a.id,'name',a.name,'role',a.role,'mustChange',false);
 end if;
 if a.must_change then return jsonb_build_object('error','password_change_required','status',403); end if;
 if p_action='workspace_get' then
  select jsonb_build_object('data',w.data,'version',w.version,'updatedAt',w.updated_at,'updatedBy',w.updated_by) into payload from studio_private.workspace w where w.id;
  return payload;
 elsif p_action='workspace_save' then
  if jsonb_typeof(p->'data')<>'object' then return jsonb_build_object('error','invalid_data','status',400); end if;
  update studio_private.workspace set data=p->'data',version=version+1,updated_at=now(),updated_by=a.id where id and version=(p->>'version')::integer returning version into ver;
  if not found then return jsonb_build_object('error','conflict','status',409); end if;
  insert into studio_private.audit(actor,action) values(a.id,'workspace_save');
  return jsonb_build_object('version',ver);
 end if;
 if a.role<>'관리자' then return jsonb_build_object('error','forbidden','status',403); end if;
 if p_action='accounts' then
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'role',role,'mustChange',must_change) order by id),'[]'::jsonb) into payload from studio_private.accounts; return payload;
 elsif p_action='account_create' then
  if exists(select 1 from studio_private.accounts where id=p->>'id') then return jsonb_build_object('error','duplicate','status',409); end if;
  insert into studio_private.accounts values(p->>'id',p->>'name',p->>'role',p->>'salt',p->>'hash',true);
  insert into studio_private.audit(actor,action,target) values(a.id,'account_create',p->>'id');
 elsif p_action in ('account_reset','account_delete') then
  target:=p->>'id';
  if target in ('admin',a.id) then return jsonb_build_object('error','forbidden','status',403); end if;
  if p_action='account_reset' then
   update studio_private.accounts set salt=p->>'salt',hash=p->>'hash',must_change=true where id=target;
   delete from studio_private.sessions where account_id=target;
  else delete from studio_private.accounts where id=target; end if;
  insert into studio_private.audit(actor,action,target) values(a.id,p_action,target);
 else return jsonb_build_object('error','unknown_action','status',400); end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function studio_private.dispatch(text,text,text,jsonb) from public, anon, authenticated;
-- Public invoker wrapper: private function validates the server-only secret before accessing any resource.
grant usage on schema studio_private to anon;
grant execute on function studio_private.dispatch(text,text,text,jsonb) to anon;
create function public.studio_central(p_secret text,p_action text,p_session text,p jsonb)
returns jsonb language sql security invoker set search_path = '' as $$ select studio_private.dispatch(p_secret,p_action,p_session,p) $$;
revoke all on function public.studio_central(text,text,text,jsonb) from public, authenticated;
grant execute on function public.studio_central(text,text,text,jsonb) to anon;
