"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/product";
import { swatch } from "@/lib/colors";

/** Product-first storefront section: every piece is a big card with its colours — no category browsing. */
export default function Collection({ products }: { products: Product[] }) {
  const list = (Array.isArray(products) ? products : []).filter(p => p && typeof p === "object" && p.id);
  if (list.length === 0) return null;

  return (
    <section id="collection" className="site-container py-12 md:py-16">
      <div className="mb-7 md:mb-10">
        <p className="font-[family-name:var(--font-terminal)] text-lg tracking-[.18em] text-[#00f23a]/80">&gt; THE_COLLECTION</p>
        <h2 className="section-title mt-1">Wear it. Decoded.</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {list.map((p, i) => {
          const variants = Array.isArray(p.variants) ? p.variants : [];
          const colors = [...new Set(variants.map(v => v.color).filter(Boolean))];
          const stock = variants.reduce((s, v) => s + (v?.stock || 0), 0);
          const sold = p.status !== "active" || stock === 0;
          const price = typeof p.price === "number" ? p.price : 0;
          const old = typeof p.originalPrice === "number" && p.originalPrice > price ? p.originalPrice : null;
          const first = p.images?.[0] ?? "/placeholder-product.jpg";
          const second = p.images?.[1];
          return (
            <div key={p.id} className="group">
            <Link href={`/product/${p.id}`} className="block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-bone/10 bg-[#0c110d]">
                <Image src={first} alt={p.title} fill priority={i === 0} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className={`object-cover transition duration-700 ${second ? "group-hover:opacity-0" : "group-hover:scale-105"} ${sold ? "opacity-50 grayscale" : ""}`} />
                {second && <Image src={second} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                {sold && <span className="absolute left-3 top-3 rounded-full border border-bone/30 bg-ink/80 px-3 py-1 text-xs text-bone">Sold out</span>}
                {colors.length > 1 && !sold && <span className="absolute left-3 top-3 rounded-full border border-[#00f23a]/50 bg-ink/80 px-3 py-1 font-[family-name:var(--font-terminal)] text-base tracking-wider text-[#00f23a]">{colors.length} COLORS</span>}
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold uppercase tracking-tight text-bone md:text-lg">{p.title}</h3>
                  {colors.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5" aria-label="Available colors">
                      {colors.map(c => <span key={c} title={c} className="h-4 w-4 rounded-full border border-bone/40" style={{ background: swatch(c) }} />)}
                    </div>
                  )}
                </div>
                <p className="shrink-0 text-right font-mono text-sm font-semibold text-[#00f23a] md:text-base">
                  EGP {price.toLocaleString("en-US")}
                  {old && <span className="block text-[11px] font-normal text-bone/40 line-through">EGP {old.toLocaleString("en-US")}</span>}
                </p>
              </div>
            </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
