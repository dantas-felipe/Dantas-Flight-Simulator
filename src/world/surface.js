import { runwayCenterZ } from './airport.js';
import { terrainElevation } from './terrain.js';

const PAVED_TOP = 0.25;
const GRASS_TOP = -1;
// Pista, pátio e taxiway: centro x, meia largura x, meio comprimento z.
const PAVED = [[0, 12, 325], [96, 41, 38], [34, 22, 9]];
// Mesma grade da malha em terrain.js (40000 m, 120 divisões).
const HALF = 20000;
const CELL = 40000 / 120;

// Altura da malha desenhada, interpolada no mesmo triângulo que o Three.js usa.
function meshElevation(x, z) {
  const ix = Math.floor((x + HALF) / CELL);
  const iz = Math.floor((z + HALF) / CELL);
  const x0 = ix * CELL - HALF;
  const z0 = iz * CELL - HALF;
  const u = (x - x0) / CELL;
  const v = (z - z0) / CELL;
  const b = terrainElevation(x0, z0 + CELL);
  const d = terrainElevation(x0 + CELL, z0);
  if (u + v <= 1) {
    const a = terrainElevation(x0, z0);
    return a + (d - a) * u + (b - a) * v;
  }
  const c = terrainElevation(x0 + CELL, z0 + CELL);
  return c + (b - c) * (1 - u) + (d - c) * (1 - v);
}

export function surfaceHeight(x, z) {
  const paved = PAVED.some(([cx, halfX, halfZ]) =>
    Math.abs(x - cx) <= halfX && Math.abs(z - runwayCenterZ) <= halfZ);
  return paved ? PAVED_TOP : GRASS_TOP + meshElevation(x, z);
}
