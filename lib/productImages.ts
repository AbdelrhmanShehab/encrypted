import type { Product } from "@/data/product";

const FALLBACK = "/placeholder-product.jpg";

/** The main photo of one colour. */
export function colorImage(product: Product, color: string): string {
  return product.colorImages?.[color] ?? product.images?.[0] ?? FALLBACK;
}

/** The back view of a colour, when the catalogue has one right after its front photo. */
export function backImage(product: Product, color: string): string | undefined {
  const at = product.images?.indexOf(colorImage(product, color)) ?? -1;
  const next = at >= 0 ? product.images[at + 1] : undefined;
  return next?.includes("-back.") ? next : undefined;
}

/** Which colour the gallery photo at `index` belongs to (a back view belongs to the front before it). */
export function colorAt(product: Product, index: number): string | undefined {
  const entries = Object.entries(product.colorImages ?? {});
  for (let i = index; i >= 0; i--) {
    const match = entries.find(([, src]) => src === product.images?.[i]);
    if (match) return match[0];
  }
  return undefined;
}
