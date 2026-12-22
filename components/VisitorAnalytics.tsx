"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { analyticsEnabled, clearVisitorSession, OPEN_ANALYTICS_PREFERENCES, recordVisitorEvent, saveAnalyticsChoice, visitorSession } from "@/lib/visitorJourneyClient";
import styles from "./VisitorAnalytics.module.css";
import { countVisitorAction } from "@/lib/visitorCountsClient";
import { useHeartbeat } from "@/lib/useHeartbeat";

type ClarityCommand = ((...args: unknown[]) => void) & { v?: string; q?: unknown[][] };
const browser = () => window as Window & { clarity?: ClarityCommand };
const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();

function publicShoppingPage(pathname: string) {
  return pathname === "/" || pathname === "/products" || /^\/product\/[a-zA-Z0-9_-]+$/.test(pathname);
}

// Queries stay allowed: filters and ad links (utm, fbclid) must be recorded and must not force a page reload.
function replayAllowed(url: URL) {
  return publicShoppingPage(url.pathname);
}

export function VisitorReplayBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <main data-clarity-mask={publicShoppingPage(pathname) ? undefined : ""}>{children}</main>;
}

function stopReplay(turnedOff = false) {
  const clarity = browser().clarity;
  if (clarity?.v) {
    if (turnedOff) clarity("consentv2", { analytics_Storage: "denied", ad_Storage: "denied" });
    if (browser().clarity?.v) browser().clarity?.("stop");
  }
}

function startReplay() {
  if (!projectId || !/^[a-z0-9]{5,20}$/i.test(projectId)) return;
  const session = visitorSession();
  if (!session) return;
  const clarity = browser().clarity;
  if (clarity) {
    clarity("set", "visitor_session", session);
    return;
  }
  const queue: ClarityCommand = (...args) => { queue.q?.push(args); };
  queue.q = [];
  browser().clarity = queue;
  // No consent signal: visitors are not asked, so Clarity follows the cookie setting of its own project.
  queue("set", "visitor_session", session);
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.clarity.ms/tag/" + projectId;
  tag.onload = () => {
    const turnedOff = !analyticsEnabled();
    if (turnedOff || !replayAllowed(new URL(location.href))) stopReplay(turnedOff);
  };
  document.head.append(tag);
}

export default function VisitorAnalytics() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [settings, setSettings] = useState(false);
  const lastCountedPath = useRef("");
  useHeartbeat(enabled === true);
  useEffect(() => {
    setEnabled(analyticsEnabled());
    const open = () => setSettings(true);
    window.addEventListener(OPEN_ANALYTICS_PREFERENCES, open);
    return () => window.removeEventListener(OPEN_ANALYTICS_PREFERENCES, open);
  }, []);

  useLayoutEffect(() => {
    if (!projectId || !/^[a-z0-9]{5,20}$/i.test(projectId)) return;
    if (!enabled || !replayAllowed(new URL(location.href))) {
      stopReplay();
      return;
    }
    // Leave replay documents before private routes render or expose their URL.
    const push = history.pushState;
    const replace = history.replaceState;
    const exit = (next: string | URL | null | undefined, replaceEntry: boolean) => {
      if (!next) return false;
      const url = new URL(next, location.href);
      if (url.origin !== location.origin || replayAllowed(url)) return false;
      stopReplay();
      if (replaceEntry) location.replace(url);
      else location.assign(url);
      return true;
    };
    const wrappedPush: History["pushState"] = function(state, unused, url) {
      if (!exit(url, false)) push.call(history, state, unused, url);
    };
    const wrappedReplace: History["replaceState"] = function(state, unused, url) {
      if (!exit(url, true)) replace.call(history, state, unused, url);
    };
    const pop = () => { if (!replayAllowed(new URL(location.href))) stopReplay(); };
    history.pushState = wrappedPush;
    history.replaceState = wrappedReplace;
    addEventListener("popstate", pop, true);
    startReplay();
    return () => {
      if (history.pushState === wrappedPush) history.pushState = push;
      if (history.replaceState === wrappedReplace) history.replaceState = replace;
      removeEventListener("popstate", pop, true);
    };
  }, [pathname, enabled]);

  useEffect(() => {
    const previous = lastCountedPath.current;
    if (previous === pathname) return;
    lastCountedPath.current = pathname;
    if (publicShoppingPage(pathname) || pathname === "/cart" || pathname === "/encrypt") countVisitorAction("page_view");
    if (/^\/product\/[a-zA-Z0-9_-]+$/.test(pathname)) countVisitorAction("product_view");
    if ((pathname === "/checkout" || pathname === "/checkout/payment-upload") &&
        previous !== "/checkout" && previous !== "/checkout/payment-upload") countVisitorAction("checkout_started");
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    const match = /^\/product\/([a-zA-Z0-9_-]+)$/.exec(pathname);
    if (match) {
      recordVisitorEvent("visit", { page: "product" });
      recordVisitorEvent("product_view", { productId: match[1] });
    } else if (pathname === "/checkout" || pathname === "/checkout/payment-upload") {
      recordVisitorEvent("visit", { page: "checkout" });
      recordVisitorEvent("checkout_started");
    } else {
      const page = ({ "/": "home", "/products": "catalog", "/cart": "cart", "/encrypt": "customize" } as Record<string, string>)[pathname];
      if (page) recordVisitorEvent("visit", { page });
    }
  }, [pathname, enabled]);

  function save(value: boolean) {
    if (!saveAnalyticsChoice(value)) return;
    if (!value) {
      clearVisitorSession();
      const loaded = Boolean(browser().clarity);
      stopReplay(true);
      if (loaded) location.reload();
    }
    setEnabled(value);
    setSettings(false);
  }

  // Never shown by itself; only the footer link opens it.
  if (!settings) return null;
  return (
    <aside role="region" aria-label={ar ? "إعدادات التحليلات" : "Analytics preferences"} className={styles.notice}>
      <p>{enabled ? (ar ? "تحليلات التصفح شغالة." : "Browsing analytics is on.") : (ar ? "تحليلات التصفح مقفولة." : "Browsing analytics is off.")}</p>
      <p className={styles.detail}>{ar
        ? "بنستخدم Microsoft Clarity وتحليلات المتجر على صفحات التسوق عشان نحسّن الموقع."
        : "We use Microsoft Clarity and store analytics on shopping pages to improve the site."}</p>
      <div className={styles.actions}>
        <button onClick={() => setSettings(false)} className={styles.allow}>{ar ? "إغلاق" : "Close"}</button>
        <button onClick={() => save(!enabled)} className={styles.decline}>{enabled ? (ar ? "إيقاف" : "Turn off") : (ar ? "تشغيل" : "Turn on")}</button>
      </div>
    </aside>
  );
}
