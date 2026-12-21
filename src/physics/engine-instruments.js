
export function createEngineInstruments() {
  let oilTemperature = 20;
  let oilPressure = 0;

  function update(deltaTime, engineState) {
    const dt = Math.max(0, Number(deltaTime) || 0);

    const running = engineState.running;
    const starting = engineState.starting;
    const rpm = Math.max(0, engineState.rpm || 0);
    const power = Math.max(0, engineState.power || 0);

    // Pressão de admissão (modelo simplificado)
    const manifoldPressure = running
      ? 10 + power * 18
      : 29.9;

    // Consumo de combustível
    const fuelFlow = running
      ? 0.4 + power * 12
      : starting ? 0.2 : 0;

    // Pressão do óleo
    const targetOilPressure = running || starting
      ? Math.min(55, rpm / 2400 * 55)
      : 0;

    const pressureResponse = 1 - Math.exp(-5 * dt);

    oilPressure +=
      (targetOilPressure - oilPressure) * pressureResponse;

    // Temperatura do óleo
    const targetOilTemperature = running ? 90 : 20;

    const temperatureResponse =
      1 - Math.exp(-dt / 240);

    oilTemperature +=
      (targetOilTemperature - oilTemperature) *
      temperatureResponse;

    return {
      manifoldPressure,
      fuelFlow,
      oilPressure,
      oilTemperature
    };
  }

  return {
    update
  };
}
