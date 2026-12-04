"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

const GREEN = "#00f23a";
const PINK = "#ff3ec8";

// What Encrypted actually offers today: keep this in step with the store (checkout, /encrypt, /decode).
const SERVICES = {
  en: [
    { lead: "Encrypt your hoodie;", text: "Write a message in Arabic or English and we stitch it on a black hoodie as binary code, in neon green or neon pink thread.", href: "/encrypt", cta: "Encrypt yours", color: GREEN },
    { lead: "Decoded only by us;", text: "The code goes on one sleeve and the key on the other. Only encrypted can read them: anyone curious types both on our decode page.", href: "/decode", cta: "Decode a hoodie", color: PINK },
    { lead: "Designed in Cairo;", text: "Hoodies, quarter-zips and sweatpants designed in-house by Encrypted.", href: "/products", cta: "Shop the drop", color: GREEN },
    { lead: "Pay your way, delivered across Egypt;", text: "Pay a small deposit by InstaPay and the rest cash on delivery, or pay it all upfront with InstaPay.", color: PINK },
  ],
  ar: [
    { lead: "شفّر هوديك:", text: "اكتب رسالتك بالعربي أو بالإنجليزي، وإحنا نطرّزها على هودي أسود كود بايناري، بخيط أخضر نيون أو بينك نيون.", href: "/encrypt", cta: "شفّر بتاعك", color: GREEN },
    { lead: "محدش يفكها غيرنا:", text: "الكود على كُم والمفتاح على الكُم التاني. اللي فضولي يكتب الاتنين في صفحة فك الشفرة، وبس.", href: "/decode", cta: "فك شفرة هودي", color: PINK },
    { lead: "متصمم في القاهرة:", text: "هوديز وكوارتر زيب وسويت بانتس، تصميمنا إحنا من الأول للآخر.", href: "/products", cta: "شوف الدروب", color: GREEN },
    { lead: "ادفع زي ما تحب، ونوصلك لحد باب البيت:", text: "عربون صغير على InstaPay والباقي كاش وانت بتستلم، أو ادفع كله مرة واحدة على InstaPay.", color: PINK },
  ],
};

export default function Services() {
  const { lang } = useLanguage();
  const services = SERVICES[lang];
  return (
    <section id="services" className="site-container relative overflow-hidden py-16 md:py-24" aria-label={lang === "ar" ? "خدماتنا" : "Our services"}>
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
        <div>
          <h2 className="section-title">{lang === "ar" ? "خدماتنا" : "Our Services"}</h2>
          <ul className="mt-8 space-y-7 text-sm leading-7 text-bone/85 md:mt-10 md:space-y-9 md:text-base md:leading-8">
            {services.map(s => (
              <li key={s.lead} className="border-s-2 ps-4" style={{ borderColor: `${s.color}99` }}>
                <b className="font-semibold" style={{ color: s.color }}>{s.lead}</b>{" "}
                {s.text}
                {s.href && (
                  <Link href={s.href} className="ms-1 whitespace-nowrap font-[family-name:var(--font-terminal)] text-[17px] tracking-[.08em] underline-offset-4 hover:underline" style={{ color: s.color }}>
                    {s.cta} {lang === "ar" ? "←" : "→"}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="relative mx-auto aspect-square w-[82%] md:mt-10">
            <div className="absolute inset-0 rounded-full bg-[#00f23a] shadow-[0_0_120px_rgba(0,242,58,.3)]" />
            <Image src="/services-cutout.png" alt={lang === "ar" ? "موديل لابس Encrypted" : "Encrypted menswear model"} width={946} height={1335} sizes="(max-width: 768px) 70vw, 32vw" className="absolute bottom-[-4%] left-1/2 z-10 h-[112%] w-auto max-w-none -translate-x-1/2" priority={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
