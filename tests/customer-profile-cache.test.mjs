import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule } from 'node:vm';
import ts from 'typescript';

const { outputText } = ts.transpileModule(
  await readFile(new URL('../lib/customerProfileClient.ts', import.meta.url), 'utf8'),
  { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } },
);

test('profile consumers share requests, refresh after edits, and isolate accounts', async () => {
  const auth = { currentUser: { uid: 'first' } };
  const requests = [];
  const authenticatedFetch = url => new Promise(resolve => requests.push({ url, resolve }));
  const module = new SourceTextModule(outputText);
  await module.link(name => {
    const [key, value] = name === './firebase' ? ['auth', auth] : ['authenticatedFetch', authenticatedFetch];
    return new SyntheticModule([key], function () { this.setExport(key, value); });
  });
  await module.evaluate();
  const { readCustomerProfile, invalidateCustomerProfile } = module.namespace;

  const first = readCustomerProfile('first');
  assert.equal(readCustomerProfile('first'), first);
  assert.equal(requests.length, 1);
  requests[0].resolve(Response.json({ firstName: 'First' }));
  assert.equal((await first).firstName, 'First');
  assert.equal(readCustomerProfile('first'), first);

  invalidateCustomerProfile('first');
  const pending = readCustomerProfile('first');
  assert.equal(requests.length, 2);
  auth.currentUser = { uid: 'second' };
  const second = readCustomerProfile('second');
  assert.match(requests[2].url, /uid=second$/);
  const stale = assert.rejects(pending, /Account changed/);
  requests[1].resolve(Response.json({ firstName: 'First' }));
  await stale;
  requests[2].resolve(Response.json({ firstName: 'Second' }));
  assert.equal((await second).firstName, 'Second');
  await assert.rejects(readCustomerProfile('first'), /sign in/);
  assert.equal(requests.length, 3);
});
