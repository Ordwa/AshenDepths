'use strict';
// Two-player link, phone to phone (WebRTC through PeerJS).
// The public PeerJS server only introduces the two phones to each other using the room code.
// Step 1: a guest joins the host's camp and both see each other. The dungeon comes next.

const NET = { peer: null, conn: null, role: null, code: null, status: '', other: null, heard: 0, server: false, ice: [], found: {}, diag: '' };
const ROOM_PREFIX = 'ashendepths-';
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no look-alikes
const connected = () => !!(NET.conn && NET.conn.open);
const isGuest = () => NET.role === 'guest' && connected();
// tests point this at a local server
const peerOptions = () => window.PEER_OPTIONS || {};

// A compact report of where the link got to, shown under an error so it can be sent for debugging:
// version, role, matchmaking server reached, error, ICE states, kinds of network routes found, device.
// Can this browser open a direct link at all? 'ok', or why not.
function webrtcCheck() {
  if (typeof window.RTCPeerConnection === 'undefined') return 'assente';
  try { const pc = new RTCPeerConnection(); pc.createDataChannel('test'); pc.close(); return 'ok'; }
  catch (e) { return `${e.name}:${String(e.message).slice(0, 60)}`; }
}
function diagnose(reason) {
  const ua = navigator.userAgent;
  const device = (/iPhone|iPad/.test(ua) ? 'IOS' : /Android/.test(ua) ? 'AND' : 'ALTRO') + (/CriOS|Chrome/.test(ua) ? '-CH' : /Safari/.test(ua) ? '-SF' : '') + (matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '-APP' : '');
  const routes = Object.entries(NET.found).map(([k, n]) => k + n).join(',') || '-';
  return [`V${VERSION}`, NET.role === 'host' ? 'H' : NET.role === 'guest' ? 'G' : '?', `S${NET.server ? 1 : 0}`, reason, `ICE:${NET.ice.join('>') || '-'}`, `R:${routes}`, device, navigator.onLine ? 'ON' : 'OFF', `OS${(/(?:OS|Android) (\d+[._]?\d*)/.exec(ua) || [])[1] || '?'}`, `RTC:${webrtcCheck()}`].join(' ');
}
const errorText = e => e ? `${e.type || e.name || 'err'}${e.message ? '(' + String(e.message).slice(0, 60) + ')' : ''}` : 'err';
function netFail(message, reason) {
  const diag = diagnose(reason);
  netStop(message, diag);
}

// follow the direct connection attempt: its states and the routes each phone offers
function watchIce(conn) {
  let tries = 0;
  const attach = () => {
    const pc = conn.peerConnection;
    if (!pc) { if (tries++ < 40 && NET.conn === conn) setTimeout(attach, 100); return; }
    pc.addEventListener('iceconnectionstatechange', () => {
      if (NET.conn !== conn) return;
      NET.ice.push(pc.iceConnectionState.slice(0, 4));
      if (pc.iceConnectionState === 'failed' && !connected()) {
        if (NET.role === 'guest') netFail('I due telefoni non riescono a raggiungersi.', 'ice-failed');
        else { NET.diag = diagnose('ice-failed'); netStatus('Un viaggiatore non è riuscito a raggiungerti.'); }
      }
    });
    pc.addEventListener('icecandidate', e => {
      const type = e.candidate && / typ (\w+)/.exec(e.candidate.candidate);
      if (type) NET.found[type[1]] = (NET.found[type[1]] || 0) + 1;
    });
  };
  attach();
}

function netStatus(text) {
  NET.status = text;
  if ($('screen').querySelector('#travelStatus')) showTravel();
}

function netStop(status = '', diag = '') {
  const { peer, conn } = NET;
  Object.assign(NET, { peer: null, conn: null, role: null, code: null, other: null, server: false, ice: [], found: {}, diag });
  if (conn) conn.close();
  if (peer) peer.destroy();
  netStatus(status);
}

function netLost(why) {
  log(why, 'down');
  // the host stays reachable with the same code; a guest goes back to being alone
  if (NET.role === 'host') {
    const conn = NET.conn;
    NET.conn = NET.other = null;
    if (conn) conn.close();
    netStatus('In attesa di viaggiatori…');
  } else netStop(why, diagnose('lost'));
}

function netError(e) {
  if (e.type === 'peer-unavailable') return netFail('Codice non trovato. Controlla e riprova.', errorText(e));
  if (e.type === 'unavailable-id') return hostGame(); // that code is taken: draw another
  netFail('Collegamento non riuscito. Controlla la connessione e riprova.', errorText(e));
}

// say it straight away when the phone itself cannot do it
function canLink() {
  if (webrtcCheck() === 'ok') return true;
  NET.diag = diagnose('no-webrtc');
  netStatus('Questo browser non permette il collegamento diretto. Se hai la Modalità di isolamento attiva, disattivala.');
  return false;
}

function hostGame() {
  netStop('Preparo il mondo…');
  if (!canLink()) return;
  NET.role = 'host';
  NET.code = Array.from({ length: 6 }, () => pick(CODE_LETTERS)).join('');
  const peer = NET.peer = new Peer(ROOM_PREFIX + NET.code, peerOptions());
  peer.on('open', () => { NET.server = true; netStatus('In attesa di viaggiatori…'); });
  peer.on('connection', conn => {
    if (connected()) return conn.on('open', () => { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 500); });
    netWire(conn);
  });
  peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed) peer.reconnect(); });
  peer.on('error', e => { if (NET.peer === peer && !connected()) netError(e); });
  showTravel();
}

function joinGame(code) {
  code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) return netStatus('Il codice è di 6 caratteri.');
  netStop('Cerco il mondo…');
  if (!canLink()) return;
  NET.role = 'guest';
  NET.code = code;
  const peer = NET.peer = new Peer(peerOptions());
  peer.on('open', () => { if (NET.peer === peer) { NET.server = true; netWire(peer.connect(ROOM_PREFIX + code, { reliable: true })); } });
  peer.on('error', e => { if (NET.peer === peer && !connected()) netError(e); });
  setTimeout(() => { if (NET.peer === peer && !connected()) netFail('Nessuna risposta. Controlla il codice e riprova.', 'timeout'); }, 25000);
  showTravel();
}

function netWire(conn) {
  NET.conn = conn;
  NET.ice = []; NET.found = {}; NET.diag = '';
  watchIce(conn);
  conn.on('open', () => {
    NET.heard = Date.now();
    conn.send({ t: 'hello', version: VERSION });
  });
  conn.on('data', msg => { if (NET.conn === conn) netReceive(msg); });
  conn.on('close', () => { if (NET.conn === conn) netLost('Collegamento chiuso.'); });
  conn.on('error', e => { if (NET.conn === conn) netLost(`Collegamento interrotto (${errorText(e)}).`); });
}

// what arrives from the other phone is checked before use
function netReceive(m) {
  if (!m || typeof m !== 'object') return;
  NET.heard = Date.now();
  if (m.t === 'full') return netStop('Quel mondo ha già un ospite.');
  if (m.t === 'bye') return netLost('L\'altro giocatore si è scollegato.');
  if (m.t === 'hello') {
    if (m.version !== VERSION) return netStop(`Versioni diverse (V ${VERSION} e V ${String(m.version).slice(0, 6)}): ricaricate entrambi il gioco.`);
    netStatus('Collegati!');
    log(NET.role === 'host' ? 'Un viandante è arrivato nel tuo mondo.' : 'Sei nel mondo di un altro viandante.', 'up');
    sfx('portal');
    return;
  }
  if (m.t !== 'state' || ![m.x, m.y, m.face].every(Number.isFinite)) return;
  const old = NET.other;
  NET.other = {
    x: old && old.inTown ? old.x : m.x, y: old && old.inTown ? old.y : m.y, tx: m.x, ty: m.y, face: m.face,
    inTown: !!m.inTown, sitting: !!m.sitting,
    cls: CLASSES[m.cls] ? m.cls : 'none',
    equip: { weapon: WPN.includes(m.weapon) ? { slot: m.weapon } : null },
    act: Number.isFinite(m.act) && m.act > 0 && m.act <= 1 ? { t: m.act, max: 1 } : null,
    roll: null, buff: 0,
  };
}

// my position and pose, about fifteen times a second
setInterval(() => {
  if (!connected()) return;
  if (Date.now() - NET.heard > 8000) return netLost('L\'altro giocatore non risponde più.');
  const p = G.p, here = G.mode === 'play' && p && G.zone;
  NET.conn.send(here ? {
    t: 'state', x: p.x, y: p.y, face: p.face, inTown: !!G.zone.town, sitting: !!p.sitting,
    cls: p.cls, weapon: p.equip.weapon ? p.equip.weapon.slot : null, act: p.act ? p.act.t / p.act.max : 0,
  } : { t: 'ping' });
}, 66);

// Back to the title or closing the page ends the link cleanly.
window.addEventListener('pagehide', () => { if (connected()) NET.conn.send({ t: 'bye' }); });

// ---------- The travel stone ----------
function showTravel() {
  const linked = connected();
  const body = linked ? `<p>Collegati. Vi vedete all'accampamento.</p><button id="stop">Scollega</button>`
    : NET.role === 'host' ? `<p>Il tuo codice:</p><div class="roomcode">${NET.code}</div><button id="stop">Chiudi il mondo</button>`
      : NET.role === 'guest' ? `<button id="stop">Annulla</button>`
        : `<button id="host">Apri il mio mondo</button><button id="join">Entra in un mondo</button>`;
  screen(`<h2>Pietra del Viaggio</h2><div class="menu">${body}<div class="hint" id="travelStatus">${esc(NET.status)}</div>${NET.diag ? `<div class="diag">${esc(NET.diag)}</div>` : ''}<button id="resume">Chiudi</button></div>`);
  if ($('host')) $('host').onclick = hostGame;
  if ($('join')) $('join').onclick = () => {
    const code = window.prompt('Scrivi il codice di 6 caratteri:');
    if (code) joinGame(code);
  };
  if ($('stop')) $('stop').onclick = () => { if (connected()) NET.conn.send({ t: 'bye' }); netStop('Scollegato.'); };
  $('resume').onclick = unpause;
}
