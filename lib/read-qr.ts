/**
 * Finds a QR code in an image the person picked and returns its text. Runs
 * entirely in the browser: the image is never uploaded anywhere.
 */

/** Big phone screenshots are slow to scan; QR codes read fine well below full size. */
const SIZES = [1200, 700, 2000];
const MAX_BYTES = 20 * 1024 * 1024;

export type ReadQrResult = { ok: true; text: string } | { ok: false; reason: "no-image" | "no-qr" };

export async function readQrFromImage(file: File): Promise<ReadQrResult> {
  if (file.size > MAX_BYTES || (file.type && !file.type.startsWith("image/"))) return { ok: false, reason: "no-image" };

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      return { ok: false, reason: "no-image" }; // a format this browser can't open (e.g. HEIC on a computer)
    }
    const { default: jsQR } = await import("jsqr"); // loaded only when someone uploads

    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    const tried = new Set<number>();
    for (const target of SIZES) {
      const scale = Math.min(1, target / longest);
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      if (tried.has(width)) continue;
      tried.add(width);
      const height = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return { ok: false, reason: "no-image" };
      ctx.fillStyle = "#fff"; // transparent PNGs scan as white, not black
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const code = jsQR(ctx.getImageData(0, 0, width, height).data, width, height);
      if (code?.data) return { ok: true, text: code.data };
    }
    return { ok: false, reason: "no-qr" };
  } finally {
    URL.revokeObjectURL(url);
  }
}
