'use strict';
// Modalità console portatile (iPhone in verticale): levetta analogica, tasti, mira automatica.
// Si attiva sui dispositivi touch; su PC si può forzare aprendo index.html?gbc

const btnHeld = [false, false, false, false, false];
const stick = { x: 0, y: 0 };
let gbcSkills = [], gbcPots = [], gbcA = null;

function autoAim() {
  const p = G.p;
  let best = null, bd = 10;
  for (const m of G.zone.mobs) {
    const d = dist(m, p) - m.r;
    if (m.hp > 0 && d < bd && lineClear(p, m)) { best = m; bd = d; }
  }
  return best ? { x: best.x, y: best.y } : { x: p.x + Math.cos(p.face) * 4, y: p.y + Math.sin(p.face) * 4 };
}

// Cosa farebbe il tasto A invece di attaccare (null = attacca)
function contextAction() {
  const p = G.p, z = G.zone;
  if (z.mobs.some(m => m.hp > 0 && dist(m, p) < 6 && lineClear(p, m))) return null;
  if (z.npcs.some(n => !n.open && dist(n, p) < 1.8)) return '💬';
  if (z.portal && dist(z.portal, p) < 1.8) return '🌀';
  if (z.drops.some(d => d.type !== 'gold' && dist(d, p) < 2.5)) return '✋';
  return null;
}

function updateGbc() {
  if (!GBC || !gbcA) return;
  const p = G.p, st = p.stats;
  CLASSES[p.cls].skills.forEach((s, i) => {
    const el = gbcSkills[i], info = skillInfo(s), locked = p.level < SKILL_UNLOCK[i];
    el.classList.toggle('locked', locked);
    el.classList.toggle('nomana', !locked && info.cost > (st.bloodMagic ? p.life : p.mana));
    el.querySelector('.cd').style.height = (p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  });
  gbcA.querySelector('.ico').textContent = contextAction() || SKILLS[CLASSES[p.cls].skills[0]].icon;
  gbcPots.forEach(el => el.querySelector('b').textContent = Math.floor(p.flask[el.dataset.flask] / 10));
}

function buildGbcSkills() {
  if (!GBC) return;
  CLASSES[G.p.cls].skills.forEach((s, i) => { if (i) gbcSkills[i].querySelector('.ico').textContent = SKILLS[s].icon; });
}

function releaseAll() {
  btnHeld.fill(false);
  keys.w = keys.a = keys.s = keys.d = keys[' '] = false;
  document.querySelectorAll('#console .down').forEach(e => e.classList.remove('down'));
  resetStick();
}

function moveKnob(x, y) {
  const knob = document.querySelector('#stick .knob');
  if (knob) knob.style.transform = `translate(${x}px, ${y}px)`;
}

function resetStick() {
  stick.x = stick.y = 0;
  moveKnob(0, 0);
}

// Ogni tasto segue il proprio dito: si possono premere più tasti insieme
function holdButton(el, down, up) {
  let pid = null;
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    pid = e.pointerId;
    try { el.setPointerCapture(pid); } catch (err) { /* puntatore già rilasciato */ }
    el.classList.add('down');
    down(e);
  });
  const end = e => {
    if (e.pointerId !== pid) return;
    pid = null;
    el.classList.remove('down');
    if (up) up();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  return () => pid;
}

const playing = () => G.mode === 'play' && !G.paused && !openPanel;

function setupGbc() {
  if (!GBC) return;
  document.body.classList.add('gbc');
  const con = document.createElement('div');
  con.id = 'console';
  con.innerHTML = `
    <div id="brand">ASHEN <i>C</i><i>O</i><i>L</i><i>O</i><i>R</i></div>
    <div id="stick"><div class="knob"></div></div>
    <div id="buttons">
      ${[1, 2, 3, 4].map(i => `<div class="btn skill s${i}" data-slot="${i}"><span class="ico"></span><div class="cd"></div></div>`).join('')}
      <div class="btn a" data-slot="0"><span class="ico"></span><div class="cd"></div><small>A</small></div>
      <div class="btn b"><span class="ico">💨</span><small>B</small></div>
    </div>
    <div class="pot life" data-flask="life">❤ <b>3</b></div>
    <div class="pot mana" data-flask="mana">💧 <b>3</b></div>
    <div id="pills"><div class="pill" id="select"><i></i>SELECT</div><div class="pill" id="start"><i></i>START</div></div>`;
  document.body.appendChild(con);

  // levetta analogica: la manopola segue il dito, la direzione è libera a 360°
  const base = $('stick');
  const steer = e => {
    const r = base.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(dx, dy), max = r.width * .28, k = d > max ? max / d : 1;
    moveKnob(dx * k, dy * k);
    const active = d > r.width * .09;
    stick.x = active ? dx / d : 0;
    stick.y = active ? dy / d : 0;
  };
  const stickPointer = holdButton(base, steer, resetStick);
  base.addEventListener('pointermove', e => { if (e.pointerId === stickPointer()) steer(e); });

  con.querySelectorAll('[data-slot]').forEach(el => {
    const i = +el.dataset.slot;
    gbcSkills[i] = el;
    holdButton(el, () => {
      if (!playing()) return;
      if (i === 0 && (contextAction() || G.zone.town)) return interact();
      btnHeld[i] = true;
    }, () => btnHeld[i] = false);
  });
  gbcA = gbcSkills[0];
  holdButton(con.querySelector('.btn.b'), () => { if (playing()) keys[' '] = true; }, () => keys[' '] = false);
  gbcPots = [...con.querySelectorAll('.pot')];
  gbcPots.forEach(el => holdButton(el, () => { if (playing()) useFlask(el.dataset.flask); }));
  holdButton($('start'), () => {
    if (G.mode !== 'play') return;
    releaseAll();
    if (openPanel) closePanel(); else if (G.paused) unpause(); else showPause();
  });
  holdButton($('select'), () => {
    if (!playing()) return;
    G.bigMap = !G.bigMap;
    $('minimap').classList.toggle('big', G.bigMap);
  });
  // niente zoom o scorrimento di pagina di iOS sulla scocca
  con.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  resize();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  releaseAll();
  save();
  if (G.mode === 'play' && !G.paused && !openPanel) showPause();
});
window.addEventListener('pagehide', save);
