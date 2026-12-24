// Alternância entre câmera externa e cockpit original do modelo GLB.
export function createCameraController({ THREE, camera, scene }) {
  let aircraft = null;
  let model = null;
  let mode = 'external';

  const externalNear = camera.near;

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

  function enterExternal() {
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

    model.updateMatrixWorld(true);
    aircraft.updateMatrixWorld(true);

    // Ponto inicial de observação aproximado na posição do piloto.
    // Coordenadas identificadas a partir da geometria original do GLB.
    const pilotEyeInModel = new THREE.Vector3(-0.25, 1.58, 0.05);
    const eyeWorld = model.localToWorld(pilotEyeInModel.clone());
    const eyeInAircraft = aircraft.worldToLocal(eyeWorld.clone());

    if (camera.parent) camera.parent.remove(camera);
    aircraft.add(camera);
    camera.position.copy(eyeInAircraft);
    camera.rotation.set(0, 0, 0);
    camera.near = 0.025;
    camera.updateProjectionMatrix();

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
