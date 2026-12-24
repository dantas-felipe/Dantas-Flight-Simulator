// Texturas geradas por código (sem arquivos para baixar).
function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function canvasTexture(THREE, size, repeatX, repeatY, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function speckle(g, size, rnd, count, colors, min, max) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    g.fillRect(rnd() * size, rnd() * size, min + rnd() * (max - min), min + rnd() * (max - min));
  }
}

// Campos, caatinga e terra, em tons do Agreste. Repete sem emendas.
export function groundTexture(THREE, repeat) {
  return canvasTexture(THREE, 1024, repeat, repeat, (g, size) => {
    const rnd = random(7);
    g.fillStyle = '#8a8250';
    g.fillRect(0, 0, size, size);
    const wrapped = (paint) => {
      for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) { g.save(); g.translate(dx, dy); paint(); g.restore(); }
      }
    };
    const tones = ['#6f7a3c', '#55662f', '#a08a55', '#b59a68', '#7d8a46', '#94704a'];
    for (let i = 0; i < 170; i++) {
      const x = rnd() * size, y = rnd() * size, w = 30 + rnd() * 110, h = 30 + rnd() * 110;
      const angle = rnd() * 3, field = rnd() < 0.4;
      g.fillStyle = tones[Math.floor(rnd() * tones.length)];
      g.globalAlpha = 0.55;
      wrapped(() => {
        g.translate(x, y);
        g.rotate(angle);
        if (field) g.fillRect(-w / 2, -h / 2, w, h);
        else { g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.fill(); }
      });
    }
    g.globalAlpha = 0.7;
    speckle(g, size, rnd, 9000, ['#3f5228', '#4d5f2c', '#c2a878'], 1, 4);
    g.globalAlpha = 1;
  });
}

export function asphaltTexture(THREE, repeatX, repeatY) {
  return canvasTexture(THREE, 256, repeatX, repeatY, (g, size) => {
    g.fillStyle = '#3b3f44';
    g.fillRect(0, 0, size, size);
    speckle(g, size, random(11), 5000, ['#2f3338', '#474b50', '#53575b'], 1, 3);
  });
}

// Placas de concreto com juntas.
export function concreteTexture(THREE, repeatX, repeatY) {
  return canvasTexture(THREE, 256, repeatX, repeatY, (g, size) => {
    const rnd = random(23);
    const slab = size / 4;
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        const v = 140 + Math.floor(rnd() * 22);
        g.fillStyle = `rgb(${v},${v},${v - 6})`;
        g.fillRect(x * slab, y * slab, slab, slab);
        g.strokeStyle = '#6d6d68';
        g.strokeRect(x * slab + 0.5, y * slab + 0.5, slab, slab);
      }
    }
    speckle(g, size, rnd, 2500, ['#77776f', '#aaaaa2'], 1, 2);
  });
}
