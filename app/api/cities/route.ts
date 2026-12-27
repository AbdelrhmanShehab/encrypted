import { adminDb, hasFirebaseProject } from "@/lib/firebase-admin";
import { deliveryCityFee } from "@/lib/checkoutValidation";
import { unstable_cache } from "next/cache";

const readCities = unstable_cache(async () => {
  const cities = await adminDb().collection("cities").get();
  return cities.docs.flatMap(city => {
    const fee = deliveryCityFee(city.data());
    return fee === null ? [] : [{ id: city.id, fee }];
  });
}, ["public-delivery-cities"], { revalidate: 60 });

export async function GET() {
  if (!hasFirebaseProject()) return Response.json([]);
  try {
    return Response.json(await readCities(), { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
  } catch {
    return Response.json({ error: "Delivery cities are unavailable" }, { status: 503 });
  }
}
