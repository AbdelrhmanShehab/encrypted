import { adminDb, hasFirebaseProject } from "@/lib/firebase-admin";

export async function GET() {
  if (!hasFirebaseProject()) return Response.json([]);
  try {
    const cities = await adminDb().collection("cities").get();
    return Response.json(cities.docs.flatMap(city => {
      const { fee, isActive } = city.data();
      return isActive === false || typeof fee !== "number" || !Number.isFinite(fee) || fee < 0
        ? []
        : [{ id: city.id, fee }];
    }));
  } catch {
    return Response.json({ error: "Delivery cities are unavailable" }, { status: 503 });
  }
}
