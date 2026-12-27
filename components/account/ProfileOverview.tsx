"use client";
import { authenticatedFetch } from "@/lib/authenticatedFetch";
import { deliveryErrors } from "@/lib/checkoutValidation";
import T from "@/components/T";
import { checkoutMessage } from "@/lib/checkoutCopy";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { invalidateCustomerProfile, readCustomerProfile } from "@/lib/customerProfileClient";
import { Loader2, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function ProfileOverview() {
  const { lang: translationLanguage } = useLanguage();
  const translateText = (en: string, ar: string) => translationLanguage === "ar" ? ar : en;
    const { t } = useLanguage();
    const { user, loading: authLoading } = useAuth();
    const uid = user?.uid;
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        secondPhone: "",
        address: "",
        apartment: "",
        city: "",
    });
    const [citiesData, setCitiesData] = useState<string[]>([]);
    const [loadingCities, setLoadingCities] = useState(true);
    const [editing, setEditing] = useState(false);
    const [beforeEdit, setBeforeEdit] = useState<typeof formData | null>(null);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

    useEffect(() => {
        if (!uid) return;
        let active = true;
        setLoading(true);
        void readCustomerProfile(uid).then(({ firstName, lastName, phone, secondPhone, address, apartment, city }) => {
            if (!active) return;
            const profile = { firstName, lastName, phone, secondPhone, address, apartment, city };
            setFormData(profile);
            setBeforeEdit(profile);
            setEditing(!firstName || !lastName || !phone || !address || !city);
            setLoadFailed(false);
        }).catch(error => {
            if (active) {
                console.error("Error loading user data:", error);
                setLoadFailed(true);
            }
        }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [uid]);

    useEffect(() => {
        const fetchCities = async () => {
            try {
                setLoadingCities(true);
                // ✅ Fetch cities via API route
                const res = await fetch("/api/cities");
                if (res.ok) {
                    const cities = await res.json();
                    setCitiesData(cities.map((c: any) => c.id));
                }
            } catch (error) {
                console.error("Error fetching cities:", error);
            } finally {
                setLoadingCities(false);
            }
        };
        fetchCities();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFieldErrors(prev => ({ ...prev, [name]: undefined }));
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const startEditing = () => {
        setBeforeEdit(formData);
        setFieldErrors({});
        setMsg(null);
        setEditing(true);
    };

    const handleSave = async () => {
        if (!user) return;
        setMsg(null);

        const errors = deliveryErrors(formData);
        setFieldErrors(errors);
        if (Object.keys(errors).length) return;

        setSaving(true);
        try {
            const res = await authenticatedFetch("/api/user-data", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid: user.uid, ...formData }),
            });
            const result = await res.json();
            if (!res.ok) {
                if (result.fields) { setFieldErrors(result.fields); return; }
                throw new Error("Failed to save");
            }
            invalidateCustomerProfile(user.uid);
            const { firstName, lastName, phone, secondPhone, address, apartment, city } = result.profile;
            setFormData({ firstName, lastName, phone, secondPhone, address, apartment, city });
            setMsg({ ok: true, text: t("profile_saved") });
            setEditing(false);
        } catch (error) {
            console.error("Error saving user data:", error);
            setMsg({ ok: false, text: t("profile_save_failed") });
        } finally {
            setSaving(false);
        }
    };

    if (loading || authLoading || !uid) return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#00f23a]" /></div>;
    if (loadFailed) return <p role="alert" className="text-sm text-red-400"><T en="Could not load your profile. Reload the page to try again." ar="تعذّر تحميل بياناتك. أعد تحميل الصفحة للمحاولة مرة أخرى." /></p>;

    const fullName = [formData.firstName, formData.lastName].filter(Boolean).join(" ") || user?.displayName || "—";
    const hasAddress = !!(formData.address || formData.city);
    const Item = ({ label, value }: { label: string; value?: string }) => (
        <div>
            <p className="text-xs font-semibold text-bone/50">{label}</p>
            <p className="mt-2 break-words text-sm text-bone">{value || "—"}</p>
        </div>
    );
    const errorFor = (name: keyof typeof formData) => fieldErrors[name] && (
        <p id={`profile-${name}-error`} className="mt-1 text-xs text-red-400" role="alert">
            {checkoutMessage(fieldErrors[name], translationLanguage)}
        </p>
    );
    const Field = ({ label, name, type = "text", placeholder }: { label: string; name: keyof typeof formData; type?: string; placeholder?: string }) => (
        // plain function (called, not rendered as a component) so inputs keep focus while typing
        <div>
            <label htmlFor={`profile-${name}`} className="field-label">{label}</label>
            <input id={`profile-${name}`} type={type} name={name} value={formData[name]} onChange={handleChange} placeholder={placeholder} className="field" aria-invalid={Boolean(fieldErrors[name])} aria-describedby={fieldErrors[name] ? `profile-${name}-error` : undefined} />
            {errorFor(name)}
        </div>
    );

    return (
        <div>
            {/* Subscribe card */}
            <div className="flex flex-col gap-4 rounded-xl bg-[#202020] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div>
                    <p className="text-sm font-semibold text-bone"><T en="Subscribe with us" ar="اشترك معانا" /></p>
                    <p className="mt-1 text-xs text-bone/55"><T en="Get our latest offers by email" ar="استقبل أحدث العروض على بريدك الإلكتروني" /></p>
                </div>
                <Link href="/about?tab=contact" className="btn-green !px-6 !py-3 !text-sm"><T en="Subscribe now" ar="اشترك الآن" /></Link>
            </div>

            {msg && <p role="status" className={`mt-5 text-sm ${msg.ok ? "text-[#00f23a]" : "text-red-400"}`}>{msg.text}</p>}

            {/* Personal information */}
            <div className="mt-10 flex items-center justify-between">
                <h3 className="text-lg font-bold text-bone"><T en="Delivery details" ar="بيانات التوصيل" /></h3>
                {!editing && <button onClick={startEditing} className="flex items-center gap-1.5 text-xs font-medium text-[#00f23a]"><Pencil size={14} /> <T en="Edit" ar="تعديل" /></button>}
            </div>

            {editing ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {Field({ label: t("profile_first_name"), name: "firstName", placeholder: translateText("First name", "الاسم الأول") })}
                    {Field({ label: t("profile_last_name"), name: "lastName", placeholder: translateText("Last name", "اسم العائلة") })}
                    {Field({ label: t("profile_phone"), name: "phone", type: "tel", placeholder: "01xxxxxxxxx" })}
                    {Field({ label: translateText("Second phone (optional)", "رقم بديل (اختياري)"), name: "secondPhone", type: "tel", placeholder: "01xxxxxxxxx" })}
                    <div>
                        <label htmlFor="profile-country" className="field-label"><T en="Country" ar="الدولة" /></label>
                        <select id="profile-country" className="field" disabled value="Egypt"><option value="Egypt"><T en="Egypt" ar="مصر" /></option></select>
                    </div>
                    <div className="sm:col-span-2">{Field({ label: t("profile_address"), name: "address", placeholder: translateText("Street, building", "الشارع ورقم المبنى") })}</div>
                    {Field({ label: t("profile_apartment"), name: "apartment", placeholder: translateText("Apt / area", "الشقة أو المنطقة") })}
                    <div>
                        <label htmlFor="profile-city" className="field-label">{t("profile_city")}</label>
                        <select id="profile-city" aria-invalid={Boolean(fieldErrors.city)} aria-describedby={fieldErrors.city ? "profile-city-error" : undefined} name="city" value={formData.city} onChange={handleChange} className="field cursor-pointer">
                            <option value="">{loadingCities ? t("profile_loading_cities") || "Loading cities..." : t("profile_select_city")}</option>
                            {formData.city && !citiesData.includes(formData.city) && <option value={formData.city}>{formData.city}</option>}
                            {citiesData.map(city => <option key={city} value={city}>{city}</option>)}
                        </select>
                        {errorFor("city")}
                    </div>
                    <div className="flex gap-3 sm:col-span-2">
                        <button onClick={handleSave} disabled={saving} suppressHydrationWarning className="btn-green !px-8 !py-3 !text-sm disabled:opacity-50">
                            {saving ? <Loader2 className="animate-spin" size={16} /> : null}{t("profile_save")}
                        </button>
                        <button disabled={saving} onClick={() => { if (beforeEdit) setFormData(beforeEdit); setEditing(false); setMsg(null); }} className="btn-outline !px-6 !py-3 !text-sm"><T en="Cancel" ar="إلغاء" /></button>
                    </div>
                </div>
            ) : (
                <div className="mt-6 grid gap-x-10 gap-y-9 sm:grid-cols-2">
                    <Item label={translateText("Name", "الاسم")} value={fullName} />
                    <Item label={translateText("Email Address", "البريد الإلكتروني")} value={user?.email || ""} />
                    <Item label={translateText("Phone number", "رقم الموبايل")} value={formData.phone} />
                    <Item label={translateText("Second phone", "رقم بديل")} value={formData.secondPhone} />
                </div>
            )}

            {/* Address */}
            <div className="mt-14 flex items-center justify-between">
                <h3 className="text-lg font-bold text-bone"><T en="Address" ar="العنوان" /></h3>
                {!editing && <button onClick={startEditing} className="flex items-center gap-1.5 text-xs font-medium text-[#00f23a]">{hasAddress ? <Pencil size={14} /> : <Plus size={14} />} {hasAddress ? translateText("Edit", "تعديل")  : translateText("Add", "إضافة")}</button>}
            </div>
            {!editing && (hasAddress ? (
                <p className="mt-4 text-sm leading-relaxed text-bone/80">
                    {formData.address}{formData.apartment ? `, ${formData.apartment}` : ""}<br />{formData.city}
                </p>
            ) : (
                <p className="mt-4 text-xs text-bone/55"><T en="You didn’t add address yet" ar="لسه ما أضفتش عنوان" /></p>
            ))}
        </div>
    );
}
