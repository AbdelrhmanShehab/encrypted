import test from 'node:test';
import assert from 'node:assert/strict';
import { bitsToCode, codeToBitGroups, normalizeKey, normalizeMessage, createSleeveCode, decodeSleeve, SleeveCodeError, MAX_FAILED_ATTEMPTS } from '../lib/sleeveCode.js';

function database() {
  const docs = new Map();
  const ref = (id) => ({
    id,
    async create(value) { if (docs.has(id)) throw Object.assign(new Error('already exists'), { code: 6 }); docs.set(id, structuredClone(value)); },
  });
  return {
    docs,
    collection: () => ({ doc: ref }),
    async runTransaction(fn) {
      const writes = [];
      const result = await fn({
        async get(r) { return { exists: docs.has(r.id), data: () => structuredClone(docs.get(r.id)) }; },
        update(r, value) { writes.push(() => docs.set(r.id, { ...docs.get(r.id), ...value })); },
      });
      writes.forEach((w) => w());
      return result;
    },
  };
}

test('each code character is exactly 4 bits, 24 in all', () => {
  assert.deepEqual(codeToBitGroups('A7F3C2'), ['1010', '0111', '1111', '0011', '1100', '0010']);
  assert.equal(bitsToCode('1010 0111 1111 0011 1100 0010'), 'A7F3C2');
  assert.equal(bitsToCode('101001111111001111000010'), 'A7F3C2');
  assert.throws(() => bitsToCode('1010 0111'), SleeveCodeError);
  assert.throws(() => bitsToCode('1010 0111 1111 0011 1100 0012'), SleeveCodeError);
});

test('keys ignore case, spaces and a KEY prefix, and reject look-alike characters', () => {
  assert.equal(normalizeKey('key 7qx4'), '7QX4');
  assert.throws(() => normalizeKey('7QX0'), SleeveCodeError);
  assert.throws(() => normalizeKey('7QX'), SleeveCodeError);
});

test('messages accept Arabic and English, up to 40 characters', () => {
  assert.equal(normalizeMessage('  Stay   alone. '), 'Stay alone.');
  assert.equal(normalizeMessage('مش لازم تفهم'), 'مش لازم تفهم');
  assert.throws(() => normalizeMessage('   '), SleeveCodeError);
  assert.throws(() => normalizeMessage('x'.repeat(41)), SleeveCodeError);
  assert.throws(() => normalizeMessage('bad\u0007bell'), SleeveCodeError);
});

test('a created code decodes only with its own key; the message is not exposed otherwise', async () => {
  const db = database();
  const issued = await createSleeveCode(db, { message: 'مش لازم تفهم' });
  assert.equal(issued.bits.length, 6);
  const stored = db.docs.get(issued.code);
  assert.equal(stored.message, 'مش لازم تفهم');
  assert.ok(!JSON.stringify(stored).includes(issued.key), 'key is stored hashed');

  const ok = await decodeSleeve(db, { bits: issued.bits.join(' '), key: issued.key.toLowerCase() });
  assert.equal(ok.message, 'مش لازم تفهم');

  const wrongKey = issued.key[0] === 'A' ? 'C' + issued.key.slice(1) : 'A' + issued.key.slice(1);
  await assert.rejects(decodeSleeve(db, { bits: issued.bits.join(''), key: wrongKey }), (e) => e.status === 404 && !String(e.message).includes('تفهم'));
  await assert.rejects(decodeSleeve(db, { bits: '0000 0000 0000 0000 0000 0000', key: issued.key }), (e) => e.status === 404);
});

test('too many wrong keys lock the code for an hour, even for the right key', async () => {
  const db = database();
  const issued = await createSleeveCode(db, { message: 'Stay alone.' });
  const wrongKey = issued.key[0] === 'A' ? 'C' + issued.key.slice(1) : 'A' + issued.key.slice(1);
  const now = new Date('2026-12-04T12:00:00Z');
  for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) await assert.rejects(decodeSleeve(db, { bits: issued.bits.join(''), key: wrongKey, now }), (e) => e.status === 404);
  await assert.rejects(decodeSleeve(db, { bits: issued.bits.join(''), key: issued.key, now }), (e) => e.status === 429);
  const later = new Date(now.getTime() + 61 * 60 * 1000);
  assert.equal((await decodeSleeve(db, { bits: issued.bits.join(''), key: issued.key, now: later })).message, 'Stay alone.');
});

test('a taken code is skipped and another one issued', async () => {
  const db = database();
  const first = await createSleeveCode(db, { message: 'one' });
  const realCreate = db.collection().doc;
  let calls = 0;
  db.collection = () => ({ doc: (id) => { calls++; return calls === 1 ? { id: first.code, create: () => Promise.reject(Object.assign(new Error('already exists'), { code: 6 })) } : realCreate(id); } });
  const second = await createSleeveCode(db, { message: 'two' });
  assert.notEqual(second.code, first.code);
  assert.equal(calls, 2);
});

// ── Checkout: encrypted hoodie lines keep their message and get a code + key with the order ──
import { createCheckout } from '../lib/checkoutService.js';

function shop() {
  const states = new Map([
    ['products/encrypted-hoodie', { title: 'Encrypted Hoodie', price: 950, variants: [{ id: 'encrypted-hoodie-neon-green-l', color: 'Neon green', size: 'L', stock: 5 }, { id: 'encrypted-hoodie-neon-pink-m', color: 'Neon pink', size: 'M', stock: 5 }] }],
    ['products/shirt', { title: 'Shirt', price: 100, variants: [{ id: 'small', stock: 10 }] }],
    ['cities/Cairo', { fee: 30 }],
  ]);
  let n = 0;
  const db = {
    collection(name) { return { doc(id = 'gen-' + ++n) { return { id, path: name + '/' + id }; } }; },
    async runTransaction(cb) {
      const writes = [];
      const result = await cb({
        async get(ref) { assert.equal(writes.length, 0, 'reads precede writes'); return { exists: states.has(ref.path), data: () => structuredClone(states.get(ref.path)) }; },
        set(ref, value) { writes.push(() => states.set(ref.path, structuredClone(value))); },
        update(ref, value) { writes.push(() => states.set(ref.path, { ...states.get(ref.path), ...structuredClone(value) })); },
      });
      writes.forEach((w) => w());
      return result;
    },
  };
  return { db, states };
}
const order = (items) => ({ items, delivery: { firstName: 'Test', lastName: 'Buyer', phone: '01012345678', secondPhone: '01112345678', address: '10 Main Street', apartment: '2', city: 'Cairo' }, contact: { email: 'buyer@example.com' }, payment: { method: 'cod' } });
const ref = () => 'checkout-ref-' + Math.random().toString(36).slice(2, 12).padEnd(10, 'x');

test('two hoodies with different messages stay separate lines, each with its own code and key', async () => {
  const { db, states } = shop();
  const result = await createCheckout(db, order([
    { productId: 'encrypted-hoodie', variantId: 'encrypted-hoodie-neon-green-l', qty: 1, customization: { message: 'Stay alone.' } },
    { productId: 'encrypted-hoodie', variantId: 'encrypted-hoodie-neon-green-l', qty: 1, customization: { message: 'مش لازم تفهم' } },
  ]), ref(), { uid: 'u1', email: 'buyer@example.com' });
  const lines = result.order.items;
  assert.equal(lines.length, 2);
  for (const line of lines) {
    assert.equal(line.customization.thread, 'Neon green');
    assert.match(line.customization.code, /^[0-9A-F]{6}$/);
    assert.equal(line.customization.bits.join(''), bitsToCode(line.customization.bits.join(' ')) && line.customization.bits.join(''));
    const stored = states.get('sleeveCodes/' + line.customization.code);
    assert.equal(stored.message, line.customization.message);
    assert.equal(stored.orderId, result.orderId);
    const decoded = await decodeSleeve({ collection: () => ({ doc: (id) => ({ id, path: 'sleeveCodes/' + id }) }), runTransaction: db.runTransaction }, { bits: line.customization.bits.join(' '), key: line.customization.key });
    assert.equal(decoded.message, line.customization.message);
  }
  assert.equal(states.get('products/encrypted-hoodie').variants[0].stock, 3);
});

test('a real order needs the message; a price preview does not', async () => {
  const { db } = shop();
  const line = { productId: 'encrypted-hoodie', variantId: 'encrypted-hoodie-neon-pink-m', qty: 1 };
  const preview = await createCheckout(db, order([line]), ref(), { uid: 'u1' }, new Date(), true);
  assert.equal(preview.totals.subtotal, 950);
  await assert.rejects(createCheckout(db, order([line]), ref(), { uid: 'u1' }), (e) => e.status === 400 && /message/i.test(e.message));
  await assert.rejects(createCheckout(db, order([{ ...line, customization: { message: 'x'.repeat(41) } }]), ref(), { uid: 'u1' }), (e) => e.status === 400);
});

test('a message on an ordinary product is ignored', async () => {
  const { db } = shop();
  const result = await createCheckout(db, order([{ productId: 'shirt', variantId: 'small', qty: 1, customization: { message: 'hello' } }]), ref(), { uid: 'u1' });
  assert.equal(result.order.items[0].customization, undefined);
});

// ── Deposit: 20% of the customized hoodies only, and the customer must agree that they are made for them ──
const hoodie = { productId: 'encrypted-hoodie', variantId: 'encrypted-hoodie-neon-green-l', qty: 1, customization: { message: 'Mine' } };
const shirt = { productId: 'shirt', variantId: 'small', qty: 2 };
const guest = (db, body, preview = false, proof = null) => createCheckout(db, body, ref(), null, new Date(), preview, false, true, proof);
const proof = { bytes: Buffer.from('image'), contentType: 'image/png' };

test('a regular cash order needs no deposit or receipt and arrives in 2 to 5 days', async () => {
  const { db } = shop();
  const { order: placed } = await guest(db, { ...order([shirt]), payment: 'cod' });
  assert.equal(placed.payment.depositType, 'none');
  assert.equal(placed.payment.depositAmount, 0);
  assert.deepEqual(placed.deliveryDays, [2, 5]);
  assert.equal(placed.customAcknowledgedAt, undefined);
});

test('a customized hoodie needs agreement, a 20% deposit with a receipt, and takes 2 to 7 days', async () => {
  const { db, states } = shop();
  const body = { ...order([hoodie, shirt]), payment: 'cod' };
  await assert.rejects(guest(db, body, false, proof), /made specially for you/);
  body.customAcknowledged = true;
  await assert.rejects(guest(db, body), /payment screenshot/);
  const { order: placed } = await guest(db, body, false, proof);
  assert.equal(placed.payment.depositType, 'deposit');
  assert.equal(placed.payment.depositPercent, 20);
  assert.equal(placed.payment.depositAmount, 190); // 20% of 950, not of the shirts or the delivery fee
  assert.deepEqual(placed.deliveryDays, [2, 7]);
  assert.ok(placed.customAcknowledgedAt);

  states.set('offers/SAVE', { kind: 'promo', isActive: true, type: 'all', discountPercentage: 10, usedCount: 0 });
  assert.equal((await guest(db, { ...body, couponCode: 'SAVE' }, true)).payment.depositAmount, 171);
  states.set('offers/SAVE', { kind: 'promo', isActive: true, type: 'product', targetId: 'shirt', discountPercentage: 10, usedCount: 0 });
  assert.equal((await guest(db, { ...body, couponCode: 'SAVE' }, true)).payment.depositAmount, 190);

  const online = await guest(db, { ...body, payment: 'online' }, true);
  assert.equal(online.payment.depositType, 'full');
  assert.equal(online.payment.depositAmount, online.totals.total);
});

test('free shipping follows the dashboard amount and counts the total after discounts', async () => {
  const { db, states } = shop();
  const quote = async (qty, couponCode) => (await guest(db, { ...order([{ ...shirt, qty }]), payment: 'cod', couponCode }, true)).totals;
  assert.equal((await quote(5)).shipping, 30);
  states.set('settings/offers', { freeShipping: { enabled: true, min: 500 } });
  assert.equal((await quote(4)).shipping, 30);
  assert.deepEqual(await quote(5), { subtotal: 500, shipping: 0, discount: 0, total: 500 });
  states.set('offers/SAVE', { kind: 'promo', isActive: true, type: 'all', discountPercentage: 10, usedCount: 0 });
  assert.equal((await quote(5, 'SAVE')).shipping, 30);
  const { order: placed } = await guest(db, { ...order([{ ...shirt, qty: 5 }]), payment: 'cod' });
  assert.deepEqual(placed.freeShipping, { min: 500, waivedFee: 30 });
  states.set('settings/offers', { freeShipping: { enabled: false, min: 500 } });
  assert.equal((await quote(5)).shipping, 30);
});
