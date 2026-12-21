import { createPFD } from './pfd.js';

export function createHUD() {
  const drawPFD = createPFD();
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  const aircraftStatus = document.createElement('div');
  const rpmDisplay = document.createElement('div');
  const engineStatus = document.createElement('div');

  const manifoldDisplay = document.createElement('div');
  const fuelFlowDisplay = document.createElement('div');
  const oilPressureDisplay = document.createElement('div');
  const oilTemperatureDisplay = document.createElement('div');

  const fuelSeparator = document.createElement('div');
  const fuelDisplay = document.createElement('div');
  const fuelWarningDisplay = document.createElement('div');

  aircraftStatus.textContent = 'Aeronave: carregando...';
  rpmDisplay.textContent = 'RPM: 0';
  engineStatus.textContent = 'Motor: DESLIGADO';

  const separator = document.createElement('div');
  separator.textContent = '--- INSTRUMENTOS DO MOTOR ---';

  fuelSeparator.textContent = '--- SISTEMA DE COMBUSTÍVEL ---';

  fuelWarningDisplay.style.fontWeight = 'bold';
  fuelWarningDisplay.style.color = '#ff7777';

  container.append(
    aircraftStatus,
    rpmDisplay,
    engineStatus,
    separator,
    manifoldDisplay,
    fuelFlowDisplay,
    oilPressureDisplay,
    oilTemperatureDisplay,
    fuelSeparator,
    fuelDisplay,
    fuelWarningDisplay
  );

  return {
    setAircraftStatus(message) {
      aircraftStatus.textContent = message;
    },

    updateFlight(s) {
      drawPFD(s);
      const deg = (s.heading * 180 / Math.PI % 360 + 360) % 360;
      const warning = s.crashed ? 'BATIDA: toque em Reiniciar'
        : s.stall ? 'ESTOL: baixe o nariz' : '';
      document.getElementById('flight').textContent =
        Math.round(s.speed * 1.944) + ' kt | ' +
        Math.round(s.y * 3.281) + ' ft | ' +
        Math.round(s.verticalSpeed * 196.85) + ' fpm | ' +
        String(Math.round(deg) % 360).padStart(3, '0') + '°' +
        (warning ? ' | ' + warning : '');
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
        'Fuel Flow: ' +
        data.fuelFlowKgPerHour.toFixed(1) + ' kg/h';

      oilPressureDisplay.textContent =
        'Oil Pressure: ' + data.oilPressure.toFixed(1) + ' PSI';

      oilTemperatureDisplay.textContent =
        'Oil Temperature: ' + data.oilTemperature.toFixed(1) + ' °C';
    },

    updateFuel(data) {
      fuelDisplay.textContent =
        'Tanque esquerdo: ' + data.leftFuelKg.toFixed(1) + ' kg | ' +
        'Direito: ' + data.rightFuelKg.toFixed(1) + ' kg | ' +
        'Total: ' + data.totalFuelKg.toFixed(1) + ' kg | ' +
        'Seletor: ' + data.selector;

      if (data.empty) {
        fuelWarningDisplay.textContent =
          'ATENÇÃO: SEM COMBUSTÍVEL NO TANQUE SELECIONADO';
      } else if (data.lowFuel) {
        fuelWarningDisplay.textContent =
          'ATENÇÃO: COMBUSTÍVEL BAIXO';
      } else {
        fuelWarningDisplay.textContent = '';
      }
    }
  };
}