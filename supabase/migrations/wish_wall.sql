begin;
create schema wall;
revoke all on schema wall from public, anon, authenticated;
set local search_path = wall, pg_catalog;

create table seasons (
  year int primary key,
  opens timestamptz not null,
  closes timestamptz not null check (closes > opens)
);

create table public.wall_updates (
  year int primary key references seasons,
  revision bigint not null default 0
);
alter table public.wall_updates enable row level security;
revoke all on public.wall_updates from public, anon, authenticated;
grant select on public.wall_updates to anon, authenticated;
create policy read_revisions on public.wall_updates for select to anon, authenticated using (true);

create table visitors (
  id uuid primary key default gen_random_uuid(),
  created timestamptz not null default now()
);
create table sessions (
  digest text primary key,
  visitor uuid not null references visitors on delete cascade,
  expires timestamptz not null default now() + interval '90 days',
  revoked timestamptz
);
create index on sessions (visitor);
create table recovery_links (
  digest text primary key,
  visitor uuid not null references visitors on delete cascade,
  expires timestamptz not null default now() + interval '30 days',
  used timestamptz,
  revoked timestamptz
);
create unique index one_active_link on recovery_links(visitor) where used is null and revoked is null;

create table wishes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references visitors,
  request uuid not null,
  year int not null references seasons,
  body text not null check (length(body) between 1 and 200),
  nickname text check (length(nickname) between 1 and 24),
  avatar text not null,
  category text not null check (category in ('Love','Family','Dreams','Healing','Gratitude','Anything')),
  ornament text not null check (ornament in ('candy','mint','strawberry','ginger','parol')),
  accepts boolean not null default false,
  state text not null default 'published' check (state in ('published','hidden')),
  created timestamptz not null default now(),
  unique (owner, request)
);
create index on wishes (year, created desc, id desc) where state = 'published';
create index on wishes (year, category, created desc, id desc) where state = 'published';

create table reactions (
  wish uuid references wishes on delete cascade,
  visitor uuid references visitors,
  kind text not null check (kind in ('love','hugs','hope','wish')),
  created timestamptz not null default now(),
  primary key(wish, visitor)
);
create table deliveries (
  id uuid primary key default gen_random_uuid(),
  wish uuid references wishes on delete set null,
  sender uuid not null references visitors,
  recipient uuid not null references visitors check (sender <> recipient),
  request uuid not null,
  song text not null,
  choir text[] not null check (cardinality(choir) between 1 and 4),
  theme text not null check (theme in ('candy','mint','strawberry','ginger','parol')),
  message text not null check (length(message) between 1 and 150),
  gift text check (gift in ('candle','star','present','teddy','rose','candy')),
  received timestamptz not null default now(),
  opened timestamptz,
  hidden boolean not null default false,
  unique(sender, request)
);
create index on deliveries (recipient, received desc, id desc);
create table blocks (
  recipient uuid references visitors,
  sender uuid references visitors,
  primary key(recipient,sender)
);
create table reports (
  reporter uuid not null references visitors,
  signal text not null,
  wish uuid references wishes on delete cascade,
  delivery uuid references deliveries on delete cascade,
  reason text not null check (reason in ('Spam','Contact or payment','Abuse','Other')),
  created timestamptz not null default now(),
  status text not null default 'pending',
  check (num_nonnulls(wish,delivery) = 1),
  unique(reporter,wish),
  unique(reporter,delivery)
);
create table rate_limits (
  bucket text primary key,
  hits int not null,
  expires timestamptz not null
);

do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'wall' loop
    execute format('alter table wall.%I enable row level security', t.tablename);
  end loop;
  if exists (select from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.wall_updates;
  end if;
end $$;
revoke all on all tables in schema wall from public, anon, authenticated;

-- Keep public projections explicit. No session, owner or sender identifiers.
create view cards as
  select id, year, body, nickname, avatar, category, ornament, accepts, created,
    (select coalesce(jsonb_object_agg(kind,n),'{}') from
      (select kind, count(*) n from reactions where wish=w.id group by kind) totals
    ) as reactions
  from wishes w where state='published';

create function bump() returns trigger language plpgsql set search_path = pg_catalog, wall as $$
begin
  update public.wall_updates set revision=revision+1 where year=coalesce(new.year,old.year);
  return null;
end $$;
create trigger changes after insert or delete or update on wishes for each row execute function bump();

create function limited(k text, maximum int) returns boolean language sql as $$
  insert into wall.rate_limits as r values (k,1,now()+interval '10 minutes')
    on conflict (bucket) do update set hits=case when r.expires<=now() then 1 else r.hits+1 end,
      expires=case when r.expires<=now() then excluded.expires else r.expires end
    returning hits > maximum
$$;

create function cleanup() returns void language sql as $$
  delete from wall.deliveries where received <= now()-interval '90 days';
  delete from wall.sessions where expires<=now() or revoked is not null;
  delete from wall.recovery_links where expires<=now() or used is not null or revoked is not null;
  delete from wall.rate_limits where expires<=now();
  delete from wall.visitors v where created<now()-interval '1 day'
    and not exists (select from wall.sessions where visitor=v.id)
    and not exists (select from wall.recovery_links where visitor=v.id)
    and not exists (select from wall.wishes where owner=v.id)
    and not exists (select from wall.deliveries where v.id in (sender,recipient))
    and not exists (select from wall.reactions where visitor=v.id)
    and not exists (select from wall.blocks where v.id in (sender,recipient))
    and not exists (select from wall.reports where reporter=v.id)
$$;

-- Only the server can invoke this entry point. Input p has already passed the route allowlist.
create function public.wall_api(op text, p jsonb, session_key text, candidate text, signal text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,wall as $$
declare
  current_season int := extract(year from (now() at time zone 'Asia/Manila') - interval '6 days');
  y int := coalesce((p->>'year')::int,current_season);
  target uuid := (p->>'id')::uuid;
  actor uuid;
  item wishes;
  d deliveries;
  result jsonb;
  summary jsonb;
  page_size int := coalesce((p->>'size')::int,12);
  quota int;
  denied constant jsonb := '{"error":"That item is unavailable.","status":404}';
  slow constant jsonb := '{"error":"Too many attempts. Try again in 10 minutes.","status":429}';
begin
  if not exists (select from seasons where year=current_season) then
    insert into seasons values (current_season,
      make_timestamptz(current_season,1,7,0,0,0,'Asia/Manila'),
      make_timestamptz(current_season+1,1,7,0,0,0,'Asia/Manila')) on conflict do nothing;
    insert into public.wall_updates(year) values(current_season) on conflict do nothing;
  end if;
  if op in ('list','summary','scene') then
    select jsonb_build_object('year',y,'current',current_season,'revision',revision,
      'count',(select count(*) from wishes where year=y and state='published'))
    into summary from public.wall_updates where year=y;
    if summary is null then return denied; end if;
    if op='summary' then
      return summary || jsonb_build_object('visible',coalesce((select jsonb_agg(id) from wishes
        where year=y and state='published' and id in (select jsonb_array_elements_text(p->'ids')::uuid)),'[]'));
    end if;
    if op='scene' then
      with ornaments as (
        select * from cards where year=y order by (id=target) desc, created desc,id desc limit 20
      )
      select jsonb_build_object('ornaments',coalesce(jsonb_agg(o),'[]')) into result from ornaments o;
      return summary || result;
    end if;
    -- A fixed random seed and a keyset cursor keep later pages stable.
    with batch as materialized (
      select id, created, case when p ? 'seed' then hashtextextended(id::text,(p->>'seed')::bigint) else 0 end as rank
      from wishes where year=y and state='published' and (p->>'category' is null or category=p->>'category')
        and (not p ? 'cursor' or
          (case when p ? 'seed' then hashtextextended(id::text,(p->>'seed')::bigint) else 0 end, created, id)
          < ((p#>>'{cursor,rank}')::bigint,(p#>>'{cursor,created}')::timestamptz,(p#>>'{cursor,id}')::uuid))
      order by rank desc,created desc,id desc limit page_size+1
    ), page as (select * from batch order by rank desc,created desc,id desc limit page_size)
    select jsonb_build_object('items',coalesce(jsonb_agg(c order by b.rank desc,b.created desc,b.id desc),'[]'),
      'years',(select jsonb_agg(year order by year desc) from seasons where year<=current_season),
      'next',case when (select count(*) from batch)>page_size then
        (select jsonb_build_object('rank',rank::text,'created',created,'id',id) from page order by rank,created,id limit 1) end)
    into result from page b join cards c using(id);
    return summary || result;
  end if;

  select visitor into actor from sessions where digest=session_key and expires>now() and revoked is null;
  if op='me' then
    return jsonb_build_object('wishes',coalesce((select jsonb_agg(
      coalesce(to_jsonb(c),jsonb_build_object('id',w.id,'year',w.year,'body',w.body,'category',w.category,
        'avatar',w.avatar,'nickname',w.nickname,'ornament',w.ornament,'accepts',false,'reactions','{}'::jsonb))
      || jsonb_build_object('state',w.state) order by w.created desc)
      from wishes w left join cards c using(id) where w.owner=actor),'[]'),
      'unread',(select count(*) from deliveries where recipient=actor and not hidden and opened is null
        and received>now()-interval '90 days'),
      'selected',coalesce((select jsonb_object_agg(wish,kind) from reactions where visitor=actor),'{}'),
      'active',actor is not null);
  end if;
  if op='inbox' then
    return jsonb_build_object('items',coalesce((select jsonb_agg(
      jsonb_build_object('id',a.id,'body',w.body,'song',song,'choir',choir,'theme',theme,
      'message',message,'gift',gift,'opened',opened,'received',received,
      'blocked',exists(select from blocks b where b.recipient=actor and b.sender=a.sender))
      order by received desc,a.id desc) from deliveries a left join wishes w on w.id=a.wish
      where recipient=actor and not hidden and received>now()-interval '90 days'),'[]'));
  end if;

  quota := case op when 'post' then 4 when 'send' then 10 when 'react' then 60
    when 'recover' then 5 when 'redeem' then 5 when 'report' then 8 else 60 end;
  if limited(op || ':network:' || signal, quota*4) then return slow; end if;
  if op='redeem' then
    update recovery_links set used=now() where digest=p->>'link' and used is null
      and revoked is null and expires>now() returning visitor into actor;
    if not found then return '{"error":"This link has expired or was already used.","status":410}'; end if;
    update sessions set revoked=now() where digest=session_key;
    insert into sessions(digest,visitor) values(candidate,actor);
    return '{"session":true}';
  end if;
  if actor is null then
    if op not in ('post','send','react','report') then return denied; end if;
    insert into visitors default values returning id into actor;
    insert into sessions(digest,visitor) values(candidate,actor);
    summary := '{"session":true}';
  else
    summary := '{}';
  end if;

  -- Serialize retries for this visitor and recovery-link replacement.
  perform from visitors where id=actor for update;
  if op='post' then
    select id into target from wishes where owner=actor and request=(p->>'request')::uuid;
    if found then return jsonb_build_object('id',target); end if;
    if y<>current_season then return denied; end if;
  elsif op='send' and exists (select from deliveries where sender=actor and request=(p->>'request')::uuid) then
    return '{}';
  end if;
  if limited(op || ':visitor:' || actor::text,quota) then return slow; end if;
  if op='recover' then
    update recovery_links set revoked=now() where visitor=actor and used is null and revoked is null;
    insert into recovery_links(visitor,digest) values(actor,p->>'link');
    return '{}';
  end if;
  if op in ('read','discard','block') or (op='report' and p->>'type'='delivery') then
    select * into d from deliveries where id=target and recipient=actor and not hidden
      and received>now()-interval '90 days' for update;
    if not found then return denied; end if;
    case op
      when 'read' then update deliveries set opened=coalesce(opened,now()) where id=target;
      when 'discard' then delete from deliveries where id=target;
      when 'block' then insert into blocks values(actor,d.sender) on conflict do nothing;
      when 'report' then
        insert into reports(reporter,signal,delivery,reason) values(actor,signal,target,p->>'reason');
        update deliveries set hidden=true where id=target;
    end case;
    return '{}';
  end if;

  if op<>'post' then
    select * into item from wishes where id=target for update;
    if not found then return denied; end if;
    if op='remove' and item.owner=actor then
      delete from wishes where id=target;
      return '{}';
    end if;
    if item.state<>'published' then return denied; end if;
    if op='report' and item.owner<>actor then
      insert into reports(reporter,signal,wish,reason) values(actor,signal,target,p->>'reason') on conflict do nothing;
      if (select count(*)>=3 and count(distinct signal_hash)>=2 from
        (select r.signal as signal_hash from reports r where r.wish=target and r.status='pending') flags) then
        update wishes set state='hidden', accepts=false where id=target;
      end if;
      return summary;
    end if;
    y:=item.year;
  end if;
  if not exists(select from seasons where year=y and year=current_season and opens<=now() and closes>now()) then
    return '{"error":"This Christmas is archived. Choose the current tree.","status":409}';
  end if;
  if op='post' then
    insert into wishes(owner,request,year,body,nickname,avatar,category,ornament,accepts)
      values(actor,(p->>'request')::uuid,y,p->>'body',p->>'nickname',p->>'avatar',p->>'category',
      p->>'ornament',(p->>'accepts')::boolean) returning id into target;
    return summary || jsonb_build_object('id',target);
  elsif op='consent' and item.owner=actor then
    update wishes set accepts=(p->>'accepts')::boolean where id=target;
  elsif op='react' then
    if p->>'kind' is null then delete from reactions where wish=target and visitor=actor;
    else
      insert into reactions(wish,visitor,kind) values(target,actor,p->>'kind')
        on conflict(wish,visitor) do update set kind=excluded.kind,created=now();
    end if;
    return summary || jsonb_build_object('reactions',(select reactions from cards where id=target));
  elsif op='send' and item.accepts and item.owner<>actor then
    if not exists(select from blocks where recipient=item.owner and sender=actor) then
      insert into deliveries(wish,sender,recipient,request,song,choir,theme,message,gift)
        values(target,actor,item.owner,(p->>'request')::uuid,p->>'song',array(select jsonb_array_elements_text(p->'choir')),
        p->>'theme',p->>'message',p->>'gift');
    end if;
  else return denied;
  end if;
  return summary;
end $$;
revoke all on all functions in schema wall from public, anon, authenticated;
revoke all on function public.wall_api from public, anon, authenticated;
grant execute on function public.wall_api to service_role;
-- Enable Supabase Cron before applying this file. Local PGlite has no scheduler.
do $$
begin
  if exists (select from pg_extension where extname='pg_cron') then
    perform cron.schedule('wish-wall-retention', '17 * * * *', 'select wall.cleanup()');
  end if;
end $$;
commit;
