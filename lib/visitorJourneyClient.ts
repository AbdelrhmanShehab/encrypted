import { browserUuid } from "./browserUuid";

/** Analytics is on by default. "no" is stored only when a visitor turns it off from the footer. */
const ANALYTICS_CHOICE = "encrypted-analytics-consent";
export const OPEN_ANALYTICS_PREFERENCES = "encrypted:analytics-preferences";
const cookie = "encrypted_visitor";
const duration = 30 * 60 * 1000;
let active = "";
let last = 0;
let sent = new Set<string>();
let queue = Promise.resolve();

export function analyticsEnabled() {
  try { return localStorage.getItem(ANALYTICS_CHOICE) !== "no"; } catch { return false; }
}

export function saveAnalyticsChoice(enabled: boolean) {
  try { localStorage.setItem(ANALYTICS_CHOICE, enabled ? "yes" : "no"); return true; } catch { return false; }
}

export function visitorSession() {
  try {
    if (!analyticsEnabled()) return "";
    const now = Date.now();
    if (!active || now - last > duration) {
      active = document.cookie.match(/(?:^|; )encrypted_visitor=([^;]+)/)?.[1] || browserUuid();
      sent = new Set();
    }
    last = now;
    document.cookie = cookie + "=" + active + "; Max-Age=1800; Path=/; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
    return active;
  } catch { return ""; }
}

export function clearVisitorSession() {
  active = "";
  last = 0;
  sent.clear();
  document.cookie = cookie + "=; Max-Age=0; Path=/; SameSite=Lax";
}

export function recordVisitorEvent(kind: string, detail: { page?: string; productId?: string } = {}) {
  if (typeof window === "undefined") return;
  const session = visitorSession();
  if (!session) return;
  const key = [kind, detail.page, detail.productId].join(":");
  if (sent.has(key)) return;
  sent.add(key);
  const device = matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop";
  queue = queue.then(async () => {
    if (!analyticsEnabled() || active !== session) return;
    const response = await fetch("/api/visitor-journey", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...detail, device }), keepalive: true,
    });
    if (!response.ok && active === session) sent.delete(key);
  }).catch(() => { if (active === session) sent.delete(key); });
}
