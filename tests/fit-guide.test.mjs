import assert from 'node:assert/strict';
import test from 'node:test';
import { generalFitGuide, readFitGuide, recommendSize } from '../lib/fitGuide.ts';

const guide = [
  { size: 'S', minHeightCm: 155, maxHeightCm: 172, minWeightKg: 45, maxWeightKg: 68 },
  { size: 'M', minHeightCm: 165, maxHeightCm: 185, minWeightKg: 60, maxWeightKg: 85 },
];

test('an estimate requires both measurements to match the same size', () => {
  assert.equal(recommendSize(guide, 155, 68), 'S');
  assert.equal(recommendSize(guide, 185, 85), 'M');
  assert.equal(recommendSize(guide, 155, 85), undefined);
  assert.equal(recommendSize(guide, 170, NaN), undefined);
});

test('overlapping ranges favor the closest midpoint', () => {
  assert.equal(recommendSize(guide, 165, 61), 'S');
  assert.equal(recommendSize(guide, 171, 68), 'M');
});

test('the storefront ignores removed and malformed ranges and keeps the stored variant label', () => {
  const chart = [
    { ...guide[0], minHeightCm: 190 },
    ...guide,
    { ...guide[0], size: 'L' },
    guide[0],
  ];
  assert.deepEqual(readFitGuide(chart, ['S ', 'M']), [{ ...guide[0], size: 'S ' }, guide[1]]);
  assert.deepEqual(readFitGuide(undefined, ['S', 'M']), []);
});

test('an unconfigured product estimates a size using its catalog labels', () => {
  const ranges = generalFitGuide(['M', 'L', 'XL', ' 2xl ', 'One Size']);
  assert.deepEqual(ranges.map(range => range.size), ['M', 'L', 'XL', ' 2xl ']);
  assert.equal(recommendSize(ranges, 170, 70), 'M');
  assert.equal(recommendSize(ranges, 180, 82), 'L');
  assert.equal(recommendSize(ranges, 185, 96), 'XL');
  assert.equal(recommendSize(ranges, 135, 70), undefined);
  assert.deepEqual(generalFitGuide(['One Size']), []);
});
