import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';

const compile = async name => new SourceTextModule(ts.transpileModule(
  await readFile(new URL(name, import.meta.url), 'utf8'),
  { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } },
).outputText);

test('aggregate requests batch counters without credentials or referrer', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  const client = await compile('../lib/visitorCountsClient.ts');
  await client.link(() => { throw new Error('Aggregate counting must not import the journey tracker'); });
  await client.evaluate();
  client.namespace.countVisitorAction('product_view');
  client.namespace.countVisitorAction('page_view');
  client.namespace.countVisitorAction('product_view');
  await Promise.resolve();
  assert.equal(fetch.mock.calls.length, 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/api/visitor-counts');
  assert.deepEqual(JSON.parse(options.body), { product_view: 2, page_view: 1 });
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
});

test('aggregate storage accepts only known counters and never stores session data', async () => {
  const writes = [];
  const route = await compile('../app/api/visitor-counts/route.ts');
  const mocks = {
    'node:crypto': { randomInt: () => 4 },
    'firebase-admin/firestore': { FieldValue: { increment: value => value } },
    '@/lib/firebase-admin': { adminDb: () => ({
      collection: name => ({ doc: id => ({ set: async (data, options) => writes.push({ name, id, data, options }) }) }),
    }) },
  };
  await route.link(name => new SyntheticModule(Object.keys(mocks[name]), function () {
    for (const [key, value] of Object.entries(mocks[name])) this.setExport(key, value);
  }));
  await route.evaluate();
  const post = (body, origin = 'https://store.example') => route.namespace.POST(new Request('https://store.example/api/visitor-counts', {
    method: 'POST', headers: { Origin: origin, Cookie: 'encrypted_visitor=ignored' }, body,
  }));
  assert.equal((await post('order_placed')).status, 400);
  assert.equal((await post('product_view', 'https://other.example')).status, 403);
  assert.equal((await post('{"event":"product_view","email":"test@example.com"}')).status, 400);
  assert.equal((await post('product_view')).status, 204);
  assert.equal((await post('{"page_view":1,"product_view":2}')).status, 204);
  assert.equal((await post('{"page_view":21}')).status, 400);
  assert.equal(writes.length, 2);
  assert.equal(writes[0].name, 'visitorDailyCounts');
  assert.match(writes[0].id, /^\d+_4$/);
  assert.deepEqual(Object.keys(writes[0].data).sort(), ['day', 'expiresAt', 'product_view']);
  assert.equal(writes[0].options.merge, true);
  assert.equal(writes[1].data.product_view, 2);
  assert.equal(writes[1].data.page_view, 1);
});
