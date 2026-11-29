"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/product";
import BootHero from "./BootHero";

/** Crossfades through a product's colour photos; each tile starts at a different time so they don't flip in sync. */
function ColorSlides({ product, offset, sizes }: { product: Product; offset: number; sizes: string }) {
  const imgs = [...new Set(product.colorImages ? Object.values(product.colorImages) : (product.images ?? []))].filter(Boolean);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (imgs.length < 2) return;
    let t: ReturnType<typeof setInterval>;
    const start = setTimeout(() => { setIdx(i => (i + 1) % imgs.length); t = setInterval(() => setIdx(i => (i + 1) % imgs.length), 3200); }, 1200 + offset * 700);
    return () => { clearTimeout(start); clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgs.length, offset]);
  if (imgs.length === 0) return null;
  return (
    <>
      {imgs.map((src, k) => (
        <Image key={src} src={src} alt={k === 0 ? product.title : ""} fill sizes={sizes} priority={offset === 0 && k === 0}
          className={`object-cover transition-all duration-[1200ms] ease-in-out ${k === idx ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />
      ))}
      {imgs.length > 1 && (
        <span className="pointer-events-none absolute right-2.5 top-2.5 z-10 flex gap-1">
          {imgs.map((src, k) => <i key={src} className={`h-1 rounded-full transition-all duration-500 ${k === idx ? "w-4 bg-[#00f23a]" : "w-1.5 bg-bone/40"}`} />)}
        </span>
      )}
    </>
  );
}

/** Mobile-only landing after the boot sequence: the real products as big photo cards. Desktop keeps the mosaic hero. */
export default function MobileLanding({ products = [] }: { products?: Product[] }) {
  const list = products.filter(Boolean).slice(0, 4);
  return (
    <>
      <BootHero>
      <section className="site-container bg-ink pb-8 pt-3 md:hidden">
      <div className="mt-2 grid grid-cols-2 gap-2">
        {list.map((p, i) => {
          const wide = list.length % 2 === 1 && i === list.length - 1;
          return (
            <div key={p.id} className={`relative overflow-hidden rounded-lg bg-[#0c110d] ${wide ? "col-span-2 aspect-[4/5]" : "aspect-[3/4]"}`}>
              <Link href={`/product/${p.id}`} className="group absolute inset-0 block">
                <ColorSlides product={p} offset={i} sizes={wide ? "100vw" : "50vw"} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-3 px-3 text-sm font-bold uppercase leading-tight text-bone">{p.title}</span>
              </Link>
            </div>
          );
        })}
        {list.length === 0 && <Link href="/products" className="col-span-2 grid aspect-[4/3] place-items-center rounded-lg border border-[#00f23a]/40 text-[#00f23a]">Shop all</Link>}
      </div>
      </section>
      </BootHero>
    </>
  );
}
