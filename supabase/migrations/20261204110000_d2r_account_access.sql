-- D2R account boundary. Manage grants only through a trusted operator/server.
create table public.d2r_access_grants (
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null check (sku ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  revoked_at timestamptz,
  primary key (user_id, sku),
  check (ends_at is null or ends_at > starts_at)
);
alter table public.d2r_access_grants enable row level security;
revoke all on table public.d2r_access_grants from public, anon, authenticated;
grant select on table public.d2r_access_grants to authenticated;
grant select, insert, update, delete on table public.d2r_access_grants to service_role;
create policy account_reads_only_own_active_access on public.d2r_access_grants
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and revoked_at is null and starts_at <= now()
    and (ends_at is null or ends_at > now())
  );
