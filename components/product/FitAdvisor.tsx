"use client";

import { useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { Minus, Plus, Ruler, X } from "lucide-react";
import { useCopy } from "@/context/LanguageContext";
import { HEIGHT_CM, WEIGHT_KG, generalFitGuide, recommendSize } from "@/lib/fitGuide";
import type { FitRange } from "@/lib/fitGuide";
import styles from "./FitAdvisor.module.css";

const COPY = {
  en: {
    open: "Find my size", close: "Close size advisor", title: "Find your fit",
    intro: "Adjust your height and weight for a size estimate.",
    units: "Measurement units", metric: "cm / kg", imperial: "ft / lb",
    height: "Height", weight: "Weight", estimate: "Suggested size",
    mascot: "Runs on pockets.",
    generalEstimate: "General estimate for adult tops. Fit may vary by product.",
    decrease: (label: string) => `Decrease ${label.toLowerCase()}`, increase: (label: string) => `Increase ${label.toLowerCase()}`,
    noMatch: "No size matches both measurements.",
    unavailable: "This size is sold out in your current selection.",
    apply: "Select this size", privacy: "The estimate runs on your device.",
  },
  ar: {
    open: "اعرف مقاسك", close: "اقفل دليل المقاس", title: "اعرف المقاس المناسب ليك",
    intro: "عدّل طولك ووزنك عشان نرشّح لك مقاس.",
    units: "وحدات القياس", metric: "سم / كجم", imperial: "قدم / رطل",
    height: "الطول", weight: "الوزن", estimate: "المقاس المقترح",
    mascot: "بيشتغل بالجيوب.",
    generalEstimate: "تقدير عام لمقاسات ملابس الكبار. المقاس ممكن يختلف حسب المنتج.",
    decrease: (label: string) => `قلّل ${label}`, increase: (label: string) => `زوّد ${label}`,
    noMatch: "مفيش مقاس مناسب للطول والوزن مع بعض.",
    unavailable: "المقاس ده خلص في اختيارك الحالي.",
    apply: "اختار المقاس ده", privacy: "المقاس بيتحسب على جهازك.",
  },
};

type Props = {
  title: string;
  image: string;
  guide?: FitRange[];
  sizes: string[];
  availableSizes: string[];
  onSelect: (size: string) => void;
};

export default function FitAdvisor({ title, image, guide, sizes, availableSizes, onSelect }: Props) {
  const copy = useCopy(COPY);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [imperial, setImperial] = useState(false);
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);
  const hasProductGuide = !!guide?.length;
  const ranges = hasProductGuide ? guide : generalFitGuide(sizes);
  if (!ranges.length) return null;

  const size = recommendSize(ranges, height, weight);
  const available = !!size && availableSizes.includes(size);
  const inches = Math.round(height / 2.54);
  const displayedHeight = imperial ? `${Math.floor(inches / 12)}′ ${inches % 12}″` : `${height} cm`;
  const displayedWeight = imperial ? `${Math.round(weight / 0.45359237)} lb` : `${weight} kg`;
  const measurements = [
    { label: copy.height, display: displayedHeight, value: height, setValue: setHeight, ...HEIGHT_CM },
    { label: copy.weight, display: displayedWeight, value: weight, setValue: setWeight, ...WEIGHT_KG },
  ];
  const stepButton = "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-bone/20 text-bone hover:border-neon disabled:opacity-35";
  // Scale the illustration gently across the input range, independently of the fit estimate.
  const mascotStyle = {
    "--figure-height": 0.76 + 0.38 * (height - HEIGHT_CM.min) / (HEIGHT_CM.max - HEIGHT_CM.min),
    "--figure-build": 0.78 + 0.5 * Math.sqrt((weight - WEIGHT_KG.min) / (WEIGHT_KG.max - WEIGHT_KG.min)),
  } as CSSProperties;

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-neon/45 px-3 text-xs font-semibold text-neon transition hover:bg-neon/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
        <Ruler size={15} aria-hidden /> {copy.open}
      </button>
      <dialog ref={dialog} data-clarity-mask="" aria-labelledby={titleId} className="fixed inset-x-0 bottom-0 top-auto mx-auto mb-0 max-h-[90dvh] w-full max-w-md overscroll-contain rounded-t-3xl border border-neon/25 bg-[#0b100c] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-bone backdrop:bg-black/75 sm:inset-0 sm:m-auto sm:w-[calc(100%_-_2rem)] sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-xl font-bold">{copy.title}</h2>
            <p className="mt-1 text-sm text-bone/65">{copy.intro}</p>
          </div>
          <button type="button" aria-label={copy.close} onClick={() => dialog.current?.close()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-bone/15 hover:border-neon focus-visible:outline-2 focus-visible:outline-neon"><X size={18} aria-hidden /></button>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-bone/10 bg-bone/5 p-2.5">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
            {image && <Image src={image} alt="" fill unoptimized loading="lazy" className="object-cover" />}
          </div>
          <p className="text-sm font-semibold">{title}</p>
        </div>
        <div role="group" aria-label={copy.units} className="mt-4 flex flex-wrap gap-2">
          {[copy.metric, copy.imperial].map((label, index) => (
            <button type="button" key={label} aria-pressed={imperial === Boolean(index)} onClick={() => setImperial(Boolean(index))} className="rounded-full border border-bone/20 px-3 py-2 text-xs transition aria-pressed:border-neon aria-pressed:bg-neon/10 aria-pressed:text-neon">{label}</button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-[360px]:gap-4">
          <div className="space-y-4">
            {measurements.map(({ label, display, value, setValue, min, max }) => (
              <div key={label}>
                <div className="flex items-center justify-between gap-3 text-sm">{label}<strong dir="ltr" className="text-lg text-neon">{display}</strong></div>
                <div dir="ltr" className="mt-1 flex items-center gap-1.5 min-[360px]:gap-3">
                  <button type="button" disabled={value <= min} aria-label={copy.decrease(label)} onClick={() => setValue(value - 1)} className={stepButton}><Minus size={15} aria-hidden /></button>
                  <input type="range" min={min} max={max} value={value} onChange={event => setValue(event.target.valueAsNumber)} aria-label={label} aria-valuetext={display} className="h-8 min-w-0 flex-1 accent-neon" />
                  <button type="button" disabled={value >= max} aria-label={copy.increase(label)} onClick={() => setValue(value + 1)} className={stepButton}><Plus size={15} aria-hidden /></button>
                </div>
              </div>
            ))}
          </div>
          <div aria-hidden="true" className={styles.mascot} style={mascotStyle}>
            <div className={styles.stage}>
              <div className={styles.figure}>
                <div className={styles.legs} />
                <div className={styles.hoodie}>
                  {size && <span key={size} dir="ltr" className={styles.sizeTag}>{size}</span>}
                </div>
                <div className={styles.hood}><span className={styles.visor} /></div>
              </div>
            </div>
            <p className={styles.caption}>{copy.mascot}</p>
          </div>
        </div>
        <div aria-live="polite" className="mt-3 min-h-16 rounded-xl border border-neon/20 bg-neon/5 px-4 py-3">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span>{copy.estimate}</span><strong className="text-xl text-neon">{size ?? "—"}</strong>
          </div>
          {(!size || !available) && <p className="mt-1 text-xs text-bone/70">{size ? copy.unavailable : copy.noMatch}</p>}
        </div>
        {!hasProductGuide && <p className="mt-2 text-xs text-bone/65">{copy.generalEstimate}</p>}
        <button type="button" disabled={!available} onClick={() => {
          if (!size || !available) return;
          onSelect(size);
          dialog.current?.close();
        }} className="mt-4 min-h-11 w-full rounded-xl bg-neon px-4 text-sm font-bold text-ink disabled:opacity-40">
          {copy.apply}
        </button>
        <p className="mt-2 text-center text-xs text-bone/55">{copy.privacy}</p>
      </dialog>
    </>
  );
}
