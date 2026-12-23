
import { createPFD } from './pfd.js';

export function createHUD() {
  const drawPFD = createPFD();
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  // Remove o conteúdo antigo que estava no index.html.
  container.replaceChildren();

  const style = document.createElement('style');
  style.textContent = `
    #hud {
      position: fixed;
      top: 64px;
      right: 12px;
      left: auto;
      width: min(245px, 42vw);
      max-height: 45vh;
      overflow-y: auto;
      padding: 12px;
      color: #f2f6fa;
      background: linear-gradient(
        145deg,
        rgba(27,35,44,.94),
        rgba(8,13,19,.91)
      );
      border: 1px solid rgba(190,215,235,.25);
      border-radius: 12px;
      box-shadow: 0 5px 20px rgba(0,0,0,.35);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font: 12px Arial, sans-serif;
      z-index: 5;
      pointer-events: none;
    }

    #hud .hud-header {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 9px;
      border-bottom: 1px solid #ffffff24;
    }

    #hud .hud-brand {
      font-size: 11px;
      font-weight: bold;
      letter-spacing: 1px;
    }

    #hud .hud-status {
      color: #a9d6f4;
      font-size: 9px;
      text-align: right;
    }

    #hud .hud-section {
      padding-top: 10px;
    }

    #hud .hud-title {
      margin-bottom: 6px;
      color: #86bde5;
      font-size: 9px;
      font-weight: bold;
      letter-spacing: 1px;
    }

    #hud .hud-row {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      padding: 4px 0;
      border-bottom: 1px solid #ffffff0c;
    }

    #hud .hud-label {
      color: #aebbc7;
    }

    #hud .hud-value {
      color: #fff;
      font-weight: bold;
      text-align: right;
    }

    #hud .hud-warning {
      display: none;
      margin-top: 8px;
      padding: 7px;
      border-radius: 6px;
      color: #ffd1cc;
      background: rgba(170,35,35,.28);
      font-size: 10px;
      font-weight: bold;
    }

    #hud .hud-warning.active {
      display: block;
    }

    #flight {
      display: none !important;
    }

    @media (orientation: portrait) {
      #hud {
        top: 210px;
        right: 10px;
        width: min(185px, 46vw);
      }
    }

    @media (orientation: landscape) {
      #hud {
        top: 64px;
        right: 12px;
        width: min(220px, 30vw);
      }
    }
  `;

  document.head.appendChild(style);

  function createElement(tag, className, parent) {
    const element = document.createElement(tag);
    element.className = className;
    parent.appendChild(element);
    return element;
  }

  const header = createElement(
    'div',
    'hud-header',
    container
  );

  const brand = createElement(
    'div',
    'hud-brand',
    header
  );

  const status = createElement(
    'div',
    'hud-status',
    header
  );

  brand.textContent = 'DFS | FLIGHT DATA';
  status.textContent = 'CARREGANDO';

  function createSection(title) {
    const section = createElement(
      'section',
      'hud-section',
      container
    );

    const heading = createElement(
      'div',
      'hud-title',
      section
    );

    heading.textContent = title;

    return section;
  }

  function createRow(parent, label) {
    const row = createElement(
      'div',
      'hud-row',
      parent
    );

    const name = createElement(
      'span',
      'hud-label',
      row
    );

    const value = createElement(
      'span',
      'hud-value',
      row
    );

    name.textContent = label;
    value.textContent = '--';

    return value;
  }

  const engineSection = createSection('MOTOR');

  const rpmDisplay = createRow(engineSection, 'Rotação');
  const engineStatus = createRow(engineSection, 'Estado');
  const manifoldDisplay = createRow(engineSection, 'Pressão MAP');
  const fuelFlowDisplay = createRow(engineSection, 'Consumo');
  const oilPressureDisplay = createRow(engineSection, 'Pressão óleo');
  const oilTemperatureDisplay = createRow(engineSection, 'Temperatura óleo');

  const fuelSection = createSection('COMBUSTÍVEL');

  const leftFuelDisplay = createRow(fuelSection, 'Tanque esquerdo');
  const rightFuelDisplay = createRow(fuelSection, 'Tanque direito');
  const totalFuelDisplay = createRow(fuelSection, 'Total disponível');
  const selectorDisplay = createRow(fuelSection, 'Seletor');

  const flightWarning = createElement(
    'div',
    'hud-warning',
    container
  );

  const fuelWarning = createElement(
    'div',
    'hud-warning',
    container
  );

  function format(value, decimals = 1) {
    const number = Number(value);

    return Number.isFinite(number)
      ? number.toFixed(decimals)
      : '--';
  }

  function showWarning(element, message) {
    element.textContent = message;
    element.classList.toggle('active', Boolean(message));
  }

  return {
    setAircraftStatus(message) {
      status.textContent = message;
    },

    updateFlight(s) {
      drawPFD(s);

      const warning = s.crashed
        ? 'BATIDA: toque em Reiniciar'
        : s.stall
          ? 'ESTOL: baixe o nariz'
          : '';

      showWarning(flightWarning, warning);
    },

    updateEngine(rpm, running, starting = false) {
      rpmDisplay.textContent =
        Math.round(Number(rpm) || 0) + ' RPM';

      engineStatus.textContent = starting
        ? 'DANDO PARTIDA'
        : running
          ? 'LIGADO'
          : 'DESLIGADO';

      engineStatus.style.color = running
        ? '#8ee6a7'
        : starting
          ? '#ffd27a'
          : '#d0d7df';
    },

    updateEngineInstruments(data) {
      manifoldDisplay.textContent =
        format(data.manifoldPressure) + ' inHg';

      fuelFlowDisplay.textContent =
        format(data.fuelFlowKgPerHour) + ' kg/h';

      oilPressureDisplay.textContent =
        format(data.oilPressure) + ' PSI';

      oilTemperatureDisplay.textContent =
        format(data.oilTemperature) + ' °C';
    },

    updateFuel(data) {
      leftFuelDisplay.textContent =
        format(data.leftFuelKg) + ' kg';

      rightFuelDisplay.textContent =
        format(data.rightFuelKg) + ' kg';

      totalFuelDisplay.textContent =
        format(data.totalFuelKg) + ' kg';

      selectorDisplay.textContent =
        data.selector || '--';

      let warning = '';

      if (data.empty) {
        warning = 'SEM COMBUSTÍVEL NO TANQUE SELECIONADO';
      } else if (data.lowFuel) {
        warning = 'COMBUSTÍVEL BAIXO';
      }

      showWarning(fuelWarning, warning);
    }
  };
}
