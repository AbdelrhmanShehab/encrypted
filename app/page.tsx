import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LandingHero from "@/components/home/LandingHero";
import Categories from "@/components/home/Categories";
import Collection from "@/components/home/Collection";
import { loadStoreCatalog, loadStoreCategories } from "@/lib/storeCatalog";
import type { Metadata } from "next";
import Script from "next/script";
import ErrorBoundary from "@/components/ErrorBoundary";
import CatalogRetry from "@/components/home/CatalogRetry";
import BrandSignal from "@/components/home/BrandSignal";
import Services from "@/components/home/Services";
import Newsletter from "@/components/home/Newsletter";
import MobileMask from "@/components/home/MobileMask";
import SleeveStory from "@/components/home/SleeveStory";
import SecretCards from "@/components/home/SecretCards";

export const metadata: Metadata = {
  title: { absolute: "Encrypted | ملابس رجالي بتصميم مصري" },
  description:
    "تسوّق من Encrypted ملابس رجالي بتصميم مصري من القاهرة.",
  openGraph: {
    title: "Encrypted | ملابس رجالي بتصميم مصري",
    description:
      "تسوّق من Encrypted ملابس رجالي بتصميم مصري من القاهرة.",
  },
};

export default async function Home() {
  const [catalog, categories] = await Promise.all([
    loadStoreCatalog(),
    loadStoreCategories().catch(() => []),
  ]);
  const products = catalog.products.filter(product => !product.customizable);
  const { unavailable } = catalog;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Encrypted",
        description:
          "An Egyptian menswear brand: streetwear and everyday essentials.",
        inLanguage: ["ar-EG", "en"],
      },
      {
        "@type": "Organization",
        name: "Encrypted",
        logo: {
          "@type": "ImageObject",
          url: "/encrypted-icon.png",
        },
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Script
        id="home-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header overlay />
      <main className="mainContainer">
        <LandingHero />
        {unavailable && <CatalogRetry />}
        <ErrorBoundary fallback={null}>
          <Collection products={products} />
        </ErrorBoundary>
        <Categories categories={categories} />
        <BrandSignal />
        <SleeveStory />
        <SecretCards />
        <ErrorBoundary fallback={null}>
          <Services />
        </ErrorBoundary>
        <Newsletter />
      </main>
      <MobileMask />
      <Footer />
    </div>
  );
}
