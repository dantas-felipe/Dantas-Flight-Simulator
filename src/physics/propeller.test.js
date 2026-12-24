import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPropellerSystem } from './propeller.js';

const propeller = () => createPropellerSystem({
  maxThrustAcceleration: 2.6,
  enginePowerW: 107000,
  aircraftMassKg: 1050,
  minEfficiency: 0.45,
  maxEfficiency: 0.85,
  peakEfficiencySpeed: 35,
  efficiencySpeedRange: 100
});

test('limits static thrust acceleration and responds to engine power', () => {
  const system = propeller();

  assert.equal(system.update(0, 0).thrustAcceleration, 0);
  assert.equal(system.update(0.5, 0).thrustAcceleration, 1.3);
  assert.equal(system.update(1, 0).thrustAcceleration, 2.6);
});

test('reduces thrust as airspeed exceeds the propeller efficiency peak', () => {
  const system = propeller();
  const peakSpeedThrust = system.update(1, 35).thrustAcceleration;
  const highSpeedThrust = system.update(1, 70).thrustAcceleration;

  assert.ok(peakSpeedThrust > highSpeedThrust);
  assert.ok(highSpeedThrust > 0);
});
