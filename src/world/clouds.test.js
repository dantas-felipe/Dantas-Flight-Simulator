import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCloudPuffs } from './clouds.js';

test('generates a repeatable field of finite 3D cloud puffs', () => {
  const puffs = generateCloudPuffs(42);

  assert.deepEqual(puffs, generateCloudPuffs(42));
  assert.ok(puffs.length > 500);
  assert.ok(puffs.every((puff) =>
    Object.values(puff).every(Number.isFinite)
  ));
});
