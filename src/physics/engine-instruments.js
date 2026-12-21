export function createEngineInstruments(config = {}) {
  const IDLE_FUEL_FLOW_KG_H =
    Number(config.idleFuelFlowKgPerHour) || 1.1;

  const MAX_FUEL_FLOW_KG_H =
    Number(config.maxFuelFlowKgPerHour) || 34;

  let oilTemperature = 20;
  let oilPressure = 0;

  function update(deltaTime, engineState) {
    const dt = Math.max(0, Number(deltaTime) || 0);

    const running = engineState.running;
    const starting = engineState.starting;
    const rpm = Math.max(0, engineState.rpm || 0);
    const power = Math.max(0, engineState.power || 0);

    const manifoldPressure = running
      ? 10 + power * 18
      : 29.9;

    const fuelFlow = running
      ? IDLE_FUEL_FLOW_KG_H +
        power * (MAX_FUEL_FLOW_KG_H - IDLE_FUEL_FLOW_KG_H)
      : starting
        ? IDLE_FUEL_FLOW_KG_H * 0.5
        : 0;

    const targetOilPressure = running || starting
      ? Math.min(55, rpm / 2400 * 55)
      : 0;

    const pressureResponse = 1 - Math.exp(-5 * dt);

    oilPressure +=
      (targetOilPressure - oilPressure) * pressureResponse;

    const targetOilTemperature = running ? 90 : 20;

    const temperatureResponse = 1 - Math.exp(-dt / 240);

    oilTemperature +=
      (targetOilTemperature - oilTemperature) *
      temperatureResponse;

    return {
      manifoldPressure,
      fuelFlowKgPerHour: fuelFlow,
      oilPressure,
      oilTemperature
    };
  }

  return {
    update
  };
}