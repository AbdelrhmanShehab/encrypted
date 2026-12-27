import { catalogArabic } from "@/lib/catalogCopy";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/data/product";
import TypeWriter from "./TypeWriter";
import ColorSlides from "./ColorSlides";
import T from "@/components/T";

/** Desktop hero: terminal/brand panel on the left, the three products (cycling through their colours) on the right. */
export default function Hero({ products = [] }: { products?: Product[] }) {
  const list = products.filter(Boolean).slice(0, 3);
  return (
    <section className="hidden bg-ink py-6 md:block lg:py-8">
      <div className="site-container grid items-stretch gap-3 lg:gap-4" style={{ gridTemplateColumns: `minmax(0,1.25fr) repeat(${Math.max(list.length, 1)}, minmax(0,1fr))` }}>
        <div className="relative overflow-hidden rounded-2xl border border-[#00f23a]/25 bg-[#050805]">
          <Image src="/encrypted-mask-hero.png" alt="" fill priority sizes="30vw" className="object-cover object-[20%_20%] opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
          <div dir="ltr" className="relative flex h-full flex-col justify-between p-6 lg:p-8">
            <p className="font-[family-name:var(--font-terminal)] text-lg tracking-[.18em] text-[#00f23a]/80"><T en="› SYSTEM_STATUS: ONLINE" ar="المتجر جاهز" /></p>
            <div>
              <p className="font-[family-name:var(--font-terminal)] text-[clamp(26px,2.6vw,42px)] leading-[1.35] tracking-[.05em] text-[#00f23a] [text-shadow:0_0_10px_#00f23a99,0_0_26px_#00f23a44]">
                <T en={<TypeWriter lines={["Encrypted Style", "Decrypted for You"]} />} ar={<span dir="rtl">تصميم مصري بطابعك الخاص</span>} />
              </p>
              <Link href="/products" className="btn-green mt-6 inline-flex !px-5 !py-3 !text-sm"><T en="Shop the collection" ar="تسوّق المجموعة" /> <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </div>
        {list.map((p, i) => (
          <Link key={p.id} prefetch={false} href={`/product/${p.id}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-bone/10 bg-[#0c110d]">
            <ColorSlides product={p} offset={i} sizes="(max-width: 1280px) 22vw, 300px" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-sm font-bold uppercase leading-tight text-bone lg:text-base">
              <T en={p.title} ar={catalogArabic(p.title)} />
              <ArrowUpRight size={18} className="shrink-0 text-[#00f23a] opacity-0 transition group-hover:opacity-100" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
