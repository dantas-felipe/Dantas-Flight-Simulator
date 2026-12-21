
export function setupIgnition(onIgnitionChange, onStart) {
  const panel = document.createElement('div');

  panel.style.cssText = `
    position: fixed;
    left: 18px;
    bottom: 20px;
    width: 190px;
    padding: 12px;
    background: linear-gradient(145deg, #30343a, #111418);
    border: 2px solid #626970;
    border-radius: 12px;
    box-shadow: 0 5px 15px #0009;
    z-index: 1000;
    color: white;
    font-family: Arial, sans-serif;
    user-select: none;
  `;

  const title = document.createElement('div');
  title.textContent = 'IGNITION';
  title.style.cssText = `
    text-align: center;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 1px;
    margin-bottom: 10px;
  `;

  const positions = ['OFF', 'LEFT', 'RIGHT', 'BOTH'];
  const selector = document.createElement('div');

  selector.style.cssText = `
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  `;

  let selected = 'OFF';

  function updateButtons() {
    for (const button of selector.children) {
      const active = button.dataset.position === selected;

      button.style.background = active ? '#a87524' : '#252a30';
      button.style.borderColor = active ? '#ffd27a' : '#687078';
    }
  }

  for (const position of positions) {
    const button = document.createElement('button');

    button.type = 'button';
    button.textContent = position;
    button.dataset.position = position;

    button.style.cssText = `
      min-height: 34px;
      color: white;
      background: #252a30;
      border: 1px solid #687078;
      border-radius: 5px;
      font-weight: bold;
      font-size: 11px;
    `;

    button.addEventListener('click', () => {
      selected = position;
      updateButtons();
      onIgnitionChange(selected);
    });

    selector.appendChild(button);
  }

  const startButton = document.createElement('button');
  startButton.type = 'button';
  startButton.textContent = 'START ENGINE';

  startButton.style.cssText = `
    width: 100%;
    min-height: 40px;
    margin-top: 10px;
    color: white;
    background: #285b38;
    border: 1px solid #6ca77b;
    border-radius: 6px;
    font-weight: bold;
    font-size: 12px;
  `;

  startButton.addEventListener('click', () => {
    onStart();
  });

  panel.append(title, selector, startButton);
  document.body.appendChild(panel);

  updateButtons();

  onIgnitionChange(selected);

  return {
    panel,
    getPosition() {
      return selected;
    }
  };
}
