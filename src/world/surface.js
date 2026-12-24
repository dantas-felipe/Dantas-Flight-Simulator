import { runwayCenterZ } from './airport.js';

const PAVED_TOP = 0.25;
const GRASS_TOP = -1;
// Pista, pátio e taxiway: centro x, meia largura x, meio comprimento z.
const PAVED = [[0, 12, 325], [96, 41, 38], [34, 22, 9]];

export function surfaceHeight(x, z) {
  const paved = PAVED.some(([cx, halfX, halfZ]) =>
    Math.abs(x - cx) <= halfX && Math.abs(z - runwayCenterZ) <= halfZ);
  return paved ? PAVED_TOP : GRASS_TOP;
}

// Correção visual: total no solo, desaparece até 10 m de altura.
export function visualOffset(x, y, z) {
  return surfaceHeight(x, z) * Math.max(0, 1 - y / 10);
}
