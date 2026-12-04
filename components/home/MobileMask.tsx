"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import TypeWriter from "./TypeWriter";

/** Mobile-only closing banner right above the footer: the mask, then the tagline typed out once it scrolls into view. */
export default function MobileMask() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className="relative overflow-hidden bg-ink md:hidden" aria-label="Encrypted style">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
        <Image src="/encrypted-mask-hero.png" alt="Anonymous mask, a symbol of digital resistance" fill sizes="100vw" className="object-contain object-center opacity-90" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <p dir="ltr" className="site-container -mt-6 pb-12 text-center font-[family-name:var(--font-terminal)] text-[clamp(24px,7.6vw,34px)] leading-[1.45] tracking-[.05em] text-[#00f23a] [text-shadow:0_0_10px_#00f23a99,0_0_26px_#00f23a44]">
        <span className="inline-block text-left">{seen ? <TypeWriter lines={["Encrypted Style", "Decrypted for You"]} startDelay={300} /> : <span className="invisible block whitespace-pre">{"Encrypted Style\nDecrypted for You_"}</span>}</span>
      </p>
    </section>
  );
}
