import type { Locale } from "../dictionaries";

// ponytail: zona waktu tetap WIB (server Vercel = UTC). Pindah ke render di client jika pengguna lintas zona.
export const formatDate = (lang: Locale, iso: string) =>
  new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

/** Signed URL berlaku 1 jam; halaman dirender ulang setiap dibuka. */
export const SIGNED_URL_TTL = 60 * 60;
