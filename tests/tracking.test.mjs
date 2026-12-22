import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { SourceTextModule, SyntheticModule } from "node:vm";
import { createHash, randomUUID } from "node:crypto";
import ts from "typescript";

const source = await readFile(new URL("../lib/tracking-server.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText;
const FieldValue = { increment: amount => ({ increment: amount }) };
const stamp = n => ({ toMillis: () => n });

async function harness(seed = {}) {
  const documents = new Map(Object.entries({ "products/p": { title: "Product" }, ...seed }));
  let requests = 0;
  const write = (ref, data) => {
    const old = documents.get(ref.path) || {};
    documents.set(ref.path, { ...old, ...Object.fromEntries(Object.entries(data).map(([key, value]) => [key,
      value?.increment ? (old[key] || 0) + value.increment : value instanceof Date ? stamp(value.getTime()) : value])) });
  };
  const db = {
    collection: name => ({ doc: id => ({ path: name + "/" + id }) }),
    async runTransaction(run) {
      const writes = [];
      const result = await run({
        get: async ref => { assert.equal(writes.length, 0, "reads come before writes"); requests++; return { exists: documents.has(ref.path), data: () => documents.get(ref.path) }; },
        set: (ref, data, options) => { assert.equal(options.merge, true); writes.push([ref, data]); },
        update: (ref, data) => writes.push([ref, data]),
      });
      writes.forEach(([ref, data]) => write(ref, data));
      return result;
    },
  };
  const mocks = { "node:crypto": { createHash, randomUUID }, "firebase-admin/firestore": { FieldValue }, "@/lib/firebase-admin": { adminDb: () => db } };
  const module = new SourceTextModule(js);
  await module.link(name => new SyntheticModule(Object.keys(mocks[name]), function() { for (const [key, value] of Object.entries(mocks[name])) this.setExport(key, value); }));
  await module.evaluate();
  return { track: module.namespace.recordStoreTracking, documents, requests: () => requests };
}
const payload = (event, eventId = "event-1", extra = {}) => ({ productId: "p", event, eventId, sessionId: "browser-1", userInfo: { email: "buyer@example.com", name: "Buyer" }, ...extra });

test("retries and refreshes with the same event ID count one view", async () => {
  const h = await harness();
  await h.track(payload("view"));
  const result = await h.track(payload("view"));
  assert.equal(result.duplicate, true);
  assert.equal(h.documents.get("productStats/p").views, 1);
});
test("a product view does not turn a recent cart into mere interest", async () => {
  const h = await harness();
  await h.track(payload("cart", "cart-1"));
  await h.track(payload("view", "view-1"));
  const lead = h.documents.get("leads/buyer@example.com_p");
  assert.equal(lead.lastActivity, "cart");
  assert.ok(lead.lastCartAt);
});
test("a new reporting period preserves archived source records", async () => {
  const period = Date.now() - 100;
  const old = { views: 999, isArchived: true };
  const h = await harness({ "settings/tracking": { productStatsResetAt: stamp(period), cartsResetAt: stamp(period) }, "productStats/p": old });
  await h.track(payload("view"));
  assert.deepEqual(h.documents.get("productStats/p"), old);
  const current = h.documents.get("productStats/p__" + period);
  assert.equal(current.views, 1);
  assert.equal(current.periodStartMs, period);
  assert.ok(h.documents.has("leads/buyer@example.com_p__" + period));
});
test("anonymous carts get a session identity without invented email addresses", async () => {
  const h = await harness();
  await h.track(payload("cart", "anonymous-cart", { userInfo: undefined }));
  const row = h.documents.get("leads/anonymous_browser-1_p");
  assert.equal(row.email, "");
  assert.equal(row.sessionId, "browser-1");
});
test("invalid product IDs and event names are rejected before database requests", async () => {
  const h = await harness();
  await assert.rejects(h.track(payload("purchase")), error => error.status === 400);
  await assert.rejects(h.track(payload("view", "e", { productId: "../orders" })), error => error.status === 400);
  assert.equal(h.requests(), 0);
});
test("old cart activity expires instead of surviving later page views", async () => {
  const h = await harness({ "leads/buyer@example.com_p": { lastActivity: "cart", status: "pending", lastCartAt: stamp(Date.now() - 90000000) } });
  await h.track(payload("view"));
  assert.equal(h.documents.get("leads/buyer@example.com_p").lastActivity, "view");
});
