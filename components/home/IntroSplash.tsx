"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./IntroSplash.module.css";

const DURATION = 3000;
const SESSION_KEY = "encrypted-glitch-seen";
let played = false;

export default function IntroSplash() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const intro = dialog.current;
    const frame = requestAnimationFrame(() => {
      if (!intro?.isConnected || played || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      try {
        if (sessionStorage.getItem(SESSION_KEY) === "1") return;
      } catch {}

      intro.showModal();
      played = true;
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
      timeout = setTimeout(() => intro.close(), DURATION);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      if (intro?.open) intro.close();
    };
  }, []);

  return (
    <dialog ref={dialog} className={styles.intro} aria-label="Encrypted">
      <div className={styles.frame} dir="ltr" aria-hidden="true">
        <div className={styles.titleBar}>
          <span className={styles.indicator} />
          encrypted@store:~
        </div>
        <div className={styles.scan} />
        <div className={styles.output}>
          <p><span className={styles.command}><b>$</b> ./boot storefront</span></p>
          <p><span className={styles.command}><b>[ok]</b> catalog mounted</span></p>
          <p><span className={styles.command}><b>[ok]</b> storefront online</span></p>
        </div>
        <div className={styles.logo}>
          <Image src="/encrypted-logo.png" alt="" width={970} height={157} unoptimized />
          <span className={styles.slice} />
          <span className={styles.slice} />
        </div>
        <p className={styles.prompt}>$ <span className={styles.cursor} /></p>
      </div>
    </dialog>
  );
}
