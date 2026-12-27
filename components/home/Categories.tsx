"use client";

import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowUpRight } from "lucide-react";

type Category = { id: string; name: string; slug: string; image?: string };

export default function Categories({ categories }: { categories: Category[] }) {
  const { t } = useLanguage();
  const list = categories;
  if (list.length === 0) return null;

  return (
    <section id="styles" tabIndex={-1} className="site-container scroll-mt-28 py-12 md:py-20" aria-labelledby="shop-categories-title">
      <h2 id="shop-categories-title" className="section-title mb-6"><T en="Shop by category" ar="تسوّق حسب الفئة" /></h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {list.map(cat => {
          const key = `category_${cat.slug.toLowerCase().replace(/-/g, "_")}` as any;
          const translated = t(key);
          const title = typeof translated === "string" && translated !== key ? translated : cat.name;
          return (
            <Link key={cat.id} prefetch={false} href={{ pathname: "/products", query: { category: cat.slug } }} className="group relative isolate flex aspect-[4/5] items-end overflow-hidden rounded-xl border border-bone/15 bg-[#101711] transition-colors hover:border-neon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon md:aspect-[5/4]">
              {cat.image ? <Image src={cat.image} alt="" fill unoptimized className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" /> : <span className="cyber-grid absolute inset-0" aria-hidden />}
              <span className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" aria-hidden />
              <span className="relative flex w-full items-end justify-between gap-2 p-3 font-semibold capitalize text-bone sm:p-5 sm:text-lg">
                <span>{title}</span>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/30 bg-black/45 text-neon transition-colors group-hover:border-neon sm:h-9 sm:w-9">
                  <ArrowUpRight size={16} aria-hidden />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
