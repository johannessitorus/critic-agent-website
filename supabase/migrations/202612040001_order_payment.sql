begin;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null check (reference ~ '^CA-[A-F0-9]{24}$'),
  token_hash text not null check (token_hash ~ '^[a-f0-9]{64}$'),
  idempotency_hash text unique not null check (idempotency_hash ~ '^[a-f0-9]{64}$'),
  payload_hash text not null check (payload_hash ~ '^[a-f0-9]{64}$'),
  plan_id text not null check (plan_id in ('single-controller','controller-bundle','installation-support')),
  amount integer not null check (amount > 0),
  currency text not null default 'IDR' check (currency = 'IDR'),
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_email text not null check (char_length(customer_email) between 1 and 254),
  customer_whatsapp text not null check (customer_whatsapp ~ '^[1-9][0-9]{6,14}$'),
  project_name text check (char_length(project_name) <= 120),
  requirements jsonb not null check (jsonb_typeof(requirements) = 'object'),
  delivery text not null check (delivery in ('whatsapp','email','both')),
  order_status text not null default 'submitted' check (order_status in ('submitted','awaiting_requirements','under_review','approved','processing','quality_check','completed','cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','expired','refunded')),
  payment_review boolean not null default false,
  consent_version text not null default 'phase9-v1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz,
  delivered_at timestamptz,
  completed_at timestamptz
);
create index orders_queue on public.orders(order_status, created_at);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  gateway_reference text unique not null check (gateway_reference ~ '^CA-P-[a-f0-9]{32}$'),
  gateway_provider text not null default 'midtrans-sandbox' check (gateway_provider = 'midtrans-sandbox'),
  transaction_id text unique,
  amount integer not null check (amount > 0),
  currency text not null check (currency = 'IDR'),
  status text not null default 'pending' check (status in ('pending','paid','failed','expired','refunded')),
  gateway_status text,
  attempt integer not null check (attempt > 0),
  snap_token text check (char_length(snap_token) between 1 and 512),
  snap_expires_at timestamptz,
  lease uuid,
  lease_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  verified_paid_at timestamptz,
  unique(order_id, attempt)
);

create table public.payment_events (
  event_key text primary key check (event_key ~ '^[a-f0-9]{64}$'),
  payment_id uuid not null references public.payments(id),
  transaction_id text not null,
  gateway_status text not null,
  verified_status text not null check (verified_status in ('pending','paid','failed','expired','refunded','review')),
  created_at timestamptz not null default now()
);
create index payment_events_payment on public.payment_events(payment_id,created_at);

create table public.order_timeline (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id),
  status text not null check (status in ('submitted','awaiting_requirements','under_review','approved','processing','quality_check','delivered','completed','cancelled')),
  created_at timestamptz not null default now()
);
create index order_timeline_order on public.order_timeline(order_id,id);

create table public.order_rate_limits (
  key text not null,
  bucket timestamptz not null,
  hits integer not null check (hits > 0),
  primary key(key,bucket)
);
create index order_rate_limits_bucket on public.order_rate_limits(bucket);

alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.order_timeline enable row level security;
alter table public.order_rate_limits enable row level security;
revoke all on public.orders, public.payments, public.payment_events, public.order_timeline, public.order_rate_limits
  from public, anon, authenticated, service_role;

create function public.phase9_rate(p_key text, p_max integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare hits integer;
begin
  insert into public.order_rate_limits as r (key,bucket,hits)
    values (p_key,date_trunc('minute',clock_timestamp()),1)
    on conflict (key,bucket) do update set hits = r.hits + 1 where r.hits < p_max
    returning r.hits into hits;
  return hits is not null;
end $$;

create function public.phase9_create_order(
  p_reference text, p_token_hash text, p_key_hash text, p_payload_hash text, p_amount integer,
  p_plan text, p_customer jsonb, p_requirements jsonb, p_delivery text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
begin
  insert into public.orders(reference,token_hash,idempotency_hash,payload_hash,plan_id,amount,
    customer_name,customer_email,customer_whatsapp,project_name,requirements,delivery)
    values (p_reference,p_token_hash,p_key_hash,p_payload_hash,p_plan,p_amount,
      p_customer->>'name',p_customer->>'email',p_customer->>'whatsapp',p_requirements->>'projectName',p_requirements,p_delivery)
    on conflict (idempotency_hash) do nothing returning * into o;
  if found then
    insert into public.order_timeline(order_id,status) values(o.id,'submitted');
  else
    select * into strict o from public.orders where idempotency_hash = p_key_hash;
  end if;
  return jsonb_build_object('reference',o.reference,'conflict',o.payload_hash <> p_payload_hash);
end $$;

create function public.phase9_overview(p_reference text, p_token_hash text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('reference',o.reference,'plan_id',o.plan_id,'amount',o.amount,'currency',o.currency,
    'order_status',o.order_status,'payment_status',o.payment_status,
    'can_pay',o.order_status = 'approved' and not o.payment_review
      and o.payment_status in ('unpaid','pending','failed','expired'),
    'timeline',coalesce((select jsonb_agg(jsonb_build_object('status',t.status,'at',t.created_at) order by t.id)
       from public.order_timeline t where t.order_id = o.id),'[]'::jsonb))
  from public.orders o where o.reference = p_reference and o.token_hash = p_token_hash;
$$;

create function public.phase9_latest_payment(p_reference text,p_token_hash text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(p) - 'snap_token' - 'lease' || '{"snap_token":null,"lease":null}'::jsonb
  from public.orders o join public.payments p on p.order_id = o.id
  where o.reference = p_reference and o.token_hash = p_token_hash
  order by (p.status in ('paid','refunded')) desc,p.attempt desc limit 1;
$$;

create function public.phase9_payment_by_gateway(p_gateway text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(p) - 'snap_token' - 'lease' || '{"snap_token":null,"lease":null}'::jsonb
  from public.payments p where p.gateway_reference = p_gateway;
$$;

create function public.phase9_reserve_payment(p_reference text,p_token_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
declare p public.payments%rowtype;
declare lease_id uuid := gen_random_uuid();
declare next_attempt integer;
begin
  select * into o from public.orders where reference=p_reference and token_hash=p_token_hash for update;
  if not found or o.order_status <> 'approved' or o.payment_review or o.payment_status in ('paid','refunded') then
    return null;
  end if;
  select * into p from public.payments where order_id=o.id order by attempt desc limit 1 for update;
  if p.id is null or p.status='expired' or (p.status='failed' and p.gateway_status='cancel') then
    next_attempt := coalesce(p.attempt,0) + 1;
    insert into public.payments(order_id,gateway_reference,amount,currency,attempt,lease,lease_until)
      values(o.id,'CA-P-' || replace(gen_random_uuid()::text,'-',''),o.amount,o.currency,next_attempt,lease_id,now()+interval '30 seconds')
      returning * into p;
    update public.orders set payment_status='pending',updated_at=now() where id=o.id;
  elsif (p.snap_token is not null and p.snap_expires_at > now()) or p.lease_until > now() then
    return to_jsonb(p) - 'lease' || '{"lease":null}'::jsonb;
  else
    update public.payments set lease=lease_id,lease_until=now()+interval '30 seconds',snap_token=null,
      snap_expires_at=null,updated_at=now()
      where id=p.id returning * into p;
  end if;
  return to_jsonb(p);
end $$;

create function public.phase9_save_token(p_gateway text,p_lease uuid,p_token text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
begin
  select ord.* into o from public.orders ord join public.payments p on p.order_id=ord.id
    where p.gateway_reference=p_gateway for update of ord;
  if not found or o.order_status <> 'approved' or o.payment_review or o.payment_status in ('paid','refunded') then return false; end if;
  update public.payments set snap_token=p_token,snap_expires_at=now()+interval '60 minutes',
    lease=null,lease_until=null,updated_at=now()
    where gateway_reference=p_gateway and lease=p_lease and lease_until > now() and status='pending';
  return found;
end $$;

create function public.phase9_reconcile(
  p_gateway text,p_transaction text,p_amount integer,p_currency text,p_status text,p_gateway_status text,p_event_key text
) returns boolean language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
declare p public.payments%rowtype;
declare latest boolean;
begin
  select ord.* into o from public.orders ord join public.payments pay on pay.order_id=ord.id
    where pay.gateway_reference=p_gateway for update of ord;
  if not found then return false; end if;
  select * into strict p from public.payments where gateway_reference=p_gateway for update;
  if p.amount <> p_amount or p.currency <> p_currency or o.amount <> p_amount or o.currency <> p_currency then return false; end if;
  select not exists(select 1 from public.payments q where q.order_id=o.id and q.attempt>p.attempt) into latest;

  insert into public.payment_events(event_key,payment_id,transaction_id,gateway_status,verified_status)
    values(p_event_key,p.id,p_transaction,p_gateway_status,p_status) on conflict(event_key) do nothing;
  if not found then return true; end if;

  if p_status='review' then
    update public.orders set payment_review=true,updated_at=now() where id=o.id;
    return true;
  end if;

  -- An older pending or failed snapshot cannot undo a verified settlement, expiry, cancellation, or refund.
  if p.status='refunded'
      or (p.status='paid' and p_status not in ('paid','refunded'))
      or (p.status='expired' and p_status in ('pending','failed'))
      or (p.gateway_status='cancel' and p_status='pending')
      or (p.status='failed' and p_status='pending' and p.transaction_id is not distinct from p_transaction) then
    return true;
  end if;

  update public.payments set status=p_status,gateway_status=p_gateway_status,transaction_id=p_transaction,
    verified_paid_at=case when p_status='paid' then coalesce(verified_paid_at,now()) else verified_paid_at end,
    updated_at=now() where id=p.id;

  if p_status='paid' then
    update public.orders set payment_status=case when payment_status='refunded' then 'refunded' else 'paid' end,
      payment_review=payment_review or not latest or order_status='cancelled'
        or (o.payment_status='paid' and p.status <> 'paid') or o.payment_status='refunded',
      updated_at=now() where id=o.id;
  elsif p_status='refunded' then
    update public.orders set payment_status=case when latest or p.status='paid' then 'refunded' else payment_status end,
      payment_review=payment_review or not latest or order_status in ('processing','quality_check','completed'),
      updated_at=now() where id=o.id;
  elsif latest and o.payment_status not in ('paid','refunded') then
    update public.orders set payment_status=p_status,updated_at=now() where id=o.id;
  end if;
  return true;
end $$;

-- Internal operator action. Run only in an authorized database SQL session.
create function public.phase9_operator_transition(p_reference text, p_next text) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
declare allowed boolean;
begin
  select * into strict o from public.orders where reference=p_reference for update;
  allowed := case p_next
    when 'awaiting_requirements' then o.order_status='submitted'
    when 'under_review' then o.order_status='awaiting_requirements'
    when 'approved' then o.order_status='under_review'
    when 'cancelled' then o.order_status in ('submitted','awaiting_requirements','under_review','approved')
      and not o.payment_review and o.payment_status not in ('paid','refunded')
      and not exists(select 1 from public.payments p where p.order_id=o.id
        and (p.status='pending' or (p.status='failed' and p.gateway_status is distinct from 'cancel')))
    when 'processing' then o.order_status='approved' and o.payment_status='paid' and not o.payment_review
    when 'quality_check' then o.order_status='processing' and o.payment_status='paid' and not o.payment_review
    when 'delivered' then o.order_status='quality_check' and o.delivered_at is null and o.payment_status='paid' and not o.payment_review
    when 'completed' then o.order_status='quality_check' and o.delivered_at is not null and o.payment_status='paid' and not o.payment_review
    else false
  end;
  if not allowed then raise exception 'Order transition is not allowed'; end if;
  update public.orders set order_status=case when p_next='delivered' then order_status else p_next end,
    approved_at=case when p_next='approved' then now() else approved_at end,
    delivered_at=case when p_next='delivered' then now() else delivered_at end,
    completed_at=case when p_next='completed' then now() else completed_at end,
    updated_at=now() where id=o.id;
  insert into public.order_timeline(order_id,status) values(o.id,p_next);
end $$;

do $$
declare fn regprocedure;
begin
  for fn in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname like 'phase9\_%'
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role',fn);
    if fn::text not like '%phase9_operator_transition(%' then
      execute format('grant execute on function %s to service_role',fn);
    end if;
  end loop;
end $$;

commit;
