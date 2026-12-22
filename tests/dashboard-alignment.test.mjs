import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';
import { validDocumentId } from '../lib/checkoutValidation.js';

async function load(file, mocks) {
  const { outputText } = ts.transpileModule(await readFile(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  const module = new SourceTextModule(outputText);
  await module.link(name => {
    assert.ok(mocks[name], name);
    return new SyntheticModule(Object.keys(mocks[name]), function () { for (const [key, value] of Object.entries(mocks[name])) this.setExport(key, value); });
  });
  await module.evaluate();
  return module.namespace;
}

test('analytics is on without asking, and stays off for a visitor who turned it off', async t => {
  const store = new Map();
  Object.assign(globalThis, { localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }, document: { cookie: '' }, location: { protocol: 'https:' } });
  t.after(() => { for (const key of ['localStorage', 'document', 'location']) delete globalThis[key]; });
  const client = await load('../lib/visitorJourneyClient.ts', { './browserUuid': { browserUuid: () => 'session-1' } });
  assert.equal(client.analyticsEnabled(), true);
  assert.equal(client.visitorSession(), 'session-1');
  client.saveAnalyticsChoice(false);
  assert.equal(client.analyticsEnabled(), false);
  assert.equal(client.visitorSession(), '');
});

test('a review uses the signed-in account and leaves the other product fields alone', async () => {
  const values = new Map([['products/p', { title: 'Hoodie', price: 900, reviewCount: 1, averageRating: 5 }]]);
  const db = {
    collection: name => ({ doc: (id = 'new') => ({ path: name + '/' + id }) }),
    runTransaction: run => run({
      get: async ref => ({ exists: values.has(ref.path), data: () => values.get(ref.path) }),
      create: (ref, data) => values.set(ref.path, data),
      update: (ref, data) => values.set(ref.path, { ...values.get(ref.path), ...data }),
    }),
  };
  const requestIdentity = async request => {
    if (!request.headers.has('Authorization')) throw Object.assign(new Error('Sign in'), { status: 401 });
    return { uid: 'real-user' };
  };
  const { POST } = await load('../app/api/reviews/add/route.ts', { '@/lib/firebase-admin': { adminDb: () => db, requestIdentity }, '@/lib/checkoutValidation': { validDocumentId } });
  const post = (body, headers = { Authorization: 'Bearer x' }) => POST(new Request('https://store.example/api/reviews/add', { method: 'POST', headers, body: JSON.stringify(body) }));
  const review = { productId: 'p', rating: 3, comment: 'Good', userId: 'someone-else' };
  assert.equal((await post(review, {})).status, 401);
  assert.equal((await post({ ...review, rating: 50 })).status, 400);
  assert.equal((await post(review)).status, 200);
  assert.equal(values.get('reviews/new').userId, 'real-user');
  assert.deepEqual(values.get('products/p'), { title: 'Hoodie', price: 900, reviewCount: 2, averageRating: 4 });
});
