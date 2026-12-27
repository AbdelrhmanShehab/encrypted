import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../lib/productFilters.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { matchesStockFilters } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

test('variant filters require size and color on the same purchasable variant', () => {
  const variants = [
    { size: 'L', color: 'Gray', stock: 4 },
    { size: 'M', color: 'Black', stock: 1 },
    { size: 'L', color: 'Black', stock: 0 },
    { size: 'M', color: 'Red', stock: 0 },
  ];
  assert.equal(matchesStockFilters(variants, ['L'], ['Black']), false);
  assert.equal(matchesStockFilters(variants, ['L'], ['Gray']), true);
  assert.equal(matchesStockFilters(variants, ['L', 'M'], ['Black']), true);
  assert.equal(matchesStockFilters(variants, [], ['Red']), false);
  assert.equal(matchesStockFilters(variants, ['M'], []), true);
  assert.equal(matchesStockFilters([], [], []), true);
});
