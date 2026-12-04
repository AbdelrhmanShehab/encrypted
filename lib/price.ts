/** "EGP 950" in English, "950 ج.م" in Arabic. Digits stay Western so prices read the same everywhere. */
export function formatPrice(amount: number, lang: "en" | "ar" = "en") {
  const n = Number(amount || 0).toLocaleString("en-US");
  return lang === "ar" ? `${n} ج.م` : `EGP ${n}`;
}
