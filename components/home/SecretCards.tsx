"use client";
import T from "@/components/T";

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
const EXAMPLES: Record<string, { en: string; ar: string }> = {
  name: { en: "Nour", ar: "نور" },
  memory: { en: "Summer in Cairo", ar: "صيف في القاهرة" },
  date: { en: "12 July", ar: "١٢ يوليو" },
  dream: { en: "See the world", ar: "أشوف العالم" },
  person: { en: "My sister", ar: "أختي" },
  line: { en: "Keep going", ar: "كمّل" },
};

const AR = { fontFamily: "var(--font-arabic), var(--font-display), sans-serif" } as const;
const COPY = {
  en: { eyebrow: "WHAT WILL YOU ENCRYPT?", lead: "See how a message becomes code. These are just examples.", rest: "The rest stays between you and the code.", tapOpen: "TAP TO DECODE", tapLock: "TAP TO LOCK", cta: "ENCRYPT YOURS →" },
  ar: { eyebrow: "هتشفّر إيه؟", lead: "شوف إزاي الكلام بيتحوّل لكود. دي مجرد أمثلة.", rest: "والباقي ما بينك وبين الكود.", tapOpen: "اضغط لفك الشفرة", tapLock: "اضغط لإخفاء الرسالة", cta: "شفّر رسالتك ←" },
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
            {lang === "en" && <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em] text-bone/60">WHAT WILL YOU ENCRYPT?</p>}
            <h2 dir="rtl" lang="ar" className="mt-1 text-[clamp(26px,4vw,40px)] font-bold leading-tight" style={{ ...AR, color: "#fff" }}>
              هتشفّر <span className="secret-title-scan">إيه؟</span>
            </h2>
          </div>
          <p className="max-w-md text-[14px] leading-6 text-bone/55">
            {c.lead}
          </p>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {SECRET_PROMPTS.map((p, index) => {
            const color = GREEN;
            const isOpen = !!open[p.id];
            const activeScramble = scrambling?.id === p.id ? scrambling.bits : null;
            const example = EXAMPLES[p.id];
            return (
              <li key={p.id}>
                <button type="button" onClick={() => toggle(p.id)} aria-expanded={isOpen} className="group relative flex h-full min-h-[150px] w-full flex-col rounded-xl border bg-[#070907] p-3.5 text-start transition hover:-translate-y-0.5 active:scale-[.98] md:min-h-[170px] md:p-5" style={{ borderColor: isOpen ? `${color}99` : "#1d1d1d", boxShadow: isOpen ? `0 0 28px ${color}22` : undefined }}>
                  <span className="flex w-full items-start justify-between gap-2">
                    <span>
                      <span lang="ar" className="block text-[19px] font-bold leading-tight md:text-[22px]" style={{ ...AR, color }}>{p.label.ar}</span>
                      {lang === "en" && <span className="font-[family-name:var(--font-terminal)] text-[14px] tracking-[.12em] text-bone/60">{p.label.en.toUpperCase()}</span>}
                    </span>
                    <LockKeyhole className="mt-1 h-4 w-4 shrink-0 transition" style={{ color: isOpen ? color : "#555" }} aria-hidden />
                  </span>

                  {isOpen ? (
                    <span className="story-in mt-auto block pt-4">
                      <span className="block text-start text-[16px] font-semibold text-bone md:text-[18px]">{p.hint[lang]}</span>
                      <span className="mt-1 block text-start text-[12px] text-bone/45">{c.rest}</span>
                    </span>
                  ) : (
                    <span className="mt-auto grid pt-4" style={{ color: index % 2 === 0 ? color : "var(--color-neon-pink)" }} aria-hidden="true">
                      {activeScramble ? (
                        <span dir="ltr" className="secret-example-bits">
                          {activeScramble.map((bit, i) => <span key={i}>{bit}</span>)}
                        </span>
                      ) : (
                        (["en", "ar"] as const).map((locale, phase) => (
                          <span key={locale} className="contents">
                            <span lang={locale} dir="auto" className="secret-example-layer secret-example-text" style={{ animationDelay: `-${index * 1.5 + (phase === 0 ? 0 : 6)}s` }}>
                              {example[locale]}
                            </span>
                            <span dir="ltr" className={`secret-example-layer secret-example-bits ${phase === 0 ? "secret-example-static" : ""}`} style={{ animationDelay: `-${index * 1.5 + (phase === 0 ? 9 : 3)}s` }}>
                              {promptBits(example[locale]).map((bit, i) => <span key={i}>{bit}</span>)}
                            </span>
                          </span>
                        ))
                      )}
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
        <div className="mt-6 flex justify-center">
          <Link href="/encrypt" className="btn-green inline-flex min-h-12 w-full items-center justify-center px-6 sm:w-auto">
            <T en="Encrypt your own" ar="شفّر رسالتك" />
          </Link>
        </div>
      </div>
    </section>
  );
}
