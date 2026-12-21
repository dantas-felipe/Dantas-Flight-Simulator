
export function createPropellerSystem() {
  // Parâmetros iniciais simplificados
  const MAX_THRUST_ACCELERATION = 6.0;

  function update(enginePower, airspeed) {
    const power = Math.max(
      0,
      Math.min(1, Number(enginePower) || 0)
    );

    const speed = Math.max(
      0,
      Number(airspeed) || 0
    );

    // Eficiência simplificada da hélice
    const efficiency = Math.max(
      0.45,
      Math.min(
        0.85,
        0.85 - Math.abs(speed - 35) / 100
      )
    );

    // Tração convertida em aceleração
    const thrustAcceleration =
      power *
      MAX_THRUST_ACCELERATION *
      efficiency;

    return {
      thrustAcceleration,
      efficiency
    };
  }

  return {
    update
  };
}
