"use client";
import type { ReactNode } from "react";
import T from "@/components/T";
import { CUSTOM_DEPOSIT_PERCENT as percent, DELIVERY_DAYS } from "@/lib/checkoutValidation";

const [min, max] = DELIVERY_DAYS.custom;

/** What the customer must know before ordering a customized hoodie. `online`: the whole order is paid now. `children` holds the agreement checkbox. */
export default function CustomOrderNotice({ online = false, children }: { online?: boolean; children?: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border border-[#00f23a]/35 bg-[#00f23a]/5 p-4 text-sm leading-relaxed text-bone/80">
      <h2 className="font-semibold text-[#00f23a]"><T en="One of a kind, made specially for you" ar="قطعة واحدة بس، معمولة مخصوص ليك" /></h2>
      <ul className="list-disc space-y-1 ps-5">
        <li>{online ? <T en="We embroider it with your own message. With InstaPay you pay the whole order now, so there is no separate deposit." ar="بنطرّزه برسالتك إنت. مع إنستا باي بتدفع الطلب كله دلوقتي، فمفيش عربون منفصل." />
          : <T en={`We embroider your own message on it. A ${percent}% deposit by InstaPay gets us started, and you pay the rest on delivery.`} ar={`بنطرّز عليه رسالتك إنت. بنبدأ فيه بعربون ${percent}% عبر إنستا باي، والباقي عند الاستلام.`} />}</li>
        {!online && <li><T en="Since nobody else can wear your message, the deposit is non-refundable once your order is confirmed. If there is a defect, we've got you covered." ar="ولأن رسالتك مش هتنفع لحد غيرك، العربون غير قابل للاسترداد بعد تأكيد الطلب. ولو فيه أي عيب في القطعة، حقك محفوظ." /></li>}
        <li><T en={`It reaches you within ${min} to ${max} working days.`} ar={`بيوصلك في خلال ${min} لـ ${max} أيام عمل.`} /></li>
      </ul>
      {children}
    </section>
  );
}
