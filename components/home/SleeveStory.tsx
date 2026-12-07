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
    title: "Write a secret message", titleAr: "اكتب رسالة خاصة",
    description: "A name, a date, or an inside joke. Write it in English or Arabic.", descriptionAr: "اسم أو تاريخ أو جملة خاصة بيك. اكتبها بالعربي أو بالإنجليزي.",
    image: "/sleeves/sleeve-code-green.jpg",
    alt: "Green code stitched on a black hoodie sleeve", altAr: "كود أخضر مطرّز على كمّ هودي أسود",
  },
  {
    title: "Choose your thread color", titleAr: "اختار لون الخيط",
    description: "Pick neon green or neon pink for the code on your black hoodie.", descriptionAr: "اختار أخضر نيون أو وردي نيون لتطريز الكود على الهودي الأسود.",
    image: "/sleeves/sleeve-code-pink.jpg",
    alt: "Pink code stitched on a black hoodie sleeve", altAr: "كود وردي مطرّز على كمّ هودي أسود",
  },
  {
    title: "We stitch it onto your hoodie", titleAr: "بنطرّزها على الهودي",
    description: "Your message becomes a code on one sleeve. The key goes on the other. Enter both on our site to reveal it.", descriptionAr: "بنطرّز الكود على كمّ والمفتاح على الكمّ التاني. اكتب الاتنين على موقعنا عشان تظهر الرسالة.",
    image: "/sleeves/sleeve-key-green.jpg",
    alt: "Green key stitched on the other hoodie sleeve", altAr: "المفتاح الأخضر مطرّز على الكمّ التاني",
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
                  <div className="relative aspect-[4/3]">
                    <Image src={slide.image} alt={translateText(slide.alt, slide.altAr)} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-center" />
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
                className="relative aspect-[4/5] overflow-hidden rounded-lg border-2 border-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderColor: thread.id === option.id ? option.accent : undefined, outlineColor: option.accent }}
              >
                <Image src={"/sleeves/sleeve-code-" + option.id + ".jpg"} alt="" fill sizes="(min-width: 640px) 225px, 45vw" className="origin-[68%_40%] scale-[1.2] object-cover" />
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
