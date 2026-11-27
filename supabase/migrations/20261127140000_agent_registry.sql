-- Agent registry: every agent must be tied to a named owner and a written mandate.
-- Tenants can check an agent by phone or code without seeing the owner's phone number.

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  full_name text not null,
  phone text not null,
  whatsapp text,
  agency_name text,
  suburb text,
  landlord_name text not null,
  landlord_phone text,
  property_suburb text,
  property_address text,
  mandate_reference text,
  message text,
  verification_code text not null unique,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null,
  constraint agents_name_len check (char_length(full_name) between 2 and 120),
  constraint agents_phone_len check (char_length(phone) between 7 and 32),
  constraint agents_landlord_len check (char_length(landlord_name) between 2 and 120),
  constraint agents_message_len check (message is null or char_length(message) <= 1000)
);

create index if not exists agents_status_idx on public.agents (status, created_at desc);
create index if not exists agents_phone_idx on public.agents (phone);
create index if not exists agents_code_idx on public.agents (verification_code);

alter table public.agents enable row level security;

drop policy if exists "admins manage agents" on public.agents;
create policy "admins manage agents" on public.agents
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "users read own agent record" on public.agents;
create policy "users read own agent record" on public.agents
  for select to authenticated
  using (user_id = auth.uid());

create or replace function public.register_agent(
  p_full_name text,
  p_phone text,
  p_whatsapp text default null,
  p_agency_name text default null,
  p_suburb text default null,
  p_landlord_name text default null,
  p_landlord_phone text default null,
  p_property_suburb text default null,
  p_property_address text default null,
  p_mandate_reference text default null,
  p_message text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := regexp_replace(trim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_whatsapp text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9+]', '', 'g');
  v_landlord text := regexp_replace(trim(coalesce(p_landlord_name, '')), '\s+', ' ', 'g');
  v_digits text := regexp_replace(v_phone, '[^0-9]', '', 'g');
  v_code text;
  v_existing text;
begin
  if char_length(v_name) < 2 then
    raise exception 'Enter your full name.';
  end if;

  if char_length(v_digits) < 7 then
    raise exception 'Enter a phone number tenants can reach you on.';
  end if;

  if char_length(v_landlord) < 2 then
    raise exception 'Enter the owner’s name. An agent must be tied to an owner.';
  end if;

  -- One registration per phone in ten minutes. Return the existing code so an
  -- agent who refreshes the page does not create a second record.
  select verification_code into v_existing
  from public.agents
  where regexp_replace(phone, '[^0-9]', '', 'g') = v_digits
    and created_at > now() - interval '10 minutes'
  order by created_at desc
  limit 1;

  if v_existing is not null then
    return v_existing;
  end if;

  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.agents where verification_code = v_code);
  end loop;

  insert into public.agents (
    user_id,
    full_name,
    phone,
    whatsapp,
    agency_name,
    suburb,
    landlord_name,
    landlord_phone,
    property_suburb,
    property_address,
    mandate_reference,
    message,
    verification_code
  )
  values (
    auth.uid(),
    left(v_name, 120),
    left(v_phone, 32),
    nullif(left(v_whatsapp, 32), ''),
    nullif(left(trim(coalesce(p_agency_name, '')), 120), ''),
    nullif(left(trim(coalesce(p_suburb, '')), 120), ''),
    left(v_landlord, 120),
    nullif(regexp_replace(coalesce(p_landlord_phone, ''), '[^0-9+]', '', 'g'), ''),
    nullif(left(trim(coalesce(p_property_suburb, '')), 120), ''),
    nullif(left(trim(coalesce(p_property_address, '')), 240), ''),
    nullif(left(trim(coalesce(p_mandate_reference, '')), 240), ''),
    nullif(left(trim(coalesce(p_message, '')), 1000), ''),
    v_code
  );

  return v_code;
end;
$$;

revoke all on function public.register_agent(text, text, text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.register_agent(text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

create or replace function public.lookup_agent(p_identifier text)
returns table (
  full_name text,
  agency_name text,
  suburb text,
  status text,
  verification_code text,
  linked_landlord text,
  verified_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    a.full_name,
    a.agency_name,
    a.suburb,
    a.status,
    a.verification_code,
    case
      when a.status = 'verified' then
        nullif(
          trim(
            split_part(trim(a.landlord_name), ' ', 1) || ' ' ||
            left(split_part(trim(a.landlord_name), ' ', 2), 1) || '.'
          ),
          ''
        )
      else null
    end as linked_landlord,
    case when a.status = 'verified' then a.reviewed_at else null end as verified_at
  from public.agents a
  where upper(a.verification_code) = upper(trim(coalesce(p_identifier, '')))
     or (
        regexp_replace(coalesce(p_identifier, ''), '[^0-9]', '', 'g') <> ''
        and regexp_replace(a.phone, '[^0-9]', '', 'g') = regexp_replace(p_identifier, '[^0-9]', '', 'g')
     )
  order by
    case a.status when 'verified' then 0 when 'pending' then 1 else 2 end,
    a.created_at desc
  limit 1;
$$;

revoke all on function public.lookup_agent(text) from public;
grant execute on function public.lookup_agent(text) to anon, authenticated;
