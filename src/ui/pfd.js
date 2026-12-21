// Painel primário de voo: horizonte, velocidade, altitude, razão de subida e proa.
export function createPFD() {
  const W = 340, H = 180, scale = Math.min(window.devicePixelRatio || 1, 2);
  const style = document.createElement('style');
  style.textContent = `
    #pfd{position:fixed;top:56px;left:50%;transform:translateX(-50%);width:min(340px,94vw);
      border-radius:10px;pointer-events:none;z-index:3}
    @media (orientation:landscape){#pfd{top:6px;width:300px}}
    body.systems #pfd, body:not(.systems) #flight{display:none}`;
  document.head.appendChild(style);
  const canvas = document.body.appendChild(document.createElement('canvas'));
  canvas.id = 'pfd';
  canvas.width = W * scale;
  canvas.height = H * scale;
  const g = canvas.getContext('2d');
  g.scale(scale, scale);

  function text(value, x, y, size = 12, color = '#fff') {
    g.fillStyle = color;
    g.font = `bold ${size}px Arial`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(value, x, y);
  }
  function line(x1, y1, x2, y2, color = '#fff', width = 1.5) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }
  // Fita vertical com o valor atual no centro
  function tape(x, value, step, pxPerUnit, label) {
    g.save();
    g.beginPath();
    g.rect(x, 0, 62, H);
    g.clip();
    g.fillStyle = '#111418';
    g.fillRect(x, 0, 62, H);
    const first = Math.ceil((value - 90 / pxPerUnit) / step) * step;
    for (let v = first; v <= value + 90 / pxPerUnit; v += step) {
      const y = 90 - (v - value) * pxPerUnit;
      line(x + 4, y, x + 12, y);
      text(v, x + 36, y, 11, '#c8ced4');
    }
    g.fillStyle = '#000';
    g.fillRect(x + 2, 78, 58, 24);
    text(Math.round(value), x + 31, 90, 15);
    text(label, x + 31, 10, 10, '#8fd3ff');
    g.restore();
  }

  return function draw(s) {
    const pitch = s.pitch * 180 / Math.PI;
    const heading = Math.round((s.heading * 180 / Math.PI % 360 + 360) % 360) % 360;

    // Horizonte artificial (3 px por grau)
    g.save();
    g.beginPath();
    g.rect(62, 0, W - 124, H);
    g.clip();
    g.translate(W / 2, 90);
    g.rotate(-s.bank);
    g.translate(0, pitch * 3);
    g.fillStyle = '#2f7fd0';
    g.fillRect(-300, -400, 600, 400);
    g.fillStyle = '#7a5230';
    g.fillRect(-300, 0, 600, 400);
    line(-300, 0, 300, 0);
    for (let d = -30; d <= 30; d += 10) {
      if (d === 0) continue;
      line(-24, -d * 3, 24, -d * 3);
      text(Math.abs(d), 36, -d * 3, 10);
    }
    g.restore();

    // Símbolo do avião
    line(130, 90, 155, 90, '#ffd21f', 4);
    line(185, 90, 210, 90, '#ffd21f', 4);
    line(167, 90, 173, 90, '#ffd21f', 4);

    tape(0, s.speed * 1.944, 10, 2.4, 'KT');
    tape(W - 62, s.y * 3.281, 100, 0.24, 'FT');

    g.fillStyle = '#000a';
    g.fillRect(140, 4, 60, 20);
    text(String(heading).padStart(3, '0') + '°', W / 2, 14, 13);
    g.fillStyle = '#000a';
    g.fillRect(132, H - 24, 76, 20);
    text(Math.round(s.verticalSpeed * 196.85 / 10) * 10 + ' fpm', W / 2, H - 14);

    const warning = s.crashed ? 'BATIDA: toque em Reiniciar'
      : s.stall ? 'ESTOL' : '';
    if (warning) {
      g.fillStyle = '#b3261e';
      g.fillRect(75, 38, 190, 24);
      text(warning, W / 2, 50);
    }
  };
}
