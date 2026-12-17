import type { CSSProperties } from "react";
import Link from "next/link";
import T from "@/components/T";
import styles from "./LandingHero.module.css";

/**
 * Arrives as binary and settles into words, like a message on the sleeve being read.
 * CSS only, so the real text is in the server HTML. Arabic resolves per word to keep its letters joined.
 */
function Decoded({ lines, by }: { lines: string[]; by: "letter" | "word" }) {
  let order = 0;
  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden>
        {lines.map(line => (
          <span key={line} className="block whitespace-nowrap md:me-[.15em] md:inline-block md:last:me-0">
            {(by === "word" ? line.split(/( )/) : [...line]).map((part, i) => {
              if (part === " ") return " ";
              const at = order++;
              const code = by === "word" ? "0110" : at % 3 === 1 ? "1" : "0";
              return (
                <span key={i} className={styles.part} data-code={code} style={{ "--at": `${500 + at * (by === "word" ? 400 : 70)}ms` } as CSSProperties}>
                  {part}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </>
  );
}

/** First screen: the headline, the sale on a stitched band, and two ways in. Type only, no photos. */
export default function LandingHero() {
  return (
    <section className="overflow-hidden bg-ink pb-12 pt-11 text-center md:pb-20 md:pt-20" aria-labelledby="landing-title">
      <h1 id="landing-title" className={`${styles.title} site-container text-bone`}>
        <T
          en={<Decoded key="en" by="letter" lines={["Wear your", "secret."]} />}
          ar={<Decoded key="ar" by="word" lines={["البس", "سرّك."]} />}
        />
      </h1>

      <div className={styles.band}>
        <Link href="/products" className={styles.sale}>
          <T en="Up to 45% off" ar={<>خصم لحد <bdi dir="ltr">45%</bdi></>} />
        </Link>
      </div>

      <div className="site-container">
        <p className="text-[17px] text-bone md:text-xl">
          <T en="Write a message only you can understand." ar="اكتب رسالة محدش يفهمها غيرك." />
        </p>
        <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-2.5 md:gap-3">
          <Link href="/products" className="grid min-h-13 place-items-center rounded-md bg-bone px-2 text-[15px] font-bold text-ink transition-colors hover:bg-neon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon md:text-base">
            <T en="Shop all" ar="تسوّق الكل" />
          </Link>
          <Link href="/encrypt" className="grid min-h-13 place-items-center rounded-md border border-bone/60 px-2 text-[15px] font-bold text-bone transition-colors hover:border-neon hover:text-neon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon md:text-base">
            <T en="Customize a hoodie" ar="خصّص هودي" />
          </Link>
        </div>
      </div>
    </section>
  );
}
