export function setupThrottle(onThrottleChange) {
  const panel = document.createElement('div');

  panel.style.cssText = `
    position: fixed;
    right: 20px;
    bottom: 25px;
    width: 220px;
    padding: 14px;
    background: rgba(25, 30, 35, 0.92);
    border: 1px solid #777;
    border-radius: 10px;
    color: white;
    z-index: 1000;
    font-family: Arial, sans-serif;
    touch-action: none;
  `;

  const title = document.createElement('div');
  title.textContent = 'THROTTLE';
  title.style.cssText = `
    font-size: 13px;
    font-weight: bold;
    margin-bottom: 12px;
    letter-spacing: 2px;
  `;

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  slider.value = '0';

  slider.style.cssText = `
    width: 100%;
    accent-color: #d0d0d0;
    cursor: pointer;
  `;

  const value = document.createElement('div');
  value.textContent = 'POTÊNCIA: 0%';
  value.style.cssText = `
    font-size: 12px;
    text-align: center;
    margin-top: 8px;
  `;

  slider.addEventListener('input', () => {
    const power = Number(slider.value);

    value.textContent = `POTÊNCIA: ${power}%`;

    onThrottleChange(power);
  });

  panel.appendChild(title);
  panel.appendChild(slider);
  panel.appendChild(value);

  document.body.appendChild(panel);
}
