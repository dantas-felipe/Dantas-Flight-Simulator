export function createHUD() {
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  const aircraftStatus = document.createElement('div');

  aircraftStatus.textContent = 'Aeronave: carregando...';
  container.appendChild(aircraftStatus);

  return {
    setAircraftStatus(message) {
      aircraftStatus.textContent = message;
    },

    updateSpeed(speed) {
      aircraftStatus.textContent =
        'Cessna 172 | Velocidade: ' +
        speed.toFixed(1) +
        ' unidades/s';
    }
  };
}