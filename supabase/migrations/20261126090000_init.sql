-- RentaMusha — initial schema
-- Applied with `supabase db push`.
--
-- Security model:
--   * anon can only read the `listings_public` / `profiles_public` views and photos of active listings.
--   * authenticated users can read active listings in full (including address and landlord contact).
--   * landlords can only write their own listings; admins can manage everything.
--   * chat rows are visible only to the two participants.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('tenant', 'landlord', 'admin');
create type public.account_type as enum ('owner', 'agent');
create type public.listing_status as enum ('draft', 'pending', 'active', 'rented', 'suspended', 'rejected');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  whatsapp text,
  role public.user_role not null default 'tenant',
  account_type public.account_type,
  avatar_url text,
  bio text,
  verified boolean not null default false,
  is_banned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_len check (char_length(full_name) <= 120),
  constraint profiles_phone_len check (phone is null or char_length(phone) <= 32)
);

create index profiles_role_idx on public.profiles (role);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  property_type text not null default 'House',
  city text not null default 'Harare',
  suburb text not null,
  address_line text,
  rent_usd numeric(10, 2) not null check (rent_usd >= 0),
  deposit_usd numeric(10, 2) not null default 0 check (deposit_usd >= 0),
  bedrooms smallint not null default 1 check (bedrooms between 0 and 30),
  bathrooms smallint not null default 1 check (bathrooms between 0 and 30),
  furnished boolean not null default false,
  available_from date,
  water_source text,
  water_reliability text,
  electricity text,
  security text[] not null default '{}',
  amenities text[] not null default '{}',
  house_rules text,
  lat double precision,
  lng double precision,
  map_lat double precision,
  map_lng double precision,
  status public.listing_status not null default 'draft',
  verified boolean not null default false,
  featured boolean not null default false,
  views integer not null default 0,
  last_renewed_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_title_len check (char_length(title) between 4 and 160),
  constraint listings_description_len check (char_length(description) <= 8000)
);

create index listings_status_idx on public.listings (status);
create index listings_suburb_idx on public.listings (lower(suburb));
create index listings_rent_idx on public.listings (rent_usd);
create index listings_landlord_idx on public.listings (landlord_id);
create index listings_created_idx on public.listings (created_at desc);
create index listings_featured_idx on public.listings (featured) where featured;

create table public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  storage_path text,
  url text,
  alt text,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  constraint listing_photos_one_source check (storage_path is not null or url is not null)
);

create index listing_photos_listing_idx on public.listing_photos (listing_id, sort_order);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  tenant_id uuid not null references public.profiles (id) on delete cascade,
  landlord_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  unique (listing_id, tenant_id),
  constraint conversations_distinct_parties check (tenant_id <> landlord_id)
);

create index conversations_tenant_idx on public.conversations (tenant_id, last_message_at desc);
create index conversations_landlord_idx on public.conversations (landlord_id, last_message_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint messages_body_len check (char_length(body) between 1 and 4000)
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.saved_listings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason text not null,
  details text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  constraint reports_reason_len check (char_length(reason) between 3 and 80),
  constraint reports_details_len check (details is null or char_length(details) <= 2000)
);

create index reports_status_idx on public.reports (status, created_at desc);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  name text,
  amount numeric(10, 2) check (amount is null or amount > 0),
  currency text not null default 'USD',
  reference text,
  message text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_banned
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.is_listing_public(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.listings
    where id = p_listing_id
      and status = 'active'
      and expires_at > now()
  );
$$;

revoke all on function public.is_listing_public(uuid) from public;
grant execute on function public.is_listing_public(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- New auth user -> profile
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role := 'tenant';
begin
  if (new.raw_user_meta_data ->> 'role') = 'landlord' then
    v_role := 'landlord';
  end if;

  insert into public.profiles (id, full_name, phone, whatsapp, role)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      split_part(coalesce(new.email, 'new user'), '@', 1)
    ),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'whatsapp', ''),
    v_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Updated-at + guard triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() or auth.role() = 'service_role' then
    return new;
  end if;

  -- Users may switch between tenant and landlord, but never make themselves admin.
  if old.role = 'admin' or new.role = 'admin' then
    new.role := old.role;
  end if;

  new.verified := old.verified;
  new.is_banned := old.is_banned;
  return new;
end;
$$;

create or replace function public.guard_listing_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() or auth.role() = 'service_role' then
    return new;
  end if;

  new.verified := false;
  new.featured := false;
  new.views := 0;
  if new.status not in ('draft', 'pending') then
    new.status := 'pending';
  end if;
  return new;
end;
$$;

create or replace function public.guard_listing_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() or auth.role() = 'service_role' then
    return new;
  end if;

  new.landlord_id := old.landlord_id;
  new.verified := old.verified;
  new.featured := old.featured;

  if new.status is distinct from old.status then
    if (old.status = 'draft' and new.status = 'pending')
      or (old.status = 'pending' and new.status = 'draft')
      or (old.status = 'rejected' and new.status = 'pending')
      or (old.status = 'active' and new.status in ('rented', 'draft'))
      or (old.status = 'rented' and new.status in ('active', 'pending'))
      or (old.status = 'active' and new.status = 'active')
    then
      -- allowed
    else
      new.status := old.status;
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger profiles_guard
before update on public.profiles
for each row execute function public.guard_profile_update();

create trigger listings_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

create trigger listings_guard_insert
before insert on public.listings
for each row execute function public.guard_listing_insert();

create trigger listings_guard_update
before update on public.listings
for each row execute function public.guard_listing_update();

-- ---------------------------------------------------------------------------
-- Listing / chat RPCs
-- ---------------------------------------------------------------------------
create or replace function public.increment_listing_views(p_listing_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.listings
  set views = views + 1
  where id = p_listing_id
    and status = 'active'
    and expires_at > now();
$$;

revoke all on function public.increment_listing_views(uuid) from public;
grant execute on function public.increment_listing_views(uuid) to anon, authenticated;

create or replace function public.start_conversation(p_listing_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_landlord uuid;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Please sign in first';
  end if;

  select landlord_id into v_landlord
  from public.listings
  where id = p_listing_id
    and status = 'active'
    and expires_at > now();

  if v_landlord is null then
    raise exception 'This listing is not available';
  end if;

  if v_landlord = auth.uid() then
    raise exception 'You cannot message yourself';
  end if;

  insert into public.conversations (listing_id, tenant_id, landlord_id)
  values (p_listing_id, auth.uid(), v_landlord)
  on conflict (listing_id, tenant_id)
  do update set last_message_at = conversations.last_message_at
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.start_conversation(uuid) from public;
grant execute on function public.start_conversation(uuid) to authenticated;

create or replace function public.renew_listing(p_listing_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.listings
  set last_renewed_at = now(),
      expires_at = now() + interval '30 days',
      status = 'active'
  where id = p_listing_id
    and landlord_id = auth.uid();

  if not found then
    raise exception 'Listing not found';
  end if;
end;
$$;

revoke all on function public.renew_listing(uuid) from public;
grant execute on function public.renew_listing(uuid) to authenticated;

create or replace function public.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation
after insert on public.messages
for each row execute function public.touch_conversation();

create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.messages
  set read_at = now()
  where conversation_id = p_conversation_id
    and sender_id <> auth.uid()
    and read_at is null
    and exists (
      select 1 from public.conversations c
      where c.id = p_conversation_id
        and (c.tenant_id = auth.uid() or c.landlord_id = auth.uid())
    );
end;
$$;

revoke all on function public.mark_conversation_read(uuid) from public;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.saved_listings enable row level security;
alter table public.reports enable row level security;
alter table public.donations enable row level security;

-- profiles
create policy "signed-in users read profiles"
on public.profiles for select to authenticated
using (true);

create policy "users insert own profile"
on public.profiles for insert to authenticated
with check (id = auth.uid());

create policy "users update own profile"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "admins update any profile"
on public.profiles for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- listings
create policy "signed-in users read active listings"
on public.listings for select to authenticated
using (status = 'active' and expires_at > now());

create policy "owners and admins read their listings"
on public.listings for select to authenticated
using (landlord_id = auth.uid() or public.is_admin());

create policy "landlords create own listings"
on public.listings for insert to authenticated
with check (
  landlord_id = auth.uid()
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role in ('landlord', 'admin')
      and not p.is_banned
  )
);

create policy "owners update own listings"
on public.listings for update to authenticated
using (landlord_id = auth.uid())
with check (landlord_id = auth.uid());

create policy "admins update listings"
on public.listings for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "owners delete own listings"
on public.listings for delete to authenticated
using (landlord_id = auth.uid());

create policy "admins delete listings"
on public.listings for delete to authenticated
using (public.is_admin());

-- listing photos
create policy "photos of active listings are public"
on public.listing_photos for select to anon, authenticated
using (public.is_listing_public(listing_id));

create policy "owners read their listing photos"
on public.listing_photos for select to authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id
      and (l.landlord_id = auth.uid() or public.is_admin())
  )
);

create policy "owners add listing photos"
on public.listing_photos for insert to authenticated
with check (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and l.landlord_id = auth.uid()
  )
);

create policy "owners delete listing photos"
on public.listing_photos for delete to authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and l.landlord_id = auth.uid()
  )
);

create policy "admins manage listing photos"
on public.listing_photos for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- conversations
create policy "participants read conversations"
on public.conversations for select to authenticated
using (tenant_id = auth.uid() or landlord_id = auth.uid() or public.is_admin());

create policy "tenants start conversations"
on public.conversations for insert to authenticated
with check (tenant_id = auth.uid() and landlord_id <> auth.uid());

-- messages
create policy "participants read messages"
on public.messages for select to authenticated
using (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.tenant_id = auth.uid() or c.landlord_id = auth.uid() or public.is_admin())
  )
);

create policy "participants send messages"
on public.messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.tenant_id = auth.uid() or c.landlord_id = auth.uid())
  )
);

-- saved listings
create policy "users read own saved listings"
on public.saved_listings for select to authenticated
using (user_id = auth.uid());

create policy "users save listings"
on public.saved_listings for insert to authenticated
with check (user_id = auth.uid());

create policy "users remove saved listings"
on public.saved_listings for delete to authenticated
using (user_id = auth.uid());

-- reports
create policy "signed-in users create reports"
on public.reports for insert to authenticated
with check (reporter_id = auth.uid());

create policy "reporters and admins read reports"
on public.reports for select to authenticated
using (reporter_id = auth.uid() or public.is_admin());

create policy "admins update reports"
on public.reports for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- donations
create policy "anyone can record a donation"
on public.donations for insert to anon, authenticated
with check (status = 'pending');

create policy "admins read donations"
on public.donations for select to authenticated
using (public.is_admin());

create policy "admins update donations"
on public.donations for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Public views (safe for anon)
-- ---------------------------------------------------------------------------
create or replace view public.listings_public as
select
  l.id,
  l.landlord_id,
  l.title,
  l.description,
  l.property_type,
  l.city,
  l.suburb,
  l.rent_usd,
  l.deposit_usd,
  l.bedrooms,
  l.bathrooms,
  l.furnished,
  l.available_from,
  l.water_source,
  l.water_reliability,
  l.electricity,
  l.security,
  l.amenities,
  l.house_rules,
  l.map_lat,
  l.map_lng,
  l.status,
  l.verified,
  l.featured,
  l.views,
  l.last_renewed_at,
  l.expires_at,
  l.created_at,
  l.updated_at,
  cover.url as cover_url,
  cover.storage_path as cover_path,
  p.full_name as landlord_name,
  p.verified as landlord_verified,
  p.account_type as landlord_account_type,
  p.avatar_url as landlord_avatar
from public.listings l
join public.profiles p on p.id = l.landlord_id
left join lateral (
  select ph.url, ph.storage_path
  from public.listing_photos ph
  where ph.listing_id = l.id
  order by ph.sort_order
  limit 1
) cover on true
where l.status = 'active'
  and l.expires_at > now()
  and not p.is_banned;

create or replace view public.profiles_public as
select id, full_name, avatar_url, role, account_type, verified, bio, created_at
from public.profiles
where not is_banned;

revoke all on public.listings_public from anon, authenticated;
revoke all on public.profiles_public from anon, authenticated;
grant select on public.listings_public to anon, authenticated;
grant select on public.profiles_public to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Explicit grants: anon must never read private tables directly
-- ---------------------------------------------------------------------------
revoke all on public.profiles from anon;
revoke all on public.listings from anon;
revoke all on public.listing_photos from anon;
revoke all on public.conversations from anon;
revoke all on public.messages from anon;
revoke all on public.saved_listings from anon;
revoke all on public.reports from anon;
revoke all on public.donations from anon;

grant select on public.listing_photos to anon;
grant insert on public.donations to anon;

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-photos',
  'listing-photos',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = true, file_size_limit = 5242880;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = true, file_size_limit = 2097152;

drop policy if exists "public read listing photos" on storage.objects;
create policy "public read listing photos"
on storage.objects for select
using (bucket_id = 'listing-photos');

drop policy if exists "landlords upload listing photos" on storage.objects;
create policy "landlords upload listing photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role in ('landlord', 'admin')
      and not p.is_banned
  )
);

drop policy if exists "landlords delete own listing photos" on storage.objects;
create policy "landlords delete own listing photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "public read avatars" on storage.objects;
create policy "public read avatars"
on storage.objects for select
using (bucket_id = 'avatars');

drop policy if exists "users upload own avatar" on storage.objects;
create policy "users upload own avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "users update own avatar" on storage.objects;
create policy "users update own avatar"
on storage.objects for update to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "users delete own avatar" on storage.objects;
create policy "users delete own avatar"
on storage.objects for delete to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.conversations;
exception
  when duplicate_object then null;
end $$;
