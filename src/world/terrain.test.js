import { test } from 'node:test';
import assert from 'node:assert/strict';
import { terrainElevation } from './terrain.js';

test('keeps terrain level around the runway and airport apron', () => {
  assert.equal(terrainElevation(0, -250), 0);
  assert.equal(terrainElevation(250, -250), 0);
  assert.equal(terrainElevation(0, 400), 0);
});

test('adds rolling relief outside the airport area', () => {
  assert.notEqual(terrainElevation(0, 2250), 0);
});
