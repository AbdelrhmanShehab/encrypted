// The kinds of personal things people encrypt. We show the kind, never anyone's real words:
// the hint describes it, and the message itself stays with the person who holds the key.
type Text = { en: string; ar: string };
export type SecretPrompt = { id: string; label: Text; hint: Text; placeholder: Text };

export const SECRET_PROMPTS: SecretPrompt[] = [
  { id: "name", label: { en: "A name", ar: "اسم" }, hint: { en: "Someone you love", ar: "اسم حد بتحبه" }, placeholder: { en: "Write a name that matters…", ar: "اكتب اسم يفرق معاك…" } },
  { id: "memory", label: { en: "A memory", ar: "ذكرى" }, hint: { en: "A day you'll never forget", ar: "يوم مستحيل تنساه" }, placeholder: { en: "Write a memory you'll never forget…", ar: "اكتب ذكرى مستحيل تنساها…" } },
  { id: "date", label: { en: "A date", ar: "تاريخ" }, hint: { en: "A number carved into you", ar: "رقم محفور جواك" }, placeholder: { en: "Write a date that means something…", ar: "اكتب تاريخ يفرق معاك…" } },
  { id: "dream", label: { en: "A dream", ar: "حلم" }, hint: { en: "Something still coming", ar: "حاجة لسه جاية" }, placeholder: { en: "Write your dream…", ar: "اكتب حلمك…" } },
  { id: "person", label: { en: "Someone dear", ar: "شخص عزيز" }, hint: { en: "Someone who is your whole world", ar: "حد هو الدنيا بالنسبالك" }, placeholder: { en: "Write it for someone dear…", ar: "اكتب لحد عزيز عليك…" } },
  { id: "line", label: { en: "Your line", ar: "جملة شخصية" }, hint: { en: "A line you live by", ar: "جملة بتمشي عليها" }, placeholder: { en: "Write your line…", ar: "اكتب جملتك…" } },
];

/** Fixed, made-up bits for a prompt card (same on server and client, so no hydration mismatch). */
export function promptBits(id: string) {
  let h = 0x811c9dc5;
  for (const ch of id) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  const bits = (h & 0xffffff).toString(2).padStart(24, "0");
  return bits.match(/.{4}/g)!;
}
