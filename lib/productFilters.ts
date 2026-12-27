import type { ProductVariant } from "@/data/product";

export function matchesStockFilters(variants: ProductVariant[], sizes: string[], colors: string[]) {
  if (!sizes.length && !colors.length) return true;
  return variants.some(variant => variant.stock > 0 &&
    (!sizes.length || sizes.includes(variant.size)) &&
    (!colors.length || colors.includes(variant.color)));
}
