-- In-app account deletion for Play Store compliance.
-- Deleting the auth user cascades to profiles, listings, photos, messages,
-- saved listings and reports through the foreign keys in the init migration.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in before requesting account deletion.';
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
