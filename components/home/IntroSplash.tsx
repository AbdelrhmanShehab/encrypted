"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import T from "@/components/T";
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
      <div className={styles.frame}>
        <div className={styles.scan} aria-hidden />
        <div className={styles.logo}>
          <Image src="/encrypted-logo.png" alt="Encrypted" width={970} height={157} unoptimized />
          <span className={styles.slice} aria-hidden />
          <span className={styles.slice} aria-hidden />
        </div>
        <div className={styles.progress} aria-hidden />
      </div>
      <button type="button" autoFocus className={styles.skip} onClick={() => dialog.current?.close()}>
        <T en="Skip intro" ar="تخطّي المقدّمة" />
      </button>
    </dialog>
  );
}
