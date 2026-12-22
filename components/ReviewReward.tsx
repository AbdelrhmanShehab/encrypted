"use client";
import { Instagram } from "lucide-react";
import T from "@/components/T";
import { useStoreOffers } from "@/lib/useStoreOffers";

/** "Review us on Instagram" offer. The team replies with a one-order code created in the dashboard. */
export default function ReviewReward({ className = "" }: { className?: string }) {
  const offer = useStoreOffers()?.reviewReward;
  if (!offer?.enabled) return null;
  const url = offer.instagramUrl || process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  return (
    <section className={`flex flex-col gap-5 rounded-2xl border border-[#00f23a]/35 bg-[#00f23a]/5 p-6 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div>
        <h2 className="text-lg font-bold text-bone"><T en={`Review us, get ${offer.percent}% off your next order`} ar={`قولنا رأيك وخد خصم ${offer.percent}% على طلبك الجاي`} /></h2>
        <p className="mt-2 text-sm leading-relaxed text-bone/70"><T en="Got your order? Send us your honest review on Instagram, and we'll reply with your personal discount code." ar="وصلك طلبك؟ ابعتلنا رأيك بصراحة على إنستجرام، وهنرد عليك بكود الخصم بتاعك." /></p>
      </div>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="btn-green shrink-0 !px-6 !py-3 !text-sm"><Instagram size={17} aria-hidden /> <T en="Send your review" ar="ابعت رأيك" /></a>}
    </section>
  );
}
