"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LockKeyhole, RotateCcw, ScanLine } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/**
 * "The Encoder": your words → encrypted to a 24-bit sleeve code (4 bits per character) → stitched
 * on a black hoodie with the key on the other sleeve → decoded only on /decode.
 * The code shown here is a preview made from the message; real codes are issued with the order.
 */
const THREADS = {
  green: { name: "Neon green", color: "#00f23a" },
  pink: { name: "Neon pink", color: "#ff3ec8" },
} as const;
type Thread = keyof typeof THREADS;
const COPY = {
  en: {
    steps: ["Your words", "Encrypt", "Stitch", "Decode", "Yours"], eyebrow: "PERSONALIZED STREETWEAR / 001",
    body: "Pick a message, a thought or words you live by, in Arabic or English. We encrypt it into 0s and 1s on one sleeve and stitch the key on the other. Only Encrypted can decode it.",
    replay: "REPLAY", replayLabel: "Replay the story", yourMessage: "YOUR MESSAGE", langNote: (n: number) => `Up to ${n} characters.`,
    codeNote: "Your message becomes a 6-character code. Every character is 4 bits.", left: "LEFT SLEEVE / CODE", right: "RIGHT SLEEVE / KEY",
    binary: "BINARY CODE", key: "KEY", decrypted: "DECRYPTED", decodeNote: "Anyone curious types the code and the key on our site. Nowhere else can read it.",
    same: "Same hoodie.", different: "Different story.", encryptCta: "ENCRYPT YOUR HOODIE", decodeCta: "DECODE A HOODIE", step: (i: number, s: string) => `Show step ${i}: ${s}`,
    write: "WRITE YOUR MESSAGE", encrypt: "ENCRYPT", tryLabel: "Try:", thread: "THREAD COLOR", hoodie: "/ BLACK HOODIE", threads: { green: "Neon green", pink: "Neon pink" },
    previewNote: "This is a preview code. Your real code and key are issued with your order.", errEmpty: "Write your message first", errLong: (n: number) => `Keep it to ${n} characters`,
    sleeveAlt: (side: string, color: string) => `${side === "code" ? "Code" : "Key"} sleeve embroidered in ${color.toLowerCase()} on a black hoodie`,
  },
  ar: {
    steps: ["كلامك", "تشفير", "تطريز", "فك الشفرة", "بتاعك"], eyebrow: "ستريت وير على مقاسك / 001",
    body: "اختار رسالة، فكرة، أو جملة بتعيش بيها، بالعربي أو بالإنجليزي. بنشفّرها لـ 0 و 1 على كُم، ونطرّز المفتاح على الكُم التاني. ومحدش يفكها غير Encrypted.",
    replay: "تاني", replayLabel: "شغّل الحكاية تاني", yourMessage: "رسالتك", langNote: (n: number) => `لحد ${n} حرف.`,
    codeNote: "رسالتك بتتحول لكود من 6 حروف. وكل حرف 4 bits.", left: "الكُم الشمال / الكود", right: "الكُم اليمين / المفتاح",
    binary: "الكود البايناري", key: "المفتاح", decrypted: "اتفكت", decodeNote: "اللي فضولي يكتب الكود والمفتاح على موقعنا. ومفيش مكان تاني يقدر يقراها.",
    same: "نفس الهودي.", different: "حكاية مختلفة.", encryptCta: "شفّر هوديك", decodeCta: "فك شفرة هودي", step: (i: number, s: string) => `الخطوة ${i}: ${s}`,
    write: "اكتب رسالتك", encrypt: "شفّر", tryLabel: "جرّب:", thread: "لون الخيط", hoodie: "/ هودي أسود", threads: { green: "أخضر نيون", pink: "بينك نيون" },
    previewNote: "ده كود معاينة بس. الكود والمفتاح الحقيقيين بيطلعوا مع الأوردر.", errEmpty: "اكتب رسالتك الأول", errLong: (n: number) => `خليها ${n} حرف بالكتير`,
    sleeveAlt: (side: string, color: string) => `${side === "code" ? "كُم الكود" : "كُم المفتاح"} متطرّز ${color} على هودي أسود`,
  },
};
const STEPS = COPY.en.steps;
const EXAMPLES = ["Stay alone.", "مش لازم تفهم", "Born in Cairo", "خليك زي ما انت"];
const AR = { fontFamily: "var(--font-arabic), var(--font-display), sans-serif" } as const;
const isArabic = (s: string) => /[؀-ۿ]/.test(s);
const KEY_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
const MAX = 40;

function previewCode(message: string) {
  let h = 0x811c9dc5;
  for (const ch of message) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  const hex = (h & 0xffffff).toString(16).toUpperCase().padStart(6, "0");
  let k = Math.imul(h ^ 0x5bd1e995, 0x01000193) >>> 0, key = "";
  for (let i = 0; i < 4; i++) { key += KEY_ALPHABET[k % KEY_ALPHABET.length]; k = Math.floor(k / KEY_ALPHABET.length); }
  return { hex, key, bits: [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, "0")) };
}
const noise = (n: number) => Array.from({ length: n }, () => (Math.random() < 0.5 ? "0" : "1")).join("");

type View = { typed: string; scramble: string; hexShown: number; bitsShown: number; stitched: number; keyShown: number; decBits: number; decKey: number; revealed: number };
const EMPTY: View = { typed: "", scramble: "", hexShown: 0, bitsShown: 0, stitched: 0, keyShown: 0, decBits: 0, decKey: 0, revealed: 0 };

export default function SleeveStory() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [thread, setThread] = useState<Thread>("green");
  const [message, setMessage] = useState(EXAMPLES[0]);
  const [draft, setDraft] = useState(EXAMPLES[0]);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [view, setView] = useState<View>(EMPTY);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const root = useRef<HTMLElement>(null);
  const started = useRef(false);
  const t = THREADS[thread];
  const code = previewCode(message);
  const allBits = code.bits.join("");
  const chars = [...message];

  const play = useCallback((text: string, from = 0) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    const set = (patch: Partial<View>) => setView((v) => ({ ...v, ...patch }));
    const list = [...text];
    const full: View = { typed: text, scramble: "", hexShown: 6, bitsShown: 6, stitched: 24, keyShown: 4, decBits: 24, decKey: 4, revealed: list.length };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setView(full); setStep(4); return; }
    let ms = 0;
    // 01 your words
    if (from <= 0) {
      at(ms, () => { setStep(0); setView(EMPTY); });
      list.forEach((_, i) => at(ms + 200 + i * 55, () => set({ typed: list.slice(0, i + 1).join("") })));
      ms += 200 + list.length * 55 + 900;
    } else at(0, () => setView({ ...EMPTY, typed: text }));
    // 02 encrypt: letters scramble into noise, collapse into 6 characters, each splits into 4 bits
    at(ms, () => { setStep(1); set({ typed: text, scramble: text, hexShown: 0, bitsShown: 0 }); });
    for (let i = 1; i <= 8; i++) at(ms + i * 70, () => set({ scramble: list.map((ch, j) => (j < (list.length * i) / 8 ? noise(1) : ch)).join("") }));
    for (let i = 1; i <= 6; i++) at(ms + 600 + i * 90, () => set({ scramble: noise(Math.max(6, Math.round(list.length * (1 - i / 6)))), hexShown: i }));
    for (let i = 1; i <= 6; i++) at(ms + 1250 + i * 150, () => set({ bitsShown: i }));
    ms += 1250 + 6 * 150 + 1300;
    // 03 stitch: bits on the code sleeve, key on the other
    at(ms, () => { setStep(2); set({ stitched: 0, keyShown: 0 }); });
    for (let i = 1; i <= 24; i++) at(ms + 300 + i * 45, () => set({ stitched: i }));
    for (let i = 1; i <= 4; i++) at(ms + 1500 + i * 110, () => set({ keyShown: i }));
    ms += 1500 + 4 * 110 + 1600;
    // 04 decode on the website
    at(ms, () => { setStep(3); set({ decBits: 0, decKey: 0, revealed: 0 }); });
    for (let i = 1; i <= 24; i++) at(ms + 250 + i * 30, () => set({ decBits: i }));
    for (let i = 1; i <= 4; i++) at(ms + 1050 + i * 90, () => set({ decKey: i }));
    list.forEach((_, i) => at(ms + 1700 + i * 60, () => set({ revealed: i + 1 })));
    ms += 1700 + list.length * 60 + 1500;
    // 05 yours
    at(ms, () => { setStep(4); setView(full); });
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started.current) { started.current = true; play(EXAMPLES[0]); } }, { threshold: 0.35 });
    io.observe(el);
    const list = timers.current;
    return () => { io.disconnect(); list.forEach(clearTimeout); };
  }, [play]);

  const jump = (i: number) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setView({ typed: message, scramble: "", hexShown: 6, bitsShown: 6, stitched: 24, keyShown: 4, decBits: 24, decKey: 4, revealed: chars.length });
    setStep(i);
  };
  const encrypt = (value = draft) => {
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) { setError(c.errEmpty); return; }
    if ([...text].length > MAX) { setError(c.errLong(MAX)); return; }
    setError(""); setMessage(text); started.current = true; play(text, 1);
  };

  const sleeve = (side: "code" | "key", sizes: string) => (
    <div className="relative overflow-hidden rounded-lg bg-[#0b0b0b]">
      {(["green", "pink"] as Thread[]).map((k) => (
        <Image key={k} src={`/sleeves/sleeve-${side}-${k}.jpg`} alt={k === thread ? c.sleeveAlt(side, c.threads[k]) : ""} width={553} height={755} sizes={sizes} className={`h-full w-full object-cover transition-opacity duration-500 ${k === "pink" ? "absolute inset-0" : ""}`} style={{ opacity: k === thread ? 1 : 0 }} />
      ))}
    </div>
  );

  return (
    <section ref={root} id="encode" className="bg-ink py-14 md:py-20" style={{ ["--thread" as string]: t.color }}>
      <div className="site-container grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-x-12">
        {/* copy */}
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <p className="font-[family-name:var(--font-terminal)] text-[17px] tracking-[.18em] text-neon">{c.eyebrow}</p>
          {lang === "ar" ? (
            <h2 className="mt-3 text-[clamp(38px,5.6vw,62px)] font-bold leading-[1.15]" style={AR}>
              <span style={{ color: "#00f23a" }}>هوديك.</span><br /><span style={{ color: "#ff3ec8" }}>حكايتك.</span>
            </h2>
          ) : (
            <>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(34px,5vw,56px)] font-extrabold leading-[1.02] tracking-tight text-bone">
                <span style={{ color: "#00f23a" }}>Your hoodie</span><br /><span style={{ color: "#ff3ec8" }}>Your story</span>
              </h2>
              <p dir="rtl" lang="ar" className="mt-2 text-right text-[clamp(24px,3.6vw,38px)] font-bold leading-snug md:text-left" style={AR}>
                <span style={{ color: "#00f23a" }}>هوديك.</span> <span style={{ color: "#ff3ec8" }}>حكايتك.</span>
              </p>
            </>
          )}
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-bone/70">
            {c.body}
          </p>
        </div>

        {/* stage */}
        <div className="relative flex min-h-[470px] flex-col rounded-2xl border border-[#1d1d1d] bg-ink p-4 md:col-start-2 md:row-span-2 md:row-start-1 md:min-h-[560px] md:p-6">
          <div className="flex items-center justify-between font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em]">
            <span style={{ color: t.color }}>{String(step + 1).padStart(2, "0")} / {lang === "ar" ? c.steps[step] : STEPS[step].toUpperCase()}</span>
            <button type="button" onClick={() => play(message)} className="inline-flex items-center gap-1.5 text-bone/50 transition hover:text-bone" aria-label={c.replayLabel}><RotateCcw size={14} aria-hidden /> {c.replay}</button>
          </div>

          <div key={step} className="story-in flex flex-1 flex-col justify-center py-4">
            {step === 0 && (
              <div>
                <p className="font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-bone/45">{c.yourMessage}</p>
                <p dir="auto" className="mt-2 min-h-[1.3em] font-[family-name:var(--font-display)] text-[clamp(30px,7vw,48px)] font-extrabold leading-tight text-bone" style={isArabic(message) ? AR : undefined}>
                  {view.typed}<span className="hero-cursor" style={{ color: t.color }}>█</span>
                </p>
                <p className="mt-4 text-[13px] text-bone/45">{lang === "ar" ? "عربي أو إنجليزي، براحتك." : <>Arabic or English · <bdi lang="ar" style={AR}>بالعربي أو بالإنجليزي</bdi>.</>} {c.langNote(MAX)}</p>
              </div>
            )}

            {step === 1 && (
              <div>
                <p dir="auto" className="min-h-[1.5em] break-all font-[family-name:var(--font-terminal)] text-[24px] tracking-[.08em] text-bone/40">{view.scramble}</p>
                <div dir="ltr" className="mt-6 grid grid-cols-6 gap-1.5 md:gap-3">
                  {code.bits.map((b, i) => (
                    <div key={i} className={`flex flex-col items-center rounded-md border border-[#1d1d1d] py-3 transition-opacity duration-300 ${i < view.hexShown ? "opacity-100" : "opacity-0"}`}>
                      <span className="font-[family-name:var(--font-display)] text-[clamp(22px,5vw,34px)] font-extrabold text-bone">{code.hex[i]}</span>
                      <span className={`mt-2 font-[family-name:var(--font-terminal)] text-[clamp(15px,3.4vw,20px)] tracking-[.06em] transition-opacity duration-300 ${i < view.bitsShown ? "opacity-100" : "opacity-0"}`} style={{ color: t.color }}>{b}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[13px] text-bone/45">{c.codeNote}</p>
              </div>
            )}

            {step === 2 && (
              <div>
                <div dir="ltr" className="grid grid-cols-2 gap-2 md:gap-3">
                  {(["code", "key"] as const).map((side) => (
                    <div key={side} className="relative">
                      {sleeve(side, "(min-width: 768px) 25vw, 45vw")}
                      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"><div className="sleeve-scan" /></div>
                    </div>
                  ))}
                </div>
                <div dir="ltr" className="mt-3 grid grid-cols-2 gap-2 font-[family-name:var(--font-terminal)] md:gap-3">
                  <div>
                    <p className="text-[13px] tracking-[.14em] text-bone/45" dir="auto" style={lang === "ar" ? { ...AR, letterSpacing: 0 } : undefined}>{c.left}</p>
                    <p className="text-[clamp(14px,3.2vw,19px)] leading-tight tracking-[.06em]" style={{ color: t.color }}>{allBits.slice(0, Math.min(12, view.stitched))}<br />{allBits.slice(12, Math.max(12, view.stitched))}</p>
                  </div>
                  <div>
                    <p className="text-[13px] tracking-[.14em] text-bone/45" dir="auto" style={lang === "ar" ? { ...AR, letterSpacing: 0 } : undefined}>{c.right}</p>
                    <p className="text-[clamp(14px,3.2vw,19px)] tracking-[.1em]" style={{ color: t.color }}>KEY {code.key.slice(0, view.keyShown)}</p>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="font-[family-name:var(--font-terminal)]">
                <p className="inline-flex items-center gap-2 rounded border border-[#262626] px-2.5 py-1 text-[14px] tracking-[.12em] text-bone/60"><LockKeyhole size={13} aria-hidden /> encrypted / decode</p>
                <p className="mt-4 text-[13px] tracking-[.14em] text-bone/45">{c.binary}</p>
                <p dir="ltr" className="min-h-[1.4em] border-b border-[#262626] pb-1 text-[clamp(15px,3.6vw,20px)] tracking-[.06em] text-bone">{code.bits.join(" ").slice(0, view.decBits + Math.floor(view.decBits / 4))}</p>
                <p className="mt-3 text-[13px] tracking-[.14em] text-bone/45">{c.key}</p>
                <p dir="ltr" className="min-h-[1.4em] border-b border-[#262626] pb-1 text-[20px] tracking-[.2em] text-bone">{code.key.slice(0, view.decKey)}</p>
                <div className="mt-5 rounded-lg border p-3" style={{ borderColor: `${t.color}55` }}>
                  <p className="inline-flex items-center gap-2 text-[13px] tracking-[.14em]" style={{ color: t.color }}><ScanLine size={13} aria-hidden /> {c.decrypted}</p>
                  <p dir="auto" className="mt-1 min-h-[1.3em] font-[family-name:var(--font-display)] text-[clamp(24px,5.5vw,34px)] font-extrabold text-bone" style={isArabic(message) ? AR : undefined}>
                    {chars.slice(0, view.revealed).join("")}<span className="text-bone/25">{noise(Math.max(0, chars.length - view.revealed)).slice(0, 12)}</span>
                  </p>
                </div>
                <p className="mt-4 font-sans text-[13px] text-bone/45">{c.decodeNote}</p>
              </div>
            )}

            {step === 4 && (
              <div className="text-center">
                <div className="mx-auto grid max-w-[340px] grid-cols-2 gap-2">
                  {(["green", "pink"] as Thread[]).map((k) => (
                    <button key={k} type="button" onClick={() => setThread(k)} aria-pressed={k === thread} className="relative overflow-hidden rounded-lg border-2 transition" style={{ borderColor: k === thread ? THREADS[k].color : "transparent" }}>
                      <Image src={`/sleeves/sleeve-code-${k}.jpg`} alt={c.sleeveAlt("code", c.threads[k])} width={553} height={755} sizes="170px" className="aspect-[4/5] h-auto w-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-1 font-[family-name:var(--font-terminal)] text-[14px] tracking-[.12em]" style={{ color: THREADS[k].color }}>{lang === "ar" ? c.threads[k] : THREADS[k].name.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-5 font-[family-name:var(--font-display)] text-[clamp(26px,6vw,40px)] font-extrabold leading-tight text-bone">{c.same}<br /><span style={{ color: t.color }}>{c.different}</span></p>
                <Link href="/encrypt" className="mx-auto mt-5 flex h-12 max-w-[340px] items-center justify-center rounded-md font-[family-name:var(--font-terminal)] text-[20px] tracking-[.16em] text-ink transition active:scale-[.98]" style={{ background: t.color }}>{c.encryptCta}</Link>
              </div>
            )}
          </div>

          <div className="flex justify-center gap-2">
            {STEPS.map((s, i) => (
              <button key={s} type="button" onClick={() => jump(i)} aria-label={c.step(i + 1, c.steps[i])} aria-current={i === step} className="h-2 rounded-full transition-all" style={{ width: i === step ? 22 : 8, background: i === step ? t.color : "#333" }} />
            ))}
          </div>
        </div>

        {/* controls */}
        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <div className="rounded-xl border border-[#1d1d1d] bg-[#070907] p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="sleeve-message" className="font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-bone/50">{c.write}</label>
              <span dir="ltr" className="flex items-center gap-1.5 rounded-full border border-[#262626] px-2.5 py-0.5 text-[13px]"><span className="font-[family-name:var(--font-terminal)] tracking-[.1em]" style={{ color: "#00f23a" }}>EN</span><span className="text-bone/30">·</span><span lang="ar" style={{ ...AR, color: "#ff3ec8" }}>عربي</span></span>
            </div>
            <div className="mt-2 flex gap-2">
              <input id="sleeve-message" dir="auto" value={draft} maxLength={MAX + 10} onChange={(e) => { setDraft(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") encrypt(); }} placeholder="Stay alone." className="h-11 min-w-0 flex-1 rounded-md border border-[#262626] bg-ink px-3 text-[16px] text-bone outline-none focus:border-[var(--thread)]" />
              <button type="button" onClick={() => encrypt()} className="h-11 shrink-0 rounded-md border px-4 font-[family-name:var(--font-terminal)] text-[18px] tracking-[.14em] transition hover:bg-bone/5" style={{ borderColor: t.color, color: t.color }}>{c.encrypt}</button>
            </div>
            <div className="mt-1.5 flex justify-between text-[12px]">
              <span className="text-red-400" role="alert">{error}</span>
              <span className={[...draft].length > MAX ? "text-red-400" : "text-bone/40"}>{[...draft].length}/{MAX}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] text-bone/40">{c.tryLabel}</span>
              {EXAMPLES.map((s) => (
                <button key={s} type="button" dir="auto" onClick={() => { setDraft(s); encrypt(s); }} className="rounded-full border px-3 py-1 text-[13px] transition active:scale-95" style={{ ...(isArabic(s) ? AR : {}), borderColor: message === s ? t.color : "#262626", color: message === s ? t.color : "#c6bfb2" }}>{s}</button>
              ))}
            </div>
            <p className="mt-3 font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-bone/50">{c.thread} <span className="text-bone/30">{c.hoodie}</span></p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(THREADS) as Thread[]).map((k) => (
                <button key={k} type="button" onClick={() => setThread(k)} aria-pressed={k === thread} className="flex h-11 items-center justify-center gap-2 rounded-md border text-[14px] font-semibold transition" style={{ borderColor: k === thread ? THREADS[k].color : "#262626", color: k === thread ? THREADS[k].color : "#aaa398", background: k === thread ? `${THREADS[k].color}14` : "transparent" }}>
                  <span className="h-3 w-3 rounded-full" style={{ background: THREADS[k].color, boxShadow: `0 0 10px ${THREADS[k].color}` }} />{c.threads[k]}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-bone/40">{c.previewNote}</p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href="/encrypt" className="flex h-12 items-center justify-center rounded-md bg-neon font-[family-name:var(--font-terminal)] text-[19px] tracking-[.14em] text-ink shadow-[0_0_18px_rgba(0,242,58,.35)] transition active:scale-[.98]">{c.encryptCta}</Link>
            <Link href="/decode" className="flex h-12 items-center justify-center rounded-md border border-neon-pink font-[family-name:var(--font-terminal)] text-[19px] tracking-[.14em] text-neon-pink transition hover:bg-neon-pink/10 active:scale-[.98]">{c.decodeCta}</Link>
          </div>
        </div>
      </div>
      <p className="site-container mt-12 text-center font-[family-name:var(--font-terminal)] text-[18px] tracking-[.2em] text-bone/60">{lang === "ar" ? <>نفس الهودي. <span className="text-neon">حكاية</span> <span className="text-neon-pink">مختلفة.</span></> : <>SAME HOODIE. <span className="text-neon">DIFFERENT</span> <span className="text-neon-pink">STORY.</span></>}</p>
    </section>
  );
}
