import { cache } from "react";
import { unstable_cache } from "next/cache";
import { validDocumentId } from "./checkoutValidation";
import { adminDb, hasFirebaseProject } from "./firebase-admin";
import { ENCRYPTED_HOODIE_ID } from "./checkoutService";
import { normalizeOffers } from "./storeOffers";
import { readFitGuide } from "./fitGuide";
import type { Product, ProductVariant } from "@/data/product";

function publicProduct(id: string, data: FirebaseFirestore.DocumentData): Product | null {
  if (data.isArchived || data.isActive === false || (data.status && data.status !== "active")) return null;
  if (typeof data.title !== "string" || typeof data.price !== "number" || !Number.isFinite(data.price)) return null;
  const variants = (Array.isArray(data.variants) ? data.variants : [])
    .filter((v: ProductVariant) => v && typeof v.id === "string" && typeof v.color === "string" && typeof v.size === "string" && Number.isInteger(v.stock) && v.stock >= 0)
    .map(({ id, color, size, stock, fit, price }: ProductVariant) => ({
      id, color, size, stock,
      ...(typeof fit === "string" ? { fit } : {}),
      ...(typeof price === "number" && Number.isFinite(price) && price >= 0 ? { price } : {}),
    }));
  const colorImages = data.colorImages && typeof data.colorImages === "object" && !Array.isArray(data.colorImages)
    ? Object.fromEntries(Object.entries(data.colorImages).flatMap(([name, url]) =>
      typeof url === "string" && url.trim() ? [[name, url.trim()] as const] : []))
    : {};
  return {
    id,
    title: data.title,
    description: typeof data.description === "string" ? data.description : "",
    category: typeof data.category === "string" ? data.category : "",
    brandName: "Encrypted",
    price: data.price,
    status: "active",
    isBestSeller: data.isBestSeller === true,
    customizable: id === ENCRYPTED_HOODIE_ID || data.customizable === true,
    images: (Array.isArray(data.images) ? data.images : []).filter((image: unknown) => typeof image === "string"),
    ...(Object.keys(colorImages).length ? { colorImages } : {}),
    ...(typeof data.originalPrice === "number" ? { originalPrice: data.originalPrice } : {}),
    ...(Number.isFinite(data.averageRating) && Number.isInteger(data.reviewCount) && data.reviewCount > 0
      ? { averageRating: data.averageRating, reviewCount: data.reviewCount } : {}),
    ...(data.createdAt?.toMillis ? { createdAt: data.createdAt.toMillis() } : {}),
    variants,
  };
}

const readCatalog = unstable_cache(async () => {
  const snapshot = await adminDb().collection("products").get();
  return snapshot.docs.map(doc => publicProduct(doc.id, doc.data())).filter((product): product is Product => product !== null);
}, ["public-store-catalog"], { revalidate: 60 });

export const loadStoreCatalog = cache(async () => {
  if (!hasFirebaseProject()) {
    console.error("Store catalogue unavailable: Firebase project ID is not configured");
    return { products: [], unavailable: true };
  }
  try {
    return {
      products: await readCatalog(),
      unavailable: false,
    };
  } catch (error) {
    console.error("Store catalogue unavailable", (error as { code?: string }).code ?? "query-failed");
    return { products: [], unavailable: true };
  }
});

const readCategories = unstable_cache(async () => {
  const snapshot = await adminDb().collection("categories").get();
  return snapshot.docs.flatMap(doc => {
    const data = doc.data();
    return data.isArchived || typeof data.name !== "string" ? [] : [{
      id: doc.id, // The dashboard saves the category name on products when there is no slug.
      name: data.name, slug: typeof data.slug === "string" && data.slug ? data.slug : data.name,
      ...(typeof data.image === "string" ? { image: data.image } : {}),
    }];
  });
}, ["public-store-categories"], { revalidate: 60 });

export async function loadStoreCategories() {
  return hasFirebaseProject() ? readCategories() : [];
}

const readProduct = unstable_cache(async (id: string) => {
  const snapshot = await adminDb().collection("products").doc(id).get();
  const data = snapshot.data();
  if (!data) return null;
  const product = publicProduct(snapshot.id, data);
  if (!product) return null;
  const fitGuide = readFitGuide(data.fitGuide, product.variants.map(variant => variant.size));
  return fitGuide.length ? { ...product, fitGuide } : product;
}, ["public-store-product"], { revalidate: 60 });

export const loadStoreProduct = cache(async (id: string) => {
  if (!hasFirebaseProject() || !validDocumentId(id)) return null;
  return readProduct(id);
});

const readRelatedProducts = unstable_cache(async (category: string) => {
  const snapshot = await adminDb().collection("products").where("category", "==", category).limit(12).get();
  return snapshot.docs.flatMap(doc => {
    const product = publicProduct(doc.id, doc.data());
    return product && !product.customizable ? [product] : [];
  });
}, ["public-related-products"], { revalidate: 60 });

export async function loadRelatedProducts(category: string, id: string) {
  if (!category || !hasFirebaseProject()) return [];
  return (await readRelatedProducts(category)).filter(product => product.id !== id).slice(0, 4);
}

const readOffers = unstable_cache(async () => {
  const data = (await adminDb().collection("settings").doc("offers").get()).data();
  return normalizeOffers(data);
}, ["public-store-offers"], { revalidate: 15 });

/** Free shipping, review reward and sale banner, as set in the dashboard. */
export async function loadStoreOffers() {
  if (!hasFirebaseProject()) return normalizeOffers(null);
  try {
    return await readOffers();
  } catch (error) {
    console.error("Store offers unavailable", (error as { code?: string }).code ?? "query-failed");
    return normalizeOffers(null);
  }
}

/** Homepage sections switched on or off in the dashboard. A section is visible unless it was hidden. */
export async function loadHomeSections(): Promise<Record<string, boolean>> {
  if (!hasFirebaseProject()) return {};
  try {
    const snapshot = await adminDb().collection("settings").doc("homepage").get();
    return snapshot.data()?.sections ?? {};
  } catch (error) {
    console.error("Homepage sections unavailable", (error as { code?: string }).code ?? "query-failed");
    return {};
  }
}
