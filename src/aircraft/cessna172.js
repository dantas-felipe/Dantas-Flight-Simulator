
export const cessna172Config = Object.freeze({
  id: 'cessna172',

  name: 'Cessna 172',

  modelPath: './assets/aircraft/cessna172.glb',

  fuel: Object.freeze({
    leftCapacityKg: 72,
    rightCapacityKg: 72,
    initialLeftKg: 72,
    initialRightKg: 72,
    lowFuelWarningKg: 14
  }),

  engine: Object.freeze({
    type: 'piston',
    configuration: 'four-cylinder',

    ignitionPositions: ['OFF', 'LEFT', 'RIGHT', 'BOTH'],

    idleRPM: 700,
    maxRPM: 2700,

    starterRPM: 350,
    starterDuration: 1.8,
    starterResponse: 8,

    rpmResponse: 4,
    rpmDecay: 2.5,

    maxPropellerLoad: 180,
    propellerLoadSpeed: 70,
    singleMagnetoFactor: 0.9
  }),

  
  propeller: Object.freeze({
    maxThrustAcceleration: 2.6,
    minEfficiency: 0.45,
    maxEfficiency: 0.85,
    peakEfficiencySpeed: 35,
    efficiencySpeedRange: 100
  }),


  instruments: Object.freeze({
    idleFuelFlowKgPerHour: 1.1,
    maxFuelFlowKgPerHour: 34
  })
});
