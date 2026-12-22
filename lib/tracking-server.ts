import { createHash, randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

const fields: Record<string, string> = { click: "clicks", view: "views", cart: "cartAdds", share: "shareCount" };
const closed = ["converted", "expired", "dismissed", "completed"];
const token = /^[a-zA-Z0-9_-]{1,128}$/;
const millis = (value: { toMillis?: () => number } | number | undefined) =>
  typeof value === "object" ? value.toMillis?.() ?? 0 : Number(value) || 0;

export class TrackingError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Writes the productStats and leads documents that the dashboard's Product Stats, Leads and Recent carts read. */
export async function recordStoreTracking(input: Record<string, unknown>) {
  const { productId, event } = input;
  if (typeof productId !== "string" || !productId || productId.length > 150 || productId.includes("/") || typeof event !== "string" || !Object.hasOwn(fields, event)) throw new TrackingError(400, "Invalid tracking event");
  const sessionId = typeof input.sessionId === "string" && token.test(input.sessionId) ? input.sessionId : randomUUID();
  const eventId = typeof input.eventId === "string" && token.test(input.eventId) ? input.eventId : randomUUID();
  const user = input.userInfo && typeof input.userInfo === "object" ? input.userInfo as Record<string, unknown> : {};
  const email = typeof user.email === "string" && user.email.length <= 254 && /^[^\s@/,;<>]+@[^\s@/,;<>]+\.[^\s@/,;<>]+$/.test(user.email) ? user.email.trim().toLowerCase() : "";
  const name = typeof user.name === "string" ? user.name.slice(0, 150) : "";

  const db = adminDb();
  const product = db.collection("products").doc(productId);
  return db.runTransaction(async transaction => {
    const now = Date.now();
    const [productRecord, settings] = await Promise.all([
      transaction.get(product),
      transaction.get(db.collection("settings").doc("tracking")),
    ]);
    if (!productRecord.exists) throw new TrackingError(404, "Product not found");
    const period = millis(settings.data()?.productStatsResetAt);
    const cartPeriod = millis(settings.data()?.cartsResetAt);
    // New periods use new documents: archived source counters are never overwritten.
    const stats = db.collection("productStats").doc(productId + (period ? "__" + period : ""));
    const tracksLead = event === "cart" || (email && event !== "share");
    const lead = db.collection("leads").doc((email || "anonymous_" + sessionId) + "_" + productId + (cartPeriod ? "__" + cartPeriod : ""));
    const previous = (await transaction.get(stats)).data();
    const old = tracksLead ? (await transaction.get(lead)).data() ?? {} : {};

    const receipt = createHash("sha256").update([productId, event, sessionId, eventId, period].join(":")).digest("hex");
    const receipts: string[] = Array.isArray(previous?._recentEvents) ? previous._recentEvents : [];
    if (receipts.includes(receipt)) return { duplicate: true };

    transaction.set(stats, {
      productId, periodStartMs: period, isArchived: false, updatedAt: new Date(now),
      _recentEvents: [...receipts, receipt].slice(-250),
      [fields[event]]: FieldValue.increment(1),
    }, { merge: true });
    if (event === "share") transaction.update(product, { shareCount: FieldValue.increment(1) });
    if (tracksLead) {
      const open = !old.isArchived && !closed.includes(old.status);
      const keepCart = open && old.lastActivity === "cart" && millis(old.lastCartAt || old.updatedAt) >= Math.max(now - 86400000, cartPeriod);
      transaction.set(lead, {
        email, name: name || old.name || "", sessionId, productId, isArchived: false, updatedAt: new Date(now),
        lastActivity: event === "cart" || keepCart ? "cart" : "view",
        status: event !== "cart" && open && old.status === "offered" ? "offered" : "pending",
        ...(event === "cart" ? { lastCartAt: new Date(now) } : {}),
      }, { merge: true });
    }
    return { duplicate: false };
  });
}
