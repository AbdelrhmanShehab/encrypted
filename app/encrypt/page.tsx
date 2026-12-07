import type { Metadata } from "next";
import { Suspense } from "react";
import EncryptClient from "./EncryptClient";
import { ENCRYPTED_HOODIE_ID } from "@/lib/checkoutService";
import { loadStoreCatalog } from "@/lib/storeCatalog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import T from "@/components/T";

export const metadata: Metadata = {
  title: "تخصيص الهودي",
  description: "Write your message, pick neon green or neon pink thread, and see it encrypted onto the sleeves of a black Encrypted hoodie. Only encrypted can decode it.",
};

export const dynamic = "force-dynamic";

export default async function EncryptPage() {
  const { products } = await loadStoreCatalog();
  const product = products.find(item => item.id === ENCRYPTED_HOODIE_ID);
  if (!product) return <div className="page-shell"><Header /><main className="site-container flex-1 py-12"><T en="The custom hoodie is currently unavailable." ar="الهودي المخصص غير متاح حاليًا." /></main><Footer /></div>;
  return <Suspense fallback={null}><EncryptClient product={product} /></Suspense>;
}
