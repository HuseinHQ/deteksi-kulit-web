"use client";

import { useRef } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { cn } from "@/lib/utils";

/** Area potong sebagai pecahan 0..1 dari ukuran foto. */
export type Crop = { x: number; y: number; w: number; h: number };
export const FULL_CROP: Crop = { x: 0, y: 0, w: 1, h: 1 };

const MIN = 0.15; // sisi terkecil area potong
const STEP = 0.02; // sekali tekan tombol panah

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const CORNERS = [
  { left: true, top: true, pos: "top-0 left-0 border-t-4 border-l-4" },
  { left: false, top: true, pos: "top-0 right-0 border-t-4 border-r-4" },
  { left: true, top: false, pos: "bottom-0 left-0 border-b-4 border-l-4" },
  { left: false, top: false, pos: "right-0 bottom-0 border-r-4 border-b-4" },
] as const;
type Corner = (typeof CORNERS)[number];

/** Geser satu sisi: `start` = sisi kiri/atas, selain itu sisi kanan/bawah. */
function resizeAxis(pos: number, size: number, delta: number, start: boolean) {
  if (!start) return [pos, clamp(size + delta, MIN, 1 - pos)];
  const next = clamp(pos + delta, 0, pos + size - MIN);
  return [next, pos + size - next];
}

function adjust(c: Crop, corner: Corner | null, dx: number, dy: number): Crop {
  if (!corner)
    return {
      ...c,
      x: clamp(c.x + dx, 0, 1 - c.w),
      y: clamp(c.y + dy, 0, 1 - c.h),
    };
  const [x, w] = resizeAxis(c.x, c.w, dx, corner.left);
  const [y, h] = resizeAxis(c.y, c.h, dy, corner.top);
  return { x, y, w, h };
}

/** Bingkai potong di atas foto. Induknya harus `relative` dan seukuran foto. */
export function CropEditor({
  crop,
  onChange,
  t,
}: {
  crop: Crop;
  onChange: (crop: Crop) => void;
  t: Dictionary["detect"]["crop"];
}) {
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);

  // corner null = memindahkan seluruh bingkai
  const handlers = (corner: Corner | null) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, crop };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const box = area.current?.getBoundingClientRect();
      const from = drag.current;
      if (!from || !box) return;
      const dx = (e.clientX - from.x) / box.width;
      const dy = (e.clientY - from.y) / box.height;
      onChange(adjust(from.crop, corner, dx, dy));
    },
    onLostPointerCapture: () => {
      drag.current = null;
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      const dx = { ArrowLeft: -STEP, ArrowRight: STEP }[e.key] ?? 0;
      const dy = { ArrowUp: -STEP, ArrowDown: STEP }[e.key] ?? 0;
      if (!dx && !dy) return;
      e.preventDefault(); // jangan menggulir halaman
      onChange(adjust(crop, corner, dx, dy));
    },
  });

  const focus =
    "touch-none outline-none focus-visible:ring-3 focus-visible:ring-ring";
  return (
    <div ref={area} className="absolute inset-0 overflow-hidden">
      <div
        className="absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.55)]"
        style={{
          left: `${crop.x * 100}%`,
          top: `${crop.y * 100}%`,
          width: `${crop.w * 100}%`,
          height: `${crop.h * 100}%`,
        }}
      >
        <button
          type="button"
          aria-label={t.move}
          className={cn(
            "absolute inset-0 cursor-move border border-white/80",
            focus,
          )}
          {...handlers(null)}
        />
        {CORNERS.map((corner, i) => (
          <button
            key={corner.pos}
            type="button"
            aria-label={t.corners[i]}
            className={cn(
              "absolute size-7 border-white",
              corner.left === corner.top
                ? "cursor-nwse-resize"
                : "cursor-nesw-resize",
              corner.pos,
              focus,
            )}
            {...handlers(corner)}
          />
        ))}
      </div>
    </div>
  );
}
