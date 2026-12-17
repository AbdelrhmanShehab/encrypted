import type { Product } from "@/data/product";

const FALLBACK = "/placeholder-product.jpg";

/** The main photo of one colour. */
export function colorImage(product: Product, color: string): string {
  const key = color.trim().toLowerCase();
  const selected = Object.entries(product.colorImages ?? {}).find(([name]) => name.trim().toLowerCase() === key)?.[1];
  return selected || product.images?.[0] || Object.values(product.colorImages ?? {}).find(Boolean) || FALLBACK;
}

/** Every photo once. Colour photos missing from `images` lead, so they are the first slides. */
export function productGallery(product: Product): string[] {
  const images = product.images ?? [];
  const colorOnly = Object.values(product.colorImages ?? {}).filter(src => !images.includes(src));
  const photos = [...new Set([...colorOnly, ...images].filter(Boolean))];
  return photos.length ? photos : [FALLBACK];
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
  const exact = entries.find(([, src]) => src === image);
  if (exact) return exact[0];
  return image?.includes("-back.") ? entries.find(([, src]) => src === product.images?.[product.images.indexOf(image) - 1])?.[0] : undefined;
}
