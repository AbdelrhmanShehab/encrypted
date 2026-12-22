import { adminDb, requestIdentity } from "@/lib/firebase-admin";
import { validDocumentId } from "@/lib/checkoutValidation";

export async function POST(request: Request) {
  try {
    const identity = await requestIdentity(request);
    const body = await request.json().catch(() => null);
    const comment = typeof body?.comment === "string" ? body.comment.trim() : "";
    const userName = typeof body?.userName === "string" ? body.userName.trim().slice(0, 80) : "";
    const { productId, rating } = body ?? {};
    if (!validDocumentId(productId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || !comment || comment.length > 1000) {
      return Response.json({ error: "Enter a rating and a comment." }, { status: 400 });
    }
    const db = adminDb();
    const product = db.collection("products").doc(productId);
    const saved = await db.runTransaction(async transaction => {
      const snapshot = await transaction.get(product);
      if (!snapshot.exists) return false;
      const { reviewCount, averageRating } = snapshot.data()!;
      const count = Number(reviewCount) || 0, average = Number(averageRating) || 0;
      transaction.create(db.collection("reviews").doc(), {
        productId, userId: identity.uid, userName: userName || "User", rating, comment, createdAt: new Date(),
      });
      transaction.update(product, { reviewCount: count + 1, averageRating: (average * count + rating) / (count + 1) });
      return true;
    });
    return saved ? Response.json({ success: true }) : Response.json({ error: "Product not found." }, { status: 404 });
  } catch (error) {
    if ((error as { status?: number }).status === 401) return Response.json({ error: "Please sign in again." }, { status: 401 });
    console.error("Review could not be saved", (error as { code?: string }).code ?? "write-failed");
    return Response.json({ error: "Could not save your review." }, { status: 500 });
  }
}
