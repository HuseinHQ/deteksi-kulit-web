"use server";

import { type InferenceError, type Prediction, predict } from "@/lib/inference";

export type DetectState =
  | { status: "idle" }
  | { status: "error"; error: InferenceError }
  | { status: "done"; result: Prediction };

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

  // ponytail: tamu tidak dibatasi (rate limit), tambahkan sebelum deploy publik.
  const res = await predict(image);
  return res.ok
    ? { status: "done", result: res.data }
    : { status: "error", error: res.error };
}
