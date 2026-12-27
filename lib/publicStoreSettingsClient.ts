type PublicStoreSettings = { isActive?: boolean; offers?: unknown };
let entry: { expiresAt: number; request: Promise<PublicStoreSettings> } | undefined;

export function fetchPublicStoreSettings() {
  if (entry && Date.now() < entry.expiresAt) return entry.request;
  const next = {
    expiresAt: Infinity,
    request: fetch("/api/settings").then(async response => {
      if (!response.ok) throw new Error("Store settings unavailable");
      const settings: PublicStoreSettings = await response.json();
      next.expiresAt = Date.now() + 15000;
      return settings;
    }).catch(error => {
      if (entry === next) entry = undefined;
      throw error;
    }),
  };
  entry = next;
  return next.request;
}
