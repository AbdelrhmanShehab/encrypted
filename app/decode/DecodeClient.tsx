"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LockKeyhole, ScanLine, Unlock } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: {
    eyebrow: "ENCRYPTED / DECODE", body: "One sleeve has 24 binary digits. The other has the key. Type both to reveal the message stitched into the hoodie.",
    bits: "BINARY CODE", bitsSub: "/ CODE SLEEVE", key: "KEY", keySub: "/ OTHER SLEEVE", decrypt: "DECRYPT", decrypting: "DECRYPTING...", awaiting: "AWAITING CODE", done: "MESSAGE DECRYPTED",
    another: "Decode another hoodie", cta: "ENCRYPT YOUR OWN", errBits: (n: number, max: number) => `Type all ${max} digits from the code sleeve (${n}/${max})`, errKey: "Type the 4-character key from the other sleeve",
    noMatch: "No match. Check the code and the key, then try again.", locked: "Too many wrong keys for this code. Try again in an hour.", unavailable: "Decoding is unavailable right now. Try again soon.", offline: "Couldn't reach the decoder. Check your connection and try again.",
  },
  ar: {
    eyebrow: "ENCRYPTED / فك الشفرة", body: "كُم عليه 24 رقم بايناري، والتاني عليه المفتاح. اكتب الاتنين والرسالة المتطرزة هتبان قدامك.",
    bits: "الكود البايناري", bitsSub: "/ كُم الكود", key: "المفتاح", keySub: "/ الكُم التاني", decrypt: "فك الشفرة", decrypting: "بنفك…", awaiting: "مستنيين الكود", done: "الرسالة اتفكت",
    another: "فك شفرة هودي تاني", cta: "شفّر بتاعك", errBits: (n: number, max: number) => `اكتب الـ ${max} رقم كلهم من كُم الكود (${n}/${max})`, errKey: "اكتب المفتاح، 4 حروف من الكُم التاني",
    noMatch: "مفيش تطابق. راجع الكود والمفتاح وجرب تاني.", locked: "مفاتيح غلط كتير على الكود ده. جرب تاني بعد ساعة.", unavailable: "فك الشفرة مش متاح دلوقتي. جرب كمان شوية.", offline: "مش عارفين نوصل للسيرفر. اتأكد من النت وجرب تاني.",
  },
};

const BITS = 24;
const KEY_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
const noise = (n: number) => Array.from({ length: n }, () => (Math.random() < 0.5 ? "0" : "1")).join("");
const groups = (bits: string) => bits.replace(/(.{4})(?=.)/g, "$1 ");

type State = { kind: "idle" } | { kind: "working" } | { kind: "done"; message: string } | { kind: "error"; text: string };

export default function DecodeClient() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [bits, setBits] = useState("");
  const [key, setKey] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [fieldError, setFieldError] = useState<{ bits?: string; key?: string }>({});
  const [shown, setShown] = useState(0);
  const [, tick] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reveal: noise resolves into the message one character at a time.
  const reveal = (text: string) => {
    if (timer.current) clearInterval(timer.current);
    const total = [...text].length;
    setState({ kind: "done", message: text });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(total); return; }
    setShown(0);
    let i = 0;
    timer.current = setInterval(() => { i += 1; setShown(i); if (i >= total && timer.current) clearInterval(timer.current); }, 70);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  // Scrambling noise while the request is in flight.
  useEffect(() => {
    if (state.kind !== "working") return;
    const id = setInterval(() => tick((n) => n + 1), 60);
    return () => clearInterval(id);
  }, [state.kind]);

  const onBits = (value: string) => {
    setBits(value.replace(/[^01]/g, "").slice(0, BITS));
    setFieldError((f) => ({ ...f, bits: undefined }));
    if (state.kind === "error") setState({ kind: "idle" });
  };
  const onKey = (value: string) => {
    setKey(value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4));
    setFieldError((f) => ({ ...f, key: undefined }));
    if (state.kind === "error") setState({ kind: "idle" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { bits?: string; key?: string } = {};
    if (bits.length !== BITS) errors.bits = c.errBits(bits.length, BITS);
    if (key.length !== 4 || [...key].some((c) => !KEY_ALPHABET.includes(c))) errors.key = c.errKey;
    setFieldError(errors);
    if (errors.bits || errors.key) return;
    setState({ kind: "working" });
    const started = Date.now();
    try {
      const res = await fetch("/api/sleeve/decode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bits, key }) });
      const data = await res.json().catch(() => ({}));
      await new Promise((r) => setTimeout(r, Math.max(0, 900 - (Date.now() - started)))); // let the scramble play
      if (res.ok && typeof data.message === "string") reveal(data.message);
      else setState({ kind: "error", text: lang === "en" && data.error ? data.error : res.status === 429 ? c.locked : res.status >= 500 ? c.unavailable : c.noMatch });
    } catch {
      setState({ kind: "error", text: c.offline });
    }
  };

  const reset = () => { if (timer.current) clearInterval(timer.current); setBits(""); setKey(""); setState({ kind: "idle" }); setShown(0); };
  const message = state.kind === "done" ? [...state.message] : [];

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="site-container py-10 md:py-16">
        <div className="mx-auto max-w-xl">
          <p className="inline-flex items-center gap-2 font-[family-name:var(--font-terminal)] text-[17px] tracking-[.18em] text-neon"><LockKeyhole size={15} aria-hidden /> {c.eyebrow}</p>
          {lang === "ar" ? (
            <h1 className="mt-3 text-[clamp(34px,7vw,56px)] font-bold leading-[1.2] text-bone">
              اقرا <span className="text-neon">الكُم.</span><br /><span className="text-neon-pink">واعرف الحكاية.</span>
            </h1>
          ) : (
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(32px,7vw,52px)] font-extrabold leading-[1.04] tracking-tight text-bone">
              Read the <span className="text-neon">sleeve.</span><br /><span className="text-neon-pink">Unlock the story.</span>
            </h1>
          )}
          <p className="mt-4 text-[15px] leading-relaxed text-bone/65">{c.body}</p>

          <form onSubmit={submit} noValidate className="mt-8 rounded-2xl border border-[#1d1d1d] bg-ink p-5 md:p-6">
            <label htmlFor="bits" className="font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-bone/50">{c.bits} <span className="text-bone/30">{c.bitsSub}</span></label>
            <input id="bits" dir="ltr" inputMode="numeric" autoComplete="off" spellCheck={false} value={groups(bits)} onChange={(e) => onBits(e.target.value)} placeholder="1010 0111 1111 0011 1100 0010" aria-invalid={!!fieldError.bits} aria-describedby="bits-help" className="mt-2 h-12 w-full rounded-md border border-[#262626] bg-[#070907] px-3 font-[family-name:var(--font-terminal)] text-[18px] tracking-[.04em] text-neon outline-none sm:text-[22px] sm:tracking-[.08em] placeholder:text-bone/20 focus:border-neon" />
            <div id="bits-help" className="mt-1 flex justify-between text-[12px]"><span className="text-red-400">{fieldError.bits}</span><span className="text-bone/40">{bits.length}/{BITS}</span></div>

            <label htmlFor="key" className="mt-4 block font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-bone/50">{c.key} <span className="text-bone/30">{c.keySub}</span></label>
            <input id="key" dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={key} onChange={(e) => onKey(e.target.value)} placeholder="7QX4" aria-invalid={!!fieldError.key} className="mt-2 h-12 w-40 rounded-md border border-[#262626] bg-[#070907] px-3 font-[family-name:var(--font-terminal)] text-[24px] tracking-[.3em] text-neon-pink outline-none placeholder:text-bone/20 focus:border-neon-pink" />
            <p className="mt-1 min-h-[18px] text-[12px] text-red-400">{fieldError.key}</p>

            <button type="submit" disabled={state.kind === "working"} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-neon font-[family-name:var(--font-terminal)] text-[21px] tracking-[.16em] text-ink shadow-[0_0_18px_rgba(0,242,58,.35)] transition active:scale-[.99] disabled:opacity-70">
              <ScanLine size={18} aria-hidden /> {state.kind === "working" ? c.decrypting : c.decrypt}
            </button>

            <div aria-live="polite" className="mt-5 min-h-[120px] rounded-xl border border-[#1d1d1d] p-4" style={state.kind === "done" ? { borderColor: "#ff3ec866" } : undefined}>
              {state.kind === "idle" && <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.14em] text-bone/30">{c.awaiting}<span className="hero-cursor">█</span></p>}
              {state.kind === "working" && <p dir="ltr" className="break-all font-[family-name:var(--font-terminal)] text-[22px] tracking-[.08em] text-neon/70">{noise(36)}</p>}
              {state.kind === "error" && <p className="text-[15px] text-red-400" role="alert">{state.text}</p>}
              {state.kind === "done" && (
                <>
                  <p className="inline-flex items-center gap-2 font-[family-name:var(--font-terminal)] text-[15px] tracking-[.14em] text-neon-pink"><Unlock size={14} aria-hidden /> {c.done}</p>
                  <p dir="auto" className="mt-2 font-[family-name:var(--font-display)] text-[clamp(28px,7vw,44px)] font-extrabold leading-tight text-bone">
                    {message.slice(0, shown).join("")}<span className="text-neon/40">{noise(Math.max(0, message.length - shown))}</span>
                  </p>
                </>
              )}
            </div>
            {state.kind === "done" && <button type="button" onClick={reset} className="mt-3 text-[13px] text-bone/50 underline-offset-4 hover:text-bone hover:underline">{c.another}</button>}
          </form>

          <div className="mt-10 text-center">
            <p className="font-[family-name:var(--font-terminal)] text-[18px] tracking-[.2em] text-bone/60">{lang === "ar" ? <>نفس الهودي. <span className="text-neon">حكاية</span> <span className="text-neon-pink">مختلفة.</span></> : <>SAME HOODIE. <span className="text-neon">DIFFERENT</span> <span className="text-neon-pink">STORY.</span></>}</p>
            <Link href="/encrypt" className="mt-4 inline-flex h-12 items-center justify-center rounded-md border border-neon px-6 font-[family-name:var(--font-terminal)] text-[19px] tracking-[.14em] text-neon transition hover:bg-neon/10">{c.cta}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
