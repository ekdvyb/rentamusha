-- Neighbour tenant recommendations: a neighbour can vouch for someone they know,
-- with consent, and the landlord or admin can review the referral privately.

create table if not exists public.tenant_recommendations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  recommender_name text not null,
  recommender_phone text not null,
  recommender_email text,
  neighbourhood text not null,
  tenant_name text not null,
  tenant_phone text not null,
  tenant_email text,
  budget_usd numeric(10, 2),
  bedrooms integer,
  move_in text,
  relationship text,
  reason text not null,
  listing_id uuid references public.listings (id) on delete set null,
  landlord_id uuid references public.profiles (id) on delete set null,
  landlord_name text,
  status text not null default 'new' check (status in ('new', 'contacted', 'shared', 'closed')),
  consent boolean not null default false check (consent),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint tenant_rec_recommender_name_len check (char_length(recommender_name) between 2 and 120),
  constraint tenant_rec_phone_len check (char_length(recommender_phone) between 7 and 32),
  constraint tenant_rec_neighbourhood_len check (char_length(neighbourhood) between 2 and 120),
  constraint tenant_rec_tenant_name_len check (char_length(tenant_name) between 2 and 120),
  constraint tenant_rec_tenant_phone_len check (char_length(tenant_phone) between 7 and 32),
  constraint tenant_rec_reason_len check (char_length(reason) between 10 and 1000),
  constraint tenant_rec_bedrooms_range check (bedrooms is null or bedrooms between 1 and 20),
  constraint tenant_rec_budget_range check (budget_usd is null or budget_usd >= 0)
);

create index if not exists tenant_recommendations_status_idx
  on public.tenant_recommendations (status, created_at desc);
create index if not exists tenant_recommendations_landlord_idx
  on public.tenant_recommendations (landlord_id, created_at desc);
create index if not exists tenant_recommendations_phone_idx
  on public.tenant_recommendations (recommender_phone, tenant_phone);

alter table public.tenant_recommendations enable row level security;

drop policy if exists "admins manage tenant recommendations" on public.tenant_recommendations;
create policy "admins manage tenant recommendations" on public.tenant_recommendations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "landlords read own tenant recommendations" on public.tenant_recommendations;
create policy "landlords read own tenant recommendations" on public.tenant_recommendations
  for select to authenticated
  using (landlord_id = auth.uid());

create or replace function public.recommend_tenant(
  p_recommender_name text,
  p_recommender_phone text,
  p_tenant_name text,
  p_tenant_phone text,
  p_reason text,
  p_recommender_email text default null,
  p_neighbourhood text default null,
  p_tenant_email text default null,
  p_budget_usd numeric default null,
  p_bedrooms integer default null,
  p_move_in text default null,
  p_relationship text default null,
  p_listing_id uuid default null,
  p_landlord_name text default null,
  p_consent boolean default false
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recommender_name text := regexp_replace(trim(coalesce(p_recommender_name, '')), '\s+', ' ', 'g');
  v_recommender_phone text := regexp_replace(coalesce(p_recommender_phone, ''), '[^0-9+]', '', 'g');
  v_neighbourhood text := regexp_replace(trim(coalesce(p_neighbourhood, '')), '\s+', ' ', 'g');
  v_tenant_name text := regexp_replace(trim(coalesce(p_tenant_name, '')), '\s+', ' ', 'g');
  v_tenant_phone text := regexp_replace(coalesce(p_tenant_phone, ''), '[^0-9+]', '', 'g');
  v_reason text := trim(coalesce(p_reason, ''));
  v_recommender_digits text := regexp_replace(v_recommender_phone, '[^0-9]', '', 'g');
  v_tenant_digits text := regexp_replace(v_tenant_phone, '[^0-9]', '', 'g');
  v_landlord_id uuid;
  v_code text;
  v_existing text;
begin
  if char_length(v_recommender_name) < 2 then
    raise exception 'Enter your name.';
  end if;
  if char_length(v_recommender_digits) < 7 then
    raise exception 'Enter a phone number where we can reach you.';
  end if;
  if char_length(v_neighbourhood) < 2 then
    raise exception 'Enter the neighbourhood or suburb.';
  end if;
  if char_length(v_tenant_name) < 2 then
    raise exception 'Enter the tenant’s name.';
  end if;
  if char_length(v_tenant_digits) < 7 then
    raise exception 'Enter the tenant’s phone number.';
  end if;
  if char_length(v_reason) < 10 then
    raise exception 'Tell us in a little more detail why you recommend this tenant.';
  end if;
  if p_consent is not true then
    raise exception 'Confirm that the tenant agreed to share these details.';
  end if;

  if p_listing_id is not null then
    select landlord_id into v_landlord_id
    from public.listings
    where id = p_listing_id
      and status = 'active'
      and expires_at > now();
    if v_landlord_id is null then
      raise exception 'That home is not available for recommendations.';
    end if;
  end if;

  select reference_code into v_existing
  from public.tenant_recommendations
  where regexp_replace(recommender_phone, '[^0-9]', '', 'g') = v_recommender_digits
    and regexp_replace(tenant_phone, '[^0-9]', '', 'g') = v_tenant_digits
    and created_at > now() - interval '10 minutes'
  order by created_at desc
  limit 1;

  if v_existing is not null then
    return v_existing;
  end if;

  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (
      select 1 from public.tenant_recommendations where reference_code = v_code
    );
  end loop;

  insert into public.tenant_recommendations (
    reference_code,
    recommender_name,
    recommender_phone,
    recommender_email,
    neighbourhood,
    tenant_name,
    tenant_phone,
    tenant_email,
    budget_usd,
    bedrooms,
    move_in,
    relationship,
    reason,
    listing_id,
    landlord_id,
    landlord_name,
    consent
  )
  values (
    v_code,
    left(v_recommender_name, 120),
    left(v_recommender_phone, 32),
    nullif(left(trim(coalesce(p_recommender_email, '')), 200), ''),
    left(v_neighbourhood, 120),
    left(v_tenant_name, 120),
    left(v_tenant_phone, 32),
    nullif(left(trim(coalesce(p_tenant_email, '')), 200), ''),
    p_budget_usd,
    p_bedrooms,
    nullif(left(trim(coalesce(p_move_in, '')), 60), ''),
    nullif(left(trim(coalesce(p_relationship, '')), 120), ''),
    left(v_reason, 1000),
    p_listing_id,
    v_landlord_id,
    nullif(left(trim(coalesce(p_landlord_name, '')), 120), ''),
    true
  );

  return v_code;
end;
$$;

revoke all on function public.recommend_tenant(text, text, text, text, text, text, text, text, numeric, integer, text, text, uuid, text, boolean) from public;
grant execute on function public.recommend_tenant(text, text, text, text, text, text, text, text, numeric, integer, text, text, uuid, text, boolean) to anon, authenticated;

drop trigger if exists tenant_recommendations_activity on public.tenant_recommendations;
create trigger tenant_recommendations_activity
after insert or update or delete on public.tenant_recommendations
for each row execute function public.log_admin_activity();
