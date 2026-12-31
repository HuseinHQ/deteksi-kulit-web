import { z } from "zod";

// Kontrak respons FastAPI POST /predict (repo ../skripsi-deteksi-penyakit-kulit/server).
const PredictResponse = z.object({
  prediksi: z.string(),
  confidence: z.number().min(0).max(1),
  top_k: z
    .array(z.object({ kelas: z.string(), probabilitas: z.number() }))
    .min(1),
  model_version: z.string().min(1), // nama file model, mis. model_kulit_xception_v4.keras
});

export type Prediction = z.infer<typeof PredictResponse>;
export type InferenceError =
  | "invalid_image"
  | "too_large"
  | "guest_limit"
  | "unavailable";

/**
 * Kirim gambar ke server inferensi. Hanya dipanggil dari server.
 * guestIp: isi untuk tamu (FastAPI menghitung kuota per IP), null jika sudah login.
 */
export async function predict(
  image: Blob,
  guestIp: string | null,
): Promise<
  { ok: true; data: Prediction } | { ok: false; error: InferenceError }
> {
  const url = process.env.INFERENCE_API_URL;
  const key = process.env.INFERENCE_API_KEY;
  if (!url || !key)
    throw new Error(
      "INFERENCE_API_URL / INFERENCE_API_KEY belum diisi di .env.local",
    );

  const body = new FormData();
  body.append("file", image, "image.jpg");

  let res: Response;
  try {
    res = await fetch(`${url}/predict?top_k=3`, {
      method: "POST",
      body,
      headers: {
        "X-API-Key": key,
        ...(guestIp !== null && { "X-Guest-IP": guestIp }),
      },
      // HF Spaces yang sedang tidur butuh waktu untuk bangun.
      signal: AbortSignal.timeout(90_000),
    });
  } catch (e) {
    console.error("Inference server tidak bisa dihubungi:", e);
    return { ok: false, error: "unavailable" };
  }

  if (res.status === 400) return { ok: false, error: "invalid_image" };
  if (res.status === 413) return { ok: false, error: "too_large" };
  if (res.status === 429) return { ok: false, error: "guest_limit" };

  const json = res.ok ? await res.json().catch(() => null) : null;
  const parsed = PredictResponse.safeParse(json);
  if (!parsed.success) {
    console.error("Respons inference tidak valid:", res.status, json);
    return { ok: false, error: "unavailable" };
  }
  return { ok: true, data: parsed.data };
}
