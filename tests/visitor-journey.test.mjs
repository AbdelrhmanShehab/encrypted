import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';

const source = await readFile(new URL('../lib/visitorJourney.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
});

async function harness() {
  const records = new Map();
  let transactions = 0;
  const database = {
    collection: () => ({ doc: id => id }),
    runTransaction: fn => (++transactions, fn({
      get: async id => ({ data: () => records.get(id) }),
      set: (id, data) => records.set(id, data),
    })),
  };
  const module = new SourceTextModule(outputText);
  await module.link(async name => {
    assert.equal(name, '@/lib/firebase-admin');
    return new SyntheticModule(['adminDb'], function () { this.setExport('adminDb', () => database); });
  });
  await module.evaluate();
  return { api: module.namespace, records, transactions: () => transactions };
}

test('an entire journey batch uses one transaction and deduplicates events', async () => {
  const { api, records, transactions } = await harness();
  const session = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const view = { kind: 'product_view', productId: 'hoodie-1', at: 2 };
  await api.recordJourneyEvents(session, [{ kind: 'visit', page: 'product', at: 1 }, view, view], 'mobile');
  assert.equal(transactions(), 1);
  assert.equal(records.get(session).events.length, 2);
});

test('visitor events discard personal details and the public payload cannot create a purchase', async () => {
  const { api } = await harness();
  assert.equal(api.parseVisitorEvent({ kind: 'order_placed', orderId: 'fake-order' }), null);
  assert.equal(api.parseVisitorEvent({ kind: 'visit', page: '/account?email=test@example.com' }), null);
  assert.equal(api.parseVisitorEvent({ kind: 'product_view', productId: 'test@example.com' }), null);
  const event = api.parseVisitorEvent({ kind: 'add_to_cart', productId: 'hoodie-1', email: 'test@example.com', name: 'Customer' });
  assert.deepEqual(Object.keys(event).sort(), ['at', 'kind', 'productId']);
});

test('server purchases attach only to an existing active journey, once per order', async () => {
  const { api, records } = await harness();
  const session = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const purchase = { kind: 'order_placed', orderId: 'order-1', at: 3 };
  await api.recordJourneyEvent(session, purchase);
  assert.equal(records.size, 0);
  await api.recordJourneyEvent(session, { kind: 'visit', page: 'product', at: 1 }, 'mobile');
  await api.recordJourneyEvent(session, purchase);
  await api.recordJourneyEvent(session, { ...purchase, at: 5 });
  await api.recordJourneyEvent(session, { ...purchase, orderId: 'old', at: api.SESSION_MS + 100 });
  assert.equal(records.get(session).device, 'mobile');
  assert.deepEqual(records.get(session).events.map(event => event.kind), ['visit', 'order_placed']);
});
