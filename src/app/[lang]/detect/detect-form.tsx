"use client";

import {
  CheckIcon,
  CropIcon,
  ImageUpIcon,
  Loader2Icon,
  RotateCcwIcon,
  TriangleAlertIcon,
  XIcon,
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
import { type Crop, CropEditor, FULL_CROP } from "./crop-editor";

const MAX_UPLOAD = 10 * 1024 * 1024;
const MAX_SIDE = 1024;
const MODEL_SIDE = 299; // ukuran input model; foto yang lebih kecil terpaksa diperbesar

type Photo = {
  file: File; // foto asli, sumber setiap pemotongan agar resolusinya tidak turun
  fullUrl: string; // foto utuh, ditampilkan saat memotong
  url: string; // hasil potongan = yang dikirim ke model
  blob: Blob;
  crop: Crop;
  ratio: number; // lebar / tinggi foto utuh
  lowRes: boolean;
};

/** Potong, perkecil, ubah ke JPEG. createImageBitmap juga menerapkan rotasi EXIF foto HP. */
async function render(file: File, crop: Crop) {
  const bmp = await createImageBitmap(file);
  const ratio = bmp.width / bmp.height;
  const [w, h] = [bmp.width * crop.w, bmp.height * crop.h];
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak tersedia");
  ctx.fillStyle = "#fff"; // PNG transparan → latar putih, bukan hitam
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    bmp,
    bmp.width * crop.x,
    bmp.height * crop.y,
    w,
    h,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  bmp.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal encode JPEG"))),
      "image/jpeg",
      0.9,
    ),
  );
  return { blob, crop, ratio, lowRes: Math.min(w, h) < MODEL_SIDE };
}

export function DetectForm({
  lang,
  t,
}: {
  lang: Locale;
  t: Dictionary["detect"];
}) {
  const [state, action, pending] = useActionState(detect, { status: "idle" });
  const [image, setImage] = useState<Photo | null>(null);
  const [cropDraft, setCropDraft] = useState<Crop | null>(null); // null = tidak sedang memotong
  const [localError, setLocalError] = useState<InferenceError | null>(null);
  // true = hasil action yang tersimpan milik foto sebelumnya, jangan ditampilkan
  const [stale, setStale] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [slow, setSlow] = useState(false);

  const { url, fullUrl } = image ?? {};
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);
  useEffect(() => {
    if (fullUrl) return () => URL.revokeObjectURL(fullUrl);
  }, [fullUrl]);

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
    setCropDraft(null);
    if (!file.type.startsWith("image/")) {
      setLocalError("invalid_image");
      return;
    }
    if (file.size > MAX_UPLOAD) {
      setLocalError("too_large");
      return;
    }
    try {
      const full = await render(file, FULL_CROP);
      setImage({
        ...full,
        file,
        // dua URL terpisah: url dibuang setiap kali dipotong ulang, fullUrl tidak
        url: URL.createObjectURL(full.blob),
        fullUrl: URL.createObjectURL(full.blob),
      });
    } catch {
      setImage(null);
      setLocalError("invalid_image");
    }
  }

  async function applyCrop() {
    if (!image || !cropDraft) return;
    const cropped = await render(image.file, cropDraft);
    setImage({
      ...image,
      ...cropped,
      url: URL.createObjectURL(cropped.blob),
    });
    setCropDraft(null);
    setStale(true); // hasil lama milik potongan sebelumnya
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
    setCropDraft(null);
    setStale(true);
    setLocalError(null);
  }

  const error =
    localError ?? (!stale && state.status === "error" ? state.error : null);
  const done = !stale && state.status === "done" ? state : null;
  const result = done?.result ?? null;

  return (
    <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-8">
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
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-muted">
              {cropDraft ? (
                // Kotak seukuran foto (bukan bidang 4:3), agar bingkai pas di atas foto
                <div
                  className={cn(
                    "relative",
                    image.ratio >= 4 / 3 ? "w-full" : "h-full",
                  )}
                  style={{ aspectRatio: image.ratio }}
                >
                  <Image src={image.fullUrl} alt="" fill unoptimized />
                  <CropEditor
                    crop={cropDraft}
                    onChange={setCropDraft}
                    t={t.crop}
                  />
                </div>
              ) : (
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
              )}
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
            <p
              aria-live="polite"
              className="flex gap-2 px-1 pt-3 text-sm text-muted-foreground"
            >
              {image.lowRes && !cropDraft && (
                <TriangleAlertIcon
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
              )}
              {cropDraft
                ? t.crop.editing
                : image.lowRes
                  ? t.crop.lowRes
                  : t.crop.hint}
            </p>
          )}

          {image && cropDraft && (
            <div className="flex flex-wrap items-center gap-2 px-1 pt-3">
              <Button
                variant="ghost"
                size="lg"
                className="mr-auto"
                onClick={() => setCropDraft(FULL_CROP)}
              >
                {t.crop.full}
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={() => setCropDraft(null)}
              >
                {t.crop.cancel}
              </Button>
              <Button size="lg" onClick={applyCrop}>
                {t.crop.apply}
              </Button>
            </div>
          )}

          {image && !cropDraft && (
            <div className="flex flex-wrap items-center justify-end gap-2 px-1 pt-3">
              <Button
                variant="outline"
                size="lg"
                className="mr-auto"
                disabled={pending}
                onClick={() =>
                  setCropDraft(
                    image.crop === FULL_CROP
                      ? { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }
                      : image.crop,
                  )
                }
              >
                <CropIcon data-icon="inline-start" />
                {t.crop.start}
              </Button>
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
      </div>

      {/* Kanan: hasil */}
      <section
        aria-live="polite"
        aria-busy={pending}
        className="rounded-3xl border bg-card p-6 sm:p-8 lg:row-span-2"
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

      {/* Panduan: di HP tampil setelah hasil, di desktop di bawah form */}
      <div>
        <h2 className="font-serif text-2xl">{t.tips.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.tips.why}</p>
        <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <TipList title={t.tips.doTitle} items={t.tips.do}>
            <CheckIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
          </TipList>
          <TipList title={t.tips.avoidTitle} items={t.tips.avoid}>
            <XIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
          </TipList>
        </div>
      </div>
    </div>
  );
}

function TipList({
  title,
  items,
  children: icon,
}: {
  title: string;
  items: string[];
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="mt-2 divide-y border-y">
        {items.map((item) => (
          <li key={item} className="flex gap-3 py-2.5 text-sm">
            {icon}
            {item}
          </li>
        ))}
      </ul>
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
