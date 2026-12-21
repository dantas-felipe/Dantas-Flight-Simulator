
export function createHUD() {
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  const aircraftStatus = document.createElement('div');
  const speedDisplay = document.createElement('div');
  const rpmDisplay = document.createElement('div');
  const engineStatus = document.createElement('div');

  aircraftStatus.textContent = 'Aeronave: carregando...';
  speedDisplay.textContent = 'Velocidade: 0.0 unidades/s';
  rpmDisplay.textContent = 'RPM: 0';
  engineStatus.textContent = 'Motor: DESLIGADO';

  container.append(
    aircraftStatus,
    speedDisplay,
    rpmDisplay,
    engineStatus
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
      const rotation = Number(rpm) || 0;

      rpmDisplay.textContent =
        'RPM: ' + Math.round(rotation);

      if (starting) {
        engineStatus.textContent = 'Motor: DANDO PARTIDA...';
      } else {
        engineStatus.textContent = running
          ? 'Motor: LIGADO'
          : 'Motor: DESLIGADO';
      }
    }
  };
}
