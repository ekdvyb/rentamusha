-- Admin control layer: a read-only activity log for admins and audit triggers
-- on the tables that matter for moderation and launch progress.

create table if not exists public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id uuid,
  action text not null,
  summary text,
  actor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists admin_activity_created_idx on public.admin_activity (created_at desc);
create index if not exists admin_activity_table_idx on public.admin_activity (table_name, created_at desc);

alter table public.admin_activity enable row level security;

drop policy if exists "admins read activity" on public.admin_activity;
create policy "admins read activity" on public.admin_activity
  for select to authenticated
  using (public.is_admin());

create or replace function public.log_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_payload jsonb;
  v_summary text;
begin
  if tg_op = 'DELETE' then
    v_payload := to_jsonb(old);
  else
    v_payload := to_jsonb(new);
  end if;

  v_summary := coalesce(
    nullif(v_payload->>'title', ''),
    nullif(v_payload->>'full_name', ''),
    nullif(v_payload->>'name', ''),
    nullif(v_payload->>'reason', ''),
    nullif(v_payload->>'status', ''),
    nullif(v_payload->>'verification_code', ''),
    nullif(v_payload->>'id', ''),
    'Record updated'
  );

  insert into public.admin_activity (table_name, record_id, action, summary, actor_id)
  values (
    tg_table_name,
    nullif(v_payload->>'id', '')::uuid,
    tg_op,
    left(v_summary, 200),
    auth.uid()
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists listings_activity on public.listings;
create trigger listings_activity
after insert or update or delete on public.listings
for each row execute function public.log_admin_activity();

drop trigger if exists profiles_activity on public.profiles;
create trigger profiles_activity
after insert or update or delete on public.profiles
for each row execute function public.log_admin_activity();

drop trigger if exists agents_activity on public.agents;
create trigger agents_activity
after insert or update or delete on public.agents
for each row execute function public.log_admin_activity();

drop trigger if exists landlord_leads_activity on public.landlord_leads;
create trigger landlord_leads_activity
after insert or update or delete on public.landlord_leads
for each row execute function public.log_admin_activity();

drop trigger if exists reports_activity on public.reports;
create trigger reports_activity
after insert or update or delete on public.reports
for each row execute function public.log_admin_activity();

drop trigger if exists donations_activity on public.donations;
create trigger donations_activity
after insert or update or delete on public.donations
for each row execute function public.log_admin_activity();
