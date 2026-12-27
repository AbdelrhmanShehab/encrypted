import { loadStoreCatalog, loadStoreCategories } from "@/lib/storeCatalog";

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("ids");
  const [catalog, categories] = await Promise.all([loadStoreCatalog(), loadStoreCategories().catch(() => null)]);
  const selectedIds = ids ? new Set(ids.split(",")) : null;
  const products = catalog.products.filter(product => !product.customizable && (!selectedIds || selectedIds.has(product.id)));
  return Response.json({ products, categories: categories ?? [] }, {
    status: catalog.unavailable ? 503 : 200,
    headers: { "Cache-Control": catalog.unavailable || !categories || ids ? "no-store" : "public, max-age=0, s-maxage=30" },
  });
}
