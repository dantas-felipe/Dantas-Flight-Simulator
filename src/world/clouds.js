function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function interpolate(a, b, amount) {
  return a + (b - a) * amount;
}

function noise3D(x, y, z) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const z1 = z0 + 1;
  const smooth = (value) => value * value * (3 - 2 * value);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const tz = smooth(z - z0);
  const hash = (ix, iy, iz) => {
    const value = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const x00 = interpolate(hash(x0, y0, z0), hash(x1, y0, z0), tx);
  const x10 = interpolate(hash(x0, y1, z0), hash(x1, y1, z0), tx);
  const x01 = interpolate(hash(x0, y0, z1), hash(x1, y0, z1), tx);
  const x11 = interpolate(hash(x0, y1, z1), hash(x1, y1, z1), tx);

  return interpolate(
    interpolate(x00, x10, ty),
    interpolate(x01, x11, ty),
    tz
  );
}

export function cloudPuffRadius(x, y, z) {
  const broadNoise = noise3D(x * 3.2, y * 3.2, z * 3.2);
  const detailNoise = noise3D(x * 7.5, y * 7.5, z * 7.5);

  return 0.88 + broadNoise * 0.16 + detailNoise * 0.08;
}

const CLOUD_TYPES = [
  {
    type: 'stratocumulus',
    gridRadius: 3,
    spacing: 1500,
    centerJitter: 360,
    baseAltitude: 850,
    altitudeRange: 220,
    minPuffs: 11,
    puffCountRange: 5,
    corePuffCount: 5,
    coreRadius: 120,
    spreadMin: 80,
    spreadRange: 220,
    verticalRange: 50,
    scaleX: [105, 130],
    scaleY: [20, 20],
    scaleZ: [100, 135],
    color: 0xe5eaf0,
    opacity: 0.94,
    castsShadow: true,
    windX: 0.9,
    windZ: -0.35
  },
  {
    type: 'cumulus',
    gridRadius: 3,
    spacing: 1450,
    centerJitter: 360,
    baseAltitude: 1700,
    altitudeRange: 450,
    minPuffs: 14,
    puffCountRange: 5,
    corePuffCount: 4,
    coreRadius: 110,
    spreadMin: 65,
    spreadRange: 210,
    verticalRange: 100,
    scaleX: [75, 75],
    scaleY: [40, 42],
    scaleZ: [75, 75],
    color: 0xf6f8fb,
    opacity: 1,
    castsShadow: true,
    windX: 1.5,
    windZ: -0.6
  },
  {
    type: 'cirrus',
    gridRadius: 3,
    spacing: 1650,
    centerJitter: 360,
    baseAltitude: 3800,
    altitudeRange: 900,
    minPuffs: 2,
    puffCountRange: 3,
    corePuffCount: 2,
    coreRadius: 140,
    spreadMin: 80,
    spreadRange: 280,
    verticalRange: 80,
    scaleX: [240, 260],
    scaleY: [8, 16],
    scaleZ: [42, 65],
    color: 0xf6f8ff,
    opacity: 0.58,
    castsShadow: false,
    windX: 2.8,
    windZ: -1.1
  }
];

function generatePuffs(config, seed) {
  const random = createRandom(seed);
  const puffs = [];

  for (let row = -config.gridRadius; row <= config.gridRadius; row++) {
    for (let column = -config.gridRadius; column <= config.gridRadius; column++) {
      const centerX =
        column * config.spacing + (random() - 0.5) * config.centerJitter;
      const centerZ =
        row * config.spacing + (random() - 0.5) * config.centerJitter;
      const baseHeight =
        config.baseAltitude + random() * config.altitudeRange;
      const puffCount =
        config.minPuffs + Math.floor(random() * config.puffCountRange);

      for (let i = 0; i < puffCount; i++) {
        const angle = random() * Math.PI * 2;
        const radius = i < config.corePuffCount
          ? random() * config.coreRadius
          : config.spreadMin + random() * config.spreadRange;

        puffs.push({
          x: centerX + Math.cos(angle) * radius,
          y: baseHeight + (random() - 0.5) * config.verticalRange,
          z: centerZ + Math.sin(angle) * radius,
          scaleX: config.scaleX[0] + random() * config.scaleX[1],
          scaleY: config.scaleY[0] + random() * config.scaleY[1],
          scaleZ: config.scaleZ[0] + random() * config.scaleZ[1],
          rotationY: random() * Math.PI
        });
      }
    }
  }

  return puffs;
}

export function generateCloudPuffs(seed = 1729) {
  const cumulus = CLOUD_TYPES.find(({ type }) => type === 'cumulus');
  return generatePuffs(cumulus, seed);
}

export function generateCloudLayers(seed = 1729) {
  return CLOUD_TYPES.map((config, index) => ({
    type: config.type,
    color: config.color,
    opacity: config.opacity,
    castsShadow: config.castsShadow,
    windX: config.windX,
    windZ: config.windZ,
    puffs: generatePuffs(config, seed + index * 1009)
  }));
}

export function createCloudLayer(scene, THREE) {
  const layers = generateCloudLayers();
  const lowDetail = window.matchMedia('(pointer: coarse)').matches;
  const geometry = new THREE.SphereGeometry(
    1,
    lowDetail ? 10 : 16,
    lowDetail ? 7 : 12
  );
  const vertices = geometry.attributes.position;

  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const radius = cloudPuffRadius(x, y, z);
    vertices.setXYZ(i, x * radius, y * radius, z * radius);
  }

  geometry.computeVertexNormals();
  const up = new THREE.Vector3(0, 1, 0);
  const meshes = layers.map((layer) => {
    const material = new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: 1,
      transparent: layer.opacity < 1,
      opacity: layer.opacity,
      depthWrite: layer.opacity === 1,
      side: THREE.DoubleSide
    });
    const clouds = new THREE.InstancedMesh(
      geometry,
      material,
      layer.puffs.length
    );
    clouds.castShadow = layer.castsShadow;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const rotation = new THREE.Quaternion();

    layer.puffs.forEach((puff, index) => {
      position.set(puff.x, puff.y, puff.z);
      scale.set(puff.scaleX, puff.scaleY, puff.scaleZ);
      rotation.setFromAxisAngle(up, puff.rotationY);
      matrix.compose(position, rotation, scale);
      clouds.setMatrixAt(index, matrix);
    });

    clouds.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    scene.add(clouds);
    return { mesh: clouds, windX: layer.windX, windZ: layer.windZ };
  });

  return {
    update(deltaTime) {
      const dt = Math.max(0, Math.min(0.1, Number(deltaTime) || 0));

      for (const layer of meshes) {
        layer.mesh.position.x += layer.windX * dt;
        layer.mesh.position.z += layer.windZ * dt;
      }
    }
  };
}
