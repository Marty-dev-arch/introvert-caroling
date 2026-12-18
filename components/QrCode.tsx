"use client";

import { useEffect, useState } from "react";

export type Qr = { size: number; path: string; dark: Uint8Array };

/** Quiet zone around the code, in modules. Scanners need it. */
const QUIET = 4;

/** QR modules as one SVG path, so it stays crisp at any size. */
async function makeQr(text: string): Promise<Qr> {
  const { create } = await import("qrcode"); // loaded only when a QR is shown
  const { modules } = create(text, { errorCorrectionLevel: "M" });
  const dark = new Uint8Array(modules.size * modules.size);
  let path = "";
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) {
        dark[row * modules.size + col] = 1;
        path += `M${col} ${row}h1v1h-1z`;
      }
    }
  }
  return { size: modules.size, path, dark };
}

/** Builds the QR for `text` (none while undefined). `failed` turns true if it can't be made. */
export function useQr(text: string | undefined) {
  const [made, setMade] = useState<{ text: string; qr: Qr | null } | null>(null);
  useEffect(() => {
    if (!text) return;
    let live = true;
    makeQr(text).then(
      (qr) => live && setMade({ text, qr }),
      () => live && setMade({ text, qr: null }),
    );
    return () => {
      live = false;
    };
  }, [text]);
  const current = text && made?.text === text ? made : null;
  return { qr: current?.qr ?? null, failed: current !== null && current.qr === null };
}

export function QrImage({ qr, label, className }: { qr: Qr; label: string; className?: string }) {
  const full = qr.size + QUIET * 2;
  return (
    <svg
      viewBox={`-${QUIET} -${QUIET} ${full} ${full}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x={-QUIET} y={-QUIET} width={full} height={full} fill="#fff" />
      <path d={qr.path} fill="#14142b" />
    </svg>
  );
}

/** A PNG of the QR, black on white with a quiet zone, for saving to the photo gallery. */
export function qrToPng(qr: Qr, scale = 12): Promise<Blob | null> {
  const full = (qr.size + QUIET * 2) * scale;
  const canvas = document.createElement("canvas");
  canvas.width = full;
  canvas.height = full;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, full, full);
  ctx.fillStyle = "#000";
  for (let row = 0; row < qr.size; row++) {
    for (let col = 0; col < qr.size; col++) {
      if (qr.dark[row * qr.size + col]) ctx.fillRect((col + QUIET) * scale, (row + QUIET) * scale, scale, scale);
    }
  }
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
