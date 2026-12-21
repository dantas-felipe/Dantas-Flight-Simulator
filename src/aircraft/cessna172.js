
export const cessna172Config = Object.freeze({
  id: 'cessna172',

  name: 'Cessna 172',

  modelPath: './assets/aircraft/cessna172.glb',

  fuel: Object.freeze({
    leftCapacityKg: 20,
    rightCapacityKg: 20,
    initialLeftKg: 20,
    initialRightKg: 20,
    lowFuelWarningKg: 8
  }),

  engine: Object.freeze({
    type: 'piston',
    configuration: 'four-cylinder',
    ignitionPositions: ['OFF', 'LEFT', 'RIGHT', 'BOTH']
  }),

  instruments: Object.freeze({
    idleFuelFlowKgPerHour: 1.1,
    maxFuelFlowKgPerHour: 34
  })
});
