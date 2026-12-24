
export function createPropellerSystem(config = {}) {
  const MAX_THRUST_ACCELERATION =
    config.maxThrustAcceleration ?? 6.0;

  const ENGINE_POWER_W = config.enginePowerW ?? 107000;
  const AIRCRAFT_MASS_KG = config.aircraftMassKg ?? 1050;

  const MIN_EFFICIENCY =
    config.minEfficiency ?? 0.45;

  const MAX_EFFICIENCY =
    config.maxEfficiency ?? 0.85;

  const PEAK_EFFICIENCY_SPEED =
    config.peakEfficiencySpeed ?? 35;

  const EFFICIENCY_SPEED_RANGE =
    config.efficiencySpeedRange ?? 100;

  function update(enginePower, airspeed) {
    const power = Math.max(
      0,
      Math.min(1, Number(enginePower) || 0)
    );

    const speed = Math.max(
      0,
      Number(airspeed) || 0
    );

    const efficiency = Math.max(
      MIN_EFFICIENCY,
      Math.min(
        MAX_EFFICIENCY,
        MAX_EFFICIENCY -
          Math.abs(speed - PEAK_EFFICIENCY_SPEED) /
          EFFICIENCY_SPEED_RANGE
      )
    );

    const powerLimitedAcceleration =
      ENGINE_POWER_W * efficiency /
      (AIRCRAFT_MASS_KG * Math.max(speed, 1));
    const thrustAcceleration = power *
      Math.min(MAX_THRUST_ACCELERATION, powerLimitedAcceleration);

    return {
      thrustAcceleration,
      efficiency
    };
  }

  return {
    update
  };
}
