import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../lib/productImages.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { colorImage, productGallery, colorAt } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

test('mapped photos switch by color and appear in the product gallery', () => {
  const product = {
    images: ['/products/primary.jpg', '/products/blue.jpg', '/products/blue-back.jpg'],
    colorImages: { Blue: '/products/blue.jpg', ' Dark Green ': 'https://media.example.com/products/green.jpg' },
  };
  const photos = productGallery(product);
  assert.equal(colorImage(product, 'BLUE'), photos[2]);
  assert.equal(colorImage(product, 'dark green'), photos[0]);
  assert.equal(colorImage(product, 'Red'), photos[1]);
  assert.deepEqual(photos, ['https://media.example.com/products/green.jpg', ...product.images]);
  assert.equal(colorAt(product, 3), 'Blue');
  assert.equal(colorAt(product, 0)?.trim(), 'Dark Green');
});

test('a leading back view is not matched to the color photo placed before it', () => {
  const product = { images: ['/products/red-back.jpg'], colorImages: { Black: '/products/black.jpg' } };
  assert.deepEqual(productGallery(product), ['/products/black.jpg', '/products/red-back.jpg']);
  assert.equal(colorAt(product, 1), undefined);
});

test('products with only color photos or no photos have stable fallbacks', () => {
  assert.equal(colorImage({ images: [], colorImages: { Red: '/products/red.jpg' } }, 'Blue'), '/products/red.jpg');
  assert.deepEqual(productGallery({ images: [] }), ['/placeholder-product.jpg']);
});
