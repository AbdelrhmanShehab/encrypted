import { adminDb, requestIdentity } from "@/lib/firebase-admin";
import { deliveryCityFee, deliveryErrors, egyptPhone } from "@/lib/checkoutValidation";
import { NextRequest } from "next/server";

const headers = { "Cache-Control": "private, no-store" };
const profileFields = ["firstName", "lastName", "address", "city", "apartment", "phone", "secondPhone"] as const;

function readProfile(data: FirebaseFirestore.DocumentData, email: string) {
  return { ...Object.fromEntries(profileFields.map(field => [field, typeof data[field] === "string" ? data[field] : ""])), email };
}

function failure(error: unknown) {
  const status = (error as { status?: number }).status === 401 ? 401 : 500;
  return Response.json({ error: status === 401 ? "Please sign in again." : "Could not load or save your profile." }, { status, headers });
}

export async function GET(req: NextRequest) {
  try {
    const identity = await requestIdentity(req);
    const uid = req.nextUrl.searchParams.get("uid");
    if (uid !== identity.uid) return Response.json(null, { status: 403, headers });
    const snapshot = await adminDb().collection("users").doc(identity.uid).get();
    // Dashboard analytics counts new customers by this date.
    if (!snapshot.exists) {
      await snapshot.ref.create({ email: identity.email, createdAt: new Date() }).catch(() => {});
    }
    return Response.json(readProfile(snapshot.data() ?? {}, identity.email ?? ""), { headers });
  } catch (error) { return failure(error); }
}

export async function POST(req: NextRequest) {
  try {
    const identity = await requestIdentity(req);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return Response.json({ error: "Enter valid profile details." }, { status: 400, headers });
    if (body.uid !== identity.uid) return Response.json(null, { status: 403, headers });
    const fields = deliveryErrors(body);
    if (Object.keys(fields).length) return Response.json({ error: "Check your profile details.", fields }, { status: 400, headers });

    const data = Object.fromEntries(profileFields.map(field => [field, typeof body[field] === "string" ? body[field].trim() : ""]));
    const city = await adminDb().collection("cities").doc(data.city).get();
    if (deliveryCityFee(city.data()) === null) {
      return Response.json({ fields: { city: "Choose an available delivery city." } }, { status: 400, headers });
    }
    data.phone = egyptPhone(data.phone);
    data.secondPhone = egyptPhone(data.secondPhone);

    await adminDb().collection("users").doc(identity.uid).set({ ...data, email: identity.email, updatedAt: new Date() }, { merge: true });
    return Response.json({ success: true, profile: readProfile(data, identity.email ?? "") }, { headers });
  } catch (error) { return failure(error); }
}
