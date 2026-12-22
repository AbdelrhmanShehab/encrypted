"use client";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/price";
import { hasFreeShipping } from "@/lib/storeOffers";
import { useStoreOffers } from "@/lib/useStoreOffers";

/** How much more to add for free shipping. Hidden while the offer is off in the dashboard. */
export default function FreeShippingProgress({ subtotal }: { subtotal: number }) {
  const { lang } = useLanguage();
  const offer = useStoreOffers()?.freeShipping;
  if (!offer?.enabled) return null;
  const ar = lang === "ar";
  const left = formatPrice(offer.min - subtotal, lang);
  return (
    <div className="mb-3 space-y-2">
      <p className="leading-5 text-bone">{hasFreeShipping(offer, subtotal)
        ? (ar ? "مبروك، الشحن علينا!" : "You've got free shipping!")
        : (ar ? `ضيف بـ ${left} كمان والشحن علينا.` : `Add ${left} more for free shipping.`)}</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-bone/15" aria-hidden>
        <div className="h-full rounded-full bg-[#00f23a] transition-[width] duration-500" style={{ width: `${Math.min(100, subtotal / offer.min * 100)}%` }} />
      </div>
    </div>
  );
}
