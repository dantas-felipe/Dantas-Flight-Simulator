
export function setupThrottle(onThrottleChange) {
  const panel = document.createElement('div');

  panel.style.cssText = `
    position: fixed;
    right: 18px;
    bottom: 20px;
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

  const title = document.createElement('div');
  title.textContent = 'THROTTLE';
  title.style.cssText =
    'text-align:center;font-size:11px;font-weight:bold;margin-top:10px;';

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
  `;

  const knob = document.createElement('div');
  knob.style.cssText = `
    position: absolute;
    width: 34px;
    height: 34px;
    left: 32px;
    top: 167px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #777, #222 65%, #080808);
    border: 2px solid #999;
    box-shadow: 0 3px 6px #000;
    cursor: grab;
    touch-action: none;
  `;

  const labels = document.createElement('div');
  labels.innerHTML = `
    <div style="position:absolute;top:34px;left:8px;font-size:9px;">FULL</div>
    <div style="position:absolute;bottom:29px;left:8px;font-size:9px;">IDLE</div>
  `;

  const readout = document.createElement('div');
  readout.style.cssText =
    'position:absolute;bottom:8px;width:100%;text-align:center;font-size:11px;font-weight:bold;';
  readout.textContent = '0%';

  const minY = 48;
  const maxY = 215;
  let dragging = false;

  function updatePower(clientY) {
    const rect = panel.getBoundingClientRect();
    const y = Math.max(minY, Math.min(maxY, clientY - rect.top));

    const power = Math.round(
      100 * (maxY - y) / (maxY - minY)
    );

    knob.style.top = `${y - minY}px`;
    readout.textContent = `${power}%`;

    onThrottleChange(power);
  }

  knob.addEventListener('pointerdown', (e) => {
    dragging = true;
    knob.setPointerCapture(e.pointerId);
    e.stopPropagation();
  });

  knob.addEventListener('pointermove', (e) => {
    if (dragging) updatePower(e.clientY);
  });

  knob.addEventListener('pointerup', () => {
    dragging = false;
  });

  knob.addEventListener('pointercancel', () => {
    dragging = false;
  });

  panel.append(title, track, knob, labels, readout);
  document.body.appendChild(panel);
}
