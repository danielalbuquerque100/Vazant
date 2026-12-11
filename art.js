// VAZANTE — arte em pixel gerada por código (sem assets de terceiros)
'use strict';
const PAL = {
  void: '#07090d', ink: '#0e1116', night: '#141a24',
  bone: '#d8c8a0', bone2: '#c4b285', bone3: '#a8946a', bone4: '#8a7752',
  salt: '#efebe0', salt2: '#dcd8cc', salt3: '#c2bfb4',
  grass: '#9a8f5a', grass2: '#7d7444', grass3: '#5f5832',
  rock: '#6e6658', rock2: '#544d42', rock3: '#3b362e',
  wood: '#7a5636', wood2: '#5c3f27', wood3: '#3f2b1b',
  ruin: '#3f7f7a', ruin2: '#2a5552', ruin3: '#1b3836', ruin4: '#5d9e96',
  mud: '#2b2a2a', mud2: '#23211f', mud3: '#353231',
  water: '#1f4a5a', water2: '#2d6476',
  coral: '#b9a39a', coral2: '#8e7a72', coral3: '#5e4f49',
  eco: '#5ff6ff', eco2: '#2ec4d6', eco3: '#e8ffff',
  blood: '#8f2a2a', blood2: '#b8423a',
  rust: '#9a4e2a', iron: '#5a6068', iron2: '#3c4148',
  white: '#f4f1e8', gold: '#e0b24a', red: '#c8433a', imp: '#7a2e2e', imp2: '#4e1d1d',
  tent: '#8a7a62', tent2: '#6a5c48', cloth: '#6b6255'
};

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---------- TILES ----------
const T = { SAND: 0, SALT: 1, GRASS: 2, ROCK: 3, CLIFF: 4, BOAT: 5, PLANK: 6, RUINF: 7, RUINW: 8, WATER: 9, CORAL: 10, MUD: 11, BONES: 12, TENT: 13, ROPE: 14, PATH: 15, TOWER: 16, GRAVE: 17, VOID: 18, GATE: 19, WALL: 20, DOOR: 21, GLYPH: 22 };
const SOLID = new Set([T.ROCK, T.CLIFF, T.BOAT, T.RUINW, T.WATER, T.CORAL, T.TENT, T.TOWER, T.VOID, T.WALL, T.DOOR]);

function drawTile(g, id, tx, ty) {
  const R = (a, b, c) => hash2(tx * 16 + a, ty * 16 + b, c);
  const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 16, 16); };
  const speck = (cols, n, seed) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(R(i, 1, seed) * cols.length) | 0]; g.fillRect((R(i, 2, seed) * 16) | 0, (R(i, 3, seed) * 16) | 0, 1, 1); } };
  switch (id) {
    case T.SAND: case T.PATH: {
      fill(id === T.PATH ? PAL.bone2 : PAL.bone);
      speck(id === T.PATH ? [PAL.bone3, PAL.bone] : [PAL.bone2, PAL.bone3, PAL.salt2], 10, 1);
      if (R(0, 0, 9) < 0.25) { g.fillStyle = PAL.bone2; g.fillRect((R(1, 1, 9) * 10) | 0, (R(2, 2, 9) * 14) | 0, 5, 1); }
      break; }
    case T.SALT: {
      fill(PAL.salt); speck([PAL.salt2, PAL.salt3, PAL.white], 12, 2);
      g.fillStyle = PAL.salt2;
      if (R(0, 0, 3) < 0.5) { g.fillRect(0, (R(1, 0, 3) * 16) | 0, 16, 1); }
      if (R(0, 1, 3) < 0.5) { g.fillRect((R(2, 0, 3) * 16) | 0, 0, 1, 16); }
      break; }
    case T.GRASS: {
      fill(PAL.bone2);
      for (let i = 0; i < 14; i++) { const x = (R(i, 4, 4) * 15) | 0, y = 2 + ((R(i, 5, 4) * 12) | 0); g.fillStyle = i % 3 ? PAL.grass : PAL.grass2; g.fillRect(x, y, 1, 3); g.fillStyle = PAL.grass3; g.fillRect(x, y + 3, 1, 1); }
      break; }
    case T.ROCK: {
      fill(PAL.bone);
      g.fillStyle = PAL.rock3; g.fillRect(2, 4, 13, 11);
      g.fillStyle = PAL.rock2; g.fillRect(1, 3, 13, 10); g.fillRect(3, 1, 9, 3);
      g.fillStyle = PAL.rock; g.fillRect(3, 3, 8, 6); g.fillRect(5, 2, 5, 1);
      g.fillStyle = PAL.bone2; g.fillRect(4, 3, 3, 1);
      break; }
    case T.CLIFF: {
      fill(PAL.rock2); g.fillStyle = PAL.rock3; for (let y = 0; y < 16; y += 4) g.fillRect(0, y + ((R(0, y, 5) * 2) | 0), 16, 1);
      g.fillStyle = PAL.rock; g.fillRect(0, 0, 16, 2); speck([PAL.rock3, PAL.rock], 8, 6);
      break; }
    case T.VOID: {
      fill(PAL.void); if (R(0, 0, 7) < 0.08) { g.fillStyle = '#123'; g.fillRect((R(1, 1, 7) * 16) | 0, (R(2, 1, 7) * 16) | 0, 1, 1); }
      break; }
    case T.BOAT: {
      fill(PAL.wood2); g.fillStyle = PAL.wood; for (let y = 1; y < 16; y += 4) g.fillRect(0, y, 16, 2);
      g.fillStyle = PAL.wood3; g.fillRect(0, 0, 16, 1); g.fillRect((R(0, 0, 8) * 14) | 0, 3, 1, 1); g.fillRect((R(1, 0, 8) * 14) | 0, 11, 1, 1);
      if (R(2, 2, 8) < 0.2) { g.fillStyle = PAL.rust; g.fillRect(6, 6, 3, 2); }
      break; }
    case T.PLANK: {
      fill(PAL.wood); g.fillStyle = PAL.wood2; g.fillRect(0, 5, 16, 1); g.fillRect(0, 10, 16, 1); g.fillRect(0, 15, 16, 1);
      g.fillRect((R(0, 0, 10) * 15) | 0, 0, 1, 5); g.fillRect((R(1, 0, 10) * 15) | 0, 6, 1, 4); g.fillRect((R(2, 0, 10) * 15) | 0, 11, 1, 4);
      break; }
    case T.RUINF: {
      fill(PAL.ruin2); g.fillStyle = PAL.ruin3; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(8, 0, 1, 16); g.fillRect(0, 8, 16, 1);
      speck([PAL.ruin, PAL.ruin3], 6, 11);
      break; }
    case T.RUINW: {
      fill(PAL.ruin3); g.fillStyle = PAL.ruin; g.fillRect(0, 0, 16, 6); g.fillStyle = PAL.ruin4; g.fillRect(1, 1, 14, 1);
      g.fillStyle = PAL.ruin2; g.fillRect(0, 6, 16, 2); g.fillStyle = PAL.ruin3; g.fillRect(4, 0, 1, 6); g.fillRect(11, 0, 1, 6);
      if (R(0, 0, 12) < 0.3) { g.fillStyle = PAL.eco2; g.fillRect(6, 2, 2, 1); }
      break; }
    case T.WATER: {
      fill(PAL.water); g.fillStyle = PAL.water2; for (let i = 0; i < 4; i++) g.fillRect((R(i, 0, 13) * 12) | 0, (R(i, 1, 13) * 15) | 0, 4, 1);
      break; }
    case T.CORAL: {
      fill(PAL.mud); g.fillStyle = PAL.coral3; g.fillRect(3, 6, 10, 9);
      g.fillStyle = PAL.coral2; g.fillRect(2, 3, 3, 9); g.fillRect(7, 1, 3, 11); g.fillRect(11, 4, 3, 8);
      g.fillStyle = PAL.coral; g.fillRect(2, 3, 1, 2); g.fillRect(7, 1, 2, 1); g.fillRect(12, 4, 1, 2);
      break; }
    case T.MUD: {
      fill(PAL.mud); speck([PAL.mud2, PAL.mud3, '#2f2d2b'], 12, 14);
      if (R(0, 0, 15) < 0.08) { g.fillStyle = PAL.bone3; g.fillRect(5, 8, 3, 1); g.fillRect(6, 7, 1, 3); }
      break; }
    case T.BONES: {
      fill(PAL.bone2); g.fillStyle = PAL.salt; g.fillRect(3, 5, 6, 1); g.fillRect(2, 4, 1, 3); g.fillRect(9, 4, 1, 3); g.fillRect(10, 10, 2, 2); g.fillStyle = PAL.salt2; g.fillRect(6, 11, 4, 1);
      break; }
    case T.GRAVE: {
      fill(PAL.bone4); speck([PAL.bone3, PAL.rock2], 10, 16);
      if (R(0, 0, 17) < 0.5) { g.fillStyle = PAL.salt2; g.fillRect(3 + ((R(1, 1, 17) * 8) | 0), 4 + ((R(2, 1, 17) * 8) | 0), 4, 1); g.fillRect(4 + ((R(1, 1, 17) * 8) | 0), 3 + ((R(2, 1, 17) * 8) | 0), 1, 3); }
      break; }
    case T.TENT: {
      fill(PAL.bone); g.fillStyle = PAL.tent2; g.fillRect(1, 5, 14, 10); g.fillStyle = PAL.tent; g.fillRect(2, 3, 12, 10); g.fillRect(5, 1, 6, 2);
      g.fillStyle = PAL.wood3; g.fillRect(7, 9, 2, 6);
      break; }
    case T.ROPE: {
      fill(PAL.rock2); g.fillStyle = PAL.wood; g.fillRect(6, 0, 4, 16); g.fillStyle = PAL.bone3; for (let y = 1; y < 16; y += 3) g.fillRect(6, y, 4, 1);
      break; }
    case T.TOWER: case T.WALL: {
      fill(id === T.TOWER ? PAL.rock2 : PAL.iron2); g.fillStyle = id === T.TOWER ? PAL.rock : PAL.iron;
      g.fillRect(0, 0, 7, 3); g.fillRect(8, 0, 8, 3); g.fillRect(0, 4, 3, 3); g.fillRect(4, 4, 8, 3); g.fillRect(13, 4, 3, 3); g.fillRect(0, 8, 7, 3); g.fillRect(8, 8, 8, 3); g.fillRect(0, 12, 3, 3); g.fillRect(4, 12, 8, 3); g.fillRect(13, 12, 3, 3);
      break; }
    case T.GATE: {
      fill(PAL.bone2); g.fillStyle = PAL.imp; g.fillRect(0, 0, 16, 2); g.fillStyle = PAL.bone3; speck([PAL.bone3], 5, 18);
      break; }
    case T.DOOR: {
      fill(PAL.ruin3); g.fillStyle = PAL.iron; g.fillRect(1, 0, 14, 16); g.fillStyle = PAL.iron2; for (let x = 2; x < 15; x += 3) g.fillRect(x, 0, 1, 16);
      g.fillStyle = PAL.eco2; g.fillRect(7, 6, 2, 4);
      break; }
    case T.GLYPH: {
      fill(PAL.ruin2); g.fillStyle = PAL.ruin; g.fillRect(2, 2, 12, 12); g.fillStyle = PAL.eco2; g.fillRect(5, 5, 6, 1); g.fillRect(5, 10, 6, 1); g.fillRect(5, 5, 1, 6); g.fillRect(10, 5, 1, 6);
      break; }
  }
}

// ---------- SPRITES ----------
const SPR = {};
function px(g, x, y, c, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }

// humanoide 16x16, dir 0=baixo 1=cima 2=esq 3=dir, frame 0..3
function human(o, dir, frame) {
  const c = mk(16, 16), g = c.getContext('2d');
  const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  px(g, 4, 14, 'rgba(0,0,0,.28)', 8, 2);
  // pernas
  const lx = dir >= 2 ? 6 : 5, rx = dir >= 2 ? 8 : 9;
  px(g, lx, 11, o.legs, 2, 3 + (step > 0 ? 0 : 1) - (step > 0 ? 1 : 0)); px(g, rx, 11, o.legs, 2, 3 + (step < 0 ? 0 : 1) - (step < 0 ? 1 : 0));
  px(g, lx, 13 - (step > 0 ? 1 : 0), o.boot, 2, 1); px(g, rx, 13 - (step < 0 ? 1 : 0), o.boot, 2, 1);
  // corpo
  px(g, 4, 7, o.cloth, 8, 5); px(g, 4, 11, o.cloth2, 8, 1);
  if (o.belt) px(g, 4, 10, o.belt, 8, 1);
  if (o.cape && dir !== 0) px(g, 4, 7, o.cape, 8, 5);
  if (o.cape && dir === 0) { px(g, 3, 7, o.cape, 1, 5); px(g, 12, 7, o.cape, 1, 5); }
  // braços
  const sw = step;
  if (dir < 2) { px(g, 3, 7 + (sw > 0 ? 1 : 0), o.cloth2, 1, 4); px(g, 12, 7 + (sw < 0 ? 1 : 0), o.cloth2, 1, 4); px(g, 3, 11 + (sw > 0 ? 1 : 0), o.skin, 1, 1); px(g, 12, 11 + (sw < 0 ? 1 : 0), o.skin, 1, 1); }
  else { const ax = dir === 2 ? 7 + sw : 8 - sw; px(g, ax, 8, o.cloth2, 1, 3); px(g, ax, 11, o.skin, 1, 1); }
  // cabeça
  px(g, 5, 1, o.skin, 6, 6);
  px(g, 5, 1, o.hair, 6, 2);
  if (dir === 1) px(g, 5, 1, o.hair, 6, 5);
  if (dir === 2) { px(g, 8, 1, o.hair, 3, 4); px(g, 5, 4, o.eye, 1, 1); }
  if (dir === 3) { px(g, 5, 1, o.hair, 3, 4); px(g, 10, 4, o.eye, 1, 1); }
  if (dir === 0) { px(g, 6, 4, o.eye, 1, 1); px(g, 9, 4, o.eye, 1, 1); if (o.mark) px(g, 9, 5, o.mark, 1, 1); }
  if (o.hood) { px(g, 4, 0, o.hood, 8, 3); if (dir !== 0) px(g, 4, 0, o.hood, 8, 6); else { px(g, 4, 3, o.hood, 1, 4); px(g, 11, 3, o.hood, 1, 4); } }
  if (o.helm) { px(g, 4, 0, o.helm, 8, 3); px(g, 4, 3, o.helm2 || o.helm, 8, 1); }
  return c;
}
function humanSet(key, o) { SPR[key] = []; for (let d = 0; d < 4; d++) { SPR[key][d] = []; for (let f = 0; f < 4; f++) SPR[key][d][f] = human(o, d, f); } }

const LOOKS = {
  soldado: { skin: '#c99a76', hair: '#3a2a1e', eye: '#1a1410', cloth: '#5b4a3a', cloth2: '#463728', legs: '#3b3027', boot: '#1f1a16', belt: PAL.imp, mark: PAL.eco },
  novica: { skin: '#e0b896', hair: '#6a4a2a', eye: '#1a1410', cloth: '#d9d3c4', cloth2: '#b8b1a0', legs: '#8f897a', boot: '#3a342c', belt: PAL.ruin, hood: '#cfc8b6', mark: PAL.eco },
  pescador: { skin: '#a8714c', hair: '#1e1712', eye: '#120d0a', cloth: '#4d6460', cloth2: '#3a4c49', legs: '#4a3f33', boot: '#24201b', belt: PAL.wood, mark: PAL.eco },
  ladrao: { skin: '#b9825c', hair: '#2a1d14', eye: '#120d0a', cloth: '#3b3540', cloth2: '#2a2530', legs: '#2c2a2e', boot: '#161418', belt: PAL.rust, cape: '#4a2f2f', mark: PAL.eco },
  cacador: { skin: '#b0805a', hair: '#2b1f17', eye: '#c8433a', cloth: '#6a5a3e', cloth2: '#4f4330', legs: '#3d3426', boot: '#1d1813', belt: '#2a2018', hood: '#4f4330' },
  imperial: { skin: '#c4936d', hair: '#2b1f17', eye: '#120d0a', cloth: PAL.imp, cloth2: PAL.imp2, legs: '#3c4148', boot: '#1d1813', belt: '#c8a24a', helm: '#5a6068', helm2: '#3c4148' },
  ivo: { skin: '#b98a64', hair: '#5a5a5a', eye: '#120d0a', cloth: '#5d5446', cloth2: '#443d33', legs: '#3b3027', boot: '#1f1a16', belt: PAL.imp, mark: '#8f2a2a' },
  odila: { skin: '#9c6a48', hair: '#d9d3c4', eye: '#120d0a', cloth: '#2e5a64', cloth2: '#234650', legs: '#4a3f33', boot: '#24201b', belt: PAL.bone3 },
  aldeao: { skin: '#b07a52', hair: '#3a2a1e', eye: '#120d0a', cloth: '#8a7a62', cloth2: '#6a5c48', legs: '#4a3f33', boot: '#24201b' },
  contrab: { skin: '#a06a46', hair: '#141010', eye: '#120d0a', cloth: '#3e4a3a', cloth2: '#2e382c', legs: '#2c2a2e', boot: '#161418', belt: PAL.gold, cape: '#5a3a2a' },
  inquis: { skin: '#e3c3a3', hair: '#e3c3a3', eye: '#2a2a2a', cloth: '#eeeae0', cloth2: '#c2bfb4', legs: '#c2bfb4', boot: '#6a6458', belt: '#8f2a2a', hood: '#f4f1e8' },
  caelis: { skin: '#d8dde0', hair: '#1a1e26', eye: PAL.eco, cloth: '#1e2a36', cloth2: '#141c26', legs: '#141c26', boot: '#0b0f14', belt: PAL.eco2, cape: '#263646' },
  menina: { skin: '#c48a60', hair: '#4a2a1a', eye: '#120d0a', cloth: '#9a4e2a', cloth2: '#7a3e22', legs: '#5a4030', boot: '#2a1f18' },
  morto: { skin: '#8f9a96', hair: '#2a2a2a', eye: '#2a2a2a', cloth: '#5a5650', cloth2: '#45423d', legs: '#3a3833', boot: '#24221f' }
};

function crab(frame) {
  const c = mk(16, 16), g = c.getContext('2d'); const o = frame % 2;
  px(g, 3, 13, 'rgba(0,0,0,.25)', 10, 2);
  px(g, 4, 7, PAL.salt2, 8, 5); px(g, 5, 6, PAL.salt, 6, 2); px(g, 5, 8, PAL.salt3, 6, 1);
  px(g, 2, 5 - o, PAL.salt, 2, 3); px(g, 12, 5 + o, PAL.salt, 2, 3); px(g, 1, 4 - o, PAL.salt3, 2, 1); px(g, 13, 4 + o, PAL.salt3, 2, 1);
  for (let i = 0; i < 3; i++) { px(g, 3, 9 + i + (i % 2 ? o : 0), PAL.salt3, 1, 1); px(g, 12, 9 + i + (i % 2 ? 0 : o), PAL.salt3, 1, 1); }
  px(g, 6, 6, PAL.ink); px(g, 9, 6, PAL.ink);
  return c;
}
function drowned(frame) {
  const c = mk(16, 16), g = c.getContext('2d'); const b = frame % 2;
  g.globalAlpha = 0.85;
  px(g, 4, 3 + b, '#1c3a40', 8, 10); px(g, 5, 2 + b, '#24484f', 6, 2); px(g, 3, 6 + b, '#1c3a40', 1, 6); px(g, 12, 6 + b, '#1c3a40', 1, 6);
  for (let x = 4; x < 12; x += 2) px(g, x, 13 + ((x / 2 + b) % 2), '#1c3a40', 1, 2);
  g.globalAlpha = 1; px(g, 6, 5 + b, PAL.eco); px(g, 9, 5 + b, PAL.eco); px(g, 6, 9 + b, '#0b1a1d', 4, 1);
  return c;
}
function crawler(frame) {
  const c = mk(16, 16), g = c.getContext('2d'); const o = frame % 2;
  px(g, 3, 12, 'rgba(0,0,0,.3)', 10, 2);
  px(g, 4, 6, '#3a2c2c', 8, 6); px(g, 5, 5, '#4a3838', 6, 2);
  for (let i = 0; i < 3; i++) { px(g, 2, 6 + i * 2 + (i % 2 ? o : 0), '#2a2020', 2, 1); px(g, 12, 6 + i * 2 + (i % 2 ? 0 : o), '#2a2020', 2, 1); }
  px(g, 6, 7, PAL.blood2); px(g, 9, 7, PAL.blood2);
  return c;
}
function guardian(frame, shell) {
  const c = mk(32, 32), g = c.getContext('2d'); const b = frame % 2;
  px(g, 5, 27, 'rgba(0,0,0,.35)', 22, 4);
  px(g, 6, 8 + b, PAL.ruin3, 20, 18); px(g, 4, 12 + b, PAL.ruin3, 24, 12);
  px(g, 7, 7 + b, PAL.ruin, 18, 6); px(g, 8, 6 + b, PAL.ruin4, 16, 2);
  for (let x = 8; x < 24; x += 4) px(g, x, 13 + b, PAL.ruin2, 2, 10);
  px(g, 13, 14 + b, '#0b1a1d', 6, 6); px(g, 14, 15 + b, shell ? PAL.eco2 : PAL.eco, 4, 4); px(g, 15, 16 + b, PAL.eco3, 2, 2);
  px(g, 2, 14 + b, PAL.ruin2, 3, 8); px(g, 27, 14 + b, PAL.ruin2, 3, 8); px(g, 1, 21 + b, PAL.ruin4, 3, 3); px(g, 28, 21 + b, PAL.ruin4, 3, 3);
  px(g, 8, 26, PAL.ruin2, 4, 3); px(g, 20, 26, PAL.ruin2, 4, 3);
  if (shell) { g.globalAlpha = 0.5; px(g, 3, 5, PAL.eco2, 26, 2); px(g, 2, 7, PAL.eco2, 2, 18); px(g, 28, 7, PAL.eco2, 2, 18); g.globalAlpha = 1; }
  return c;
}
function itemSpr(kind) {
  const c = mk(16, 16), g = c.getContext('2d');
  px(g, 4, 12, 'rgba(0,0,0,.25)', 8, 2);
  if (kind === 'sucata') { px(g, 4, 8, PAL.iron, 7, 4); px(g, 6, 6, PAL.rust, 5, 3); px(g, 5, 9, PAL.iron2, 3, 1); px(g, 9, 7, PAL.wood, 2, 5); }
  else if (kind === 'mant') { px(g, 4, 6, PAL.tent, 8, 6); px(g, 5, 5, PAL.tent2, 6, 1); px(g, 7, 4, PAL.wood3, 2, 2); }
  else if (kind === 'oleo') { px(g, 6, 5, PAL.gold, 4, 7); px(g, 7, 3, PAL.wood2, 2, 2); px(g, 7, 7, '#fff2b0', 1, 3); }
  else if (kind === 'atadura') { px(g, 4, 7, PAL.white, 8, 4); px(g, 7, 7, PAL.red, 2, 4); }
  else if (kind === 'memoria') { px(g, 5, 5, PAL.eco2, 6, 6); px(g, 6, 4, PAL.eco, 4, 8); px(g, 4, 6, PAL.eco, 8, 4); px(g, 7, 6, PAL.eco3, 2, 2); }
  else if (kind === 'reliquia') { px(g, 4, 6, PAL.salt2, 8, 6); px(g, 5, 5, PAL.salt, 6, 2); px(g, 6, 7, PAL.eco, 4, 3); }
  return c;
}
function campfire(frame) {
  const c = mk(16, 16), g = c.getContext('2d');
  px(g, 3, 11, PAL.rock2, 10, 3); px(g, 4, 10, PAL.wood2, 8, 2);
  const f = frame % 3;
  px(g, 6, 5 + f % 2, PAL.rust, 4, 6); px(g, 7, 3 + f, PAL.gold, 2, 7); px(g, 7, 8, '#fff2b0', 2, 2);
  return c;
}
function pillar(lit) {
  const c = mk(16, 32), g = c.getContext('2d');
  px(g, 2, 28, 'rgba(0,0,0,.35)', 12, 3);
  px(g, 3, 6, PAL.ruin3, 10, 23); px(g, 4, 4, PAL.ruin, 8, 4); px(g, 2, 2, PAL.ruin4, 12, 3);
  px(g, 6, 12, lit ? PAL.eco : PAL.ruin2, 4, 8); if (lit) px(g, 7, 14, PAL.eco3, 2, 4);
  return c;
}
function corpse() {
  const c = mk(16, 16), g = c.getContext('2d');
  px(g, 2, 9, LOOKS.morto.cloth, 10, 4); px(g, 11, 9, LOOKS.morto.skin, 4, 4); px(g, 0, 10, LOOKS.morto.legs, 3, 2);
  px(g, 5, 8, PAL.blood, 4, 1); px(g, 7, 13, PAL.blood, 5, 1); px(g, 12, 10, PAL.ink);
  return c;
}
function cage() {
  const c = mk(16, 16), g = c.getContext('2d');
  px(g, 1, 2, PAL.iron2, 14, 13); for (let x = 1; x < 16; x += 3) px(g, x, 1, PAL.iron, 1, 14); px(g, 1, 1, PAL.iron, 14, 1); px(g, 1, 14, PAL.iron, 14, 1);
  return c;
}
function mural() {
  const c = mk(32, 16), g = c.getContext('2d');
  px(g, 0, 0, PAL.ruin3, 32, 16); px(g, 1, 1, PAL.ruin2, 30, 14);
  // concha, peixe, olho
  px(g, 3, 5, PAL.eco2, 6, 5); px(g, 4, 4, PAL.eco2, 4, 1); px(g, 5, 6, PAL.ruin2, 1, 3); px(g, 7, 6, PAL.ruin2, 1, 3);
  px(g, 12, 6, PAL.eco2, 6, 3); px(g, 18, 5, PAL.eco2, 2, 5); px(g, 13, 7, PAL.ruin3);
  px(g, 23, 6, PAL.eco2, 6, 3); px(g, 22, 7, PAL.eco2, 8, 1); px(g, 25, 7, PAL.ink, 2, 1);
  px(g, 10, 12, PAL.eco, 1, 1); px(g, 20, 12, PAL.eco, 1, 1); px(g, 10, 12, PAL.ruin4, 10, 1);
  return c;
}

function buildSprites() {
  for (const k in LOOKS) humanSet(k, LOOKS[k]);
  SPR.crab = [0, 1].map(crab); SPR.drowned = [0, 1].map(drowned); SPR.crawler = [0, 1].map(crawler);
  SPR.guardian = [0, 1].map(f => guardian(f, false)); SPR.guardianShell = [0, 1].map(f => guardian(f, true));
  for (const k of ['sucata', 'mant', 'oleo', 'atadura', 'memoria', 'reliquia']) SPR['item_' + k] = itemSpr(k);
  SPR.fire = [0, 1, 2].map(campfire); SPR.pillar = pillar(false); SPR.pillarLit = pillar(true);
  SPR.corpse = corpse(); SPR.cage = cage(); SPR.mural = mural();
}

// retrato grande para conversas (48x48), desenhado a partir das cores do visual
function portrait(lookKey, opts) {
  const o = LOOKS[lookKey] || LOOKS.aldeao; const c = mk(48, 48), g = c.getContext('2d');
  opts = opts || {};
  g.fillStyle = opts.bg || '#1a2028'; g.fillRect(0, 0, 48, 48);
  g.fillStyle = 'rgba(95,246,255,.07)'; for (let y = 0; y < 48; y += 3) g.fillRect(0, y, 48, 1);
  // ombros
  px(g, 6, 38, o.cloth2, 36, 10); px(g, 9, 35, o.cloth, 30, 6); if (o.cape) { px(g, 6, 36, o.cape, 6, 12); px(g, 36, 36, o.cape, 6, 12); }
  // pescoço
  px(g, 20, 30, o.skin, 8, 6); px(g, 20, 33, 'rgba(0,0,0,.18)', 8, 3);
  // rosto
  px(g, 14, 10, o.skin, 20, 22); px(g, 15, 31, o.skin, 18, 2);
  px(g, 13, 14, o.skin, 1, 12); px(g, 34, 14, o.skin, 1, 12);
  px(g, 14, 26, 'rgba(0,0,0,.12)', 20, 6);
  // cabelo
  px(g, 13, 6, o.hair, 22, 7); px(g, 12, 9, o.hair, 3, 12); px(g, 33, 9, o.hair, 3, 10);
  if (opts.longHair) { px(g, 11, 12, o.hair, 4, 22); px(g, 33, 12, o.hair, 4, 22); }
  // olhos
  px(g, 18, 18, '#e8e2d4', 4, 2); px(g, 26, 18, '#e8e2d4', 4, 2); px(g, 19, 18, o.eye, 2, 2); px(g, 27, 18, o.eye, 2, 2);
  px(g, 17, 16, o.hair, 5, 1); px(g, 26, 16, o.hair, 5, 1);
  // nariz e boca
  px(g, 23, 20, 'rgba(0,0,0,.2)', 2, 5); px(g, 20, 27, 'rgba(60,20,20,.55)', 8, 1);
  if (o.mark) { px(g, 29, 21, o.mark, 1, 6); px(g, 28, 23, o.mark, 3, 1); }
  if (opts.scar) { px(g, 16, 12, '#8f4a3a', 1, 10); px(g, 15, 15, '#8f4a3a', 3, 1); }
  if (opts.beard) { px(g, 16, 26, o.hair, 16, 6); px(g, 18, 31, o.hair, 12, 2); px(g, 20, 27, 'rgba(60,20,20,.55)', 8, 1); }
  if (o.hood) { px(g, 10, 4, o.hood, 28, 6); px(g, 9, 8, o.hood, 4, 30); px(g, 35, 8, o.hood, 4, 30); }
  if (o.helm) { px(g, 12, 4, o.helm, 24, 8); px(g, 12, 11, o.helm2, 24, 2); px(g, 23, 11, o.helm2, 2, 8); }
  if (opts.glow) { g.fillStyle = 'rgba(95,246,255,.25)'; g.fillRect(17, 17, 6, 4); g.fillRect(25, 17, 6, 4); }
  if (opts.forgotten) { g.fillStyle = 'rgba(20,26,36,.85)'; g.fillRect(12, 8, 24, 26); g.fillStyle = PAL.eco2; g.fillRect(22, 18, 4, 1); }
  g.strokeStyle = '#3a4656'; g.strokeRect(0.5, 0.5, 47, 47);
  return c;
}
