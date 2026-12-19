import { ArrowLeftIcon, ImageOffIcon, InfoIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  PredictionResult,
  ResultAlerts,
  type TopK,
} from "@/components/prediction-result";
import { buttonVariants } from "@/components/ui/button";
import { diseaseLabel } from "@/lib/diseases";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, hasLocale } from "../../dictionaries";
import { formatDate, SIGNED_URL_TTL } from "../format";
import { DeleteButton } from "./delete-button";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/history/[id]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.history.detailTitle };
}

export default async function HistoryDetailPage({
  params,
}: PageProps<"/[lang]/history/[id]">) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect(`/${lang}/login`);

  // RLS: baris milik orang lain tidak terlihat → 404.
  const { data: row, error } = await supabase
    .from("diagnoses")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!row) notFound();

  const t = await getDictionary(lang);
  const topK = row.top_k as TopK; // ditulis oleh detect/actions.ts dari respons yang sudah divalidasi
  const { data: signed } = await supabase.storage
    .from("diagnoses")
    .createSignedUrl(row.image_path, SIGNED_URL_TTL);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-10 pb-20 lg:pt-14">
      <Link
        href={`/${lang}/history`}
        className={buttonVariants({ variant: "ghost", className: "-ml-3" })}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        {t.history.back}
      </Link>

      <h1 className="mt-6 font-serif text-5xl leading-none tracking-tight sm:text-6xl">
        {diseaseLabel(row.predicted_class, lang)}
      </h1>
      <p className="mt-4 text-muted-foreground">
        <time dateTime={row.created_at}>
          {formatDate(lang, row.created_at)}
        </time>
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="self-start rounded-3xl border bg-card p-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
            {signed ? (
              <Image
                src={signed.signedUrl}
                alt={t.history.photoAlt}
                fill
                unoptimized
                loading="eager"
                className="object-contain"
              />
            ) : (
              <ImageOffIcon
                aria-hidden
                className="absolute inset-0 m-auto size-6 text-muted-foreground"
              />
            )}
          </div>
        </div>

        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <h2 className="mb-6 font-mono text-xs tracking-wider text-muted-foreground uppercase">
            {t.detect.resultTitle}
          </h2>
          <PredictionResult topK={topK} lang={lang} labels={t.detect} />
          <div className="mt-8">
            <ResultAlerts topK={topK} labels={t.detect} />
          </div>

          <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t pt-5 text-sm">
            <dt className="text-muted-foreground">{t.history.model}</dt>
            <dd className="truncate font-mono text-xs leading-5">
              {row.model_version}
            </dd>
          </dl>
          <div className="mt-6 flex justify-end">
            <DeleteButton lang={lang} id={row.id} t={t.history} />
          </div>
        </section>
      </div>

      <p className="mt-10 flex gap-3 text-sm text-muted-foreground">
        <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t.disclaimer}
      </p>
    </main>
  );
}
