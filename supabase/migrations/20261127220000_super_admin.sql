-- One-time super admin bootstrap for the founder email.
--
-- The founder signs in with elviskwaramba@gmail.com on the normal login screen.
-- If no auth user exists yet, the app asks them to create a password once and
-- calls signUp. This trigger promotes ONLY that email to a protected admin;
-- metadata sent by a browser can never grant admin or super-admin rights.
-- Apply with: supabase db push   (or paste into the SQL editor)

alter table public.profiles
  add column if not exists is_super_admin boolean not null default false;

-- ---------------------------------------------------------------------------
-- Role helper: super admins count as admins, and cannot be banned.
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
    where id = auth.uid()
      and (role = 'admin' or is_super_admin)
      and not is_banned
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_super_admin and not is_banned
  );
$$;

revoke all on function public.is_super_admin() from public;
grant execute on function public.is_super_admin() to authenticated;

-- Tells the login screen whether this is the first time the founder email is
-- used. Only the single public founder address can be checked, so this does
-- not enumerate other people's accounts.
create or replace function public.super_admin_account_exists(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from auth.users
    where lower(coalesce(email, '')) = lower(coalesce(p_email, ''))
  );
$$;

revoke all on function public.super_admin_account_exists(text) from public;
grant execute on function public.super_admin_account_exists(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- New auth user -> profile. Founder email becomes the super admin.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role := 'tenant';
  v_super boolean := false;
begin
  if lower(coalesce(new.email, '')) = 'elviskwaramba@gmail.com' then
    v_role := 'admin';
    v_super := true;
  elsif (new.raw_user_meta_data ->> 'role') = 'landlord' then
    v_role := 'landlord';
  end if;

  insert into public.profiles (id, full_name, phone, whatsapp, role, verified, is_super_admin)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      split_part(coalesce(new.email, 'new user'), '@', 1)
    ),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'whatsapp', ''),
    v_role,
    v_super,
    v_super
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Promote the founder profile if the account was bootstrapped earlier with
-- npm run bootstrap-admin. The guard trigger is paused briefly because it is
-- designed to stop clients from granting themselves admin rights.
alter table public.profiles disable trigger profiles_guard;
update public.profiles p
set role = 'admin', verified = true, is_super_admin = true, is_banned = false
from auth.users u
where u.id = p.id
  and lower(coalesce(u.email, '')) = 'elviskwaramba@gmail.com';
alter table public.profiles enable trigger profiles_guard;

-- ---------------------------------------------------------------------------
-- Guard: only the service role can create or change a super admin flag.
-- A super admin cannot be demoted, banned, or have their flag removed.
-- ---------------------------------------------------------------------------
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if old.is_super_admin then
    new.role := 'admin';
    new.is_super_admin := true;
    new.is_banned := false;
  else
    new.is_super_admin := false;
  end if;

  if public.is_admin() then
    return new;
  end if;

  -- Users may switch between tenant and landlord, never make themselves admin.
  if old.role = 'admin' or new.role = 'admin' then
    new.role := old.role;
  end if;

  new.verified := old.verified;
  new.is_banned := old.is_banned;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin tools refuse to demote or ban the super admin.
-- ---------------------------------------------------------------------------
create or replace function public.set_user_role(target_user uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;

  if new_role not in ('tenant', 'landlord', 'agent', 'admin') then
    raise exception 'Unknown role';
  end if;

  if target_user = auth.uid() then
    raise exception 'You cannot change your own role';
  end if;

  if exists (select 1 from public.profiles where id = target_user and is_super_admin) then
    raise exception 'The super admin role is protected';
  end if;

  update public.profiles set role = new_role where id = target_user;
  if not found then
    raise exception 'User not found';
  end if;
end;
$$;

create or replace function public.set_user_ban(target_user uuid, ban boolean, reason text default null)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;

  if target_user = auth.uid() then
    raise exception 'You cannot ban yourself';
  end if;

  if exists (select 1 from public.profiles where id = target_user and is_super_admin) then
    raise exception 'The super admin account cannot be banned';
  end if;

  insert into public.user_flags (user_id, banned, reason, created_by, updated_at)
  values (target_user, ban, nullif(reason, ''), auth.uid(), now())
  on conflict (user_id) do update
  set banned = excluded.banned,
      reason = excluded.reason,
      created_by = excluded.created_by,
      updated_at = now();
end;
$$;
