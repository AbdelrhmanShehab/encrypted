import Image from "next/image";
import TypeWriter from "./TypeWriter";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/data/product";

function PhotoTile({ product, imageIndex = 0, label, className = "" }: { product?: Product; imageIndex?: number; label: ReactNode; className?: string }) {
  const src = product?.images?.[imageIndex] ?? product?.images?.[0];
  return <Link href={product ? `/product/${product.id}` : "/products"} className={`hero-tile group ${className}`}>
    {src && <Image src={src} alt={product?.title ?? ""} fill sizes="(max-width: 768px) 50vw, 24vw" className="object-cover transition duration-700 group-hover:scale-105"/>}
    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/10 transition group-hover:from-ink/55"/>
    <span className="hero-photo-title">{label}</span>
  </Link>;
}

/** Desktop mosaic: four tiles built from the real products (cycled, using different photos when there are few). */
export default function Hero({ products = [] }: { products?: Product[] }) {
  const list = products.filter(Boolean);
  const tile = (i: number) => {
    const n = list.length;
    if (!n) return { product: undefined as Product | undefined, imageIndex: 0 };
    const product = list[i % n];
    const imageIndex = Math.floor(i / n) % Math.max(product.images?.length ?? 1, 1);
    return { product, imageIndex };
  };
  const [a, b, c, d] = [tile(0), tile(1), tile(2), tile(3)];
  const name = (p?: Product, fallback = "Shop") => p?.title ?? fallback;
  return <section className="hidden bg-ink py-5 md:block md:py-8">
    <div className="site-container hero-mosaic">
      <PhotoTile {...a} label={name(a.product)} className="hero-popular"/>
      <PhotoTile {...b} label={name(b.product)} className="hero-fresh"/>
      <div className="hero-tile hero-code">
        <Image src="/encrypted-mask-hero.png" alt="Anonymous mask, a symbol of digital resistance" fill sizes="(max-width: 768px) 40vw, 25vw" className="hero-mask"/>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-ink/30 to-ink"/>
        <p className="hero-code-copy"><TypeWriter lines={["Encrypted Style", "Decrypted for You"]} /></p>
      </div>
      <PhotoTile {...c} label={name(c.product)} className="hero-men"/>
      <PhotoTile {...d} label={name(d.product)} className="hero-collection"/>
    </div>
  </section>;
}
