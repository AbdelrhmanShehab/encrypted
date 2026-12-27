import { adminDb, requestCheckoutIdentity } from "@/lib/firebase-admin";

/** Presence for the dashboard's "Live visitors". The email comes from the verified account, never from the body. */
export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_LIVE_PRESENCE_ENABLED === "false") return new Response(null, { status: 204 });
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  const sessionId = body?.sessionId, path = body?.path;
  if (typeof sessionId !== "string" || !/^[a-zA-Z0-9-]{16,64}$/.test(sessionId) ||
      typeof path !== "string" || !path.startsWith("/") || path.length > 200) {
    return new Response(null, { status: 400 });
  }
  try {
    const identity = await requestCheckoutIdentity(request).catch(() => null);
    const now = Date.now();
    await adminDb().collection("activePresence").doc(sessionId).set({
      sessionId, path,
      email: identity?.email || "Anonymous",
      uid: identity?.uid || null,
      lastActive: new Date(now),
      expiresAt: new Date(now + 24 * 60 * 60 * 1000),
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
