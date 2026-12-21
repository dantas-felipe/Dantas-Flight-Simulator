
export function createFuelSystem(config = {}) {
  const defaults = {
    leftCapacityKg: 20,
    rightCapacityKg: 20,
    initialLeftKg: 20,
    initialRightKg: 20,
    lowFuelWarningKg: 8
  };

  const settings = { ...defaults, ...config };

  function nonNegative(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, number) : 0;
  }

  const leftCapacity = nonNegative(settings.leftCapacityKg);
  const rightCapacity = nonNegative(settings.rightCapacityKg);
  const lowFuelWarning = nonNegative(settings.lowFuelWarningKg);

  let leftFuel = Math.min(
    leftCapacity,
    nonNegative(settings.initialLeftKg)
  );

  let rightFuel = Math.min(
    rightCapacity,
    nonNegative(settings.initialRightKg)
  );

  let selector = 'BOTH';

  function setSelector(position) {
    if (!['LEFT', 'RIGHT', 'BOTH'].includes(position)) {
      return false;
    }

    selector = position;
    return true;
  }

  function getSelectedFuel() {
    if (selector === 'LEFT') return leftFuel;
    if (selector === 'RIGHT') return rightFuel;

    return leftFuel + rightFuel;
  }

  function hasFuel() {
    return getSelectedFuel() > 0.001;
  }

  function consume(deltaTime, fuelFlowKgPerHour) {
    const dt = nonNegative(deltaTime);
    const flow = nonNegative(fuelFlowKgPerHour);

    const requestedKg = flow * dt / 3600;

    if (selector === 'LEFT') {
      leftFuel = Math.max(0, leftFuel - requestedKg);

    } else if (selector === 'RIGHT') {
      rightFuel = Math.max(0, rightFuel - requestedKg);

    } else {
      const total = leftFuel + rightFuel;

      if (total > 0) {
        const consumed = Math.min(total, requestedKg);
        const leftRatio = leftFuel / total;

        leftFuel = Math.max(
          0,
          leftFuel - consumed * leftRatio
        );

        rightFuel = Math.max(
          0,
          rightFuel - consumed * (1 - leftRatio)
        );
      }
    }

    return getState();
  }

  function refuel(leftAmountKg = 0, rightAmountKg = 0) {
    leftFuel = Math.min(
      leftCapacity,
      leftFuel + nonNegative(leftAmountKg)
    );

    rightFuel = Math.min(
      rightCapacity,
      rightFuel + nonNegative(rightAmountKg)
    );

    return getState();
  }

  function getState() {
    const totalFuel = leftFuel + rightFuel;
    const selectedFuel = getSelectedFuel();

    return {
      selector,
      leftFuelKg: leftFuel,
      rightFuelKg: rightFuel,
      totalFuelKg: totalFuel,
      selectedFuelKg: selectedFuel,
      leftCapacityKg: leftCapacity,
      rightCapacityKg: rightCapacity,

      // O aviso considera o combustível disponível
      // conforme a posição atual do seletor.
      lowFuel: selectedFuel <= lowFuelWarning,

      empty: selectedFuel <= 0.001
    };
  }

  return {
    setSelector,
    hasFuel,
    consume,
    refuel,
    getState
  };
}
