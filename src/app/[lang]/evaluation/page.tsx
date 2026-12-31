import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DISEASES, diseaseLabel } from "@/lib/diseases";
import { cn } from "@/lib/utils";
import { getDictionary, hasLocale } from "../dictionaries";
import { computeMetrics, topConfusions } from "./metrics";
import report from "./report.json";

const { perClass, total, accuracy, f1 } = computeMetrics(report.matrix);
const ranked = perClass.toSorted((a, b) => b.recall - a.recall);
const melanomaRecall =
  perClass[report.classes.indexOf("Melanoma Skin Cancer Nevi and Moles")]
    .recall;
const confusions = topConfusions(report.matrix, 5);

const no = (i: number) => String(i + 1).padStart(2, "0");

/** Isi {nama} di teks kamus. */
const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/evaluation">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { title: t.evaluation.title };
}

export default async function EvaluationPage({
  params,
}: PageProps<"/[lang]/evaluation">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.evaluation;

  const int = new Intl.NumberFormat(lang);
  const pct = new Intl.NumberFormat(lang, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const pct0 = new Intl.NumberFormat(lang, { style: "percent" });
  const name = (i: number) => diseaseLabel(report.classes[i], lang);

  const stats = [
    { value: pct.format(report.top3_accuracy), ...t.stats.top3 },
    { value: pct.format(accuracy), ...t.stats.top1 },
    { value: pct.format(f1), ...t.stats.f1 },
    { value: int.format(total), ...t.stats.total },
  ];
  const confidence = [
    { ...report.confident, label: t.confidence.sure },
    { ...report.unsure, label: t.confidence.unsure },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-12 pb-20 lg:pt-16">
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        {t.eyebrow}
      </p>
      <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-none tracking-tight text-balance sm:text-6xl">
        {t.heading}
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {fill(t.description, { total: int.format(total) })}
      </p>

      <dl className="mt-10 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col bg-card p-6">
            <dt className="text-sm font-medium">{s.label}</dt>
            <dd className="order-first font-serif text-5xl">{s.value}</dd>
            <dd className="mt-2 text-sm text-muted-foreground">
              {fill(s.desc, { chance: pct.format(1 / perClass.length) })}
            </dd>
          </div>
        ))}
      </dl>

      {/* Keyakinan vs akurasi */}
      <Section title={t.confidence.title} desc={t.confidence.desc}>
        <ul className="space-y-6">
          {confidence.map((c) => (
            <li key={c.label}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm">
                  <span className="font-medium">{c.label}</span>{" "}
                  <span className="text-muted-foreground">
                    {fill(t.confidence.count, { n: int.format(c.n) })}
                  </span>
                </span>
                <span className="font-mono text-lg">
                  {pct.format(c.accuracy)}
                </span>
              </div>
              <Bar value={c.accuracy} className="mt-2 h-2" />
            </li>
          ))}
        </ul>
      </Section>

      {/* Per penyakit */}
      <Section title={t.perClass.title} desc={t.perClass.desc}>
        <p className="mb-6 flex items-start gap-2 text-sm">
          <UrgentDot label={dict.diseases.urgent} />
          {fill(t.perClass.urgentNote, {
            melanoma: pct0.format(melanomaRecall),
          })}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-medium">{t.perClass.disease}</th>
                <th className="py-2 pr-4 text-right font-medium sm:w-52 sm:text-left">
                  {t.perClass.recall}
                </th>
                <th className="py-2 pr-4 text-right font-medium">
                  {t.perClass.precision}
                </th>
                <th className="py-2 text-right font-medium sm:pr-4">F1</th>
                <th className="hidden py-2 text-right font-medium sm:table-cell">
                  {t.perClass.support}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {ranked.map((c) => (
                <tr key={c.index}>
                  <th scope="row" className="py-2.5 pr-4 text-left font-normal">
                    <span className="flex items-start gap-2">
                      {name(c.index)}
                      {DISEASES[report.classes[c.index]]?.urgent && (
                        <UrgentDot label={dict.diseases.urgent} />
                      )}
                    </span>
                  </th>
                  <td className="py-2.5 pr-4">
                    <span className="flex items-center justify-end gap-3">
                      <Bar
                        value={c.recall}
                        className="hidden h-2 flex-1 sm:block"
                      />
                      <span className="w-9 text-right font-mono">
                        {pct0.format(c.recall)}
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono text-muted-foreground">
                    {pct0.format(c.precision)}
                  </td>
                  <td className="py-2.5 text-right sm:pr-4 font-mono text-muted-foreground">
                    {pct0.format(c.f1)}
                  </td>
                  <td className="hidden py-2.5 text-right font-mono text-muted-foreground sm:table-cell">
                    {int.format(c.support)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Kekeliruan */}
      <Section title={t.confusion.title} desc={t.confusion.desc}>
        <ol className="divide-y border-y">
          {confusions.map((c) => (
            <li
              key={`${c.actual}-${c.guess}`}
              className="flex items-center justify-between gap-6 py-3 text-sm"
            >
              <span>
                {name(c.actual)}{" "}
                <ArrowRightIcon
                  role="img"
                  aria-label={t.confusion.guessedAs}
                  className="mx-1 inline size-3.5 text-muted-foreground"
                />{" "}
                {name(c.guess)}
              </span>
              <span className="shrink-0 text-right font-mono">
                {pct0.format(c.share)}{" "}
                <span className="text-muted-foreground">
                  ({c.count}/{c.support})
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <section className="mt-16 border-t pt-10">
        <h2 className="font-serif text-3xl">{t.matrix.title}</h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          {t.matrix.desc}
        </p>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: area gulir harus bisa digulir dengan keyboard */}
        <div className="mt-6 overflow-x-auto pb-2" tabIndex={0}>
          <table className="border-separate border-spacing-0.5 text-[11px]">
            <caption className="sr-only">{t.matrix.title}</caption>
            <thead>
              <tr>
                <th className="pr-3 text-left font-normal text-muted-foreground">
                  {t.matrix.axes}
                </th>
                {perClass.map((c) => (
                  <th
                    key={c.index}
                    scope="col"
                    title={name(c.index)}
                    className="font-mono font-normal text-muted-foreground"
                  >
                    {no(c.index)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.matrix.map((row, i) => (
                <tr key={report.classes[i]}>
                  <th
                    scope="row"
                    title={name(i)}
                    className="sticky left-0 bg-background pr-3 text-left font-normal"
                  >
                    <span className="flex gap-2">
                      <span className="font-mono text-muted-foreground">
                        {no(i)}
                      </span>
                      <span className="hidden w-52 truncate sm:block">
                        {name(i)}
                      </span>
                    </span>
                  </th>
                  {row.map((count, j) => {
                    const share = count / perClass[i].support;
                    return (
                      <td
                        // biome-ignore lint/suspicious/noArrayIndexKey: kolom = nomor kelas, urutannya tetap
                        key={j}
                        title={fill(t.matrix.cell, {
                          actual: name(i),
                          guess: name(j),
                          count: String(count),
                          share: pct0.format(share),
                        })}
                        className={cn(
                          "h-7 min-w-8 rounded-sm text-center font-mono",
                          share > 0.8 && "text-primary-foreground",
                          i === j && "font-semibold",
                        )}
                        style={{
                          background: `color-mix(in oklab, var(--primary) ${share * 100}%, var(--muted))`,
                        }}
                      >
                        {count || ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          0%
          <span
            aria-hidden
            className="h-2 w-40 rounded-full bg-linear-to-r from-muted to-primary"
          />
          100% {t.matrix.legend}
        </div>
      </section>

      <Section title={t.method.title} desc={t.method.desc}>
        <ul className="divide-y border-y text-sm">
          {t.method.items.map((item) => (
            <li key={item} className="py-3">
              {fill(item, {
                train: int.format(report.split.train),
                val: int.format(report.split.val),
                test: int.format(report.split.test),
              })}
            </li>
          ))}
        </ul>
        <p className="mt-4 font-mono text-xs text-muted-foreground">
          {t.method.model}: {report.model}
        </p>
      </Section>
    </main>
  );
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-16 grid gap-8 border-t pt-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
      <div>
        <h2 className="font-serif text-3xl text-balance">{title}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block overflow-hidden rounded-full bg-muted", className)}
    >
      <span
        className="block h-full rounded-full bg-primary"
        style={{ width: `${value * 100}%` }}
      />
    </span>
  );
}

function UrgentDot({ label }: { label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="mt-1.5 size-2 shrink-0 rounded-full bg-destructive"
    />
  );
}
