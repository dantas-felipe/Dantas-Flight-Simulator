// Câmera externa e câmera do cockpit original do modelo GLB.
export function createCameraController({ THREE, camera, scene }) {
  let aircraft = null;
  let model = null;
  let mode = 'external';

  const externalNear = camera.near;

  // Ajuste vertical do ponto de visão para elevar a linha dos olhos acima do painel.
  // Coordenadas locais do modelo original GLB.
  const pilotEye = new THREE.Vector3(-0.25, 1.90, 0.05);

  let lookYaw = 0;
  let lookPitch = 0;
  let activePointer = null;
  let lastPointerX = 0;
  let lastPointerY = 0;

  const LOOK_SENSITIVITY = 0.0045;
  const MAX_LOOK_YAW = 1.30;
  const MIN_LOOK_PITCH = -0.55;
  const MAX_LOOK_PITCH = 0.48;

  const style = document.createElement('style');
  style.textContent = `
    #dfs-camera-toggle {
      display: block;
      width: 66px;
      min-width: 66px;
      min-height: 40px;
      height: 40px;
      margin: 0;
      padding: 0 2px;
      color: #fff;
      background: rgba(58,64,72,.52);
      border: 1px solid rgba(255,255,255,.14);
      border-radius: 0 0 10px 10px;
      font: 700 10px system-ui, sans-serif;
      text-transform: uppercase;
      line-height: 1.15;
      letter-spacing: 0;
      touch-action: manipulation;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    #keys #reset {
      border-radius: 0;
    }
    #dfs-camera-toggle:active {
      background: rgba(90,100,112,.78);
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement('button');
  button.id = 'dfs-camera-toggle';
  button.type = 'button';
  button.textContent = 'Câmera ext.';
  button.setAttribute('aria-label', 'Alternar câmera externa e cockpit');

  function isInteractiveTarget(target) {
    return Boolean(target && target.closest &&
      target.closest('button, input, select, textarea, #stick, #rudder, #throttle, #dfs-flight-strip'));
  }

  // Captura no documento para continuar recebendo o gesto mesmo com pointer capture
  // do canvas. Controles de voo e botões são excluídos para não disputar toques.
  function onPointerDown(event) {
    if (mode !== 'cockpit' || activePointer !== null) return;
    if (isInteractiveTarget(event.target)) return;

    activePointer = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  }

  function onPointerMove(event) {
    if (mode !== 'cockpit' || event.pointerId !== activePointer) return;

    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    lookYaw = THREE.MathUtils.clamp(
      lookYaw - dx * LOOK_SENSITIVITY,
      -MAX_LOOK_YAW,
      MAX_LOOK_YAW
    );
    lookPitch = THREE.MathUtils.clamp(
      lookPitch - dy * LOOK_SENSITIVITY,
      MIN_LOOK_PITCH,
      MAX_LOOK_PITCH
    );

    camera.rotation.set(lookPitch, lookYaw, 0, 'YXZ');
  }

  function onPointerEnd(event) {
    if (event.pointerId === activePointer) activePointer = null;
  }

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('pointermove', onPointerMove, true);
  document.addEventListener('pointerup', onPointerEnd, true);
  document.addEventListener('pointercancel', onPointerEnd, true);

  function mountButtonInRightControls() {
    const controls = document.getElementById('keys');
    if (!controls) return false;

    // Inserir depois de Reiniciar, como último item da coluna.
    if (button.parentElement !== controls) controls.appendChild(button);
    return true;
  }

  function enterExternal() {
    activePointer = null;
    if (camera.parent) camera.parent.remove(camera);
    scene.add(camera);
    camera.near = externalNear;
    camera.updateProjectionMatrix();
    camera.rotation.set(0, 0, 0);
    mode = 'external';
    button.textContent = 'Câmera ext.';
  }

  function resetCockpitLook() {
    lookYaw = 0;
    lookPitch = 0;
    camera.rotation.set(0, 0, 0);
  }

  function enterCockpit() {
    if (!aircraft || !model) return false;

    model.updateMatrixWorld(true);
    aircraft.updateMatrixWorld(true);

    const eyeWorld = model.localToWorld(pilotEye.clone());
    const eyeInAircraft = aircraft.worldToLocal(eyeWorld.clone());

    if (camera.parent) camera.parent.remove(camera);
    aircraft.add(camera);
    camera.position.copy(eyeInAircraft);
    camera.near = 0.025;
    camera.updateProjectionMatrix();

    resetCockpitLook();
    mode = 'cockpit';
    button.textContent = 'Câmera cockpit';
    return true;
  }

  button.addEventListener('click', () => {
    if (mode === 'external') {
      if (!enterCockpit()) button.textContent = 'Indisponível';
    } else {
      enterExternal();
    }
  });

  return {
    setAircraft(group, aircraftModel) {
      aircraft = group;
      model = aircraftModel;
      mountButtonInRightControls();
      enterExternal();
    },

    update({ target, angle, elevation, distance, heading }) {
      if (mode === 'cockpit') return;

      const yaw = angle - heading;
      camera.position.set(
        target.x + Math.sin(yaw) * distance,
        Math.max(1.5, target.y + elevation * distance),
        target.z + Math.cos(yaw) * distance
      );
      camera.lookAt(target.x, target.y + 2, target.z);
    },

    getMode() {
      return mode;
    }
  };
}
