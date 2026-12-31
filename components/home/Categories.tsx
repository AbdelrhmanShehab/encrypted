"use client";

import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string; image?: string };

export default function Categories({ categories }: { categories: Category[] }) {
  const { t, lang } = useLanguage();
  const [viewportRef, carousel] = useEmblaCarousel({ direction: lang === "ar" ? "rtl" : "ltr", align: "start", containScroll: "trimSnaps" });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => setSelected(carousel.selectedScrollSnap());
    carousel.on("select", sync).on("reInit", sync);
    sync();
    return () => { carousel.off("select", sync).off("reInit", sync); };
  }, [carousel]);

  if (categories.length === 0) return null;

  return (
    <section id="styles" tabIndex={-1} className="site-container scroll-mt-28 py-12 md:py-20" aria-labelledby="shop-categories-title">
      <h2 id="shop-categories-title" className="section-title mb-6"><T en="Shop by category" ar="تسوّق حسب الفئة" /></h2>
      <div dir={lang === "ar" ? "rtl" : "ltr"}>
        <div ref={viewportRef} className="overflow-hidden">
          <ul className="flex touch-pan-y gap-3 px-1 pb-1 pt-1 sm:grid sm:grid-cols-3 sm:gap-5">
            {categories.map(cat => {
              const key = `category_${cat.slug.toLowerCase().replace(/-/g, "_")}` as any;
              const translated = t(key);
              const title = typeof translated === "string" && translated !== key ? translated : cat.name;
              return (
                <li key={cat.id} className="min-w-0 flex-[0_0_72%] sm:flex-auto">
                  <Link prefetch={false} href={{ pathname: "/products", query: { category: cat.slug } }} className="group flex h-full flex-col overflow-hidden rounded-xl border border-bone/15 bg-[#0b100d] transition-colors hover:border-neon/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
                    <span className="relative block aspect-[5/4] overflow-hidden bg-[#101711]">
                      {cat.image ? <Image src={cat.image} alt="" fill unoptimized className="object-cover object-[50%_35%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" /> : <span className="cyber-grid absolute inset-0" aria-hidden />}
                    </span>
                    <span className="flex min-h-16 flex-1 items-center justify-between gap-3 border-t border-bone/10 px-3.5 py-3 sm:px-4">
                      <span className="min-w-0 break-words text-base font-bold leading-tight text-bone sm:text-lg">{title}</span>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-neon/45 text-neon transition-colors group-hover:bg-neon group-hover:text-ink">
                        <ArrowUpRight size={16} className="rtl:-scale-x-100" aria-hidden />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        {categories.length > 1 && <div className="mt-3 flex items-center justify-between sm:hidden">
          <button type="button" onClick={() => carousel?.scrollPrev()} aria-label={lang === "ar" ? "الفئة السابقة" : "Previous category"} aria-disabled={selected === 0} className="grid size-10 place-items-center rounded-full border border-bone/20 text-bone aria-disabled:opacity-40">
            {lang === "ar" ? <ChevronRight size={18} aria-hidden /> : <ChevronLeft size={18} aria-hidden />}
          </button>
          <p aria-live="polite" className="text-xs text-bone/60">{lang === "ar" ? `${selected + 1} من ${categories.length}` : `${selected + 1} of ${categories.length}`}</p>
          <button type="button" onClick={() => carousel?.scrollNext()} aria-label={lang === "ar" ? "الفئة التالية" : "Next category"} aria-disabled={selected >= categories.length - 1} className="grid size-10 place-items-center rounded-full border border-bone/20 text-bone aria-disabled:opacity-40">
            {lang === "ar" ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
          </button>
        </div>}
      </div>
    </section>
  );
}
