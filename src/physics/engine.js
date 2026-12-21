
export function createEngineSystem() {
  const IDLE_RPM = 700;
  const MAX_RPM = 2700;
  const STARTER_RPM = 350;
  const STARTER_DURATION = 1.8;

  const RPM_RESPONSE = 4;

  let throttle = 0;
  let running = false;
  let starting = false;
  let ignition = 'OFF';
  let rpm = 0;
  let starterElapsed = 0;

  function setThrottle(power) {
    throttle = Math.max(
      0,
      Math.min(100, Number(power) || 0)
    );
  }

  function setIgnition(position) {
    const validPositions = ['OFF', 'LEFT', 'RIGHT', 'BOTH'];

    if (!validPositions.includes(position)) {
      return;
    }

    ignition = position;

    if (ignition === 'OFF') {
      running = false;
      starting = false;
      starterElapsed = 0;
    }
  }

  function start() {
    if (running || starting || ignition !== 'BOTH') {
      return false;
    }

    starting = true;
    starterElapsed = 0;
    rpm = 0;

    return true;
  }

  function setRunning(state) {
    running = Boolean(state);

    if (!running) {
      starting = false;
      starterElapsed = 0;
    }
  }

  function update(deltaTime, airspeed = 0) {
    const dt = Math.max(0, Number(deltaTime) || 0);
    const speed = Math.max(0, Number(airspeed) || 0);

    if (ignition === 'OFF') {
      running = false;
      starting = false;
    }

    if (starting) {
      starterElapsed += dt;

      const response = 1 - Math.exp(-8 * dt);

      rpm += (STARTER_RPM - rpm) * response;

      if (starterElapsed >= STARTER_DURATION) {
        starting = false;
        running = true;
        rpm = Math.max(rpm, IDLE_RPM);
      }
    }

    if (running) {
      const propellerLoad = Math.min(
        speed / 70,
        1
      ) * 180;

      const targetRPM =
        IDLE_RPM +
        (throttle / 100) * (MAX_RPM - IDLE_RPM) -
        propellerLoad;

      const response = 1 - Math.exp(
        -RPM_RESPONSE * dt
      );

      rpm += (targetRPM - rpm) * response;
    }

    const magnetoFactor =
      ignition === 'BOTH' ? 1 : 0.9;

    const powerOutput = running
      ? (throttle / 100) *
        (rpm / MAX_RPM) *
        magnetoFactor
      : 0;

    return {
      running,
      starting,
      ignition,
      rpm: Math.max(0, rpm),
      power: Math.max(0, Math.min(1, powerOutput))
    };
  }

  return {
    setThrottle,
    setIgnition,
    setRunning,
    start,
    update,

    getRPM() {
      return rpm;
    },

    isRunning() {
      return running;
    }
  };
}
