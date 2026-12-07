import Link from "next/link";
import T from "@/components/T";

const words: [string, string][] = [["Cairo Born", "من القاهرة"], ["Own Design", "تصميمنا"], ["Streetwear", "أزياء الشارع"], ["Everyday", "كل يوم"], ["New Drops", "مجموعات جديدة"], ["Decoded", "بتوقيع Encrypted"]];

function Track({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map(([word, ar], i) => (
        <li key={word} className="flex items-center">
          <span
            className={`px-6 text-5xl font-extrabold uppercase leading-none tracking-tight md:px-10 md:text-7xl ${i % 2 ? "text-bone" : "text-transparent"}`}
            style={i % 2 ? undefined : { WebkitTextStroke: "1.5px #00f23a" }}
          >
            <T en={word} ar={ar} />
          </span>
          <span className="text-2xl text-[#00f23a] md:text-4xl" aria-hidden>✦</span>
        </li>
      ))}
    </ul>
  );
}

export default function BrandSignal() {
  return (
    <section id="code" className="py-12 md:py-16" aria-label="The Encrypted code">
      <div className="site-container mb-6 flex items-center justify-between">
        <h2 className="section-title"><T en="The Encrypted Code" ar="كود Encrypted" /></h2>
        <Link href="/products" className="border-b border-[#00f23a] text-xs text-[#00f23a] transition hover:text-bone"><T en="See all" ar="عرض الكل" /></Link>
      </div>
      <div dir="ltr" className="group overflow-hidden border-y border-[#00f23a]/40 py-6 md:py-8">
        <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
          <Track />
          <Track hidden />
        </div>
      </div>
    </section>
  );
}
