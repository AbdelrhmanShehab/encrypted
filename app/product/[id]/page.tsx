import type { Metadata } from "next";
import { loadStoreCatalog } from "@/lib/storeCatalog";
import ProductClient from "./ProductClient";
import { Product } from "@/data/product";
import { notFound, redirect } from "next/navigation";

/* ──────────────────────────────────────────
   generateMetadata — runs at build / request time on the server.
   Fetches the product from Firestore REST API and builds
   per-product Open Graph + Twitter cards + JSON-LD.
   Next.js 15+ Params are a Promise.
────────────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { products } = await loadStoreCatalog();
  const product = products.find(item => item.id === id);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = product.title as string;
  const description =
    (product.description as string)?.slice(0, 155) ||
    `Shop ${title} from independent menswear labels on Encrypted. Discover local fashion from Egypt.`;
  const images = (product.images as string[]) ?? [];
  const ogImage = images[0] ?? "/encrypted-mask-hero.png";

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title: `${title} | Encrypted`,
      description,
      images: [
        {
          url: ogImage,
          width: 800,
          height: 1067,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Encrypted`,
      description,
      images: [ogImage],
    },
  };
}

/* ──────────────────────────────────────────
   Page — passes product and related products to client component.
────────────────────────────────────────── */
export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch both product and related products in parallel
  const { products } = await loadStoreCatalog();
  const product = products.find(item => item.id === id);

  if (!product) {
    notFound();
  }
  // The encrypted hoodie needs a message, so it is bought from the customizer.
  if (product.customizable) redirect("/encrypt");

  const relatedProducts = products.filter(item => item.id !== id && !item.customizable).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || "",
    image: (product.images as string[]) ?? [],
    brand: {
      "@type": "Brand",
      name: product.brandName || "Encrypted",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      availability:
        product.status === "active"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Encrypted",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProductClient key={product.id} product={product as Product} relatedProducts={relatedProducts as Product[]} />
    </>
  );
}
