
export function setupOrientation() {
  const overlay = document.createElement('div');

  overlay.id = 'orientation-screen';

  overlay.innerHTML = `
    <div class="orientation-card">
      <div class="orientation-icon">↔</div>
      <h2>DFS</h2>
      <p>Para uma melhor experiência, utilize o simulador na horizontal.</p>
      <button type="button" id="orientation-button">
        ATIVAR MODO PAISAGEM
      </button>
      <small id="orientation-status"></small>
    </div>
  `;

  const style = document.createElement('style');

  style.textContent = `
    #orientation-screen {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 10000;
      align-items: center;
      justify-content: center;
      padding: 24px;
      color: white;
      background: #080e16;
      font-family: Arial, sans-serif;
      text-align: center;
    }

    #orientation-screen.visible {
      display: flex;
    }

    .orientation-card {
      width: min(340px, 100%);
    }

    .orientation-icon {
      font-size: 64px;
      color: #83cfff;
    }

    .orientation-card h2 {
      letter-spacing: 4px;
    }

    .orientation-card p {
      color: #b8c7d5;
      line-height: 1.5;
    }

    #orientation-button {
      width: 100%;
      min-height: 48px;
      margin-top: 18px;
      color: white;
      background: #176b9e;
      border: 1px solid #66b9eb;
      border-radius: 8px;
      font-weight: bold;
    }

    #orientation-status {
      display: block;
      margin-top: 12px;
      color: #a9d6f4;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(overlay);

  const button = overlay.querySelector('#orientation-button');
  const status = overlay.querySelector('#orientation-status');

  function update() {
    const portrait = window.innerHeight > window.innerWidth;
    overlay.classList.toggle('visible', portrait);
  }

  button.addEventListener('click', async () => {
    status.textContent = 'Solicitando orientação horizontal...';

    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }

      if (screen.orientation?.lock) {
        await screen.orientation.lock('landscape');
      } else {
        throw new Error('Bloqueio de orientação não disponível.');
      }

      status.textContent = 'Modo paisagem ativado.';
    } catch (error) {
      status.textContent =
        'Gire o celular manualmente para a horizontal.';
    }

    update();
  });

  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);

  update();
}
