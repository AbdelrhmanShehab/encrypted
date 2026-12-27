import { CheckoutError } from "./checkoutValidation";

const PAGE_SIZE = 15;
const fields = ["createdAt", "status", "total", "totals", "items", "delivery", "payment"] as const;

export function customerOrder(order: FirebaseFirestore.DocumentData) {
  const { items, createdAt, delivery, contact, payment, totals, status, total, deliveryDays, coupon } = order;
  return {
    createdAt: createdAt?.toMillis?.() ?? createdAt,
    delivery, contact, payment, totals, status, total, deliveryDays, coupon,
    items: Array.isArray(items) ? items.map(({ cost: _cost, ...item }) => item) : [],
  };
}

/** List the newest orders first. Use the existing customer query while an index is being set up. */
export async function readCustomerOrderPage(db: FirebaseFirestore.Firestore, uid: string, cursor: string | null) {
  const orders = db.collection("orders");
  const ownOrders = orders.where("userId", "==", uid);
  const boundary = cursor ? await orders.doc(cursor).get() : null;
  if (boundary && boundary.data()?.userId !== uid) throw new CheckoutError("Invalid order page.", 400);

  let page: FirebaseFirestore.QueryDocumentSnapshot[];
  try {
    let query = ownOrders.orderBy("createdAt", "desc").select(...fields);
    if (boundary) query = query.startAfter(boundary);
    page = (await query.limit(PAGE_SIZE + 1).get()).docs;
  } catch (error) {
    const failure = error as { code?: string | number; message?: string };
    if (![9, "failed-precondition", "FAILED_PRECONDITION"].includes(failure.code ?? "") || !/index/i.test(failure.message ?? "")) throw error;
    const snapshot = await ownOrders.select(...fields).get();
    const date = (doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const value = doc.get("createdAt");
      return Number(value?.toMillis?.() ?? (typeof value === "string" ? Date.parse(value) : value)) || 0;
    };
    const sorted = snapshot.docs.sort((a, b) => date(b) - date(a) || Buffer.compare(Buffer.from(b.id), Buffer.from(a.id)));
    const offset = boundary ? sorted.findIndex(doc => doc.id === boundary.id) + 1 : 0;
    page = sorted.slice(offset, offset + PAGE_SIZE + 1);
  }

  const visible = page.slice(0, PAGE_SIZE);
  return {
    nextCursor: page.length > PAGE_SIZE ? visible.at(-1)?.id : undefined,
    orders: visible.map(doc => ({ ...customerOrder(doc.data()), id: doc.id })),
  };
}
