/**
 * GET /api/products
 * Returns the static catalogue (lib/catalog.ts). Swap this for a database query when one exists.
 */
import { getAllProducts } from "@/lib/catalog";

export async function GET() {
  return Response.json({ products: getAllProducts(), categories: [] });
}
