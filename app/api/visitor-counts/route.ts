import { randomInt } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

const events = new Set(["page_view", "product_view", "add_to_cart", "checkout_started"]);
const dayMs = 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 256) {
    return new Response(null, { status: 413 });
  }
  const body = await request.text();
  if (body.length > 256) return new Response(null, { status: 413 });
  let counts: Record<string, number>;
  try { counts = events.has(body) ? { [body]: 1 } : JSON.parse(body); }
  catch { return new Response(null, { status: 400 }); }
  if (!counts || typeof counts !== "object" || Array.isArray(counts)) return new Response(null, { status: 400 });
  const entries = Object.entries(counts);
  if (!entries.length || entries.some(([event, count]) => !events.has(event) || !Number.isInteger(count) || count < 1 || count > 20)) {
    return new Response(null, { status: 400 });
  }
  const day = Math.floor(Date.now() / dayMs);
  try {
    await adminDb().collection("visitorDailyCounts").doc(day + "_" + randomInt(8)).set({
      day,
      ...Object.fromEntries(entries.map(([event, count]) => [event, FieldValue.increment(count)])),
      expiresAt: new Date((day + 31) * dayMs),
    }, { merge: true });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
