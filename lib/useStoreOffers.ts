"use client";
import { useEffect, useState } from "react";
import { normalizeOffers } from "./storeOffers";
import { useInitialStoreOffers } from "@/context/StoreOffersContext";
import type { StoreOffers } from "@/context/StoreOffersContext";
import { fetchPublicStoreSettings } from "./publicStoreSettingsClient";

/** The offers set in the dashboard, or null until they load. */
export function useStoreOffers() {
  const [offers, setOffers] = useState<StoreOffers | null>(useInitialStoreOffers());
  useEffect(() => {
    let mounted = true;
    void fetchPublicStoreSettings()
      .then(settings => { if (mounted) setOffers(normalizeOffers(settings.offers)); })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);
  return offers;
}
