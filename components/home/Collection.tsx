import type { Product } from "@/data/product";
import CollectionCard from "./CollectionCard";
import T from "@/components/T";

/** Product-first storefront section: every piece is a big card with its colours — no category browsing. */
export default function Collection({ products }: { products: Product[] }) {
  const list = (Array.isArray(products) ? products : []).filter(p => p && typeof p === "object" && p.id);
  if (list.length === 0) return null;

  return (
    <section id="collection" className="site-container py-12 md:py-16">
      <div className="mb-7 md:mb-10">
        <p className="font-[family-name:var(--font-terminal)] text-lg tracking-[.18em] text-[#00f23a]/80" dir="ltr"><T en="› THE_COLLECTION" ar="مجموعة الملابس" /></p>
        <h2 className="section-title mt-1"><T en="Wear it. Decoded." ar="تصاميم تكمّل إطلالتك" /></h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {list.map((p, i) => <CollectionCard key={p.id} product={p} priority={i === 0} />)}
      </div>
    </section>
  );
}
