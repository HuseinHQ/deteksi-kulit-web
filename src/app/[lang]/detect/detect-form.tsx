"use client";

import {
  CheckIcon,
  ImageUpIcon,
  Loader2Icon,
  RotateCcwIcon,
  TriangleAlertIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useEffectEvent, useState } from "react";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { PredictionResult, ResultAlerts } from "@/components/prediction-result";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import type { InferenceError } from "@/lib/inference";
import { cn } from "@/lib/utils";
import { detect } from "./actions";

const MAX_UPLOAD = 10 * 1024 * 1024;
const MAX_SIDE = 1024; // model hanya butuh 299×299

/** Perkecil & ubah ke JPEG. createImageBitmap juga menerapkan rotasi EXIF foto HP. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak tersedia");
  ctx.fillStyle = "#fff"; // PNG transparan → latar putih, bukan hitam
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal encode JPEG"))),
      "image/jpeg",
      0.9,
    ),
  );
}

export function DetectForm({
  lang,
  t,
}: {
  lang: Locale;
  t: Dictionary["detect"];
}) {
  const [state, action, pending] = useActionState(detect, { status: "idle" });
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [localError, setLocalError] = useState<InferenceError | null>(null);
  // true = hasil action yang tersimpan milik foto sebelumnya, jangan ditampilkan
  const [stale, setStale] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!image) return;
    const { url } = image;
    return () => URL.revokeObjectURL(url);
  }, [image]);

  useEffect(() => {
    if (!pending) return;
    const id = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(id);
  }, [pending]);

  // Ctrl+V di mana saja pada halaman: ambil file gambar pertama dari clipboard
  const onPaste = useEffectEvent((e: ClipboardEvent) => {
    if (pending) return;
    const file = Array.from(e.clipboardData?.files ?? []).find((f) =>
      f.type.startsWith("image/"),
    );
    if (!file) return; // teks biasa: biarkan perilaku paste bawaan
    e.preventDefault();
    pick(file);
  });

  useEffect(() => {
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  async function pick(file: File | undefined) {
    if (!file) return;
    setStale(true);
    setLocalError(null);
    if (!file.type.startsWith("image/")) {
      setLocalError("invalid_image");
      return;
    }
    if (file.size > MAX_UPLOAD) {
      setLocalError("too_large");
      return;
    }
    try {
      const blob = await shrink(file);
      setImage({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setImage(null);
      setLocalError("invalid_image");
    }
  }

  function submit() {
    if (!image) return;
    const fd = new FormData();
    fd.append("image", image.blob, "image.jpg");
    setStale(false);
    setSlow(false);
    action(fd);
  }

  function reset() {
    setImage(null);
    setStale(true);
    setLocalError(null);
  }

  const error =
    localError ?? (!stale && state.status === "error" ? state.error : null);
  const done = !stale && state.status === "done" ? state : null;
  const result = done?.result ?? null;

  return (
    <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      {/* Kiri: unggah */}
      <div>
        <form
          action={submit}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files[0]);
          }}
          className={cn(
            "rounded-3xl border bg-card p-3 transition-colors",
            dragging && "border-primary bg-primary/5",
          )}
        >
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="peer sr-only"
            disabled={pending}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = ""; // agar file yang sama bisa dipilih lagi
            }}
          />
          {image ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
              <Image
                src={image.url}
                alt=""
                fill
                unoptimized
                className={cn(
                  "object-contain transition-opacity",
                  pending && "opacity-60",
                )}
              />
            </div>
          ) : (
            <label
              htmlFor="photo"
              className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-foreground/20 px-6 text-center transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-ring/30 hover:bg-muted/50"
            >
              <span className="grid size-12 place-items-center rounded-full bg-muted">
                <ImageUpIcon aria-hidden className="size-5" />
              </span>
              <span className="font-medium">{t.dropTitle}</span>
              <span className="text-sm text-muted-foreground">
                {t.dropHint}
              </span>
            </label>
          )}

          {image && (
            <div className="flex flex-wrap items-center justify-end gap-2 px-1 pt-3">
              <label
                htmlFor="photo"
                aria-disabled={pending}
                className={buttonVariants({
                  variant: "ghost",
                  size: "lg",
                  className:
                    "cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-50",
                })}
              >
                {t.change}
              </label>
              <Button type="submit" size="lg" disabled={pending || !!result}>
                {pending && (
                  <Loader2Icon
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                )}
                {pending ? t.analyzing : t.analyze}
              </Button>
            </div>
          )}
        </form>

        <h2 className="mt-8 text-sm font-medium">{t.tipsTitle}</h2>
        <ul className="mt-3 divide-y border-y">
          {t.tips.map((tip, i) => (
            <li key={tip} className="flex gap-4 py-3 text-sm">
              <span className="font-mono text-xs leading-5 text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Kanan: hasil */}
      <section
        aria-live="polite"
        aria-busy={pending}
        className="rounded-3xl border bg-card p-6 sm:p-8"
      >
        {pending ? (
          <div className="flex h-full min-h-72 flex-col items-center justify-center gap-3 text-center">
            <Loader2Icon
              aria-hidden
              className="size-6 animate-spin text-primary"
            />
            <p className="font-medium">{t.analyzing}</p>
            {slow && (
              <p className="max-w-xs text-sm text-muted-foreground">{t.slow}</p>
            )}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>
              {error === "guest_limit" ? t.guestLimitTitle : t.errorTitle}
            </AlertTitle>
            <AlertDescription>
              {t.errors[error]}{" "}
              {error === "guest_limit" && (
                <Link href={`/${lang}/login`}>{t.guestLimitLogin}</Link>
              )}
            </AlertDescription>
          </Alert>
        ) : result ? (
          <div>
            <h2 className="mb-6 font-mono text-xs tracking-wider text-muted-foreground uppercase">
              {t.resultTitle}
            </h2>
            <PredictionResult topK={result.top_k} lang={lang} labels={t} />

            <div className="mt-8">
              <ResultAlerts topK={result.top_k} labels={t} />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-sm text-muted-foreground">
              <SaveStatus saved={done?.saved} lang={lang} t={t} />
              <Button variant="outline" onClick={reset}>
                <RotateCcwIcon data-icon="inline-start" />
                {t.retry}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-72 flex-col items-center justify-center gap-2 text-center">
            <p className="font-serif text-2xl">{t.emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{t.emptyDesc}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function SaveStatus({
  saved,
  lang,
  t,
}: {
  saved: string | undefined;
  lang: Locale;
  t: Dictionary["detect"];
}) {
  const link = "font-medium text-foreground underline-offset-4 hover:underline";
  if (saved === "guest")
    return (
      <p>
        {t.notSaved}{" "}
        <Link href={`/${lang}/login`} className={link}>
          {t.loginToSave}
        </Link>
      </p>
    );
  if (saved === "failed" || !saved)
    return (
      <p className="flex items-center gap-2 text-destructive">
        <TriangleAlertIcon aria-hidden className="size-4" />
        {t.saveFailed}
      </p>
    );
  return (
    <p className="flex items-center gap-2">
      <CheckIcon aria-hidden className="size-4 text-primary" />
      {t.saved}{" "}
      <Link href={`/${lang}/history/${saved}`} className={link}>
        {t.viewSaved}
      </Link>
    </p>
  );
}
