export function createFuelSystem(config = {}) {
  const DEFAULT_CONFIG = {
    leftCapacityKg: 68,
    rightCapacityKg: 68,
    initialLeftKg: 68,
    initialRightKg: 68,
    lowFuelWarningKg: 20
  };

  const settings = {
    ...DEFAULT_CONFIG,
    ...config
  };

  function validAmount(value, maximum) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
      return 0;
    }

    return Math.max(0, Math.min(maximum, amount));
  }

  const leftCapacity = Math.max(
    0,
    Number(settings.leftCapacityKg) || 0
  );

  const rightCapacity = Math.max(
    0,
    Number(settings.rightCapacityKg) || 0
  );

  const lowFuelWarning = Math.max(
    0,
    Number(settings.lowFuelWarningKg) || 0
  );

  let leftFuel = validAmount(
    settings.initialLeftKg,
    leftCapacity
  );

  let rightFuel = validAmount(
    settings.initialRightKg,
    rightCapacity
  );

  let selector = 'BOTH';

  function setSelector(position) {
    const validPositions = [
      'LEFT',
      'RIGHT',
      'BOTH'
    ];

    if (!validPositions.includes(position)) {
      return false;
    }

    selector = position;
    return true;
  }

  function getSelectedFuel() {
    if (selector === 'LEFT') {
      return leftFuel;
    }

    if (selector === 'RIGHT') {
      return rightFuel;
    }

    return leftFuel + rightFuel;
  }

  function hasFuel() {
    return getSelectedFuel() > 0.001;
  }

  function consume(deltaTime, fuelFlowKgPerHour) {
    const dt = Math.max(
      0,
      Number(deltaTime) || 0
    );

    const flow = Math.max(
      0,
      Number(fuelFlowKgPerHour) || 0
    );

    // Converte kg/h para consumo no intervalo em segundos.
    const requestedFuel = flow * dt / 3600;

    if (selector === 'LEFT') {
      const consumed = Math.min(
        leftFuel,
        requestedFuel
      );

      leftFuel -= consumed;
    }

    else if (selector === 'RIGHT') {
      const consumed = Math.min(
        rightFuel,
        requestedFuel
      );

      rightFuel -= consumed;
    }

    else {
      const totalFuel = leftFuel + rightFuel;

      if (totalFuel > 0) {
        const consumed = Math.min(
          totalFuel,
          requestedFuel
        );

        const leftShare = leftFuel / totalFuel;

        leftFuel -= consumed * leftShare;
        rightFuel -= consumed * (1 - leftShare);
      }
    }

    leftFuel = Math.max(0, leftFuel);
    rightFuel = Math.max(0, rightFuel);

    return getState();
  }

  function refuel(leftAmount = 0, rightAmount = 0) {
    leftFuel = validAmount(
      leftFuel + Math.max(0, Number(leftAmount) || 0),
      leftCapacity
    );

    rightFuel = validAmount(
      rightFuel + Math.max(0, Number(rightAmount) || 0),
      rightCapacity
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
      lowFuel: totalFuel <= lowFuelWarning,
      empty: !hasFuel()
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