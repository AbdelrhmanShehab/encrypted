import { browserUuid } from "./browserUuid";

export type TrackableEvent = "click" | "view" | "cart" | "share";
const pending = new Set<string>();
let memorySession = "";
function session() {
  if (!memorySession) memorySession = browserUuid();
  try {
    const existing = sessionStorage.getItem("tracking-session");
    if (existing) return existing;
    sessionStorage.setItem("tracking-session", memorySession);
  } catch {}
  return memorySession;
}
export function trackEvent(productId: string, event: TrackableEvent, userInfo?: { email?: string; name?: string }): void {
  if (!productId) return;
  const sessionId = session();
  const day = Math.floor(Date.now() / 86400000);
  const key = event + ":" + productId + ":" + (userInfo?.email || "") + ":" + day;
  const deduplicate = event === "view" || event === "click";
  if (deduplicate && pending.has(key)) return;
  // Stable view IDs survive refresh; each cart addition is its own event.
  const eventId = deduplicate ? event + "_" + day + "_" + (userInfo?.email ? "signed" : "guest") : browserUuid();
  pending.add(key);
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, event, userInfo, sessionId, eventId }),
    keepalive: true,
  }).catch(() => {}).finally(() => pending.delete(key));
}
