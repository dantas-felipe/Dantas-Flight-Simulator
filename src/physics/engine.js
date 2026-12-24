
export function createEngineSystem(config = {}) {
  const IDLE_RPM = config.idleRPM ?? 700;
  const MAX_RPM = config.maxRPM ?? 2700;
  const STARTER_RPM = config.starterRPM ?? 350;
  const STARTER_DURATION = config.starterDuration ?? 1.8;
  const STARTER_RESPONSE = config.starterResponse ?? 8;
  const RPM_RESPONSE = config.rpmResponse ?? 4;
  const RPM_DECAY = config.rpmDecay ?? 2.5;

  const MAX_PROPELLER_LOAD = config.maxPropellerLoad ?? 350;
  const PROPELLER_LOAD_SPEED = config.propellerLoadSpeed ?? 70;
  const SINGLE_MAGNETO_FACTOR = config.singleMagnetoFactor ?? 0.9;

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
    if (!['OFF', 'LEFT', 'RIGHT', 'BOTH'].includes(position)) {
      return;
    }

    ignition = position;

    if (ignition === 'OFF') {
      running = false;
      starting = false;
      starterElapsed = 0;
    }
  }

  function start(fuelAvailable = true) {
    if (
      running ||
      starting ||
      ignition !== 'BOTH' ||
      !fuelAvailable
    ) {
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

  function update(deltaTime, airspeed = 0, fuelAvailable = true) {
    const dt = Math.max(0, Number(deltaTime) || 0);
    const speed = Math.max(0, Number(airspeed) || 0);

    if (ignition === 'OFF' || !fuelAvailable) {
      running = false;
      starting = false;
      starterElapsed = 0;
    }

    let propellerLoad = 0;

    if (starting) {
      starterElapsed += dt;

      const response = 1 - Math.exp(-STARTER_RESPONSE * dt);
      rpm += (STARTER_RPM - rpm) * response;

      if (starterElapsed >= STARTER_DURATION) {
        starting = false;
        running = true;
        rpm = Math.max(rpm, IDLE_RPM);
      }
    }

    if (running) {
      // Hélice de passo fixo: a carga é máxima parado e alivia com a velocidade.
      propellerLoad = (throttle / 100) *
        (1 - Math.min(speed / PROPELLER_LOAD_SPEED, 1)) *
        MAX_PROPELLER_LOAD;

      const targetRPM =
        IDLE_RPM +
        (throttle / 100) * (MAX_RPM - IDLE_RPM) -
        propellerLoad;

      const response = 1 - Math.exp(-RPM_RESPONSE * dt);
      rpm += (targetRPM - rpm) * response;
    } else if (!starting) {
      rpm *= Math.exp(-RPM_DECAY * dt);

      if (rpm < 1) {
        rpm = 0;
      }
    }

    const magnetoFactor =
      ignition === 'BOTH' ? 1 : SINGLE_MAGNETO_FACTOR;

    const powerOutput = running
      ? (throttle / 100) *
        Math.min(1, (rpm + propellerLoad) / MAX_RPM) *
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
