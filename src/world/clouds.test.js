import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCloudLayers, generateCloudPuffs } from './clouds.js';

test('generates a repeatable field of finite 3D cloud puffs', () => {
  const puffs = generateCloudPuffs(42);

  assert.deepEqual(puffs, generateCloudPuffs(42));
  assert.ok(puffs.length > 500);
  assert.ok(puffs.every((puff) =>
    Object.values(puff).every(Number.isFinite)
  ));
});

test('generates distinct low, medium, and high cloud layers', () => {
  const layers = generateCloudLayers(42);
  const mean = (puffs, field) =>
    puffs.reduce((total, puff) => total + puff[field], 0) / puffs.length;

  assert.deepEqual(layers, generateCloudLayers(42));
  assert.deepEqual(
    layers.map((layer) => layer.type),
    ['stratocumulus', 'cumulus', 'cirrus']
  );
  assert.ok(mean(layers[0].puffs, 'y') < mean(layers[1].puffs, 'y'));
  assert.ok(mean(layers[1].puffs, 'y') < mean(layers[2].puffs, 'y'));
  assert.ok(mean(layers[2].puffs, 'scaleY') < mean(layers[1].puffs, 'scaleY'));
  assert.ok(layers[0].windX < layers[1].windX);
  assert.ok(layers[1].windX < layers[2].windX);
});
