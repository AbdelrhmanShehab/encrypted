import type { CSSProperties } from "react";
import Image from "next/image";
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
          <span key={line} className="block whitespace-nowrap xl:me-[.15em] xl:inline-block xl:last:me-0">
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

/** First screen: the campaign picture with the headline on its dark floor, then the sale band and two ways in. */
export default function LandingHero({ sale }: { sale: number }) {
  return (
    <section className={`${styles.hero} bg-ink`} aria-labelledby="landing-title">
      <div className={styles.picture}>
        <Image
          src="/landing-campaign.png"
          alt="Encrypted streetwear campaign with three models in burgundy and black hoodies against a dark green studio backdrop"
          fill
          preload
          sizes="(min-width: 768px) 52vw, 100vw"
          className="object-cover object-[center_48%]"
        />
      </div>

      <div className={styles.copy}>
        <h1 id="landing-title" className={`${styles.title} text-bone`}>
          <T
            en={<Decoded key="en" by="letter" lines={["Wear your", "secret."]} />}
            ar={<Decoded key="ar" by="word" lines={["البس", "سرّك."]} />}
          />
        </h1>

        {sale > 0 && <Link href="/products" className={styles.sale}>
          <T en={`Up to ${sale}% off`} ar={<>خصم لحد <bdi dir="ltr">{sale}%</bdi></>} />
        </Link>}

        <div className={styles.actions}>
          <p className="text-[17px] text-neon md:text-xl">
            <T en="Write a message only you can understand." ar="اكتب رسالة محدش يفهمها غيرك." />
          </p>
          <div className="mt-5 grid max-w-md grid-cols-2 gap-2.5 md:gap-3">
            <Link href="/products" className="grid min-h-13 place-items-center rounded-md bg-neon px-2 text-[15px] font-bold text-ink transition-colors hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon md:text-base">
              <T en="Shop all" ar="تسوّق الكل" />
            </Link>
            <Link href="/encrypt" className="grid min-h-13 place-items-center rounded-md border border-bone/60 px-2 text-[15px] font-bold text-bone transition-colors hover:border-neon hover:text-neon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon md:text-base">
              <T en="Customize a hoodie" ar="خصّص هودي" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
