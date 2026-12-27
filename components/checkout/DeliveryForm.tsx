"use client";
import { readCustomerProfile } from "@/lib/customerProfileClient";
import T from "@/components/T";
import { checkoutMessage } from "@/lib/checkoutCopy";
import { deliveryErrors } from "@/lib/checkoutValidation";

import { useCheckout } from "../../context/CheckoutContext";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function DeliveryForm() {
  const { order, setOrder, errors, setErrors, setShippingFee, quoteError } = useCheckout();
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [citiesData, setCitiesData] = useState<{ id: string; fee: number }[]>([]);
  const [fillRequest, setFillRequest] = useState({ attempt: 0, uid: "" });
  const [profileStatus, setProfileStatus] = useState<"loading" | "failed" | null>(null);
  const uid = user?.uid;

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await fetch("/api/cities");
        if (res.ok) {
          const cities = await res.json();
          setCitiesData(cities);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    setShippingFee(citiesData.find(city => city.id === order.delivery.city)?.fee ?? 0);
  }, [order.delivery.city, citiesData, setShippingFee]);

  const updateDelivery = (field: string, value: string) => {
    setOrder(prev => ({ ...prev, delivery: { ...prev.delivery, [field]: value } }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validateField = (field: string) => {
    const message = deliveryErrors(order.delivery)[field];
    setErrors(prev => ({ ...prev, [field]: message }));
  };

  useEffect(() => {
    if (!uid) return;
    const controller = new AbortController();
    const manual = fillRequest.uid === uid;
    setProfileStatus("loading");

    const loadProfile = async () => {
      try {
        const profile = await readCustomerProfile(uid, manual);
        if (controller.signal.aborted) return;

        setOrder(prev => {
          const delivery = { ...prev.delivery };
          const fields = ["address", "firstName", "lastName", "phone", "city", "apartment", "secondPhone"] as const;
          for (const field of fields) {
            const saved = profile[field];
            if (typeof saved === "string" && saved.trim() && (manual || !delivery[field]?.trim())) {
              delivery[field] = saved;
            }
          }
          const email = typeof profile.email === "string" && !prev.contact.email ? profile.email : prev.contact.email;
          return { ...prev, contact: { email }, delivery };
        });
        if (manual) setErrors({});
        setProfileStatus(null);
      } catch {
        if (!controller.signal.aborted) setProfileStatus("failed");
      }
    };

    void loadProfile();
    return () => controller.abort();
  }, [uid, fillRequest, setOrder, setErrors]);

  const err = (k: string) => errors[k] ?? (k === "city" && quoteError === "Choose an available delivery city." ? quoteError : undefined);
  const cls = (k: string) => `field ${err(k) ? "!border-red-500" : ""}`;
  const Err = ({ k }: { k: string }) => (err(k) ? <p id={`co-${k}-error`} className="mt-1 text-xs text-red-400">{checkoutMessage(err(k)!, lang)}</p> : null);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-bone"><T en="Delivery" ar="التوصيل" /></h2>
        <div className="flex items-center gap-3">
          {user && <Link href="/account" className="text-[11px] font-semibold uppercase tracking-widest text-bone/50 transition hover:text-[#00f23a]">{t("checkout_go_to_account")}</Link>}
          {uid && (
            <button type="button" disabled={profileStatus === "loading"} onClick={() => setFillRequest(previous => ({ attempt: previous.attempt + 1, uid }))} className="btn-outline !py-2 !text-[11px] disabled:opacity-50">{t("checkout_fill_profile")}</button>
          )}
        </div>
      </div>

      {uid && profileStatus === "failed" && (
        <p role="status" className="mb-4 text-xs text-bone/70"><T en="Could not load your saved details. Try Fill from Profile again or enter them below." ar="تعذّر تحميل بياناتك المحفوظة. جرّب تعبئة البيانات من حسابك مرة أخرى أو اكتبها هنا." /></p>
      )}

      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-3">
        <div>
          <label className="field-label"><T en="Country" ar="الدولة" /></label>
          <select disabled value="Egypt" className="field cursor-not-allowed"><option value="Egypt"><T en="Egypt" ar="مصر" /></option></select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="co-address" className="field-label">{t("checkout_address")}</label>
          <input id="co-address" onBlur={() => validateField("address")} aria-invalid={Boolean(err("address"))} aria-describedby={err("address") ? "co-address-error" : undefined} value={order.delivery.address} onChange={(e) => updateDelivery("address", e.target.value)} className={cls("address")} placeholder={t("checkout_address_placeholder")} />
          <Err k="address" />
        </div>

        <div>
          <label htmlFor="co-firstName" className="field-label">{t("checkout_first_name")}</label>
          <input id="co-firstName" onBlur={() => validateField("firstName")} aria-invalid={Boolean(err("firstName"))} aria-describedby={err("firstName") ? "co-firstName-error" : undefined} value={order.delivery.firstName} onChange={(e) => updateDelivery("firstName", e.target.value)} className={cls("firstName")} />
          <Err k="firstName" />
        </div>
        <div>
          <label htmlFor="co-lastName" className="field-label">{t("checkout_last_name")}</label>
          <input id="co-lastName" onBlur={() => validateField("lastName")} aria-invalid={Boolean(err("lastName"))} aria-describedby={err("lastName") ? "co-lastName-error" : undefined} value={order.delivery.lastName} onChange={(e) => updateDelivery("lastName", e.target.value)} className={cls("lastName")} />
          <Err k="lastName" />
        </div>
        <div>
          <label htmlFor="co-phone" className="field-label">{t("checkout_phone")}</label>
          <input id="co-phone" onBlur={() => validateField("phone")} aria-invalid={Boolean(err("phone"))} aria-describedby={err("phone") ? "co-phone-error" : undefined} value={order.delivery.phone} onChange={(e) => updateDelivery("phone", e.target.value)} placeholder="01xxxxxxxxx" className={cls("phone")} />
          <Err k="phone" />
        </div>

        <div>
          <label htmlFor="co-city" className="field-label">{t("checkout_city")}</label>
          <select id="co-city" onBlur={() => validateField("city")} aria-invalid={Boolean(err("city"))} aria-describedby={err("city") ? "co-city-error" : undefined} value={order.delivery.city} onChange={(e) => updateDelivery("city", e.target.value)} className={`${cls("city")} cursor-pointer`}>
            <option value="">{t("checkout_city_placeholder")}</option>
            {citiesData.map(city => <option key={city.id} value={city.id}>{city.id}</option>)}
          </select>
          <Err k="city" />
        </div>
        <div>
          <label htmlFor="co-apartment" className="field-label"><T en="Area" ar="المنطقة" /></label>
          <input id="co-apartment" onBlur={() => validateField("apartment")} aria-invalid={Boolean(err("apartment"))} aria-describedby={err("apartment") ? "co-apartment-error" : undefined} value={order.delivery.apartment} onChange={(e) => updateDelivery("apartment", e.target.value)} className={cls("apartment")} placeholder={t("checkout_apartment_placeholder")} />
          <Err k="apartment" />
        </div>
        <div>
          <label htmlFor="co-secondPhone" className="field-label">{t("checkout_second_phone")} <T en="(optional)" ar="(اختياري)" /></label>
          <input id="co-secondPhone" onBlur={() => validateField("secondPhone")} aria-invalid={Boolean(err("secondPhone"))} aria-describedby={err("secondPhone") ? "co-secondPhone-error" : undefined} value={order.delivery.secondPhone || ""} onChange={(e) => updateDelivery("secondPhone", e.target.value)} placeholder="01xxxxxxxxx" className={cls("secondPhone")} />
          <Err k="secondPhone" />
        </div>
      </div>
    </div>
  );
}
