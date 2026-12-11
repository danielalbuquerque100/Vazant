// VAZANTE — mundo: Costa de Sal e Leito (camada 1)
'use strict';
function makeMap(name, w, h, base) {
  return { name, w, h, t: new Uint8Array(w * h).fill(base), seen: new Uint8Array(w * h), objs: [], spawns: [], dark: false, cv: null };
}
function tget(m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return T.ROCK; return m.t[y * m.w + x]; }
function tset(m, x, y, v) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; m.t[y * m.w + x] = v; }
function rect(m, x, y, w, h, v) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) tset(m, i, j, v); }
function frame(m, x, y, w, h, v) { for (let i = x; i < x + w; i++) { tset(m, i, y, v); tset(m, i, y + h - 1, v); } for (let j = y; j < y + h; j++) { tset(m, x, j, v); tset(m, x + w - 1, j, v); } }
function circ(m, cx, cy, r, v, only) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) { if (only === undefined || only.includes(tget(m, cx + i, cy + j))) tset(m, cx + i, cy + j, v); } }
function path(m, pts, wdt, v) {
  for (let k = 0; k < pts.length - 1; k++) {
    let [x0, y0] = pts[k]; const [x1, y1] = pts[k + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= n; s++) { const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n); for (let a = 0; a < wdt; a++) for (let b = 0; b < wdt; b++) { const cur = tget(m, x + a, y + b); if (!SOLID.has(cur) || cur === T.ROCK || cur === T.CORAL) tset(m, x + a, y + b, v); } }
  }
}
function boat(m, x, y, w, h) { rect(m, x, y, w, h, T.BOAT); }
function noise(x, y, s, sc) { // value noise suave
  const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  const sx = ax * ax * (3 - 2 * ax), sy = ay * ay * (3 - 2 * ay);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// objetos do mapa: {id, kind, x, y (tile), ...}
function obj(m, o) { m.objs.push(o); return o; }

function buildCosta() {
  const m = makeMap('costa', 128, 96, T.SAND);
  m.title = 'Costa de Sal';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const n = noise(x, y, 3, 9), n2 = noise(x, y, 7, 5), sal = noise(x, y, 11, 14);
    let v = T.SAND;
    if (sal > 0.62 && x > 62) v = T.SALT;
    if (x > 78 && y > 50 && y < 88 && sal > 0.45) v = T.SALT;
    if (n2 > 0.72 && v === T.SAND) v = T.GRASS;
    if (n > 0.8 && hash2(x, y, 5) < 0.55) v = T.ROCK;
    m.t[y * m.w + x] = v;
  }
  // bordas
  frame(m, 0, 0, m.w, m.h, T.ROCK); frame(m, 1, 1, m.w - 2, m.h - 2, T.ROCK);
  // o Leito a leste: penhasco e vazio
  for (let y = 0; y < m.h; y++) { const edge = 117 + Math.round(noise(0, y, 21, 6) * 3); for (let x = edge; x < m.w; x++) tset(m, x, y, x === edge ? T.CLIFF : T.VOID); }
  // dunas com mato alto a oeste (bom para se esconder)
  for (let y = 20; y < 70; y++) for (let x = 4; x < 28; x++) if (noise(x, y, 31, 4) > 0.5) tset(m, x, y, T.GRASS);
  // barcos encalhados espalhados (marcam o caminho para a torre)
  const boats = [[50, 70, 4, 2], [64, 66, 2, 5], [76, 58, 5, 2], [88, 48, 2, 4], [98, 44, 5, 2], [24, 34, 4, 2], [70, 84, 5, 2], [44, 24, 2, 4], [104, 70, 4, 2]];
  for (const b of boats) boat(m, ...b);

  // VALA (início)
  rect(m, 9, 74, 10, 8, T.GRAVE); for (let i = 0; i < 10; i++) tset(m, 9 + ((hash2(i, 1, 2) * 10) | 0), 74 + ((hash2(i, 2, 2) * 8) | 0), T.BONES);
  // REFÚGIO DO CASCO
  rect(m, 30, 54, 14, 12, T.SAND); boat(m, 30, 54, 6, 2); boat(m, 31, 63, 7, 2); boat(m, 42, 56, 2, 7);
  rect(m, 34, 57, 6, 5, T.PLANK); tset(m, 33, 59, T.TENT); tset(m, 40, 58, T.TENT);
  // VILA SECA
  rect(m, 54, 24, 16, 12, T.SAND); boat(m, 54, 24, 5, 2); boat(m, 62, 24, 6, 2); boat(m, 54, 33, 2, 3); boat(m, 66, 31, 4, 2);
  rect(m, 58, 28, 8, 4, T.PLANK); rect(m, 56, 36, 12, 1, T.PLANK);
  // píer antigo apontando para o nada
  rect(m, 61, 37, 2, 10, T.PLANK);
  // GUARNIÇÃO IMPERIAL
  rect(m, 26, 6, 18, 12, T.PATH); frame(m, 26, 6, 18, 12, T.WALL); tset(m, 34, 17, T.GATE); tset(m, 35, 17, T.GATE);
  rect(m, 28, 8, 4, 2, T.TENT); rect(m, 38, 8, 4, 2, T.TENT);
  // TORRE QUEBRADA (farol morto)
  circ(m, 108, 38, 4, T.SAND); circ(m, 108, 36, 2, T.TOWER); tset(m, 108, 38, T.PATH);
  // corda para o Leito
  for (let x = 110; x < 118; x++) { tset(m, x, 46, T.PATH); tset(m, x, 47, T.PATH); }
  tset(m, 117, 46, T.ROPE); tset(m, 117, 47, T.ROPE); const ed = 117 + Math.round(noise(0, 46, 21, 6) * 3); for (let x = 117; x < ed + 1; x++) { tset(m, x, 46, T.ROPE); tset(m, x, 47, T.ROPE); }
  // caminhos
  path(m, [[14, 72], [22, 66], [32, 60]], 2, T.PATH);
  path(m, [[40, 58], [50, 48], [58, 36]], 2, T.PATH);
  path(m, [[60, 26], [48, 20], [35, 18]], 2, T.PATH);
  path(m, [[66, 34], [80, 42], [96, 40], [106, 39]], 2, T.PATH);
  path(m, [[108, 40], [110, 46]], 2, T.PATH);
  path(m, [[44, 62], [60, 64], [80, 64], [92, 62]], 2, T.PATH);
  // limpar áreas importantes de pedras
  for (const [x, y, r] of [[14, 77, 6], [37, 59, 6], [61, 30, 7], [108, 40, 3], [92, 62, 3], [20, 40, 3], [84, 82, 3], [14, 18, 3]]) circ(m, x, y, r, T.SAND, [T.ROCK]);
  // esconderijo com memória nas dunas do norte, cercado de pedra
  frame(m, 11, 15, 7, 7, T.ROCK); tset(m, 14, 21, T.SAND); rect(m, 12, 16, 5, 5, T.GRASS);
  // naufrágio da menina
  boat(m, 18, 38, 5, 2); boat(m, 18, 42, 5, 2);

  m.start = { x: 13, y: 78 };
  // --- objetos ---
  obj(m, { id: 'reliquia1', kind: 'pickup', item: 'reliquia', x: 16, y: 76, flag: 'eco_desperto' });
  obj(m, { id: 'fogo_refugio', kind: 'fire', x: 37, y: 60, camp: 'Refúgio do Casco' });
  obj(m, { id: 'ivo', kind: 'npc', look: 'ivo', x: 35, y: 58, name: 'Ivo Sarrant', talk: 'ivo' });
  obj(m, { id: 'odila', kind: 'npc', look: 'odila', x: 39, y: 61, name: 'Velha Odila', talk: 'odila' });
  obj(m, { id: 'tome', kind: 'npc', look: 'pescador', x: 60, y: 29, name: 'Tomé', talk: 'tome' });
  obj(m, { id: 'sabre', kind: 'npc', look: 'contrab', x: 64, y: 30, name: 'Sabre', talk: 'sabre' });
  obj(m, { id: 'aldea1', kind: 'npc', look: 'aldeao', x: 57, y: 35, name: 'Aldeã', talk: 'aldea' });
  obj(m, { id: 'sargento', kind: 'npc', look: 'imperial', x: 34, y: 15, name: 'Sargento Vael', talk: 'sargento' });
  obj(m, { id: 'guarda1', kind: 'npc', look: 'imperial', x: 32, y: 18, name: 'Guarda', talk: 'guarda' });
  obj(m, { id: 'guarda2', kind: 'npc', look: 'imperial', x: 37, y: 18, name: 'Guarda', talk: 'guarda' });
  obj(m, { id: 'jaula', kind: 'cage', x: 40, y: 12 });
  obj(m, { id: 'lio', kind: 'npc', look: 'pescador', x: 40, y: 12, name: 'Lio', talk: 'lio', survivor: true, inCage: true });
  obj(m, { id: 'nina', kind: 'npc', look: 'menina', x: 20, y: 40, name: 'Nina', talk: 'nina', survivor: true });
  obj(m, { id: 'dov', kind: 'npc', look: 'contrab', x: 84, y: 82, name: 'Dov', talk: 'dov', survivor: true, hurt: true });
  obj(m, { id: 'vitima', kind: 'corpse', x: 92, y: 62, talk: 'vitima' });
  obj(m, { id: 'nadja', kind: 'npc', look: 'inquis', x: 74, y: 46, name: 'Irmã Nadja', talk: 'nadja' });
  obj(m, { id: 'caelis', kind: 'npc', look: 'caelis', x: 108, y: 40, name: 'Caelis Morr', talk: 'caelis', ghost: true, hidden: true });
  obj(m, { id: 'torre', kind: 'sign', x: 107, y: 40, talk: 'torre' });
  obj(m, { id: 'corda', kind: 'rope', x: 116, y: 46, talk: 'corda' });
  obj(m, { id: 'mem_dunas', kind: 'pickup', item: 'memoria', mem: 'dunas', x: 14, y: 18 });
  obj(m, { id: 'mem_pier', kind: 'pickup', item: 'memoria', mem: 'pier', x: 61, y: 46 });
  const loot = [[22, 70, 'sucata'], [48, 66, 'mant'], [70, 60, 'sucata'], [86, 44, 'mant'], [52, 14, 'sucata'], [96, 74, 'oleo'], [26, 46, 'atadura'], [74, 30, 'mant'], [102, 56, 'sucata'], [12, 56, 'sucata'], [90, 30, 'atadura'], [66, 88, 'sucata'], [100, 22, 'mant'], [80, 74, 'oleo']];
  loot.forEach((l, i) => obj(m, { id: 'loot_c' + i, kind: 'pickup', item: l[2], x: l[0], y: l[1] }));
  // inimigos
  m.spawns = [
    { type: 'cacador', x: 22, y: 72 }, { type: 'cacador', x: 26, y: 78 },
    { type: 'crab', x: 17, y: 44 }, { type: 'crab', x: 22, y: 45 }, { type: 'crab', x: 24, y: 40 },
    { type: 'cacador', x: 48, y: 46 }, { type: 'crab', x: 86, y: 60 }, { type: 'crab', x: 96, y: 64 }, { type: 'crab', x: 90, y: 70 },
    { type: 'cacador', x: 80, y: 40 }, { type: 'cacador', x: 98, y: 40 }, { type: 'crab', x: 80, y: 80 }, { type: 'crab', x: 88, y: 84 },
    { type: 'cacador', x: 70, y: 72 }, { type: 'crab', x: 104, y: 60 }, { type: 'cacador', x: 102, y: 32, night: true }, { type: 'cacador', x: 54, y: 52, night: true }
  ];
  return m;
}

function buildLeito() {
  const m = makeMap('leito', 76, 72, T.MUD); m.dark = true; m.title = 'O Leito — primeira camada';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const n = noise(x, y, 41, 5), w = noise(x, y, 43, 7);
    let v = T.MUD; if (n > 0.74) v = T.CORAL; if (w > 0.8 && x > 12) v = T.WATER;
    m.t[y * m.w + x] = v;
  }
  frame(m, 0, 0, m.w, m.h, T.CLIFF); frame(m, 1, 1, m.w - 2, m.h - 2, T.CORAL);
  // descida: acampamento na base da corda
  rect(m, 2, 32, 9, 9, T.MUD); rect(m, 2, 35, 2, 2, T.ROPE); tset(m, 1, 35, T.ROPE); tset(m, 1, 36, T.ROPE);
  // cidade afogada de Thal: quarteirões de ruína
  const blocks = [[16, 10, 10, 8], [30, 8, 12, 9], [46, 10, 9, 9], [16, 48, 11, 9], [32, 52, 10, 10], [46, 48, 9, 10], [14, 26, 8, 7]];
  for (const [x, y, w, h] of blocks) { rect(m, x, y, w, h, T.RUINF); frame(m, x, y, w, h, T.RUINW); tset(m, x + (w >> 1), y + h - 1, T.RUINF); tset(m, x + (w >> 1) + 1, y + h - 1, T.RUINF); tset(m, x + (w >> 1), y, T.RUINF); }
  // praça central com mural
  rect(m, 24, 24, 24, 20, T.RUINF); for (let i = 0; i < 6; i++) { tset(m, 24 + i * 4, 24, T.RUINW); tset(m, 24 + i * 4, 43, T.RUINW); }
  // caminho principal
  path(m, [[10, 36], [24, 34]], 2, T.RUINF); path(m, [[47, 34], [58, 34]], 2, T.RUINF);
  path(m, [[34, 24], [34, 17]], 2, T.RUINF); path(m, [[36, 43], [36, 52]], 2, T.RUINF); path(m, [[20, 33], [20, 18]], 2, T.RUINF); path(m, [[50, 43], [50, 48]], 2, T.RUINF); path(m, [[26, 44], [22, 48]], 2, T.RUINF);
  path(m, [[47, 30], [50, 19]], 2, T.RUINF);
  // comporta (porta) e arena do chefe
  rect(m, 58, 26, 15, 18, T.RUINF); frame(m, 58, 26, 15, 18, T.RUINW); for (let y = 27; y < 43; y++) tset(m, 73, y, T.RUINW);
  tset(m, 58, 34, T.DOOR); tset(m, 58, 35, T.DOOR);
  for (const [x, y] of [[62, 30], [69, 30], [62, 39], [69, 39]]) tset(m, x, y, T.RUINW);
  // limpar
  circ(m, 6, 36, 3, T.MUD, [T.CORAL, T.WATER]); circ(m, 36, 34, 6, T.RUINF, [T.CORAL, T.WATER, T.MUD]);
  m.start = { x: 4, y: 36 };
  obj(m, { id: 'corda_leito', kind: 'rope', x: 2, y: 35, talk: 'subir' });
  obj(m, { id: 'fogo_leito', kind: 'fire', x: 6, y: 38, camp: 'Acampamento da Corda' });
  obj(m, { id: 'mural', kind: 'mural', x: 34, y: 25, talk: 'mural' });
  obj(m, { id: 'pilar_concha', kind: 'pillar', glyph: 'concha', x: 21, y: 13, talk: 'pilar' });
  obj(m, { id: 'pilar_peixe', kind: 'pillar', glyph: 'peixe', x: 50, y: 13, talk: 'pilar' });
  obj(m, { id: 'pilar_olho', kind: 'pillar', glyph: 'olho', x: 37, y: 57, talk: 'pilar' });
  obj(m, { id: 'comporta', kind: 'door', x: 58, y: 34, talk: 'comporta' });
  obj(m, { id: 'mem_ruina', kind: 'pickup', item: 'memoria', mem: 'ruina', x: 18, y: 29 });
  obj(m, { id: 'mem_casa', kind: 'pickup', item: 'memoria', mem: 'casa', x: 50, y: 52 });
  obj(m, { id: 'mem_fundo', kind: 'pickup', item: 'memoria', mem: 'fundo', x: 68, y: 35, hidden: true });
  const loot = [[12, 20, 'oleo'], [30, 12, 'sucata'], [52, 22, 'mant'], [22, 52, 'oleo'], [44, 60, 'atadura'], [64, 60, 'sucata'], [12, 58, 'mant'], [40, 30, 'oleo'], [66, 14, 'atadura']];
  loot.forEach((l, i) => obj(m, { id: 'loot_l' + i, kind: 'pickup', item: l[2], x: l[0], y: l[1] }));
  m.spawns = [
    { type: 'drowned', x: 22, y: 30 }, { type: 'crawler', x: 30, y: 20 }, { type: 'drowned', x: 46, y: 26 }, { type: 'crawler', x: 26, y: 50 },
    { type: 'drowned', x: 40, y: 50 }, { type: 'crawler', x: 52, y: 54 }, { type: 'drowned', x: 52, y: 16 }, { type: 'crawler', x: 14, y: 46 },
    { type: 'drowned', x: 60, y: 14 }, { type: 'crawler', x: 64, y: 56 }
  ];
  m.boss = { type: 'guardian', x: 66, y: 34 };
  return m;
}

function prerender(m) {
  const c = mk(m.w * 16, m.h * 16), g = c.getContext('2d'); const tc = mk(16, 16), tg = tc.getContext('2d');
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    tg.clearRect(0, 0, 16, 16); drawTile(tg, m.t[y * m.w + x], x, y); g.drawImage(tc, x * 16, y * 16);
  }
  // sombra sob paredes sólidas
  g.fillStyle = 'rgba(0,0,0,.18)';
  for (let y = 0; y < m.h - 1; y++) for (let x = 0; x < m.w; x++) { const a = m.t[y * m.w + x], b = m.t[(y + 1) * m.w + x]; if (SOLID.has(a) && !SOLID.has(b) && a !== T.VOID) g.fillRect(x * 16, (y + 1) * 16, 16, 3); }
  m.cv = c;
}
function redrawTile(m, x, y) { const g = m.cv.getContext('2d'); const tc = mk(16, 16); drawTile(tc.getContext('2d'), tget(m, x, y), x, y); g.drawImage(tc, x * 16, y * 16); }
