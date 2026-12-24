import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFlightModel } from './flight-model.js';

const controls = (flaps) => ({
  pitch: 0,
  roll: 0,
  yaw: 0,
  brake: false,
  flaps
});

test('reports the selected flap detent and resets it with the aircraft', () => {
  const flight = createFlightModel({ x: 0, z: 0 });

  assert.equal(flight.update(1 / 120, 0, controls(2)).flaps, 2);
  assert.equal(flight.update(1 / 120, 0, controls(1)).flaps, 1);

  flight.reset();
  assert.equal(flight.state.flaps, 0);
});

test('clamps invalid flap input to a supported detent', () => {
  const flight = createFlightModel({ x: 0, z: 0 });

  assert.equal(flight.update(1 / 120, 0, controls(99)).flaps, 2);
  assert.equal(flight.update(1 / 120, 0, controls(-1)).flaps, 0);
});
