import "./globals.css";
import { CartProvider } from "../context/CartContext";
import { CartSidebar } from "../components/CardSiderbar";
import { AuthProvider } from "../context/AuthContext";
import { FavoritesProvider } from "../context/FavoritesContext";
import { StoreOffersProvider } from "../context/StoreOffersContext";
import { loadStoreOffers } from "@/lib/storeCatalog";
import { LanguageProvider } from "../context/LanguageContext";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, resolveLanguage } from "@/lib/language";
import ScrollToTop from "../components/ScrollToTop";
import { Suspense } from "react";
import MaintenanceGuard from "../components/MaintenanceGuard";
import ErrorBoundary from "../components/ErrorBoundary";
import VisitorAnalytics, { VisitorReplayBoundary } from "../components/VisitorAnalytics";

export const metadata: Metadata = {
  title: {
    default: "Encrypted | Egyptian Menswear",
    template: "%s | Encrypted",
  },
  description:
    "Shop Egyptian menswear, streetwear, and everyday essentials from Encrypted in Cairo.",
  keywords: [
    "Encrypted",
    "Encrypted menswear",
    "Egyptian men's clothing",
    "Egyptian menswear brand",
    "streetwear Egypt",
    "men's clothing online",
    "shop men's fashion online",
  ],
  authors: [{ name: "Encrypted" }],
  creator: "Encrypted",
  publisher: "Encrypted",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    siteName: "Encrypted",
    title: "Encrypted | Egyptian Menswear",
    description:
      "Egyptian menswear, streetwear and everyday essentials from Encrypted.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Encrypted",
    description:
      "Egyptian menswear, streetwear and everyday essentials from Encrypted.",
    creator: "Encrypted",
  },
  category: "fashion",
};

export const viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cookieStore, offers] = await Promise.all([cookies(), loadStoreOffers()]);
  const lang = resolveLanguage(cookieStore.get(LANG_COOKIE)?.value);
  return (
  <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
    <head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Manrope:wght@400;500;600;700;800&family=VT323&display=swap" />
  </head>
    <body className="font-body">
        <ErrorBoundary>
          <StoreOffersProvider offers={offers}>
          <LanguageProvider initialLang={lang}>
            <AuthProvider>
              <FavoritesProvider>
                <CartProvider>
                  <Suspense fallback={null}>
                    <ScrollToTop />
                  </Suspense>
                  <MaintenanceGuard>
                    <VisitorReplayBoundary>{children}</VisitorReplayBoundary>
                  </MaintenanceGuard>
                  <div data-clarity-mask=""><CartSidebar /></div>
                  <VisitorAnalytics />
                </CartProvider>
              </FavoritesProvider>
            </AuthProvider>
          </LanguageProvider>
          </StoreOffersProvider>
        </ErrorBoundary>
      </body>
    </html >
  );
}

