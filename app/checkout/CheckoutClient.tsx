"use client";
import { checkoutMessage } from "@/lib/checkoutCopy";
import { checkoutErrors } from "@/lib/checkoutValidation";
import T from "@/components/T";

import PromoCode from "@/components/checkout/PromoCode";
import ContactForm from "../../components/checkout/ContactForm";
import DeliveryForm from "../../components/checkout/DeliveryForm";
import PaymentMethod from "../../components/checkout/PaymentMethod";
import OrderSummary from "../../components/checkout/OrderSummary";
import { useCheckout } from "../../context/CheckoutContext";
import { useCart } from "../../context/CartContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function CheckoutClient() {
  const { items } = useCart();
  const { order, setOrder, errors, setErrors, quote, quoteError, quoteLoading, refreshQuote } = useCheckout();
  const { t, lang } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    setOrder((prev) => ({
      ...prev,
      items,
    }));
  }, [items, setOrder]);
  const isFormValid = !!quote && !quoteError && !quoteLoading;

  const proceedToPayment = () => {
    const errors = checkoutErrors(order);
    if (Object.keys(errors).length) {
      setErrors(errors);
      const field = Object.keys(errors).map(key => document.getElementById(`co-${key}`)).find(Boolean);
      field?.focus();
      return;
    }
    if (isFormValid) router.push("/checkout/payment-upload");
  };

  return (
    <div className="page-shell text-bone">
      <Header />
      <section className="site-container grid flex-1 gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-20 lg:py-14">
        <div className="space-y-12">
          <p className="text-sm text-bone/75"><T en="You can order as a guest. Enter your contact and delivery details below." ar="تقدر تطلب كضيف. اكتب بيانات التواصل والتوصيل علشان نوصّل لك الطلب." /></p>
          <ContactForm />
          <DeliveryForm />
        </div>

        <div className="space-y-10">
          <OrderSummary>
            <PromoCode />
          </OrderSummary>
          <PaymentMethod />
          <p className="flex items-center gap-2 border-s-2 border-[#00f23a] ps-3 font-[family-name:var(--font-terminal)] text-lg tracking-[.08em] text-[#00f23a]"><T en="Secure checkout" ar="إتمام الطلب بشكل آمن" /></p>
          <div>
            {(quoteError || errors.items) && <p role="alert" className="mb-3 text-sm text-red-400">{checkoutMessage(quoteError || errors.items || "", lang)}</p>}
            {quoteError && <button type="button" onClick={refreshQuote} disabled={quoteLoading} className="btn-outline mb-3 px-4 py-2"><T en="Retry checkout" ar="حاول مجددًا" /></button>}
            {quoteLoading && <p role="status" className="mb-3 text-sm text-bone/60"><T en="Validating checkout..." ar="جاري مراجعة الطلب…" /></p>}
            <button onClick={proceedToPayment} disabled={quoteLoading} className="btn-green w-full !py-4 !text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:max-w-[320px]">
              {t("checkout_save_proceed")}
            </button>
            {!isFormValid && <p className="mt-3 text-xs text-bone/45">{t("checkout_complete_fields")}</p>}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
