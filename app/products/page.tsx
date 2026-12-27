import type { Metadata } from "next";
import { connection } from "next/server";
import ProductsClient from "./ProductsClient";
import { loadStoreCatalog, loadStoreCategories } from "@/lib/storeCatalog";


export const metadata: Metadata = {
  title: "Shop All Clothing",
  description:
    "Browse independent Egyptian menswear, streetwear, and everyday essentials. Filter by category or sort by new drops and best sellers.",
  openGraph: {
    title: "Shop Menswear | Encrypted",
    description:
      "Browse independent Egyptian menswear, streetwear, and everyday essentials on Encrypted.",
  },
};

export default async function ProductsPage() {
  await connection();
  const [catalog, categories] = await Promise.all([
    loadStoreCatalog(),
    loadStoreCategories().catch(() => []),
  ]);
  return <ProductsClient
    products={catalog.products.filter(product => !product.customizable)}
    categories={categories}
    unavailable={catalog.unavailable}
  />;
}
