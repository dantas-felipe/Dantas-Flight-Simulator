import { groundTexture } from './textures.js';

export function terrainElevation(x, z) {
  const distanceFromAirport = Math.hypot(x, z + 250);
  const blend = Math.max(
    0,
    Math.min(1, (distanceFromAirport - 700) / 1300)
  );
  const terrainBlend = blend * blend * (3 - 2 * blend);
  const hills =
    Math.sin(x * 0.00055) * Math.cos(z * 0.00035) * 44 +
    Math.cos(z * 0.00045 - x * 0.0002) * 28 +
    Math.sin((x + z) * 0.001) * 12;

  return hills * terrainBlend;
}

export function createTerrain(THREE) {
  const size = 40000;
  const segments = 120;
  const geometry = new THREE.PlaneGeometry(
    size,
    size,
    segments,
    segments
  );
  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = -positions.getY(i);
    positions.setZ(i, terrainElevation(x, z));
  }

  geometry.computeVertexNormals();

  const ground = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      map: groundTexture(THREE, 16),
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1;
  ground.receiveShadow = true;
  return ground;
}
