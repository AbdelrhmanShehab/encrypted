import { authenticatedFetch } from "./authenticatedFetch";
import { auth } from "./firebase";

type CustomerProfile = {
  firstName: string;
  lastName: string;
  phone: string;
  secondPhone: string;
  address: string;
  apartment: string;
  city: string;
  email: string;
};

let cached: { uid: string; expiresAt: number; request: Promise<CustomerProfile> } | undefined;

/** This cache is browser memory only and belongs to the currently signed-in user. */
export function readCustomerProfile(uid: string, forceRefresh = false): Promise<CustomerProfile> {
  if (auth.currentUser?.uid !== uid) return Promise.reject(new Error("Please sign in again."));
  if (cached?.uid === uid && (cached.expiresAt === Infinity || (!forceRefresh && cached.expiresAt > Date.now()))) {
    return cached.request;
  }
  const entry = {
    uid,
    expiresAt: Infinity,
    request: authenticatedFetch("/api/user-data?uid=" + encodeURIComponent(uid)).then(async response => {
      if (!response.ok) throw new Error("Could not load profile");
      const profile: CustomerProfile = await response.json();
      if (auth.currentUser?.uid !== uid) throw new Error("Account changed.");
      entry.expiresAt = Date.now() + 30000;
      return profile;
    }).catch(error => {
      if (cached === entry) cached = undefined;
      throw error;
    }),
  };
  cached = entry;
  return entry.request;
}

export function invalidateCustomerProfile(uid?: string) {
  if (!uid || cached?.uid === uid) cached = undefined;
}
