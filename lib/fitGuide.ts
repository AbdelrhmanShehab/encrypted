export type FitRange = {
  size: string;
  minHeightCm: number;
  maxHeightCm: number;
  minWeightKg: number;
  maxWeightKg: number;
};

export const HEIGHT_CM = { min: 100, max: 250 };
export const WEIGHT_KG = { min: 25, max: 300 };

// General adult tops estimates for products without a dashboard fit guide.
const ADULT_TOPS_RANGES: FitRange[] = [
  { size: "XS", minHeightCm: 145, maxHeightCm: 175, minWeightKg: 40, maxWeightKg: 57 },
  { size: "S", minHeightCm: 150, maxHeightCm: 182, minWeightKg: 50, maxWeightKg: 67 },
  { size: "M", minHeightCm: 155, maxHeightCm: 190, minWeightKg: 60, maxWeightKg: 79 },
  { size: "L", minHeightCm: 160, maxHeightCm: 197, minWeightKg: 73, maxWeightKg: 92 },
  { size: "XL", minHeightCm: 165, maxHeightCm: 205, minWeightKg: 86, maxWeightKg: 107 },
  { size: "XXL", minHeightCm: 170, maxHeightCm: 210, minWeightKg: 100, maxWeightKg: 122 },
];

export function generalFitGuide(sizes: string[]): FitRange[] {
  return ADULT_TOPS_RANGES.flatMap(range => {
    const size = sizes.find(label => label.trim().toUpperCase().replace(/^2XL$/, "XXL") === range.size);
    return size ? [{ ...range, size }] : [];
  });
}

export function readFitGuide(value: unknown, sizes: string[]): FitRange[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Map(sizes.map(size => [size.trim(), size]));
  return value.slice(0, 30).flatMap((row: Partial<FitRange> | null) => {
    if (!row || typeof row.size !== "string") return [];
    const { size, minHeightCm, maxHeightCm, minWeightKg, maxWeightKg } = row;
    const variantSize = allowed.get(size);
    if (!variantSize || typeof minHeightCm !== "number" || typeof maxHeightCm !== "number" ||
        typeof minWeightKg !== "number" || typeof maxWeightKg !== "number" ||
        ![minHeightCm, maxHeightCm, minWeightKg, maxWeightKg].every(Number.isInteger) ||
        minHeightCm < HEIGHT_CM.min || maxHeightCm > HEIGHT_CM.max || minHeightCm > maxHeightCm ||
        minWeightKg < WEIGHT_KG.min || maxWeightKg > WEIGHT_KG.max || minWeightKg > maxWeightKg) return [];
    allowed.delete(size);
    return [{ size: variantSize, minHeightCm, maxHeightCm, minWeightKg, maxWeightKg }];
  });
}

/** How far a measurement falls outside a range; zero when it is inside. */
const gap = (value: number, min: number, max: number) => Math.max(min - value, value - max, 0);

/**
 * Picks the size whose range holds both measurements, or the nearest one when they fall between sizes.
 * Returns undefined when a measurement is beyond every size in the guide.
 */
export function recommendSize(guide: FitRange[], heightCm: number, weightKg: number): string | undefined {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || !guide.length) return undefined;
  if (heightCm < Math.min(...guide.map(row => row.minHeightCm)) || heightCm > Math.max(...guide.map(row => row.maxHeightCm)) ||
      weightKg < Math.min(...guide.map(row => row.minWeightKg)) || weightKg > Math.max(...guide.map(row => row.maxWeightKg))) return undefined;
  const [closest] = guide.map(row => ({
    size: row.size,
    outside: gap(heightCm, row.minHeightCm, row.maxHeightCm) ** 2 + gap(weightKg, row.minWeightKg, row.maxWeightKg) ** 2,
    fromMiddle: (heightCm - (row.minHeightCm + row.maxHeightCm) / 2) ** 2 + (weightKg - (row.minWeightKg + row.maxWeightKg) / 2) ** 2,
  })).sort((a, b) => a.outside - b.outside || a.fromMiddle - b.fromMiddle);
  return closest.size;
}
