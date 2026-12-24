
// Painel primário de voo do DFS.
// Exibe horizonte artificial, velocidade, altitude,
// proa, razão de subida e alertas.

export function createPFD() {
  const W = 360;
  const H = 190;
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);

  const style = document.createElement('style');

  style.textContent = `
    #pfd {
      position: fixed;
      top: 28px;
      left: 50%;
      transform: translateX(-50%);
      width: min(360px, 96vw);
      height: auto;
      aspect-ratio: 360 / 190;
      border: 1px solid rgba(210,230,245,.3);
      border-radius: 12px;
      background: rgba(8,14,22,.86);
      box-shadow: 0 5px 22px rgba(0,0,0,.35);
      pointer-events: none;
      z-index: 4;
    }

    @media (orientation: landscape) {
      #pfd {
        top: 28px;
        width: min(340px, 48vw);
      }
    }

    @media (max-height: 420px) {
      #pfd {
        top: 24px;
        width: min(300px, 44vw);
      }
    }
  `;

  document.head.appendChild(style);

  const canvas = document.createElement('canvas');
  canvas.id = 'pfd';
  canvas.width = W * scale;
  canvas.height = H * scale;

  document.body.appendChild(canvas);

  const g = canvas.getContext('2d');
  g.scale(scale, scale);

  function line(x1, y1, x2, y2, color = '#fff', width = 1.5) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }

  function text(value, x, y, size = 12, color = '#fff') {
    g.fillStyle = color;
    g.font = `bold ${size}px Arial`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(value, x, y);
  }

  function panel(x, y, width, height) {
    g.fillStyle = 'rgba(5,10,16,.88)';
    g.fillRect(x, y, width, height);
    g.strokeStyle = 'rgba(190,215,235,.22)';
    g.lineWidth = 1;
    g.strokeRect(x, y, width, height);
  }

  function tape(x, value, step, pxPerUnit, label) {
    g.save();

    g.beginPath();
    g.rect(x, 0, 64, H);
    g.clip();

    g.fillStyle = 'rgba(5,10,16,.94)';
    g.fillRect(x, 0, 64, H);

    const range = 90 / pxPerUnit;
    const first = Math.ceil((value - range) / step) * step;

    for (
      let v = first;
      v <= value + range;
      v += step
    ) {
      const y = 95 - (v - value) * pxPerUnit;

      line(x + 5, y, x + 13, y, '#aebbc8', 1);
      text(Math.round(v), x + 38, y, 10, '#dce5ed');
    }

    panel(x + 3, 82, 58, 26);

    text(
      Math.round(value),
      x + 32,
      95,
      14,
      '#ffffff'
    );

    text(label, x + 32, 13, 10, '#83cfff');

    g.restore();
  }

  function drawHorizon(s) {
    const pitch = s.pitch * 180 / Math.PI;

    g.save();

    g.beginPath();
    g.rect(64, 0, W - 128, H);
    g.clip();

    g.translate(W / 2, 95);
    g.rotate(-s.bank);
    g.translate(0, pitch * 3);

    // Céu
    g.fillStyle = '#287fc0';
    g.fillRect(-300, -500, 600, 500);

    // Solo
    g.fillStyle = '#795337';
    g.fillRect(-300, 0, 600, 500);

    line(-300, 0, 300, 0, '#ffffff', 2);

    // Marcas de atitude
    for (let d = -30; d <= 30; d += 10) {
      if (d === 0) continue;

      const y = -d * 3;
      const width = d % 20 === 0 ? 34 : 20;

      line(-width, y, width, y, '#ffffff', 1.2);
      text(String(Math.abs(d)), width + 17, y, 9);
    }

    g.restore();

    // Símbolo central da aeronave
    line(135, 95, 160, 95, '#ffd42a', 3);
    line(200, 95, 225, 95, '#ffd42a', 3);
    line(174, 95, 186, 95, '#ffd42a', 3);
    line(180, 89, 180, 101, '#ffd42a', 2);
  }

  function drawBankScale(bank) {
    const centerX = W / 2;
    const centerY = 34;
    const radius = 23;

    for (let deg = -60; deg <= 60; deg += 10) {
      const angle = (deg * Math.PI / 180) - Math.PI / 2;

      const inner = radius - (deg % 30 === 0 ? 8 : 4);
      const outer = radius;

      line(
        centerX + Math.cos(angle) * inner,
        centerY + Math.sin(angle) * inner,
        centerX + Math.cos(angle) * outer,
        centerY + Math.sin(angle) * outer,
        '#e6edf3',
        1
      );
    }

    const pointerAngle = -bank - Math.PI / 2;

    g.fillStyle = '#ffd42a';
    g.beginPath();
    g.arc(
      centerX + Math.cos(pointerAngle) * radius,
      centerY + Math.sin(pointerAngle) * radius,
      3,
      0,
      Math.PI * 2
    );
    g.fill();
  }

  function drawHeadingTape(heading) {
    const centerX = W / 2;
    const first = Math.ceil((heading - 60) / 10) * 10;

    panel(82, 130, 196, 30);

    for (let degrees = first; degrees <= heading + 60; degrees += 10) {
      const offset = degrees - heading;
      const x = centerX + offset * 1.5;
      const normalized = (degrees % 360 + 360) % 360;
      const majorTick = Math.round(normalized) % 30 === 0;

      line(x, 134, x, 134 + (majorTick ? 7 : 4), '#aebbc8', 1);

      if (majorTick) {
        text(
          String(Math.round(normalized)).padStart(3, '0'),
          x,
          150,
          8,
          '#dce5ed'
        );
      }
    }

    panel(153, 132, 54, 24);
    text(
      String(Math.round(heading) % 360).padStart(3, '0') + '°',
      centerX,
      144,
      12
    );
  }

  return function draw(s) {
    g.clearRect(0, 0, W, H);

    drawHorizon(s);
    drawBankScale(s.bank);

    tape(0, s.speed * 1.944, 10, 2.4, 'KTS');
    tape(W - 64, s.y * 3.281, 100, 0.24, 'FT');

    const heading = Math.round(
      (s.heading * 180 / Math.PI % 360 + 360) % 360
    ) % 360;
    drawHeadingTape(heading);

    panel(100, H - 26, 82, 20);

    text(
      'V/S ' + Math.round(s.verticalSpeed * 196.85 / 10) * 10 + ' FPM',
      141,
      H - 16,
      9
    );

    panel(188, H - 26, 74, 20);
    text(
      'FLAP ' + (Number(s.flaps) || 0),
      225,
      H - 16,
      9
    );

    // Alertas
    const warning = s.crashed
      ? 'BATIDA'
      : s.stall
        ? 'ESTOL'
        : '';

    if (warning) {
      g.fillStyle = 'rgba(170,30,30,.94)';
      g.fillRect(90, 48, 180, 24);

      text(warning, W / 2, 60, 12, '#ffffff');
    }
  };
}
  