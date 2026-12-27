import { catalogArabic } from "@/lib/catalogCopy";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/product";
import BootHero from "./BootHero";
import ColorSlides from "./ColorSlides";
import T from "@/components/T";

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
              <Link prefetch={false} href={`/product/${p.id}`} className="group absolute inset-0 block">
                <ColorSlides product={p} offset={i} sizes={wide ? "100vw" : "50vw"} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-3 px-3 text-sm font-bold uppercase leading-tight text-bone"><T en={p.title} ar={catalogArabic(p.title)} /></span>
              </Link>
            </div>
          );
        })}
        {list.length === 0 && <Link href="/products" className="col-span-2 grid aspect-[4/3] place-items-center rounded-lg border border-[#00f23a]/40 text-[#00f23a]"><T en="Shop all" ar="تسوّق كل الملابس" /></Link>}
      </div>
      </section>
      </BootHero>
    </>
  );
}
