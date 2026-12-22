import { adminDb, hasFirebaseProject } from "@/lib/firebase-admin";
import { normalizeOffers } from "@/lib/storeOffers";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasFirebaseProject()) return Response.json({ isActive: true });
  try {
    const settings = adminDb().collection("settings");
    const [website, offers] = await Promise.all([settings.doc("website").get(), settings.doc("offers").get()]);
    return Response.json({ isActive: website.data()?.isActive ?? true, offers: normalizeOffers(offers.data()) });
  } catch (error) {
    console.error("Website settings unavailable", (error as { code?: string }).code ?? "query-failed");
    return Response.json({ isActive: true }, { status: 503 });
  }
}
