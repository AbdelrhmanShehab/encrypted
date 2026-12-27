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
let pending: { key: string; session: string; event: { kind: string; page?: string; productId?: string } }[] = [];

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
  pending = [];
  document.cookie = cookie + "=; Max-Age=0; Path=/; SameSite=Lax";
}

export function recordVisitorEvent(kind: string, detail: { page?: string; productId?: string } = {}) {
  if (typeof window === "undefined") return;
  const session = visitorSession();
  if (!session) return;
  const key = [kind, detail.page, detail.productId].join(":");
  if (sent.has(key)) return;
  sent.add(key);
  const schedule = pending.length === 0;
  pending.push({ key, session, event: { kind, ...detail } });
  if (schedule) queueMicrotask(flushJourney);
}

function flushJourney() {
  const session = active;
  const events = pending.filter(item => item.session === session);
  pending = [];
  if (!events.length) return;
  const device = matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop";
  for (let start = 0; start < events.length; start += 12) {
    const batch = events.slice(start, start + 12);
    const clearFailed = () => {
      if (active === session) batch.forEach(({ key }) => sent.delete(key));
    };
    queue = queue.then(async () => {
      if (!analyticsEnabled() || active !== session) return;
      const response = await fetch("/api/visitor-journey", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: batch.map(item => item.event), device }), keepalive: true,
      });
      if (!response.ok) clearFailed();
    }).catch(clearFailed);
  }
}
