import { ImageOffIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { pct } from "@/components/prediction-result";
import { buttonVariants } from "@/components/ui/button";
import { DISEASES, diseaseLabel } from "@/lib/diseases";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, hasLocale } from "../dictionaries";
import { formatDate, SIGNED_URL_TTL } from "./format";

// ponytail: tanpa paginasi, tampilkan N terbaru + catatan jika lebih. Tambah ?page jika riwayat sering > N.
const LIMIT = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/history">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.history.title };
}

export default async function HistoryPage({
  params,
}: PageProps<"/[lang]/history">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect(`/${lang}/login`);

  const t = await getDictionary(lang);
  const {
    data: rows,
    count,
    error,
  } = await supabase
    .from("diagnoses")
    .select("id, image_path, predicted_class, confidence, created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .limit(LIMIT);
  if (error) throw error;

  const signed = rows.length
    ? await supabase.storage.from("diagnoses").createSignedUrls(
        rows.map((r) => r.image_path),
        SIGNED_URL_TTL,
      )
    : null;
  const urlOf = new Map(signed?.data?.map((s) => [s.path, s.signedUrl]));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-12 pb-20 lg:pt-16">
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {t.history.eyebrow}
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none tracking-tight sm:text-6xl">
        {t.history.title}
      </h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        {t.history.description}
      </p>

      {rows.length === 0 ? (
        <div className="mt-10 flex min-h-72 flex-col items-center justify-center gap-2 rounded-3xl border border-dashed px-6 text-center">
          <p className="font-serif text-2xl">{t.history.empty}</p>
          <p className="text-sm text-muted-foreground">{t.history.emptyDesc}</p>
          <Link
            href={`/${lang}/detect`}
            className={buttonVariants({ className: "mt-4" })}
          >
            {t.history.emptyCta}
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((r, i) => {
              const url = urlOf.get(r.image_path);
              const label = diseaseLabel(r.predicted_class, lang);
              return (
                <li key={r.id}>
                  <Link
                    href={`/${lang}/history/${r.id}`}
                    className="group block rounded-3xl border bg-card p-3 transition-colors hover:border-foreground/20"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                      {url ? (
                        <Image
                          src={url}
                          alt=""
                          fill
                          unoptimized
                          loading={i < 3 ? "eager" : "lazy"} // baris pertama terlihat langsung
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <ImageOffIcon
                          aria-hidden
                          className="absolute inset-0 m-auto size-6 text-muted-foreground"
                        />
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-3 px-1 pt-3">
                      <p className="flex min-w-0 items-center gap-2 font-medium">
                        {DISEASES[r.predicted_class]?.urgent && (
                          <span
                            role="img"
                            aria-label={t.history.urgentMark}
                            className="size-1.5 shrink-0 rounded-full bg-destructive"
                          />
                        )}
                        <span className="truncate">{label}</span>
                      </p>
                      <p className="font-mono text-sm text-primary">
                        {pct(r.confidence)}
                      </p>
                    </div>
                    <p className="px-1 pt-1 pb-1 text-sm text-muted-foreground">
                      <time dateTime={r.created_at}>
                        {formatDate(lang, r.created_at)}
                      </time>
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
          {(count ?? 0) > LIMIT && (
            <p className="mt-6 text-sm text-muted-foreground">
              {t.history.limitNote
                .replace("{shown}", String(LIMIT))
                .replace("{total}", String(count))}
            </p>
          )}
        </>
      )}
    </main>
  );
}
