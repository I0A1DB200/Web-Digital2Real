-- These rows represent issued certificates, not self-reported completions.
-- An operator checks evidence and uploads the PDF privately before issuing it.
create table public.d2r_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sku text not null check (sku in (
    'env-001','env-002','env-003','env-004','inspection-cell','cobot-palletizing'
  )),
  completed_on date not null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  evidence_ref text not null check (char_length(btrim(evidence_ref)) between 1 and 150),
  check (completed_on <= (issued_at at time zone 'UTC')::date)
);
create unique index d2r_certificates_one_current_per_module
  on public.d2r_certificates (user_id, sku) where revoked_at is null;
alter table public.d2r_certificates enable row level security;
revoke all on table public.d2r_certificates from public, anon, authenticated;
grant select (id, user_id, sku, completed_on, issued_at, revoked_at)
  on table public.d2r_certificates to authenticated;
grant select, insert, update, delete on table public.d2r_certificates to service_role;
create policy certificate_owner_reads_only_current
  on public.d2r_certificates for select to authenticated
  using (user_id = (select auth.uid()) and revoked_at is null);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('d2r-certificates', 'd2r-certificates', false, 5242880, array['application/pdf']);

-- Restrictive policies also narrow any wider authenticated Storage policies.
create policy d2r_certificate_bucket_requires_matching_issued_row
  on storage.objects as restrictive for select to authenticated using (
    bucket_id <> 'd2r-certificates'
    or (
      (select auth.uid()) is not null and exists (
        select 1 from public.d2r_certificates c
        where c.user_id = (select auth.uid())
        and c.revoked_at is null
        and storage.objects.name = c.user_id::text || '/' || c.id::text || '.pdf'
      )
    )
  );
create policy d2r_certificate_bucket_denies_anonymous
  on storage.objects as restrictive for select to anon
  using (bucket_id <> 'd2r-certificates');
create policy d2r_certificate_owner_downloads_pdf
  on storage.objects for select to authenticated
  using (bucket_id = 'd2r-certificates');

create policy d2r_certificates_no_browser_upload
  on storage.objects as restrictive for insert to public
  with check (bucket_id <> 'd2r-certificates');
create policy d2r_certificates_no_browser_update
  on storage.objects as restrictive for update to public
  using (bucket_id <> 'd2r-certificates') with check (bucket_id <> 'd2r-certificates');
create policy d2r_certificates_no_browser_delete
  on storage.objects as restrictive for delete to public
  using (bucket_id <> 'd2r-certificates');
