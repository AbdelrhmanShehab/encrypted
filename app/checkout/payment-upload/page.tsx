"use client";
import { checkoutMessage } from "@/lib/checkoutCopy";
import T from "@/components/T";
import { useLanguage } from "@/context/LanguageContext";

import { browserUuid } from "@/lib/browserUuid";
import { checkoutFetch } from "@/lib/authenticatedFetch";
import { useCheckout } from "../../../context/CheckoutContext";
import { useCart } from "../../../context/CartContext";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { formatPrice } from "@/lib/price";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Lock, Copy, Check, ImageUp, ShieldCheck } from "lucide-react";
import Link from "next/link";

function Shell({ children }: { children: ReactNode }) {
    return (
        <div className="page-shell text-bone">
            <Header />
            <section className="site-container flex flex-1 items-center justify-center py-10 md:py-16">
                <div className="w-full max-w-lg">{children}</div>
            </section>
            <Footer />
        </div>
    );
}

export default function PaymentUploadPage() {
  const { lang: translationLanguage } = useLanguage();
  const translateText = (en: string, ar: string) => translationLanguage === "ar" ? ar : en;
    const { order, shippingFee, quote, quoteError, quoteLoading } = useCheckout();
    const { clearCart } = useCart();
    const router = useRouter();

    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const checkoutReference = useRef('');
    useEffect(() => {
        const signature = JSON.stringify(order);
        try {
            const saved = JSON.parse(sessionStorage.getItem('checkout_request') || 'null');
            checkoutReference.current = saved?.signature === signature ? saved.key : browserUuid();
            sessionStorage.setItem('checkout_request', JSON.stringify({ signature, key: checkoutReference.current }));
        } catch { checkoutReference.current = browserUuid(); }
    }, [order]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [copied, setCopied] = useState(false);
    const instapayNumber = process.env.NEXT_PUBLIC_INSTAPAY_NUMBER?.trim() || "";
    const copyNumber = () => { navigator.clipboard?.writeText(instapayNumber); setCopied(true); setTimeout(() => setCopied(false), 2000); };

    const subtotal = quote?.totals.subtotal ?? order.items.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
    );
    const shipping = shippingFee;
    const discount = quote?.totals.discount || 0;
    const total = quote?.totals.total ?? subtotal + shipping;

    const isCOD = order.payment === "cod";
    
    const calculateDeposit = (amount: number) => {
        if (amount < 500) return 150;
        if (amount < 1000) return 200;
        if (amount < 2000) return 250;
        if (amount < 4000) return 500;
        return Math.ceil(amount * 0.5);
    };

    const amountDue = quote?.payment.depositAmount ?? (isCOD ? calculateDeposit(Math.max(0, subtotal - discount)) : total);
    const remainingOnDelivery = isCOD ? total - amountDue : 0;

    useEffect(() => {
        if (order.items.length === 0 || !order.delivery.city) {
            router.push("/checkout");
        }
    }, [order.items.length, order.delivery.city, router]);

    const handleFile = (f: File) => {
        setFile(f);
        setPreview(URL.createObjectURL(f));
        setError("");
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files[0];
        if (dropped && dropped.type.startsWith("image/")) handleFile(dropped);
    };

    const handleSubmit = async () => {
        if (!quote || quoteError || quoteLoading) { setError(quoteError || translateText("Wait for checkout validation before paying.", "استنى لحد ما نراجع الطلب قبل الدفع.")); return; }
        if (!file && amountDue > 0) {
            setError(translateText("Please attach your Instapay transaction screenshot to proceed.", "ارفع صورة إيصال التحويل عشان تكمّل."));
            return;
        }

        setUploading(true);
        setError("");

        try {
            let photoUrl: string | null = null;
            if (file) {
            const formData = new FormData();
            formData.append("file", file);

            const uploadRes = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (!uploadRes.ok) {
                const errData = await uploadRes.json();
                throw new Error(errData.error || "Upload failed");
            }

            photoUrl = (await uploadRes.json()).url;
            }

            const orderItems = order.items.map((item) => ({
                productId: item.productId,
                variantId: item.variantId,
                title: item.title,
                price: item.price,
                qty: item.qty,
                image: item.image,
                color: item.color,
                size: item.size,
                ...(item.customization ? { customization: { message: item.customization.message } } : {}),
            }));

            const response = await checkoutFetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Idempotency-Key": checkoutReference.current },
                body: JSON.stringify({
                    couponCode: order.couponCode || "",
                    quotedTotal: quote.totals.total,
                    quotedDeposit: quote.payment.depositAmount,
                    items: orderItems,
                    contact: {
                        email: order.contact.email,
                        phone: order.delivery.phone,
                    },
                    delivery: order.delivery,
                    payment: {
                        method: order.payment,
                        depositType: isCOD ? "deposit" : "full",
                        depositAmount: amountDue,
                        paymentPhotoUrl: photoUrl,
                        paid: false,
                    },
                    totals: {
                        subtotal,
                        shipping,
                        total,
                    },
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                setError(data.error ?? translateText("Something went wrong. Please try again.", "حصل خطأ. حاول مرة تانية."));
                setUploading(false);
                return;
            }

            sessionStorage.removeItem("checkout_request");
            clearCart();
            router.push(`/confirmation/${data.orderId}`);
        } catch (err: unknown) {
            setError("Submission failed: " + (err instanceof Error ? err.message : "Please try again."));
            setUploading(false);
        }
    };

    const card = "rounded-2xl border border-bone/10 bg-[#0a0c0a] p-6 md:p-8 space-y-6";

    if (!quote || quoteError || quoteLoading) return <Shell>
        <div className={card}>
            <p role={quoteError ? 'alert' : 'status'} className={quoteError ? 'text-red-400' : 'text-bone/70'}>{checkoutMessage(quoteError, translationLanguage) || translateText("Validating your checkout and payment amount...", "جاري مراجعة الطلب والمبلغ المطلوب…")}</p>
            <button onClick={() => router.push('/checkout')} className="btn-outline"><T en="Back to checkout" ar="الرجوع لإتمام الطلب" /></button>
        </div>
    </Shell>;

    if (amountDue === 0) return <Shell>
        <div className={card}>
            <h1 className="page-title"><T en="Confirm your order" ar="تأكيد الطلب" /></h1>
            <p className="text-sm text-bone/70"><T en="No payment is due now. Order total:" ar="لا يوجد مبلغ مطلوب دفعه الآن. إجمالي الطلب:" /> <span className="text-[#00f23a]">{formatPrice(total, translationLanguage)}</span>.</p>
            {discount > 0 && <p className="text-sm text-bone/70"><T en="Promo" ar="كود الخصم" /> {order.couponCode}: - {formatPrice(discount, translationLanguage)}</p>}
            {error && <p role="alert" className="text-sm text-red-400">{checkoutMessage(error, translationLanguage)}</p>}
            <div className="flex gap-3">
                <button onClick={() => router.push('/checkout')} className="btn-outline"><T en="Back" ar="رجوع" /></button>
                <button disabled={uploading} onClick={handleSubmit} className="btn-green flex-1 !py-3 !text-sm disabled:opacity-50">{uploading ? translateText("Submitting...", "جاري الإرسال…") : translateText("Confirm order", "تأكيد الطلب")}</button>
            </div>
        </div>
    </Shell>;

    if (!instapayNumber) return <Shell>
        <div className={card}>
            <p role="alert"><T en="Payment is not configured yet. Please contact the store." ar="الدفع غير متاح حاليًا. تواصل مع خدمة العملاء." /></p>
            <Link href="/checkout" className="btn-outline"><T en="Back to checkout" ar="الرجوع لإتمام الطلب" /></Link>
        </div>
    </Shell>;

    const stepCls = "flex gap-4";
    const num = "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#00f23a]/15 text-xs font-semibold text-[#00f23a]";

    return (
        <Shell>
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-bone/45">
                <span><T en="Delivery details" ar="بيانات التوصيل" /></span>
                <span>›</span>
                <span className="font-semibold text-bone"><T en="Payment" ar="الدفع" /></span>
                <span>›</span>
                <span><T en="Done" ar="تم" /></span>
            </div>

            <div className={card}>
                <div className="space-y-2">
                    <h1 className="text-2xl font-bold text-bone">{isCOD ? translateText("Confirm your order", "تأكيد الطلب") : translateText("Complete your payment", "أكمل الدفع")}</h1>
                    <p className="text-sm leading-relaxed text-bone/65">
                        {isCOD
                            ? translateText("Send a small deposit with Instapay to reserve your order. You pay the rest in cash when it arrives.", "حوّل مقدم الحجز عبر إنستا باي، وادفع باقي المبلغ نقدًا عند الاستلام.")
                            : translateText("Pay for your order with Instapay. It only takes a minute, and we confirm it as soon as we see your screenshot.", "حوّل قيمة الطلب عبر إنستا باي وارفع صورة الإيصال عشان نراجع الدفع ونأكد الطلب.")}
                    </p>
                </div>

                <div className="rounded-xl bg-ink p-5">
                    <p className="text-xs text-bone/55">{isCOD ? translateText("Deposit to send now", "المقدم المطلوب تحويله") : translateText("Amount to send", "المبلغ المطلوب تحويله")}</p>
                    <p className="mt-1 text-3xl font-semibold text-bone">{formatPrice(amountDue, translationLanguage)}</p>
                    <div className="mt-4 space-y-1.5 border-t border-bone/10 pt-4 text-sm text-bone/60">
                        <div className="flex justify-between"><span><T en="Order subtotal" ar="إجمالي المنتجات" /></span><span>{formatPrice(subtotal, translationLanguage)}</span></div>
                        <div className="flex justify-between"><span><T en="Shipping" ar="التوصيل" /></span><span>{formatPrice(shipping, translationLanguage)}</span></div>
                        {discount > 0 && <div className="flex justify-between"><span><T en="Promo" ar="كود الخصم" /> {order.couponCode}</span><span>- {formatPrice(discount, translationLanguage)}</span></div>}
                        {isCOD && <div className="flex justify-between pt-1 text-bone"><span><T en="Pay on delivery" ar="المبلغ عند الاستلام" /></span><span>{formatPrice(remainingOnDelivery, translationLanguage)}</span></div>}
                    </div>
                </div>

                <ol className="space-y-5">
                    <li className={stepCls}>
                        <span className={num}>1</span>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-bone"><T en="Send the amount with Instapay" ar="حوّل المبلغ عبر إنستا باي" /></p>
                            <p className="mt-1 text-xs text-bone/55"><T en="Open your banking app or Instapay and transfer to this number (Instapay or Vodafone Cash)." ar="حوّل المبلغ للرقم ده عبر تطبيق البنك أو إنستا باي أو فودافون كاش." /></p>
                            <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-bone/10 bg-ink px-4 py-3">
                                <div className="min-w-0">
                                    <p className="text-xs text-bone/50">Encrypted</p>
                                    <p className="font-mono text-lg tracking-wide text-bone">{instapayNumber}</p>
                                </div>
                                <button type="button" onClick={copyNumber} className="flex shrink-0 items-center gap-1.5 rounded-md border border-bone/15 px-3 py-2 text-xs font-medium text-bone transition hover:border-[#00f23a] hover:text-[#00f23a]">
                                    {copied ? <Check size={14} className="text-[#00f23a]" /> : <Copy size={14} />}{copied ? translateText("Copied", "تم النسخ") : translateText("Copy", "نسخ")}
                                </button>
                            </div>
                        </div>
                    </li>
                    <li className={stepCls}>
                        <span className={num}>2</span>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-bone"><T en="Take a screenshot of the receipt" ar="التقط صورة لإيصال التحويل" /></p>
                            <p className="mt-1 text-xs text-bone/55"><T en="Keep the transfer confirmation screen showing the amount." ar="تأكد إن المبلغ ظاهر في صورة تأكيد التحويل." /></p>
                        </div>
                    </li>
                    <li className={stepCls}>
                        <span className={num}>3</span>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-bone"><T en="Upload it here and confirm" ar="ارفع الصورة وأكّد الطلب" /></p>
                            <div
                                onDrop={handleDrop}
                                onDragOver={(e) => e.preventDefault()}
                                onClick={() => fileInputRef.current?.click()}
                                className={`mt-3 flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed transition ${preview ? "border-[#00f23a]/60 p-3" : "border-bone/20 p-6 hover:border-[#00f23a]/60"}`}
                            >
                                {preview ? (
                                    <>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={preview} alt={translateText("Payment receipt preview", "معاينة إيصال الدفع")} className="mx-auto max-h-52 w-full rounded-lg object-contain" loading="lazy" onError={(e) => { e.currentTarget.srcset = ""; e.currentTarget.src = "/placeholder-product.jpg"; }} />
                                        <p className="flex items-center gap-1.5 text-xs text-[#00f23a]"><Check size={14} /> <T en="Screenshot added. Tap to change it." ar="تم إرفاق الصورة. اضغط لتغييرها." /></p>
                                    </>
                                ) : (
                                    <>
                                        <ImageUp className="text-bone/50" size={26} />
                                        <p className="text-sm text-bone"><T en="Tap to choose your screenshot" ar="اختار صورة الإيصال" /></p>
                                        <p className="text-xs text-bone/45"><T en="PNG, JPG or WEBP" ar="PNG أو JPG أو WEBP" /></p>
                                    </>
                                )}
                                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                            </div>
                        </div>
                    </li>
                </ol>

                {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{checkoutMessage(error, translationLanguage)}</p>}

                <div className="flex gap-3">
                    <button onClick={() => router.push("/checkout")} className="btn-outline flex-none !px-5 !py-3 !text-sm"><T en="Back" ar="رجوع" /></button>
                    <button onClick={handleSubmit} disabled={uploading || !file || !quote || !!quoteError || quoteLoading} suppressHydrationWarning className="btn-green flex-1 !py-3 !text-sm disabled:cursor-not-allowed disabled:opacity-40">
                        {uploading ? translateText("Sending your order…", "جاري إرسال طلبك…") : translateText("Confirm my order", "تأكيد طلبي")}
                    </button>
                </div>
                {!file && <p className="text-center text-xs text-bone/45"><T en="Add your screenshot above to continue." ar="ارفع صورة الإيصال للمتابعة." /></p>}

                <div className="space-y-2 border-t border-bone/10 pt-5 text-xs text-bone/55">
                    <p className="flex items-center gap-2"><Lock size={14} className="shrink-0 text-[#00f23a]" /> <T en="We never ask for card details. Instapay only." ar="الدفع بالتحويل، ولا نطلب بيانات البطاقة." /></p>
                    <p className="flex items-center gap-2"><ShieldCheck size={14} className="shrink-0 text-[#00f23a]" /> <T en="Your order is reserved once we receive your screenshot, and we confirm it by email." ar="بنحجز طلبك بعد استلام صورة الإيصال، وبنبعت تأكيد على بريدك الإلكتروني." /></p>
                    <p className="pl-6"><T en="Need help?" ar="محتاج مساعدة؟" /> <Link href="/about?tab=contact" className="text-[#00f23a] underline underline-offset-4"><T en="Contact us" ar="تواصل معانا" /></Link></p>
                </div>
            </div>
        </Shell>
    );
}
