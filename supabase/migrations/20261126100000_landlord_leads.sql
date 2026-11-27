-- Landlord acquisition leads.
-- The public site records a call-back request without an account.
-- Only admins can read or update the pipeline.
--
-- Inserts go through a security-definer function so we can normalise phone
-- numbers and quietly drop duplicate requests without exposing the table.

create table public.landlord_leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  suburb text,
  properties smallint,
  message text,
  status text not null default 'new',
  source text not null default 'website',
  created_at timestamptz not null default now(),
  constraint landlord_leads_name_len check (char_length(full_name) between 2 and 120),
  constraint landlord_leads_phone_len check (char_length(phone) between 7 and 32),
  constraint landlord_leads_message_len check (message is null or char_length(message) <= 1000),
  constraint landlord_leads_properties_range check (properties is null or properties between 1 and 500),
  constraint landlord_leads_status_check check (status in ('new', 'contacted', 'converted', 'closed'))
);

create index landlord_leads_status_idx on public.landlord_leads (status, created_at desc);
create index landlord_leads_created_idx on public.landlord_leads (created_at desc);

alter table public.landlord_leads enable row level security;

create policy "admins read landlord leads"
on public.landlord_leads for select to authenticated
using (public.is_admin());

create policy "admins update landlord leads"
on public.landlord_leads for update to authenticated
using (public.is_admin())
with check (public.is_admin());

revoke all on public.landlord_leads from anon;
revoke all on public.landlord_leads from authenticated;
grant select, update on public.landlord_leads to authenticated;

create or replace function public.request_landlord_callback(
  p_full_name text,
  p_phone text,
  p_email text default null,
  p_suburb text default null,
  p_properties integer default null,
  p_message text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(coalesce(p_full_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
begin
  if char_length(v_name) < 2 then
    raise exception 'Please enter your name.';
  end if;

  if char_length(v_phone) < 7 then
    raise exception 'Please enter a valid phone number.';
  end if;

  -- Keep the pipeline clean: one request per phone number every ten minutes.
  if exists (
    select 1
    from public.landlord_leads
    where regexp_replace(phone, '[^0-9+]', '', 'g') = v_phone
      and created_at > now() - interval '10 minutes'
  ) then
    return;
  end if;

  insert into public.landlord_leads (
    full_name,
    phone,
    email,
    suburb,
    properties,
    message
  )
  values (
    left(v_name, 120),
    left(v_phone, 32),
    nullif(left(trim(coalesce(p_email, '')), 200), ''),
    nullif(left(trim(coalesce(p_suburb, '')), 120), ''),
    case when p_properties between 1 and 500 then p_properties else null end,
    nullif(left(trim(coalesce(p_message, '')), 1000), '')
  );
end;
$$;

revoke all on function public.request_landlord_callback(text, text, text, text, integer, text) from public;
grant execute on function public.request_landlord_callback(text, text, text, text, integer, text) to anon, authenticated;
