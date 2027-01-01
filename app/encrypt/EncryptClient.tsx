"use client";

import FitAdvisor from "@/components/product/FitAdvisor";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronLeft, ChevronRight, ShoppingBag, Zap } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/product";
import { useAuth } from "@/context/AuthContext";
import { trackEvent } from "@/lib/trackEvent";
import { countVisitorAction } from "@/lib/visitorCountsClient";
import { recordVisitorEvent } from "@/lib/visitorJourneyClient";
import { colorImage } from "@/lib/productImages";
import CustomOrderNotice from "@/components/checkout/CustomOrderNotice";
import { SECRET_PROMPTS } from "@/lib/secretPrompts";
import { useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: {
    eyebrow: "ENCRYPTED HOODIE / MADE TO ORDER", step1: "01 / YOUR MESSAGE", whatIsIt: "What is it?", placeholder: "Write your message here", messageLabel: "Your message",
    errMessage: "Write your message first", errTooLong: (n: number) => `Keep it to ${n} characters`, errSize: "Choose a size", errNoSize: "This size is not available",
    tryLabel: "Try:", tabs: { code: "CODE SLEEVE", key: "KEY SLEEVE", both: "BOTH" }, tabsLabel: "Preview", stitching: "STITCHING...", example: "EXAMPLE", yours: "YOUR HOODIE",
    messageHelp: "Type a short message in Arabic or English, then pick your thread color and size. We stitch your message as a code on one sleeve and its key on the other.",
    codeHelp: "The numbers change as you type. What you see here is a preview.",
    previewNote: "We create your final code and key when you place your order. Enter both on our Decode page to reveal your message.",
    step2: "02 / THREAD COLOR", hoodie: "· BLACK HOODIE", threads: { green: "Neon green", pink: "Neon pink" }, step3: "03 / SIZE",
    black: "black", price: (n: string) => `EGP ${n}`, add: (n: string) => `ADD TO CART · EGP ${n}`, added: "ADDED TO CART", buyNow: "BUY NOW",
    inBag: "Locked in your bag.", another: "Encrypt another", checkout: "Checkout →", steps: ["Your words", "24-digit code + key", "Decoded only on our site"], sawOne: "Saw one in the street?", decode: "Decode a hoodie",
    codeAlt: "Black hoodie sleeve with your binary code", keyAlt: "Black hoodie sleeve with your key",
  },
  ar: {
    eyebrow: "هودي Encrypted / مصنوع حسب الطلب", step1: "01 / رسالتك", whatIsIt: "هتكتب إيه؟", placeholder: "اكتب رسالتك هنا", messageLabel: "رسالتك",
    errMessage: "اكتب رسالتك الأول", errTooLong: (n: number) => `خليها ${n} حرف بالكتير`, errSize: "اختار مقاسك", errNoSize: "المقاس ده مش متاح",
    tryLabel: "جرّب:", tabs: { code: "كُم الكود", key: "كُم المفتاح", both: "الاتنين" }, tabsLabel: "المعاينة", stitching: "بنطرّز…", example: "مثال", yours: "هوديك",
    messageHelp: "اكتب رسالة قصيرة بالعربي أو الإنجليزي، وبعدها اختار لون الخيط والمقاس. هنطرّز رسالتك كود على كمّ، والمفتاح على الكمّ التاني.",
    codeHelp: "الأرقام بتتغيّر وإنت بتكتب. اللي ظاهر هنا مجرد معاينة.",
    previewNote: "بنعمل الكود والمفتاح النهائيين لما تطلب الهودي. دخّل الاتنين في صفحة فك الشفرة عشان تظهر رسالتك.",
    step2: "02 / لون الخيط", hoodie: "· هودي أسود", threads: { green: "أخضر نيون", pink: "وردي نيون" }, step3: "03 / المقاس",
    black: "أسود", price: (n: string) => `${n} ج.م`, add: (n: string) => `أضف للسلة · ${n} ج.م`, added: "تمت الإضافة للسلة", buyNow: "اشتريه دلوقتي",
    inBag: "تمت الإضافة للسلة.", another: "خصّص هودي تاني", checkout: "كمّل الطلب ←", steps: ["كلامك", "كود 24 رقم + مفتاح", "محدش يفكه غير موقعنا"], sawOne: "شفت واحد في الشارع؟", decode: "فك شفرته",
    codeAlt: "كُم هودي أسود عليه الكود بتاعك", keyAlt: "كُم هودي أسود عليه المفتاح بتاعك",
  },
};

const THREADS = {
  green: { name: "Neon green", color: "#00f23a" },
  pink: { name: "Neon pink", color: "#ff3ec8" },
} as const;
type Thread = keyof typeof THREADS;
type View = "code" | "key" | "both";
const MAX = 40;
/** Tap-to-try messages: English and Egyptian Arabic side by side. */
const SAMPLES = ["May I be kind to myself", "وما نيل المطالب بالتمني", "مين فات قديمه تاه", "Lost in Translation"];
const AR = { fontFamily: "var(--font-arabic), var(--font-display), sans-serif" } as const;
const isArabic = (s: string) => /[؀-ۿ]/.test(s);
const KEY_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
const PRODUCT_VIEWS = [
  { image: "/code-idea-front-pink.png", en: "Front view", ar: "الواجهة" },
  { image: "/code-idea-back-green.png", en: "Back view", ar: "الظهر" },
  { image: "/code-idea-binary-pink.jpeg", en: "Pink code detail", ar: "تفصيلة الكود الوردية" },
  { image: "/code-idea-binary-green.jpeg", en: "Green code detail", ar: "تفصيلة الكود الخضراء" },
  { image: "/code-idea-key-pink.png", en: "Pink key detail", ar: "تفصيلة المفتاح الوردية" },
  { image: "/code-idea-key-green.jpeg", en: "Green key detail", ar: "تفصيلة المفتاح الخضراء" },
] as const;

// Where the embroidery sits on each clean sleeve photo (centre in %, tilt in degrees).
const PLACEMENT = {
  code: { x: 67.5, y: 40.5, rotate: 10 },
  key: { x: 58.5, y: 41.5, rotate: 17 },
};

/** Preview only: the real code and key are issued by the server when the order is placed. */
function previewCode(message: string) {
  let h = 0x811c9dc5;
  for (const ch of message) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  const hex = (h & 0xffffff).toString(16).toUpperCase().padStart(6, "0");
  let k = Math.imul(h ^ 0x5bd1e995, 0x01000193) >>> 0, key = "";
  for (let i = 0; i < 4; i++) { key += KEY_ALPHABET[k % KEY_ALPHABET.length]; k = Math.floor(k / KEY_ALPHABET.length); }
  return { hex, key, bits: [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, "0")).join("") };
}
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Thread on fabric: digits not yet stitched show as faint dots, the newest one flashes. */
function Embroidery({ side, bits, keyText, stitched, color }: { side: "code" | "key"; bits: string; keyText: string; stitched: number; color: string }) {
  const p = PLACEMENT[side];
  const glow = `0 0 1px ${color}, 0 0 6px ${color}aa, 0 0 14px ${color}55`;
  const digit = (ch: string, i: number) => {
    const done = i < stitched;
    return <span key={i} className={i === stitched - 1 ? "stitch-flash" : ""} style={{ color: done ? color : `${color}40`, textShadow: done ? glow : "none" }}>{done ? ch : "•"}</span>;
  };
  const text = side === "code" ? bits : `KEY ${keyText}`;
  const offset = side === "code" ? 0 : 24; // the key stitches after the 24 code digits
  return (
    <div aria-hidden className="pointer-events-none absolute font-[family-name:var(--font-plex-mono)] font-medium leading-[1.25] tracking-[.02em]" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%,-50%) rotate(${p.rotate}deg)`, fontSize: "4.3cqw", transition: "color .5s" }}>
      {side === "code" ? (
        <>
          <div>{[...text.slice(0, 12)].map((c, i) => digit(c, i))}</div>
          <div>{[...text.slice(12)].map((c, i) => digit(c, i + 12))}</div>
        </>
      ) : (
        <div>{[...text].map((c, i) => (c === " " ? <span key={i}> </span> : digit(c, i + offset)))}</div>
      )}
    </div>
  );
}

function Sleeve({ side, bits, keyText, stitched, thread, sweep, alt }: { side: "code" | "key"; bits: string; keyText: string; stitched: number; thread: Thread; sweep: number; alt: string }) {
  const color = THREADS[thread].color;
  // key digits: offset so "KEY " letters are stitched too (8 characters after the 24 bits)
  const keyStitched = Math.max(0, stitched - 24);
  return (
    <div className="relative overflow-hidden rounded-xl bg-[#0b0b0b]" style={{ containerType: "inline-size" } as CSSProperties}>
      <Image src={`/sleeves/sleeve-${side}-clean.jpg`} alt={alt} width={553} height={755} sizes="(min-width: 768px) 40vw, 90vw" className="h-auto w-full" priority={side === "code"} />
      {side === "code"
        ? <Embroidery side="code" bits={bits} keyText={keyText} stitched={stitched} color={color} />
        : <Embroidery side="key" bits={bits} keyText={keyText} stitched={keyStitched + 24} color={color} />}
      {sweep > 0 && <div key={sweep} aria-hidden className="thread-sweep" style={{ background: `linear-gradient(90deg, transparent, ${color}55, transparent)` }} />}
    </div>
  );
}

function ProductPhotoSlider({ lang }: { lang: "en" | "ar" }) {
  const [viewportRef, carousel] = useEmblaCarousel({ align: "start", direction: lang === "ar" ? "rtl" : "ltr", loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => setSelected(carousel.selectedScrollSnap());
    carousel.on("select", sync).on("reInit", sync);
    return () => { carousel.off("select", sync).off("reInit", sync); };
  }, [carousel]);

  return (
    <section className="mb-5" aria-label={lang === "ar" ? "صور الهودي المشفّر" : "Encoded hoodie product photos"}>
      <div className="mb-2 flex items-center justify-between">
        <p className="font-[family-name:var(--font-terminal)] text-[14px] tracking-[.16em] text-neon">{lang === "ar" ? "شوف الهودي" : "THE HOODIE / UP CLOSE"}</p>
        <p className="font-[family-name:var(--font-terminal)] text-[12px] tracking-[.12em] text-bone/50">{String(selected + 1).padStart(2, "0")} / {String(PRODUCT_VIEWS.length).padStart(2, "0")}</p>
      </div>
      <div ref={viewportRef} dir={lang === "ar" ? "rtl" : "ltr"} className="overflow-hidden rounded-2xl border border-neon/20 bg-[#07100a]">
        <div className="flex touch-pan-y">
          {PRODUCT_VIEWS.map((view, index) => (
            <div key={view.image} role="group" aria-roledescription="slide" aria-label={`${index + 1} / ${PRODUCT_VIEWS.length}`} className="min-w-0 flex-[0_0_100%]">
              <div className="relative aspect-[4/5] max-h-[62svh] bg-[radial-gradient(ellipse_at_50%_35%,#14271a_0%,#07100a_62%,#030503_100%)]">
                <Image src={view.image} alt={lang === "ar" ? view.ar : view.en} fill sizes="(min-width: 768px) 48vw, 100vw" className="object-contain" priority={index === 0} />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute bottom-3 start-3 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-semibold text-bone backdrop-blur">{lang === "ar" ? view.ar : view.en}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" onClick={() => carousel?.scrollPrev()} aria-label={lang === "ar" ? "الصورة السابقة" : "Previous product photo"} className="grid size-10 place-items-center rounded-full border border-white/15 text-bone transition hover:border-neon hover:text-neon">
          {lang === "ar" ? <ChevronRight size={18} aria-hidden /> : <ChevronLeft size={18} aria-hidden />}
        </button>
        <div className="flex items-center gap-1.5" role="group" aria-label={lang === "ar" ? "اختار صورة" : "Choose a product photo"}>
          {PRODUCT_VIEWS.map((view, index) => <button key={view.image} type="button" onClick={() => carousel?.scrollTo(index)} aria-label={lang === "ar" ? `الصورة ${index + 1}` : `Photo ${index + 1}`} aria-current={selected === index} className={`h-1.5 rounded-full transition-all ${selected === index ? "w-6 bg-neon" : "w-1.5 bg-bone/35"}`} />)}
        </div>
        <button type="button" onClick={() => carousel?.scrollNext()} aria-label={lang === "ar" ? "الصورة التالية" : "Next product photo"} className="grid size-10 place-items-center rounded-full border border-white/15 text-bone transition hover:border-neon hover:text-neon">
          {lang === "ar" ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
        </button>
      </div>
    </section>
  );
}

export default function EncryptClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { user, loading: authLoading } = useAuth();
  // Same signals as a product page, so the hoodie shows up in Product Stats and the sales funnel.
  useEffect(() => {
    if (!authLoading) trackEvent(product.id, "view", user ? { email: user.email || undefined, name: user.displayName || undefined } : undefined);
  }, [product.id, authLoading, user]);
  useEffect(() => {
    countVisitorAction("product_view");
    recordVisitorEvent("visit", { page: "customize" });
    recordVisitorEvent("product_view", { productId: product.id });
  }, [product.id]);
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [message, setMessage] = useState("");
  const params = useSearchParams();
  const [topic, setTopic] = useState<string | null>(() => SECRET_PROMPTS.some((p) => p.id === params.get("for")) ? params.get("for") : null);
  const prompt = SECRET_PROMPTS.find((p) => p.id === topic);
  const messageInput = useRef<HTMLInputElement>(null);
  const [thread, setThread] = useState<Thread>(() => product.variants.some(variant => variant.color === THREADS.green.name) ? "green" : "pink");
  const [size, setSize] = useState("");
  const [view, setView] = useState<View>("code");
  const [stitched, setStitched] = useState(0);
  const [scramble, setScramble] = useState<string | null>(null);
  const [sweep, setSweep] = useState(0);
  const [errors, setErrors] = useState<{ message?: string; size?: string }>({});
  const [added, setAdded] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stitchTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const sizeSectionRef = useRef<HTMLElement>(null);

  const text = message.trim() ? message.replace(/\s+/g, " ").trim() : SAMPLES[0];
  const isExample = !message.trim();
  const code = previewCode(text);
  const t = THREADS[thread];
  const threadVariants = product.variants.filter(variant => variant.color === t.name);
  const selectedVariant = threadVariants.find(variant => variant.size === size);
  const price = (selectedVariant?.price ?? product.price).toLocaleString("en-US");
  const length = [...message].length;
  const total = 24 + 8; // 24 code digits + "KEY XXXX"

  // Each new message: scramble the 6 code characters, then stitch the digits on one by one.
  useEffect(() => {
    if (stitchTimer.current) clearInterval(stitchTimer.current);
    if (reduced()) { const id = setTimeout(() => { setScramble(null); setStitched(total); }, 0); return () => clearTimeout(id); }
    let frame = 0, n = 0;
    const hexNoise = () => Array.from({ length: 6 }, () => "0123456789ABCDEF"[Math.floor(Math.random() * 16)]).join("");
    const startDelay = setTimeout(() => {
      setStitched(0);
      stitchTimer.current = setInterval(() => {
        frame += 1;
        if (frame <= 8) { setScramble(frame < 8 ? hexNoise() : null); return; }
        n += 1; setStitched(n);
        if (n >= total && stitchTimer.current) clearInterval(stitchTimer.current);
      }, 38);
    }, 260);
    return () => { clearTimeout(startDelay); if (stitchTimer.current) clearInterval(stitchTimer.current); };
  }, [text, total]);

  const pickThread = (k: Thread) => { if (k === thread) return; setThread(k); setSize(""); setAdded(0); setSweep((s) => s + 1); };

  const onTilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -5, y: ((e.clientX - r.left) / r.width - 0.5) * 6 });
  };

  const validate = () => {
    const next: typeof errors = {};
    const clean = message.replace(/\s+/g, " ").trim();
    if (!clean) next.message = c.errMessage;
    else if ([...clean].length > MAX) next.message = c.errTooLong(MAX);
    if (!size) next.size = c.errSize;
    setErrors(next);
    return !next.message && !next.size ? clean : null;
  };

  const add = (thenCheckout: boolean) => {
    const clean = validate();
    if (!clean) {
      if (!message.replace(/\s+/g, " ").trim() || [...message.replace(/\s+/g, " ").trim()].length > MAX) messageInput.current?.focus();
      else sizeSectionRef.current?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
      return;
    }
    const color = THREADS[thread].name;
    const variant = selectedVariant;
    if (!variant || variant.stock <= 0) { setErrors({ size: c.errNoSize }); sizeSectionRef.current?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" }); return; }
    const image = colorImage(product, color);
    addItem({ productId: product.id, variantId: variant.id, title: product.title, price: variant.price ?? product.price, image, color, size, qty: 1, stock: variant.stock, customization: { message: clean } }, { open: false });
    setAdded(count => count + 1);
    if (thenCheckout) router.push("/checkout");
  };

  const sleeves = (
    <div key={view} className="sleeve-flip">
      {view === "both" ? (
        <div className="grid grid-cols-2 gap-2">
          <Sleeve side="code" bits={code.bits} keyText={code.key} stitched={stitched} thread={thread} sweep={sweep} alt={c.codeAlt} />
          <Sleeve side="key" bits={code.bits} keyText={code.key} stitched={stitched} thread={thread} sweep={sweep} alt={c.keyAlt} />
        </div>
      ) : (
        <Sleeve side={view} bits={code.bits} keyText={code.key} stitched={view === "key" ? Math.max(stitched, 0) : stitched} thread={thread} sweep={sweep} alt={view === "key" ? c.keyAlt : c.codeAlt} />
      )}
    </div>
  );

  const addLabel = added > 0 ? c.added : c.add(price);

  return (
    <div className="min-h-screen bg-ink" style={{ ["--thread" as string]: t.color }}>
      <Header />
      <main className="site-container pb-28 pt-6 md:pb-16 md:pt-10">
        <p className="font-[family-name:var(--font-terminal)] text-[17px] tracking-[.18em] text-neon">{c.eyebrow}</p>
        {lang === "ar" ? (
          <h1 className="mt-2 text-[clamp(34px,5.4vw,62px)] font-bold leading-[1.15] text-bone" style={AR}>
            اكتبها. <span style={{ color: "#00f23a" }}>شفّرها.</span> <span style={{ color: "#ff3ec8" }}>البسها.</span>
          </h1>
        ) : (
          <>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(32px,5vw,58px)] font-extrabold leading-[1.02] tracking-tight text-bone">
              Write it. <span style={{ color: "#00f23a" }}>Encrypt it.</span> <span style={{ color: "#ff3ec8" }}>Wear it.</span>
            </h1>
            <p dir="rtl" lang="ar" className="mt-2 text-right text-[clamp(22px,3.4vw,34px)] font-bold leading-snug text-bone md:text-left" style={AR}>
              اكتبها. <span style={{ color: "#00f23a" }}>شفّرها.</span> <span style={{ color: "#ff3ec8" }}>البسها.</span>
            </p>
          </>
        )}

        <div className="mt-7 grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-12 md:gap-y-6">
          {/* message first: on phones you write before you see the hoodie */}
          <section className="order-2 md:order-none md:col-start-2 md:row-start-1">
              <div className="flex items-center justify-between">
                <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em] text-bone/50">{c.step1}</p>
                <p dir="ltr" className="flex items-center gap-1.5 rounded-full border border-[#262626] px-2.5 py-0.5 text-[13px]"><span className="font-[family-name:var(--font-terminal)] tracking-[.1em] text-neon" style={{ color: "#00f23a" }}>EN</span><span className="text-bone/30">·</span><span lang="ar" style={{ ...AR, color: "#ff3ec8" }}>عربي</span></p>
              </div>
              <p id="encrypt-message-help" className="mt-2 max-w-prose text-sm leading-6 text-bone/80">{c.messageHelp}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label={c.whatIsIt}>
                <span className="text-[12px] text-bone/40">{c.whatIsIt}</span>
                {SECRET_PROMPTS.map((p) => (
                  <button key={p.id} type="button" aria-pressed={topic === p.id} onClick={() => { setTopic(topic === p.id ? null : p.id); messageInput.current?.focus(); }} className="rounded-full border px-3 py-1 text-[13px] transition active:scale-95" style={{ borderColor: topic === p.id ? t.color : "#262626", color: topic === p.id ? t.color : "#c6bfb2", background: topic === p.id ? `${t.color}14` : undefined }}>{p.label[lang]}</button>
                ))}
              </div>
              <div className="mt-2 rounded-xl border bg-[#070907] p-3 transition-colors" style={{ borderColor: errors.message ? "#e25b5b" : message ? `${t.color}66` : "#1d1d1d" }}>
                <input ref={messageInput} dir={!message ? (lang === "ar" ? "rtl" : "ltr") : "auto"} value={message} maxLength={MAX + 20} onChange={(e) => { setMessage(e.target.value); setErrors((x) => ({ ...x, message: undefined })); setAdded(0); }} placeholder={prompt?.placeholder[lang] ?? c.placeholder} aria-label={c.messageLabel} aria-describedby="encrypt-message-help encrypt-code-help" aria-invalid={!!errors.message} className="h-11 w-full bg-transparent text-[20px] font-semibold text-bone outline-none placeholder:font-normal placeholder:text-bone/25" style={isArabic(message) || (!message && lang === "ar") ? AR : undefined} />
                <div dir="ltr" className="mt-2 flex items-center gap-1.5 overflow-hidden border-t border-[#1d1d1d] pt-3">
                  {[...(scramble ?? code.hex)].map((c, i) => (
                    <div key={i} className="flex min-w-0 flex-1 flex-col items-center rounded border border-[#1d1d1d] py-1.5">
                      <span className="font-[family-name:var(--font-display)] text-[18px] font-extrabold text-bone">{c}</span>
                      <span className="font-[family-name:var(--font-terminal)] text-[14px] tracking-[.04em]" style={{ color: t.color }}>{scramble ? "····" : code.bits.slice(i * 4, i * 4 + 4)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-1 flex justify-between text-[12px]"><span className="text-red-400" role="alert">{errors.message}</span><span className={length > MAX ? "text-red-400" : "text-bone/40"}>{length}/{MAX}</span></div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] text-bone/40">{c.tryLabel}</span>
                {SAMPLES.map((s) => (
                  <button key={s} type="button" dir="auto" onClick={() => { setMessage(s); setErrors((x) => ({ ...x, message: undefined })); setAdded(0); }} className="rounded-full border px-3 py-1 text-[13px] transition active:scale-95" style={{ ...(isArabic(s) ? AR : {}), borderColor: message === s ? t.color : "#262626", color: message === s ? t.color : "#c6bfb2" }}>{s}</button>
                ))}
              </div>
              <p id="encrypt-code-help" className="mt-2 text-xs leading-5 text-bone/65">{c.codeHelp}</p>
            </section>

          {/* preview */}
          <div className="order-1 md:order-none md:col-start-1 md:row-span-2 md:row-start-1 md:sticky md:top-24 md:self-start">
            <ProductPhotoSlider lang={lang} />
            <div className="mb-3 flex gap-1.5 rounded-lg border border-[#1d1d1d] p-1 font-[family-name:var(--font-terminal)] text-[16px] tracking-[.12em]" role="tablist" aria-label={c.tabsLabel}>
              {(["code", "key", "both"] as View[]).map((v) => [v, c.tabs[v]] as const).map(([v, label]) => (
                <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className="h-9 flex-1 rounded-md transition" style={{ background: view === v ? `${t.color}1f` : "transparent", color: view === v ? t.color : "#8f897f" }}>{label}</button>
              ))}
            </div>
            <div dir="ltr" onPointerMove={onTilt} onPointerLeave={() => setTilt({ x: 0, y: 0 })} className="relative rounded-2xl border border-[#1d1d1d] bg-[#050505] p-2 [perspective:1200px] md:p-3">
              <div style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transition: "transform .25s ease-out", transformStyle: "preserve-3d" }}>{sleeves}</div>
              <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded bg-ink/75 px-2.5 py-1 font-[family-name:var(--font-terminal)] text-[15px] tracking-[.12em]" style={{ color: t.color }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color, boxShadow: `0 0 8px ${t.color}` }} />
                <span dir={lang === "ar" ? "rtl" : "ltr"} style={lang === "ar" ? AR : undefined}>{stitched < total ? c.stitching : isExample ? c.example : c.yours}</span>
              </div>
            </div>
            <p className="mt-3 text-center text-[12px] text-bone/45">{c.previewNote}</p>
          </div>

          {/* thread, size, cart */}
          <div className="order-3 md:order-none md:col-start-2 md:row-start-2">
            <section>
              <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em] text-bone/50">{c.step2} <span className="text-bone/30">{c.hoodie}</span></p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(THREADS) as Thread[]).map((k) => {
                  const on = k === thread, col = THREADS[k].color;
                  return (
                    <button key={k} type="button" onClick={() => pickThread(k)} disabled={!product.variants.some(variant => variant.color === THREADS[k].name)} aria-pressed={on} className="relative flex h-16 items-center gap-3 overflow-hidden rounded-xl border px-4 text-start transition active:scale-[.98] disabled:opacity-35" style={{ borderColor: on ? col : "#262626", background: on ? `${col}12` : "transparent" }}>
                      <span className="grid h-8 w-8 place-items-center rounded-full border" style={{ borderColor: `${col}88`, background: "#000" }}><span className="h-4 w-4 rounded-full" style={{ background: col, boxShadow: on ? `0 0 14px ${col}` : "none" }} /></span>
                      <span><span className="block text-[15px] font-semibold" style={{ color: on ? col : "#ddd6c8" }}>{c.threads[k]}</span><span dir="ltr" className="block font-[family-name:var(--font-terminal)] text-[14px] tracking-[.1em] text-bone/40">1010 0111</span></span>
                      {on && <Check size={16} className="absolute end-3 top-3" style={{ color: col }} aria-hidden />}
                    </button>
                  );
                })}
              </div>
            </section>

            <section ref={sizeSectionRef} className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-[family-name:var(--font-terminal)] text-[16px] tracking-[.16em] text-bone/50">{c.step3}</p>
                <FitAdvisor title={product.title} image={product.images[0] ?? ""} guide={product.fitGuide}
                  sizes={product.variants.map(variant => variant.size)}
                  availableSizes={threadVariants.filter(variant => variant.stock > 0).map(variant => variant.size)}
                  onSelect={chosenSize => { setSize(chosenSize); setAdded(0); setErrors(previous => ({ ...previous, size: undefined })); }} />
              </div>
              <div className="mt-2 flex gap-2">
                {threadVariants.map(({ size: s, stock }) => (
                  <button key={s} type="button" disabled={stock <= 0} onClick={() => { setSize(s); setAdded(0); setErrors((x) => ({ ...x, size: undefined })); }} aria-pressed={size === s} className="h-12 flex-1 rounded-lg border text-[15px] font-semibold transition active:scale-[.97] disabled:opacity-35" style={{ borderColor: size === s ? t.color : errors.size ? "#e25b5b" : "#262626", color: size === s ? t.color : "#ddd6c8", background: size === s ? `${t.color}12` : "transparent" }}>{s}</button>
                ))}
              </div>
              <p className="mt-1 min-h-[18px] text-[12px] text-red-400" role="alert">{errors.size}</p>
            </section>

            <div className="mt-3"><CustomOrderNotice /></div>

            <section className="mt-3 rounded-xl border border-[#1d1d1d] p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-[15px] text-bone">{product.title} <span className="text-bone/45">· {c.black}{size ? ` · ${size}` : ""}</span></p>
                <p className="font-[family-name:var(--font-display)] text-[22px] font-extrabold" style={{ color: t.color }}>{c.price(price)}</p>
              </div>
              <button type="button" onClick={() => add(false)} aria-live="polite" className="relative mt-4 flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-lg font-[family-name:var(--font-terminal)] text-[21px] tracking-[.14em] text-ink transition active:scale-[.99]" style={{ background: t.color, boxShadow: `0 0 22px ${t.color}55` }}>
                <span className="relative flex items-center gap-2">{added > 0 ? <Check key={added} size={18} className="cart-added-check" aria-hidden /> : <ShoppingBag size={18} aria-hidden />}{addLabel}</span>
              </button>
              <button type="button" onClick={() => add(true)} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg border font-[family-name:var(--font-terminal)] text-[19px] tracking-[.14em] transition hover:bg-bone/5" style={{ borderColor: thread === "green" ? "#ff3ec8" : "#00f23a", color: thread === "green" ? "#ff3ec8" : "#00f23a" }}>
                <Zap size={16} aria-hidden /> {c.buyNow}
              </button>
              {added > 0 && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-[13px]" style={{ borderColor: `${t.color}55` }} role="status">
                  <span className="text-bone/80">{c.inBag}</span>
                  <span className="flex gap-3"><button type="button" onClick={() => { setMessage(""); setAdded(0); }} className="text-bone/55 hover:text-bone">{c.another}</button><Link href="/checkout" className="font-semibold" style={{ color: t.color }}>{c.checkout}</Link></span>
                </div>
              )}
            </section>

            <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[12px] text-bone/55">
              {c.steps.map((s, i) => (
                <div key={s} className="rounded-lg border border-[#1d1d1d] px-2 py-3"><p className="font-[family-name:var(--font-terminal)] text-[16px]" style={{ color: i === 1 ? "#ff3ec8" : "#00f23a" }}>0{i + 1}</p>{s}</div>
              ))}
            </div>
            <p className="mt-4 text-center text-[13px] text-bone/45">{c.sawOne} <Link href="/decode" className="text-neon-pink underline-offset-4 hover:underline">{c.decode}</Link></p>
          </div>
        </div>
      </main>

      {/* mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1d1d1d] bg-ink/95 px-4 py-3 backdrop-blur md:hidden">
        <button type="button" onClick={() => add(false)} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg font-[family-name:var(--font-terminal)] text-[19px] tracking-[.12em] text-ink" style={{ background: t.color }}>
          {added > 0 ? <Check key={added} size={16} className="cart-added-check" aria-hidden /> : <ShoppingBag size={16} aria-hidden />}{addLabel}
        </button>
      </div>
      <Footer />
    </div>
  );
}
