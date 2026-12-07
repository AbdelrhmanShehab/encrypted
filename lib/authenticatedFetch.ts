import { auth } from './firebase';
async function fetchWithIdentity(input: RequestInfo | URL, init: RequestInit, requireAccount: boolean) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user && requireAccount) throw new Error('Please sign in again.');
  const headers = new Headers(init.headers);
  if (user) headers.set('Authorization', 'Bearer ' + await user.getIdToken());
  return fetch(input, { ...init, headers, cache: 'no-store' });
}

export function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  return fetchWithIdentity(input, init, true);
}

export function checkoutFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  return fetchWithIdentity(input, init, false);
}
