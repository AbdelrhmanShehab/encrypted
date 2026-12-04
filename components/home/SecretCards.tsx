"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { SECRET_PROMPTS, promptBits } from "@/lib/secretPrompts";
import { useLanguage } from "@/context/LanguageContext";

/**
 * "What will you encrypt?": six kinds of personal things, each shown only as its code.
 * Tapping a card "decodes" it to a description, never to real words: the point is that
 * nobody but the owner ever reads what is on their sleeve.
 */
const GREEN = "#00f23a";
const PINK = "#ff3ec8";
const AR = { fontFamily: "var(--font-arabic), var(--font-display), sans-serif" } as const;
const COPY = {
  en: { eyebrow: "WHAT WILL YOU ENCRYPT?", lead: "Something only you know. We show the code, never the words.", rest: "The rest stays between you and the code.", tapOpen: "TAP TO DECODE", tapLock: "TAP TO LOCK", cta: "ENCRYPT YOURS →" },
  ar: { eyebrow: "هتشفّر إيه؟", lead: "حاجة محدش يعرفها غيرك. إحنا بنوري الكود، عمرنا ما هنوري الكلام.", rest: "والباقي ما بينك وبين الكود.", tapOpen: "دوس وفك الشفرة", tapLock: "دوس واقفلها", cta: "شفّر بتاعك ←" },
};
const noise = () => Array.from({ length: 6 }, () => Array.from({ length: 4 }, () => (Math.random() < 0.5 ? "0" : "1")).join(""));

export default function SecretCards() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [scrambling, setScrambling] = useState<{ id: string; bits: string[] } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toggle = (id: string) => {
    if (scrambling) return;
    if (open[id]) { setOpen((o) => ({ ...o, [id]: false })); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen((o) => ({ ...o, [id]: true })); return; }
    for (let i = 0; i < 8; i++) timers.current.push(setTimeout(() => setScrambling({ id, bits: noise() }), i * 70));
    timers.current.push(setTimeout(() => { setScrambling(null); setOpen((o) => ({ ...o, [id]: true })); }, 600));
  };

  return (
    <section id="what-to-encrypt" className="bg-ink pb-14 md:pb-20" aria-label={c.eyebrow}>
      <div className="site-container">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            {lang === "en" && <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em] text-bone/50">WHAT WILL YOU ENCRYPT?</p>}
            <h2 dir="rtl" lang="ar" className="mt-1 text-[clamp(26px,4vw,40px)] font-bold leading-tight text-bone" style={AR}>
              هتشفّر <span style={{ color: GREEN }}>إيه</span>؟
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-6 text-bone/55">
            {c.lead}
          </p>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {SECRET_PROMPTS.map((p, i) => {
            const color = i % 2 ? PINK : GREEN;
            const isOpen = !!open[p.id];
            const bits = scrambling?.id === p.id ? scrambling.bits : promptBits(p.id);
            return (
              <li key={p.id}>
                <button type="button" onClick={() => toggle(p.id)} aria-expanded={isOpen} className="group relative flex h-full min-h-[150px] w-full flex-col rounded-xl border bg-[#070907] p-3.5 text-start transition hover:-translate-y-0.5 active:scale-[.98] md:min-h-[170px] md:p-5" style={{ borderColor: isOpen ? `${color}99` : "#1d1d1d", boxShadow: isOpen ? `0 0 28px ${color}22` : undefined }}>
                  <span className="flex w-full items-start justify-between gap-2">
                    <span>
                      <span lang="ar" className="block text-[19px] font-bold leading-tight md:text-[22px]" style={{ ...AR, color }}>{p.label.ar}</span>
                      {lang === "en" && <span className="font-[family-name:var(--font-terminal)] text-[14px] tracking-[.12em] text-bone/40">{p.label.en.toUpperCase()}</span>}
                    </span>
                    <LockKeyhole className="mt-1 h-4 w-4 shrink-0 transition" style={{ color: isOpen ? color : "#555" }} aria-hidden />
                  </span>

                  {isOpen ? (
                    <span className="story-in mt-auto block pt-4">
                      <span className="block text-start text-[16px] font-semibold text-bone md:text-[18px]">{p.hint[lang]}</span>
                      <span className="mt-1 block text-start text-[12px] text-bone/45">{c.rest}</span>
                    </span>
                  ) : (
                    <span dir="ltr" className="mt-auto grid grid-cols-3 gap-x-2 gap-y-0.5 pt-4 font-[family-name:var(--font-terminal)] text-[15px] tracking-[.06em] md:text-[18px]" style={{ color }} aria-label="encrypted">
                      {bits.map((b, j) => <span key={j}>{b}</span>)}
                    </span>
                  )}
                  <span className="mt-2 block font-[family-name:var(--font-terminal)] text-[13px] tracking-[.12em] text-bone/35">{isOpen ? c.tapLock : c.tapOpen}</span>
                </button>
                {isOpen && (
                  <Link href={`/encrypt?for=${p.id}`} className="story-in mt-1.5 block text-center font-[family-name:var(--font-terminal)] text-[15px] tracking-[.1em] hover:underline" style={{ color }}>
                    {c.cta}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
