import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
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
      <Header />
      <main className="mainContainer">
        <section className="site-container pt-4 md:pt-8" aria-label="Encrypted collection">
          <div className="grid overflow-hidden rounded-lg border border-white/10 bg-ink md:grid-cols-[1.5fr_1fr]">
            <div className="relative aspect-[4/5] md:aspect-[4/3]">
              <Image
                src="/collection-banner.webp"
                alt="Three models in burgundy and black Encrypted streetwear"
                fill
                preload
                sizes="(min-width: 1536px) 825px, (min-width: 768px) 60vw, 100vw"
                className="object-cover object-[center_57%]"
              />
            </div>
            <div className="grid place-items-center px-4 py-5 md:p-8">
              <Link
                href={categories.length ? "#styles" : "/products"}
                className="w-full rounded-md bg-[#00f23a] px-6 py-3.5 text-center font-semibold text-black transition-colors hover:bg-[#76ff86] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00f23a] md:w-auto"
              >
                <T en="Shop the Collection" ar="تسوّق المجموعة" />
              </Link>
            </div>
          </div>
        </section>
        <Categories categories={categories} />
        {unavailable && <CatalogRetry />}
        <ErrorBoundary fallback={null}>
          <Collection products={products} />
        </ErrorBoundary>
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
