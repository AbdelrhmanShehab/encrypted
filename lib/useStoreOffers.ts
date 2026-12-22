"use client";
import { useEffect, useState } from "react";
import { normalizeOffers } from "./storeOffers";

type Offers = ReturnType<typeof normalizeOffers>;
let request: Promise<Offers | null> | undefined;

/** The offers set in the dashboard, or null until they load. */
export function useStoreOffers() {
  const [offers, setOffers] = useState<Offers | null>(null);
  useEffect(() => {
    let mounted = true;
    request ??= fetch("/api/settings").then(async response => {
      if (!response.ok) throw new Error("Offers unavailable");
      return normalizeOffers((await response.json()).offers);
    }).catch(() => { request = undefined; return null; });
    void request.then(value => { if (mounted) setOffers(value); });
    return () => { mounted = false; };
  }, []);
  return offers;
}
