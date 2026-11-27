-- Admin role and access tools: promote/demote helpers and a safe user ban flag.
-- Only admins can call these functions. They never expose the service role key.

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

  update public.profiles
  set role = new_role
  where id = target_user;

  if not found then
    raise exception 'User not found';
  end if;
end;
$$;

revoke all on function public.set_user_role(uuid, text) from public;
grant execute on function public.set_user_role(uuid, text) to authenticated;

create table if not exists public.user_flags (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  banned boolean not null default false,
  reason text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_flags enable row level security;

drop policy if exists "admins manage user flags" on public.user_flags;
create policy "admins manage user flags" on public.user_flags
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.is_user_banned(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.user_flags
    where user_id = target_user and banned = true
  );
$$;

revoke all on function public.is_user_banned(uuid) from public;
grant execute on function public.is_user_banned(uuid) to authenticated;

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

  insert into public.user_flags (user_id, banned, reason, created_by, updated_at)
  values (target_user, ban, nullif(reason, ''), auth.uid(), now())
  on conflict (user_id) do update
  set banned = excluded.banned,
      reason = excluded.reason,
      created_by = excluded.created_by,
      updated_at = now();
end;
$$;

revoke all on function public.set_user_ban(uuid, boolean, text) from public;
grant execute on function public.set_user_ban(uuid, boolean, text) to authenticated;
