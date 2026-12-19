import { diseaseLabel } from "@/lib/diseases";
import { cn } from "@/lib/utils";

export type TopK = { kelas: string; probabilitas: number }[];

const pct = (p: number) => `${Math.round(p * 100)}%`;

/** Top-k hasil model: satu prediksi utama besar + sisanya sebagai bar kecil. */
export function PredictionResult({
  topK,
  lang,
  labels,
}: {
  topK: TopK;
  lang: "id" | "en";
  labels: { top: string; others: string };
}) {
  const [first, ...rest] = topK;
  return (
    <div>
      <p className="text-xs text-muted-foreground">{labels.top}</p>
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <p className="font-serif text-3xl text-balance">
          {diseaseLabel(first.kelas, lang)}
        </p>
        <p className="font-mono text-lg text-primary">
          {pct(first.probabilitas)}
        </p>
      </div>
      <Bar value={first.probabilitas} fill="bg-primary" className="mt-3" />

      {rest.length > 0 && (
        <>
          <p className="mt-6 text-xs text-muted-foreground">{labels.others}</p>
          <ul className="mt-2 space-y-3">
            {rest.map((r) => (
              <li key={r.kelas} className="text-sm">
                <div className="flex justify-between gap-4">
                  <span className="truncate">
                    {diseaseLabel(r.kelas, lang)}
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {pct(r.probabilitas)}
                  </span>
                </div>
                <Bar
                  value={r.probabilitas}
                  fill="bg-foreground/40"
                  className="mt-1.5"
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Bar({
  value,
  fill,
  className,
}: {
  value: number;
  fill: string;
  className?: string;
}) {
  return (
    <div
      className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn("h-full rounded-full", fill)}
        style={{ width: `${value * 100}%` }}
      />
    </div>
  );
}
