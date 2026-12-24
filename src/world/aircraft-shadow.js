// Sombra leve do avião: a sombra do sol cobre 16 km e não tem resolução
// para um objeto de 11 m.
const SPAN = 11;
const LENGTH = 8.3;

// Deslocamento no solo por metro de altura, para o sol em (-100, 200, 100).
export function shadowPlacement(x, y, z) {
  const height = Math.max(0, y);
  return {
    x: x + height * 0.5,
    z: z - height * 0.5,
    opacity: 0.45 * Math.max(0, 1 - height / 400)
  };
}

export function createAircraftShadow(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d');
  const px = 256 / SPAN;
  // Retângulo em metros a partir do centro; y negativo é o nariz.
  const part = (cx, cy, w, h) => g.fillRect(
    128 + (cx - w / 2) * px, 128 + (cy - h / 2) * px, w * px, h * px
  );
  g.filter = 'blur(2px)';
  g.fillStyle = '#000';
  part(0, 0, 1.1, LENGTH);       // fuselagem
  part(0, -1, SPAN - 0.2, 1.5);  // asas
  part(0, 3.5, 3.4, 0.9);        // estabilizador

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(SPAN, SPAN).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    })
  );

  return {
    mesh,
    update(position, heading, ground) {
      const p = shadowPlacement(position.x, position.y, position.z);
      mesh.position.set(p.x, ground + 0.11, p.z); // acima do piso e da pintura
      mesh.rotation.y = -heading;
      mesh.material.opacity = p.opacity;
      mesh.visible = p.opacity > 0;
    }
  };
}
