import { adminDb } from "@/lib/firebase-admin";

export const VISITOR_COOKIE = "encrypted_visitor";
export const JOURNEY_COLLECTION = "visitorJourneys";
export const SESSION_MS = 30 * 60 * 1000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const product = /^[a-zA-Z0-9_-]{1,100}$/;
const pages = new Set(["home", "catalog", "product", "cart", "checkout", "customize"]);
const TtlMs = 30 * 24 * 60 * 60 * 1000;

export function validVisitorSession(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export type JourneyEvent = {
  kind: "visit" | "product_view" | "add_to_cart" | "checkout_started" | "order_placed";
  page?: string;
  productId?: string;
  orderId?: string;
  at: number;
};

export function parseVisitorEvent(value: unknown): JourneyEvent | null {
  if (!value || typeof value !== "object") return null;
  const { kind, page, productId } = value as Record<string, unknown>;
  const at = Date.now();
  if (kind === "visit" && typeof page === "string" && pages.has(page)) return { kind, page, at };
  if ((kind === "product_view" || kind === "add_to_cart") && typeof productId === "string" && product.test(productId)) {
    return { kind, productId, at };
  }
  if (kind === "checkout_started") return { kind, at };
  return null;
}

export function recordJourneyEvent(sessionId: string, event: JourneyEvent, device?: string) {
  return recordJourneyEvents(sessionId, [event], device);
}

export async function recordJourneyEvents(sessionId: string, incoming: JourneyEvent[], device?: string) {
  const db = adminDb();
  const ref = db.collection(JOURNEY_COLLECTION).doc(sessionId);
  await db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    const previous = snapshot.data();
    const events: JourneyEvent[] = Array.isArray(previous?.events) ? [...previous.events] : [];
    let lastAt = previous?.lastAt ?? 0;
    let startedAt = previous?.startedAt;
    let changed = false;
    // Leave a slot for the first confirmed purchase even on busy sessions.
    for (const event of incoming) {
      if (!startedAt && event.kind === "order_placed") continue;
      if (startedAt && event.at - lastAt > SESSION_MS) continue;
      if (events.length >= (event.kind === "order_placed" ? 50 : 49)) continue;
      if (events.some(value => value.kind === event.kind && value.page === event.page &&
        value.productId === event.productId && value.orderId === event.orderId)) continue;
      startedAt ??= event.at;
      lastAt = Math.max(lastAt, event.at);
      events.push(event);
      changed = true;
    }
    if (!changed) return;
    tx.set(ref, {
      startedAt,
      lastAt,
      expiresAt: new Date(lastAt + TtlMs),
      device: previous?.device ?? (device === "mobile" ? "mobile" : "desktop"),
      events: events.sort((a, b) => a.at - b.at),
    });
  });
}
