'use strict';
// Two-player link, phone to phone (WebRTC through PeerJS).
// The public PeerJS server only introduces the two phones to each other using the room code.
// Playing together. The host's phone runs the world: monsters, loot, chests, sanctuaries and portals,
// also on a floor where only the guest is. Each phone runs its own character (movement, attacks,
// damage taken), so controls answer at once. The floors come from the host's seed on both phones.

const NET = { peer: null, conn: null, role: null, code: null, status: '', other: null, heard: 0, server: false, ice: [], found: {}, diag: '', home: null, remote: null, hostPortal: null, sent: '', stashSent: '' };
const hosting = () => NET.role === 'host' && connected();
const netSend = msg => { if (connected()) NET.conn.send(msg); };
// is the other player in the map I am in (or in the one being simulated right now)?
const otherIn = z => !!(z && connected() && NET.other && NET.other.at === zoneKey(z));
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
// A direct link between two phones does not always come up at the first go: a guest
// tries a few times before giving up.
const JOIN_TRIES = 4;
function netFail(message, reason) {
  const diag = diagnose(reason);
  if (NET.role === 'guest' && !NET.linked && NET.tries < JOIN_TRIES - 1) {
    const code = NET.code, tries = NET.tries + 1;
    netStop(`Non ancora: riprovo (${tries + 1} di ${JOIN_TRIES})…`);
    // still "guest" while waiting, so the screen offers to cancel
    Object.assign(NET, { role: 'guest', code });
    NET.retry = setTimeout(() => joinGame(code, tries), 1500);
    return showTravel();
  }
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
  clearTimeout(NET.retry);
  Object.assign(NET, { peer: null, conn: null, role: null, code: null, other: null, server: false, ice: [], found: {}, diag, remote: null, hostPortal: null, sent: '', stashSent: '' });
  if (conn) conn.close();
  if (peer) peer.destroy();
  goHome();
  netStatus(status);
}

// a guest returns to their own camp with their own world
function goHome() {
  const home = NET.home, p = G.self;
  if (!home || !p) return;
  NET.home = null;
  Object.assign(p, home);
  if (G.mode === 'play' || G.mode === 'dead') { G.mode = 'play'; screen(''); G.zone = null; enterTown(); }
}

// the other one is gone: put down what was being kept for them
function hostAlone() {
  if (NET.remote && G.self) { keepZone(NET.remote); NET.remote = null; }
  NET.sent = NET.stashSent = '';
}

function netLost(why) {
  log(why, 'down');
  // the host stays reachable with the same code; a guest goes back to being alone
  if (NET.role === 'host') {
    const conn = NET.conn;
    NET.conn = NET.other = null;
    if (conn) conn.close();
    hostAlone();
    netStatus('In attesa di viaggiatori…');
  } else netStop(why, diagnose('lost'));
}

// Codes kept on this phone: my own world's (always the same) and the last one I entered.
const readLocal = key => { try { return localStorage.getItem(key) || ''; } catch (e) { return ''; } };
const writeLocal = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* not available */ } };
const makeCode = () => Array.from({ length: 6 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');
function myCode() {
  let code = readLocal('ashenDepths.room');
  if (!/^[A-Z0-9]{6}$/.test(code)) writeLocal('ashenDepths.room', code = makeCode());
  return code;
}

function netError(e) {
  if (e.type === 'peer-unavailable') return netFail('Codice non trovato. Controlla e riprova.', errorText(e));
  // after a crash the server may still hold the code for a while: keep it and try again
  if (e.type === 'unavailable-id' && NET.role === 'host' && NET.tries < 12) {
    const tries = NET.tries + 1;
    netStop('Il codice risulta ancora occupato: riprovo…');
    NET.retry = setTimeout(() => hostGame(tries), 5000);
    return;
  }
  netFail('Collegamento non riuscito. Controlla la connessione e riprova.', errorText(e));
}

// say it straight away when the phone itself cannot do it
function canLink() {
  if (webrtcCheck() === 'ok') return true;
  NET.diag = diagnose('no-webrtc');
  netStatus('Questo browser non permette il collegamento diretto. Se hai la Modalità di isolamento attiva, disattivala.');
  return false;
}

function hostGame(tries = 0) {
  netStop('Preparo il mondo…');
  if (!canLink()) return;
  NET.role = 'host';
  NET.tries = tries;
  NET.code = myCode();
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

function joinGame(code, tries = 0) {
  code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) return netStatus('Il codice è di 6 caratteri.');
  netStop('Cerco il mondo…');
  if (!canLink()) return;
  NET.role = 'guest';
  NET.code = code;
  NET.tries = tries;
  NET.linked = false;
  writeLocal('ashenDepths.lastRoom', code); // offered again next time
  const peer = NET.peer = new Peer(peerOptions());
  peer.on('open', () => { if (NET.peer === peer) { NET.server = true; netWire(peer.connect(ROOM_PREFIX + code, { reliable: true })); } });
  peer.on('error', e => { if (NET.peer === peer && !connected()) netError(e); });
  setTimeout(() => { if (NET.peer === peer && !connected()) netFail('Nessuna risposta. Controlla il codice e riprova.', 'timeout'); }, 15000);
  showTravel();
}

function netWire(conn) {
  NET.conn = conn;
  NET.ice = []; NET.found = {}; NET.diag = '';
  watchIce(conn);
  conn.on('open', () => {
    NET.heard = Date.now();
    NET.linked = true;
    conn.send({ t: 'hello', version: VERSION });
  });
  conn.on('data', msg => { if (NET.conn === conn) netReceive(msg); });
  // before the link ever opened, a failure is only a failed attempt
  const broke = (text, reason) => {
    if (NET.conn !== conn) return;
    if (NET.role === 'guest' && !NET.linked) return netFail('I due telefoni non riescono a collegarsi. Riprova.', reason);
    netLost(text);
  };
  conn.on('close', () => broke('Collegamento chiuso.', 'closed'));
  conn.on('error', e => broke(`Collegamento interrotto (${errorText(e)}).`, errorText(e)));
}

// what arrives from the other phone is checked before use
function netReceive(m) {
  if (!m || typeof m !== 'object') return;
  NET.heard = Date.now();
  if (m.t === 'full') return netStop('Quel mondo ha già un ospite.');
  if (m.t === 'bye') return netLost('L\'altro giocatore si è scollegato.');
  if (m.t === 'newcode') return netStop('Chi ospita ha cambiato codice: chiedine uno nuovo per rientrare.');
  if (m.t === 'hello') {
    if (m.version !== VERSION) return netStop(`Versioni diverse (V ${VERSION} e V ${String(m.version).slice(0, 6)}): ricaricate entrambi il gioco.`);
    netStatus('Collegati!');
    log(NET.role === 'host' ? 'Un viandante è arrivato nel tuo mondo.' : 'Sei nel mondo di un altro viandante.', 'up');
    sfx('portal');
    if (NET.role === 'host') sendWorld();
    return;
  }
  if (m.t === 'state') return receiveState(m);
  if (!G.self || (G.mode !== 'play' && G.mode !== 'dead')) return;
  if (m.t === 'cast') return replayCast(m);
  (NET.role === 'host' ? HOST_MESSAGES : GUEST_MESSAGES)[m.t]?.(m);
}

function receiveState(m) {
  if (![m.x, m.y, m.face].every(Number.isFinite)) return;
  const old = NET.other, at = m.at === 'town' ? 'town' : Math.max(0, m.at | 0), same = old && old.at === at;
  const roll = m.roll && ['roll', 'blink', 'gust'].includes(m.roll.style) ? m.roll : null;
  const o = NET.other = {
    remote: true, at, down: !!m.down, r: .35, inv_t: 0, supplies: {}, chill: 0,
    x: same ? old.x : m.x, y: same ? old.y : m.y, tx: m.x, ty: m.y, face: m.face, sitting: !!m.sitting,
    cls: CLASSES[m.cls] ? m.cls : 'none', stats: { rarity: 0, dex: BASE_STATS.dex },
    equip: { weapon: WPN.includes(m.weapon) ? { slot: m.weapon, baseIdx: [0, 1, 2].includes(m.wb) ? m.wb : 0 } : null },
    act: Number.isFinite(m.act) && m.act > 0 && m.act <= 1 ? { t: m.act, max: 1 } : null,
    roll: roll ? { style: roll.style, t: .28 * (1 - clamp(+roll.k || 0, 0, 1)), spin: roll.spin < 0 ? -1 : 1, from: { x: +roll.x || m.x, y: +roll.y || m.y } } : null,
    buff: 0,
  };
  // the flash of a teleport, at both ends
  if (G.zone && at === zoneKey(G.zone) && same) {
    if (o.roll && o.roll.style === 'blink' && !old.roll) { ring(o.roll.from.x, o.roll.from.y, 1, '#8fd8ff', .3); burst(o.roll.from.x, o.roll.from.y, '#bfeaff', 14); }
    if (!o.roll && old.roll && old.roll.style === 'blink') { ring(m.x, m.y, 1.2, '#d8f4ff', .35); burst(m.x, m.y, '#bfeaff', 18); }
  }
  if (hosting()) watchGuest();
}

// show what the other one is doing: the same attack, without any damage
function replayCast(m) {
  const sk = SKILLS[m.skill], o = NET.other, z = G.zone;
  if (!sk || !o || !z || !otherIn(z) || ![m.x, m.y, m.tx, m.ty].every(Number.isFinite)) return;
  const dmg = { phys: 0, fire: 0, cold: 0, light: 0 };
  dmg[sk.elem || 'phys'] = .001;
  const info = { id: m.skill, sk, dmg, ghost: true, radius: sk.radius || 0, proj: sk.count || 1, chains: sk.chains || 0, freeze: 1, stun: 1, leech: 0, crit: 0, critMult: 1 };
  const actor = { ...o, x: m.x, y: m.y, stats: o.stats };
  asPlayer(actor, z, () => { const from = { x: actor.x, y: actor.y }; castSkill(info, { x: m.tx, y: m.ty }, 1); skillFx(info, from, { x: m.tx, y: m.ty }); });
}

// run a piece of the game on behalf of someone else, or on another map
function asPlayer(player, zone, fn) {
  const p = G.p, z = G.zone, remote = G.remote;
  G.p = player; G.zone = zone; G.remote = true;
  try { return fn(); } finally { G.p = p; G.zone = z; G.remote = remote; }
}

// ---------- Host side ----------
const sendWorld = () => netSend({ t: 'world', seed: G.self.world.seed });
// the map where the guest is, as the host keeps it
const guestZone = () => !NET.other ? null : G.zone && zoneKey(G.zone) === NET.other.at ? G.zone : NET.remote && zoneKey(NET.remote) === NET.other.at ? NET.remote : null;

// keep a map alive for the guest when the host is somewhere else
function watchGuest() {
  const at = NET.other.at;
  if (!G.zone || G.mode === 'menu') return;
  if (zoneKey(G.zone) === at) { NET.remote = null; return; }
  if (NET.remote && zoneKey(NET.remote) === at) return;
  if (NET.remote) keepZone(NET.remote);
  asPlayer(G.self, G.zone, () => {
    const z = at === 'town' ? makeTown() : makeZone(at);
    restoreZone(z);
    NET.remote = z;
  });
  NET.sent = '';
}

// monsters on the guest's floor move even if the host is not there
function simulateRemote(dt) {
  const z = NET.remote;
  if (!hosting() || !z || !NET.other || zoneKey(z) !== NET.other.at || z.town) return;
  NET.other.x = NET.other.tx; NET.other.y = NET.other.ty; // nobody draws them here, so no smoothing
  asPlayer(NET.other, z, () => {
    z.flowT = (z.flowT || 0) - dt;
    if (z.flowT <= 0) { z.flowT = .3; updateFlow(); }
    updateMobs(dt);
    z.shots.length = z.hazards.length = z.fx.length = z.texts.length = 0; // the guest draws and suffers them
  });
}

// ---------- Shared storage ----------
// The host owns it. The guest sees a copy and asks for every change, so nothing is taken twice.
const validItem = it => !!it && !!BASES[it.slot] && typeof it.name === 'string' && !!it.mods;
function sendStash() {
  const w = G.self.world, msg = { t: 'stash', stash: w.stash, supplies: w.stashSupplies, bonus: w.stashBonus || 0 };
  const text = JSON.stringify(msg);
  if (text !== NET.stashSent) { NET.stashSent = text; netSend(msg); }
}
const stashChanged = () => { save(); if (openPanel === 'stash') renderPanel(); };

const HOST_MESSAGES = {
  // the guest takes something out: then says what they mean to do with it
  stashTake(m) {
    const w = G.self.world;
    if (m.kind) {
      const have = w.stashSupplies[m.kind] || 0, n = m.then === 'use' ? Math.min(1, have) : have;
      if (!n) return;
      if (have === n) delete w.stashSupplies[m.kind]; else w.stashSupplies[m.kind] = have - n;
      netSend({ t: 'stashGot', kind: m.kind, n, then: m.then });
    } else {
      const i = w.stash.findIndex(it => it.uid === m.uid);
      if (i < 0) return;
      netSend({ t: 'stashGot', item: w.stash.splice(i, 1)[0], then: m.then });
    }
    stashChanged();
  },
  stashPut(m) {
    const w = G.self.world, full = w.stash.length + stacksIn(w.stashSupplies) >= stashSize(G.self);
    if (m.kind) {
      if (!SUPPLIES[m.kind] || !(m.n > 0)) return;
      if (full && !w.stashSupplies[m.kind]) return netSend({ t: 'stashGot', kind: m.kind, n: m.n, then: 'back' });
      w.stashSupplies[m.kind] = (w.stashSupplies[m.kind] || 0) + m.n;
    } else {
      if (!validItem(m.item)) return;
      if (full) return netSend({ t: 'stashGot', item: m.item, then: 'back' });
      w.stash.push(m.item);
    }
    stashChanged();
  },
  hit(m) {
    const z = guestZone(), mob = z && z.mobs.find(o => o.id === m.id);
    if (!mob || !m.dmg || !['phys', 'fire', 'cold', 'light'].every(k => Number.isFinite(m.dmg[k]))) return;
    const info = { dmg: m.dmg, crit: +m.crit || 0, critMult: +m.critMult || 1.5, stun: +m.stun || 1, freeze: +m.freeze || 1, leech: 0 };
    asPlayer(NET.other, z, () => hitMob(mob, info, +m.scale || 1));
  },
  take(m) {
    const z = guestZone(), i = z ? z.drops.findIndex(d => d.uid === m.uid) : -1;
    if (i >= 0) netSend({ t: 'loot', drop: z.drops.splice(i, 1)[0] });
  },
  drop(m) {
    const z = guestZone(), d = m.drop;
    if (!z || !d || !['item', 'supply', 'gold'].includes(d.type) || (d.type === 'supply' && !SUPPLIES[d.kind])) return;
    z.drops.push({ ...d, uid: newUid(), x: NET.other.tx + .8, y: NET.other.ty + .3, born: G.t, dropped: m.dropped !== false });
  },
  door(m) { doorFromNet(m); },
  chest() {
    const z = guestZone(), chest = z && z.npcs.find(n => n.type === 'chest');
    if (!chest || chest.open) return;
    chest.open = true;
    G.self.world.chests[z.idx] = true;
    asPlayer(NET.other, z, () => dropLoot(chest.x, chest.y, z.level, 'chest'));
  },
  pray() {
    const z = guestZone(), statue = z && z.npcs.find(n => n.type === 'statue');
    if (!statue || statue.used) return;
    statue.used = true;
    G.self.world.prayed[z.idx] = true;
    G.self.world.cleansed[groupOf(z.idx)] = true;
    if (z === G.zone) refresh();
  },
};

const NET_HZ = 30;
// pictures of the world are only useful if fresh: on a slow line one is skipped, not queued
const lineBusy = () => (NET.conn && NET.conn.dataChannel ? NET.conn.dataChannel.bufferedAmount : 0) > 64 * 1024;

// what the guest sees of their map
function sendZone() {
  const z = guestZone();
  if (!z) return;
  const w = G.self.world, gate = g => g && { x: g.x, y: g.y, to: g.to, label: g.label };
  const drops = z.drops.map(({ born, asked, refused, ...d }) => d);
  const msg = { t: 'zone', at: zoneKey(z), hostPortal: w.portal, cleansed: w.cleansed };
  // the list of things on the floor is heavier: only when it changes, and now and then
  const signature = `${msg.at}:${drops.map(d => d.uid + (d.dropped ? '!' : '')).join(',')}:${Math.floor(Date.now() / 3000)}`;
  if (signature !== NET.sent) { NET.sent = signature; msg.drops = drops; }
  if (!z.town) {
    msg.mobs = z.mobs.filter(m => m.hp > 0).map(m => [m.id, m.type, m.rank, +m.x.toFixed(2), +m.y.toFixed(2), Math.ceil(m.hp), Math.ceil(m.maxHp), +m.face.toFixed(2), +Math.max(0, m.wind).toFixed(2), m.freeze > 0 ? 1 : 0, m.flash > 0 ? 1 : 0, m.aggro ? 1 : 0]);
    msg.portal = gate(z.portal); msg.camp = gate(z.campPortal); msg.doors = (z.doors || []).map(d => d.open);
    msg.chest = !!z.npcs.find(n => n.type === 'chest' && n.open);
    msg.statue = !!z.npcs.find(n => n.type === 'statue' && n.used);
  }
  netSend(msg);
}
setInterval(() => { if (hosting() && G.self && G.mode !== 'menu' && !lineBusy()) sendZone(); }, 1000 / NET_HZ);
setInterval(() => { if (hosting() && G.self && G.mode !== 'menu') sendStash(); }, 100); // the storage changes rarely

// ---------- Guest side ----------
const GUEST_MESSAGES = {
  stash(m) {
    const w = G.self.world;
    w.stash = (m.stash || []).filter(validItem); w.stashSupplies = m.supplies || {}; w.stashBonus = m.bonus || 0;
    if (openPanel === 'stash') renderPanel();
  },
  stashGot(m) {
    const p = G.self;
    if (m.kind) {
      if (!SUPPLIES[m.kind]) return;
      p.supplies[m.kind] = (p.supplies[m.kind] || 0) + m.n;
      if (m.then === 'use' && !useSupply(m.kind)) { p.supplies[m.kind] -= m.n; netSend({ t: 'stashPut', kind: m.kind, n: m.n }); }
      if (m.then === 'drop') dropSupply(m.kind);
    } else {
      if (!validItem(m.item)) return;
      if (m.then === 'drop') dropOnFloor({ type: 'item', item: m.item });
      else if (m.then === 'equip') {
        const slot = equipSlotFor(m.item), worn = p.equip[slot];
        p.equip[slot] = m.item; refresh();
        if (worn) netSend({ t: 'stashPut', item: worn }); // what was worn takes its place
      } else p.inv.push(m.item);
    }
    if (m.then === 'back') log('Deposito pieno.');
    sfx('loot'); updateHud(); stashChanged();
  },
  // step into the host's world: the character is mine, the world is theirs
  world(m) {
    const p = G.self;
    if (!NET.home) { save(); NET.home = { world: p.world, zoneIdx: p.zoneIdx, pos: p.pos, atCamp: p.atCamp }; }
    p.world = { ...newWorld(), seed: m.seed | 0 };
    NET.hostPortal = null;
    G.mode = 'play'; screen(''); G.zone = null;
    enterTown({ x: CAMP.stone.x + 1.2, y: CAMP.stone.y + 1.2 }); // beside the way home
  },
  zone(m) {
    const z = G.zone, p = G.self;
    NET.hostPortal = m.hostPortal && Number.isFinite(m.hostPortal.x) ? m.hostPortal : null;
    p.world.cleansed = m.cleansed || {};
    if (!z || zoneKey(z) !== m.at) return;
    if (m.drops) z.drops = m.drops.map(d => ({ ...d, born: G.t - 1, asked: z.drops.find(o => o.uid === d.uid)?.asked }));
    if (z.town) {
      z.campPortal = NET.hostPortal ? { x: 18.4, y: 12, to: 'return', label: `Portale di chi ospita (piano ${NET.hostPortal.idx + 1})` } : null;
      return;
    }
    const byId = new Map(z.mobs.map(o => [o.id, o])), alive = new Set();
    for (const [id, type, rank, x, y, hp, maxHp, face, wind, freeze, flash, aggro] of m.mobs || []) {
      alive.add(id);
      let o = byId.get(id);
      if (!o) { // summoned by a boss
        if (!MONSTERS[type]) continue;
        o = spawnMob(z, type, x, y, rank, null); o.id = id;
      }
      Object.assign(o, { tx: x, ty: y, hp, maxHp, face, wind, freeze: freeze ? 1 : 0, flash: flash ? .08 : o.flash, aggro: !!aggro });
    }
    for (const o of z.mobs) if (!alive.has(o.id)) { o.hp = 0; burst(o.x, o.y, o.color, o.rank === 'boss' ? 60 : 10); }
    z.mobs = z.mobs.filter(o => o.hp > 0);
    if (z.boss && !z.mobs.includes(z.boss)) z.boss = null;
    z.portal = m.portal || null; z.campPortal = m.camp || null;
    (m.doors || []).forEach((open, i) => open && setDoorOpen(z, i));
    const chest = z.npcs.find(n => n.type === 'chest'); if (chest) chest.open = !!m.chest;
    const statue = z.npcs.find(n => n.type === 'statue'); if (statue) statue.used = !!m.statue;
  },
  hurt(m) { if (G.mode === 'play' && G.zone && !G.zone.town) hurtPlayer(+m.amount || 0, m.elem, !!m.isAttack); },
  door(m) { doorFromNet(m); },
  shot(m) { if (G.zone && zoneKey(G.zone) === m.at) G.zone.shots.push({ ...m.shot, enemy: true }); },
  danger(m) { if (G.zone && zoneKey(G.zone) === m.at) G.zone.hazards.push({ ...m.area, enemy: true }); },
  loot(m) {
    const d = m.drop, z = G.zone;
    if (!d || !z) return;
    const drop = { ...d, x: G.p.x, y: G.p.y };
    z.drops.push(drop);
    takeDrop(drop, true);
    // no room: it goes back on the floor for whoever can carry it
    if (z.drops.includes(drop)) { z.drops.splice(z.drops.indexOf(drop), 1); netSend({ t: 'drop', drop: d, dropped: true }); }
  },
  kill(m) {
    const p = G.self, kind = m.rank === 'boss' ? m.boss : m.type;
    if (!MONSTERS[kind] && !BOSSES[kind]) return;
    p.kills++;
    p.bestiary[kind] = (p.bestiary[kind] || 0) + 1;
    p.life = Math.min(p.stats.maxLife, p.life + (p.stats.lifeOnKill || 0));
    questEvent('kill', { rank: m.rank });
    relicsOnKill({ x: m.x, y: m.y });
    if (m.rank === 'boss') { log(`${BOSSES[kind].name}: sconfitto!`, 'r-unique'); sfx('fanfare'); }
  },
};

// my position and pose
setInterval(() => {
  if (!connected()) return;
  if (Date.now() - NET.heard > 8000) return netLost('L\'altro giocatore non risponde più.');
  if (lineBusy()) return;
  const p = G.self, here = (G.mode === 'play' || G.mode === 'dead') && p && G.zone;
  netSend(here ? {
    t: 'state', x: p.x, y: p.y, face: p.face, at: zoneKey(G.zone), down: G.mode === 'dead', sitting: !!p.sitting,
    cls: p.cls, weapon: p.equip.weapon ? p.equip.weapon.slot : null, wb: p.equip.weapon ? p.equip.weapon.baseIdx : 0, act: p.act ? p.act.t / p.act.max : 0,
    roll: p.roll ? { style: p.roll.style, k: 1 - p.roll.t / .28, spin: p.roll.spin, x: p.roll.from.x, y: p.roll.from.y } : null,
  } : { t: 'ping' });
}, 1000 / NET_HZ);

// Back to the title or closing the page ends the link cleanly.
window.addEventListener('pagehide', () => { if (connected()) NET.conn.send({ t: 'bye' }); });

// ---------- The travel stone ----------
function showTravel() {
  const linked = connected();
  const codeBox = `<p>Il tuo codice:</p><div class="roomcode">${NET.code}</div><button id="newcode">Nuovo codice</button>`;
  const body = NET.role === 'host' ? (linked ? '<p>Un viaggiatore è nel tuo mondo.</p>' : '') + codeBox + `<button id="stop">Chiudi il mondo</button>`
    : NET.role === 'guest' ? (linked ? `<p>Sei nel mondo di un altro.</p><button id="stop">Scollega</button>` : `<button id="stop">Annulla</button>`)
      : `<button id="host">Apri il mio mondo</button><button id="join">Entra in un mondo</button>`;
  screen(`<h2>Pietra del Viaggio</h2><div class="menu">${body}<div class="hint" id="travelStatus">${esc(NET.status)}</div>${NET.diag ? `<div class="diag">${esc(NET.diag)}</div>` : ''}<button id="resume">Chiudi</button></div>`);
  if ($('host')) $('host').onclick = () => hostGame();
  if ($('join')) $('join').onclick = () => {
    const code = window.prompt('Scrivi il codice di 6 caratteri:', readLocal('ashenDepths.lastRoom'));
    if (code) joinGame(code);
  };
  if ($('newcode')) $('newcode').onclick = () => connected() ? confirmNewCode() : changeCode();
  if ($('stop')) $('stop').onclick = () => { if (connected()) NET.conn.send({ t: 'bye' }); netStop('Scollegato.'); };
  $('resume').onclick = unpause;
}

// A new code with somebody inside sends them away: ask first.
function confirmNewCode() {
  screen(`<h2>Nuovo codice?</h2><p>Chi è nel tuo mondo verrà scollegato.</p><button id="yes">Sì, cambia</button><button id="no">Annulla</button>`);
  $('yes').onclick = changeCode;
  $('no').onclick = showTravel;
}
function changeCode() {
  writeLocal('ashenDepths.room', makeCode());
  if (!connected()) return hostGame();
  NET.conn.send({ t: 'newcode' });
  hostAlone();
  setTimeout(() => hostGame(), 400); // let the message leave before the line is cut
}

// Stepping through the guest's portal at the travel stone.
function leaveWorld() {
  if (connected()) NET.conn.send({ t: 'bye' });
  sfx('portal');
  netStop('Sei tornato nel tuo mondo.');
  log('Sei tornato nel tuo mondo.', 'up');
}
