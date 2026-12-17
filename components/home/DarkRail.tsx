"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./DarkRail.module.css";

// Cut-outs in public/rail, 760px tall with a transparent background, left to right.
const CLOTHES = [
  { src: "/rail/quarterzip-burgundy.webp", width: 786 },
  { src: "/rail/hoodie-black-back.webp", width: 767, behind: true }, // sleeve edges are cropped in the photo, so its neighbours cover them
  { src: "/rail/hoodie-burgundy-back.webp", width: 762 },
  { src: "/rail/quarterzip-black.webp", width: 785 },
  { src: "/rail/hoodie-burgundy-front.webp", width: 750 },
];
const SWEEP = 11000; // ms for the opening pass over the whole rail

/** Clothes on a rail in a dark room. One light passes over them once, then follows the pointer or finger. */
export default function DarkRail({ label }: { label: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const rail = row.current;
    if (!el || !rail) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = { x: 0.5, y: 0.45 };
    const to = { x: 0.5, y: 0.45 };
    let raf = 0, last = 0, swept = 0, sweeping = !calm, visible = true;

    const draw = () => {
      // The rail is wider than a phone, so it slides as the light nears either end.
      const spare = rail.offsetWidth - el.clientWidth;
      const slide = spare > 0 ? Math.min(1, Math.max(0, (at.x - 0.22) / 0.56)) : 0.5;
      rail.style.transform = `translate3d(${-spare * slide}px,0,0)`;
      el.style.setProperty("--x", `${at.x * 100}%`);
      el.style.setProperty("--y", `${at.y * 100}%`);
    };
    const frame = (now: number) => {
      const dt = Math.min(50, now - (last || now));
      last = now;
      if (sweeping) {
        swept += dt;
        const turn = Math.min(1, swept / SWEEP) * Math.PI * 2;
        to.x = 0.5 - 0.3 * Math.sin(turn);
        to.y = 0.45 + 0.08 * Math.sin(turn * 2);
        if (swept >= SWEEP) sweeping = false;
      }
      const ease = calm ? 1 : 1 - Math.exp(-dt / 110);
      at.x += (to.x - at.x) * ease;
      at.y += (to.y - at.y) * ease;
      draw();
      const moving = sweeping || Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.001;
      raf = moving && visible ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };
    const follow = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      sweeping = false;
      to.x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
      to.y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
      wake();
    };
    const size = new ResizeObserver(draw);
    size.observe(el);
    size.observe(rail);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); });
    seen.observe(el);
    el.addEventListener("pointermove", follow);
    el.addEventListener("pointerdown", follow);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", follow);
      el.removeEventListener("pointerdown", follow);
    };
  }, []);

  return (
    <div ref={stage} dir="ltr" role="img" aria-label={label} className={styles.stage}>
      <div ref={row} className={styles.row}>
        {CLOTHES.map(({ src, width, behind }, i) => (
          <div key={src} className={styles.piece} style={{ zIndex: behind ? 0 : 1 }}>
            <svg viewBox="0 0 24 60" className={styles.hook} aria-hidden>
              <path d="M5 13a7 7 0 1 1 9 6.7c-1.4.5-2 1.4-2 3V60" />
            </svg>
            <Image src={src} alt="" width={width} height={760} sizes="(min-width: 768px) 420px, 290px" preload={i > 0 && i < 4} loading={i > 0 && i < 4 ? undefined : "eager"} draggable={false} className={styles.garment} />
          </div>
        ))}
      </div>
      <div className={styles.dark} />
    </div>
  );
}
