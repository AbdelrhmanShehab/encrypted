"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Product } from "@/data/product";

/** Crossfades through a product's colour photos; each tile starts at a different time so they don't flip in sync. */
export default function ColorSlides({ product, offset, sizes }: { product: Product; offset: number; sizes: string }) {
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
