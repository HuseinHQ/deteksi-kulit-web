/** Baris = penyakit sebenarnya, kolom = tebakan model. */
export type Matrix = number[][];

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Precision, recall, F1 per kelas + rata-rata berbobot jumlah foto (sama dengan sklearn "weighted avg"). */
export function computeMetrics(matrix: Matrix) {
  const perClass = matrix.map((row, i) => {
    const hit = row[i];
    const support = sum(row);
    const predicted = sum(matrix.map((r) => r[i]));
    return {
      index: i,
      support,
      precision: predicted ? hit / predicted : 0,
      recall: support ? hit / support : 0,
      f1: support + predicted ? (2 * hit) / (support + predicted) : 0,
    };
  });
  const total = sum(perClass.map((c) => c.support));
  return {
    perClass,
    total,
    accuracy: sum(matrix.map((row, i) => row[i])) / total,
    f1: sum(perClass.map((c) => c.f1 * c.support)) / total,
  };
}

/** Kekeliruan tersering: bagian foto penyakit `actual` yang ditebak sebagai `guess`. */
export const topConfusions = (matrix: Matrix, n: number) =>
  matrix
    .flatMap((row, actual) =>
      row.map((count, guess) => ({
        actual,
        guess,
        count,
        support: sum(row),
        share: count / sum(row),
      })),
    )
    .filter((c) => c.actual !== c.guess)
    .sort((a, b) => b.share - a.share)
    .slice(0, n);
