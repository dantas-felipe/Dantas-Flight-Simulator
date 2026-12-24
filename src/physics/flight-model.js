// Modelo de voo simplificado do C172 (massa pontual + atitude). Unidades SI.
import { createPropellerSystem } from './propeller.js';

const G = 9.81, RHO = 1.225, D2R = Math.PI / 180;
const MASS = 1050, AREA = 16.2, POWER_W = 107000;
const CL0 = 0.3, CL_ALPHA = 5.0, CD0 = 0.032, K = 0.054;
const STALL = 16 * D2R;
const FLAPS = [ { cl: 0, cd: 0 }, { cl: 0.3, cd: 0.015 }, { cl: 0.6, cd: 0.05 } ];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createFlightModel(
  start, propellerConfig = {}, groundHeight = () => 0
) {
  const s = {};
  const propeller = createPropellerSystem({
    ...propellerConfig,
    enginePowerW: POWER_W,
    aircraftMassKg: MASS
  });

  function reset() {
    Object.assign(s, {
      x: start.x, y: groundHeight(start.x, start.z), z: start.z, speed: 0, gamma: 0, heading: 0,
      pitch: 0, bank: 0, onGround: true, stall: false, crashed: false,
      verticalSpeed: 0, flaps: 0
    });
  }

  // c: { pitch, roll, yaw (-1 a 1), brake (bool), flaps (0 a 2) }
  function update(dt, enginePower, c) {
    if (s.crashed) return s;
    // Torque e esteira da hélice: puxam à esquerda, mais forte em baixa velocidade
    const torque = clamp(enginePower, 0, 1) * clamp(1.3 - s.speed / 60, 0.3, 1);

    const flapIndex = clamp(
      Math.round(Number(c.flaps) || 0),
      0,
      FLAPS.length - 1
    );
    const flap = FLAPS[flapIndex];
    s.flaps = flapIndex;
    const authority = clamp((s.speed / 30) ** 2, 0, 1);
    const alpha = s.pitch - s.gamma;
    s.stall = !s.onGround && alpha > STALL;

    let cl = CL0 + flap.cl + CL_ALPHA * clamp(alpha, -STALL, STALL);
    if (s.stall) cl *= clamp(1 - (alpha - STALL) * 4, 0.4, 1);
    const cd = CD0 + flap.cd + K * cl * cl + (s.stall ? 0.15 : 0);

    const q = 0.5 * RHO * s.speed * s.speed;
    const lift = q * AREA * cl;
    const drag = q * AREA * cd;
    const { thrustAcceleration } = propeller.update(enginePower, s.speed);
    const thrust = MASS * thrustAcceleration;

    // Atitude
    s.pitch += c.pitch * 14 * D2R * authority * dt;
    // Estabilidade longitudinal: no ar, o nariz busca o ângulo de ataque compensado
    if (!s.onGround) {
      const trimAlpha = clamp(c.trim ?? 4, -1, 12) * D2R;
      s.pitch += (trimAlpha - alpha) * authority * dt;
    }
    if (c.roll !== 0) s.bank += c.roll * 35 * D2R * authority * dt;
    else s.bank -= s.bank * Math.min(1, 0.3 * dt); // estabilidade lateral suave
    s.bank = clamp(s.bank, -60 * D2R, 60 * D2R);
    if (s.stall) s.pitch -= 10 * D2R * dt; // nariz cai no estol
    s.pitch = clamp(s.pitch, -30 * D2R, 30 * D2R);

    if (s.onGround) {
      const normal = Math.max(0, MASS * G - lift - thrust * Math.sin(s.pitch));
      const friction = (c.brake ? 0.4 : 0.03) * normal;
      s.speed = Math.max(0,
        s.speed + (thrust - drag - friction) / MASS * dt);
      s.pitch = clamp(s.pitch, 0, 14 * D2R);
      if (c.pitch === 0) s.pitch -= s.pitch * Math.min(1, dt);
      s.bank = 0;
      s.gamma = 0;
      s.heading += c.yaw * Math.min(s.speed, 8) / 8 *
        clamp(20 / Math.max(s.speed, 20), 0.3, 1) * 0.5 * dt;
      s.heading -= torque * Math.min(s.speed, 15) / 15 * 0.006 * dt;
      s.slip = 0;
      if (normal === 0) s.onGround = false;
    } else {
      const v = Math.max(s.speed, 8);
      s.speed = Math.max(8, s.speed +
        ((thrust * Math.cos(alpha) - drag) / MASS - G * Math.sin(s.gamma)) * dt);
      const up = lift + thrust * Math.sin(alpha);
      s.gamma += (up * Math.cos(s.bank) - MASS * G * Math.cos(s.gamma)) /
        (MASS * v) * dt;
      s.gamma = clamp(s.gamma, -60 * D2R, 45 * D2R);
      s.heading += (up * Math.sin(s.bank) / (MASS * v * Math.cos(s.gamma)) +
        (s.slip ?? 0) * 0.6) * dt;
      // O leme gera derrapagem gradual, que também inclina o avião
      s.slip = (s.slip ?? 0) + (c.yaw * 0.14 - torque * 0.008 - (s.slip ?? 0)) *
        Math.min(1, 2 * dt);
      s.bank = clamp(s.bank + s.slip * 0.6 * dt, -60 * D2R, 60 * D2R);
    }

    const groundBefore = groundHeight(s.x, s.z);
    const horizontal = s.speed * Math.cos(s.gamma) * dt;
    s.x += Math.sin(s.heading) * horizontal;
    s.z -= Math.cos(s.heading) * horizontal;
    s.verticalSpeed = s.speed * Math.sin(s.gamma);
    s.y += s.verticalSpeed * dt;

    const ground = groundHeight(s.x, s.z);
    if (s.onGround) {
      s.y = ground;
    } else if (s.y < ground) {
      // Toque no solo: conta a velocidade de aproximação à superfície.
      // Degraus, como a borda da pista, não entram na inclinação.
      const rise = ground - groundBefore;
      const slopeSpeed = Math.abs(rise) < 0.5 ? rise / dt : 0;
      s.crashed = s.verticalSpeed - slopeSpeed < -3.5 ||
        Math.abs(s.bank) > 15 * D2R || s.pitch < -3 * D2R;
      if (s.crashed) s.speed = 0;
      Object.assign(s, {
        y: ground, gamma: 0, bank: 0, verticalSpeed: 0, onGround: true
      });
    }
    return s;
  }

  reset();
  return { state: s, update, reset };
}
