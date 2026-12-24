export function createCameraController({ THREE, camera, scene }) {
  let aircraft = null, model = null, mode = 'external';
  const externalNear = camera.near, externalZoom = camera.zoom;
  const pilotEyeBase = new THREE.Vector3(0.25, 1.90, 0.05);
  let eyeHeightOffset = 0;
  let lookYaw = 0, lookPitch = 0, activePointer = null;
  let lastPointerX = 0, lastPointerY = 0;
  const pointers = new Map();
  let lastPinchDistance = 0;

  const LOOK_SENSITIVITY = 0.0045;
  const MAX_LOOK_YAW = 1.30, MIN_LOOK_PITCH = -0.55, MAX_LOOK_PITCH = 0.48;
  const MIN_ZOOM = 1, MAX_ZOOM = 2.4, PINCH_SENSITIVITY = 0.004;

  const style = document.createElement('style');
  style.textContent = `
    #dfs-camera-toggle,#dfs-camera-height-toggle,
    #dfs-camera-height-up,#dfs-camera-height-down {
      display:block;box-sizing:border-box;width:66px;min-width:66px;
      min-height:40px;height:40px;margin:0;padding:0 2px;color:#fff;
      background:rgba(58,64,72,.52);border:1px solid rgba(255,255,255,.14);
      border-radius:0;font:700 10px system-ui,sans-serif;text-transform:uppercase;
      line-height:1.15;letter-spacing:0;touch-action:manipulation;
      user-select:none;-webkit-tap-highlight-color:transparent;
    }
    #dfs-camera-toggle:active,#dfs-camera-height-toggle:active,
    #dfs-camera-height-up:active,#dfs-camera-height-down:active {
      background:rgba(90,100,112,.78);
    }
    #dfs-camera-height-panel {
      display:none;width:66px;flex-direction:row;gap:0;margin:0;padding:0;
    }
    #dfs-camera-height-panel.open{display:flex}
    #dfs-camera-height-panel[hidden]{display:none!important}
    #dfs-camera-height-up,#dfs-camera-height-down {
      width:33px;min-width:33px;height:34px;min-height:34px;
      font-size:17px;font-weight:600;
    }
    #dfs-camera-height-up{border-radius:0 0 0 8px}
    #dfs-camera-height-down{border-radius:0 0 8px 0}
  `;
  document.head.appendChild(style);

  function makeButton(id,label,aria) {
    const b=document.createElement('button');
    b.id=id;b.type='button';b.textContent=label;b.setAttribute('aria-label',aria);
    return b;
  }
  const button=makeButton('dfs-camera-toggle','Cockpit','Alternar câmera externa e cockpit');
  const heightToggle=makeButton('dfs-camera-height-toggle','Altura ▾','Abrir ajuste de altura');
  const heightPanel=document.createElement('div');
  heightPanel.id='dfs-camera-height-panel';heightPanel.hidden=true;
  const heightUp=makeButton('dfs-camera-height-up','+','Elevar câmera em 2,5 centímetros');
  const heightDown=makeButton('dfs-camera-height-down','−','Abaixar câmera em 2,5 centímetros');
  heightPanel.append(heightUp,heightDown);

  function interactive(target) {
    return !!(target?.closest && target.closest(
      'button,input,select,textarea,#stick,#rudder,#throttle,#dfs-flight-strip'
    ));
  }
  function eyePosition() {
    const p=pilotEyeBase.clone();p.y+=eyeHeightOffset;
    model.updateMatrixWorld(true);aircraft.updateMatrixWorld(true);
    return aircraft.worldToLocal(model.localToWorld(p));
  }
  function applyHeight(){if(mode==='cockpit'&&aircraft&&model)camera.position.copy(eyePosition());}

  function pointerDown(e) {
    if(mode!=='cockpit'||interactive(e.target))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){
      activePointer=e.pointerId;lastPointerX=e.clientX;lastPointerY=e.clientY;
    } else if(pointers.size===2) {
      activePointer=null;
      const a=[...pointers.values()];
      lastPinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
    }
  }
  function pointerMove(e) {
    if(mode!=='cockpit'||!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size>=2){
      const a=[...pointers.values()].slice(0,2);
      const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
      if(lastPinchDistance>0){
        camera.zoom=THREE.MathUtils.clamp(
          camera.zoom+(d-lastPinchDistance)*PINCH_SENSITIVITY,MIN_ZOOM,MAX_ZOOM
        );
        camera.updateProjectionMatrix();
      }
      lastPinchDistance=d;return;
    }
    if(e.pointerId!==activePointer)return;
    const dx=e.clientX-lastPointerX,dy=e.clientY-lastPointerY;
    lastPointerX=e.clientX;lastPointerY=e.clientY;
    lookYaw=THREE.MathUtils.clamp(lookYaw-dx*LOOK_SENSITIVITY,-MAX_LOOK_YAW,MAX_LOOK_YAW);
    lookPitch=THREE.MathUtils.clamp(lookPitch-dy*LOOK_SENSITIVITY,MIN_LOOK_PITCH,MAX_LOOK_PITCH);
    camera.rotation.set(lookPitch,lookYaw,0,'YXZ');
  }
  function pointerEnd(e) {
    pointers.delete(e.pointerId);
    if(e.pointerId===activePointer)activePointer=null;
    if(pointers.size===1){
      const [id,p]=[...pointers.entries()][0];
      activePointer=id;lastPointerX=p.x;lastPointerY=p.y;
    } else if(!pointers.size){activePointer=null;lastPinchDistance=0;}
  }
  document.addEventListener('pointerdown',pointerDown,true);
  document.addEventListener('pointermove',pointerMove,true);
  document.addEventListener('pointerup',pointerEnd,true);
  document.addEventListener('pointercancel',pointerEnd,true);

  function mount() {
    const keys=document.getElementById('keys');if(!keys)return false;
    if(button.parentElement!==keys)keys.appendChild(button);
    if(heightToggle.parentElement!==keys)keys.appendChild(heightToggle);
    if(heightPanel.parentElement!==keys)keys.appendChild(heightPanel);
    return true;
  }
  function showHeightPanel(show){
    heightPanel.hidden=!show;heightPanel.classList.toggle('open',show);
    heightToggle.textContent=show?'Altura ▴':'Altura ▾';
  }
  function enterExternal(){
    pointers.clear();activePointer=null;lastPinchDistance=0;
    if(camera.parent)camera.parent.remove(camera);
    scene.add(camera);camera.near=externalNear;camera.zoom=externalZoom;
    camera.updateProjectionMatrix();camera.rotation.set(0,0,0);
    mode='external';button.textContent='Cockpit';
    heightToggle.hidden=true;heightPanel.hidden=true;heightPanel.classList.remove('open');
  }
  function enterCockpit(){
    if(!aircraft||!model)return false;
    if(camera.parent)camera.parent.remove(camera);
    aircraft.add(camera);camera.position.copy(eyePosition());
    camera.near=0.025;camera.zoom=1;camera.updateProjectionMatrix();
    lookYaw=0;lookPitch=0;camera.rotation.set(0,0,0);
    mode='cockpit';button.textContent='Externa';heightToggle.hidden=false;
    showHeightPanel(false);return true;
  }
  button.addEventListener('click',()=>{
    if(mode==='external'){if(!enterCockpit())button.textContent='Indisponível';}
    else enterExternal();
  });
  heightToggle.addEventListener('click',()=>{if(mode==='cockpit')showHeightPanel(heightPanel.hidden);});
  heightUp.addEventListener('click',()=>{
    eyeHeightOffset=THREE.MathUtils.clamp(eyeHeightOffset+0.025,-0.15,0.20);applyHeight();
  });
  heightDown.addEventListener('click',()=>{
    eyeHeightOffset=THREE.MathUtils.clamp(eyeHeightOffset-0.025,-0.15,0.20);applyHeight();
  });

  return {
    setAircraft(group,aircraftModel){aircraft=group;model=aircraftModel;mount();enterExternal();},
    update({target,angle,elevation,distance,heading}){
      if(mode==='cockpit')return;
      const yaw=angle-heading;
      camera.position.set(
        target.x+Math.sin(yaw)*distance,
        Math.max(1.5,target.y+elevation*distance),
        target.z+Math.cos(yaw)*distance
      );
      camera.lookAt(target.x,target.y+2,target.z);
    },
    getMode(){return mode;}
  };
}
