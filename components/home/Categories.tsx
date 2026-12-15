"use client";

import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";

type Category = { id: string; name: string; slug: string; image?: string };

export default function Categories({ categories }: { categories: Category[] }) {
  const { t } = useLanguage();
  const list = categories;
  if (list.length === 0) return null;

  return (
    <section id="styles" tabIndex={-1} className="site-container scroll-mt-28 py-12 md:py-20" aria-labelledby="shop-categories-title">
      <h2 id="shop-categories-title" className="section-title mb-6"><T en="Shop by category" ar="تسوّق حسب الفئة" /></h2>
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 pb-5 md:grid-cols-3 md:gap-x-10">
        {list.map(cat => {
          const key = `category_${cat.slug.toLowerCase().replace(/-/g, "_")}` as any;
          const translated = t(key);
          const title = typeof translated === "string" && translated !== key ? translated : cat.name;
          return (
            <Link key={cat.id} href={{ pathname: "/products", query: { category: cat.slug } }} className="group relative block">
              <span className="absolute -right-3 -top-3 h-full w-[88%] bg-[#0b6b1d] transition group-hover:bg-[#00f23a]/80" aria-hidden />
              <span className="relative block aspect-[4/5] overflow-hidden bg-[#0c110d]">
                {cat.image ? <Image src={cat.image} alt="" fill sizes="(max-width: 767px) 50vw, 30vw" className="object-cover transition duration-700 group-hover:scale-105" /> : <span className="cyber-grid absolute inset-0" />}
              </span>
              <span className="absolute -bottom-4 left-1/2 w-[62%] -translate-x-1/2 bg-[#00f23a] py-2 text-center text-sm font-medium capitalize text-ink shadow-[0_0_24px_rgba(0,242,58,.5)] transition group-hover:bg-bone">{title}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
