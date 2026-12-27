"use client";
import { useEffect, useState } from "react";
import { normalizeOffers } from "./storeOffers";
import { fetchPublicStoreSettings } from "./publicStoreSettingsClient";

type Offers = ReturnType<typeof normalizeOffers>;

/** The offers set in the dashboard, or null until they load. */
export function useStoreOffers() {
  const [offers, setOffers] = useState<Offers | null>(null);
  useEffect(() => {
    let mounted = true;
    void fetchPublicStoreSettings()
      .then(settings => { if (mounted) setOffers(normalizeOffers(settings.offers)); })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);
  return offers;
}
