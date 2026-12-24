import { terrainElevation } from './terrain.js';

// Hangar, terminal, torre, veículos de solo e árvores (apenas visual, sem colisão).
export function addScenery(scene, THREE) {
  const material = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const wall = material(0xd9d4c7), roof = material(0x8f4f3a), metal = material(0x9aa4ab);
  const dark = material(0x26333d), yellow = material(0xe0a92e), white = material(0xeeeeea);

  const add = (geometry, mat, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };
  const box = (w, h, d, mat, x, y, z) => add(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);

  // Hangar com telhado em arco e portão voltado para o pátio
  box(30, 7, 32, metal, 162, -0.5, -282);
  const arch = add(new THREE.CylinderGeometry(15, 15, 32, 24, 1, false, Math.PI / 2, Math.PI),
    metal, 162, 6.5, -282);
  arch.rotation.x = Math.PI / 2;
  arch.scale.z = 0.35; // achata o arco (eixo local Z = altura)
  box(0.4, 6, 22, dark, 146.8, -0.5, -282);

  // Terminal com janelas e torre de controle
  box(18, 6, 34, wall, 152, -0.5, -228);
  box(19, 0.8, 35, roof, 152, 5.5, -228);
  box(0.3, 2.4, 30, dark, 142.9, 1.5, -228);
  box(5, 14, 5, wall, 158, -0.5, -200);
  box(8, 3, 8, dark, 158, 13.5, -200);
  box(9, 0.6, 9, roof, 158, 16.5, -200);

  // Veículos: caminhão de combustível, rebocador e carrinhos de bagagem
  const wheel = new THREE.CylinderGeometry(0.45, 0.45, 0.4, 10);
  const vehicle = (x, z, length, mat, cab) => {
    box(2.2, 1.1, length, mat, x, 0.75, z);
    if (cab) box(2.1, 1.2, 1.6, white, x, 1.85, z - length / 2 + 0.8);
    for (const dx of [-1.15, 1.15]) {
      for (const dz of [-length / 3, length / 3]) {
        add(wheel, dark, x + dx, 0.7, z + dz).rotation.z = Math.PI / 2;
      }
    }
  };
  vehicle(128, -268, 6, yellow, true);
  vehicle(128, -238, 3, white, true);
  for (const z of [-233.5, -230]) vehicle(128, z, 2.6, metal, false);

  addTrees(scene, THREE);
}

function addTrees(scene, THREE) {
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = [];
  // Em pequenos grupos, longe da pista, das aproximações e das construções
  while (spots.length < 700) {
    const cx = (rnd() - 0.5) * 2400, cz = -250 + (rnd() - 0.5) * 2800;
    for (let i = 0; i < 7; i++) {
      const x = cx + (rnd() - 0.5) * 45, z = cz + (rnd() - 0.5) * 45;
      if (Math.abs(x) < 70 || (x > 0 && x < 210 && z > -340 && z < -160)) continue;
      spots.push([x, z, 0.7 + rnd() * 0.8]);
    }
  }
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.4, 3, 5),
    new THREE.MeshStandardMaterial({ color: 0x6b4a31, roughness: 1 }), spots.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4, 0),
    new THREE.MeshStandardMaterial({ color: 0x4c6b30, roughness: 1, flatShading: true }), spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach(([x, z, size], i) => {
    const ground = terrainElevation(x, z) - 1;
    dummy.scale.set(size, size, size);
    dummy.position.set(x, ground + 1.5 * size, z);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y = ground + 4 * size;
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });
  scene.add(trunks, crowns);
}
