export type FitRange = {
  size: string;
  minHeightCm: number;
  maxHeightCm: number;
  minWeightKg: number;
  maxWeightKg: number;
};

export const HEIGHT_CM = { min: 100, max: 250 };
export const WEIGHT_KG = { min: 25, max: 300 };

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

export function recommendSize(guide: FitRange[], heightCm: number, weightKg: number): string | undefined {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg)) return undefined;
  let closest: string | undefined;
  let distance = Infinity;
  for (const row of guide) {
    if (heightCm < row.minHeightCm || heightCm > row.maxHeightCm ||
        weightKg < row.minWeightKg || weightKg > row.maxWeightKg) continue;
    const heightDifference = heightCm - (row.minHeightCm + row.maxHeightCm) / 2;
    const weightDifference = weightKg - (row.minWeightKg + row.maxWeightKg) / 2;
    const score = heightDifference ** 2 + weightDifference ** 2;
    if (score < distance) {
      distance = score;
      closest = row.size;
    }
  }
  return closest;
}
