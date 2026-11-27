-- Security hardening after the first end-to-end test.
--
-- 1. Signed-in users can read landlord profiles (needed for listings) and the
--    profiles of people they are chatting with — not every tenant's phone number.
-- 2. Profiles are created by the auth trigger only; clients cannot insert one.
-- 3. Conversations must point at the real landlord of an active listing.
-- 4. Conversation participants keep access to the listing and its photos after
--    the property is marked rented.
-- 5. Landlords cannot use renew_listing() to reactivate a suspended or rejected
--    listing behind an admin's back.
-- 6. profiles_public only exposes landlords.

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
drop policy if exists "signed-in users read profiles" on public.profiles;

create policy "signed-in users read relevant profiles"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or public.is_admin()
  or role in ('landlord', 'admin')
  or exists (
    select 1
    from public.conversations c
    where (c.tenant_id = auth.uid() and c.landlord_id = profiles.id)
       or (c.landlord_id = auth.uid() and c.tenant_id = profiles.id)
  )
);

drop policy if exists "users insert own profile" on public.profiles;
revoke insert on public.profiles from authenticated;

-- ---------------------------------------------------------------------------
-- Conversations
-- ---------------------------------------------------------------------------
drop policy if exists "tenants start conversations" on public.conversations;

create policy "tenants start conversations"
on public.conversations for insert to authenticated
with check (
  tenant_id = auth.uid()
  and landlord_id <> auth.uid()
  and landlord_id = (
    select l.landlord_id
    from public.listings l
    where l.id = listing_id
      and l.status = 'active'
      and l.expires_at > now()
  )
);

-- Conversation participants can still open the listing after it is rented.
drop policy if exists "participants read their conversation listing" on public.listings;
create policy "participants read their conversation listing"
on public.listings for select to authenticated
using (
  exists (
    select 1
    from public.conversations c
    where c.listing_id = listings.id
      and (c.tenant_id = auth.uid() or c.landlord_id = auth.uid())
  )
);

drop policy if exists "participants read photos of their conversation listing" on public.listing_photos;
create policy "participants read photos of their conversation listing"
on public.listing_photos for select to authenticated
using (
  exists (
    select 1
    from public.conversations c
    where c.listing_id = listing_photos.listing_id
      and (c.tenant_id = auth.uid() or c.landlord_id = auth.uid())
  )
);

-- ---------------------------------------------------------------------------
-- Renewal
-- ---------------------------------------------------------------------------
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
    and landlord_id = auth.uid()
    and status in ('active', 'rented')
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and not p.is_banned
    );

  if not found then
    raise exception 'Listing not found or cannot be renewed';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Public landlord view
-- ---------------------------------------------------------------------------
create or replace view public.profiles_public as
select id, full_name, avatar_url, role, account_type, verified, bio, created_at
from public.profiles
where not is_banned
  and role = 'landlord';

revoke all on public.profiles_public from anon, authenticated;
grant select on public.profiles_public to anon, authenticated;
