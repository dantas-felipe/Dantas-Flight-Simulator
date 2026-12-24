function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function generateCloudPuffs(seed = 1729) {
  const random = createRandom(seed);
  const spacing = 1450;
  const puffs = [];

  for (let row = -3; row <= 3; row++) {
    for (let column = -3; column <= 3; column++) {
      const centerX = column * spacing + (random() - 0.5) * 360;
      const centerZ = row * spacing + (random() - 0.5) * 360;
      const baseHeight = 1700 + random() * 450;
      const puffCount = 14 + Math.floor(random() * 5);

      for (let i = 0; i < puffCount; i++) {
        const angle = random() * Math.PI * 2;
        const radius = i < 4
          ? random() * 110
          : 65 + random() * 210;

        puffs.push({
          x: centerX + Math.cos(angle) * radius,
          y: baseHeight + (random() - 0.5) * 100,
          z: centerZ + Math.sin(angle) * radius,
          scaleX: 75 + random() * 75,
          scaleY: 40 + random() * 42,
          scaleZ: 75 + random() * 75
        });
      }
    }
  }

  return puffs;
}

export function createCloudLayer(scene, THREE) {
  const puffs = generateCloudPuffs();
  const geometry = new THREE.SphereGeometry(1, 10, 7);
  const material = new THREE.MeshStandardMaterial({
    color: 0xf6f8fb,
    roughness: 1
  });
  const clouds = new THREE.InstancedMesh(
    geometry,
    material,
    puffs.length
  );
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const rotation = new THREE.Quaternion();

  puffs.forEach((puff, index) => {
    position.set(puff.x, puff.y, puff.z);
    scale.set(puff.scaleX, puff.scaleY, puff.scaleZ);
    matrix.compose(position, rotation, scale);
    clouds.setMatrixAt(index, matrix);
  });

  clouds.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  scene.add(clouds);

  return {
    update(deltaTime) {
      const dt = Math.max(0, Math.min(0.1, Number(deltaTime) || 0));
      clouds.position.x += 1.5 * dt;
      clouds.position.z -= 0.6 * dt;
    }
  };
}
