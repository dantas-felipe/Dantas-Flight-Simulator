export function setupFuelSelector(onFuelChange) {
  const panel = document.createElement('div');

  panel.style.cssText = `
    position: fixed;
    left: 220px;
    bottom: 20px;
    width: 145px;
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
  title.textContent = 'FUEL SELECTOR';

  title.style.cssText = `
    text-align: center;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1px;
    margin-bottom: 10px;
  `;

  const options = document.createElement('div');

  options.style.cssText = `
    display: grid;
    grid-template-columns: 1fr;
    gap: 6px;
  `;

  let selected = 'BOTH';

  function updateButtons() {
    for (const button of options.children) {
      const active = button.dataset.position === selected;

      button.style.background = active ? '#a87524' : '#252a30';
      button.style.borderColor = active ? '#ffd27a' : '#687078';
    }
  }

  for (const position of ['LEFT', 'RIGHT', 'BOTH']) {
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
      onFuelChange(selected);
    });

    options.appendChild(button);
  }

  panel.append(title, options);
  document.body.appendChild(panel);

  updateButtons();
  onFuelChange(selected);

  return {
    panel,
    getPosition() {
      return selected;
    }
  };
}