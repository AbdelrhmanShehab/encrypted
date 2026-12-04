import type { Product } from "@/data/product";

/**
 * The store's static catalogue. Products live in code (and /public/products) until a database is added —
 * edit this file to change names, prices, colours, sizes, stock or photos. Prices below are samples.
 */
const sizes = ["M", "L", "XL"];
const variants = (id: string, colors: string[]) =>
  colors.flatMap(color => sizes.map(size => ({ id: `${id}-${color}-${size}`.toLowerCase().replace(/\s+/g, "-"), color, size, stock: 10, fit: "true to size" })));

export const PRODUCTS: Product[] = [
  {
    id: "encrypted-hoodie",
    title: "Encrypted Hoodie",
    description: "Black heavyweight hoodie, made to order. Your message is encrypted into 24 binary digits on one sleeve, with the key on the other. Only encrypted can decode it.",
    category: "hoodies",
    brandName: "Encrypted",
    price: 950,
    status: "active",
    isBestSeller: false,
    customizable: true,
    images: ["/sleeves/sleeve-code-green.jpg", "/sleeves/sleeve-code-pink.jpg"],
    colorImages: { "Neon green": "/sleeves/sleeve-code-green.jpg", "Neon pink": "/sleeves/sleeve-code-pink.jpg" },
    variants: variants("encrypted-hoodie", ["Neon green", "Neon pink"]),
  },
  {
    id: "zero-trust-hoodie",
    title: "Zero Trust Hoodie",
    description: "Heavyweight oversized pullover hoodie with the Encrypted wordmark on the chest and the Zero Trust graphic across the back. Washed finish, relaxed fit.",
    category: "hoodies",
    brandName: "Encrypted",
    price: 850,
    status: "active",
    isBestSeller: true,
    images: [
      "/products/hoodie-black-front.jpg", "/products/hoodie-black-back.jpg",
      "/products/hoodie-gray-front.jpg", "/products/hoodie-gray-back.jpg",
      "/products/hoodie-lightgray-front.jpg", "/products/hoodie-lightgray-back.jpg",
    ],
    colorImages: { Black: "/products/hoodie-black-front.jpg", Gray: "/products/hoodie-gray-front.jpg", "Light Gray": "/products/hoodie-lightgray-front.jpg" },
    variants: variants("zero-trust-hoodie", ["Black", "Gray", "Light Gray"]),
  },
  {
    id: "quarter-zip-sweatshirt",
    title: "Handshake Quarter-Zip",
    description: "Oversized quarter-zip sweatshirt in soft fleece. Key icon on the chest and the Encrypted wordmark down the sleeve.",
    category: "sweatshirts",
    brandName: "Encrypted",
    price: 750,
    status: "active",
    isBestSeller: false,
    images: ["/products/quarterzip-burgundy.jpg", "/products/quarterzip-brown.jpg", "/products/quarterzip-cream.jpg"],
    colorImages: { Burgundy: "/products/quarterzip-burgundy.jpg", Brown: "/products/quarterzip-brown.jpg", Cream: "/products/quarterzip-cream.jpg" },
    variants: variants("quarter-zip-sweatshirt", ["Burgundy", "Brown", "Cream"]),
  },
  {
    id: "premium-sweatpants",
    title: "Baseline Sweatpants",
    description: "Relaxed wide-leg sweatpants in heavyweight fleece with a drawstring waist and side pockets.",
    category: "pants",
    brandName: "Encrypted",
    price: 650,
    status: "active",
    isBestSeller: false,
    images: ["/products/sweatpants-black.jpg", "/products/sweatpants-gray.jpg", "/products/sweatpants-brown.jpg"],
    colorImages: { Black: "/products/sweatpants-black.jpg", Gray: "/products/sweatpants-gray.jpg", Brown: "/products/sweatpants-brown.jpg" },
    variants: variants("premium-sweatpants", ["Black", "Gray", "Brown"]),
  },
];

// The made-to-order hoodie is sold from /encrypt, so it stays out of the regular grids and quick-add.
export const getAllProducts = (): Product[] => PRODUCTS.filter(p => p.status === "active" && !p.customizable);
export const ENCRYPTED_HOODIE_ID = "encrypted-hoodie";
export const getProductById = (id: string): Product | null => PRODUCTS.find(p => p.id === id) ?? null;
export const getRelatedProducts = (id: string, limit = 4): Product[] => getAllProducts().filter(p => p.id !== id).slice(0, limit);
export const getProductsByIds = (ids: string[]): Product[] => ids.map(getProductById).filter((p): p is Product => !!p);
