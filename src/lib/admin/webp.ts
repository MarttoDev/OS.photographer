// Browser-only: Workers cannot run sharp, so photos are converted to WebP here before upload.
// Same settings as the seed: longest side 2560 px, quality 0.85.

const MAX_SIDE = 2560;
const QUALITY = 0.85;

export type WebpResult = { blob: Blob; width: number; height: number };

export async function toWebp(file: File): Promise<WebpResult> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Este navegador no puede procesar imágenes.");
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob falló"))), "image/webp", QUALITY),
    );
    // Some browsers silently fall back to PNG when they cannot encode WebP.
    if (blob.type !== "image/webp") throw new Error("Este navegador no puede guardar WebP.");
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
}
