-- Add a source to landlord and seller call-back requests so the admin console
-- can tell rental enquiries from sale enquiries.

drop function if exists public.request_landlord_callback(text, text, text, text, integer, text);

create or replace function public.request_landlord_callback(
  p_full_name text,
  p_phone text,
  p_email text default null,
  p_suburb text default null,
  p_properties integer default null,
  p_message text default null,
  p_source text default 'website'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(coalesce(p_full_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_source text := case
    when p_source in ('website', 'sell-your-home') then p_source
    else 'website'
  end;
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
    message,
    source
  )
  values (
    left(v_name, 120),
    left(v_phone, 32),
    nullif(left(trim(coalesce(p_email, '')), 200), ''),
    nullif(left(trim(coalesce(p_suburb, '')), 120), ''),
    case when p_properties between 1 and 500 then p_properties else null end,
    nullif(left(trim(coalesce(p_message, '')), 1000), ''),
    v_source
  );
end;
$$;

revoke all on function public.request_landlord_callback(text, text, text, text, integer, text, text) from public;
grant execute on function public.request_landlord_callback(text, text, text, text, integer, text, text) to anon, authenticated;
