// Manche, pedais, freio, flaps e reinício (toque e teclado).
export function setupFlightControls({ onReset, systemPanels }) {
  const c = { pitch: 0, roll: 0, yaw: 0, brake: true, flaps: 0 };
  const style = document.createElement('style');
  style.textContent = `
    #stick{position:fixed;left:14px;bottom:20px;width:128px;height:128px;border-radius:50%;
      background:#111418cc;border:2px solid #626970;touch-action:none;z-index:900}
    #stick i{position:absolute;left:42px;top:42px;width:40px;height:40px;border-radius:50%;
      background:#aab;pointer-events:none}
    #keys{position:fixed;left:150px;bottom:20px;display:grid;grid-template-columns:54px 54px;
      gap:6px;z-index:900}
    #keys button,#sys{min-height:40px;color:#fff;background:#252a30;border:1px solid #687078;
      border-radius:6px;font-weight:bold;font-size:11px;touch-action:none;user-select:none}
    #keys button.on{background:#a32a2a;border-color:#ff9a9a}
    #sys{position:fixed;right:12px;top:12px;padding:0 12px;z-index:1100}`;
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
    c.roll = clamp((e.clientX - r.left - r.width / 2) / 50);
    c.pitch = clamp((e.clientY - r.top - r.height / 2) / 50); // puxar = subir
    knob.style.transform = `translate(${c.roll * 40}px, ${c.pitch * 40}px)`;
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

  const keys = el('div', { id: 'keys' });
  const button = (label) => el('button', { type: 'button', textContent: label }, keys);

  for (const [label, dir] of [['◀ Pedal', -1], ['Pedal ▶', 1]]) {
    const b = button(label);
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); c.yaw = dir; };
    b.onpointerup = b.onpointercancel = () => { c.yaw = 0; };
  }

  const brake = button('Freio');
  const flaps = button('Flaps 0');
  const refresh = () => {
    brake.classList.toggle('on', c.brake);
    flaps.textContent = 'Flaps ' + c.flaps;
  };
  const toggleBrake = () => { c.brake = !c.brake; refresh(); };
  const cycleFlaps = () => { c.flaps = (c.flaps + 1) % 3; refresh(); };
  brake.onclick = toggleBrake;
  flaps.onclick = cycleFlaps;
  button('Reiniciar').onclick = () => {
    Object.assign(c, { brake: true, flaps: 0 });
    refresh();
    onReset();
  };
  refresh();

  // Painéis de sistemas (ignição, combustível, motor) recolhíveis
  for (const panel of systemPanels.slice(0, 2)) {
    Object.assign(panel.style, { top: '64px', bottom: 'auto' });
  }
  let open = true;
  const sys = el('button', { id: 'sys', type: 'button' });
  const show = () => {
    systemPanels.forEach((p) => { p.style.display = open ? '' : 'none'; });
    document.body.classList.toggle('systems', open);
    sys.textContent = open ? 'Ocultar sistemas' : 'Sistemas';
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
  });
  addEventListener('keyup', (e) => { if (map[e.code]) c[map[e.code][0]] = 0; });

  return c;
}
