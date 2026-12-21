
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
  rpmDisplay.textContent = 'RPM: 700';
  engineStatus.textContent = 'Motor: LIGADO';

  container.appendChild(aircraftStatus);
  container.appendChild(speedDisplay);
  container.appendChild(rpmDisplay);
  container.appendChild(engineStatus);

  return {
    setAircraftStatus(message) {
      aircraftStatus.textContent = message;
    },

    updateSpeed(speed) {
      const value = Number(speed) || 0;

      speedDisplay.textContent =
        'Velocidade: ' + value.toFixed(1) + ' unidades/s';
    },

    updateEngine(rpm, running) {
      const rotation = Number(rpm) || 0;

      rpmDisplay.textContent =
        'RPM: ' + Math.round(rotation);

      engineStatus.textContent =
        running ? 'Motor: LIGADO' : 'Motor: DESLIGADO';
    }
  };
}
