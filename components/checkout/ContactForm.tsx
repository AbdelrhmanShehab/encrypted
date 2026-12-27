"use client";
import T from "@/components/T";
import { validEmail } from "@/lib/checkoutValidation";
import { checkoutMessage } from "@/lib/checkoutCopy";

import { useCheckout } from "../../context/CheckoutContext";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactForm() {
  const { order, setOrder, errors, setErrors } = useCheckout();
  const { t, lang } = useLanguage();

  const handleEmailChange = (value: string) => {
    setOrder(prev => ({ ...prev, contact: { email: value.trim() } }));
    setErrors(prev => ({ ...prev, email: undefined }));
  };

  const validateEmail = (email: string) => {
    setErrors(prev => ({ ...prev, email: validEmail(email) ? undefined : "Enter a valid email address." }));
  };

  return (
    <div>
      <h2 className="mb-5 text-2xl font-bold text-bone">{t("checkout_contact")}</h2>
      <label htmlFor="co-email" className="field-label"><T en="Email Address" ar="البريد الإلكتروني" /> *</label>
      <input id="co-email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "co-email-error" : undefined} value={order.contact.email} onChange={(e) => handleEmailChange(e.target.value)} onBlur={() => validateEmail(order.contact.email)} placeholder={t("checkout_contact_placeholder")} className={`field max-w-xs ${errors.email ? "!border-red-500" : ""}`} />
      {errors.email && <p id="co-email-error" className="mt-1 text-xs text-red-400">{checkoutMessage(errors.email, lang)}</p>}
    </div>
  );
}
