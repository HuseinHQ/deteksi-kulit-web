import { ArrowDownIcon, ArrowRightIcon, InfoIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PredictionResult } from "@/components/prediction-result";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { DISEASES } from "@/lib/diseases";
import { cn } from "@/lib/utils";
import { getDictionary, hasLocale } from "./dictionaries";

// Data ilustrasi untuk kartu contoh hasil di hero (bukan hasil nyata).
const SAMPLE = [
  { kelas: "Eczema", probabilitas: 0.71 },
  { kelas: "Atopic Dermatitis", probabilitas: 0.17 },
  { kelas: "Psoriasis Lichen Planus and related diseases", probabilitas: 0.06 },
];

// Warna penampang kulit (dekoratif, sama di tema terang & gelap).
const LAYER_COLORS = [
  "oklch(0.88 0.045 65)",
  "oklch(0.8 0.07 35)",
  "oklch(0.92 0.05 90)",
];

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const detectHref = `/${lang}/detect`;

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 pt-16 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-28">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
            {t.hero.eyebrow}
          </p>
          <h1 className="mt-5 font-serif text-6xl leading-[0.95] tracking-tight text-balance sm:text-7xl lg:text-8xl">
            {t.hero.title1}
            <br />
            <em className="text-primary">{t.hero.title2}</em>
          </h1>
          <p className="mt-7 max-w-lg text-lg text-pretty text-muted-foreground">
            {t.hero.description}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href={detectHref}
              className={buttonVariants({
                size: "lg",
                className: "h-11 px-5 text-base",
              })}
            >
              {t.hero.cta}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
            <a
              href="#cara-kerja"
              className={buttonVariants({
                variant: "ghost",
                size: "lg",
                className: "h-11 px-4 text-base",
              })}
            >
              {t.hero.secondary}
              <ArrowDownIcon data-icon="inline-end" />
            </a>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{t.hero.note}</p>
        </div>

        <ResultPreview t={t.preview} lang={lang} />
      </section>

      {/* Fakta singkat */}
      <section className="border-y bg-card">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-border md:grid-cols-4">
          {t.facts.map((f) => (
            <div
              key={f.value}
              className="flex flex-col-reverse justify-end gap-1 bg-card px-6 py-8"
            >
              <dt className="text-sm text-muted-foreground">{f.label}</dt>
              <dd className="font-serif text-4xl">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Tentang kulit */}
      <section
        id="tentang-kulit"
        className="mx-auto grid max-w-6xl scroll-mt-20 gap-14 px-6 py-24 lg:grid-cols-2 lg:py-32"
      >
        <div>
          <SectionHeading eyebrow={t.skin.eyebrow} title={t.skin.title} />
          <div className="mt-6 space-y-4 text-muted-foreground">
            {t.skin.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="mt-10 text-sm font-medium">{t.skin.functionsTitle}</h3>
          <ul className="mt-3 divide-y border-y">
            {t.skin.functions.map((f, i) => (
              <li key={f} className="flex gap-4 py-3 text-sm">
                <span className="font-mono text-xs leading-5 text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <figure className="self-start rounded-3xl border bg-card p-6 sm:p-8">
          <figcaption className="text-sm font-medium">
            {t.skin.layersTitle}
          </figcaption>
          <ol className="mt-6">
            {t.skin.layers.map((layer, i) => (
              <li
                key={layer.name}
                className="grid grid-cols-[5rem_1fr] gap-5 sm:grid-cols-[7rem_1fr]"
              >
                <div
                  aria-hidden
                  className={cn(
                    i === 0 && "h-16 rounded-t-2xl",
                    i === 1 && "h-36",
                    i === 2 && "h-24 rounded-b-2xl",
                  )}
                  style={{ background: LAYER_COLORS[i] }}
                />
                <div className="border-t py-3">
                  <p className="font-serif text-2xl">{layer.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {layer.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </figure>
      </section>

      {/* Cara kerja */}
      <section id="cara-kerja" className="scroll-mt-14 border-t bg-muted/40">
        <div className="mx-auto max-w-6xl px-6 py-24 lg:py-32">
          <SectionHeading eyebrow={t.how.eyebrow} title={t.how.title} />
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {t.how.steps.map((step, i) => (
              <li
                key={step.title}
                className="border-t border-foreground/80 pt-6"
              >
                <span className="font-serif text-5xl text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-lg font-medium">{step.title}</h3>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Daftar penyakit */}
      <section
        id="penyakit"
        className="mx-auto max-w-6xl scroll-mt-14 px-6 py-24 lg:py-32"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={t.diseases.eyebrow}
            title={t.diseases.title}
          />
          <div className="max-w-md space-y-3 text-sm text-muted-foreground">
            <p>{t.diseases.description}</p>
            <p className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2 rounded-full bg-destructive"
              />
              {t.diseases.urgent}
            </p>
          </div>
        </div>
        <ol className="mt-12 grid border-t sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
          {Object.entries(DISEASES).map(([key, d], i) => (
            <li key={key} className="flex gap-4 border-b py-4">
              <span className="w-5 shrink-0 font-mono text-xs leading-5 text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 text-sm">
                <p className="font-medium">{d[lang]}</p>
                {lang === "id" && (
                  <p lang="en" className="mt-0.5 text-xs text-muted-foreground">
                    {key}
                  </p>
                )}
              </div>
              {d.urgent && (
                <span
                  title={t.diseases.urgent}
                  className="mt-1.5 size-2 shrink-0 rounded-full bg-destructive"
                >
                  <span className="sr-only">{t.diseases.urgent}</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Tentang proyek */}
      <section id="tentang" className="scroll-mt-14 border-t">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-24 lg:grid-cols-2 lg:py-32">
          <div>
            <SectionHeading eyebrow={t.about.eyebrow} title={t.about.title} />
            <div className="mt-6 space-y-4 text-muted-foreground">
              {t.about.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className="self-end">
            <h3 className="text-sm font-medium">{t.about.stackTitle}</h3>
            <dl className="mt-3 divide-y border-y text-sm">
              {t.about.stack.map((s) => (
                <div key={s.label} className="flex justify-between gap-6 py-3">
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="text-right font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={`/${lang}/evaluation`}
              className={buttonVariants({
                variant: "outline",
                className: "mt-6",
              })}
            >
              {t.about.evaluation}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-14 border-t bg-muted/40">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.4fr] lg:py-32">
          <SectionHeading eyebrow={t.faq.eyebrow} title={t.faq.title} />
          <Accordion className="bg-card">
            {t.faq.items.map((item) => (
              <AccordionItem key={item.q}>
                <AccordionTrigger className="text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA + disclaimer */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-primary px-8 py-12 text-primary-foreground sm:px-12 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-xl font-serif text-4xl leading-tight text-balance sm:text-5xl">
              {t.cta.title}
            </h2>
            <p className="mt-3 opacity-85">{t.cta.description}</p>
          </div>
          <Link
            href={detectHref}
            className={buttonVariants({
              variant: "secondary",
              size: "lg",
              className: "h-11 px-5 text-base",
            })}
          >
            {t.cta.button}
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </div>
        <p className="mt-6 flex gap-3 text-sm text-muted-foreground">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t.disclaimer}
        </p>
      </section>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div>
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-4 max-w-xl font-serif text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl">
        {title}
      </h2>
    </div>
  );
}

function ResultPreview({
  t,
  lang,
}: {
  t: {
    label: string;
    file: string;
    top: string;
    others: string;
    disclaimer: string;
  };
  lang: "id" | "en";
}) {
  return (
    <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
      <figcaption className="mb-3 font-mono text-xs tracking-wider text-muted-foreground uppercase">
        {t.label}
      </figcaption>
      <div className="rounded-3xl border bg-card p-3 shadow-[0_1px_0_0_var(--border),0_24px_48px_-24px_oklch(0.3_0.05_40/0.25)]">
        {/* Ilustrasi foto kulit dengan bingkai pemindai */}
        <div
          aria-hidden
          className="relative aspect-[4/3] overflow-hidden rounded-2xl"
          style={{
            background:
              "radial-gradient(ellipse 22% 16% at 48% 52%, oklch(0.6 0.13 25 / 0.75), transparent 70%), radial-gradient(ellipse 34% 26% at 50% 54%, oklch(0.68 0.11 30 / 0.5), transparent 75%), radial-gradient(circle at 70% 30%, oklch(0.66 0.1 30 / 0.35) 0 3%, transparent 5%), radial-gradient(circle at 30% 70%, oklch(0.66 0.1 30 / 0.3) 0 2%, transparent 4%), linear-gradient(160deg, oklch(0.84 0.055 60), oklch(0.76 0.065 50))",
          }}
        >
          <div className="absolute inset-[22%] rounded-xl border border-dashed border-white/80" />
          {[
            "top-4 left-4 border-t-2 border-l-2",
            "top-4 right-4 border-t-2 border-r-2",
            "bottom-4 left-4 border-b-2 border-l-2",
            "bottom-4 right-4 border-b-2 border-r-2",
          ].map((c) => (
            <span key={c} className={cn("absolute size-6 border-white", c)} />
          ))}
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/35 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
            {t.file} · 299×299
          </span>
        </div>

        <div className="px-3 pt-5 pb-3">
          <PredictionResult topK={SAMPLE} lang={lang} labels={t} />

          <p className="mt-6 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
            <InfoIcon aria-hidden className="size-3.5" />
            {t.disclaimer}
          </p>
        </div>
      </div>
    </figure>
  );
}
