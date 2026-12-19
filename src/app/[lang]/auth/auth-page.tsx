import { ShieldCheckIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, hasLocale } from "../dictionaries";
import { AuthForm } from "./auth-form";

type Mode = "login" | "register";

export async function authMetadata(
  lang: string,
  mode: Mode,
): Promise<Metadata> {
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.auth[mode].title, description: t.auth[mode].description };
}

/** Kerangka halaman login & daftar (dipakai login/page.tsx dan register/page.tsx). */
export async function AuthPage({ lang, mode }: { lang: string; mode: Mode }) {
  if (!hasLocale(lang)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect(`/${lang}/detect`); // sudah login

  const t = await getDictionary(lang);
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 pt-12 pb-20 lg:pt-20">
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {t.auth[mode].title}
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none tracking-tight">
        {t.auth[mode].heading}
      </h1>
      <p className="mt-4 text-muted-foreground">{t.auth[mode].description}</p>

      <AuthForm mode={mode} lang={lang} t={t.auth} />

      <p className="mt-10 flex gap-3 border-t pt-5 text-sm text-muted-foreground">
        <ShieldCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t.auth.privacy}
      </p>
    </main>
  );
}
