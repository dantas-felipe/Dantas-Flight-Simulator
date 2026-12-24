
export function setupThrottle(onThrottleChange) {
  // Painel da manete
  const panel = document.createElement('div');

  panel.id = 'throttle';
  panel.style.cssText = `
    position: fixed;
    right: max(18px, env(safe-area-inset-right));
    bottom: max(20px, env(safe-area-inset-bottom));
    width: 100px;
    height: 260px;
    background: linear-gradient(145deg, #30343a, #111418);
    border: 2px solid #626970;
    border-radius: 12px;
    box-shadow: 0 5px 15px #0009;
    z-index: 1000;
    color: white;
    font-family: Arial, sans-serif;
    touch-action: none;
    user-select: none;
  `;

  // Identificação
  const title = document.createElement('div');
  title.textContent = 'THROTTLE';
  title.style.cssText = `
    text-align: center;
    font-size: 11px;
    font-weight: bold;
    margin-top: 10px;
    letter-spacing: 1px;
  `;

  // Trilho vertical
  const track = document.createElement('div');
  track.style.cssText = `
    position: absolute;
    top: 48px;
    bottom: 45px;
    left: 43px;
    width: 12px;
    background: #080a0c;
    border: 1px solid #777;
    border-radius: 8px;
    pointer-events: none;
  `;

  // Puxador
  const knob = document.createElement('div');
  knob.style.cssText = `
    position: absolute;
    width: 44px;
    height: 44px;
    left: 27px;
    top: 176px;
    border-radius: 50%;
    background: radial-gradient(
      circle at 35% 30%,
      #888,
      #333 65%,
      #080808
    );
    border: 2px solid #999;
    box-shadow: 0 3px 6px #000;
    cursor: grab;
    touch-action: none;
    z-index: 2;
  `;

  // Indicações de potência
  const full = document.createElement('div');
  full.textContent = 'FULL';
  full.style.cssText = `
    position: absolute;
    top: 34px;
    left: 8px;
    font-size: 9px;
    pointer-events: none;
  `;

  const idle = document.createElement('div');
  idle.textContent = 'IDLE';
  idle.style.cssText = `
    position: absolute;
    bottom: 29px;
    left: 8px;
    font-size: 9px;
    pointer-events: none;
  `;

  // Indicador numérico
  const readout = document.createElement('div');
  readout.textContent = '0%';
  readout.style.cssText = `
    position: absolute;
    bottom: 8px;
    width: 100%;
    text-align: center;
    font-size: 11px;
    font-weight: bold;
    pointer-events: none;
  `;

  // Limites do centro do puxador
  const minY = 65;
  const maxY = 198;

  let dragging = false;
  let activePointer = null;
  let power = 0;

  // Atualiza a potência pela posição vertical
  function updatePower(clientY) {
    const rect = panel.getBoundingClientRect();

    const y = Math.max(
      minY,
      Math.min(maxY, (clientY - rect.top) * panel.offsetHeight / rect.height)
    );

    power = Math.round(
      100 * (maxY - y) / (maxY - minY)
    );

    knob.style.top = `${y - 22}px`;
    readout.textContent = `${power}%`;

    onThrottleChange(power);
  }

  // Início do movimento
  knob.addEventListener('pointerdown', (event) => {
    event.preventDefault();

    dragging = true;
    activePointer = event.pointerId;

    knob.setPointerCapture(event.pointerId);
    knob.style.cursor = 'grabbing';

    updatePower(event.clientY);
  });

  // Movimento da manete
  knob.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerId !== activePointer) {
      return;
    }

    updatePower(event.clientY);
  });

  // Finalização do movimento
  function stopDragging(event) {
    if (event.pointerId !== activePointer) return;

    dragging = false;
    activePointer = null;
    knob.style.cursor = 'grab';
  }

  knob.addEventListener('pointerup', stopDragging);
  knob.addEventListener('pointercancel', stopDragging);
  knob.addEventListener('lostpointercapture', stopDragging);

  // Montagem do painel
  panel.append(
    title,
    track,
    full,
    idle,
    knob,
    readout
  );

  document.body.appendChild(panel);

  // Inicializa em marcha lenta
  onThrottleChange(power);

  return {
    getPower() {
      return power;
    }
  };
}
