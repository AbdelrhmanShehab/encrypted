import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/home/Hero";
import MobileLanding from "@/components/home/MobileLanding";
import Collection from "@/components/home/Collection";
import { getAllProducts } from "@/lib/catalog";
import { Product } from "@/data/product";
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
  title: { absolute: "Encrypted | Menswear, decoded." },
  description:
    "Shop Encrypted: Egyptian menswear, streetwear and everyday essentials designed in Cairo.",
  openGraph: {
    title: "Encrypted | Menswear, decoded.",
    description:
      "Shop Encrypted: Egyptian menswear, streetwear and everyday essentials designed in Cairo.",
  },
};

export default function Home() {
  // Product-first storefront: the catalogue is static (lib/catalog.ts) until a database is added.
  const products: Product[] = getAllProducts();
  const unavailable = false;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Encrypted",
        description:
          "An Egyptian menswear brand: streetwear and everyday essentials.",
        inLanguage: "en-US",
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
      <Header />
      <MobileLanding products={products.slice(0, 4)} />
      <ErrorBoundary fallback={null}>
        <Hero products={products.slice(0, 4)} />
      </ErrorBoundary>
      <BrandSignal />
      <SleeveStory />
      <SecretCards />
      <main className="mainContainer">
        {unavailable && <CatalogRetry />}
        <ErrorBoundary fallback={null}>
          <Collection products={products} />
        </ErrorBoundary>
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
