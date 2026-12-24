// Manche, pedais, freio, flaps e reinício (toque e teclado).
export function setupFlightControls({ onReset, systemPanels }) {
  const c = { pitch: 0, roll: 0, yaw: 0, brake: true, flaps: 0, trim: 4 };
  const style = document.createElement('style');
  style.textContent = `
    #stick{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(20px,env(safe-area-inset-bottom));width:140px;height:140px;border-radius:50%;
      background:#111418cc;border:2px solid #626970;touch-action:none;z-index:900}
    #stick i{position:absolute;left:48px;top:48px;width:44px;height:44px;border-radius:50%;
      background:#aab;pointer-events:none}
    #keys{position:fixed;left:calc(max(14px,env(safe-area-inset-left)) + 148px);bottom:max(20px,env(safe-area-inset-bottom));
      display:grid;grid-template-columns:66px 66px;gap:8px;z-index:900}
    #keys button,#sys{min-width:66px;min-height:48px;color:#fff;background:#252a30;border:1px solid #687078;
      border-radius:6px;font-weight:bold;font-size:11px;touch-action:none;user-select:none}
    #keys button.on{background:#a32a2a;border-color:#ff9a9a}
    #sys{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));
      padding:0 12px;z-index:1100}`;
  document.head.appendChild(style);

  const el = (tag, props, parent = document.body) =>
    parent.appendChild(Object.assign(document.createElement(tag), props));

  const stick = el('div', { id: 'stick' });
  const knob = el('i', {}, stick);
  let active = null;

  function move(e) {
    if (e.pointerId !== active) return;
    const r = stick.getBoundingClientRect();
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const travel = (r.width - knob.offsetWidth) / 2;
    c.roll = clamp((e.clientX - r.left - r.width / 2) / travel);
    c.pitch = clamp((e.clientY - r.top - r.height / 2) / travel); // puxar = subir
    knob.style.transform = `translate(${c.roll * travel}px, ${c.pitch * travel}px)`;
  }
  function release(e) {
    if (e.pointerId !== active) return;
    active = null;
    c.roll = c.pitch = 0;
    knob.style.transform = '';
  }
  stick.addEventListener('pointerdown', (e) => {
    active = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    move(e);
  });
  stick.addEventListener('pointermove', move);
  stick.addEventListener('pointerup', release);
  stick.addEventListener('pointercancel', release);
  stick.addEventListener('lostpointercapture', release);

  const keys = el('div', { id: 'keys' });
  const button = (label) => el('button', { type: 'button', textContent: label }, keys);

  // Leme: controle deslizante que volta ao centro ao soltar
  const rudder = el('input', { id: 'rudder', type: 'range', min: -1, max: 1, step: 0.05, value: 0 });
  rudder.setAttribute('aria-label', 'Leme');
  rudder.oninput = () => { c.yaw = Number(rudder.value); };
  const center = () => { rudder.value = 0; c.yaw = 0; };
  for (const type of ['pointerup', 'pointercancel', 'change']) rudder.addEventListener(type, center);

  const brake = button('Freio');
  brake.id = 'brake';
  const flaps = button('Flaps 0');
  const refresh = () => {
    brake.classList.toggle('on', c.brake);
    flaps.textContent = 'Flaps ' + c.flaps;
  };
  const toggleBrake = () => { c.brake = !c.brake; refresh(); };
  const cycleFlaps = () => { c.flaps = (c.flaps + 1) % 3; refresh(); };
  const trimUp = button('Trim +');
  trimUp.id = 'trim-up';
  const trimDown = button('Trim −');
  trimDown.id = 'trim-down';
  const setTrim = (step) => {
    c.trim = Math.max(-1, Math.min(12, c.trim + step));
    trimUp.textContent = `Trim + ${c.trim}°`;
  };
  trimUp.onclick = () => setTrim(0.5);
  trimDown.onclick = () => setTrim(-0.5);
  setTrim(0);
  const pfdButton = button('PFD');
  pfdButton.onclick = () => document.body.classList.toggle('pfd-on');
  brake.onclick = toggleBrake;
  flaps.onclick = cycleFlaps;
  const reset = button('Reiniciar');
  reset.id = 'reset';
  reset.onclick = () => {
    Object.assign(c, { brake: true, flaps: 0, trim: 4 });
    setTrim(0);
    refresh();
    onReset();
  };
  refresh();

  // Painéis de sistemas (ignição, combustível, motor) recolhíveis
  for (const panel of systemPanels.slice(0, 2)) {
    Object.assign(panel.style, { top: '64px', bottom: 'auto' });
  }
  let open = false;
  const sys = el('button', { id: 'sys', type: 'button' });
  const show = () => {
    systemPanels.forEach((p) => { p.style.display = open ? '' : 'none'; });
    document.body.classList.toggle('systems', open);
    sys.textContent = open ? 'Fechar' : 'Sistemas';
  };
  sys.onclick = () => { open = !open; show(); };
  show();

  const map = {
    ArrowUp: ['pitch', -1], ArrowDown: ['pitch', 1],
    ArrowLeft: ['roll', -1], ArrowRight: ['roll', 1],
    KeyA: ['yaw', -1], KeyD: ['yaw', 1]
  };
  addEventListener('keydown', (e) => {
    if (map[e.code]) { c[map[e.code][0]] = map[e.code][1]; e.preventDefault(); }
    if (e.code === 'KeyB' && !e.repeat) toggleBrake();
    if (e.code === 'KeyF' && !e.repeat) cycleFlaps();
    if (e.code === 'KeyS') setTrim(0.5);
    if (e.code === 'KeyW') setTrim(-0.5);
  });
  addEventListener('keyup', (e) => { if (map[e.code]) c[map[e.code][0]] = 0; });

  return c;
}
