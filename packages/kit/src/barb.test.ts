import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barbParts } from './barb.ts';

test('rounds to the nearest 5 knots', () => {
  assert.deepEqual(barbParts(2), { flags: 0, long: 0, short: 0 });
  assert.deepEqual(barbParts(3), { flags: 0, long: 0, short: 1 });
  assert.deepEqual(barbParts(17), { flags: 0, long: 1, short: 1 });
  assert.deepEqual(barbParts(18), { flags: 0, long: 2, short: 0 });
});

test('uses a flag for every 50 knots', () => {
  assert.deepEqual(barbParts(48), { flags: 1, long: 0, short: 0 });
  assert.deepEqual(barbParts(65), { flags: 1, long: 1, short: 1 });
});
