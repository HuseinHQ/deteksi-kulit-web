import { InfoIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { DetectForm } from "./detect-form";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/detect">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.detect.title, description: t.detect.description };
}

export default async function DetectPage({
  params,
}: PageProps<"/[lang]/detect">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-12 pb-20 lg:pt-16">
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {t.detect.eyebrow}
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-none tracking-tight sm:text-6xl">
        {t.detect.heading}
      </h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        {t.detect.description}
      </p>

      <DetectForm lang={lang} t={t.detect} />

      <p className="mt-10 flex gap-3 text-sm text-muted-foreground">
        <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t.disclaimer}
      </p>
    </main>
  );
}
