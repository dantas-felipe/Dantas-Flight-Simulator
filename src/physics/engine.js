
export function createEngineSystem() {
  // Parâmetros iniciais simplificados do motor
  const IDLE_RPM = 700;
  const MAX_RPM = 2700;
  const RPM_RESPONSE = 4;

  let throttle = 0;
  let running = true;
  let rpm = IDLE_RPM;

  function setThrottle(power) {
    throttle = Math.max(
      0,
      Math.min(100, Number(power) || 0)
    );
  }

  function setRunning(state) {
    running = Boolean(state);
  }

  function update(deltaTime, airspeed = 0) {
    const speed = Math.max(0, airspeed);

    // Carga simplificada da hélice
    const propellerLoad = Math.min(
      speed / 70,
      1
    ) * 180;

    // Rotação desejada do motor
    const targetRPM = running
      ? IDLE_RPM + (throttle / 100) * (MAX_RPM - IDLE_RPM) - propellerLoad
      : 0;

    // Transição suave da rotação
    const response = 1 - Math.exp(
      -RPM_RESPONSE * Math.max(0, deltaTime)
    );

    rpm += (targetRPM - rpm) * response;

    // Potência disponível
    const powerOutput = running
      ? (throttle / 100) * (rpm / MAX_RPM)
      : 0;

    return {
      running,
      rpm: Math.max(0, rpm),
      power: Math.max(0, Math.min(1, powerOutput))
    };
  }

  return {
    setThrottle,
    setRunning,
    update,

    getRPM() {
      return rpm;
    },

    isRunning() {
      return running;
    }
  };
}
