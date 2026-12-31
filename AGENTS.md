<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# Project Brief — Web Deteksi Penyakit Kulit

> Website skripsi: deteksi penyakit kulit dari foto memakai model CNN **Xception** (23 kelas DermNet).
> Bagian ini ditulis manual. Teks di antara marker `<!-- BEGIN/END:nextjs-* -->` dikelola `next dev`, jangan diedit.
> Ubah bagian **Keputusan** hanya jika pemilik proyek memintanya. Bagian **Belum diputuskan** jangan dikerjakan tanpa bertanya dulu.

## Tujuan

1. **Landing page** untuk promosi.
2. **Deteksi**: upload foto kulit, tampilkan prediksi + top-3 + info penyakit. **Tamu boleh mencoba** (hasil tidak disimpan).
3. **Akun + riwayat**: pengguna yang login, hasilnya tersimpan; bisa melihat daftar & detail riwayat serta menghapusnya.
4. Fitur lain akan ditambah bertahap. Jangan membuat scaffolding "untuk nanti".

## Keputusan (sudah final)

| Hal | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, TS strict, React Compiler | Sudah terpasang |
| UI | Tailwind v4 + shadcn (style `base-rhea`, **Base UI**, bukan Radix), ikon `lucide-react` | Sudah terpasang. Tambah komponen: `bunx --bun shadcn@latest add <nama>` |
| Lint/format | Biome (`bun run lint`, `bun run format`). **Bukan ESLint/Prettier** | Sudah terpasang |
| Package manager | **Bun** | `bun.lock` |
| Auth + DB + Storage | **Supabase** (Auth email/password, Postgres + RLS, Storage) via `@supabase/ssr` | Satu layanan untuk semuanya. **Tidak pakai Cloudinary** |
| Inferensi | FastAPI terpisah (repo `../skripsi-deteksi-penyakit-kulit/server`) | Model Python/TensorFlow |
| Pola arsitektur | **Next.js sebagai BFF**: browser → Server Action → FastAPI → simpan ke Supabase | FastAPI tetap stateless, URL & key tidak terlihat publik |
| i18n | **Indonesia (default `id`) + Inggris (`en`)**, sub-path `/[lang]/...`, kamus JSON bawaan (pola resmi di `node_modules/next/dist/docs/app/guides/internationalization.md`), **tanpa library i18n** | Dua bahasa saja, kamus sederhana sudah cukup |
| Deploy | **Sementara: laptop + Cloudflare Quick Tunnel** (`bun run demo`), gratis. Hanya web yang dibuka ke internet, FastAPI tetap di localhost | Pemilik proyek belum mau membayar hosting. Model 262 MB + TF butuh RAM ±1,1 GB, tidak muat di Vercel; Docker Space di Hugging Face butuh paket PRO. Jika nanti perlu selalu online: Vercel + Google Cloud Run (`server/deploy.sh PROJECT_ID` di repo Python, belum pernah dijalankan) |
| Admin / role | **Tidak ada di MVP** | Ditunda |

## Library (yang dipakai & yang sengaja TIDAK dipakai)

Aturan: tambah dependency hanya jika fitur bawaan React/Next/browser tidak cukup. Library di luar daftar ini harus ditanyakan ke pemilik proyek dulu.

| Kebutuhan | Pakai | Jangan tambahkan |
|---|---|---|
| Validasi (respons FastAPI, form multi-field) | **`zod`** (v4). Schema didefinisikan di file yang memakainya. Cek sederhana (1–2 `if`, mis. tipe/ukuran file) tidak perlu Zod | – |
| Form | `<form action={serverAction}>` + `useActionState` / `useFormStatus` (React 19) | react-hook-form, formik |
| Ambil data | Server Component + Supabase server client | TanStack Query, SWR, axios (pakai `fetch`) |
| State | `useState` lokal | Zustand, Redux, Context global |
| DB | `@supabase/supabase-js` + `@supabase/ssr`. Tipe dari `supabase gen types typescript` → `src/lib/supabase/database.types.ts` | Prisma, Drizzle (RLS hanya berlaku lewat client Supabase) |
| Migrasi | Supabase CLI (devDependency `supabase`): `bunx supabase migration new <nama>` → `bunx supabase db push --remote` (CLI v3: tanpa `--remote` menargetkan stack lokal); lalu `bun run db:types`. Atau lewat MCP Supabase (`apply_migration`), lalu samakan nama file lokal dengan versi di `list_migrations` | – |
| Upload + drag & drop | `<input type="file" accept="image/*">` + event drag/drop bawaan | react-dropzone |
| Perkecil gambar | `createImageBitmap` + `canvas.toBlob('image/jpeg', 0.9)` | browser-image-compression |
| Potong (crop) gambar | `detect/crop-editor.tsx` (pointer events + tombol panah), dipotong dari file asli lewat canvas | react-image-crop, cropperjs |
| Toast | `sonner` via `bunx --bun shadcn@latest add sonner` | react-hot-toast |
| Dark mode | **`next-themes`** (`attribute="class"`, `<html suppressHydrationWarning>`). Variabel `.dark` sudah ada di `globals.css` | – |
| Format tanggal/angka | `Intl.DateTimeFormat` / `Intl.NumberFormat` dengan locale `lang` | date-fns, dayjs, moment |
| Env vars | Dibaca langsung di modul server yang memakainya (mis. `lib/inference.ts`), lempar error jelas jika kosong | t3-env, file `env.ts` terpisah |
| i18n | Kamus JSON (lihat di atas) | next-intl, i18next |
| `className` | `cn()` dari `@/lib/utils` (paket `cn`) | clsx/tailwind-merge manual |
| Testing | **Playwright** (E2E, folder `e2e/`) + `bun test` untuk fungsi murni | Jest, Vitest, Testing Library |

Testing:
- Playwright menguji alur utama: landing → deteksi tamu → hasil; register → login → deteksi → muncul di riwayat → hapus; ganti bahasa. Hasil tes bisa dipakai di bab pengujian skripsi (black-box).
- `e2e/auth.spec.ts` membuat akun sungguhan di project Supabase (email `e2e-<timestamp>@...`). Syarat: "Confirm email" mati (cek: `GET {SUPABASE_URL}/auth/v1/settings` → `mailer_autoconfirm: true`), agar tidak ada email terkirim ke alamat palsu. Hapus akun tes berkala: `delete from auth.users where email like 'e2e-%'`.
- E2E memakai FastAPI lokal (`INFERENCE_API_URL=http://localhost:8000`) dan gambar sintetis `e2e/fixtures/skin.jpg` (bukan citra DermNet, jangan commit citra dataset). Jangan menguji lewat tunnel atau server online (tes jadi flaky).
- Menjalankan: (1) FastAPI: `cd ../skripsi-deteksi-penyakit-kulit && CUDA_VISIBLE_DEVICES= python3 -m uvicorn --app-dir server main:app --port 8000 --env-file .env`; (2) `bunx playwright test` (otomatis menjalankan `bun dev`, atau set `BASE_URL` untuk server yang sudah jalan). Sekali saja di mesin baru: `bunx playwright install chromium --only-shell` + `sudo bunx playwright install-deps chromium`.

## Arsitektur

```
Browser ──(FormData: gambar yg sudah diperkecil)──▶ Server Action (Next.js, Vercel)
                                                      │ 1. POST {INFERENCE_API_URL}/predict  (header X-API-Key)
                                                      │ 2. jika login: upload gambar → Supabase Storage (bucket privat)
                                                      │ 3. jika login: insert baris → tabel diagnoses
                                                      ▼
                                               return hasil ke UI
Server Components ──▶ baca riwayat langsung via Supabase server client (RLS yang membatasi akses)
```

Aturan pola (sengaja sederhana):
- **Baca data** di Server Component langsung lewat Supabase server client. **Mutasi** lewat Server Action. Route Handler (`app/api/...`) hanya jika ada klien non-browser yang butuh.
- **Tanpa** repository/service layer, DI, atau class wrapper. Fungsi biasa di `src/lib/`.
- `'use client'` hanya untuk komponen yang butuh interaksi (form upload, preview, dropzone).
- Otorisasi **selalu dicek di server** (Server Action / RLS). `proxy.ts` hanya untuk refresh session Supabase + redirect locale dan redirect optimistik, **bukan** satu-satunya pengaman.
- Validasi input di setiap batas kepercayaan (Server Action): tipe file `image/*`, ukuran, user id dari session (bukan dari form).

## Gotcha Next.js 16 (baca docs di `node_modules/next/dist/docs/` sebelum menulis kode)

- `middleware.ts` **sudah diganti** menjadi `src/proxy.ts` (export `proxy`). Lihat `app/getting-started/proxy.md`.
- Server Action body default **1 MB**. Set `experimental.serverActions.bodySizeLimit: '4mb'` di `next.config.ts`. Vercel membatasi body ±4.5 MB, jadi **perkecil gambar di client** (canvas → JPEG, sisi terpanjang ≤1024 px) sebelum dikirim. Model hanya memakai 299×299, jadi akurasi tidak terpengaruh.
- `params` berupa Promise: `const { lang } = await params`. Gunakan helper global `PageProps<'/[lang]'>` / `LayoutProps`.
- Root layout pindah ke `src/app/[lang]/layout.tsx` (set `<html lang={lang}>`).

## Struktur folder (target)

```
src/
  proxy.ts                      # refresh session Supabase + redirect ke /id atau /en
  app/[lang]/
    layout.tsx
    page.tsx                    # landing (sudah ada)
    dictionaries.ts             # getDictionary(lang), hasLocale, locales
    dictionaries/id.json, en.json # semua teks UI; bentuk kedua file harus identik
    detect/page.tsx             # halaman deteksi (sudah ada)
    detect/detect-form.tsx      # client: dropzone, potong + resize, panggil action, tampilkan hasil, panduan foto
    detect/crop-editor.tsx      # client: bingkai potong; area = pecahan 0..1 dari foto
    detect/actions.ts           # Server Action: validasi → predict → simpan ke Storage + tabel jika login
    evaluation/page.tsx         # evaluasi model: metrik, tabel per penyakit, confusion matrix (server component)
    evaluation/metrics.ts       # precision/recall/F1 dihitung dari confusion matrix
    evaluation/report.json      # data dari model/evaluate_model.py (repo Python); perbarui jika model diganti
    login/page.tsx, register/page.tsx # tipis, memanggil auth/auth-page.tsx
    auth/actions.ts, auth/auth-form.tsx, auth/auth-page.tsx # signIn/signUp/signOut + form + kerangka halaman
    history/page.tsx            # daftar riwayat (wajib login, 60 terbaru, signed URL 1 jam)
    history/[id]/page.tsx       # detail + history/[id]/delete-button.tsx (AlertDialog)
    history/actions.ts          # deleteDiagnosis: hapus foto dulu, lalu baris
    history/format.ts           # formatDate (WIB), SIGNED_URL_TTL
  components/ui/                # shadcn (generated)
  components/site-shell.tsx     # SiteHeader, SiteFooter, Logo (dirender di layout)
  components/header-controls.tsx # client: ThemeToggle, LanguageSwitch
  components/prediction-result.tsx # PredictionResult (top-k), ResultAlerts (urgent/kurang yakin), pct, LOW_CONFIDENCE
  lib/
    utils.ts                    # cn()
    supabase/server.ts           # createClient() server + supabaseEnv(). client.ts baru dibuat jika ada komponen client yang butuh
    inference.ts                # predict(): fetch ke FastAPI + validasi respons (Zod) + kode error
    diseases.ts                 # 23 kelas: nama API → {id, en, urgent?} (deskripsi ditambah nanti)
supabase/migrations/*.sql       # skema DB, dicommit
```
Letakkan kode di dekat route yang memakainya. Pindahkan ke `lib/`/`components/` hanya jika dipakai di ≥2 tempat.

## Kontrak API inferensi (FastAPI)

`POST {INFERENCE_API_URL}/predict?top_k=3`, multipart `file`, maks 10 MB.
```json
{ "prediksi": "Eczema", "confidence": 0.8123,
  "top_k": [{ "kelas": "Eczema", "probabilitas": 0.8123 }, ...],
  "model_version": "model_kulit_xception_v4.keras" }
```
Header: `X-API-Key` (wajib, server FastAPI menolak menyala tanpa env `INFERENCE_API_KEY`), `X-Guest-IP` (hanya untuk tamu; tanpa header ini tidak ada batas).
Kuota tamu: 10 deteksi berhasil per IP per jam (`BATAS_TAMU`, `JENDELA_DETIK` di `server/main.py`), fixed window di memori satu proses. Jangan jalankan uvicorn dengan `--workers` > 1.
Error: `400` bukan gambar, `401` API key salah, `413` > 10 MB, `429` kuota tamu habis. `GET /` → `{status, model}` (nama file model).
- Nama kelas = string persis dari `model/class_names.txt` (23 kelas, bahasa Inggris). Label tampilan diambil dari `src/lib/diseases.ts`. **Jangan** ubah string kelas yang disimpan di DB.
- Request pertama bisa lambat (model baru dimuat, atau cold start jika nanti di Cloud Run). UI wajib punya loading state dan pesan error/timeout yang jelas. FastAPI hanya boleh satu proses/instance karena kuota tamu dihitung di memori.

## Skema data (Supabase)

```sql
-- ringkasan; file asli: supabase/migrations/*_diagnoses.sql
create table public.diagnoses (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users(id) on delete cascade,
  image_path      text not null,              -- path di bucket privat 'diagnoses': {user_id}/{id}.jpg
  predicted_class text not null,              -- string kelas persis dari API
  confidence      real not null check (confidence between 0 and 1),
  top_k           jsonb not null,             -- array {kelas, probabilitas} dari API
  model_version   text not null,
  created_at      timestamptz not null default now()
);
create index on public.diagnoses (user_id, created_at desc);
alter table public.diagnoses enable row level security;
-- policy select/insert/delete: auth.uid() = user_id. Tidak ada update (hasil immutable).
```
- Storage: bucket **privat** `diagnoses`, policy: user hanya bisa akses folder `{auth.uid()}/`. Tampilkan gambar via **signed URL**. Foto medis = data sensitif, jangan pernah dibuat public.
- Nama user: simpan di `user_metadata.full_name` saat register. Tabel `profiles` baru dibuat jika ada fitur personalisasi yang membutuhkannya.
- Hapus riwayat = hapus baris **dan** file storage-nya.

## Env vars (`.env.local`, jangan dicommit)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # anon/publishable key
INFERENCE_API_URL=                      # server-only, tanpa NEXT_PUBLIC_
INFERENCE_API_KEY=                      # server-only, wajib; nilainya sama dengan INFERENCE_API_KEY di .env repo Python
```

## UX & aspek medis (wajib)

- Setiap halaman hasil menampilkan **disclaimer**: hasil bukan diagnosis medis, konsultasikan ke dokter.
- Selalu tampilkan top-3 beserta persentase, bukan hanya prediksi teratas.
- Kelas berisiko (mis. *Melanoma*, *Actinic Keratosis/BCC*) → tampilkan anjuran segera ke dokter (pakai field `urgent` di `diseases.ts`).
- Aksesibilitas dasar: label form, alt text, kontras, bisa dipakai dengan keyboard.

## Perintah

`bun dev` · `bun run build` · `bun run demo` · `bun run lint` · `bun run format` · `bunx --bun shadcn@latest add <komponen>` · `bun test` · `bunx playwright test`
Sebelum menyatakan selesai: `bun run lint` dan `bun run build` harus lulus. Jika alur utama berubah, tes Playwright terkait juga harus lulus.

## Roadmap

1. ~~**Fondasi**~~ (selesai: route `[lang]`, kamus, `proxy.ts` + refresh sesi Supabase, next-themes, Playwright, migrasi `diagnoses` + bucket). `database.types.ts` masih ditulis manual sampai `bun run db:types` dijalankan.
2. ~~**Deteksi tamu**~~ (selesai: `/[lang]/detect`, peringatan confidence < 50% & kategori `urgent` di top-3).
3. ~~**Auth**~~ (selesai: register/login/logout email + password; header Masuk / Riwayat + nama + Keluar). Tanpa route konfirmasi email: "Confirm email" dimatikan di dashboard Supabase.
4. ~~**Riwayat**~~ (selesai: simpan saat login, list + detail + hapus, tes `e2e/history.spec.ts`).
5. ~~**Landing page**~~ (selesai: `src/app/[lang]/page.tsx`; CTA mengarah ke `/[lang]/detect` yang belum ada).
6. Online: sementara `bun run demo`; deploy permanen ditunda.

## Belum diputuskan / TODO

- [x] **FastAPI** (repo Python): cek header `X-API-Key` dan `model_version` di respons `/predict`.
- [x] Ambang *confidence* rendah: **< 0.5** → peringatan "model kurang yakin" (`LOW_CONFIDENCE` di `detect-form.tsx`).
- [ ] Isi deskripsi & saran untuk 23 kelas (`diseases.ts`): sumber referensinya dari mana?
- [ ] Validasi "ini bukan foto kulit" (model tetap akan memberi salah satu dari 23 kelas untuk gambar apa pun).
- [ ] Login via Google (OAuth)? Belum masuk MVP.
- [x] Rate limit deteksi tamu: 10 per IP per jam, di FastAPI. Pengguna login belum dibatasi.
- [x] Halaman evaluasi model (`/[lang]/evaluation`, link di section Tentang + footer).
- [ ] Fitur pasca-MVP: halaman ensiklopedia penyakit, admin dashboard.
