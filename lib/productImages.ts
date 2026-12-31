import type { Product } from "@/data/product";

const FALLBACK = "/placeholder-product.jpg";

/** Treat storage URLs with different access tokens or transforms as the same uploaded photo. */
function imageKey(src: string): string {
  const value = src.trim();
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`;
  } catch {
    return value.split(/[?#]/, 1)[0];
  }
}

/** The main photo of one colour. */
export function colorImage(product: Product, color: string): string {
  const key = color.trim().replace(/\s+/g, " ").toLowerCase();
  const selected = Object.entries(product.colorImages ?? {}).find(([name]) => name.trim().replace(/\s+/g, " ").toLowerCase() === key)?.[1];
  return selected || product.images?.[0] || Object.values(product.colorImages ?? {}).find(Boolean) || FALLBACK;
}

/** A colour-only photo leads the gallery; photos already in the product gallery are not repeated. */
export function productGallery(product: Product): string[] {
  const images = product.images ?? [];
  const seen = new Set<string>();
  const photos = [...Object.values(product.colorImages ?? {}), ...images].filter(src => {
    if (!src?.trim()) return false;
    const key = imageKey(src);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return photos.length ? photos : [FALLBACK];
}

/** Index of the photo assigned to a colour in the deduplicated product gallery. */
export function colorImageIndex(product: Product, color: string, images = productGallery(product)): number {
  const selected = colorImage(product, color);
  const key = imageKey(selected);
  return Math.max(0, images.findIndex(image => imageKey(image) === key));
}

/** The back view of a colour, when the catalogue has one right after its front photo. */
export function backImage(product: Product, color: string): string | undefined {
  const at = product.images?.indexOf(colorImage(product, color)) ?? -1;
  const next = at >= 0 ? product.images[at + 1] : undefined;
  return next?.includes("-back.") ? next : undefined;
}

/** Which colour the gallery photo at `index` belongs to (a back view belongs to the front before it). */
export function colorAt(product: Product, index: number, images = productGallery(product)): string | undefined {
  const entries = Object.entries(product.colorImages ?? {});
  const image = images[index];
  const exact = entries.find(([, src]) => imageKey(src) === imageKey(image));
  if (exact) return exact[0];
  const sourceIndex = product.images?.findIndex(src => imageKey(src) === imageKey(image)) ?? -1;
  return image?.includes("-back.") ? entries.find(([, src]) => imageKey(src) === imageKey(product.images?.[sourceIndex - 1] ?? ""))?.[0] : undefined;
}
