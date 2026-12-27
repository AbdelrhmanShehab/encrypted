const DRAFT_KEY = "checkout_draft_v2";
const REFERENCE_KEY = "checkout_reference_v2";
export const CHECKOUT_DRAFT_TTL = 30 * 60 * 1000;
const keys = { draft: DRAFT_KEY, reference: REFERENCE_KEY };
type Entry = keyof typeof keys;

export function readCheckoutValue<T>(kind: Entry, owner: string): T | undefined {
  const key = keys[kind];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (saved?.owner === owner && Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now()) {
      return saved.value;
    }
  } catch { /* Storage may be blocked or corrupt. */ }
  try { sessionStorage.removeItem(key); } catch {}
}

export function writeCheckoutValue<T>(kind: Entry, owner: string, value: T) {
  try {
    sessionStorage.setItem(keys[kind], JSON.stringify({ owner, expiresAt: Date.now() + CHECKOUT_DRAFT_TTL, value }));
  } catch { /* Checkout also works without browser storage. */ }
}

export function clearCheckoutStorage() {
  try { sessionStorage.removeItem(DRAFT_KEY); sessionStorage.removeItem(REFERENCE_KEY); } catch {}
}

export function syncCheckoutStorage(owner: string) {
  try { localStorage.removeItem("checkout_order"); } catch {}
  try { sessionStorage.removeItem("checkout_request"); } catch {}
  readCheckoutValue("draft", owner);
  readCheckoutValue("reference", owner);
}
