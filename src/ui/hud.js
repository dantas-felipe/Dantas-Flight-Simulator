
import { createPFD } from './pfd.js';

export function createHUD() {
  const drawPFD = createPFD();
  const container = document.getElementById('hud');

  if (!container) {
    throw new Error('Painel HUD não encontrado.');
  }

  container.replaceChildren();

  const style = document.createElement('style');

  style.textContent = `
    #hud {
      position: fixed;
      inset: 0;
      width: 100%;
      max-width: none;
      max-height: none;
      padding: 0;
      margin: 0;
      overflow: visible;
      color: #f4f7fa;
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      font-family: Arial, sans-serif;
      z-index: 20;
      pointer-events: none;
    }

    #hud * {
      box-sizing: border-box;
    }

    #dfs-engine-panel,
    #dfs-fuel-panel {
      position: fixed;
      top: 12px;
      width: 145px;
      padding: 10px;
      color: #f5f7fa;
      background: rgba(35, 45, 57, .68);
      border: 1px solid rgba(220, 235, 248, .17);
      border-radius: 12px;
      box-shadow: 0 3px 12px rgba(0,0,0,.18);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    #dfs-engine-panel {
      left: 12px;
    }

    #dfs-fuel-panel {
      right: 12px;
    }

    .dfs-panel-title {
      margin-bottom: 8px;
      color: #c2d0dc;
      font-size: 9px;
      font-weight: bold;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .dfs-data-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 5px;
      min-height: 23px;
      border-bottom: 1px solid rgba(255,255,255,.08);
    }

    .dfs-data-label {
      color: #c2cbd4;
      font-size: 10px;
    }

    .dfs-data-value {
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      text-align: right;
      white-space: nowrap;
    }

    #dfs-engine-status {
      color: #ffd27a;
    }

    #dfs-flight-strip {
      position: fixed;
      left: 12px;
      right: 12px;
      bottom: 10px;
      min-height: 48px;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      align-items: center;
      gap: 2px;
      padding: 5px 8px;
      color: white;
      background: rgba(35, 45, 57, .76);
      border: 1px solid rgba(220,235,248,.2);
      border-radius: 11px;
      box-shadow: 0 3px 12px rgba(0,0,0,.2);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    .dfs-strip-item {
      min-width: 0;
      text-align: center;
      white-space: nowrap;
    }

    .dfs-strip-label {
      display: block;
      margin-bottom: 3px;
      color: #b8c5d0;
      font-size: 8px;
      letter-spacing: .5px;
    }

    .dfs-strip-value {
      display: block;
      overflow: hidden;
      color: #fff;
      font-size: 13px;
      font-weight: bold;
      text-overflow: ellipsis;
    }

    .dfs-strip-unit {
      color: #c2ccd5;
      font-size: 9px;
      font-weight: normal;
    }

    #dfs-warning {
      position: fixed;
      top: 215px;
      left: 50%;
      transform: translateX(-50%);
      display: none;
      padding: 8px 14px;
      color: white;
      background: rgba(155, 35, 35, .88);
      border: 1px solid rgba(255,180,180,.5);
      border-radius: 8px;
      font-size: 11px;
      font-weight: bold;
      text-align: center;
      white-space: nowrap;
    }

    #dfs-warning.active {
      display: block;
    }

    #dfs-aircraft-status {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      max-width: 35vw;
      overflow: hidden;
      color: rgba(255,255,255,.85);
      font-size: 9px;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-shadow: 0 1px 3px #000;
    }

    #flight {
      display: none !important;
    }

    @media (max-width: 650px) {
      #dfs-engine-panel,
      #dfs-fuel-panel {
        top: 8px;
        width: 112px;
        padding: 7px;
      }

      #dfs-engine-panel {
        left: 8px;
      }

      #dfs-fuel-panel {
        right: 8px;
      }

      .dfs-panel-title {
        font-size: 8px;
        margin-bottom: 5px;
      }

      .dfs-data-row {
        min-height: 19px;
      }

      .dfs-data-label {
        font-size: 8px;
      }

      .dfs-data-value {
        font-size: 9px;
      }

      #dfs-flight-strip {
        left: 7px;
        right: 7px;
        bottom: 7px;
        min-height: 43px;
        padding: 4px 3px;
      }

      .dfs-strip-label {
        font-size: 7px;
      }

      .dfs-strip-value {
        font-size: 11px;
      }

      #dfs-aircraft-status {
        top: 5px;
        max-width: 30vw;
        font-size: 8px;
      }
    }

    @media (max-height: 420px) {
      #dfs-engine-panel,
      #dfs-fuel-panel {
        top: 7px;
      }

      #dfs-flight-strip {
        bottom: 6px;
        min-height: 39px;
      }
    }

    /* Tema DFS: cinza translúcido, só o essencial na tela */
    body:not(.systems) #dfs-engine-panel, body:not(.systems) #dfs-fuel-panel,
    body:not(.pfd-on) #pfd, body.systems #pfd, body #dfs-aircraft-status { display: none !important; }
    body #dfs-engine-panel { left: 100px; top: 8px; background: rgba(58,64,72,.52); }
    body #dfs-fuel-panel { right: 90px; top: 8px; background: rgba(58,64,72,.52); }
    body #pfd { top: 8px; bottom: auto; width: min(260px, 32vw); box-shadow: none; }
    body #dfs-flight-strip {
      left: 56px; right: 10px; bottom: 6px; min-height: 36px; padding: 0 8px; z-index: 30;
      background: rgba(58,64,72,.52); border: 1px solid rgba(255,255,255,.14); border-radius: 10px; box-shadow: none;
      font-family: system-ui, sans-serif; font-variant-numeric: tabular-nums;
    }
    body .dfs-strip-item + .dfs-strip-item { border: 0; }
    body .dfs-strip-label { display: inline; margin-right: 5px; color: rgba(255,255,255,.5); font-size: 9px; }
    body .dfs-strip-value { display: inline; font-size: 14px; font-weight: 700; }
    body #dfs-warning { top: 60px; z-index: 40; }
    body #throttle {
      left: 10px !important; right: auto !important; bottom: 48px !important;
      transform: scale(.75); transform-origin: bottom left; box-shadow: none !important;
      background: rgba(58,64,72,.52) !important; border: 1px solid rgba(255,255,255,.14) !important;
    }
    body #keys button, body #sys {
      width: 66px; min-width: 66px; min-height: 40px; padding: 0 2px; margin: 0;
      font: 700 11px system-ui, sans-serif; text-transform: uppercase;
      background: rgba(58,64,72,.52); border: 1px solid rgba(255,255,255,.14); border-radius: 0;
    }
    body #sys { top: 8px; right: 10px; border-radius: 10px 10px 0 0; }
    body #keys { left: auto; bottom: auto; top: 48px; right: 10px; grid-template-columns: 66px; gap: 0; }
    body #keys #reset { border-radius: 0 0 10px 10px; }
    body #keys #trim-up, body #keys #trim-down { position: fixed; left: 10px; }
    body #keys #trim-up { top: 24px; border-radius: 10px 10px 0 0; }
    body #keys #trim-down { top: 64px; border-radius: 0 0 10px 10px; }
    body #keys #brake {
      position: fixed; right: 10px; bottom: 58px; width: 58px; min-width: 58px; height: 58px;
      border-radius: 50%; border: 2px solid #ff9a8a; font-size: 9px;
    }
    body #keys #brake::before { content: 'P'; display: block; font-size: 20px; }
    body #keys #brake.on { background: rgba(170,50,45,.75); }
    body #stick {
      left: auto; right: 82px; bottom: 54px; width: 130px; height: 130px;
      background: transparent; border: 1px solid rgba(255,255,255,.28);
    }
    body #stick i { left: 41px; top: 41px; width: 46px; height: 46px; background: rgba(255,255,255,.8); }
    body #rudder {
      -webkit-appearance: none; appearance: none; position: fixed; left: 80px; bottom: 50px;
      width: min(150px, 22vw); height: 30px; margin: 0; padding: 0 6px; z-index: 900; touch-action: none;
      background: linear-gradient(rgba(255,255,255,.35), rgba(255,255,255,.35)) center / 85% 2px no-repeat, rgba(58,64,72,.52);
      border: 1px solid rgba(255,255,255,.14); border-radius: 16px;
    }
    body #rudder::-webkit-slider-thumb {
      -webkit-appearance: none; width: 30px; height: 22px; border-radius: 11px; background: #eee;
    }
  `;

  document.head.appendChild(style);

  function createElement(tag, className, parent, id) {
    const element = document.createElement(tag);
    element.className = className;

    if (id) element.id = id;

    parent.appendChild(element);
    return element;
  }

  function createPanel(id, title) {
    const panel = createElement(
      'section',
      '',
      container,
      id
    );

    const heading = createElement(
      'div',
      'dfs-panel-title',
      panel
    );

    heading.textContent = title;

    return panel;
  }

  function createRow(parent, label, id) {
    const row = createElement(
      'div',
      'dfs-data-row',
      parent
    );

    const name = createElement(
      'span',
      'dfs-data-label',
      row
    );

    name.textContent = label;

    const value = createElement(
      'span',
      'dfs-data-value',
      row,
      id
    );

    value.textContent = '--';

    return value;
  }

  function createStripItem(parent, label, id, unit) {
    const item = createElement(
      'div',
      'dfs-strip-item',
      parent
    );

    const title = createElement(
      'span',
      'dfs-strip-label',
      item
    );

    title.textContent = label;

    const value = createElement(
      'span',
      'dfs-strip-value',
      item,
      id
    );

    value.textContent = '--';

    if (unit) {
      const suffix = createElement(
        'span',
        'dfs-strip-unit',
        value
      );

      suffix.textContent = ' ' + unit;
    }

    return value;
  }

  function setValue(element, value) {
    element.textContent = value;
  }

  function number(value, decimals = 0) {
    const n = Number(value);

    return Number.isFinite(n)
      ? n.toFixed(decimals)
      : '--';
  }

  const enginePanel = createPanel(
    'dfs-engine-panel',
    'Motor'
  );

  const rpmDisplay = createRow(
    enginePanel,
    'RPM',
    'dfs-rpm'
  );

  const engineStatus = createRow(
    enginePanel,
    'Estado',
    'dfs-engine-status'
  );

  const mapDisplay = createRow(
    enginePanel,
    'MAP',
    'dfs-map'
  );

  const oilPressureDisplay = createRow(
    enginePanel,
    'Óleo',
    'dfs-oil-pressure'
  );

  const oilTemperatureDisplay = createRow(
    enginePanel,
    'Temp.',
    'dfs-oil-temperature'
  );

  const fuelFlowDisplay = createRow(
    enginePanel,
    'Consumo',
    'dfs-fuel-flow'
  );

  const fuelPanel = createPanel(
    'dfs-fuel-panel',
    'Combustível'
  );

  const totalFuelDisplay = createRow(
    fuelPanel,
    'Total',
    'dfs-fuel-total'
  );

  const leftFuelDisplay = createRow(
    fuelPanel,
    'Esquerdo',
    'dfs-fuel-left'
  );

  const rightFuelDisplay = createRow(
    fuelPanel,
    'Direito',
    'dfs-fuel-right'
  );

  const selectorDisplay = createRow(
    fuelPanel,
    'Seletor',
    'dfs-fuel-selector'
  );

  const status = createElement(
    'div',
    '',
    container,
    'dfs-aircraft-status'
  );

  status.textContent = 'DFS | INICIALIZANDO';

  const warning = createElement(
    'div',
    '',
    container,
    'dfs-warning'
  );

  const strip = createElement(
    'div',
    '',
    container,
    'dfs-flight-strip'
  );

  const speedDisplay = createStripItem(
    strip,
    'SPD',
    'dfs-speed',
    'kt'
  );

  const altitudeDisplay = createStripItem(
    strip,
    'ALT',
    'dfs-altitude',
    'ft'
  );

  const headingDisplay = createStripItem(
    strip,
    'HDG',
    'dfs-heading',
    '°'
  );

  const verticalSpeedDisplay = createStripItem(
    strip,
    'V/S',
    'dfs-vertical-speed',
    'fpm'
  );

  const rpmStripDisplay = createStripItem(
    strip,
    'RPM',
    'dfs-strip-rpm',
    ''
  );

  const fuelStripDisplay = createStripItem(
    strip,
    'FUEL',
    'dfs-strip-fuel',
    'kg'
  );

  return {
    setAircraftStatus(message) {
      setValue(status, message);
    },

    updateFlight(s) {
      drawPFD(s);

      // O modelo usa m/s, metros e radianos.
      const speedKt = Math.max(0, Number(s.speed) || 0) * 1.943844;
      const altitudeFt = Math.max(0, Number(s.y) || 0) * 3.28084;

      const heading = (
        (Number(s.heading) * 180 / Math.PI % 360 + 360) % 360
      );

      const verticalSpeedFpm =
        (Number(s.verticalSpeed) || 0) * 196.8504;

      setValue(speedDisplay, number(speedKt, 0));
      setValue(altitudeDisplay, number(altitudeFt, 0));
      setValue(headingDisplay, String(Math.round(heading)).padStart(3, '0'));
      setValue(verticalSpeedDisplay, number(verticalSpeedFpm, 0));

      let message = '';

      if (s.crashed) {
        message = 'BATIDA — REINICIE A AERONAVE';
      } else if (s.stall) {
        message = 'ESTOL — REDUZA O ÂNGULO DE ATAQUE';
      }

      warning.textContent = message;
      warning.classList.toggle('active', Boolean(message));
    },

    updateEngine(rpm, running, starting = false) {
      const value = Math.round(Number(rpm) || 0);

      setValue(rpmDisplay, String(value));
      setValue(rpmStripDisplay, String(value));

      setValue(
        engineStatus,
        starting ? 'PARTIDA' : running ? 'LIGADO' : 'DESLIGADO'
      );

      engineStatus.style.color = running
        ? '#91e5a6'
        : starting
          ? '#ffd27a'
          : '#ffffff';
    },

    updateEngineInstruments(data) {
      setValue(mapDisplay, number(data.manifoldPressure, 1) + ' inHg');
      setValue(
        oilPressureDisplay,
        number(data.oilPressure, 0) + ' PSI'
      );

      setValue(
        oilTemperatureDisplay,
        number(data.oilTemperature, 0) + ' °C'
      );

      setValue(
        fuelFlowDisplay,
        number(data.fuelFlowKgPerHour, 1) + ' kg/h'
      );
    },

    updateFuel(data) {
      setValue(totalFuelDisplay, number(data.totalFuelKg, 1) + ' kg');
      setValue(leftFuelDisplay, number(data.leftFuelKg, 1) + ' kg');
      setValue(rightFuelDisplay, number(data.rightFuelKg, 1) + ' kg');
      setValue(selectorDisplay, data.selector || '--');
      setValue(fuelStripDisplay, number(data.totalFuelKg, 1));

      if (data.empty) {
        fuelPanel.style.borderColor = 'rgba(255,90,90,.8)';
      } else if (data.lowFuel) {
        fuelPanel.style.borderColor = 'rgba(255,190,70,.8)';
      } else {
        fuelPanel.style.borderColor = 'rgba(220,235,248,.17)';
      }
    }
  };
}
