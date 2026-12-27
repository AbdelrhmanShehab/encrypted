import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';
import { createHash } from 'node:crypto';
import { CheckoutError, validDocumentId } from '../lib/checkoutValidation.js';

const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const source = await readFile(new URL('../app/api/orders/route.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
});

async function harness() {
  const calls = [];
  const mocks = {
    'node:crypto': { createHash },
    'next/server': { NextResponse: Response, after() {} },
    '@/lib/firebase-admin': { adminDb: () => ({}), requestCheckoutIdentity: async () => ({ uid: 'buyer' }), requestIdentity: async () => ({ uid: 'buyer' }) },
    '@/lib/checkoutService': { createCheckout: async (...args) => {
      calls.push(args);
      return { orderId: 'order-1', duplicate: false, order: {} };
    } },
    '@/lib/checkoutValidation': { CheckoutError, validDocumentId },
    '@/lib/email-service': { sendOrderConfirmationEmail: async () => {} },
    '@/lib/customerOrders': { customerOrder() {}, readCustomerOrderPage() {} },
    '@/lib/visitorJourney': { recordJourneyEvent: async () => {}, validVisitorSession: () => false, VISITOR_COOKIE: 'encrypted_visitor' },
    '@/lib/instapay': { RECEIPT_MAX_BYTES: 3 * 1024 * 1024, RECEIPT_TYPES: ['image/png', 'image/jpeg', 'image/webp'] },
  };
  const module = new SourceTextModule(outputText);
  await module.link(name => new SyntheticModule(Object.keys(mocks[name]), function () {
    for (const [key, value] of Object.entries(mocks[name])) this.setExport(key, value);
  }));
  await module.evaluate();
  return { route: module.namespace, calls };
}

function submission(bytes, type) {
  const form = new FormData();
  form.set('order', JSON.stringify({ payment: { method: 'online' } }));
  form.set('receipt', new File([bytes], 'receipt.png', { type }));
  return Object.assign(new Request('https://store.example/api/orders', {
    method: 'POST', headers: { 'Idempotency-Key': 'instapay-test-order' }, body: form,
  }), { cookies: { get: () => undefined } });
}

test('InstaPay checkout sends the validated upload into the order transaction', async () => {
  const { route, calls } = await harness();
  const response = await route.POST(submission(png, 'image/png'));
  assert.equal(response.status, 201);
  assert.equal((await response.json()).orderId, 'order-1');
  assert.equal(calls[0][7], true);
  assert.equal(calls[0][8].contentType, 'image/png');
  assert.deepEqual(calls[0][8].bytes, png);
});

test('a file masquerading as a screenshot never reaches the order transaction', async () => {
  const { route, calls } = await harness();
  assert.equal((await route.POST(submission('<svg/>', 'image/png'))).status, 400);
  assert.equal(calls.length, 0);
});
