import { adminDb, hasFirebaseProject } from "@/lib/firebase-admin";
import { normalizeOffers } from "@/lib/storeOffers";
import { unstable_cache } from "next/cache";

const readSettings = unstable_cache(async () => {
  const settings = adminDb().collection("settings");
  const [website, offers] = await Promise.all([settings.doc("website").get(), settings.doc("offers").get()]);
  return { isActive: website.data()?.isActive ?? true, offers: normalizeOffers(offers.data()) };
}, ["public-website-settings"], { revalidate: 15 });

export async function GET() {
  if (!hasFirebaseProject()) return Response.json({ isActive: true });
  try {
    return Response.json(await readSettings(), { headers: { "Cache-Control": "public, max-age=0, s-maxage=10" } });
  } catch (error) {
    console.error("Website settings unavailable", (error as { code?: string }).code ?? "query-failed");
    return Response.json({ isActive: true }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
