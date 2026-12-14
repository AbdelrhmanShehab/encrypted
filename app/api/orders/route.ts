import { createHash } from "node:crypto";
import { adminDb, requestCheckoutIdentity, requestIdentity } from "@/lib/firebase-admin";
import { createCheckout } from "@/lib/checkoutService";
import { CheckoutError, validDocumentId } from "@/lib/checkoutValidation";
import { sendOrderConfirmationEmail } from "@/lib/email-service";

import { after, NextRequest, NextResponse } from "next/server";
import { recordJourneyEvent, validVisitorSession, VISITOR_COOKIE } from "@/lib/visitorJourney";

const privateHeaders = { "Cache-Control": "private, no-store" };
const guestReference = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const guestCookieName = (id: string) => "guest_order_" + id;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = searchParams.get("id");
  const uid = searchParams.get("uid");
  const notFound = () => NextResponse.json(null, { status: 404, headers: privateHeaders });

  try {
    if (id) {
      if (!validDocumentId(id)) return notFound();
      const identity = await requestCheckoutIdentity(req);
      const reference = /^[a-zA-Z0-9_-]+$/.test(id) ? req.cookies.get(guestCookieName(id))?.value : undefined;
      if (!identity && (!reference || !guestReference.test(reference))) return notFound();

      const db = adminDb();
      const snapshot = await db.collection("orders").doc(id).get();
      const order = snapshot.data();
      if (!order) return notFound();
      if (!identity || order.userId !== identity.uid) {
        if (order.userId || !reference || !guestReference.test(reference)) return notFound();
        const hashedReference = createHash("sha256").update(reference).digest("hex");
        const receipt = await db.collection("checkout_requests").doc(hashedReference).get();
        if (receipt.data()?.orderId !== id) return notFound();
      }

      return NextResponse.json({
        ...order,
        createdAt: order.createdAt?.toMillis?.() ?? order.createdAt,
      }, { headers: privateHeaders });
    }

    if (uid) {
      const identity = await requestIdentity(req);
      if (identity.uid !== uid) return NextResponse.json(null, { status: 403, headers: privateHeaders });
      const snapshot = await adminDb().collection("orders").where("userId", "==", uid).get();
      const orders = snapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, id: doc.id, createdAt: data.createdAt?.toMillis?.() ?? Number(data.createdAt || 0) };
      }).sort((a, b) => b.createdAt - a.createdAt);
      return NextResponse.json(orders, { headers: privateHeaders });
    }

    return NextResponse.json({ error: "UID or ID is required" }, { status: 400, headers: privateHeaders });
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 401) return NextResponse.json(null, { status, headers: privateHeaders });
    console.error("GET /api/orders error:", error);
    return NextResponse.json(null, { status: 500, headers: privateHeaders });
  }
}

export async function POST(req: NextRequest) {
  try {
    const identity = await requestCheckoutIdentity(req);
    const reference = req.headers.get("Idempotency-Key") || "";
    if (!identity && !guestReference.test(reference)) {
      throw new CheckoutError("Refresh checkout and try again. A checkout reference is required.");
    }
    const body = await req.json();
    const result = await createCheckout(adminDb(), body, reference, identity, new Date(), false, false, true);
    if (!result.duplicate) {
      const session = req.cookies.get(VISITOR_COOKIE)?.value;
      if (validVisitorSession(session)) {
        after(() => recordJourneyEvent(session, { kind: "order_placed", orderId: result.orderId, at: Date.now() }).catch(() => {}));
      }
      try { await sendOrderConfirmationEmail(result.order); } catch { console.error("Order confirmation email failed"); }
    }

    const response = NextResponse.json(
      { success: true, orderId: result.orderId, duplicate: result.duplicate },
      { status: result.duplicate ? 200 : 201, headers: privateHeaders }
    );
    if (!identity) {
      response.cookies.set(guestCookieName(result.orderId), reference, {
        httpOnly: true,
        secure: new URL(req.url).protocol === "https:",
        sameSite: "lax",
        path: "/api/orders",
        maxAge: 7 * 24 * 60 * 60,
      });
    }
    return response;
  } catch (error: unknown) {
    const failure = error as { status?: number; message?: string; fields?: Record<string, string> };
    return NextResponse.json({
      error: error instanceof CheckoutError || failure.status === 401
        ? failure.message
        : "Could not place your order. Please retry using the same checkout reference.",
      fields: failure.fields || {},
    }, { status: failure.status || 500, headers: privateHeaders });
  }
}
