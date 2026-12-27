import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import EncryptClient from "./EncryptClient";
import { ENCRYPTED_HOODIE_ID } from "@/lib/checkoutService";
import { loadStoreProduct } from "@/lib/storeCatalog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import T from "@/components/T";

export const metadata: Metadata = {
  title: "Customize Your Hoodie",
  description: "Write your message, pick neon green or neon pink thread, and see it encrypted onto the sleeves of a black Encrypted hoodie. Only encrypted can decode it.",
};

export default async function EncryptPage() {
  await connection();
  const product = await loadStoreProduct(ENCRYPTED_HOODIE_ID).catch(() => null);
  if (!product) return <div className="page-shell"><Header /><main className="site-container flex-1 py-12"><T en="The custom hoodie is currently unavailable." ar="الهودي المخصص غير متاح حاليًا." /></main><Footer /></div>;
  return <Suspense fallback={null}><EncryptClient product={product} /></Suspense>;
}
