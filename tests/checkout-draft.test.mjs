import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createContext, SourceTextModule } from 'node:vm';
import ts from 'typescript';

const source = ts.transpileModule(await readFile(new URL('../lib/checkoutDraft.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
function storage() {
  const entries = new Map();
  return { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key) };
}

test('checkout removes old persistent data and isolates account drafts in the tab', async () => {
  const localStorage = storage(), sessionStorage = storage();
  let now = 1000;
  const module = new SourceTextModule(source, { context: createContext({ localStorage, sessionStorage, Date: { now: () => now } }) });
  await module.link(() => {});
  await module.evaluate();
  const { readCheckoutValue, writeCheckoutValue, syncCheckoutStorage, clearCheckoutStorage, CHECKOUT_DRAFT_TTL } = module.namespace;

  localStorage.setItem('checkout_order', 'old-address');
  sessionStorage.setItem('checkout_request', 'old-reference');
  syncCheckoutStorage('user:one');
  assert.equal(localStorage.getItem('checkout_order'), null);
  assert.equal(sessionStorage.getItem('checkout_request'), null);
  writeCheckoutValue('draft', 'user:one', 'address');
  writeCheckoutValue('reference', 'user:one', 'reference');
  assert.equal(readCheckoutValue('draft', 'user:one'), 'address');
  syncCheckoutStorage('user:two');
  assert.equal(readCheckoutValue('draft', 'user:one'), undefined);
  assert.equal(readCheckoutValue('reference', 'user:one'), undefined);

  writeCheckoutValue('draft', 'guest', 'guest-address');
  now += CHECKOUT_DRAFT_TTL;
  assert.equal(readCheckoutValue('draft', 'guest'), undefined);
  writeCheckoutValue('draft', 'guest', 'new-address');
  writeCheckoutValue('reference', 'guest', 'new-reference');
  clearCheckoutStorage();
  assert.equal(readCheckoutValue('draft', 'guest'), undefined);
  assert.equal(readCheckoutValue('reference', 'guest'), undefined);
});
