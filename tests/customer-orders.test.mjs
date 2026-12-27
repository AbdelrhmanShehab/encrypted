import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';
import { CheckoutError } from '../lib/checkoutValidation.js';

const source = ts.transpileModule(await readFile(new URL('../lib/customerOrders.ts', import.meta.url), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;

async function harness(withIndex) {
  const module = new SourceTextModule(source);
  await module.link(() => new SyntheticModule(['CheckoutError'], function () {
    this.setExport('CheckoutError', CheckoutError);
  }));
  await module.evaluate();
  const own = Array.from({ length: 21 }, (_, i) => {
    const row = { userId: 'buyer', createdAt: 100 - i, items: [{ title: 'Hoodie', cost: 10 }], refund: { note: 'private' } };
    return { id: 'order-' + (i + 1), data: () => row, get: field => row[field] };
  });
  const calls = [];
  const db = {
    collection: name => {
      assert.equal(name, 'orders');
      return {
        doc: id => ({ get: async () => own.find(doc => doc.id === id) || { data: () => ({ userId: 'other' }) } }),
        where: (...args) => {
          assert.deepEqual(args, ['userId', '==', 'buyer']);
          const makeQuery = (offset = 0, size) => ({
            orderBy: (...args) => { assert.deepEqual(args, ['createdAt', 'desc']); return makeQuery(offset, size); },
            select: () => makeQuery(offset, size),
            limit: value => makeQuery(offset, value),
            startAfter: doc => makeQuery(own.indexOf(doc) + 1, size),
            get: async () => {
              calls.push(size);
              if (size && !withIndex) throw Object.assign(new Error('The query requires an index'), { code: 9 });
              return { docs: size ? own.slice(offset, offset + size) : [...own].reverse() };
            },
          });
          return makeQuery();
        },
      };
    },
  };
  return { ...module.namespace, db, calls };
}

for (const withIndex of [true, false]) {
  test('order history preserves pages and ownership ' + (withIndex ? 'with' : 'without') + ' the composite index', async () => {
    const { readCustomerOrderPage, db, calls } = await harness(withIndex);
    const first = await readCustomerOrderPage(db, 'buyer', null);
    assert.equal(first.orders.length, 15);
    assert.equal(first.nextCursor, 'order-15');
    assert.equal(first.orders[0].items[0].cost, undefined);
    assert.equal(first.orders[0].refund, undefined);
    const last = await readCustomerOrderPage(db, 'buyer', first.nextCursor);
    assert.equal(last.orders.length, 6);
    assert.equal(last.orders[0].id, 'order-16');
    assert.equal(last.nextCursor, undefined);
    await assert.rejects(readCustomerOrderPage(db, 'buyer', 'other-order'), { status: 400 });
    assert.deepEqual(calls, withIndex ? [16, 16] : [16, undefined, 16, undefined]);
  });
}
