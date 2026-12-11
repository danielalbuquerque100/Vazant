// VAZANTE — motor: estado, entrada, jogador, inimigos, combate, Eco, desenho
'use strict';
let VW = 384, VH = 216; const DAY = 420;
const cv = document.getElementById('game'); const ctx = cv.getContext('2d', { alpha: false }); ctx.imageSmoothingEnabled = false;
const light = mk(VW, VH), lctx = light.getContext('2d');

// ================= CONFIG DE COMBATE (tudo em um lugar só, para trocar por turnos depois) =================
const COMBAT = {
  meleeRange: 22, meleeArc: 1.25, meleeCd: 0.38, rollTime: 0.32, rollCd: 0.55, rollSpeed: 190, rollCost: 18,
  parryWindow: 0.18, blockMult: 0.3, blockCost: 12, iframes: 0.55,
  enemies: {
    cacador: { hp: 9, spd: 44, dmg: 3, sight: 86, reach: 20, wind: 0.45, lunge: 150, lungeT: 0.2, cd: 1.1, r: 5, sprite: 'cacador', drop: ['sucata', 'atadura', null, null] },
    crab: { hp: 4, spd: 40, dmg: 1, sight: 52, reach: 13, wind: 0.32, lunge: 120, lungeT: 0.15, cd: 0.9, r: 4, sprite: 'crab', drop: [null, null, 'mant'] },
    drowned: { hp: 11, spd: 33, dmg: 2, sight: 76, reach: 18, wind: 0.55, lunge: 120, lungeT: 0.25, cd: 1.3, r: 5, sprite: 'drowned', mare: 0.25, drop: ['oleo', null, null] },
    crawler: { hp: 6, spd: 66, dmg: 2, sight: 70, reach: 14, wind: 0.25, lunge: 170, lungeT: 0.15, cd: 0.8, r: 4, sprite: 'crawler', drop: [null, 'sucata', null] },
    guardian: { hp: 240, spd: 30, dmg: 4, sight: 260, reach: 34, wind: 0.7, lunge: 170, lungeT: 0.5, cd: 1.4, r: 11, sprite: 'guardian', boss: true }
  }
};
const FORMS = {
  agulha: { name: 'Agulha', desc: 'Dispara uma agulha de Eco em linha reta.' },
  escudo: { name: 'Escudo', desc: 'Uma bolha que segura golpes e empurra quem estiver perto.' },
  espinhos: { name: 'Espinhos', desc: 'Um anel de espinhos explode ao seu redor.' }
};
const ORIGINS = {
  soldado: { name: 'Soldado imperial', look: 'soldado', attrs: { for: 4, agi: 3, vig: 3, men: 2, pre: 2, eco: 2 }, good: 'Combate, armas, disciplina', bad: 'Desertor procurado pelo Império', trust: { imperio: -2 } },
  novica: { name: 'Noviça da Maré Branca', look: 'novica', attrs: { for: 2, agi: 2, vig: 3, men: 3, pre: 4, eco: 3 }, good: 'Leitura de pessoas, cura, fé', bad: 'A Igreja quer o corpo de volta', trust: { mare: -2 }, heal: true },
  pescador: { name: 'Filho de pescador da Costa', look: 'pescador', attrs: { for: 3, agi: 3, vig: 4, men: 3, pre: 2, eco: 2 }, good: 'Sobrevivência, navegação no Leito', bad: 'Uma família que ainda espera por ele', trust: {}, lamp: true },
  ladrao: { name: 'Ladrão de Ossário', look: 'ladrao', attrs: { for: 2, agi: 5, vig: 2, men: 3, pre: 3, eco: 2 }, good: 'Furtividade, lábia, mercado negro', bad: 'Deve dinheiro a uma guilda perigosa', trust: { contrab: 1 }, stealth: true }
};
const SCARS = [
  { id: 'ombro', name: 'Ombro rasgado', fx: 'Vida máxima -2', hp: -2 },
  { id: 'joelho', name: 'Joelho rachado', fx: 'Anda um pouco mais devagar', spd: -5 },
  { id: 'mao', name: 'Corte fundo na mão', fx: 'Golpe -1 de dano', dmg: -1 },
  { id: 'costela', name: 'Costela quebrada', fx: 'Fôlego máximo -15', st: -15 },
  { id: 'rosto', name: 'Rosto marcado', fx: 'As pessoas olham diferente pra você', pre: 0 },
  { id: 'peito', name: 'Furo no peito', fx: 'Vida máxima -2', hp: -2 }
];

// ================= ESTADO =================
let G = null;
function newState(originKey) {
  const o = ORIGINS[originKey];
  const s = {
    mode: 'play', origin: originKey, look: o.look, attrs: Object.assign({}, o.attrs),
    mapName: 'costa', day: 1, time: DAY * 0.28, flags: {}, diary: [], marks: [], scars: [], lostMem: [], mems: [],
    inv: { sucata: 0, mant: 0, oleo: o.lamp ? 2 : 1, atadura: o.heal ? 3 : 1 }, lamp: 0,
    ref: { pessoas: 3, mant: 3, defesa: 0, fase: 'abrigo', survivors: [] },
    council: { ivo: 0, odila: 0 }, trust: Object.assign({ imperio: 0, mare: 0, contrab: 0, arquivo: 0 }, o.trust),
    techs: [], mare: 0, mareLost: 0, skills: { luta: 0, esquiva: 0, eco: 0 }, taken: {}, lastCamp: null,
    stats: { kills: 0, deaths: 0, casts: 0 }, adapt: { golpe: 0, agulha: 0, espinhos: 0, escudo: 0 }, learned: [], bossDead: false, chapterDone: false
  };
  for (const k in s.trust) s.trust[k] = Math.max(-5, Math.min(5, s.trust[k]));
  return s;
}
let P = null; // jogador em tempo real
let MAPS = {}; let M = null; let ENTS = []; let PROJ = []; let FX = []; let FLOATS = []; let TOASTS = [];
let cam = { x: 0, y: 0, shake: 0 };
let storm = { on: false, t: 0, next: 120, parts: [] };
let animT = 0;

function skillLv(k) { const x = G.skills[k]; return x >= 60 ? 3 : x >= 25 ? 2 : x >= 8 ? 1 : 0; }
function scarSum(k) { return G.scars.reduce((a, id) => a + ((SCARS.find(s => s.id === id) || {})[k] || 0), 0); }
function memLost(id) { return G.lostMem.includes(id); }
function stat(k) {
  const a = G.attrs;
  switch (k) {
    case 'maxhp': return Math.max(6, 10 + a.vig * 4 + scarSum('hp') + (G.mems.includes('casa') ? 2 : 0) + (G.ref.jobs ? refFase() * 2 : 0));
    case 'dmg': return Math.max(1, 1 + a.for + skillLv('luta') + scarSum('dmg') - (memLost('luta') ? 1 : 0) + (G.ref.jobs ? bl('oficina') + (refFase() >= 3 ? 1 : 0) : 0));
    case 'spd': return 56 + a.agi * 5 + scarSum('spd');
    case 'st': return 60 + a.vig * 8 + scarSum('st');
  }
}
function trustAdd(k, v) { G.trust[k] = Math.max(-5, Math.min(5, G.trust[k] + v)); const n = { imperio: 'Império', mare: 'Maré Branca', contrab: 'Contrabandistas', arquivo: 'O Arquivo' }[k]; toast(`${n}: confiança ${v > 0 ? '+' : ''}${v}`, v > 0 ? 'good' : 'bad'); }
function councilAdd(k, v) { G.council[k] += v; const n = k === 'ivo' ? councilName('ivo') : 'Odila'; toast(`${n}: lealdade ${v > 0 ? '+' : ''}${v}`, v > 0 ? 'good' : 'bad'); }
function councilName(k) { if (k === 'ivo') return memLost('nome') ? '???' : 'Ivo'; return 'Odila'; }
function addMark(t) { if (!G.marks.includes(t)) { G.marks.push(t); toast('Marca: ' + t, 'mark'); SFX.mark(); } }
function diary(t, obj) { G.diary.push({ day: G.day, t, obj: !!obj }); if (obj) toast('Diário: ' + t, 'diary'); }
function objective() { for (let i = G.diary.length - 1; i >= 0; i--) if (G.diary[i].obj) return G.diary[i].t; return ''; }

// ================= ENTRADA =================
const K = {}; const KP = {}; const mouse = { x: 0, y: 0, active: false, l: false, r: false, lp: false };
const touch = { mx: 0, my: 0, btn: {} , active: false };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; const k = e.key.toLowerCase(); if (!K[k]) KP[k] = true; K[k] = true; if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); AUDIO.unlock(); });
addEventListener('keyup', e => { K[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; mouse.l = mouse.r = false; });
cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * VW; mouse.y = (e.clientY - r.top) / r.height * VH; mouse.active = true; mouse.idle = 0; });
cv.addEventListener('mousedown', e => { AUDIO.unlock(); if (e.button === 0) { mouse.l = true; mouse.lp = true; } if (e.button === 2) mouse.r = true; });
addEventListener('mouseup', e => { if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
function pressed(...ks) { return ks.some(k => KP[k]); }
function held(...ks) { return ks.some(k => K[k]); }
let pad = { ax: 0, ay: 0, b: [], pb: [] };
function pollPad() {
  const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null; if (!gp) { pad.ax = pad.ay = 0; return; }
  pad.pb = pad.b; pad.b = gp.buttons.map(b => b.pressed); pad.ax = Math.abs(gp.axes[0]) > 0.2 ? gp.axes[0] : 0; pad.ay = Math.abs(gp.axes[1]) > 0.2 ? gp.axes[1] : 0;
}
function padP(i) { return pad.b[i] && !pad.pb[i]; }
function act(name) { // ações por "aperto"
  switch (name) {
    case 'attack': return pressed('j') || mouse.lp || mouse.l || padP(2) || touch.btn.atk >= 1;
    case 'roll': return pressed(' ') || padP(0) || touch.btn.roll === 1;
    case 'use': return pressed('e', 'f') || padP(1) || touch.btn.use === 1;
    case 'menu': return pressed('tab', 'm', 'i') || padP(9) || touch.btn.menu === 1;
    case 't1': return pressed('1') || padP(3) || touch.btn.t1 === 1;
    case 't2': return pressed('2') || padP(5) || touch.btn.t2 === 1;
    case 't3': return pressed('3') || padP(7) || touch.btn.t3 === 1;
    case 'heal': return pressed('h') || padP(12) || touch.btn.heal === 1;
    case 'oil': return pressed('l') || padP(13) || touch.btn.oil === 1;
    case 'esc': return pressed('escape') || padP(8);
  }
}
function clearPresses() { for (const k in KP) delete KP[k]; mouse.lp = false; for (const b in touch.btn) if (touch.btn[b] === 1) touch.btn[b] = 2; }

// ================= MAPA / COLISÃO =================
function solidPx(x, y) { const t = tget(M, Math.floor(x / 16), Math.floor(y / 16)); return SOLID.has(t); }
function blocked(x, y, r) { return solidPx(x - r, y - r) || solidPx(x + r, y - r) || solidPx(x - r, y + r) || solidPx(x + r, y + r) || objBlock(x, y, r); }
function objBlock(x, y, r) { for (const o of M.objs) { if (!o.solid || o.gone) continue; const ox = o.x * 16 + 8, oy = o.y * 16 + 8; if (Math.abs(ox - x) < 6 + r && Math.abs(oy - y) < 6 + r) return true; } return false; }
function moveEnt(e, dx, dy) { if (dx && !blocked(e.x + dx, e.y, e.r)) e.x += dx; if (dy && !blocked(e.x, e.y + dy, e.r)) e.y += dy; }
function los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; const t = tget(M, Math.floor(x / 16), Math.floor(y / 16)); if (SOLID.has(t) && t !== T.WATER && t !== T.VOID) return false; } return true; }
function tileAtPx(x, y) { return tget(M, Math.floor(x / 16), Math.floor(y / 16)); }

function loadMap(name, tx, ty) {
  G.mapName = name; M = MAPS[name];
  if (!M.cv) prerender(M);
  applyMapState();
  P.x = (tx ?? M.start.x) * 16 + 8; P.y = (ty ?? M.start.y) * 16 + 8;
  spawnEnemies(); PROJ = []; FX = [];
  cam.x = P.x - VW / 2; cam.y = P.y - VH / 2;
  toast(M.title, 'region'); AUDIO.setRegion(name);
}
function applyMapState() {
  for (const o of M.objs) { if (o.kind === 'pickup' && G.taken[o.id]) o.gone = true; }
  if (G.flags.comporta && M.name === 'leito') openDoor(true);
  if (M.name === 'costa') { const c = M.objs.find(o => o.id === 'caelis'); c.hidden = !(G.flags.vitima && !G.flags.audiencia); const l = M.objs.find(o => o.id === 'lio'); l.gone = !!G.flags.lio_livre; if (G.flags.lio_livre) M.objs.find(o => o.id === 'jaula').broken = true; for (const id of ['nina', 'dov']) { M.objs.find(o => o.id === id).gone = !!(G.flags[id + '_refugio'] || G.flags[id + '_morto']); } for (const [id, f] of [['nadja', 'nadja_fugiu'], ['ivo', 'ivo_expulso']]) { const x = M.objs.find(o => o.id === id); if (x) x.gone = !!G.flags[f]; } placeSurvivors(); }
  if (M.name === 'leito') { const f = M.objs.find(o => o.id === 'mem_fundo'); f.hidden = !G.bossDead; }
  refApply();
}
function placeSurvivors() {
  M.objs = M.objs.filter(o => !o.refugee);
  if (!M.refSpots) { M.refSpots = []; for (let r = 3; r < 9 && M.refSpots.length < 18; r++) for (let a = 0; a < 12; a++) { const x = Math.round(37 + Math.cos(a / 12 * 6.283 + r) * r), y = Math.round(60 + Math.sin(a / 12 * 6.283 + r) * r * 0.8); const t = tget(M, x, y); if (!SOLID.has(t) && t !== T.TENT && !M.refSpots.some(s => Math.abs(s[0] - x) + Math.abs(s[1] - y) < 2) && !M.objs.some(o => o.x === x && o.y === y)) M.refSpots.push([x, y]); } }
  const spots = M.refSpots; let i = 0;
  for (const s of G.ref.survivors.slice(-18)) { const sp = spots[i++ % spots.length]; obj(M, { id: 'ref_' + s.id, kind: 'npc', look: s.look, x: sp[0], y: sp[1], name: s.name, talk: 'refugiado_' + s.id, refugee: true, wander: true }); }
}
function openDoor(silent) {
  const m = MAPS.leito; tset(m, 58, 34, T.RUINF); tset(m, 58, 35, T.RUINF); if (m.cv) { redrawTile(m, 58, 34); redrawTile(m, 58, 35); }
  const d = m.objs.find(o => o.id === 'comporta'); if (d) d.gone = true;
  if (!silent) { cam.shake = 0.25; SFX.boom(); toast('A comporta se abre.', 'region'); }
}

// ================= JOGADOR =================
function newPlayer() {
  return { x: 0, y: 0, r: 5, dir: 0, frame: 0, walk: 0, hp: stat('maxhp'), st: stat('st'), atkCd: 0, atkT: 0, rollT: 0, rollCd: 0, rdx: 0, rdy: 0, blockT: -1, inv: 0, hurt: 0, cast: null, shield: null, scarredRest: false, hidden: false, aimx: 0, aimy: 1, techCd: [0, 0, 0], ecoGlow: 0 };
}
function aimDir() {
  if (mouse.active && mouse.idle < 3) { const dx = mouse.x + cam.x - P.x, dy = mouse.y + cam.y - P.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }
  let best = null, bd = 110; for (const e of ENTS) { if (e.dead || e.sleep) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd && los(P.x, P.y, e.x, e.y)) { bd = d; best = e; } }
  if (best) return [(best.x - P.x) / (bd || 1), (best.y - P.y) / (bd || 1)];
  return [P.aimx, P.aimy];
}
function updatePlayer(dt) {
  P.inv = Math.max(0, P.inv - dt); P.hurt = Math.max(0, P.hurt - dt); P.atkCd -= dt; P.atkT -= dt; P.rollCd -= dt; P.ecoGlow = Math.max(0, P.ecoGlow - dt);
  for (let i = 0; i < 3; i++) P.techCd[i] -= dt;
  if (P.shield) { P.shield.t -= dt; if (P.shield.t <= 0 || P.shield.hp <= 0) P.shield = null; }
  let mx = 0, my = 0;
  if (held('a', 'arrowleft')) mx -= 1; if (held('d', 'arrowright')) mx += 1; if (held('w', 'arrowup')) my -= 1; if (held('s', 'arrowdown')) my += 1;
  mx += pad.ax + touch.mx; my += pad.ay + touch.my;
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  const blocking = held('k') || mouse.r || pad.b[4] || pad.b[6] || touch.btn.block;
  if (blocking && P.blockT < 0) P.blockT = 0; else if (!blocking) P.blockT = -1; else P.blockT += dt;
  if (P.st <= 0) P.tired = true; else if (P.tired && P.st > stat('st') * 0.25) P.tired = false;
  const running = (held('shift') || pad.b[10] || touch.run || touch.edge) && !P.tired && ml > 0.1 && !blocking;
  // rolamento
  if (P.rollT > 0) {
    P.rollT -= dt; moveEnt(P, P.rdx * COMBAT.rollSpeed * dt, P.rdy * COMBAT.rollSpeed * dt);
  } else if (P.cast) {
    P.cast.t -= dt; if (P.cast.t <= 0) { fireTech(P.cast.slot); P.cast = null; }
  } else {
    if (act('roll') && P.rollCd <= 0) {
      const cost = COMBAT.rollCost * (memLost('rolar') ? 1.6 : 1) * (1 - skillLv('esquiva') * 0.12);
      if (P.st >= cost * 0.5) {
        P.st -= cost; P.rollT = COMBAT.rollTime; P.rollCd = COMBAT.rollCd; P.inv = Math.max(P.inv, COMBAT.rollTime * (0.75 + skillLv('esquiva') * 0.08));
        let rx = mx, ry = my; if (ml < 0.1) { rx = P.aimx; ry = P.aimy; } const rl = Math.hypot(rx, ry) || 1; P.rdx = rx / rl; P.rdy = ry / rl; SFX.roll();
        // perícia de esquiva cresce quando rola perto de um ataque
        if (ENTS.some(e => e.state === 'wind' && Math.hypot(e.x - P.x, e.y - P.y) < 50)) G.skills.esquiva += 1.5; else G.skills.esquiva += 0.2;
      }
    }
    let spd = stat('spd') * (running ? 1.55 : 1) * (blocking ? 0.45 : 1) * (tileAtPx(P.x, P.y) === T.SALT ? 0.92 : 1);
    if (ml > 0.1) { moveEnt(P, mx * spd * dt, my * spd * dt); P.walk += dt * (running ? 12 : 8); P.aimx = mx / Math.max(ml, 0.01); P.aimy = my / Math.max(ml, 0.01); if (Math.abs(mx) > Math.abs(my)) P.dir = mx < 0 ? 2 : 3; else P.dir = my < 0 ? 1 : 0; } else P.walk = 0;
    if (running) P.st -= (UI.touchOn ? 14 : 22) * dt; else P.st = Math.min(stat('st'), P.st + (blocking ? 8 : 20) * dt);
    if (act('attack') && P.atkCd <= 0) meleeAttack();
    for (let i = 0; i < 3; i++) if (act('t' + (i + 1))) startTech(i);
  }
  P.frame = P.walk > 0 ? (Math.floor(P.walk) % 4) : 0;
  P.hidden = tileAtPx(P.x, P.y) === T.GRASS && !running;
  if (act('heal')) useBandage();
  if (act('oil')) useOil(true);
  // mapa explorado
  const tx = Math.floor(P.x / 16), ty = Math.floor(P.y / 16), rr = M.dark ? 4 : 7;
  for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) { const x = tx + i, y = ty + j; if (x >= 0 && y >= 0 && x < M.w && y < M.h && i * i + j * j <= rr * rr) M.seen[y * M.w + x] = 1; }
  // lanterna no Leito
  if (M.dark) { G.lamp -= dt * 0.55; if (G.lamp <= 0) { G.lamp = 0; if (G.inv.oleo > 0) useOil(false); } }
}
function useBandage() {
  if (G.inv.atadura <= 0) { toast('Sem ataduras.', 'bad'); return; }
  if (P.hp >= stat('maxhp')) { toast('Você não está ferido.'); return; }
  G.inv.atadura--; const h = 4 + (G.origin === 'novica' ? 2 : 0); P.hp = Math.min(stat('maxhp'), P.hp + h); float(P.x, P.y - 12, '+' + h, '#9fe0a0'); SFX.pick();
}
function useOil(manual) {
  if (G.inv.oleo <= 0) { if (manual) toast('Sem óleo de lanterna.', 'bad'); return; }
  if (manual && G.lamp > 70) { toast('A lanterna ainda está cheia.'); return; }
  G.inv.oleo--; G.lamp = 100; toast('Você enche a lanterna.');
}
function meleeAttack() {
  P.atkCd = COMBAT.meleeCd; P.atkT = 0.15; SFX.swing();
  const [ax, ay] = aimDir(); P.aimx = ax; P.aimy = ay; if (Math.abs(ax) > Math.abs(ay)) P.dir = ax < 0 ? 2 : 3; else P.dir = ay < 0 ? 1 : 0;
  FX.push({ type: 'slash', x: P.x + ax * 10, y: P.y + ay * 10, a: Math.atan2(ay, ax), t: 0.15, max: 0.15 });
  let hit = false;
  for (const e of ENTS) {
    if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > COMBAT.meleeRange + e.r) continue; const ang = Math.acos(Math.max(-1, Math.min(1, (dx * ax + dy * ay) / (d || 1))));
    if (ang > COMBAT.meleeArc && d > e.r + 4) continue;
    damageEnemy(e, stat('dmg'), 'golpe', ax * 90, ay * 90); hit = true;
  }
  if (hit) { G.skills.luta += 1; }
}
function startTech(i) {
  const t = G.techs[i]; if (!t) { if (!G.flags.eco_desperto) toast('Você ainda não sabe usar o Eco.'); else toast('Nenhuma técnica nesse espaço. Forje uma numa fogueira.'); return; }
  if (P.techCd[i] > 0) return;
  const ch = 0.08 + t.carga * 0.1; P.cast = { slot: i, t: ch, max: ch }; P.ecoGlow = ch + 0.3; SFX.charge();
}
function techLimit(t) { return G.attrs.eco + t.custo + t.carga + 2 + skillLv('eco') + Math.round((t.ver - 0.1) * 10) * 0.5; }
function techDemand(t) { return (t.alc + t.forca) * 1.3; }
function techMare(t) { return 0.06 + t.custo * 0.05; }
function techFail(t) { return Math.max(0, Math.min(0.9, (techDemand(t) - techLimit(t)) * 0.18)); }
function fireTech(i) {
  const t = G.techs[i]; if (!t) return;
  P.techCd[i] = 0.5 + (t.form === 'escudo' ? 2.5 : t.form === 'espinhos' ? 1.2 : 0.2);
  G.stats.casts++; G.skills.eco += 1;
  addMare(techMare(t), t.name);
  if (Math.random() < techFail(t)) { // falhou
    P.hp -= 2; P.hurt = 0.3; float(P.x, P.y - 14, 'falhou!', '#ff8a7a'); addMare(0.4); SFX.hurt(); cam.shake = 0.12; toast(`${t.name} saiu do controle e machucou você.`, 'bad'); if (P.hp <= 0) playerDie(); return;
  }
  const vm = 1 + (t.ver - 0.1) * 0.6; const [ax, ay] = aimDir(); SFX.eco(); P.ecoGlow = 0.5;
  if (t.form === 'agulha') {
    PROJ.push({ x: P.x + ax * 8, y: P.y + ay * 8, vx: ax * 200, vy: ay * 200, life: 0.25 + t.alc * 0.12, dmg: (1.5 + t.forca * 1.4) * vm, src: 'agulha', friendly: true, r: 3, pierce: t.forca >= 5 ? 2 : 0 });
  } else if (t.form === 'escudo') {
    P.shield = { hp: (2 + t.forca * 2) * vm, t: 1.6 + t.alc * 0.6, max: 1.6 + t.alc * 0.6 };
    for (const e of ENTS) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < 30 && !e.dead) { knock(e, (e.x - P.x) / d * 140, (e.y - P.y) / d * 140); if (e.def.boss) bossAdapt('escudo', 1); } }
  } else if (t.form === 'espinhos') {
    const rad = 16 + t.alc * 7; FX.push({ type: 'ring', x: P.x, y: P.y, r: rad, t: 0.35, max: 0.35 });
    for (const e of ENTS) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < rad + e.r) damageEnemy(e, (1 + t.forca * 1.1) * vm, 'espinhos', (e.x - P.x) / (d || 1) * 150, (e.y - P.y) / (d || 1) * 150); }
  }
  t.uses++; if (t.uses % 5 === 0 && t.ver < 0.99) { t.ver = Math.round((t.ver + 0.1) * 10) / 10; toast(`${t.name} subiu para V${t.ver.toFixed(1)}`, 'good'); }
}
function addMare(v, src) {
  const before = G.mare; G.mare = Math.min(10, G.mare + v);
  for (const th of [3, 6, 9]) if (before < th && G.mare >= th) loseMemory(th);
  if (G.mare >= 10) { G.mare = 10; setTimeout(() => badEnding(), 600); }
}
const MY_MEMS = [
  { id: 'nome', t: 'O nome do seu primeiro aliado', fx: 'O nome do Ivo some das conversas.' },
  { id: 'luta', t: 'Parte do que você sabia sobre lutar', fx: 'Seus golpes perdem 1 de dano.' },
  { id: 'rosto', t: 'Como era o seu próprio rosto', fx: 'O retrato some da sua ficha.' },
  { id: 'rolar', t: 'O jeito certo de cair e rolar', fx: 'Rolar gasta mais fôlego.' },
  { id: 'mapa', t: 'Os caminhos que você já andou', fx: 'O mapa da Costa se apaga em parte.' },
  { id: 'promessa', t: 'A promessa que fez à Velha Odila', fx: 'Odila confia menos em você.' }
];
function loseMemory(th) {
  const pool = MY_MEMS.filter(m => !G.lostMem.includes(m.id)); if (!pool.length) return;
  const m = pool[Math.floor(Math.random() * pool.length)]; G.lostMem.push(m.id);
  if (m.id === 'mapa') { const c = MAPS.costa; for (let i = 0; i < c.seen.length; i++) if (Math.random() < 0.6) c.seen[i] = 0; }
  if (m.id === 'promessa') G.council.odila -= 1;
  UI.forget(m, th);
}

// ================= INIMIGOS =================
function spawnEnemies() {
  ENTS = [];
  for (const s of M.spawns) {
    if (s.night && !isNight()) continue;
    ENTS.push(makeEnemy(s.type, s.x * 16 + 8, s.y * 16 + 8));
  }
  if (G.flags.cacadores_noite && M.name === 'costa') { ENTS.push(makeEnemy('cacador', 40 * 16, 48 * 16)); ENTS.push(makeEnemy('cacador', 46 * 16, 66 * 16)); }
  if (M.boss && !G.bossDead) { const b = makeEnemy('guardian', M.boss.x * 16 + 8, M.boss.y * 16 + 8); b.sleep = true; ENTS.push(b); }
}
function makeEnemy(type, x, y) {
  const d = COMBAT.enemies[type];
  return { type, def: d, x, y, hx: x, hy: y, r: d.r, hp: d.hp, maxhp: d.hp, state: 'idle', t: Math.random() * 2, cd: 0, kx: 0, ky: 0, dir: 0, walk: 0, stun: 0, hitFlash: 0, wx: 0, wy: 0, alert: 0, hitThis: false };
}
function knock(e, kx, ky) { if (e.def.boss) { kx *= 0.15; ky *= 0.15; } e.kx = kx; e.ky = ky; }
function damageEnemy(e, dmg, src, kx, ky) {
  if (e.dead || e.sleep) return;
  if (e.def.boss) { dmg *= bossResist(src); bossAdapt(src, dmg); }
  dmg = Math.round(dmg * 10) / 10; e.hp -= dmg; e.hitFlash = 0.12; knock(e, kx, ky); e.alert = 3; if (e.state === 'idle' || e.state === 'wander') e.state = 'chase';
  float(e.x, e.y - 12, String(Math.max(1, Math.round(dmg))), src === 'golpe' ? '#fff' : PAL.eco); SFX.hit();
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; e.deadT = 0.6; G.stats.kills++; FX.push({ type: 'puff', x: e.x, y: e.y, t: 0.4, max: 0.4, c: e.type === 'drowned' ? PAL.eco : PAL.bone3 });
  if (e.type === 'cacador') { G.flags.matou_cacador = (G.flags.matou_cacador || 0) + 1; if (G.flags.matou_cacador === 3) addMark('Matou caçadores de Retornados'); }
  const drop = e.def.drop ? e.def.drop[Math.floor(Math.random() * e.def.drop.length)] : null;
  if (drop) M.objs.push({ id: 'drop' + Math.random(), kind: 'pickup', item: drop, x: e.x / 16 - 0.5, y: e.y / 16 - 0.5, drop: true, fx: e.x, fy: e.y });
  if (e.def.boss) bossDefeated(e);
}
function isNight() { const f = G.time / DAY; return f > 0.76 || f < 0.16; }
function sightRange(e) {
  let s = e.def.sight; if (P.hidden) s *= (G.origin === 'ladrao' ? 0.3 : 0.45); if (isNight() && !M.dark) s *= 0.8; if (storm.on && !M.dark) s *= 0.6;
  if (M.dark && G.lamp > 0) s *= 1.15; return s;
}
function updateEnemies(dt) {
  for (const e of ENTS) {
    if (e.dead) { e.deadT -= dt; continue; }
    e.hitFlash -= dt; e.cd -= dt; e.t -= dt;
    if (e.kx || e.ky) { moveEnt(e, e.kx * dt, e.ky * dt); e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt); if (Math.abs(e.kx) < 3) e.kx = 0; if (Math.abs(e.ky) < 3) e.ky = 0; }
    if (e.stun > 0) { e.stun -= dt; continue; }
    if (e.def.boss) { updateBoss(e, dt); continue; }
    const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy);
    const sees = d < sightRange(e) && los(e.x, e.y, P.x, P.y);
    if (sees) e.alert = 2.5; else e.alert -= dt;
    switch (e.state) {
      case 'idle': case 'wander':
        if (e.alert > 0) { e.state = 'chase'; if (e.type === 'cacador') float(e.x, e.y - 16, '!', '#ff8a7a'); break; }
        if (e.t <= 0) { e.t = 1.5 + Math.random() * 2; const a = Math.random() * 6.28; e.wx = Math.cos(a); e.wy = Math.sin(a); if (Math.hypot(e.x - e.hx, e.y - e.hy) > 60) { const h = Math.hypot(e.hx - e.x, e.hy - e.y); e.wx = (e.hx - e.x) / h; e.wy = (e.hy - e.y) / h; } e.state = Math.random() < 0.5 ? 'wander' : 'idle'; }
        if (e.state === 'wander') { const sp = e.def.spd * 0.4; moveEnt(e, e.wx * sp * dt, e.wy * sp * dt); e.walk += dt * 6; faceEnt(e, e.wx, e.wy); }
        break;
      case 'chase': {
        if (e.alert <= 0) { e.state = 'wander'; break; }
        if (Math.hypot(e.x - e.hx, e.y - e.hy) > 260) { e.alert = 0; e.state = 'wander'; break; }
        if (d < e.def.reach + 6 && e.cd <= 0) { e.state = 'wind'; e.t = e.def.wind; e.ax = dx / d; e.ay = dy / d; break; }
        const sp = e.def.spd * (e.type === 'crab' ? (0.7 + Math.sin(animT * 9 + e.hx) * 0.5) : 1);
        if (d > e.def.reach * 0.7) { moveEnt(e, dx / d * sp * dt, dy / d * sp * dt); e.walk += dt * 8; }
        faceEnt(e, dx, dy); break; }
      case 'wind': if (e.t <= 0) { e.state = 'lunge'; e.t = e.def.lungeT; e.hitThis = false; } break;
      case 'lunge':
        moveEnt(e, e.ax * e.def.lunge * dt, e.ay * e.def.lunge * dt);
        if (!e.hitThis && Math.hypot(P.x - e.x, P.y - e.y) < e.r + P.r + 6) { e.hitThis = true; hurtPlayer(e.def.dmg, e); }
        if (e.t <= 0) { e.state = 'recover'; e.t = 0.35; e.cd = e.def.cd; } break;
      case 'recover': if (e.t <= 0) e.state = 'chase'; break;
    }
  }
  ENTS = ENTS.filter(e => !e.dead || e.deadT > 0);
}
function faceEnt(e, dx, dy) { if (Math.abs(dx) > Math.abs(dy)) e.dir = dx < 0 ? 2 : 3; else e.dir = dy < 0 ? 1 : 0; }
function hurtPlayer(dmg, src) {
  if (P.inv > 0 || G.mode !== 'play') return;
  const sx = src ? src.x : P.x, sy = src ? src.y : P.y; const dx = P.x - sx, dy = P.y - sy, d = Math.hypot(dx, dy) || 1;
  if (P.blockT >= 0 && src) {
    const facing = (-dx / d) * P.aimx + (-dy / d) * P.aimy;
    if (facing > 0.2) {
      if (P.blockT < COMBAT.parryWindow && !src.def?.boss) { src.stun = 1.1; float(P.x, P.y - 14, 'aparou!', PAL.eco3); SFX.parry(); G.skills.luta += 2; P.inv = 0.2; return; }
      if (P.blockT < COMBAT.parryWindow && src.def?.boss) { src.stun = 0.4; float(P.x, P.y - 14, 'aparou!', PAL.eco3); SFX.parry(); P.inv = 0.2; return; }
      if (P.st > 0) { dmg *= COMBAT.blockMult; P.st -= COMBAT.blockCost; SFX.block(); }
    }
  }
  if (P.shield) { const a = Math.min(P.shield.hp, dmg); P.shield.hp -= a; dmg -= a; float(P.x, P.y - 14, 'escudo', PAL.eco); if (dmg <= 0.01) { P.inv = 0.25; return; } }
  dmg = Math.max(0.5, Math.round(dmg * 10) / 10);
  P.hp -= dmg; P.hurt = 0.3; P.inv = COMBAT.iframes; cam.shake = Math.max(cam.shake, dmg >= 3 ? 0.18 : 0); SFX.hurt();
  moveEnt(P, dx / d * 10, dy / d * 10); float(P.x, P.y - 14, '-' + dmg, '#ff8a7a');
  if (src && src.def && src.def.mare) addMare(src.def.mare);
  if (P.hp > 0 && P.hp < stat('maxhp') * 0.3 && !P.scarredRest && dmg >= 2) { const pool = SCARS.filter(s => !G.scars.includes(s.id)); if (pool.length) { const s = pool[Math.floor(Math.random() * pool.length)]; G.scars.push(s.id); P.scarredRest = true; toast(`Cicatriz: ${s.name}. ${s.fx}.`, 'bad'); P.hp = Math.min(P.hp, stat('maxhp')); } }
  if (P.hp <= 0) playerDie();
}

// ================= CHEFE ADAPTATIVO =================
const ADAPT_NAMES = { golpe: 'seu golpe', agulha: 'sua Agulha', espinhos: 'seus Espinhos', escudo: 'seu Escudo' };
function bossResist(src) { return G.learned.includes(src) ? (src === 'agulha' ? 0.2 : 0.45) : 1; }
function bossAdapt(src, amt) { G.adapt[src] = (G.adapt[src] || 0) + amt; }
function updateBoss(e, dt) {
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (e.sleep) { if (d < 110) { e.sleep = false; e.state = 'chase'; G.flags.boss_luta = true; UI.bossBar(true); toast('O Guardião da Comporta acorda.', 'region'); SFX.boom(); cam.shake = 0.25; closeArena(true); } return; }
  e.learnT = (e.learnT || 8) - dt;
  if (e.learnT <= 0 && G.learned.length < 2) {
    e.learnT = 7; const best = Object.keys(G.adapt).filter(k => !G.learned.includes(k)).sort((a, b) => G.adapt[b] - G.adapt[a])[0];
    if (best && G.adapt[best] >= 12) { G.learned.push(best); toast(`O Guardião aprendeu a se defender de ${ADAPT_NAMES[best]}.`, 'bad'); float(e.x, e.y - 30, 'aprendeu', PAL.eco); SFX.mark(); }
  }
  e.shell = G.learned.includes('agulha');
  if (e.hp < e.maxhp * 0.5 && !e.summoned) { e.summoned = true; for (let i = 0; i < 2; i++) ENTS.push(makeEnemy('drowned', e.x + (i ? 40 : -40), e.y + 20)); toast('Afogados respondem ao chamado do Guardião.'); }
  switch (e.state) {
    case 'chase': {
      faceEnt(e, dx, dy);
      if (G.learned.includes('golpe') && d < 32 && e.cd <= 0) { e.state = 'wind'; e.atk = 'spin'; e.t = 0.32; break; }
      if (G.learned.includes('espinhos') && d < 40) { moveEnt(e, -dx / d * e.def.spd * 1.6 * dt, -dy / d * e.def.spd * 1.6 * dt); }
      if (e.cd <= 0) {
        const r = Math.random();
        if (e.hp < e.maxhp * 0.35 && r < 0.35) { e.state = 'wind'; e.atk = 'wave'; e.t = 0.6; }
        else if (d < 46) { e.state = 'wind'; e.atk = 'slam'; e.t = e.def.wind; }
        else { e.state = 'wind'; e.atk = 'charge'; e.t = 0.55; e.ax = dx / d; e.ay = dy / d; }
        break;
      }
      if (d > 30) { moveEnt(e, dx / d * e.def.spd * dt, dy / d * e.def.spd * dt); e.walk += dt * 4; }
      break; }
    case 'wind': if (e.t <= 0) {
      if (e.atk === 'slam' || e.atk === 'spin') { const rad = e.atk === 'slam' ? 36 : 30; FX.push({ type: 'ring', x: e.x, y: e.y + 4, r: rad, t: 0.3, max: 0.3, c: '#ff8a7a' }); cam.shake = 0.2; SFX.boom(); if (d < rad + P.r) hurtPlayer(e.atk === 'slam' ? 4 : 3, e); e.state = 'recover'; e.t = 0.6; e.cd = e.atk === 'spin' ? 0.9 : 1.3; }
      else if (e.atk === 'charge') { e.state = 'lunge'; e.t = 0.55; e.hitThis = false; }
      else if (e.atk === 'wave') { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + animT; PROJ.push({ x: e.x, y: e.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 2, dmg: 2, src: 'onda', friendly: false, r: 3, mare: 0.15 }); } SFX.eco(); e.state = 'recover'; e.t = 0.8; e.cd = 1.6; }
    } break;
    case 'lunge': moveEnt(e, e.ax * e.def.lunge * dt, e.ay * e.def.lunge * dt); if (!e.hitThis && d < e.r + P.r + 6) { e.hitThis = true; hurtPlayer(4, e); } if (e.t <= 0) { e.state = 'recover'; e.t = 0.7; e.cd = e.def.cd; } break;
    case 'recover': if (e.t <= 0) e.state = 'chase'; break;
    default: e.state = 'chase';
  }
}
function closeArena(close) { const m = MAPS.leito; const v = close ? T.DOOR : T.RUINF; tset(m, 58, 34, v); tset(m, 58, 35, v); redrawTile(m, 58, 34); redrawTile(m, 58, 35); }
function bossDefeated(e) {
  G.bossDead = true; UI.bossBar(false); closeArena(false); addMark('Derrotou o Guardião da Comporta'); cam.shake = 0.35; SFX.boom();
  const f = M.objs.find(o => o.id === 'mem_fundo'); if (f) f.hidden = false;
  toast('O Guardião desaba. Algo brilha onde ele dormia.', 'region'); diary('Derrotei o Guardião. Há uma memória no fundo da sala da comporta.', true);
}

// ================= PROJÉTEIS / EFEITOS =================
function updateProj(dt) {
  for (const p of PROJ) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (solidPx(p.x, p.y) && tileAtPx(p.x, p.y) !== T.WATER) { p.life = 0; FX.push({ type: 'spark', x: p.x, y: p.y, t: 0.15, max: 0.15 }); continue; }
    if (p.friendly) {
      for (const e of ENTS) { if (e.dead || e.sleep || (p.hitList && p.hitList.includes(e))) continue; if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
        if (e.def.boss && e.shell) { const fx = (P.x - e.x), fy = (P.y - e.y); if (fx * p.vx + fy * p.vy < 0) { float(e.x, e.y - 20, 'bloqueou', PAL.eco); bossAdapt('agulha', 1); p.life = 0; SFX.block(); break; } }
        damageEnemy(e, p.dmg, p.src, p.vx * 0.4, p.vy * 0.4); (p.hitList = p.hitList || []).push(e); if (!p.pierce--) { p.life = 0; break; } } }
    } else if (Math.hypot(P.x - p.x, P.y - p.y) < P.r + p.r) { hurtPlayer(p.dmg, { x: p.x - p.vx, y: p.y - p.vy }); if (p.mare) addMare(p.mare); p.life = 0; }
  }
  PROJ = PROJ.filter(p => p.life > 0);
  for (const f of FX) f.t -= dt; FX = FX.filter(f => f.t > 0);
  for (const f of FLOATS) { f.t -= dt; f.y -= 18 * dt; } FLOATS = FLOATS.filter(f => f.t > 0);
}
function float(x, y, s, c) { FLOATS.push({ x, y, s, c, t: 0.8 }); }
function toast(s, kind) { UI.toast(s, kind); }

// ================= INTERAÇÃO =================
function nearestInteract() {
  let best = null, bd = 24;
  for (const o of M.objs) {
    if (o.gone || o.hidden) continue; if (!o.talk && o.kind !== 'pickup' && o.kind !== 'fire') continue;
    const ox = (o.fx ?? o.x * 16 + 8), oy = (o.fy ?? o.y * 16 + 8); const d = Math.hypot(ox - P.x, oy - P.y);
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}
function interactLabel(o) {
  if (o.kind === 'pickup') return 'Pegar ' + ITEM_NAMES[o.item];
  if (o.kind === 'fire') return 'Fogueira: descansar e forjar';
  if (o.kind === 'npc') return 'Falar com ' + (o.id === 'ivo' ? councilName('ivo') : o.name);
  if (o.kind === 'corpse') return 'Examinar o corpo';
  if (o.kind === 'rope') return o.id === 'corda' ? 'Descer a corda' : 'Subir a corda';
  if (o.kind === 'pillar') return 'Tocar o pilar';
  if (o.kind === 'mural') return 'Ler o mural';
  if (o.kind === 'door') return 'Examinar a comporta';
  if (o.kind === 'cage') return 'Examinar a jaula';
  return 'Examinar';
}
const ITEM_NAMES = { sucata: 'sucata', mant: 'mantimento', oleo: 'óleo de lanterna', atadura: 'atadura', memoria: 'fragmento de memória', reliquia: 'relíquia' };
function doInteract(o) {
  if (o.kind === 'pickup') return pickup(o);
  if (o.kind === 'fire') return UI.campfire(o);
  STORY.talk(o);
}
function pickup(o) {
  o.gone = true; if (!o.drop) G.taken[o.id] = true; SFX.pick();
  if (o.item === 'memoria' || o.item === 'reliquia') return STORY.memory(o);
  G.inv[o.item] = (G.inv[o.item] || 0) + 1; float(P.x, P.y - 14, '+1 ' + ITEM_NAMES[o.item], '#e8dcb8');
}

// ================= TEMPO / CLIMA =================
function updateWorld(dt) {
  if (!M.dark) { G.time += dt; if (G.time >= DAY) { G.time -= DAY; advanceDay(); } }
  if (M.name === 'costa') {
    storm.next -= dt;
    if (!storm.on && storm.next <= 0) { storm.on = true; storm.t = 35; toast('Uma tempestade de sal se levanta. Ninguém enxerga longe.', 'region'); AUDIO.storm(true); }
    if (storm.on) { storm.t -= dt; if (storm.t <= 0) { storm.on = false; storm.next = 150 + Math.random() * 120; AUDIO.storm(false); } }
  } else if (storm.on) { storm.on = false; AUDIO.storm(false); }
  // refugiados andando
  for (const o of M.objs) if (o.wander) { o.wt = (o.wt || 0) - dt; if (o.wt <= 0) { o.wt = 2 + Math.random() * 3; o.ox = (Math.random() - 0.5) * 0.6; o.oy = (Math.random() - 0.5) * 0.6; } }
  STORY.tick(dt);
}

// ================= DESENHO =================
// Versões clareadas/escurecidas dos sprites, feitas uma vez só (ctx.filter é caro no celular)
const TINT = new Map();
function tinted(img, mode) {
  let m = TINT.get(img); if (!m) { m = {}; TINT.set(img, m); }
  if (m[mode]) return m[mode];
  const c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  const k = mode === 'b3' ? 3 : mode === 'b22' ? 2.2 : 0.6;
  for (let i = 0; i < p.length; i += 4) { p[i] = Math.min(255, p[i] * k); p[i + 1] = Math.min(255, p[i + 1] * k); p[i + 2] = Math.min(255, p[i + 2] * k); }
  g.putImageData(d, 0, 0); m[mode] = c; return c;
}
// Buracos de luz com degradê pré-desenhado, por raio
const HOLES = new Map();
function holeImg(r) {
  r = Math.max(4, Math.round(r / 2) * 2); let c = HOLES.get(r); if (c) return c;
  c = mk(r * 2, r * 2); const g = c.getContext('2d'); const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); HOLES.set(r, c); return c;
}
let VIGN = null;
function vignette() {
  if (VIGN && VIGN.width === VW && VIGN.height === VH) return VIGN;
  VIGN = mk(VW, VH); const g = VIGN.getContext('2d'); const gr = g.createRadialGradient(VW / 2, VH / 2, 60, VW / 2, VH / 2, 240);
  gr.addColorStop(0, 'rgba(220,216,204,0)'); gr.addColorStop(1, 'rgba(220,216,204,1)'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH); return VIGN;
}
function drawSprite(img, x, y, flash) {
  ctx.drawImage(img, Math.round(x), Math.round(y));
  if (flash) { const a = ctx.globalAlpha; ctx.globalAlpha = 0.6; ctx.drawImage(tinted(img, 'b3'), Math.round(x), Math.round(y)); ctx.globalAlpha = a; }
}
function render() {
  // câmera
  // câmera presa ao pixel do personagem: mundo e personagem andam juntos, sem tremer
  cam.x = Math.round(P.x) - (VW >> 1); cam.y = Math.round(P.y) - (VH >> 1);
  cam.x = Math.max(0, Math.min(M.w * 16 - VW, cam.x)); cam.y = Math.max(0, Math.min(M.h * 16 - VH, cam.y));
  let sx = 0, sy = 0; if (cam.shake > 0.05) { const m = Math.min(3, 8 * cam.shake); sx = Math.round((Math.random() - 0.5) * m); sy = Math.round((Math.random() - 0.5) * m); }
  const cx = cam.x + sx, cy = cam.y + sy;
  ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, VW, VH);
  ctx.drawImage(M.cv, cx, cy, VW, VH, 0, 0, VW, VH);
  ctx.save(); ctx.translate(-cx, -cy);
  // lista de desenho ordenada por y
  const list = [];
  for (const o of M.objs) {
    if (o.gone || o.hidden) continue; const ox = o.fx !== undefined ? o.fx - 8 : o.x * 16, oy = o.fy !== undefined ? o.fy - 8 : o.y * 16;
    if (ox < cx - 40 || ox > cx + VW + 40 || oy < cy - 40 || oy > cy + VH + 40) continue;
    list.push({ y: oy + 14, f: () => drawObj(o, ox, oy) });
  }
  for (const e of ENTS) list.push({ y: e.y, f: () => drawEnemy(e) });
  list.push({ y: P.y, f: drawPlayer }); escortDraw(list);
  list.sort((a, b) => a.y - b.y); for (const l of list) l.f();
  // projéteis e efeitos
  for (const p of PROJ) { ctx.fillStyle = p.friendly ? PAL.eco : '#7fe7ef'; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 4, 3); ctx.fillStyle = PAL.eco3; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); }
  for (const f of FX) drawFx(f);
  ctx.font = '8px monospace'; ctx.textAlign = 'center';
  for (const f of FLOATS) { ctx.globalAlpha = Math.min(1, f.t * 2); ctx.fillStyle = '#000'; ctx.fillText(f.s, Math.round(f.x) + 1, Math.round(f.y) + 1); ctx.fillStyle = f.c; ctx.fillText(f.s, Math.round(f.x), Math.round(f.y)); }
  ctx.globalAlpha = 1; ctx.restore();
  drawLight(cx, cy);
  if (storm.on && !M.dark) drawStorm();
  drawCompass(cx, cy);
  if (P.hurt > 0) { ctx.fillStyle = `rgba(143,42,42,${P.hurt})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.mare >= 6) { ctx.fillStyle = `rgba(95,246,255,${(G.mare - 5) * 0.012 * (1 + Math.sin(animT * 2))})`; ctx.fillRect(0, 0, VW, VH); }
}
function drawObj(o, x, y) {
  const bob = Math.round(Math.sin(animT * 3 + x) * 1.5);
  switch (o.kind) {
    case 'pickup': ctx.drawImage(SPR['item_' + o.item], x, y + bob); if (o.item === 'memoria' || o.item === 'reliquia') { ctx.globalAlpha = 0.3 + Math.sin(animT * 4) * 0.2; ctx.fillStyle = PAL.eco; ctx.fillRect(x + 5, y + 4 + bob, 6, 8); ctx.globalAlpha = 1; } break;
    case 'fire': ctx.drawImage(SPR.fire[Math.floor(animT * 8) % 3], x, y); break;
    case 'npc': {
      if (o.ghost) { ctx.globalAlpha = 0.55 + Math.sin(animT * 5) * 0.15; }
      let ox = 0, oy = 0; if (o.wander) { o.px = (o.px || 0) + (o.ox || 0); o.py = (o.py || 0) + (o.oy || 0); o.px = Math.max(-14, Math.min(14, o.px)); o.py = Math.max(-10, Math.min(10, o.py)); ox = o.px; oy = o.py; }
      const fr = o.wander && (o.ox || o.oy) ? Math.floor(animT * 6) % 4 : 0; const d = Math.hypot(P.x - x - 8, P.y - y - 8) < 40 ? faceTo(x + 8, y + 8) : 0;
      if (o.hurt && !G.flags.dov_salvo) { ctx.save(); ctx.translate(x + 8, y + 12); ctx.rotate(-1.4); ctx.drawImage(SPR[o.look][0][0], -8, -8); ctx.restore(); }
      else ctx.drawImage(SPR[o.look][d][fr], Math.round(x + ox), Math.round(y + oy - 2));
      ctx.globalAlpha = 1;
      if (o.inCage && !G.flags.lio_livre) ctx.drawImage(SPR.cage, x, y - 2);
      if (STORY.hasNews(o)) { ctx.fillStyle = PAL.gold; ctx.fillRect(x + 7, y - 7 + bob, 2, 4); ctx.fillRect(x + 7, y - 2 + bob, 2, 1); }
      break; }
    case 'corpse': ctx.drawImage(SPR.corpse, x, y); break;
    case 'cage': if (o.broken) { ctx.globalAlpha = 0.6; ctx.drawImage(SPR.cage, x, y + 4, 16, 10); ctx.globalAlpha = 1; } break;
    case 'pillar': ctx.drawImage(STORY.pillarLit(o) ? SPR.pillarLit : SPR.pillar, x, y - 16); break;
    case 'mural': ctx.drawImage(SPR.mural, x - 8, y - 4); break;
  }
}
function faceTo(x, y) { const dx = P.x - x, dy = P.y - y; if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 2 : 3; return dy < 0 ? 1 : 0; }
function drawPlayer() {
  if (P.inv > 0 && P.rollT <= 0 && Math.floor(animT * 20) % 2) return;
  const spr = SPR[G.look][P.dir][P.frame];
  if (P.rollT > 0) { ctx.save(); ctx.translate(Math.round(P.x), Math.round(P.y - 4)); ctx.rotate((1 - P.rollT / COMBAT.rollTime) * 6.28 * (P.rdx < 0 ? -1 : 1)); ctx.drawImage(spr, -8, -8); ctx.restore(); }
  else ctx.drawImage(spr, Math.round(P.x - 8), Math.round(P.y - 12));
  if (P.hidden) { ctx.fillStyle = 'rgba(95,88,50,.55)'; ctx.fillRect(Math.round(P.x - 8), Math.round(P.y - 2), 16, 6); }
  if (P.blockT >= 0) { ctx.strokeStyle = P.blockT < COMBAT.parryWindow ? PAL.eco3 : PAL.bone; ctx.lineWidth = 1; ctx.beginPath(); const a = Math.atan2(P.aimy, P.aimx); ctx.arc(P.x, P.y - 4, 11, a - 0.8, a + 0.8); ctx.stroke(); }
  if (P.cast) { const k = 1 - P.cast.t / P.cast.max; ctx.strokeStyle = PAL.eco; ctx.beginPath(); ctx.arc(P.x, P.y - 4, 4 + k * 8, 0, 6.28 * k); ctx.stroke(); }
  if (P.shield) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(animT * 10); ctx.fillStyle = PAL.eco; ctx.beginPath(); ctx.arc(P.x, P.y - 4, 13, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = PAL.eco3; ctx.beginPath(); ctx.arc(P.x, P.y - 4, 13, 0, 6.28); ctx.stroke(); }
  if (G.mare >= 3) { ctx.fillStyle = PAL.eco; ctx.globalAlpha = 0.4 + Math.sin(animT * 3) * 0.3; ctx.fillRect(Math.round(P.x) + 1, Math.round(P.y) - 7, 1, 1); ctx.globalAlpha = 1; }
}
function drawEnemy(e) {
  const fr = Math.floor(e.walk) % 4; let img;
  if (e.def.boss) img = (e.shell ? SPR.guardianShell : SPR.guardian)[Math.floor(animT * 2) % 2];
  else if (e.type === 'cacador') img = SPR.cacador[e.dir][fr];
  else img = SPR[e.def.sprite][Math.floor(animT * 5 + e.hx) % 2];
  const w = img.width, h = img.height;
  if (e.dead) ctx.globalAlpha = Math.max(0, e.deadT / 0.6);
  let im = img;
  if (e.state === 'wind' && Math.floor(animT * 16) % 2) { ctx.globalAlpha = 0.9; im = tinted(img, 'b22'); }
  if (e.sleep) im = tinted(img, 'd6');
  ctx.drawImage(im, Math.round(e.x - w / 2), Math.round(e.y - h + (e.def.boss ? 6 : 4)));
  if (e.hitFlash > 0) { ctx.globalAlpha = 0.7; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(e.x - 3), Math.round(e.y - h / 2 - 2), 6, 6); }
  ctx.globalAlpha = 1;
  if (e.state === 'wind' && e.def.boss) { ctx.strokeStyle = 'rgba(255,138,122,.8)'; ctx.beginPath(); ctx.arc(e.x, e.y + 4, e.atk === 'slam' ? 36 : e.atk === 'spin' ? 30 : 14, 0, 6.28); ctx.stroke(); if (e.atk === 'charge') { ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.ax * 80, e.y + e.ay * 80); ctx.stroke(); } }
  if (!e.def.boss && !e.dead && e.hp < e.maxhp) { ctx.fillStyle = '#000'; ctx.fillRect(Math.round(e.x - 6), Math.round(e.y - h + 2), 12, 2); ctx.fillStyle = PAL.red; ctx.fillRect(Math.round(e.x - 6), Math.round(e.y - h + 2), Math.max(0, 12 * e.hp / e.maxhp), 2); }
  if (e.stun > 0) { ctx.fillStyle = PAL.gold; ctx.fillRect(Math.round(e.x - 4 + Math.sin(animT * 12) * 4), Math.round(e.y - h), 2, 2); }
}
function drawFx(f) {
  const k = 1 - f.t / f.max;
  if (f.type === 'slash') { ctx.strokeStyle = `rgba(244,241,232,${1 - k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x - Math.cos(f.a) * 10, f.y - Math.sin(f.a) * 10, 14, f.a - 1 + k * 0.6, f.a + 1 + k * 0.6); ctx.stroke(); ctx.lineWidth = 1; }
  else if (f.type === 'ring') { ctx.strokeStyle = f.c || PAL.eco; ctx.globalAlpha = 1 - k; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + k * 0.6), 0, 6.28); ctx.stroke(); if (!f.c) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ctx.fillStyle = PAL.eco3; ctx.fillRect(f.x + Math.cos(a) * f.r * (0.4 + k * 0.6) - 1, f.y + Math.sin(a) * f.r * (0.4 + k * 0.6) - 1, 2, 2); } ctx.globalAlpha = 1; ctx.lineWidth = 1; }
  else if (f.type === 'puff') { ctx.fillStyle = f.c; ctx.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.fillRect(f.x + Math.cos(a) * k * 12, f.y - 4 + Math.sin(a) * k * 12, 2, 2); } ctx.globalAlpha = 1; }
  else if (f.type === 'spark') { ctx.fillStyle = PAL.eco3; ctx.fillRect(f.x - 1, f.y - 1, 3, 3); }
}
function drawLight(cx, cy) {
  let dark = 0;
  if (M.dark) dark = 0.94; else { const f = G.time / DAY; if (f > 0.7) dark = Math.min(0.62, (f - 0.7) * 6); else if (f < 0.2) dark = Math.max(0, 0.62 - f * 3.1); }
  if (dark <= 0.02) { if (!M.dark) { const f = G.time / DAY; if (f > 0.6 && f < 0.72) { ctx.fillStyle = `rgba(200,100,40,${(f - 0.6) * 0.8})`; ctx.fillRect(0, 0, VW, VH); } } return; }
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, VW, VH);
  lctx.fillStyle = M.dark ? `rgba(4,6,9,${dark})` : `rgba(8,12,28,${dark})`; lctx.fillRect(0, 0, VW, VH);
  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const sx = x - cx, sy = y - cy; if (sx + r < 0 || sy + r < 0 || sx - r > VW || sy - r > VH || a <= 0.01) return; const im = holeImg(r), h = im.width / 2; lctx.globalAlpha = a; lctx.drawImage(im, Math.round(sx - h), Math.round(sy - h)); };
  let pr = M.dark ? 26 + (G.lamp > 0 ? 58 + Math.sin(animT * 7) * 2 : 0) + G.mare * 2 : 70;
  if (P.ecoGlow > 0) pr += 40 * Math.min(1, P.ecoGlow * 2);
  hole(P.x, P.y - 4, pr, 1);
  for (const o of M.objs) { if (o.gone || o.hidden) continue; if (o.kind === 'fire') hole(o.x * 16 + 8, o.y * 16 + 8, 70 + Math.sin(animT * 9) * 3, 1); if (o.kind === 'pillar' && STORY.pillarLit(o)) hole(o.x * 16 + 8, o.y * 16, 50, 0.9); if ((o.item === 'memoria' || o.item === 'reliquia') && o.kind === 'pickup') hole(o.x * 16 + 8, o.y * 16 + 8, 22, 0.8); if (o.kind === 'mural') hole(o.x * 16 + 8, o.y * 16 + 4, 26, 0.6); }
  for (const p of PROJ) hole(p.x, p.y, 22, 0.9);
  for (const f of FX) if (f.type === 'ring' && !f.c) hole(f.x, f.y, f.r + 10, 0.8 * (f.t / f.max));
  for (const e of ENTS) if (e.type === 'drowned' && !e.dead) hole(e.x, e.y - 8, 7, 0.5); else if (e.def.boss && !e.dead) hole(e.x, e.y - 12, 24, 0.6);
  lctx.globalAlpha = 1;
  ctx.drawImage(light, 0, 0);
  if (M.dark) { // tom azulado
    ctx.fillStyle = 'rgba(30,80,90,.08)'; ctx.fillRect(0, 0, VW, VH);
  }
}
function drawStorm() {
  const k = Math.min(1, storm.t / 4, (35 - storm.t) / 4);
  ctx.fillStyle = `rgba(239,235,224,${0.28 * k})`; ctx.fillRect(0, 0, VW, VH);
  const NP = UI.touchOn ? 90 : 160; if (storm.parts.length < NP) for (let i = storm.parts.length; i < NP; i++) storm.parts.push({ x: Math.random() * VW, y: Math.random() * VH, s: 80 + Math.random() * 120 });
  ctx.fillStyle = `rgba(244,241,232,${0.8 * k})`;
  for (const p of storm.parts) { p.x += p.s / 60; p.y += p.s / 240; if (p.x > VW) { p.x = 0; p.y = Math.random() * VH; } if (p.y > VH) p.y = 0; ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 1); }
  // névoa nas bordas
  ctx.globalAlpha = 0.85 * k; ctx.drawImage(vignette(), 0, 0); ctx.globalAlpha = 1;
}

// ================= MORTE / FIM =================
function playerDie() {
  if (G.mode !== 'play') return; G.stats.deaths++; SFX.die();
  UI.death();
}
function reviveAtCamp() {
  const c = G.lastCamp || { map: 'costa', x: 37, y: 61 };
  G.inv.sucata = Math.floor(G.inv.sucata / 2); advanceDay(); G.time = DAY * 0.25;
  if (G.mapName !== c.map) loadMap(c.map, c.x, c.y); else { P.x = c.x * 16 + 8; P.y = c.y * 16 + 8; spawnEnemies(); }
  P.hp = Math.ceil(stat('maxhp') * 0.6); P.st = stat('st'); P.inv = 2; P.shield = null; P.cast = null; P.rollT = 0;
  if (G.bossDead === false && G.flags.boss_luta) { G.flags.boss_luta = false; UI.bossBar(false); closeArena(false); if (G.flags.comporta) openDoor(true); }
  G.mode = 'play'; addMare(1);
  toast('Retornados voltam. Mas sempre voltam com menos. (Maré Interior +1)', 'bad');
}
function badEnding() { if (G.mode === 'ending') return; UI.ending('mare'); }
function bossReset() { }

// ================= LAÇO PRINCIPAL =================
let last = performance.now();
function loop(now) {
  if (now < last) last = now - 16;
  if (now - last < 10) { requestAnimationFrame(loop); return; } // telas de 120 Hz ou mais: no máximo ~60-72 quadros; 90 Hz roda liso
  const dt = Math.min(0.05, (now - last) / 1000); last = now; animT += dt;
  pollPad(); mouse.idle = (mouse.idle || 0) + dt;
  if (G && M) {
    if (G.mode === 'play') {
      if (act('menu')) UI.openMenu();
      else if (act('esc')) UI.openMenu();
      else {
        updatePlayer(dt); updateEnemies(dt); updateProj(dt); updateWorld(dt); refUpdate(dt);
        const o = nearestInteract(); UI.prompt(o ? interactLabel(o) : '');
        if (o && act('use')) doInteract(o);
      }
      cam.shake = Math.max(0, cam.shake - dt * 1.6);
    } else UI.input();
    render(); UI.hud(dt);
  } else { titleRender(dt); if (padP(0) || padP(9)) { const b = document.getElementById('bNew'); if (b && document.getElementById('titleOv').style.display !== 'none') b.click(); } }
  clearPresses();
  requestAnimationFrame(loop);
}
