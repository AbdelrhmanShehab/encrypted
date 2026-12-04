import { adminDb } from "@/lib/firebase-admin";
import { decodeSleeve, SleeveCodeError } from "@/lib/sleeveCode";

// Best-effort per-IP throttle (per server instance); the per-code lock in Firestore is the real guard.
const hits = new Map<string, { count: number; reset: number }>();
const LIMIT = 30, WINDOW = 60_000;
function throttled(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) { hits.set(ip, { count: 1, reset: now + WINDOW }); return false; }
  entry.count += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  return entry.count > LIMIT;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (throttled(ip)) return Response.json({ error: "Too many tries. Wait a minute and try again." }, { status: 429 });
  try {
    const body = await req.json().catch(() => ({}));
    const { message } = await decodeSleeve(adminDb(), { bits: body?.bits, key: body?.key });
    return Response.json({ message });
  } catch (error) {
    if (error instanceof SleeveCodeError) return Response.json({ error: error.message }, { status: error.status });
    console.error("POST /api/sleeve/decode failed:", error);
    return Response.json({ error: "Decoding is unavailable right now. Try again soon." }, { status: 500 });
  }
}
