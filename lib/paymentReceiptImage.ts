export const MAX_PAYMENT_RECEIPT_BYTES = 3 * 1024 * 1024;
export const PAYMENT_RECEIPT_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Compress large screenshots in the browser. Keep the original if that works better. */
export async function compactPaymentReceipt(file: File): Promise<File> {
  if (file.size < 512 * 1024 || typeof createImageBitmap !== "function") return file;
  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", 0.92));
    if (!blob || blob.type !== "image/webp" || !blob.size || blob.size >= file.size) return file;
    return new File([blob], "payment-receipt.webp", { type: blob.type });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}
