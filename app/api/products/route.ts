import { loadStoreCatalog, loadStoreCategories } from "@/lib/storeCatalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("ids");
  const [catalog, categories] = await Promise.all([loadStoreCatalog(), loadStoreCategories().catch(() => [])]);
  const selectedIds = ids ? new Set(ids.split(",")) : null;
  const products = catalog.products.filter(product => !product.customizable && (!selectedIds || selectedIds.has(product.id)));
  return Response.json({ products, categories }, { status: catalog.unavailable ? 503 : 200, headers: { "Cache-Control": "no-store" } });
}
