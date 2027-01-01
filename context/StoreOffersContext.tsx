"use client";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { normalizeOffers } from "@/lib/storeOffers";

export type StoreOffers = ReturnType<typeof normalizeOffers>;

const StoreOffersContext = createContext<StoreOffers | null>(null);

/** Gives the page the offers it was rendered with, so they show at once instead of popping in. */
export function StoreOffersProvider({ offers, children }: { offers: StoreOffers; children: ReactNode }) {
  return <StoreOffersContext.Provider value={offers}>{children}</StoreOffersContext.Provider>;
}

export const useInitialStoreOffers = () => useContext(StoreOffersContext);
