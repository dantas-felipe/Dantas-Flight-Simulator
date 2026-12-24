function addInstances(scene, THREE, geometry, material, positions) {
  const mesh = new THREE.InstancedMesh(
    geometry,
    material,
    positions.length
  );
  const matrix = new THREE.Matrix4();

  positions.forEach(([x, y, z], index) => {
    matrix.makeTranslation(x, y, z);
    mesh.setMatrixAt(index, matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
}

export function addAirport(scene, THREE) {
  const runwayCenterZ = -250;
  const runwayStartZ = 75;
  const runwayEndZ = -575;
  const asphalt = new THREE.MeshStandardMaterial({
    color: 0x34383c,
    roughness: 0.95
  });
  const paint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const taxiPaint = new THREE.MeshBasicMaterial({ color: 0xffd34e });

  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.5, 650),
    asphalt
  );
  runway.position.set(0, 0, runwayCenterZ);
  runway.receiveShadow = true;
  scene.add(runway);

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(82, 0.35, 76),
    asphalt
  );
  apron.position.set(96, 0.075, runwayCenterZ);
  apron.receiveShadow = true;
  scene.add(apron);

  const taxiway = new THREE.Mesh(
    new THREE.BoxGeometry(44, 0.35, 18),
    asphalt
  );
  taxiway.position.set(34, 0.075, runwayCenterZ);
  taxiway.receiveShadow = true;
  scene.add(taxiway);

  const runwayEdgeGeometry = new THREE.BoxGeometry(0.35, 0.08, 640);
  for (const x of [-11, 11]) {
    const line = new THREE.Mesh(runwayEdgeGeometry, paint);
    line.position.set(x, 0.3, runwayCenterZ);
    scene.add(line);
  }

  const centerlineGeometry = new THREE.BoxGeometry(0.6, 0.08, 18);
  const centerlinePositions = [];
  for (let z = 35; z > runwayEndZ; z -= 35) {
    centerlinePositions.push([0, 0.32, z]);
  }
  addInstances(
    scene,
    THREE,
    centerlineGeometry,
    paint,
    centerlinePositions
  );

  const thresholdGeometry = new THREE.BoxGeometry(1.4, 0.08, 18);
  const thresholdPositions = [];
  for (const z of [runwayStartZ - 9, runwayEndZ + 9]) {
    for (const x of [-8.5, -6, -3.5, 3.5, 6, 8.5]) {
      thresholdPositions.push([x, 0.32, z]);
    }
  }
  addInstances(
    scene,
    THREE,
    thresholdGeometry,
    paint,
    thresholdPositions
  );

  const touchdownGeometry = new THREE.BoxGeometry(1.2, 0.08, 12);
  const touchdownPositions = [];
  for (const z of [runwayStartZ - 80, runwayEndZ + 80]) {
    for (const x of [-8, -5, 5, 8]) {
      touchdownPositions.push([x, 0.32, z]);
    }
  }
  addInstances(
    scene,
    THREE,
    touchdownGeometry,
    paint,
    touchdownPositions
  );

  const taxiLineGeometry = new THREE.BoxGeometry(38, 0.06, 0.6);
  for (const z of [runwayCenterZ - 8, runwayCenterZ + 8]) {
    const edgeLine = new THREE.Mesh(taxiLineGeometry, taxiPaint);
    edgeLine.position.set(34, 0.26, z);
    scene.add(edgeLine);
  }

  const taxiCenterline = new THREE.Mesh(
    new THREE.BoxGeometry(38, 0.06, 0.35),
    taxiPaint
  );
  taxiCenterline.position.set(34, 0.26, runwayCenterZ);
  scene.add(taxiCenterline);

  const lightGeometry = new THREE.SphereGeometry(0.45, 8, 6);
  const lightMaterial = new THREE.MeshBasicMaterial({
    color: 0xe6f4ff
  });
  const lightPositions = [];
  for (let z = runwayStartZ - 20; z > runwayEndZ + 20; z -= 50) {
    lightPositions.push([-12.8, 0.2, z], [12.8, 0.2, z]);
  }
  addInstances(
    scene,
    THREE,
    lightGeometry,
    lightMaterial,
    lightPositions
  );
}
