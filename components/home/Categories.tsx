"use client";

import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowUpRight } from "lucide-react";

type Category = { id: string; name: string; slug: string; image?: string };

export default function Categories({ categories }: { categories: Category[] }) {
  const { t } = useLanguage();
  if (categories.length === 0) return null;

  return (
    <section id="styles" tabIndex={-1} className="site-container scroll-mt-28 py-12 md:py-20" aria-labelledby="shop-categories-title">
      <h2 id="shop-categories-title" className="section-title mb-6"><T en="Shop by category" ar="تسوّق حسب الفئة" /></h2>
      <ul className="grid auto-cols-[minmax(10rem,64%)] grid-flow-col snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-3 pt-1 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 sm:gap-5 sm:overflow-visible">
        {categories.map(cat => {
          const key = `category_${cat.slug.toLowerCase().replace(/-/g, "_")}` as any;
          const translated = t(key);
          const title = typeof translated === "string" && translated !== key ? translated : cat.name;
          return (
            <li key={cat.id} className="min-w-0 snap-start">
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
    </section>
  );
}
