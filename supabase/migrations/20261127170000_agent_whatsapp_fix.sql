-- Fix: store the agent's WhatsApp number separately from the public phone number.

drop function if exists public.register_agent(text, text, text, text, text, text, text, text, text, text);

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
