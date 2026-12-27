import { adminDb } from "@/lib/firebase-admin";
import { validDocumentId } from "@/lib/checkoutValidation";
import type { NextRequest } from "next/server";
import { unstable_cache } from "next/cache";

const readReviews = unstable_cache(async (productId: string) => {
  const snapshot = await adminDb().collection("reviews").where("productId", "==", productId)
    .select("userName", "rating", "comment", "createdAt").get();
  return snapshot.docs.map(doc => {
    const { userName, rating, comment, createdAt } = doc.data();
    return { id: doc.id, productId, userName, rating, comment, createdAt: createdAt?.toMillis?.() ?? 0 };
  }).sort((a, b) => b.createdAt - a.createdAt);
}, ["public-product-reviews"], { revalidate: 60 });

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId");
  if (!productId || !validDocumentId(productId)) return Response.json({ error: "productId is required" }, { status: 400 });
  try {
    return Response.json(await readReviews(productId), { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
  } catch (error) {
    console.error("Reviews unavailable", (error as { code?: string }).code ?? "query-failed");
    return Response.json([], { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
