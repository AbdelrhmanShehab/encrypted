"use client";
import { recordVisitorEvent } from "@/lib/visitorJourneyClient";
import { countVisitorAction } from "@/lib/visitorCountsClient";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import type { CartItem } from "@/data/cart";
import { trackEvent } from "@/lib/trackEvent";

type CartContextType = {
  items: CartItem[];
  /** Opens the cart drawer unless `open: false` (used when the customer stays on the current page). */
  addItem: (item: CartItem, options?: { open?: boolean }) => void;
  removeItem: (productId: string, variantId: string, message?: string) => void;
  updateQty: (productId: string, variantId: string, delta: number, message?: string) => void;
  clearCart: () => void;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextType | null>(
  null
);

const STORAGE_KEY = "encrypted_cart";
/** Same product + variant + message = same line (custom hoodies with different messages stay apart). */
const sameLine = (i: CartItem, productId: string, variantId: string, message?: string) =>
  i.productId === productId && i.variantId === variantId && (i.customization?.message || "") === (message || "");

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState<number | null>(null);
  const { lang } = useLanguage();
  const { user } = useAuth();

  useEffect(() => {
    if (notice === null) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  /* LOAD */
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as CartItem[];
      setItems(parsed.map(item => ({
        ...item,
        variantId: item.variantId || `${item.color}-${item.size}`
      })));
    }
  }, []);

  /* SAVE */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    );
  }, [items]);

  /* ADD ITEM (SYNC + FAST) */
  const addItem = (item: CartItem, options?: { open?: boolean }) => {
    setItems(prev => {
      const existing = prev.find(i => sameLine(i, item.productId, item.variantId, item.customization?.message));

      if (existing) {
        return prev.map(i => {
          if (sameLine(i, item.productId, item.variantId, item.customization?.message)) {
            const newQty = i.qty + item.qty;
            const cappedQty =
              item.stock !== undefined
                ? Math.min(newQty, item.stock)
                : newQty;
            return { ...i, qty: cappedQty };
          }
          return i;
        });
      }

      const newItemQty =
        item.stock !== undefined
          ? Math.min(item.qty, item.stock)
          : item.qty;

      return [...prev, { ...item, qty: newItemQty }];
    });

    setNotice(previous => (previous ?? 0) + 1);
    if (options?.open !== false) setIsOpen(true);
    // The only place a cart addition is tracked, so the dashboard counts it once.
    trackEvent(item.productId, "cart", user ? { email: user.email || undefined, name: user.displayName || undefined } : undefined);
    countVisitorAction("add_to_cart");
    recordVisitorEvent("add_to_cart", { productId: item.productId });
  };

  const removeItem = (productId: string, variantId: string, message?: string) => {
    setItems(prev => prev.filter(i => !sameLine(i, productId, variantId, message)));
  };

  const updateQty = (productId: string, variantId: string, delta: number, message?: string) => {
    setItems(prev =>
      prev.map(i => {
        if (sameLine(i, productId, variantId, message)) {
          const newQty = Math.max(1, i.qty + delta);
          const cappedQty =
            i.stock !== undefined ? Math.min(newQty, i.stock) : newQty;
          return { ...i, qty: cappedQty };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    setNotice(null);
    setIsOpen(false);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        subtotal,
        isOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
      <div role="status" className="pointer-events-none fixed bottom-24 inset-x-0 z-[80] flex justify-center px-4 sm:bottom-8">
        {notice !== null && (
          <div key={notice} className="cart-added-toast flex items-center gap-2.5 rounded-xl border border-neon/60 bg-[#101510] px-4 py-3 text-sm font-semibold text-bone shadow-lg">
            <Check size={18} className="text-neon" aria-hidden />
            {lang === "ar" ? "تمت الإضافة للسلة" : "Added to cart"}
          </div>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx)
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  return ctx;
}
