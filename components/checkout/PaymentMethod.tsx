"use client";
import { useCheckout } from "../../context/CheckoutContext";
import { useLanguage } from "@/context/LanguageContext";
import T from "@/components/T";
import CustomOrderNotice from "./CustomOrderNotice";
import { deliveryDays, hasCustomItems } from "@/lib/checkoutValidation";
import { formatPrice } from "@/lib/price";

export default function PaymentMethod() {
  const { order, setOrder, errors, quote } = useCheckout();
  const { t, lang } = useLanguage();
  const custom = hasCustomItems(order.items);
  const [min, max] = deliveryDays(order.items);
  const opts: { id: "cod" | "online"; label: string }[] = [
    { id: "cod", label: t("checkout_cod") },
    { id: "online", label: t("checkout_online") },
  ];

  return (
    <div>
      <h2 className="mb-5 text-xl font-bold text-bone">{t("checkout_payment")}</h2>
      <div role="radiogroup" className="space-y-4">
        {opts.map((o) => {
          const on = order.payment === o.id;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setOrder({ ...order, payment: o.id })} className="flex w-full items-center gap-3 text-left text-sm">
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? "border-[#00f23a]" : "border-[#00f23a]/70"}`}>
                {on && <span className="h-2.5 w-2.5 rounded-full bg-[#00f23a]" />}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
      <div className="mt-5 space-y-3 text-sm text-bone/70">
        {custom ? <CustomOrderNotice online={order.payment === "online"} /> : <p><T en={`Delivery takes ${min} to ${max} working days.`} ar={`التوصيل في خلال ${min} لـ ${max} أيام عمل.`} /></p>}
        {!custom && order.payment === "cod" && <p><T en="No deposit needed. You pay in cash on delivery." ar="من غير عربون. بتدفع كاش عند الاستلام." /></p>}
        {quote?.payment.depositType === "deposit" && <p><T en="Deposit to pay now:" ar="العربون المطلوب دلوقتي:" /> <span className="text-[#00f23a]">{formatPrice(quote.payment.depositAmount, lang)}</span></p>}
      </div>
      {(errors as any).payment && <p className="mt-2 text-xs text-red-400">{(errors as any).payment}</p>}
    </div>
  );
}
