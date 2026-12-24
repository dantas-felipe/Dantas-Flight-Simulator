// Câmera externa e câmera do cockpit original do modelo GLB.
export function createCameraController({ THREE, camera, scene }) {
  let aircraft = null;
  let model = null;
  let mode = 'external';
  let canvas = null;

  const externalNear = camera.near;

  // Posição de observação no espaço local do GLB.
  // O ponto fica no assento esquerdo, acima da borda superior do painel.
  const pilotEye = new THREE.Vector3(-0.25, 1.78, 0.05);

  // Olhar livre no cockpit, sem alterar a orientação da aeronave.
  let lookYaw = 0;
  let lookPitch = 0;
  let activePointer = null;
  let lastPointerX = 0;
  let lastPointerY = 0;

  const LOOK_SENSITIVITY = 0.0035;
  const MAX_LOOK_YAW = 1.25;
  const MIN_LOOK_PITCH = -0.48;
  const MAX_LOOK_PITCH = 0.42;

  const style = document.createElement('style');
  style.textContent = `
    #dfs-camera-toggle {
      position: fixed;
      top: max(42px, env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      z-index: 1200;
      min-height: 42px;
      padding: 0 14px;
      border: 1px solid rgba(220,235,248,.35);
      border-radius: 9px;
      color: #f4f7fa;
      background: rgba(24,34,45,.82);
      font: 700 11px Arial,sans-serif;
      letter-spacing: .5px;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      touch-action: manipulation;
    }
    #dfs-camera-toggle:active {
      background: rgba(60,85,105,.95);
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement('button');
  button.id = 'dfs-camera-toggle';
  button.type = 'button';
  button.textContent = 'CÂMERA: EXTERNA';
  button.setAttribute('aria-label', 'Alternar câmera externa e cockpit');
  document.body.appendChild(button);

  function resetCockpitLook() {
    lookYaw = 0;
    lookPitch = 0;
    camera.rotation.set(0, 0, 0);
  }

  function onPointerDown(event) {
    if (mode !== 'cockpit' || activePointer !== null) return;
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

  function onPointerUp(event) {
    if (event.pointerId === activePointer) activePointer = null;
  }

  function attachLookControls() {
    const foundCanvas = document.querySelector('canvas');
    if (!foundCanvas || foundCanvas === canvas) return;

    if (canvas) {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('lostpointercapture', onPointerUp);
    }

    canvas = foundCanvas;
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('lostpointercapture', onPointerUp);
  }

  function enterExternal() {
    activePointer = null;
    if (camera.parent) camera.parent.remove(camera);
    scene.add(camera);
    camera.near = externalNear;
    camera.updateProjectionMatrix();
    camera.rotation.set(0, 0, 0);
    mode = 'external';
    button.textContent = 'CÂMERA: EXTERNA';
  }

  function enterCockpit() {
    if (!aircraft || !model) return false;

    attachLookControls();
    model.updateMatrixWorld(true);
    aircraft.updateMatrixWorld(true);

    // Converte o ponto dos olhos do espaço original do GLB para o espaço da aeronave.
    const eyeWorld = model.localToWorld(pilotEye.clone());
    const eyeInAircraft = aircraft.worldToLocal(eyeWorld.clone());

    if (camera.parent) camera.parent.remove(camera);
    aircraft.add(camera);
    camera.position.copy(eyeInAircraft);
    camera.near = 0.025;
    camera.updateProjectionMatrix();

    resetCockpitLook();
    mode = 'cockpit';
    button.textContent = 'CÂMERA: COCKPIT';
    return true;
  }

  button.addEventListener('click', () => {
    if (mode === 'external') {
      if (!enterCockpit()) {
        button.textContent = 'COCKPIT INDISPONÍVEL';
      }
    } else {
      enterExternal();
    }
  });

  return {
    setAircraft(aircraftGroup, aircraftModel) {
      aircraft = aircraftGroup;
      model = aircraftModel;
      attachLookControls();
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
