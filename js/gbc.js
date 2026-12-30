'use strict';
// Modalità console portatile (iPhone in verticale): levetta analogica, tasti, mira automatica.
// Si attiva sui dispositivi touch; su PC si può forzare aprendo index.html?gbc

const btnHeld = [false, false, false, false, false];
const stick = { x: 0, y: 0 };
let gbcA = null;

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
  const s = CLASSES[p.cls].skills[0], info = skillInfo(s);
  gbcA.classList.toggle('nomana', info.cost > (st.bloodMagic ? p.life : p.mana));
  gbcA.querySelector('.cd').style.height = (p.cds[s] > 0 && info.cd ? p.cds[s] / info.cd * 100 : 0) + '%';
  gbcA.querySelector('.ico').textContent = contextAction() || SKILLS[s].icon;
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
    <div id="stick"><div class="knob"></div></div>
    <div id="buttons">
      <div class="btn x"><small>X</small></div>
      <div class="btn y"><small>Y</small></div>
      <div class="btn a"><span class="ico"></span><div class="cd"></div><small>A</small></div>
      <div class="btn b"><span class="ico">💨</span><small>B</small></div>
    </div>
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

  gbcA = con.querySelector('.btn.a');
  holdButton(gbcA, () => {
    if (!playing()) return;
    if (contextAction() || G.zone.town) return interact();
    btnHeld[0] = true;
  }, () => btnHeld[0] = false);
  // X e Y: funzioni ancora da decidere
  holdButton(con.querySelector('.btn.x'), () => {});
  holdButton(con.querySelector('.btn.y'), () => {});
  holdButton(con.querySelector('.btn.b'), () => { if (playing()) keys[' '] = true; }, () => keys[' '] = false);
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
