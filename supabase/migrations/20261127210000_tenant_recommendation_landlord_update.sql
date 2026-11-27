-- Let a landlord move recommendations tied to their own listings through the follow-up
-- states. Admin access is already covered by the broader admin policy.

drop policy if exists "landlords update own tenant recommendations" on public.tenant_recommendations;
create policy "landlords update own tenant recommendations" on public.tenant_recommendations
  for update to authenticated
  using (landlord_id = auth.uid())
  with check (landlord_id = auth.uid());
