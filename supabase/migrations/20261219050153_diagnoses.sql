-- Riwayat deteksi milik pengguna yang login. Hasil bersifat immutable (tidak ada UPDATE).

create table public.diagnoses (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  image_path      text not null,  -- path di bucket privat 'diagnoses': {user_id}/{id}.jpg
  predicted_class text not null,  -- string kelas persis dari API (lihat src/lib/diseases.ts)
  confidence      real not null check (confidence between 0 and 1),
  top_k           jsonb not null, -- array {kelas, probabilitas} dari API
  model_version   text not null,
  created_at      timestamptz not null default now()
);

create index diagnoses_user_created_idx on public.diagnoses (user_id, created_at desc);

alter table public.diagnoses enable row level security;

-- Akses Data API hanya untuk pengguna login (tamu tidak menyimpan riwayat). Tanpa UPDATE.
revoke all on public.diagnoses from anon, authenticated;
grant select, insert, delete on public.diagnoses to authenticated;

-- (select auth.uid()) dievaluasi sekali per query, bukan per baris.
create policy "diagnoses: lihat milik sendiri" on public.diagnoses
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "diagnoses: tambah milik sendiri" on public.diagnoses
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "diagnoses: hapus milik sendiri" on public.diagnoses
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Storage: bucket PRIVAT untuk foto (data medis sensitif). Tampilkan via signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('diagnoses', 'diagnoses', false, 4194304, array['image/jpeg']);

-- Pengguna hanya bisa mengakses folder {auth.uid()}/ miliknya.
create policy "foto diagnoses: lihat milik sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'diagnoses' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "foto diagnoses: unggah milik sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'diagnoses' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "foto diagnoses: hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'diagnoses' and (storage.foldername(name))[1] = (select auth.uid())::text);
