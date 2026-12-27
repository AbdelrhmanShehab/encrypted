import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LandingHero from "@/components/home/LandingHero";
import IntroSplash from "@/components/home/IntroSplash";
import Categories from "@/components/home/Categories";
import Collection from "@/components/home/Collection";
import { highestDiscount } from "@/lib/storeOffers";
import ReviewReward from "@/components/ReviewReward";
import { loadStoreOffers, loadHomeSections, loadStoreCatalog, loadStoreCategories } from "@/lib/storeCatalog";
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
  title: { absolute: "Encrypted | Egyptian Menswear" },
  description:
    "Shop Egyptian menswear and streetwear from Encrypted in Cairo.",
  openGraph: {
    title: "Encrypted | Egyptian Menswear",
    description:
      "Shop Egyptian menswear and streetwear from Encrypted in Cairo.",
  },
};

export default async function Home() {
  const [catalog, categories, sections, offers] = await Promise.all([
    loadStoreCatalog(),
    loadStoreCategories().catch(() => []),
    loadHomeSections(),
    loadStoreOffers(),
  ]);
  const products = catalog.products.filter(product => !product.customizable);
  const picturedCategories = categories.map(category => {
    if (category.image) return category;
    const keys = new Set([category.id, category.slug, category.name].map(value => value.trim().toLowerCase()));
    const product = products.find(item => keys.has(item.category.trim().toLowerCase()) && (item.images.length || item.colorImages));
    return { ...category, image: product?.images[0] || Object.values(product?.colorImages ?? {})[0] };
  });
  const { unavailable } = catalog;
  // Never promise more than the best discount a customer can really find in the store.
  const sale = offers.saleBanner.enabled ? Math.min(offers.saleBanner.percent, highestDiscount(catalog.products)) : 0;
  // IDs match src/utils/home-sections.js in the dashboard.
  const show = (id: string) => sections[id] !== false;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Encrypted",
        description:
          "An Egyptian menswear brand: streetwear and everyday essentials.",
        inLanguage: ["en", "ar-EG"],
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
      <IntroSplash />
      <Header overlay />
      <main className="mainContainer">
        {show("hero") && <LandingHero sale={sale} />}
        {unavailable && <CatalogRetry />}
        {show("categories") && <Categories categories={picturedCategories} />}
        {show("collection") && <ErrorBoundary fallback={null}>
          <Collection products={products} />
        </ErrorBoundary>}
        {show("brandSignal") && <BrandSignal />}
        {show("sleeveStory") && <SleeveStory />}
        {show("secretCards") && <SecretCards />}
        {show("services") && <ErrorBoundary fallback={null}>
          <Services />
        </ErrorBoundary>}
        <div className="site-container py-8"><ReviewReward /></div>
        {show("newsletter") && <Newsletter />}
      </main>
      <MobileMask />
      <Footer />
    </div>
  );
}
