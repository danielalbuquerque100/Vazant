// VAZANTE — Refúgio: pessoas, funções, recrutamento, construções, escolta, bússola de objetivo
'use strict';
const JOBS = {
  coleta: { name: 'Catadores', one: 'catador', fx: '+2 sucata por dia' },
  comida: { name: 'Caçadores de comida', one: 'caçador de comida', fx: '+1 comida por dia' },
  guarda: { name: 'Guardas', one: 'guarda', fx: '+2 de defesa' },
  cura: { name: 'Curandeiros', one: 'curandeiro', fx: '+1 atadura a cada 2 dias' }
};
const BUILDS = {
  barracas: { name: 'Barracas', max: 3, cost: [6, 10, 16], fx: 'Cabem mais 4 pessoas no Refúgio' },
  palicada: { name: 'Paliçada', max: 2, cost: [8, 14], fx: '+4 de defesa' },
  varal: { name: 'Varal de secar carne', max: 2, cost: [6, 12], fx: '+1 comida por dia' },
  oficina: { name: 'Oficina', max: 3, cost: [8, 14, 22], fx: 'Sua arma: +1 de dano' },
  enfermaria: { name: 'Enfermaria', max: 1, cost: [10], fx: 'Curandeiros fazem o dobro e descansar no Refúgio cura tudo' },
  torre: { name: 'Torre de vigia', max: 1, cost: [12], fx: 'Mais gente perdida aparece pela costa' }
};
const FASES = [
  { name: 'Abrigo', need: 'começo' },
  { name: 'Acampamento', need: '6 pessoas', perk: '+2 de vida máxima' },
  { name: 'Vila', need: '10 pessoas e defesa 10', perk: 'Comem menos e +2 de vida máxima' },
  { name: 'Vila Murada', need: '15 pessoas e defesa 18', perk: '+1 de dano e +2 de vida máxima' }
];
const ERR_NAMES = ['Bento', 'Iara', 'Caio Remo', 'Dália', 'Tobias', 'Marta Seca', 'Rui Anzol', 'Lena', 'Oto', 'Cássia', 'Firmino', 'Zuzu', 'Abel', 'Noêmia', 'Teo', 'Graça', 'Vasco', 'Lia Torta', 'Joca', 'Severina', 'Damião', 'Rosa Cinza', 'Elói', 'Tereza', 'Pedro Sal', 'Ana Quilha', 'Juca', 'Benedita'];
const ERR_LOOKS = ['aldeao', 'pescador', 'contrab', 'ladrao', 'novica', 'aldeao'];
const WANTS = {
  fome: { ask: 'Faz dois dias que não como. Se você tiver alguma coisa, eu sigo você até o fim da costa.', need: 'mant', n: 1, give: 'Dar 1 comida' },
  sucata: { ask: 'Perdi minhas ferramentas fugindo dos caçadores. Sem ferramenta eu não presto pra ninguém.', need: 'sucata', n: 3, give: 'Dar 3 sucata' },
  ferido: { ask: 'Um caranguejo abriu minha perna. Não consigo andar muito assim.', need: 'atadura', n: 1, give: 'Usar 1 atadura' },
  medo: { ask: 'Refúgio? Da última vez que confiei num grupo, me venderam pros imperiais.', need: null },
  livre: { ask: 'Você é do tal Refúgio do Casco? Ouvi falar. Tem lugar pra mais um?', need: null }
};

function refEnsure() {
  const r = G.ref;
  if (!r.jobs) r.jobs = { coleta: 1, comida: 1, guarda: 1, cura: 0 };
  if (!r.stock) r.stock = { sucata: 0, atadura: 0 };
  if (!r.builds) r.builds = {};
  if (!r.errantes) r.errantes = [];
  if (!r.offers) r.offers = [];
  if (r.faseMax === undefined) r.faseMax = 0;
  if (r.escort === undefined) r.escort = null;
  if (!r.nextErr) r.nextErr = 0;
  if (!G.lvSeen) G.lvSeen = { luta: skillLv('luta'), esquiva: skillLv('esquiva'), eco: skillLv('eco') };
  fixJobs();
}
function bl(k) { return (G.ref.builds && G.ref.builds[k]) || 0; }
function refCap() { return 6 + bl('barracas') * 4; }
function jb(k) { return G.ref.jobs[k] + ((G.ref.vet && G.ref.vet[k]) || 0); }
function jobSum() { const j = G.ref.jobs; return j.coleta + j.comida + j.guarda + j.cura; }
function fixJobs() { const j = G.ref.jobs; const order = ['coleta', 'cura', 'comida', 'guarda']; let over = jobSum() - workers(); for (const k of order) while (over > 0 && j[k] > 0) { j[k]--; over--; } }
function workers() { return Math.max(0, G.ref.pessoas - (G.ref.escort ? 1 : 0)); }
function refDef() { return G.ref.defesa + jb('guarda') * 2 + bl('palicada') * 4; }
function refFase() { const p = G.ref.pessoas, d = refDef(); return p >= 15 && d >= 18 ? 3 : p >= 10 && d >= 10 ? 2 : p >= 6 ? 1 : 0; }
function sucataTotal() { return G.inv.sucata + G.ref.stock.sucata; }
function spendSucata(n) { const a = Math.min(G.ref.stock.sucata, n); G.ref.stock.sucata -= a; G.inv.sucata -= (n - a); }
function recruit(name, look, job, quiet) {
  const r = G.ref; if (r.pessoas >= refCap()) { toast('O Refúgio está cheio. Construa barracas.', 'bad'); return false; }
  const id = 'r' + Date.now().toString(36) + Math.floor(Math.random() * 999);
  r.survivors.push({ id, name, look, job }); r.pessoas++; if (job && JOBS[job]) r.jobs[job]++;
  if (!quiet) toast(`${name} entrou no Refúgio${job ? ' como ' + JOBS[job].one : ''}. Pessoas: ${r.pessoas}/${refCap()}`, 'good');
  SFX.mark(); checkFase(); if (M && M.name === 'costa') placeSurvivors();
  return true;
}
function checkFase() {
  const f = refFase(); if (f > G.ref.faseMax) {
    G.ref.faseMax = f; addMark('O Refúgio virou ' + FASES[f].name); toast(`O Refúgio cresceu: agora é ${FASES[f].name}! ${FASES[f].perk}.`, 'mark'); SFX.mark();
  }
  G.ref.fase = FASES[Math.max(f, 0)].name;
}

// ----- um dia passa -----
function advanceDay() {
  G.day++; if (!G.flags.refugio) return; refEnsure(); const r = G.ref, j = r.jobs;
  const food = jb('comida') + bl('varal'), sucata = jb('coleta') * 2, at = ((jb('cura') * (bl('enfermaria') ? 2 : 1)) + (r.curaResto || 0));
  r.curaResto = at % 2; const bands = Math.floor(at / 2);
  const eat = Math.ceil(r.pessoas / (refFase() >= 2 ? 4 : 3));
  r.mant += food - eat; r.stock.sucata += sucata; r.stock.atadura += bands;
  let msg = `Dia ${G.day} no Refúgio: comida ${food - eat >= 0 ? '+' : ''}${food - eat}`;
  if (sucata) msg += `, sucata +${sucata}`; if (bands) msg += `, ataduras +${bands}`;
  if (r.mant < 0) {
    r.mant = 0; if (r.pessoas > 2) { r.pessoas--; const gone = r.survivors.pop(); fixJobs(); msg += `. Faltou comida e ${gone ? gone.name : 'alguém'} foi embora`; }
  }
  toast(msg + '.', r.mant <= 1 ? 'bad' : '');
  // ataque dos caçadores a cada 4 dias
  if (G.day % 4 === 0 && G.day >= 4) {
    const force = 3 + Math.floor(G.day / 2);
    if (refDef() >= force) { toast(`Caçadores tentaram atacar o Refúgio de noite. A defesa (${refDef()}) segurou.`, 'good'); r.stock.sucata += 2; }
    else { const lost = Math.ceil(r.stock.sucata / 2); r.stock.sucata -= lost; r.mant = Math.max(0, r.mant - 1); toast(`Caçadores atacaram o Refúgio de noite. Defesa ${refDef()} contra força ${force}: levaram ${lost} sucata e 1 comida.`, 'bad'); }
  }
  // gente nova pela costa e ofertas novas do recrutador
  spawnErrantes(); r.offers = [];
  checkFase();
}
function spawnErrantes() {
  const r = G.ref; const max = 2 + bl('torre') * 2; r.errantes = r.errantes.filter(e => !e.gone).slice(-max);
  const m = MAPS.costa; let tries = 0; const n = 1 + bl('torre');
  for (let k = 0; k < n && r.errantes.length < max && tries < 400; tries++) {
    const x = 6 + Math.floor(Math.random() * 104), y = 6 + Math.floor(Math.random() * 84);
    const t = tget(m, x, y); if (![T.SAND, T.GRASS, T.SALT, T.PATH].includes(t)) continue;
    if (x >= 24 && x <= 46 && y >= 4 && y <= 20) continue; if (Math.hypot(x - 37, y - 60) < 10) continue;
    if (SOLID.has(tget(m, x, y + 1)) || SOLID.has(tget(m, x + 1, y))) continue;
    const wk = Object.keys(WANTS); const want = wk[Math.floor(Math.random() * wk.length)];
    const job = Object.keys(JOBS)[Math.floor(Math.random() * 4)];
    const used = new Set(r.survivors.map(s => s.name).concat(r.errantes.map(e => e.name)));
    const pool = ERR_NAMES.filter(nm => !used.has(nm)); const name = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'Andarilho ' + (r.nextErr + 1);
    r.errantes.push({ id: 'err' + (r.nextErr++), name, look: ERR_LOOKS[Math.floor(Math.random() * ERR_LOOKS.length)], x, y, want, job, tried: false });
    k++;
  }
  if (M && M.name === 'costa') placeErrantes();
}
function placeErrantes() {
  if (!MAPS.costa) return; const m = MAPS.costa; m.objs = m.objs.filter(o => !o.errante);
  for (const e of G.ref.errantes) if (!e.gone) obj(m, { id: e.id, kind: 'npc', look: e.look, x: e.x, y: e.y, name: e.name, talk: 'errante', errante: e, wander: true });
}
function makeOffers() {
  const r = G.ref; if (r.offers.length) return; const used = new Set(r.survivors.map(s => s.name));
  const pool = ERR_NAMES.filter(n => !used.has(n));
  for (let i = 0; i < 3; i++) {
    const vet = Math.random() < 0.35; const job = Object.keys(JOBS)[Math.floor(Math.random() * 4)];
    const name = pool.splice(Math.floor(Math.random() * pool.length), 1)[0] || 'Mercenário';
    const price = Math.max(3, 5 + (vet ? 5 : 0) + Math.floor(Math.random() * 4) - Math.max(0, G.trust.contrab));
    r.offers.push({ name, job, vet, price, look: ERR_LOOKS[Math.floor(Math.random() * ERR_LOOKS.length)] });
  }
}

// ----- conversas novas -----
Object.assign(TALK, {
  errante(o) {
    const e = o.errante; const w = WANTS[e.want]; const L = e.look; const fl = G.flags;
    if (!fl.refugio) return [S(e.name, L, 'Tá perdido também? Dizem que tem um refúgio de gente viva perto dos barcos velhos, a leste da vala.')];
    const full = G.ref.pessoas >= refCap();
    const done = (txt) => { e.gone = true; o.gone = true; recruit(e.name, e.look, e.job); return [S(e.name, L, txt)]; };
    const chs = [];
    if (full) return [S(e.name, L, w.ask), N(`O Refúgio está cheio (${G.ref.pessoas}/${refCap()}). Construa barracas para caber mais gente.`)];
    if (w.need) chs.push({ t: `${w.give} (você tem ${G.inv[w.need]})`, off: G.inv[w.need] < w.n, f: () => { G.inv[w.need] -= w.n; return done('Obrigado. Eu não esqueço quem me ajuda. Vou pro Refúgio agora.'); } });
    if (e.want === 'livre') chs.push({ t: 'Tem lugar sim. Vá para o Refúgio do Casco.', f: () => done('Fico te devendo. Sei trabalhar como ' + JOBS[e.job].one + '.') });
    if (e.want !== 'livre') chs.push({ t: `Convencer com palavras (Presença ${G.attrs.pre})`, off: e.tried, f: () => {
      e.tried = true; const ch = 0.2 + G.attrs.pre * 0.12 + (G.ref.pessoas >= 8 ? 0.15 : 0);
      if (Math.random() < ch) return done('Tá bom. Você fala como quem não larga os seus. Eu vou.');
      return [S(e.name, L, 'Palavra não enche barriga. Me ajuda de verdade ou me deixa.')];
    } });
    chs.push({ t: 'Agora não', f: () => [] });
    return [S(e.name, L, w.ask), choice(`${e.name} sabe trabalhar como ${JOBS[e.job].one}.`, chs, e.name, L)];
  },
  gaspar() {
    const fl = G.flags; const L = 'contrab';
    if (!fl.refugio) return [S('Gaspar Bico-Fino', L, 'Eu vendo braços. Gente que trabalha por um prato e um teto. Quando você tiver um teto, me procura.')];
    makeOffers(); const r = G.ref;
    const first = !fl.gaspar; fl.gaspar = true;
    const chs = r.offers.map((of, i) => ({ t: `${of.name}, ${JOBS[of.job].one}${of.vet ? ' veterano (vale por 2)' : ''}: ${of.price} sucata`, off: sucataTotal() < of.price || r.pessoas >= refCap(), f: () => {
      spendSucata(of.price); r.offers.splice(i, 1); recruit(of.name, of.look, of.job); if (of.vet) { r.vet = r.vet || {}; r.vet[of.job] = (r.vet[of.job] || 0) + 1; }
      return [S('Gaspar Bico-Fino', L, 'Fechado. Amanhã cedo tá no seu Refúgio. Se morrer, não devolvo.')];
    } }));
    chs.push({ t: 'Agora não', f: () => [] });
    const head = first ? [S('Gaspar Bico-Fino', L, 'Retornado com Refúgio? Então você precisa de gente. Eu arranjo. Cada dia tenho gente nova.'), S('Gaspar Bico-Fino', L, 'Pago com sucata. A sucata do estoque do Refúgio também serve.')] : [];
    return head.concat([choice(`Contratos de hoje. Sucata: ${sucataTotal()} (você ${G.inv.sucata}, estoque ${r.stock.sucata}). Refúgio: ${r.pessoas}/${refCap()} pessoas.`, chs, 'Gaspar Bico-Fino', L)]);
  }
});
// conversa genérica de quem já mora no Refúgio
const _talk = STORY.talk.bind(STORY);
STORY.talk = function (o) {
  if (o.refugee && o.talk && !TALK[o.talk]) { const s = G.ref.survivors.find(x => 'ref_' + x.id === o.id); const lines = ['A comida tá curta, mas a gente se vira.', 'Obrigado por me trazer. Aqui pelo menos a noite passa.', 'Ouvi os guardas falando de caçadores rondando as dunas.', 'Se tiver sucata sobrando, a Oficina faz milagre com ela.', 'Dizem que o Gaspar, na Vila Seca, arranja gente boa. E cara.']; UI.dialog([S(o.name, o.look, lines[(o.name.length + G.day) % lines.length] + (s && s.job ? ` Eu trabalho como ${JOBS[s.job].one}.` : ''))]); return; }
  return _talk(o);
};

// ----- escolta -----
let ESC = null;
function escortSpawn() { const e = G.ref.escort; if (!e) { ESC = null; return; } ESC = { x: P.x - 14, y: P.y + 6, r: 5, cd: 0, dir: 0, walk: 0, atk: 0 }; }
function escortUpdate(dt) {
  if (!G.ref || !G.ref.escort) { ESC = null; return; } if (!ESC) escortSpawn();
  const c = ESC; c.cd -= dt; c.atk -= dt; const dp = Math.hypot(P.x - c.x, P.y - c.y);
  if (dp > 220) { c.x = P.x - 10; c.y = P.y + 8; return; }
  let tgt = null, bd = 110; for (const e of ENTS) { if (e.dead || e.sleep) continue; const d = Math.hypot(e.x - c.x, e.y - c.y); if (d < bd && Math.hypot(e.x - P.x, e.y - P.y) < 150) { bd = d; tgt = e; } }
  let gx, gy, sp = 74;
  if (tgt) { gx = tgt.x; gy = tgt.y; sp = 82; if (bd < 18 && c.cd <= 0) { c.cd = 0.9; c.atk = 0.15; const dmg = 2 + refFase() * 0.5 + bl('oficina') * 0.5; damageEnemy(tgt, dmg, 'escolta', (tgt.x - c.x) / bd * 60, (tgt.y - c.y) / bd * 60); SFX.swing(); } }
  else if (dp > 26) { gx = P.x; gy = P.y; sp = dp > 60 ? 110 : 74; }
  if (gx !== undefined && Math.hypot(gx - c.x, gy - c.y) > (tgt ? 14 : 22)) { const d = Math.hypot(gx - c.x, gy - c.y); const mx = (gx - c.x) / d, my = (gy - c.y) / d; moveEnt(c, mx * sp * dt, my * sp * dt); c.walk += dt * 8; c.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 2 : 3) : (my < 0 ? 1 : 0); } else c.walk = 0;
}
function escortDraw(list) {
  if (!ESC || !G.ref.escort) return; const c = ESC, e = G.ref.escort;
  list.push({ y: c.y, f: () => { const fr = c.walk > 0 ? Math.floor(c.walk) % 4 : 0; ctx.drawImage(SPR[e.look][c.dir][fr], Math.round(c.x - 8), Math.round(c.y - 12)); if (c.atk > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(c.x) + (c.dir === 2 ? -10 : 6), Math.round(c.y) - 6, 4, 2); } ctx.fillStyle = PAL.eco2 || '#2ec4d6'; ctx.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 16, 2, 2); } });
}

// ----- bússola do objetivo -----
function objTarget() {
  const f = G.flags; const costa = (x, y) => ({ map: 'costa', x, y }), leito = (x, y) => ({ map: 'leito', x, y });
  if (!f.eco_desperto) return costa(16, 76);
  if (!f.refugio) return costa(37, 60);
  if (f.council1_pending) return costa(37, 60);
  if (!f.tome) return costa(60, 29);
  if (!f.vitima) return costa(92, 62);
  if (!f.audiencia) return costa(108, 40);
  if (!f.mural) return leito(34, 25);
  if (!f.comporta) { const seq = f.pilar_seq || []; const P3 = { concha: [21, 13], peixe: [50, 13], olho: [37, 57] }; const nx = ['concha', 'peixe', 'olho'][seq.length]; return leito(P3[nx][0], P3[nx][1] + 1); }
  if (!G.bossDead) return leito(66, 34);
  if (!G.chapterDone) return leito(68, 35);
  return null;
}
function drawCompass(cx, cy) {
  ctx.save(); ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
  for (const o of M.objs) if (o.errante && !o.gone && G.flags.refugio) { const x = o.x * 16 + 8 + (o.px || 0) - cx, y = o.y * 16 - 6 + (o.py || 0) - cy + Math.sin(animT * 5) * 1.5; if (x > -10 && x < VW + 10 && y > -10 && y < VH + 10) { ctx.fillStyle = '#000'; ctx.fillText('!', x + 1, y + 1); ctx.fillStyle = '#e0b24a'; ctx.fillText('!', x, y); } }
  ctx.restore();
  if (G.flags.compass_off) return; let t = objTarget(); if (!t) return;
  if (t.map !== G.mapName) t = G.mapName === 'costa' ? { x: 116, y: 47 } : { x: 2, y: 35 };
  const wx = t.x * 16 + 8, wy = t.y * 16 + 4, sx = wx - cx, sy = wy - cy; const pulse = Math.sin(animT * 4);
  ctx.save(); ctx.fillStyle = PAL.eco || '#5ff6ff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
  if (sx > 8 && sx < VW - 8 && sy > 8 && sy < VH - 8) {
    const y = sy - 14 + pulse * 2; ctx.beginPath(); ctx.moveTo(sx, y + 6); ctx.lineTo(sx - 4, y); ctx.lineTo(sx + 4, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    const px = P.x - cx, py = P.y - cy, a = Math.atan2(sy - py, sx - px); const m = 12;
    let ex = px + Math.cos(a) * 1000, ey = py + Math.sin(a) * 1000; const k = Math.min(Math.abs(((Math.cos(a) > 0 ? VW - m : m) - px) / (ex - px || 1e-6)), Math.abs(((Math.sin(a) > 0 ? VH - m : m) - py) / (ey - py || 1e-6)));
    ex = px + (ex - px) * k; ey = py + (ey - py) * k;
    ctx.translate(Math.round(ex), Math.round(ey)); ctx.rotate(a); ctx.globalAlpha = 0.75 + pulse * 0.2;
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-1, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ----- atualização por quadro -----
let lvT = 0;
function refUpdate(dt) {
  if (!G || !G.ref) return; refEnsure(); escortUpdate(dt);
  lvT -= dt; if (lvT <= 0) { lvT = 0.5; const nm = { luta: 'Luta', esquiva: 'Esquiva', eco: 'Eco' }; for (const k in nm) { const l = skillLv(k); if (l > (G.lvSeen[k] || 0)) { G.lvSeen[k] = l; toast(`${nm[k]} subiu para o nível ${l}!`, 'mark'); SFX.mark(); } } }
}
function refApply() {
  refEnsure();
  if (M.name === 'costa') {
    placeErrantes();
    if (!M.objs.find(o => o.id === 'gaspar')) { let gx = 63, gy = 33; for (let r = 0; r < 6; r++) { let ok = false; for (let j = -r; j <= r && !ok; j++) for (let i = -r; i <= r && !ok; i++) { const t = tget(M, 63 + i, 33 + j); if (!SOLID.has(t) && t !== T.TENT) { gx = 63 + i; gy = 33 + j; ok = true; } } if (ok) break; } obj(M, { id: 'gaspar', kind: 'npc', look: 'contrab', x: gx, y: gy, name: 'Gaspar Bico-Fino', talk: 'gaspar' }); }
    if (G.flags.refugio && !G.ref.errantes.length && !G.ref.spawnedOnce) { G.ref.spawnedOnce = true; spawnErrantes(); }
  }
  escortSpawn();
}
