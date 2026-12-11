// VAZANTE — interface, menus, Forja, som, salvar, início
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ================= SOM (gerado, sem arquivos) =================
const AUDIO = (() => {
  let ac = null, master, wind, windG, sea, seaG, stormG, muted = false;
  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    wind = ac.createBufferSource(); wind.buffer = buf; wind.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6;
    windG = ac.createGain(); windG.gain.value = 0.05; wind.connect(bp); bp.connect(windG); windG.connect(master); wind.start();
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.08; const lg = ac.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
    sea = ac.createBufferSource(); sea.buffer = buf; sea.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; seaG = ac.createGain(); seaG.gain.value = 0.04; sea.connect(lp); lp.connect(seaG); seaG.connect(master); sea.start();
    const lfo2 = ac.createOscillator(); lfo2.frequency.value = 0.12; const lg2 = ac.createGain(); lg2.gain.value = 0.03; lfo2.connect(lg2); lg2.connect(seaG.gain); lfo2.start();
    const dr = ac.createOscillator(); dr.type = 'sine'; dr.frequency.value = 55; const dg = ac.createGain(); dg.gain.value = 0.025; dr.connect(dg); dg.connect(master); dr.start();
    stormG = windG;
  }
  function tone(f, d, type, vol, slide) {
    if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + d);
    g.gain.value = vol || 0.08; g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + d);
  }
  function noise(d, vol, freq) {
    if (!ac || muted) return; const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 2000; const g = ac.createGain(); g.gain.value = vol || 0.15; s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  return {
    unlock, tone, noise,
    setRegion(n) { if (!ac) return; windG.gain.setTargetAtTime(n === 'leito' ? 0.012 : 0.05, ac.currentTime, 1); seaG.gain.setTargetAtTime(n === 'leito' ? 0.09 : 0.04 + (G ? G.mare * 0.003 : 0), ac.currentTime, 1); },
    storm(on) { if (!ac) return; windG.gain.setTargetAtTime(on ? 0.16 : 0.05, ac.currentTime, 1.5); },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
  };
})();
const SFX = {
  swing: () => AUDIO.noise(0.08, 0.08, 3000), hit: () => { AUDIO.tone(140, 0.08, 'square', 0.06, 60); AUDIO.noise(0.05, 0.1, 1200); },
  hurt: () => { AUDIO.tone(220, 0.18, 'sawtooth', 0.07, 80); }, roll: () => AUDIO.noise(0.15, 0.06, 800), pick: () => { AUDIO.tone(660, 0.07, 'square', 0.05); setTimeout(() => AUDIO.tone(990, 0.08, 'square', 0.05), 60); },
  eco: () => AUDIO.tone(400, 0.3, 'sine', 0.1, 1400), charge: () => AUDIO.tone(200, 0.2, 'sine', 0.05, 500), parry: () => { AUDIO.tone(1200, 0.12, 'triangle', 0.08); AUDIO.tone(1800, 0.2, 'sine', 0.05); },
  block: () => AUDIO.tone(300, 0.06, 'square', 0.05), boom: () => { AUDIO.noise(0.6, 0.3, 300); AUDIO.tone(60, 0.6, 'sine', 0.15, 30); }, mark: () => { AUDIO.tone(523, 0.2, 'triangle', 0.06); setTimeout(() => AUDIO.tone(784, 0.3, 'triangle', 0.06), 150); },
  die: () => AUDIO.tone(300, 1.2, 'sawtooth', 0.08, 40), forget: () => { AUDIO.tone(880, 1.5, 'sine', 0.07, 110); }
};

// ================= SALVAR =================
const SAVE_KEY = 'vazante_save_v1';
function saveGame() {
  try {
    const seen = {}; for (const k in MAPS) seen[k] = Array.from(MAPS[k].seen).join('');
    localStorage.setItem(SAVE_KEY, JSON.stringify({ G, hp: P.hp, seen, at: Date.now() }));
    return true;
  } catch (e) { return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function loadGame() {
  let d; try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { d = null; }
  if (!d) return false;
  buildWorld(); G = d.G; G.mode = 'play';
  for (const k in d.seen) if (MAPS[k]) { const s = d.seen[k]; for (let i = 0; i < s.length; i++) MAPS[k].seen[i] = s.charCodeAt(i) === 49 ? 1 : 0; }
  P = newPlayer(); const c = G.lastCamp || { map: G.mapName, x: MAPS[G.mapName].start.x, y: MAPS[G.mapName].start.y };
  loadMap(c.map, c.x, c.y); P.hp = Math.min(stat('maxhp'), d.hp || stat('maxhp'));
  if (G.chapterDone && G.mapName === 'leito') { }
  return true;
}
// ----- LEVAR / TRAZER PROGRESSO (código de texto) -----
const b64e = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => { const bin = atob(s); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
async function exportSave() {
  if (G && P) saveGame();
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
  if (!raw) return null;
  const bytes = new TextEncoder().encode(raw);
  try { if (typeof CompressionStream === 'function') { const z = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); return 'VZ2:' + b64e(new Uint8Array(z)); } } catch (e) { }
  return 'VZ1:' + b64e(bytes);
}
async function decodeSave(code) {
  code = (code || '').replace(/\s+/g, '');
  let raw;
  if (code.startsWith('VZ2:')) { if (typeof DecompressionStream !== 'function') throw new Error('old'); raw = await new Response(new Blob([b64d(code.slice(4))]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
  else if (code.startsWith('VZ1:')) raw = new TextDecoder().decode(b64d(code.slice(4)));
  else throw new Error('fmt');
  const d = JSON.parse(raw); if (!d || !d.G || !d.G.mapName || !d.G.attrs) throw new Error('bad'); return raw;
}
function savePanelHTML() {
  return `<h3>Levar seu progresso</h3><p class="dim">O progresso fica guardado só neste navegador. Pra jogar em outro lugar, copie este código e cole lá.</p>
  <button id="sExp" class="pri">Copiar código do save</button><div id="sExpMsg" class="dim" style="margin-top:6px"></div><textarea id="sExpT" readonly rows="3" style="display:none;width:100%;margin-top:6px;font-size:12px"></textarea>
  <h3 style="margin-top:14px">Trazer progresso</h3><p class="dim">Cole aqui um código copiado de outro lugar.</p>
  <textarea id="sImpT" rows="3" style="width:100%;font-size:16px" placeholder="Cole o código aqui"></textarea>
  <div style="margin-top:6px"><button id="sImp">Carregar este save</button></div><div id="sImpMsg" class="dim" style="margin-top:6px"></div>`;
}
function bindSavePanel(after) {
  const em = $('sExpMsg'), it = $('sImpT'), im = $('sImpMsg');
  $('sExp').onclick = async () => {
    const code = await exportSave(); if (!code) { em.textContent = 'Ainda não tem progresso salvo neste navegador.'; return; }
    const t = $('sExpT'); t.value = code; t.style.display = 'block';
    let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { }
    if (!ok) { t.focus(); t.select(); }
    em.textContent = ok ? 'Código copiado. Agora é só colar no outro lugar, em Trazer progresso.' : 'Não deu pra copiar sozinho. Segure o dedo no texto abaixo e copie.';
  };
  $('sImp').onclick = async () => {
    let raw; try { raw = await decodeSave(it.value); } catch (e) { im.textContent = e.message === 'old' ? 'Este navegador é antigo demais pra ler esse código.' : 'Esse código não parece um save da Vazante. Confira se colou ele inteiro.'; return; }
    im.innerHTML = '<b>Isso troca o progresso deste aparelho pelo do código.</b> <button id="sYes" class="pri">Trocar</button> <button id="sNo">Cancelar</button>';
    $('sNo').onclick = () => { im.textContent = ''; };
    $('sYes').onclick = () => { try { localStorage.setItem(SAVE_KEY, raw); } catch (e) { im.textContent = 'Este navegador não deixou guardar o save.'; return; } toTitle(); $('bCont').click(); };
  };
}
function buildWorld() { MAPS = { costa: buildCosta(), leito: buildLeito() }; for (const k in MAPS) prerender(MAPS[k]); }

// ================= UI =================
const UI = {
  dq: [], cur: null, sel: 0, menuTab: 'ficha', forgeSlot: 0, forgeDraft: null, nearFire: null, toastN: 0,
  toast(s, kind) {
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = s; $('toasts').appendChild(el);
    const kids = $('toasts').children; while (kids.length > 4) kids[0].remove();
    setTimeout(() => el.remove(), kind === 'tip' ? 7000 : kind === 'region' ? 2600 : 3600);
  },
  tip(s) { this.toast(s, 'tip'); },
  prompt(s) { const p = $('prompt'); if (s) { p.style.display = 'block'; p.textContent = (UI.touchOn ? '' : '[E] ') + s; } else p.style.display = 'none'; if (UI.touchOn) { const b = $('useBtn'); b.classList.toggle('hot', !!s); const l = s ? s.slice(0, 22) : 'Falar / Pegar'; if (b.textContent !== l) b.textContent = l; } },
  bossBar(on) { $('boss').style.display = on ? 'block' : 'none'; },
  fade(cb) { const f = $('fade'); f.style.opacity = 1; G.mode = 'fade'; setTimeout(() => { cb(); G.mode = 'play'; f.style.opacity = 0; }, 380); },
  // ----- HUD -----
  hudT: 0,
  hud(dt) {
    if (!G || !P) return; this.hudT -= dt;
    const mh = stat('maxhp'), setW = (id, v) => { v = Math.round(Math.max(0, Math.min(100, v))); if (this['_w' + id] !== v) { this['_w' + id] = v; $(id).style.width = v + '%'; } };
    setW('hpB', P.hp / mh * 100); setW('stB', P.st / stat('st') * 100);
    if (G.mode === 'play') { const b = ENTS.find(e => e.def.boss && !e.dead && !e.sleep); if (b) setW('bossB', b.hp / b.maxhp * 100); }
    const setH = (id, s) => { if (this['_h' + id] !== s) { this['_h' + id] = s; $(id).innerHTML = s; } }, setT = (id, s) => { const el = $(id); if (el.textContent !== s) el.textContent = s; };
    if (this.hudT > 0) return; this.hudT = 0.15;
    setT('hpT', `${Math.max(0, Math.ceil(P.hp))}/${mh}`);
    setT('mareT', G.mare.toFixed(1) + '/10');
    const mb = $('mareB'); if (!mb.children.length) for (let i = 0; i < 10; i++) { const b = document.createElement('b'); if (i === 2 || i === 5 || i === 8) b.className = 'th'; b.appendChild(document.createElement('i')); mb.appendChild(b); }
    for (let i = 0; i < 10; i++) { const v = Math.round(Math.max(0, Math.min(1, G.mare - i)) * 100) + '%', s = mb.children[i].firstChild.style; if (s.height !== v) s.height = v; }
    let inv = `<span>Atadura ${G.inv.atadura}</span><span>Óleo ${G.inv.oleo}</span><span>Sucata ${G.inv.sucata}</span><span>Comida ${G.inv.mant}</span>`;
    if (G.flags.refugio && G.ref.jobs) inv += `<span>Refúgio ${G.ref.pessoas}/${refCap()}</span>`;
    if (M.dark) inv += `<span style="color:${G.lamp > 0 ? '#e0b24a' : '#c8433a'}">Lanterna ${Math.ceil(G.lamp)}%</span>`;
    setH('inv', inv);
    setT('obj', objective());
    const f = G.time / DAY; const per = M.dark ? 'sem céu' : f < 0.16 || f > 0.76 ? 'noite' : f < 0.3 ? 'manhã' : f < 0.6 ? 'tarde' : 'entardecer';
    setT('clock', `Dia ${G.day} · ${per}${storm.on && !M.dark ? ' · tempestade de sal' : ''}`);
    setT('hidden', P.hidden ? 'Escondido no mato' : '');
    if (UI.touchOn) { for (let i = 0; i < 3; i++) { const b = document.querySelector(`#tbtns [data-b=t${i + 1}]`), t = G.techs[i]; const lbl = t ? t.name.slice(0, 12) : 'Eco ' + (i + 1); if (b.textContent !== lbl) b.textContent = lbl; b.classList.toggle('off', !t || P.techCd[i] > 0); } const od = M.dark ? '' : 'none'; if ($('oilBtn').style.display !== od) $('oilBtn').style.display = od; }
    setH('techs', [0, 1, 2].map(i => { const t = G.techs[i]; return `<div class="tech ${t && P.techCd[i] > 0 ? 'cd' : ''}"><span class="k">${i + 1}</span> ${t ? esc(t.name) + ' <span class="dim">V' + t.ver.toFixed(1) + '</span>' : '<span class="dim">vazio</span>'}</div>`; }).join(''));
  },
  // ----- CONVERSA -----
  dialog(steps, onDone) {
    if (!steps || !steps.length) return;
    this.dq = steps.slice(); this.onDone = onDone; G.mode = 'dialog'; UI.prompt(''); this.next();
  },
  next() {
    let s = this.dq.shift();
    while (typeof s === 'function') s = s();
    if (!s) { this.closeDialog(); return; }
    this.cur = s; this.sel = 0; const d = $('dlg'); d.classList.add('on'); d.classList.toggle('aud', !!s.audience); d.classList.toggle('narr', !!s.narr);
    $('dlgW').textContent = s.who || ''; $('dlgT').textContent = s.text || '';
    const pc = $('dlgP'); pc.style.display = s.look ? 'block' : 'none';
    if (s.look) { const o = Object.assign({}, s.p || {}); if (s.me && memLost('rosto')) o.forgotten = true; if (s.me && G.scars.includes('rosto')) o.scar = true; pc.getContext('2d').drawImage(portrait(s.look, o), 0, 0); }
    if (s.audience) $('audI').style.cssText = G.trust.arquivo >= 0 ? `left:50%;width:${G.trust.arquivo * 10}%` : `left:${50 + G.trust.arquivo * 10}%;width:${-G.trust.arquivo * 10}%`;
    const c = $('dlgC'); c.innerHTML = '';
    if (s.choices) {
      $('dlgM').style.display = 'none';
      s.choices.forEach((ch, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}. ${ch.t}`; b.disabled = !!ch.off; b.onclick = () => this.pick(i); c.appendChild(b); });
      this.sel = s.choices.findIndex(ch => !ch.off); this.markSel();
    } else $('dlgM').style.display = 'block';
  },
  markSel() { const bs = $('dlgC').children; for (let i = 0; i < bs.length; i++) bs[i].classList.toggle('sel', i === this.sel); },
  pick(i) {
    const ch = this.cur.choices[i]; if (!ch || ch.off) return; SFX.pick();
    const more = ch.f ? ch.f() : null; if (more && more.length) this.dq = more.concat(this.dq);
    if (G.mode === 'dialog') this.next();
  },
  closeDialog() { $('dlg').classList.remove('on'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); this.cur = null; if (G.mode === 'dialog') G.mode = 'play'; const cb = this.onDone; this.onDone = null; if (cb) cb(); },
  // ----- MEMÓRIA -----
  memory(title, text, fx, cb) {
    G.mode = 'memory'; SFX.forget();
    this.panel(`<div class="mem"><h3>${esc(title)}</h3><p class="memtxt">${esc(text)}</p><p style="color:var(--eco)">${esc(fx)}</p></div><div style="text-align:right"><button class="pri" id="mOk">Continuar</button></div>`);
    $('mOk').onclick = () => { this.closePanel(); G.mode = 'play'; if (cb) cb(); }; $('mOk').focus();
  },
  forget(m, th) {
    const prev = G.mode; G.mode = 'memory'; SFX.forget();
    this.panel(`<div class="mem"><h3>A Maré Interior chegou a ${th}</h3><p class="memtxt">O Eco enche você e leva alguma coisa embora.</p><p class="memtxt">Você esqueceu: <b>${esc(m.t)}</b>.</p><p class="dim">${esc(m.fx)}</p><p class="dim">Quanto mais Eco você usa, menos de você sobra. Em 10, você deixa de ser você.</p></div><div style="text-align:right"><button class="pri" id="mOk">Continuar</button></div>`);
    $('mOk').onclick = () => { this.closePanel(); G.mode = prev === 'memory' ? 'play' : prev; }; $('mOk').focus();
  },
  panel(html) { $('pnlBox').innerHTML = html; $('pnl').classList.add('on'); },
  closePanel() { $('pnl').classList.remove('on'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); },
  // ----- FOGUEIRA -----
  campfire(o) {
    G.mode = 'menu'; this.nearFire = o; const atRef = o.id === 'fogo_refugio';
    this.panel(`<h2>${esc(o.camp)}</h2><p class="dim">O fogo estala. Aqui você descansa, salva o jogo e forja técnicas.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" id="cRest">Descansar até de manhã</button><button id="cForge">Forjar técnicas</button><button id="cMenu">Ficha e mapa</button><button id="cOut">Sair</button></div>
      <p class="dim" style="margin-top:10px">${atRef ? `Se o Refúgio estiver sem comida, você dorme com fome (tem ${G.ref.mant}). ` : ''}Descansar cura, baixa a Maré Interior em 1, salva o jogo e faz os inimigos voltarem.</p>`);
    $('cRest').onclick = () => this.rest(o); $('cForge').onclick = () => { this.menuTab = 'forja'; this.openMenu(true); }; $('cMenu').onclick = () => { this.menuTab = 'ficha'; this.openMenu(true); }; $('cOut').onclick = () => { this.closePanel(); G.mode = 'play'; this.nearFire = null; };
    $('cRest').focus();
  },
  rest(o) {
    const atRef = o.id === 'fogo_refugio'; let heal = 1;
    if (atRef) { if (G.ref.mant > 0 || bl('enfermaria')) { } else { heal = 0.6; this.toast('Não havia comida no Refúgio. Você dormiu com fome.', 'bad'); } }
    if (G.time > DAY * 0.25) advanceDay(); G.time = DAY * 0.25;
    P.hp = Math.max(P.hp, Math.ceil(stat('maxhp') * heal)); P.st = stat('st'); P.scarredRest = false; G.mare = Math.max(0, G.mare - 1);
    G.lastCamp = { map: G.mapName, x: o.x, y: o.y + 1 };
    if (G.flags.cacadores_noite && G.ref.defesa >= 5) { G.flags.cacadores_noite = false; this.toast('A defesa do Refúgio espantou os caçadores.', 'good'); }
    spawnEnemies(); const ok = saveGame(); this.closePanel(); G.mode = 'play'; this.nearFire = null;
    this.toast(`Dia ${G.day}. Você acorda descansado.${ok ? ' Jogo salvo.' : ' (Não deu para salvar neste navegador.)'}`, 'good');
  },
  // ----- MENU -----
  openMenu(fromFire) {
    if (!fromFire) { this.nearFire = M.objs.find(o => o.kind === 'fire' && Math.hypot(o.x * 16 + 8 - P.x, o.y * 16 + 8 - P.y) < 48) || null; }
    G.mode = 'menu'; this.renderMenu();
  },
  closeMenu() { this.closePanel(); G.mode = 'play'; this.forgeDraft = null; },
  renderMenu() {
    const tabs = [['ficha', 'Ficha'], ['mapa', 'Mapa'], ['diario', 'Diário'], ['refugio', 'Refúgio'], ['forja', 'Forja'], ['ajuda', 'Como jogar'], ['save', 'Progresso'], ['controles', 'Controles']];
    let body = '';
    try { body = this['tab_' + this.menuTab](); } catch (e) { body = '<p>Erro ao abrir.</p>'; console.error(e); }
    this.panel(`<div class="tabs">${tabs.map(([k, n]) => `<button data-t="${k}" class="${this.menuTab === k ? 'on' : ''}">${n}</button>`).join('')}<button id="mClose" style="margin-left:auto">Fechar (Esc)</button></div><div id="tabBody">${body}</div>`);
    for (const b of $('pnlBox').querySelectorAll('[data-t]')) b.onclick = () => { this.menuTab = b.dataset.t; this.forgeDraft = null; this.renderMenu(); };
    $('mClose').onclick = () => this.closeMenu();
    if (this.menuTab === 'mapa') this.drawMap();
    if (this.menuTab === 'forja') this.bindForge();
    if (this.menuTab === 'refugio') this.bindRefugio();
    if (this.menuTab === 'save') bindSavePanel();
    if (this.menuTab === 'ajuda' && this.bindAjuda) this.bindAjuda();
  },
  tab_ficha() {
    const o = ORIGINS[G.origin], a = G.attrs; const names = { for: 'Força', agi: 'Agilidade', vig: 'Vigor', men: 'Mente', pre: 'Presença', eco: 'Eco' };
    const sk = { luta: 'Luta', esquiva: 'Esquiva', eco: 'Eco' };
    const pc = portrait(G.look, { forgotten: memLost('rosto'), scar: G.scars.includes('rosto') }).toDataURL();
    return `<div class="grid2"><div><div style="display:flex;gap:12px;align-items:center;margin-bottom:8px"><img src="${pc}" width="72" height="72" style="image-rendering:pixelated;border:2px solid var(--line)"><div><h3>${memLost('rosto') ? 'Rosto esquecido' : 'Retornado'}</h3><div class="dim">Corpo de: ${esc(o.name)}</div><div class="dim">Problema: ${esc(o.bad)}</div></div></div>
      ${Object.keys(names).map(k => `<div class="kv"><span>${names[k]}</span><span>${'■'.repeat(a[k])}${'□'.repeat(Math.max(0, 5 - a[k]))}</span></div>`).join('')}
      <h3 style="margin-top:12px">Perícias (crescem com o uso)</h3>${Object.keys(sk).map(k => `<div class="kv"><span>${sk[k]}</span><span>nível ${skillLv(k)}</span></div>`).join('')}
      <div class="kv"><span>Dano do golpe</span><span>${stat('dmg')}</span></div><div class="kv"><span>Vida máxima</span><span>${stat('maxhp')}</span></div></div>
      <div><h3>Cicatrizes</h3>${G.scars.length ? '<ul>' + G.scars.map(id => { const s = SCARS.find(x => x.id === id); return `<li>${esc(s.name)} <span class="dim">(${esc(s.fx)})</span></li>`; }).join('') + '</ul>' : '<p class="dim">Nenhuma ainda. Ferimentos graves deixam marca no corpo.</p>'}
      <h3 style="margin-top:12px">Memórias recuperadas (${G.mems.length}/6)</h3>${G.mems.length ? '<ul>' + G.mems.map(m => `<li>${esc(MEMS[m].title.replace('Fragmento de memória: ', ''))}</li>`).join('') + '</ul>' : '<p class="dim">Nenhuma.</p>'}
      <h3 style="margin-top:12px">O que você esqueceu</h3>${G.lostMem.length ? '<ul>' + G.lostMem.map(id => `<li>${esc((MY_MEMS.find(m => m.id === id) || { t: 'Uma porta de ferro debaixo do mar' }).t)}</li>`).join('') + '</ul>' : '<p class="dim">Nada. Por enquanto.</p>'}
      <h3 style="margin-top:12px">Marcas</h3>${G.marks.length ? '<ul>' + G.marks.map(m => `<li>${esc(m)}</li>`).join('') + '</ul>' : '<p class="dim">Grandes decisões deixam marcas que o mundo lembra.</p>'}
      <h3 style="margin-top:12px">Confiança das facções</h3>${this.trustBars()}</div></div>`;
  },
  trustBars() { const n = { imperio: 'Império de Varkhal', mare: 'Maré Branca', contrab: 'Contrabandistas', arquivo: 'O Arquivo (Caelis)' }; return Object.keys(n).map(k => { const v = G.trust[k]; return `<div style="margin:6px 0"><div class="kv" style="border:0"><span>${n[k]}</span><span>${v > 0 ? '+' : ''}${v}</span></div><div class="tbar"><u></u><i style="${v >= 0 ? `left:50%;width:${v * 10}%` : `left:${50 + v * 10}%;width:${-v * 10}%`};background:${v >= 0 ? '#2ec4d6' : '#c8433a'}"></i></div></div>`; }).join(''); },
  tab_mapa() { return `<p class="dim">${esc(M.title)}. O mapa só se desenha onde você já passou.</p><canvas id="mapcv"></canvas>`; },
  drawMap() {
    const c = $('mapcv'), m = M, s = 4; c.width = m.w * s; c.height = m.h * s; const g = c.getContext('2d');
    const col = { [T.SAND]: '#b9a880', [T.PATH]: '#d8c8a0', [T.SALT]: '#e6e2d6', [T.GRASS]: '#7d7444', [T.ROCK]: '#544d42', [T.CLIFF]: '#3b362e', [T.VOID]: '#05070a', [T.BOAT]: '#7a5636', [T.PLANK]: '#9a7046', [T.TENT]: '#8a7a62', [T.GRAVE]: '#6a5c48', [T.BONES]: '#c4b285', [T.TOWER]: '#8a8070', [T.WALL]: '#5a6068', [T.GATE]: '#7a2e2e', [T.ROPE]: '#e0b24a', [T.MUD]: '#2f2d2b', [T.CORAL]: '#6e5f58', [T.WATER]: '#1f4a5a', [T.RUINF]: '#2a5552', [T.RUINW]: '#4f8f88', [T.DOOR]: '#5ff6ff', [T.GLYPH]: '#5ff6ff' };
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.seen[y * m.w + x]) { g.fillStyle = col[m.t[y * m.w + x]] || '#444'; g.fillRect(x * s, y * s, s, s); }
    const labels = m.name === 'costa' ? [[37, 60, 'Refúgio', G.flags.refugio], [14, 78, 'Vala'], [61, 30, 'Vila Seca'], [35, 12, 'Guarnição'], [108, 36, 'Torre'], [92, 62, 'Salinas'], [116, 49, 'Corda']] : [[6, 38, 'Acampamento'], [34, 34, 'Praça'], [64, 34, 'Comporta']];
    g.font = 'bold 14px monospace'; g.textAlign = 'center';
    for (const [x, y, t] of labels) if (m.seen[y * m.w + x]) { g.fillStyle = '#000'; g.fillText(t, x * s + 1, y * s - 5); g.fillStyle = '#f4f1e8'; g.fillText(t, x * s, y * s - 6); }
    g.fillStyle = '#5ff6ff'; g.fillRect(P.x / 16 * s - 4, P.y / 16 * s - 4, 8, 8); g.fillStyle = '#000'; g.fillRect(P.x / 16 * s - 1, P.y / 16 * s - 1, 2, 2);
  },
  tab_diario() {
    const d = G.diary.slice().reverse();
    return `<h3>Diário</h3><p class="dim">Ninguém marca o caminho pra você. O que as pessoas contam fica anotado aqui.</p>${d.length ? '<ul>' + d.map(e => `<li><span class="dim">Dia ${e.day}:</span> ${e.obj ? '<b>' + esc(e.t) + '</b>' : esc(e.t)}</li>`).join('') + '</ul>' : '<p class="dim">Vazio.</p>'}`;
  },
  tab_refugio() {
    if (!G.flags.refugio) return '<p class="dim">Você ainda não tem um lugar pra chamar de seu. Dizem que sobe fumaça a nordeste da vala.</p>';
    refEnsure(); const r = G.ref, j = r.jobs; const f = refFase(); const near = this.nearFire && this.nearFire.id === 'fogo_refugio';
    const lo = v => v >= 2 ? 'leal' : v >= 0 ? 'neutro' : v >= -1 ? 'desconfiado' : 'pode recusar ordens';
    const nx = FASES[f + 1]; const free = workers() - jobSum();
    const eat = Math.ceil(r.pessoas / (f >= 2 ? 4 : 3)), food = jb('comida') + bl('varal');
    let h = `<div class="rhead"><div><small>Fase</small><b>${FASES[f].name}</b></div><div><small>Pessoas</small><b>${r.pessoas}/${refCap()}</b></div><div><small>Comida</small><b>${r.mant}</b><small>${food - eat >= 0 ? '+' : ''}${food - eat} por dia</small></div><div><small>Defesa</small><b>${refDef()}</b></div><div><small>Estoque</small><b>${r.stock.sucata}</b><small>sucata · ${r.stock.atadura} ataduras</small></div></div>`;
    h += `<p class="dim">${nx ? `Próxima fase: <b style="color:var(--ink)">${nx.name}</b>, com ${nx.need}. Ganha: ${nx.perk}.` : 'O Refúgio chegou à fase máxima desta versão.'} Caçadores atacam a cada 4 dias: mantenha a defesa alta.</p>`;
    if (near) h += `<div class="row"><button id="rGive" ${G.inv.sucata + G.inv.mant ? '' : 'disabled'}>Guardar ${G.inv.sucata} sucata e ${G.inv.mant} comida</button><button id="rTake" ${r.stock.sucata + r.stock.atadura ? '' : 'disabled'}>Pegar do estoque</button></div>`;
    else h += '<p class="dim">Para guardar ou pegar coisas do estoque, vá até a fogueira do Refúgio. Construir e mudar funções dá pra fazer de qualquer lugar.</p>';
    h += `<h3>Funções <span class="dim" style="font-size:14px">${free > 0 ? free + ' sem função' : 'todos trabalhando'}</span></h3>`;
    h += Object.keys(JOBS).map(k => `<div class="jrow"><span><b>${JOBS[k].name}</b> <span class="dim">${JOBS[k].fx}</span></span><span class="pm"><button data-j="${k}" data-d="-1" ${j[k] ? '' : 'disabled'}>−</button><em>${j[k]}${r.vet && r.vet[k] ? '+' + r.vet[k] : ''}</em><button data-j="${k}" data-d="1" ${free > 0 ? '' : 'disabled'}>+</button></span></div>`).join('');
    h += `<h3 style="margin-top:12px">Construções <span class="dim" style="font-size:14px">sucata: ${sucataTotal()}</span></h3>`;
    h += Object.keys(BUILDS).map(k => { const b = BUILDS[k], lv = bl(k), c = b.cost[lv]; return `<div class="jrow"><span><b>${b.name}</b>${b.max > 1 ? ` <span class="dim">nível ${lv}/${b.max}</span>` : lv ? ' <span class="dim">feita</span>' : ''}<br><span class="dim">${b.fx}</span></span>${lv < b.max ? `<button data-b="${k}" ${sucataTotal() >= c ? '' : 'disabled'}>Construir · ${c}</button>` : '<span class="dim">pronto</span>'}</div>`; }).join('');
    h += '<h3 style="margin-top:12px">Escolta</h3>';
    h += r.escort ? `<div class="jrow"><span>${esc(r.escort.name)} anda com você e luta do seu lado.</span><button id="rEscBack">Mandar de volta</button></div>` : `<div class="jrow"><span class="dim">Leve um guarda pra lutar ao seu lado. Ele sai da defesa do Refúgio enquanto estiver com você.</span><button id="rEsc" ${j.guarda ? '' : 'disabled'}>Levar um guarda</button></div>`;
    h += '<h3 style="margin-top:12px">Como juntar gente</h3><ul class="dim"><li>Gente perdida aparece pela costa todo dia. Fale com ela.</li><li>Gaspar, na Vila Seca, contrata gente por sucata.</li><li>Há pessoas em perigo pela costa que você pode resgatar.</li></ul>';
    h += `<h3 style="margin-top:12px">Conselho</h3>${G.flags.ivo_expulso ? '<div class="kv"><span>Ivo Sarrant</span><span>expulso</span></div>' : `<div class="kv"><span>${esc(councilName('ivo') === '???' ? '??? (você esqueceu o nome)' : 'Ivo Sarrant')}</span><span>${lo(G.council.ivo)} (${G.council.ivo})</span></div>`}<div class="kv"><span>Velha Odila</span><span>${lo(G.council.odila)} (${G.council.odila})</span></div>`;
    h += `<h3 style="margin-top:12px">Moradores</h3><p class="dim">Ivo, Odila e mais ${Math.max(0, r.pessoas - 2 - r.survivors.length)} do começo.${r.survivors.length ? ' Chegaram: ' + r.survivors.map(s => esc(s.name) + (s.job ? ` (${JOBS[s.job].one})` : '')).join(', ') + '.' : ''}</p>`;
    return h;
  },
  bindRefugio() {
    const box = $('pnlBox'), r = G.ref;
    const g = $('rGive'); if (g) g.onclick = () => { r.stock.sucata += G.inv.sucata; r.mant += G.inv.mant; G.inv.sucata = 0; G.inv.mant = 0; SFX.pick(); this.renderMenu(); };
    const t = $('rTake'); if (t) t.onclick = () => { G.inv.sucata += r.stock.sucata; G.inv.atadura += r.stock.atadura; r.stock.sucata = 0; r.stock.atadura = 0; SFX.pick(); this.renderMenu(); };
    for (const b of box.querySelectorAll('[data-j]')) b.onclick = () => { const k = b.dataset.j, d = +b.dataset.d; if (d > 0 && workers() - jobSum() <= 0) return; r.jobs[k] = Math.max(0, r.jobs[k] + d); SFX.pick(); checkFase(); this.renderMenu(); };
    for (const b of box.querySelectorAll('#tabBody [data-b]')) b.onclick = () => { const k = b.dataset.b, lv = bl(k), c = BUILDS[k].cost[lv]; if (lv >= BUILDS[k].max || sucataTotal() < c) return; spendSucata(c); r.builds[k] = lv + 1; SFX.mark(); this.toast(`${BUILDS[k].name} construída. ${BUILDS[k].fx}.`, 'good'); if (k === 'torre') spawnErrantes(); checkFase(); this.renderMenu(); };
    const e = $('rEsc'); if (e) e.onclick = () => { if (!r.jobs.guarda) return; r.jobs.guarda--; const g2 = r.survivors.find(s => s.job === 'guarda'); r.escort = g2 ? { name: g2.name, look: g2.look } : (!G.flags.ivo_expulso ? { name: 'Ivo Sarrant', look: 'ivo' } : { name: 'Guarda do Refúgio', look: 'aldeao' }); escortSpawn(); fixJobs(); this.toast(`${r.escort.name} vai com você.`, 'good'); this.renderMenu(); };
    const eb = $('rEscBack'); if (eb) eb.onclick = () => { r.escort = null; ESC = null; if (workers() - jobSum() > 0) r.jobs.guarda++; this.toast('A escolta voltou ao Refúgio.'); this.renderMenu(); };
  },
  tab_save() { return savePanelHTML(); },
  tab_controles() {
    return (UI.touchOn ? `<h3>No celular</h3><ul><li>Bolinha da esquerda: andar. Empurre até a borda pra correr (ela acende em ciano).</li><li>Correr, embaixo à direita: liga e desliga a corrida sem precisar segurar.</li><li>Correr gasta fôlego. Se acabar, você anda até recuperar um pouco.</li><li>Atacar: segure para continuar batendo. A mira vai sozinha no inimigo mais perto.</li><li>Bloquear: segure. Solte e aperte de novo bem na hora do golpe para aparar.</li><li>Rolar: esquiva rápida, gasta fôlego.</li><li>Os três botões de cima são suas técnicas de Eco.</li><li>O botão comprido acende quando dá pra falar ou pegar alguma coisa.</li><li>A setinha ciano mostra o próximo objetivo. O ponto de exclamação amarelo marca gente que dá pra recrutar.</li></ul><p class="dim">Funciona em pé e deitado.</p>` : '') + `<div class="grid2"><div><h3>Teclado e mouse</h3>
      <div class="kv"><span>Andar</span><span>WASD ou setas</span></div><div class="kv"><span>Correr</span><span>Shift</span></div><div class="kv"><span>Rolar (esquiva)</span><span>Espaço</span></div>
      <div class="kv"><span>Atacar</span><span>J ou clique</span></div><div class="kv"><span>Bloquear (segurar)</span><span>K ou botão direito</span></div><div class="kv"><span>Técnicas de Eco</span><span>1, 2, 3</span></div>
      <div class="kv"><span>Falar / pegar</span><span>E</span></div><div class="kv"><span>Atadura</span><span>H</span></div><div class="kv"><span>Encher lanterna</span><span>L</span></div><div class="kv"><span>Menu</span><span>Tab ou M</span></div><div class="kv"><span>Som liga/desliga</span><span>N</span></div></div>
      <div><h3>Dicas</h3><ul><li>Bloquear bem na hora do golpe (logo que o inimigo pisca) apara e atordoa.</li><li>No mato alto você fica escondido e os caçadores te veem de mais perto.</li><li>O mouse mira golpes e técnicas.</li><li>Ferimento não some sozinho: descanse numa fogueira ou use atadura.</li><li>Controle de videogame também funciona.</li></ul>
      <p style="margin-top:10px"><button id="bSnd">${'Som: ligar/desligar'}</button></p></div></div>`;
  },
  // ----- FORJA -----
  unlockedForms() { const f = []; if (G.flags.eco_desperto) f.push('agulha'); if (G.mems.includes('pier')) f.push('escudo'); if (G.mems.includes('ruina')) f.push('espinhos'); return f; },
  tab_forja() {
    if (!G.flags.eco_desperto) return '<p class="dim">Você ainda não despertou o Eco.</p>';
    if (!this.nearFire) return '<h3>Forja de Técnicas do Eco</h3><p>Você só consegue forjar perto de uma fogueira de acampamento.</p>' + this.techList(false);
    const slot = this.forgeSlot; const base = G.techs[slot];
    if (!this.forgeDraft) this.forgeDraft = base ? Object.assign({}, base) : { name: '', form: this.unlockedForms()[0], alc: 3, forca: 3, custo: 2, carga: 2, uses: 0, ver: 0.1 };
    const t = this.forgeDraft; const forms = this.unlockedForms();
    return `<h3>Forja de Técnicas do Eco</h3><p class="dim">Junte uma forma com ajustes, dê um nome e use. A técnica sobe de versão com o uso. Pedir mais do que o seu Eco aguenta deixa a técnica instável.</p>
      <div class="slots">${[0, 1, 2].map(i => `<button data-s="${i}" class="${i === slot ? 'on' : ''}">Espaço ${i + 1}: ${G.techs[i] ? esc(G.techs[i].name) : 'vazio'}</button>`).join('')}</div>
      <div class="grid2"><div>
        <div class="forms">${Object.keys(FORMS).map(k => `<button data-f="${k}" class="${t.form === k ? 'on' : ''}" ${forms.includes(k) ? '' : 'disabled'}>${FORMS[k].name}${forms.includes(k) ? '' : ' (memória perdida)'}</button>`).join('')}</div>
        <p class="dim" style="margin-top:6px">${esc(FORMS[t.form].desc)}</p>
        <label>Nome<input type="text" id="fName" maxlength="24" value="${esc(t.name)}" placeholder="${FORMS[t.form].name} de ..."></label>
        ${[['alc', 'Alcance'], ['forca', 'Força'], ['custo', 'Custo'], ['carga', 'Carga']].map(([k, n]) => `<div class="slider"><span>${n}</span><input type="range" min="1" max="5" step="1" id="f_${k}" value="${t[k]}"><b>${t[k]}</b></div>`).join('')}
        <p class="dim" style="font-size:14px">Custo alto gasta mais Maré, mas deixa a técnica estável. Carga alta demora mais para soltar, mas também estabiliza.</p>
      </div><div id="fPrev">${this.forgePreview(t)}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="pri" id="fSave">Forjar no espaço ${slot + 1}</button>${base ? '<button id="fDel">Apagar técnica</button>' : ''}</div>`;
  },
  techList() { return G.techs.length ? '<ul>' + G.techs.map((t, i) => `<li>${i + 1}. ${esc(t.name)} V${t.ver.toFixed(1)} <span class="dim">(${FORMS[t.form].name}, alcance ${t.alc}, força ${t.forca})</span></li>`).join('') + '</ul>' : ''; },
  forgePreview(t) {
    const L = techLimit(t), D = techDemand(t), fail = techFail(t), vm = 1 + (t.ver - 0.1) * 0.6;
    let eff = '';
    if (t.form === 'agulha') eff = `Dano ${((1.5 + t.forca * 1.4) * vm).toFixed(1)} · alcance ${Math.round((0.25 + t.alc * 0.12) * 200 / 16)} passos${t.forca >= 5 ? ' · atravessa inimigos' : ''}`;
    if (t.form === 'escudo') eff = `Segura ${((2 + t.forca * 2) * vm).toFixed(0)} de dano · dura ${(1.6 + t.alc * 0.6).toFixed(1)}s`;
    if (t.form === 'espinhos') eff = `Dano ${((1 + t.forca * 1.1) * vm).toFixed(1)} · raio ${Math.round((16 + t.alc * 7) / 16 * 10) / 10} passos`;
    const pct = Math.min(100, D / Math.max(1, L) * 100);
    return `<div class="kv"><span>Efeito</span><span>${eff}</span></div><div class="kv"><span>Maré por uso</span><span>+${techMare(t).toFixed(2)}</span></div><div class="kv"><span>Tempo de carga</span><span>${(0.08 + t.carga * 0.1).toFixed(2)}s</span></div><div class="kv"><span>Versão</span><span>V${t.ver.toFixed(1)} (${t.uses} usos)</span></div>
      <div style="margin-top:8px">Estabilidade: ${fail > 0 ? `<b style="color:#ff8a7a">instável, ${Math.round(fail * 100)}% de chance de falhar e te machucar</b>` : '<b style="color:#9fe0a0">estável</b>'}</div>
      <div class="stab"><i style="width:${pct}%;background:${fail > 0 ? '#c8433a' : '#2ec4d6'}"></i></div><p class="dim" style="font-size:13px">Pedido ${D.toFixed(1)} de ${L.toFixed(1)} que o seu Eco aguenta.</p>`;
  },
  bindForge() {
    const box = $('pnlBox'); const t = this.forgeDraft; if (!t) return;
    for (const b of box.querySelectorAll('[data-s]')) b.onclick = () => { this.forgeSlot = +b.dataset.s; this.forgeDraft = null; this.renderMenu(); };
    for (const b of box.querySelectorAll('[data-f]')) b.onclick = () => { if (t.form !== b.dataset.f) { t.form = b.dataset.f; t.uses = 0; t.ver = 0.1; } this.renderMenu(); };
    for (const k of ['alc', 'forca', 'custo', 'carga']) { const inp = $('f_' + k); if (!inp) continue; inp.oninput = () => { t[k] = +inp.value; inp.nextElementSibling.textContent = inp.value; $('fPrev').innerHTML = this.forgePreview(t); }; }
    const nm = $('fName'); if (nm) nm.oninput = () => { t.name = nm.value; };
    const sv = $('fSave'); if (sv) sv.onclick = () => { if (!t.name.trim()) t.name = FORMS[t.form].name; const old = G.techs[this.forgeSlot]; if (old && old.form === t.form) { t.uses = old.uses; t.ver = old.ver; } G.techs[this.forgeSlot] = Object.assign({}, t); for (let i = 0; i < 3; i++) if (G.techs[i] === undefined) G.techs[i] = null; G.techs = G.techs.slice(0, 3); this.toast(`Técnica forjada: ${t.name} V${t.ver.toFixed(1)}`, 'good'); SFX.eco(); this.forgeDraft = null; this.renderMenu(); };
    const dl = $('fDel'); if (dl) dl.onclick = () => { G.techs[this.forgeSlot] = null; this.forgeDraft = null; this.renderMenu(); };
  },
  // ----- RELATÓRIO -----
  report() {
    G.mode = 'report'; const n = { imperio: 'Império', mare: 'Maré Branca', contrab: 'Contrabandistas', arquivo: 'Arquivo' };
    this.panel(`<h2>Relatório de Capítulo · Capítulo 1: O despertar</h2>
      <div class="rep"><div><small>Dia</small><b>${G.day}</b></div><div><small>Vitalidade</small><b>${Math.ceil(P.hp)}/${stat('maxhp')}</b></div><div><small>Maré Interior</small><b>${G.mare.toFixed(1)}/10</b></div><div><small>Refúgio</small><b>${G.ref.pessoas} pessoas</b><small>defesa ${G.ref.defesa} · comida ${G.ref.mant}</small></div><div><small>Memórias</small><b>${G.mems.length}/6</b><small>${G.lostMem.length} esquecidas</small></div><div><small>Mortes</small><b>${G.stats.deaths}</b><small>${G.stats.kills} inimigos caídos</small></div></div>
      <div class="grid2"><div><h3>Técnicas</h3>${this.techList() || '<p class="dim">Nenhuma.</p>'}<h3 style="margin-top:10px">Cicatrizes</h3>${G.scars.length ? '<ul>' + G.scars.map(id => `<li>${esc(SCARS.find(s => s.id === id).name)}</li>`).join('') + '</ul>' : '<p class="dim">Nenhuma.</p>'}
        <h3 style="margin-top:10px">O Guardião aprendeu</h3><p>${G.learned.length ? G.learned.map(k => ADAPT_NAMES[k]).join(' e ') : 'Nada. Você variou bem.'}</p></div>
        <div><h3>Confiança</h3>${Object.keys(n).map(k => `<div class="kv"><span>${n[k]}</span><span>${G.trust[k] > 0 ? '+' : ''}${G.trust[k]}</span></div>`).join('')}<h3 style="margin-top:10px">Marcas</h3>${G.marks.length ? '<ul>' + G.marks.map(m => `<li>${esc(m)}</li>`).join('') + '</ul>' : '<p class="dim">Nenhuma.</p>'}</div></div>
      <div class="hook"><h3>Próximo capítulo</h3><p>Você sobe a corda de manhã. A Costa de Sal está molhada. Ninguém lembra de chuva. Tomé jura que, do alto da torre, viu o brilho de água no fundo do Leito.</p><p>Na entrada do Refúgio, cravado na madeira, há um anzol de osso. Amarrado nele, um bilhete com a sua letra antiga:</p><p class="memtxt" style="color:#5ff6ff">"Não lembre. Por favor. Não de novo."</p></div>
      <p class="dim" style="margin-top:10px">Fim da primeira versão jogável. Você pode continuar explorando a Costa e o Leito.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pri" id="rCont">Continuar explorando</button><button id="rTitle">Voltar ao título</button></div>`);
    G.flags.capitulo1 = true; addMark('Terminou o Capítulo 1'); saveGameSafe();
    $('rCont').onclick = () => { this.closePanel(); G.mode = 'play'; }; $('rTitle').onclick = () => { this.closePanel(); toTitle(); };
  },
  death() {
    G.mode = 'dead';
    this.panel(`<h2>Você caiu</h2><p class="memtxt">O sal entra na sua boca. Escuro. E então, de novo, o ar.</p><p class="dim">Retornados voltam. Você acorda na última fogueira onde descansou, com metade da sucata e a Maré Interior um ponto mais alta.</p><button class="pri" id="dOk">Voltar</button>`);
    $('dOk').onclick = () => { this.closePanel(); reviveAtCamp(); }; $('dOk').focus();
  },
  ending(kind) {
    G.mode = 'ending';
    this.panel(`<h2>A maré subiu por dentro</h2><p class="memtxt">A Maré Interior chegou a 10. O corpo continua andando pela Costa de Sal, mas quem olha por esses olhos não é mais você. O Eco dos afogados encontrou uma casa nova.</p><p class="dim">Final ruim. Use menos Eco, ou descanse mais nas fogueiras para baixar a Maré.</p><div style="display:flex;gap:8px;flex-wrap:wrap">${hasSave() ? '<button class="pri" id="eLoad">Voltar ao último descanso</button>' : ''}<button id="eTitle">Voltar ao título</button></div>`);
    const l = $('eLoad'); if (l) l.onclick = () => { this.closePanel(); loadGame(); }; $('eTitle').onclick = () => { this.closePanel(); toTitle(); };
  },
  // ----- ENTRADA EM MODOS DE TELA -----
  input() {
    if (!G) return;
    if (pressed('n')) this.toast(AUDIO.toggle() ? 'Som desligado' : 'Som ligado');
    if (G.mode === 'dialog' && this.cur) {
      const ch = this.cur.choices;
      if (ch) {
        for (let i = 0; i < ch.length && i < 9; i++) if (pressed(String(i + 1))) return this.pick(i);
        if (pressed('arrowdown', 's')) { do { this.sel = (this.sel + 1) % ch.length; } while (ch[this.sel].off); this.markSel(); }
        if (pressed('arrowup', 'w')) { do { this.sel = (this.sel + ch.length - 1) % ch.length; } while (ch[this.sel].off); this.markSel(); }
        if (pressed('enter', 'e', ' ') || padP(0) || touch.btn.use === 1) this.pick(this.sel);
      } else if (pressed('enter', 'e', ' ', 'f') || mouse.lp || padP(0) || touch.btn.use === 1 || touch.btn.atk === 1) this.next();
    } else if (G.mode === 'menu') {
      if (pressed('escape', 'tab', 'm') || padP(9) || padP(1) || touch.btn.menu === 1) { if (document.activeElement && document.activeElement.tagName === 'INPUT' && !pressed('escape')) return; this.closeMenu(); }
    } else if (G.mode === 'memory' || G.mode === 'dead') {
      if ((pressed('enter') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) || padP(0)) { const b = $('mOk') || $('dOk'); if (b) b.click(); }
    }
  }
};
$('dlg').addEventListener('click', e => { if (e.target.tagName !== 'BUTTON' && UI.cur && !UI.cur.choices) UI.next(); });
$('pnlBox').addEventListener('click', e => { if (e.target.id === 'bSnd') UI.toast(AUDIO.toggle() ? 'Som desligado' : 'Som ligado'); });
function saveGameSafe() { try { saveGame(); } catch (e) { } }

// ================= TOQUE =================
(function setupTouch() {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouch) return; UI.touchOn = true; document.body.classList.add('touch'); $('dlgM').textContent = 'Toque para continuar';
  // joystick flutuante: nasce onde o dedo encosta, em qualquer ponto da metade esquerda da tela
  const stick = $('stick'), knob = $('knob'), zone = $('szone'); let sid = null, ox = 0, oy = 0, rad = 50;
  const upd = (t) => { let dx = (t.clientX - ox) / rad, dy = (t.clientY - oy) / rad; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } touch.mx = dx; touch.my = dy; const edge = Math.hypot(dx, dy) > 0.88; if (edge !== !!touch.edge) { touch.edge = edge; stick.classList.toggle('run', edge); } knob.style.left = (50 + dx * 35) + '%'; knob.style.top = (50 + dy * 35) + '%'; };
  const place = (t) => { const size = stick.offsetWidth || 120, tr = $('touch').getBoundingClientRect(); rad = size / 2; ox = Math.max(rad, Math.min(innerWidth / 2, t.clientX)); oy = Math.max(rad, Math.min(innerHeight - rad, t.clientY)); stick.style.left = (ox - tr.left - rad) + 'px'; stick.style.top = (oy - tr.top - rad) + 'px'; stick.style.bottom = 'auto'; stick.classList.add('live'); };
  zone.addEventListener('touchstart', e => { e.preventDefault(); AUDIO.unlock(); if (sid !== null) return; const t = e.changedTouches[0]; sid = t.identifier; place(t); upd(t); }, { passive: false });
  zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === sid) upd(t); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === sid) { sid = null; touch.mx = touch.my = 0; touch.edge = false; stick.classList.remove('run', 'live'); stick.style.left = stick.style.top = stick.style.bottom = ''; knob.style.left = knob.style.top = '50%'; } };
  zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  for (const b of document.querySelectorAll('#touch [data-b]')) {
    const k = b.dataset.b;
    b.addEventListener('touchstart', e => { e.preventDefault(); AUDIO.unlock(); if (k === 'block') touch.btn.block = true; else if (k === 'run') { touch.run = !touch.run; b.classList.toggle('hot', touch.run); } else touch.btn[k] = 1; b.classList.add('dn'); }, { passive: false });
    const up = e => { e.preventDefault(); b.classList.remove('dn'); if (k === 'block') touch.btn.block = false; else if (k !== 'run') touch.btn[k] = 0; }; b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
  }
})();

// ================= TELA / TÍTULO / CRIAÇÃO =================
function setView(w, h) {
  w = Math.max(160, Math.round(w)); h = Math.max(120, Math.round(h));
  if (w === VW && h === VH && cv.width === w) return;
  VW = w; VH = h; cv.width = w; cv.height = h; light.width = w; light.height = h; ctx.imageSmoothingEnabled = false; storm.parts = [];
}
// escala inteira: cada pixel do jogo vira um bloco exato de pixels da tela (sem colunas tortas que tremem ao rolar)
function fitInt(w, h, wantW, wantH) {
  const dpr = window.devicePixelRatio || 1, dw = Math.round(w * dpr), dh = Math.round(h * dpr);
  const k = Math.max(1, Math.round(wantW ? dw / wantW : dh / wantH));
  const gw = Math.max(160, Math.floor(dw / k)), gh = Math.max(120, Math.floor(dh / k));
  setView(gw, gh);
  const cw = gw * k / dpr, ch = gh * k / dpr;
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.marginLeft = Math.floor((w - cw) / 2) + 'px'; cv.style.marginTop = Math.floor((h - ch) / 2) + 'px';
}
function resize() {
  const w = innerWidth, h = innerHeight, wr = $('wrap'), view = $('view'), tc = $('touch');
  if (!UI.touchOn) {
    setView(384, 216); const s = Math.min(w / 384, h / 216);
    wr.style.width = Math.floor(384 * s) + 'px'; wr.style.height = Math.floor(216 * s) + 'px';
    view.style.cssText = ''; cv.style.width = cv.style.height = cv.style.marginLeft = cv.style.marginTop = ''; return;
  }
  wr.style.width = w + 'px'; wr.style.height = h + 'px';
  if (h > w) { // em pé: jogo em cima, controles embaixo
    const playing = tc.classList.contains('on'); const deck = playing ? Math.round(Math.min(Math.max(h * 0.4, 270), 380)) : 0; const vh = h - deck;
    tc.className = (tc.classList.contains('on') ? 'on ' : '') + 'deck'; tc.style.height = deck + 'px';
    view.style.cssText = `left:0;top:0;width:${w}px;height:${vh}px`;
    fitInt(w, vh, 224, 0);
    document.body.classList.remove('land'); const st = $('stick'), size = Math.min(w * 0.40, deck - 80); st.style.width = st.style.height = size + 'px';
    const cell = Math.min(58, (w * 0.52 - 16) / 3), row = Math.min(64, (deck - 70) / 4.2);
    $('tbtns').style.gridTemplateColumns = `repeat(3,${cell}px)`; $('tbtns').style.gridTemplateRows = `${row * 0.8}px ${row}px ${row}px ${row * 0.8}px`;
  } else { // deitado: controles por cima
    tc.className = (tc.classList.contains('on') ? 'on ' : '') + 'over'; tc.style.height = '';
    view.style.cssText = `left:0;top:0;width:${w}px;height:${h}px`;
    document.body.classList.add('land'); fitInt(w, h, 0, 208);
    const st = $('stick'), size = Math.min(h * 0.42, 170); st.style.width = st.style.height = size + 'px';
    const cell = Math.min(58, h * 0.14), row = Math.min(58, h * 0.15);
    $('tbtns').style.gridTemplateColumns = `repeat(3,${cell}px)`; $('tbtns').style.gridTemplateRows = `${row * 0.75}px ${row}px ${row}px ${row * 0.75}px`;
  }
}

// ----- TELA CHEIA -----
const FS = {
  el() { return document.fullscreenElement || document.webkitFullscreenElement || null; },
  can() { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen) && (document.fullscreenEnabled !== false || document.webkitFullscreenEnabled === true); },
  fail() {
    const a = $('fsBtn'), b = $('fsBtn2'); if (a) a.classList.add('nofs'); if (b) { b.textContent = 'Tela cheia não funciona aqui'; b.disabled = true; }
    if (G) UI.tip('Este celular não deixa o jogo ocupar a tela toda aqui dentro. Deitar o celular ajuda a ganhar espaço.');
  },
  toggle() {
    AUDIO.unlock();
    try {
      if (this.el()) { const x = document.exitFullscreen || document.webkitExitFullscreen; if (x) { const p = x.call(document); if (p && p.catch) p.catch(() => { }); } return; }
      if (!this.can()) { this.fail(); return; }
      const d = document.documentElement, r = d.requestFullscreen || d.webkitRequestFullscreen;
      const p = r.call(d, { navigationUI: 'hide' });
      if (p && p.then) p.then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('any').catch(() => { }); } catch (e) { } }).catch(() => this.fail());
      else setTimeout(() => { if (!this.el()) this.fail(); }, 600);
    } catch (e) { this.fail(); }
  },
  sync() {
    const on = !!this.el(); document.body.classList.toggle('fs', on);
    const a = $('fsBtn'), b = $('fsBtn2'); if (a) a.textContent = on ? 'Sair' : 'Tela cheia'; if (b) { b.textContent = on ? 'Sair da tela cheia' : 'Tela cheia'; b.classList.toggle('fsOn', on); }
    setTimeout(resize, 120);
  },
  init() {
    try { if (matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) for (const id of ['fsBtn', 'fsBtn2']) { const b = $(id); if (b) b.classList.add('nofs'); } } catch (e) { }
    for (const id of ['fsBtn', 'fsBtn2']) { const b = $(id); if (b) b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); this.toggle(); b.blur(); }); }
    document.addEventListener('fullscreenchange', () => this.sync()); document.addEventListener('webkitfullscreenchange', () => this.sync());
  }
};

FS.init();
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); resize();

let titleT = 0;
function titleRender(dt) {
  titleT += dt; if (!MAPS.costa || !MAPS.costa.cv) return; const m = MAPS.costa;
  const x = 20 * 16 + Math.sin(titleT * 0.05) * 300 + 300, y = 50 * 16 + Math.cos(titleT * 0.04) * 160;
  ctx.drawImage(m.cv, x, y, VW, VH, 0, 0, VW, VH);
  ctx.fillStyle = 'rgba(8,12,28,.45)'; ctx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(244,241,232,.5)'; ctx.fillRect((i * 97 + titleT * (30 + i % 7 * 6)) % VW, (i * 53 + titleT * 4) % VH, 2, 1); }
}
function toTitle() {
  G = null; P = null; M = null; $('hud').style.display = 'none'; $('touch').classList.remove('on'); resize(); $('titleOv').style.display = 'block'; $('bCont').disabled = !hasSave(); UI.closePanel(); $('dlg').classList.remove('on'); UI.bossBar(false);
}
function showCreate() {
  const html = `<h2>De quem era o corpo onde você acordou?</h2><p class="dim">Você não escolhe classe. Escolhe a vida que esse corpo teve antes de você.</p><div class="orig">${Object.keys(ORIGINS).map(k => { const o = ORIGINS[k], a = o.attrs; return `<div class="card" tabindex="0" data-o="${k}"><canvas width="48" height="48" data-p="${o.look}"></canvas><b>${esc(o.name)}</b><small>Bom em: ${esc(o.good)}</small><small style="color:#ff9f92">Problema: ${esc(o.bad)}</small><div class="attrs"><span>Força <em>${a.for}</em></span><span>Agilidade <em>${a.agi}</em></span><span>Vigor <em>${a.vig}</em></span><span>Mente <em>${a.men}</em></span><span>Presença <em>${a.pre}</em></span><span>Eco <em>${a.eco}</em></span></div></div>`; }).join('')}</div><div style="margin-top:10px"><button id="cBack">Voltar</button></div>`;
  UI.panel(html); $('titleOv').style.display = 'none';
  for (const c of document.querySelectorAll('canvas[data-p]')) c.getContext('2d').drawImage(portrait(c.dataset.p, {}), 0, 0);
  for (const c of document.querySelectorAll('.card')) { const go = () => startNew(c.dataset.o); c.onclick = go; c.onkeydown = e => { if (e.key === 'Enter') go(); }; }
  $('cBack').onclick = () => { UI.closePanel(); $('titleOv').style.display = 'block'; };
}
function startNew(origin) {
  UI.closePanel(); buildWorld(); G = newState(origin); P = newPlayer(); loadMap('costa'); P.hp = stat('maxhp'); P.st = stat('st');
  $('hud').style.display = 'block'; if (UI.touchOn) { $('touch').classList.add('on'); resize(); }
  diary('Acordei numa vala de corpos, num corpo que não é meu. Há uma relíquia brilhando entre os mortos.', true);
  G.mode = 'play';
  UI.dialog([
    N('Escuro. Terra na boca. Um peso frio em cima do peito, que é um braço. O braço de outra pessoa.'),
    N('Você empurra os mortos e respira. As lembranças na sua cabeça são de uma vida que não é sua. O corpo também não.'),
    N(`Este corpo foi de alguém: ${ORIGINS[origin].name.toLowerCase()}. Você sente o que ele sabia fazer. E o que ele devia.`),
    N('Perto da sua mão, entre os corpos, uma coisa brilha em ciano. E longe, vozes: os caçadores que te jogaram aqui estão voltando.'),
    () => { UI.tip('WASD ou setas para andar. E para pegar coisas e falar. Tab abre o menu com controles.'); return null; }
  ]);
}
$('bNew').onclick = () => { AUDIO.unlock(); showCreate(); };
$('bCont').onclick = () => { AUDIO.unlock(); $('titleOv').style.display = 'none'; if (loadGame()) { $('hud').style.display = 'block'; if (UI.touchOn) { $('touch').classList.add('on'); resize(); } UI.toast('Jogo carregado.', 'good'); } else { toTitle(); } };
$('bSave').onclick = () => { UI.panel(savePanelHTML() + '<div style="margin-top:10px"><button id="cBack3">Voltar</button></div>'); bindSavePanel(); $('cBack3').onclick = () => UI.closePanel(); };
$('bCtl').onclick = () => { UI.panel(UI.tab_controles() + '<div style="margin-top:10px"><button id="cBack2">Voltar</button></div>'); $('cBack2').onclick = () => UI.closePanel(); };

// ================= INÍCIO =================
buildSprites();
MAPS = { costa: buildCosta() }; prerender(MAPS.costa);
toTitle();
requestAnimationFrame(loop);
