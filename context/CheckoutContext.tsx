"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CHECKOUT_DRAFT_TTL, clearCheckoutStorage, readCheckoutValue, writeCheckoutValue } from "@/lib/checkoutDraft";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { CheckoutOrder } from "../data/checkout";
import { checkoutFetch } from '@/lib/authenticatedFetch';
import { checkoutErrors } from '@/lib/checkoutValidation';

type Quote = { totals: { subtotal: number; shipping: number; discount: number; total: number }; payment: { depositAmount: number; depositType: "none" | "deposit" | "full" } };

type Errors = Record<string, string | undefined>;

const initialOrder: CheckoutOrder = {
  items: [],
  contact: { email: "" },
  delivery: {
    address: "",
    phone: "",
    firstName: "",
    lastName: "",
    city: "",
    apartment: "",
    secondPhone: "",
  },
  payment: "cod",
};

const CheckoutContext = createContext<{
  order: CheckoutOrder;
  setOrder: React.Dispatch<React.SetStateAction<CheckoutOrder>>;
  errors: Errors;
  setErrors: React.Dispatch<React.SetStateAction<Errors>>;
  shippingFee: number;
  setShippingFee: React.Dispatch<React.SetStateAction<number>>;
  quote: Quote | null;
  quoteError: string;
  quoteLoading: boolean;
  refreshQuote: () => void;
  checkoutOwner: string;
  clearCheckoutDraft: () => void;
} | null>(null);

export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <main aria-busy="true" className="min-h-[50vh]" />;
  const owner = user ? "user:" + user.uid : "guest";
  return <ScopedCheckout key={owner} owner={owner}>{children}</ScopedCheckout>;
}

function ScopedCheckout({ owner, children }: { owner: string; children: React.ReactNode }) {
  const [order, setOrder] = useState<CheckoutOrder>(() => readCheckoutValue<CheckoutOrder>("draft", owner) ?? initialOrder);
  const completed = useRef(false);
  const clearCheckoutDraft = () => {
    completed.current = true;
    clearCheckoutStorage();
  };

  const [errors, setErrors] = useState<Errors>({});
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [quoted, setQuoted] = useState<{ key: string; data: Quote } | null>(null);
  const [quoteError, setQuoteError] = useState('');
  const [quoteLoading, setQuoteLoading] = useState(false);
  const pathname = usePathname();
  const [quoteRevision, setQuoteRevision] = useState(0);
  const refreshQuote = () => setQuoteRevision(previous => previous + 1);
  const quoteBody = JSON.stringify(order);
  const quoteKey = pathname + ":" + quoteRevision + ":" + quoteBody;
  const quote = quoted?.key === quoteKey ? quoted.data : null;
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setQuoteError('');
    if (Object.keys(checkoutErrors(order)).length) { setQuoteLoading(false); return; }
    const load = async () => {
      setQuoteLoading(true);
      try {
        const response = await checkoutFetch('/api/checkout/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: quoteBody, signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not validate checkout.');
        if (active) { setQuoted({ key: quoteKey, data }); setShippingFee(data.totals.shipping); setQuoteError(''); }
      } catch (error: unknown) { if (active) { setQuoted(null); setQuoteError(error instanceof Error ? error.message : 'Could not validate checkout.'); } }
      finally { if (active) setQuoteLoading(false); }
    };
    const timer = setTimeout(load, 300);
    return () => { active = false; controller.abort(); clearTimeout(timer); };
  // quoteKey includes every checkout field, including cart and promo changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey]);

  useEffect(() => {
    if (completed.current) return;
    writeCheckoutValue("draft", owner, order);
    const timer = setTimeout(clearCheckoutStorage, CHECKOUT_DRAFT_TTL);
    return () => clearTimeout(timer);
  }, [order, owner]);

  return (
    <CheckoutContext.Provider
      value={{ order, setOrder, errors, setErrors, shippingFee, setShippingFee, quote, quoteError, quoteLoading, refreshQuote, checkoutOwner: owner, clearCheckoutDraft }}
    >
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) {
    throw new Error("useCheckout must be used inside CheckoutProvider");
  }
  return ctx;
}
