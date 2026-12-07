const arabic: Record<string, string> = {
  "Black": "أسود",
  "Gray": "رمادي",
  "Light Gray": "رمادي فاتح",
  "Burgundy": "نبيتي",
  "Brown": "بني",
  "Cream": "كريمي",
  "Neon green": "أخضر نيون",
  "Neon pink": "وردي نيون",
  "hoodies": "هودي",
  "sweatshirts": "سويت شيرت",
  "pants": "بنطلون"
};

export function catalogArabic(value: string): string {
  return arabic[value] ?? value;
}
