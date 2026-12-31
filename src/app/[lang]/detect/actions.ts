"use server";

import { headers } from "next/headers";
import { type InferenceError, type Prediction, predict } from "@/lib/inference";
import { createClient } from "@/lib/supabase/server";

export type DetectState =
  | { status: "idle" }
  | { status: "error"; error: InferenceError }
  | {
      status: "done";
      result: Prediction;
      /** id riwayat; "guest" = tidak login; "failed" = gagal disimpan */
      saved: string | "guest" | "failed";
    };

// Client sudah memperkecil gambar (≤1024 px), jadi 4 MB sudah sangat longgar.
const MAX_BYTES = 4 * 1024 * 1024;

export async function detect(
  _prev: DetectState,
  formData: FormData,
): Promise<DetectState> {
  const image = formData.get("image");
  if (!(image instanceof File) || !image.type.startsWith("image/")) {
    return { status: "error", error: "invalid_image" };
  }
  if (image.size > MAX_BYTES) return { status: "error", error: "too_large" };

  const supabase = await createClient();
  const userId = (await supabase.auth.getClaims()).data?.claims.sub;

  const res = await predict(image, userId ? null : await clientIp());
  if (!res.ok) return { status: "error", error: res.error };

  const saved = userId
    ? await save(supabase, userId, image, res.data)
    : "guest";
  return { status: "done", result: res.data, saved };
}

/**
 * IP pengunjung = entri terakhir x-forwarded-for, yang ditulis proxy di depan web.
 * Entri sebelumnya bisa dipalsukan: Cloudflare Tunnel menambahkan IP asli di belakang
 * header kiriman browser. (Vercel menimpa header ini, jadi isinya hanya satu entri.)
 */
async function clientIp() {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "unknown";
}

/** Upload foto ke bucket privat lalu catat barisnya. Hasil tetap ditampilkan walau gagal. */
async function save(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  image: File,
  p: Prediction,
): Promise<string | "failed"> {
  const id = crypto.randomUUID();
  const path = `${userId}/${id}.jpg`; // policy storage: folder pertama = auth.uid()
  const bucket = supabase.storage.from("diagnoses");

  const upload = await bucket.upload(path, image, {
    contentType: "image/jpeg",
  });
  if (upload.error) {
    console.error("Upload foto gagal:", upload.error);
    return "failed";
  }
  const { error } = await supabase.from("diagnoses").insert({
    id,
    image_path: path,
    predicted_class: p.prediksi,
    confidence: p.confidence,
    top_k: p.top_k,
    model_version: p.model_version,
  });
  if (error) {
    console.error("Simpan riwayat gagal:", error);
    await bucket.remove([path]); // jangan tinggalkan foto tanpa baris
    return "failed";
  }
  return id;
}
