
export function createHUD() {
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  const aircraftStatus = document.createElement('div');
  const speedDisplay = document.createElement('div');
  const rpmDisplay = document.createElement('div');
  const engineStatus = document.createElement('div');

  const manifoldDisplay = document.createElement('div');
  const fuelFlowDisplay = document.createElement('div');
  const oilPressureDisplay = document.createElement('div');
  const oilTemperatureDisplay = document.createElement('div');

  aircraftStatus.textContent = 'Aeronave: carregando...';
  speedDisplay.textContent = 'Velocidade: 0.0 unidades/s';
  rpmDisplay.textContent = 'RPM: 0';
  engineStatus.textContent = 'Motor: DESLIGADO';

  const separator = document.createElement('div');
  separator.textContent = '--- INSTRUMENTOS DO MOTOR ---';

  container.append(
    aircraftStatus,
    speedDisplay,
    rpmDisplay,
    engineStatus,
    separator,
    manifoldDisplay,
    fuelFlowDisplay,
    oilPressureDisplay,
    oilTemperatureDisplay
  );

  return {
    setAircraftStatus(message) {
      aircraftStatus.textContent = message;
    },

    updateSpeed(speed) {
      const value = Number(speed) || 0;

      speedDisplay.textContent =
        'Velocidade: ' + value.toFixed(1) + ' unidades/s';
    },

    updateEngine(rpm, running, starting = false) {
      rpmDisplay.textContent =
        'RPM: ' + Math.round(Number(rpm) || 0);

      if (starting) {
        engineStatus.textContent = 'Motor: DANDO PARTIDA...';
      } else {
        engineStatus.textContent = running
          ? 'Motor: LIGADO'
          : 'Motor: DESLIGADO';
      }
    },

    updateEngineInstruments(data) {
      manifoldDisplay.textContent =
        'MAP: ' + data.manifoldPressure.toFixed(1) + ' inHg';

      fuelFlowDisplay.textContent =
        'Fuel Flow: ' + data.fuelFlow.toFixed(1) + ' GPH';

      oilPressureDisplay.textContent =
        'Oil Pressure: ' + data.oilPressure.toFixed(1) + ' PSI';

      oilTemperatureDisplay.textContent =
        'Oil Temperature: ' + data.oilTemperature.toFixed(1) + ' °C';
    }
  };
}
