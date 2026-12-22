"use client";
import { catalogArabic } from "@/lib/catalogCopy";
import T from "@/components/T";

import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "../data/product";
import QuickAddModal from "./product/QuickAddModal";
import { useFavorites } from "@/context/FavoritesContext";
import { useAuth } from "@/context/AuthContext";
import { trackEvent } from "@/lib/trackEvent";
import { swatch } from "@/lib/colors";
import { colorImage } from "@/lib/productImages";
import { useLanguage } from "@/context/LanguageContext";

type Props = { product: Product; onRemove?: () => void };

function Card({ product }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { toggleFavorite, isFavorite } = useFavorites();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const fav = isFavorite(product.id);

  const variants = useMemo(() => (Array.isArray(product.variants) ? product.variants : []), [product.variants]);
  const hasStock = product.status === "active" && variants.reduce((s, v) => s + (v?.stock || 0), 0) > 0;
  const colors = useMemo(() => [...new Set(variants.map(v => v.color).filter(Boolean))].slice(0, 6), [variants]);
  const [selectedColor, setSelectedColor] = useState("");
  const color = colors.includes(selectedColor) ? selectedColor : "";
  const img = colorImage(product, color);

  const title = typeof product.title === "string" ? product.title : "Untitled Product";
  const price = typeof product.price === "number" ? product.price : 0;
  const old = typeof product.originalPrice === "number" && product.originalPrice > price ? product.originalPrice : null;

  const onFav = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { router.push(`/login-required?redirect=${encodeURIComponent(window.location.pathname)}`); return; }
    toggleFavorite(product.id);
  };

  return (
    <>
      <div className="group/card relative">
        <Link href={{ pathname: `/product/${product.id}`, query: color ? { color } : {} }} onClick={() => trackEvent(product.id, "click", user ? { email: user.email || undefined, name: user.displayName || undefined } : undefined)} className="block">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white">
            <Image src={img} alt={title} fill sizes="(max-width:768px) 50vw, 320px" className="object-cover transition duration-500 group-hover/card:scale-105" />
            {!hasStock && <div className="absolute inset-0 grid place-items-center bg-ink/70 text-xs text-bone md:text-sm"><T en="Sold out" ar="نفدت الكمية" /></div>}
          </div>
          <p className="mt-3 truncate text-[11px] text-bone md:text-xs"><T en={title} ar={catalogArabic(title)} /></p>
          <p className="mt-1.5 font-mono text-xs font-semibold tracking-wide text-[#00f23a] md:text-sm">
            EGP {price.toLocaleString("en-US")}
            {old && <span className="ml-2 text-[10px] font-normal text-bone/40 line-through">EGP {old.toLocaleString("en-US")}</span>}
          </p>
        </Link>
        {colors.length > 0 && (
          <div className="mt-1 flex flex-wrap" role="group" aria-label={lang === "ar" ? "الألوان" : "Colors"}>
            {colors.map(c => (
              <button key={c} type="button" onClick={() => setSelectedColor(c)} aria-pressed={color === c} aria-label={lang === "ar" ? catalogArabic(c) : c} className="grid h-7 w-7 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-neon">
                <span className={`h-4 w-4 rounded-full border ${color === c ? "border-neon ring-1 ring-neon" : "border-bone/40"}`} style={{ background: swatch(c) }} />
              </button>
            ))}
          </div>
        )}
        <button onClick={onFav} aria-label={fav ? "Remove from favorites" : "Add to favorites"} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#9a9a9a]/70 backdrop-blur transition hover:bg-[#9a9a9a]">
          <Heart size={16} className={fav ? "fill-[#00f23a] text-[#00f23a]" : "text-bone"} />
        </button>
        {hasStock && (
          <button type="button" onClick={() => setOpen(true)} aria-label={lang === "ar" ? `إضافة ${catalogArabic(title)} للسلة` : `Add ${title} to cart`} className="absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-neon text-ink shadow-lg transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
            <ShoppingBag size={16} aria-hidden />
          </button>
        )}
      </div>
      {open && <QuickAddModal product={product} initialColor={color} onClose={() => setOpen(false)} />}
    </>
  );
}

const ProductCard = React.memo(function ProductCard(props: Props) {
  if (!props.product || typeof props.product !== "object" || !props.product.id) return null;
  return <Card {...props} />;
});

export default ProductCard;
