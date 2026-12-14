import { randomInt } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

const events = new Set(["page_view", "product_view", "add_to_cart", "checkout_started"]);
const dayMs = 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 64) {
    return new Response(null, { status: 413 });
  }
  const event = await request.text();
  if (event.length > 64 || !events.has(event)) return new Response(null, { status: 400 });
  const day = Math.floor(Date.now() / dayMs);
  try {
    await adminDb().collection("visitorDailyCounts").doc(day + "_" + randomInt(8)).set({
      day,
      [event]: FieldValue.increment(1),
      expiresAt: new Date((day + 31) * dayMs),
    }, { merge: true });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
