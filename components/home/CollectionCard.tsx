"use client";
import { catalogArabic } from "@/lib/catalogCopy";
import T from "@/components/T";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/data/product";
import { useCart } from "@/context/CartContext";
import { swatch } from "@/lib/colors";
import { backImage, colorImage } from "@/lib/productImages";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/price";

const SIZES_ATTR = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

/** One storefront product: pick or swipe a colour, then add it to the cart in a chosen size. */
export default function CollectionCard({ product, priority }: { product: Product; priority: boolean }) {
  const { addItem } = useCart();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const colors = [...new Set(variants.map(v => v.color).filter(Boolean))];
  const sold = product.status !== "active" || variants.every(v => !v.stock);
  const price = typeof product.price === "number" ? product.price : 0;
  const old = typeof product.originalPrice === "number" && product.originalPrice > price ? product.originalPrice : null;

  const off = old ? Math.round((1 - price / old) * 100) : 0;

  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [picking, setPicking] = useState(false);
  const [added, setAdded] = useState("");
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const color = colors[index] ?? "";
  const href = `/product/${product.id}${index > 0 ? `?color=${encodeURIComponent(color)}` : ""}`;
  const slides = colors.length > 0 ? colors : [""];
  const sizes = [...new Set(variants.map(v => v.size))];

  const select = (i: number) => {
    setIndex(Math.max(0, Math.min(i, slides.length - 1)));
    setAdded("");
  };

  /* SWIPE (finger or mouse drag) */
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    if (!swiped.current && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy))) return;
    swiped.current = true;
    const atEdge = (index === 0 && dx > 0) || (index === slides.length - 1 && dx < 0);
    setDrag(atEdge ? dx / 3 : dx);
  };
  const onEnd = () => {
    if (!start.current) return;
    start.current = null;
    if (Math.abs(drag) > 40) select(index + (drag < 0 ? 1 : -1));
    setDrag(0);
  };

  const add = (size: string) => {
    const variant = variants.find(v => v.color === color && v.size === size);
    if (!variant || variant.stock <= 0) return;
    const image = colorImage(product, color);
    addItem(
      {
        productId: product.id,
        variantId: variant.id || `${color}-${size}`,
        title: product.title,
        price: variant.price ?? price,
        image,
        color,
        size,
        qty: 1,
        stock: variant.stock,
      },
      { open: false },
    );
    setPicking(false);
    setAdded(size);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(""), 2000);
  };

  return (
    <div className="group">
      <div
        className="relative aspect-[4/5] touch-pan-y select-none overflow-hidden rounded-2xl border border-bone/10 bg-[#0c110d]"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerLeave={onEnd}
        onPointerCancel={() => { start.current = null; setDrag(0); }}
        onClickCapture={e => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false; } }}
        onDragStart={e => e.preventDefault()}
      >
        <Link href={href} dir="ltr" className="absolute inset-0 block" draggable={false}>
          <div
            className={`flex h-full ${drag ? "" : "transition-transform duration-500 ease-out"} ${sold ? "opacity-50 grayscale" : ""}`}
            style={{ transform: `translateX(calc(${-index * 100}% + ${drag}px))` }}
          >
            {slides.map((c, k) => {
              const back = backImage(product, c);
              return (
                <div key={c} className="relative h-full w-full shrink-0">
                  <Image data-color={c} src={colorImage(product, c)} alt={`${product.title} ${c}`} fill draggable={false} priority={priority && k === 0} sizes={SIZES_ATTR} className={`object-cover transition duration-700 ${back ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
                  {back && <Image src={back} alt="" fill draggable={false} sizes={SIZES_ATTR} className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />}
                </div>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        </Link>
        {sold && <span className="absolute start-3 top-3 rounded-full border border-bone/30 bg-ink/80 px-3 py-1 text-xs text-bone">{ar ? "خلصت" : "Sold out"}</span>}
        {off > 0 && !sold && <span dir="ltr" className="pointer-events-none absolute end-3 top-3 rounded-md bg-[#00f23a] px-2.5 py-1 text-sm font-bold text-ink">-{off}%</span>}
        {colors.length > 1 && !sold && <span className="pointer-events-none absolute start-3 top-3 rounded-full border border-[#00f23a]/50 bg-ink/80 px-3 py-1 font-[family-name:var(--font-terminal)] text-base tracking-wider text-[#00f23a]">{ar ? `${colors.length} ألوان` : `${colors.length} COLORS`}</span>}
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold uppercase tracking-tight text-bone md:text-lg">
            <Link href={href} className="hover:text-[#00f23a]"><T en={product.title} ar={catalogArabic(product.title)} /></Link>
          </h3>
          {colors.length > 0 && (
            <div className="mt-2 flex items-center gap-2" role="group" aria-label={ar ? "الألوان المتاحة" : "Available colors"}>
              {colors.map((c, i) => (
                <button key={c} type="button" title={c} aria-label={c} aria-pressed={i === index} onClick={() => select(i)} suppressHydrationWarning
                  className={`h-6 w-6 rounded-full border transition ${i === index ? "border-[#00f23a] ring-2 ring-[#00f23a]/60" : "border-bone/40 hover:border-bone"}`}
                  style={{ background: swatch(c) }} />
              ))}
            </div>
          )}
        </div>
        <p className="shrink-0 text-end font-mono text-sm font-semibold text-[#00f23a] md:text-base">
          {formatPrice(price, lang)}
          {old && <span className="block text-[11px] font-normal text-bone/40 line-through">{formatPrice(old, lang)}</span>}
        </p>
      </div>

      {!sold && (
        <div className="mt-3 h-11">
          {picking ? (
            <div className="flex h-full gap-2" role="group" aria-label={ar ? "اختار المقاس" : "Choose a size"}>
              {sizes.map(size => {
                const ok = (variants.find(v => v.color === color && v.size === size)?.stock ?? 0) > 0;
                return (
                  <button key={size} type="button" disabled={!ok} onClick={() => add(size)}
                    className={`flex-1 rounded border border-[#00f23a]/50 text-sm font-semibold text-bone transition hover:bg-[#00f23a] hover:text-ink ${!ok ? "cursor-not-allowed line-through opacity-30" : ""}`}>
                    {size}
                  </button>
                );
              })}
              <button type="button" onClick={() => setPicking(false)} aria-label={ar ? "إلغاء" : "Cancel"} className="w-11 rounded border border-bone/20 text-bone/60 hover:text-bone">✕</button>
            </div>
          ) : (
            <button type="button" onClick={() => setPicking(true)} aria-live="polite" suppressHydrationWarning className="btn-green h-full w-full">
              {added ? <><Check size={16} className="cart-added-check" aria-hidden /> {ar ? "تمت الإضافة للسلة" : "Added to cart"}</> : <><ShoppingBag size={16} /> {ar ? "ضيف للشنطة" : "Add to cart"}</>}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
