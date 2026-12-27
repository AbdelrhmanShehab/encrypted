const arabic: Record<string, string> = {
  "Enter a valid email address.": "اكتب بريد إلكتروني صحيح.",
  "Enter your first name (2 to 80 characters).": "اكتب اسمك الأول من حرفين إلى ٨٠ حرف.",
  "Enter your last name (2 to 80 characters).": "اكتب اسم العائلة من حرفين إلى ٨٠ حرف.",
  "Enter a valid Egyptian mobile number.": "اكتب رقم موبايل مصري صحيح.",
  "Enter a valid second mobile number.": "اكتب رقم موبايل بديل صحيح.",
  "Enter the street and building address (5 to 500 characters).": "اكتب الشارع ورقم المبنى من ٥ إلى ٥٠٠ حرف.",
  "Enter your apartment or floor (up to 80 characters).": "اكتب الشقة أو الدور في حدود ٨٠ حرف.",
  "Choose a delivery city.": "اختار مدينة التوصيل.",
  "Please check your checkout details.": "راجع بيانات الطلب وحاول مرة تانية.",
  "Enter a valid discount code.": "اكتب كود خصم صحيح.",
  "Choose a valid payment screenshot.": "اختار صورة صالحة لإيصال الدفع.",
  "A product is no longer available.": "إحدى القطع في السلة غير متاحة حاليًا.",
  "Choose an available delivery city.": "اختار مدينة متاح التوصيل ليها.",
  "Discount code is not valid.": "كود الخصم غير صالح.",
  "This offer is already included in product prices.": "العرض مطبّق بالفعل على أسعار المنتجات.",
  "This discount code has reached its usage limit.": "كود الخصم وصل للحد الأقصى للاستخدام.",
  "This discount code has been disabled.": "كود الخصم غير متاح حاليًا.",
  "This discount code has expired.": "صلاحية كود الخصم انتهت.",
  "This code is not available for your account.": "كود الخصم غير متاح لحسابك.",
  "Choose an available size and colour.": "اختار مقاس ولون متاحين.",
  "There is not enough stock for this order.": "الكمية المتاحة أقل من المطلوبة.",
  "This code does not apply to the selected items.": "كود الخصم لا ينطبق على القطع اللي اخترتها.",
  "Checkout amounts changed. Review the updated payment amount before confirming.": "المبلغ اتغيّر. راجع المبلغ الجديد قبل تأكيد الطلب.",
  "Confirm that you understand the customized hoodie is made specially for you.": "أكّد إنك فاهم إن الهودي المخصص بيتعمل مخصوص ليك.",
  "Upload failed": "تعذّر رفع الصورة. حاول مرة تانية.",
  "No file provided": "اختار صورة للإيصال الأول."
};

export function checkoutMessage(message: string, lang: "ar" | "en"): string {
  if (lang === "en" || !message || /[\u0600-\u06ff]/.test(message)) return message;
  const reference = message.match(/Reference: ([a-z0-9-]+)$/i)?.[1];
  return arabic[message] ?? (reference
    ? `تعذّر إكمال الطلب. تواصل مع خدمة العملاء واذكر الرقم المرجعي ${reference}.`
    : "تعذّر إكمال العملية. راجع البيانات وحاول مرة تانية.");
}
