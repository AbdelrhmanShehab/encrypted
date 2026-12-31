"use client";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

const slides = [
  {
    title: "Code on the back", titleAr: "الكود على الظهر",
    description: "A bold encrypted mark across the back of a black hoodie.", descriptionAr: "علامة مشفّرة مميزة على ظهر هودي أسود.",
    image: "/code-idea-back-green.png",
    alt: "Back of a black hoodie with a neon green encrypted graphic", altAr: "ظهر هودي أسود عليه تصميم مشفّر أخضر نيون",
  },
  {
    title: "The front detail", titleAr: "تفاصيل الواجهة",
    description: "A minimal front view with a small encrypted signature and sleeve details.", descriptionAr: "تصميم بسيط من الأمام مع علامة مشفّرة وتفاصيل على الكم.",
    image: "/code-idea-front-pink.png",
    alt: "Front of a black hoodie with a pink encrypted mark and sleeve details", altAr: "واجهة هودي أسود بعلامة مشفّرة وردية وتفاصيل على الكم",
  },
  {
    title: "The key detail", titleAr: "تفصيلة المفتاح",
    description: "A close look at the key mark stitched near the cuff.", descriptionAr: "لقطة قريبة لعلامة المفتاح المطرّزة قرب نهاية الكم.",
    image: "/code-idea-key-green.jpeg",
    alt: "Close-up of a neon green key detail on a black hoodie sleeve", altAr: "لقطة قريبة لتفصيلة مفتاح أخضر نيون على كم هودي أسود",
  },
  {
    title: "A pink signature", titleAr: "علامة وردية",
    description: "The same sleeve detail, shown in a vivid pink thread color.", descriptionAr: "تفصيلة الكم نفسها بلون خيط وردي واضح.",
    image: "/code-idea-key-pink.png",
    alt: "Close-up of a pink key detail on a black hoodie sleeve", altAr: "لقطة قريبة لتفصيلة مفتاح وردية على كم هودي أسود",
  },
  {
    title: "Your message in code", titleAr: "رسالتك في صورة كود",
    description: "A personal message becomes a line of binary on the sleeve.", descriptionAr: "رسالتك الخاصة تتحوّل إلى كود ثنائي على الكم.",
    image: "/code-idea-binary-pink.jpeg",
    alt: "Pink binary message printed on a black hoodie sleeve", altAr: "رسالة ثنائية وردية على كم هودي أسود",
  },
  {
    title: "Choose your code color", titleAr: "اختار لون الكود",
    description: "See the binary sleeve design in neon green.", descriptionAr: "شوف تصميم الكود الثنائي على الكم باللون الأخضر النيون.",
    image: "/code-idea-binary-green.jpeg",
    alt: "Green binary message printed on a black hoodie sleeve", altAr: "رسالة ثنائية خضراء على كم هودي أسود",
  },
];

const threadOptions = [
  { id: "green", label: "Neon green", labelAr: "أخضر نيون", accent: "var(--color-neon)" },
  { id: "pink", label: "Neon pink", labelAr: "وردي نيون", accent: "var(--color-neon-pink)" },
] as const;

export default function SleeveStory() {
  const { lang: translationLanguage } = useLanguage();
  const translateText = (en: string, ar: string) => translationLanguage === "ar" ? ar : en;
  const [viewportRef, carousel] = useEmblaCarousel({ direction: "ltr" });
  const [selected, setSelected] = useState(0);
  const [thread, setThread] = useState<(typeof threadOptions)[number]>(threadOptions[0]);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => setSelected(carousel.selectedScrollSnap());
    carousel.on("select", sync).on("reInit", sync);
    return () => {
      carousel.off("select", sync).off("reInit", sync);
    };
  }, [carousel]);

  return (
    <section id="encode" lang={translationLanguage} aria-labelledby="sleeve-story-title" className="bg-ink py-12 md:py-20">
      <div className="site-container grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <h2 id="sleeve-story-title" className="text-4xl font-extrabold leading-tight text-bone md:text-5xl">
            <T en="Your hoodie." ar="الهودي بتاعك." /> <span className="text-neon"><T en="Your story." ar="قصتك." /></span>
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-bone/80">
            <T en="Put a secret message on your hoodie, stitched as a code." ar="اختار رسالة خاصة، وإحنا نطرّزها على الهودي في صورة كود." />
          </p>
          <Link href="/encrypt" className="btn-green mt-5 inline-flex min-h-12 items-center justify-center px-6">
            <T en="Customize your hoodie" ar="خصّص الهودي بتاعك" />
          </Link>
        </div>

        <div role="group" aria-roledescription="carousel" aria-label={translateText("How it works", "طريقة التخصيص")}>
          <div ref={viewportRef} dir="ltr" className="overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a]">
            <div className="flex touch-pan-y">
              {slides.map((slide, index) => (
                <div key={slide.title} role="group" aria-roledescription="slide" aria-label={translateText(`${index + 1} of ${slides.length}`, `${index + 1} من ${slides.length}`)} aria-hidden={selected !== index} className="min-w-0 flex-[0_0_100%]">
                  <div className="relative aspect-[4/5] bg-[#050805]">
                    <Image src={slide.image} alt={translateText(slide.alt, slide.altAr)} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain object-center" />
                  </div>
                  <div dir={translationLanguage === "ar" ? "rtl" : "ltr"} className="min-h-32 p-4">
                    <h3 className="text-xl font-bold text-bone">{translateText(slide.title, slide.titleAr)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-bone/80">{translateText(slide.description, slide.descriptionAr)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div dir="ltr" className="mt-2 flex items-center justify-between">
            <button type="button" aria-label={translateText("Previous step", "الخطوة السابقة")} aria-disabled={selected === 0} onClick={() => carousel?.scrollPrev()} className="grid size-11 place-items-center rounded-full border border-white/20 text-bone aria-disabled:opacity-40">
              <ChevronLeft size={20} aria-hidden />
            </button>
            <p aria-live="polite" className="text-sm text-bone/80">{translateText(`Step ${selected + 1} of ${slides.length}`, `الخطوة ${selected + 1} من ${slides.length}`)}</p>
            <button type="button" aria-label={translateText("Next step", "الخطوة التالية")} aria-disabled={selected === slides.length - 1} onClick={() => carousel?.scrollNext()} className="grid size-11 place-items-center rounded-full border border-white/20 text-bone aria-disabled:opacity-40">
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
          <Link href="/decode" className="mt-3 inline-block text-sm text-bone/80 underline underline-offset-4">
            <T en="Decode a sleeve" ar="فك شفرة الهودي" />
          </Link>
        </div>
      </div>
      <div className="site-container mt-8 md:mt-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-white/15 bg-[#0a0a0a] p-4 text-center sm:p-6">
          <div role="group" aria-label={translateText("Thread color", "لون الخيط")} className="grid grid-cols-2 gap-3">
            {threadOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={thread.id === option.id}
                onClick={() => setThread(option)}
                className="relative aspect-[4/5] overflow-hidden rounded-lg border-2 border-white/20 bg-[#050805] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderColor: thread.id === option.id ? option.accent : undefined, outlineColor: option.accent }}
              >
                <Image src={option.id === "green" ? "/code-idea-binary-green.jpeg" : "/code-idea-binary-pink.jpeg"} alt="" fill sizes="(min-width: 640px) 225px, 45vw" className="object-contain object-center" />
                {thread.id === option.id && (
                  <span aria-hidden="true" className="absolute end-2 top-2 grid size-6 place-items-center rounded-full text-[#080808]" style={{ backgroundColor: option.accent }}>
                    <Check size={15} strokeWidth={3} />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-[#080808] px-2 py-2 text-xs font-semibold" style={{ color: option.accent }}>
                  {translateText(option.label, option.labelAr)}
                </span>
              </button>
            ))}
          </div>
          <h3 className="mt-5 text-2xl font-extrabold leading-tight text-bone sm:text-3xl">
            <T en="Same hoodie." ar="نفس الهودي." /> <span className="block transition-colors" style={{ color: thread.accent }}><T en="Different story." ar="وقصة مختلفة." /></span>
          </h3>
          <Link
            href="/encrypt"
            className="btn-green mt-5 flex min-h-12 w-full items-center justify-center px-6"
            style={thread.id === "pink" ? { background: "linear-gradient(90deg, #e427ab, var(--color-neon-pink))", color: "#140910" } : undefined}
          >
            <T en="Encrypt your hoodie" ar="شفّر رسالتك على الهودي" />
          </Link>
        </div>
      </div>
    </section>
  );
}
