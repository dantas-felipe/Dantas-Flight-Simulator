import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cessna172Config } from '../aircraft/cessna172.js';
import { createPropellerSystem } from './propeller.js';

const MASS = 1050, G = 9.81;
const propeller = createPropellerSystem({
  ...cessna172Config.propeller, enginePowerW: 107000, aircraftMassKg: MASS
});

// Empuxo em potência máxima menos arrasto em voo nivelado (flaps 0).
function excess(v) {
  const rpm = 2700 - Math.min(v / 70, 1) * 180;
  const thrust = propeller.update(rpm / 2700, v).thrustAcceleration * MASS;
  const q = 0.5 * 1.225 * v * v;
  const cl = MASS * G / (q * 16.2);
  return thrust - q * 16.2 * (0.032 + 0.054 * cl * cl);
}

test('razão de subida e velocidade máxima próximas de um C172', () => {
  let climbFpm = 0, maxKt = 0;
  for (let v = 28; v < 80; v += 0.25) {
    climbFpm = Math.max(climbFpm, excess(v) * v / (MASS * G) * 196.85);
    if (excess(v) >= 0) maxKt = v * 1.944;
  }
  assert.ok(climbFpm > 650 && climbFpm < 800, `subida ${climbFpm}`);
  assert.ok(maxKt > 115 && maxKt < 128, `vmax ${maxKt}`);
});
