import { adminDb } from "@/lib/firebase-admin";
import { validDocumentId } from "@/lib/checkoutValidation";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId");
  if (!validDocumentId(productId)) return Response.json({ error: "productId is required" }, { status: 400 });
  try {
    const snapshot = await adminDb().collection("reviews").where("productId", "==", productId).get();
    const reviews = snapshot.docs.map(doc => {
      const { userName, rating, comment, createdAt } = doc.data();
      return { id: doc.id, productId, userName, rating, comment, createdAt: createdAt?.toMillis?.() ?? 0 };
    });
    return Response.json(reviews.sort((a, b) => b.createdAt - a.createdAt));
  } catch (error) {
    console.error("Reviews unavailable", (error as { code?: string }).code ?? "query-failed");
    return Response.json([], { status: 503 });
  }
}
