// VAZANTE — Ficha e Forja com cara de jogo: ícones em pixel art, molduras, texto de narrativa
const ICP = { k: '#0a0c10', s: '#e8dcb8', d: '#a8946a', n: '#6b4a2a', e: '#5ff6ff', b: '#2ec4d6', r: '#c8433a', p: '#ff8a7a', g: '#9fe0a0', G: '#4f9a5a', y: '#e0b24a', w: '#f4f1e8', o: '#e07a2a', a: '#5a6472', A: '#9aa6b5' };
const ICONS = {
  heart: ['.kk...kk.', 'krrk.krpk', 'krrrkrrpk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'],
  fist: ['..kkkkk..', '.ksksksk.', '.ksksksk.', 'kssssssk.', 'kdsssssk.', '.kdssssk.', '..kddddk.', '..kddddk.', '..kkkkkk.'],
  feather: ['......kk.', '.....kwk.', '....kwdk.', '...kwdk..', '..kwdk...', '.kwdk....', '.kdk.....', 'kk.......', 'k........'],
  eye: ['.........', '..kkkkk..', '.kwwwwwk.', 'kwwbbbwwk', 'kwbkkbwwk', 'kwwbbbwwk', '.kwwwwwk.', '..kkkkk..', '.........'],
  voice: ['.kkkkkkk.', 'kwwwwwwwk', 'kwkwkwkwk', 'kwwwwwwwk', '.kkkwkkk.', '...kwk...', '...kk....'],
  eco: ['....k....', '...kek...', '...kek...', '..kebek..', '.kebbeek.', '.kebbbek.', '.kebbbek.', '..kbbbk..', '...kkk...'],
  sword: ['.......kk', '......kAk', '.....kAk.', '.k..kAk..', '.kkkAk...', '..kak....', '.kdkk....', 'kdk.k....', 'kk.......'],
  wind: ['.........', 'kkkkkk...', '.....kk..', 'kkkkkkwk.', '.........', '.kkkkkkk.', '......kwk', '..kkkkkk.', '.........'],
  spark: ['....k....', '...kek...', '.k.kek.k.', '..kkekk..', 'kkeeeeekk', '..kkekk..', '.k.kek.k.', '...kek...', '....k....'],
  gear: ['..kkkkk..', '.kAAAAAk.', 'kAAakaAAk', 'kAak.kaAk', 'kAAakaAAk', '.kAAAAAk.', '..kkkkk..'],
  bread: ['.........', '..kkkkk..', '.kyyyyyk.', 'kydydydyk', 'kyyyyyyyk', 'kddddddyk', '.kkkkkkk.'],
  flask: ['...kkk...', '....kk...', '...kak...', '..kaaak..', '.kyyyyyk.', '.kyoyoyk.', '.kyyyyyk.', '..kkkkk..'],
  bandage: ['.........', '..kkkkk..', '.kwwwwwk.', 'kwwdddwwk', 'kwdkkkdwk', 'kwwdddwwk', '.kwwwwwkk', '..kkkkkwk', '.......kk'],
  scar: ['........k', '.......kp', '......kpk', '.....kpk.', '....kpk..', '...kpk...', '..kpk....', '.kpk.....', 'kpk......'],
  leaf: ['.........', '...kkk...', '..kgggk..', '.kgGgGgk.', '.kggGggk.', '.kgGgGgk.', '..kgggk..', '...kkk...', '.........'],
  wave: ['.........', '...kkk...', '..kbeek..', '.kbkkbek.', 'kbk..kbek', 'kk.....kk', 'bbbbbbbbb', 'eeeeeeeee'],
  shell: ['.........', '...kkk...', '..kwswk..', '.kswswsk.', 'kswswswsk', 'kswswswsk', '.kkdddkk.', '...kkk...'],
  flag: ['.kkkkk...', '.kyyyyk..', '.kyyyyyk.', '.kyyyyk..', '.kkkkk...', '.k.......', '.k.......', '.k.......', 'kkk......'],
  agulha: ['........k', '......kek', '.....kek.', '....kek..', '...kek...', '..kek....', '.kek.....', 'kbk......', 'kk.......'],
  escudo: ['..kkkkk..', '.kbbbbbk.', 'kbewbbbbk', 'kbwbbbbbk', 'kbbbbbbbk', 'kbbbbbbbk', '.kbbbbbk.', '..kkkkk..'],
  espinhos: ['k...k...k', '.k..k..k.', '..kkekk..', '.kkeeekk.', 'kkeebeekk', '.kkeeekk.', '..kkekk..', '.k..k..k.', 'k...k...k'],
  anvil: ['.........', 'kkkkkkkkk', 'kAAAAAAAk', '.kkaaakk.', '...kak...', '..kaaak..', '.kaaaaak.', '.kkkkkkk.'],
  flame: ['....k....', '...kyk...', '..kyoyk..', '..koyok..', '.kooyook.', '.koyyyok.', '.koywyok.', '..kooook.', '...kkkk..'],
  lock: ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kyyyyyk', 'kyykyyk', 'kkkkkkk'],
  gemOn: ['..k..', '.kek.', 'kebek', '.kek.', '..k..'],
  gemOff: ['..k..', '.kak.', 'kaaak', '.kak.', '..k..'],
  skull: ['..kkkkk..', '.kwwwwwk.', 'kwwwwwwwk', 'kwkkwkkwk', 'kwkkwkkwk', 'kwwwkwwwk', '.kwwwwwk.', '..kwkwk..', '..kkkkk..'],
  rope: ['....k....', '...kdk...', '...kdk...', '..kdkdk..', '..kdkdk..', '...kdk...', '...kdk...', '..kdkdk..', '..kkkkk..']
};
const ICACHE = {};
function iconURL(name) {
  if (ICACHE[name]) return ICACHE[name];
  const rows = ICONS[name] || ICONS.spark, h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < rows[j].length; i++) { const ch = rows[j][i]; if (ch === '.' || !ICP[ch]) continue; x.fillStyle = ICP[ch]; x.fillRect(i, j, 1, 1); }
  return (ICACHE[name] = c.toDataURL());
}
function ic(name, cls) { return `<img class="ic ${cls || ''}" src="${iconURL(name)}" alt="">`; }
function gems(n, max) { let s = ''; for (let i = 0; i < max; i++) s += ic(i < n ? 'gemOn' : 'gemOff', 'gem'); return `<span class="gems">${s}</span>`; }
function pbar(v, max, cls, label) { const p = Math.max(0, Math.min(100, v / Math.max(0.001, max) * 100)); return `<div class="pbar ${cls || ''}"><i style="width:${p}%"></i>${label ? `<span>${label}</span>` : ''}</div>`; }
const SK_STEPS = [0, 8, 25, 60];
function skillProg(k) { const x = G.skills[k] || 0, lv = skillLv(k); if (lv >= 3) return { lv, p: 1, txt: 'mestre' }; const a = SK_STEPS[lv], b = SK_STEPS[lv + 1]; return { lv, p: (x - a) / (b - a), txt: `${Math.floor(x - a)}/${b - a} até o nível ${lv + 1}` }; }
function mareState(m) { return m >= 9 ? 'à beira de se perder' : m >= 6 ? 'o mar fala alto dentro de você' : m >= 3 ? 'agitada' : m >= 1 ? 'um sussurro' : 'calma'; }
const FORM_IC = { agulha: 'agulha', escudo: 'escudo', espinhos: 'espinhos' };

Object.assign(UI, {
  tab_ficha() {
    const o = ORIGINS[G.origin], a = G.attrs, esqLv = skillLv('esquiva');
    const pc = portrait(G.look, { forgotten: memLost('rosto'), scar: G.scars.includes('rosto') }).toDataURL();
    const hp = P ? Math.ceil(P.hp) : stat('maxhp'), st = P ? Math.round(P.st) : stat('st');
    const spd = stat('spd'), conv = Math.min(100, Math.round((0.2 + a.pre * 0.12) * 100));
    const attrs = [
      ['for', 'Força', 'fist', `Seu golpe tira <b>${stat('dmg')}</b> de vida. Abre caminhos à força nas conversas.`],
      ['agi', 'Agilidade', 'feather', `Anda <b>${(spd / 16).toFixed(1)}</b> passos por segundo, correndo <b>${(spd * 1.55 / 16).toFixed(1)}</b>.`],
      ['vig', 'Vigor', 'heart', `Aguenta <b>${stat('maxhp')}</b> de vida e <b>${stat('st')}</b> de fôlego.`],
      ['men', 'Mente', 'eye', `${a.men >= 3 ? 'Você percebe mentiras e detalhes que outros deixam passar.' : 'Com Mente 3 você começa a notar o que as pessoas escondem.'}`],
      ['pre', 'Presença', 'voice', `<b>${conv}%</b> de chance de convencer um sobrevivente só com palavras.`],
      ['eco', 'Eco', 'eco', `Seu Eco aguenta técnicas maiores: base <b>${a.eco + 2 + skillLv('eco')}</b> antes de custo e carga.`]
    ];
    const sks = [
      ['luta', 'Luta', 'sword', 'Cresce quando você acerta e apara. Cada nível soma +1 no golpe.'],
      ['esquiva', 'Esquiva', 'wind', `Cresce rolando perto de um golpe. Rolar custa ${Math.round(esqLv * 12)}% menos fôlego.`],
      ['eco', 'Eco', 'spark', 'Cresce usando técnicas. Cada nível deixa suas técnicas mais estáveis.']
    ];
    const items = [['sucata', 'Sucata', 'gear'], ['mant', 'Mantimentos', 'bread'], ['oleo', 'Óleo de lanterna', 'flask'], ['atadura', 'Ataduras', 'bandage']];
    const techs = (G.techs || []).filter(Boolean);
    return `<div class="fx">
      <div class="scroll hd"><img src="${pc}" class="pt" alt=""><div><div class="nm">${memLost('rosto') ? 'Rosto esquecido' : 'Retornado'}</div>
        <div>Acordou no corpo de <b>${esc(o.name)}</b>. Dia ${G.day} desde a vala.</div>
        <div class="dim2">O corpo lembra: ${esc(o.good)}. E carrega: ${esc(o.bad)}.</div></div></div>
      <div class="pcard"><div class="row">${ic('heart')}<span class="lbl">Vida</span>${pbar(hp, stat('maxhp'), 'red', `${hp}/${stat('maxhp')}`)}</div>
        <div class="row">${ic('leaf')}<span class="lbl">Fôlego</span>${pbar(st, stat('st'), 'green', `${st}/${stat('st')}`)}</div>
        <div class="row">${ic('wave')}<span class="lbl">Maré</span>${pbar(G.mare, 10, 'eco mare', `${G.mare.toFixed(1)}/10`)}</div>
        <p class="nar">A Maré Interior está <b>${mareState(G.mare)}</b>. Quando passa de 3, 6 e 9 o Eco leva uma lembrança sua. Em 10, você se perde.</p></div>
      <div class="pcard"><h4>${ic('fist')} Quem você é</h4>${attrs.map(([k, n, i, t]) => `<div class="attr">${ic(i, 'big')}<div class="ab"><div class="an"><span>${n}</span>${gems(a[k], Math.max(5, a[k]))}</div><div class="at">${t}</div></div></div>`).join('')}</div>
      <div class="pcard"><h4>${ic('sword')} O que você aprendeu</h4>${sks.map(([k, n, i, t]) => { const s = skillProg(k); return `<div class="attr">${ic(i, 'big')}<div class="ab"><div class="an"><span>${n}</span><span class="lv">nível ${s.lv}</span></div>${pbar(s.p, 1, 'gold', s.txt)}<div class="at">${t}</div></div></div>`; }).join('')}</div>
      <div class="pcard"><h4>${ic('spark')} Técnicas do Eco</h4>${techs.length ? techs.map(t => `<div class="attr">${ic(FORM_IC[t.form] || 'spark', 'big')}<div class="ab"><div class="an"><span>${esc(t.name)}</span><span class="lv">V${t.ver.toFixed(1)}</span></div><div class="at">${FORMS[t.form].name}, alcance ${t.alc}, força ${t.forca}. Usada ${t.uses} vezes. ${techFail(t) > 0 ? `<span class="bad">Instável: ${Math.round(techFail(t) * 100)}% de falhar.</span>` : 'Estável.'}</div></div></div>`).join('') : `<p class="nar">${G.flags.eco_desperto ? 'Nenhuma técnica ainda. Forje uma junto a uma fogueira.' : 'O Eco ainda dorme em você.'}</p>`}</div>
      <div class="pcard"><h4>${ic('rope')} Bolsa</h4><div class="bag">${items.map(([k, n, i]) => `<div class="it">${ic(i, 'big')}<b>${G.inv[k] || 0}</b><span>${n}</span></div>`).join('')}</div>${G.lamp > 0 ? `<p class="nar">Lanterna com ${Math.ceil(G.lamp)}% de óleo.</p>` : ''}</div>
      <div class="pcard"><h4>${ic('scar')} Cicatrizes</h4>${G.scars.length ? G.scars.map(id => { const s = SCARS.find(x => x.id === id); return `<div class="li">${ic('scar')}<span><b>${esc(s.name)}</b>. ${esc(s.fx)}.</span></div>`; }).join('') : '<p class="nar">Nenhuma ainda. Ferimentos graves deixam marca no corpo.</p>'}</div>
      <div class="pcard"><h4>${ic('shell')} Memórias</h4>${G.mems.length ? G.mems.map(m => `<div class="li">${ic('shell')}<span>${esc(MEMS[m].title.replace('Fragmento de memória: ', ''))}</span></div>`).join('') : '<p class="nar">Nenhuma recuperada. Há 6 espalhadas pela Costa e pelo Leito.</p>'}
        <p class="nar">${G.mems.length}/6 recuperadas.</p>${G.lostMem.length ? '<h5>O que o Eco levou</h5>' + G.lostMem.map(id => `<div class="li lost">${ic('wave')}<span>${esc((MY_MEMS.find(m => m.id === id) || { t: 'Uma porta de ferro debaixo do mar' }).t)}</span></div>`).join('') : ''}</div>
      <div class="pcard"><h4>${ic('flag')} Marcas</h4>${G.marks.length ? G.marks.map(m => `<div class="li">${ic('flag')}<span>${esc(m)}</span></div>`).join('') : '<p class="nar">Grandes decisões deixam marcas que o mundo lembra.</p>'}
        <div class="bag" style="margin-top:6px"><div class="it">${ic('skull', 'big')}<b>${G.stats.kills}</b><span>inimigos caídos</span></div><div class="it">${ic('wave', 'big')}<b>${G.stats.deaths}</b><span>vezes que voltou</span></div><div class="it">${ic('spark', 'big')}<b>${G.stats.casts}</b><span>técnicas usadas</span></div></div></div>
      <div class="pcard"><h4>${ic('voice')} Quem confia em você</h4>${this.trustBars()}</div>
    </div>`;
  },
  techList() { const ts = (G.techs || []).filter(Boolean); return ts.length ? '<ul>' + ts.map((t, i) => `<li>${i + 1}. ${esc(t.name)} V${t.ver.toFixed(1)} <span class="dim">(${FORMS[t.form].name}, alcance ${t.alc}, força ${t.forca})</span></li>`).join('') + '</ul>' : ''; },
  tab_forja() {
    if (!G.flags.eco_desperto) return `<div class="fx"><div class="scroll hd">${ic('lock', 'big')}<div>O Eco ainda dorme em você. Não há o que forjar.</div></div></div>`;
    const scene = `<div class="forge-scene">${ic('flame', 'fl')}${ic('anvil', 'av')}${ic('flame', 'fl f2')}</div>`;
    if (!this.nearFire) {
      const ts = (G.techs || []).filter(Boolean);
      return `<div class="fx">${scene}<div class="scroll"><p>A forja do Eco só acende junto ao fogo de um acampamento. Volte a uma fogueira para mudar suas técnicas.</p></div>
        <div class="pcard"><h4>${ic('spark')} Suas técnicas</h4>${ts.length ? ts.map(t => `<div class="attr">${ic(FORM_IC[t.form], 'big')}<div class="ab"><div class="an"><span>${esc(t.name)}</span><span class="lv">V${t.ver.toFixed(1)}</span></div><div class="at">${FORMS[t.form].name}, alcance ${t.alc}, força ${t.forca}.</div></div></div>`).join('') : '<p class="nar">Nenhuma ainda.</p>'}</div></div>`;
    }
    const slot = this.forgeSlot || 0; const base = G.techs[slot];
    if (!this.forgeDraft) this.forgeDraft = base ? Object.assign({}, base) : { name: '', form: this.unlockedForms()[0], alc: 3, forca: 3, custo: 2, carga: 2, uses: 0, ver: 0.1 };
    const t = this.forgeDraft; const forms = this.unlockedForms();
    const knobs = [['alc', 'Alcance', 'até onde o golpe chega'], ['forca', 'Força', 'quanto ele morde'], ['custo', 'Custo', 'quanto de Maré bebe, e quanto fica firme'], ['carga', 'Carga', 'quanto tempo você segura antes de soltar']];
    return `<div class="fx">${scene}
      <div class="scroll"><p>O fogo estala. Você pega um fio de Eco e bate na bigorna. Escolha a forma, ajuste e grave um nome. A técnica melhora com o uso. Pedir mais do que o seu Eco aguenta deixa ela instável.</p></div>
      <div class="pcard"><h4>${ic('anvil')} Em qual pedra gravar</h4><div class="slots2">${[0, 1, 2].map(i => { const s = G.techs[i]; return `<button data-s="${i}" class="${i === slot ? 'on' : ''}">${ic(s ? FORM_IC[s.form] : 'gemOff', 'big')}<span>${s ? esc(s.name) : 'Pedra ' + (i + 1) + ' vazia'}</span></button>`; }).join('')}</div></div>
      <div class="pcard"><h4>${ic('spark')} Forma</h4><div class="forms2">${Object.keys(FORMS).map(k => { const ok = forms.includes(k); return `<button data-f="${k}" class="${t.form === k ? 'on' : ''}" ${ok ? '' : 'disabled'}>${ic(ok ? FORM_IC[k] : 'lock', 'big')}<b>${FORMS[k].name}</b><span>${ok ? esc(FORMS[k].desc) : 'Memória perdida'}</span></button>`; }).join('')}</div></div>
      <div class="pcard"><h4>${ic('flame')} Ajustes</h4>${knobs.map(([k, n, h]) => `<div class="knob"><div class="kn"><b>${n}</b><span>${h}</span></div><div class="kc"><button data-st="${k}" data-d="-1" ${t[k] <= 1 ? 'disabled' : ''}>−</button>${gems(t[k], 5)}<button data-st="${k}" data-d="1" ${t[k] >= 5 ? 'disabled' : ''}>+</button></div></div>`).join('')}
        <label class="nmf">Nome gravado na pedra<input type="text" id="fName" maxlength="24" value="${esc(t.name)}" placeholder="${FORMS[t.form].name} de ..."></label></div>
      <div class="pcard" id="fPrev">${this.forgePreview(t)}</div>
      <div class="fbtns"><button class="pri big" id="fSave">${ic('anvil')} Forjar na pedra ${slot + 1}</button>${base ? '<button id="fDel">Apagar técnica</button>' : ''}</div></div>`;
  },
  forgePreview(t) {
    const L = techLimit(t), D = techDemand(t), fail = techFail(t), vm = 1 + (t.ver - 0.1) * 0.6;
    let eff = '';
    if (t.form === 'agulha') eff = `Uma agulha que tira <b>${((1.5 + t.forca * 1.4) * vm).toFixed(1)}</b> e voa <b>${Math.round((0.25 + t.alc * 0.12) * 200 / 16)}</b> passos${t.forca >= 5 ? ', atravessando inimigos' : ''}.`;
    if (t.form === 'escudo') eff = `Uma bolha que segura <b>${((2 + t.forca * 2) * vm).toFixed(0)}</b> de dano por <b>${(1.6 + t.alc * 0.6).toFixed(1)}</b> segundos.`;
    if (t.form === 'espinhos') eff = `Espinhos que tiram <b>${((1 + t.forca * 1.1) * vm).toFixed(1)}</b> num raio de <b>${Math.round((16 + t.alc * 7) / 16 * 10) / 10}</b> passos.`;
    const pct = Math.min(100, D / Math.max(1, L) * 100);
    return `<h4>${ic(FORM_IC[t.form])} O que vai sair da bigorna</h4><p class="nar">${eff}</p>
      <div class="bag"><div class="it">${ic('wave', 'big')}<b>+${techMare(t).toFixed(2)}</b><span>Maré por uso</span></div><div class="it">${ic('flame', 'big')}<b>${(0.08 + t.carga * 0.1).toFixed(2)}s</b><span>para soltar</span></div><div class="it">${ic('spark', 'big')}<b>V${t.ver.toFixed(1)}</b><span>${t.uses} usos</span></div></div>
      <div class="row" style="margin-top:8px">${ic(fail > 0 ? 'scar' : 'gemOn')}<span class="lbl">Firmeza</span>${pbar(pct, 100, fail > 0 ? 'red' : 'eco', `${D.toFixed(1)} de ${L.toFixed(1)}`)}</div>
      <p class="nar">${fail > 0 ? `<span class="bad">Instável. ${Math.round(fail * 100)}% de chance de falhar e te machucar.</span> Baixe Alcance ou Força, ou suba Custo ou Carga.` : '<span class="good">Firme. O seu Eco aguenta.</span>'}</p>`;
  },
  bindForge() {
    const box = $('pnlBox'); const t = this.forgeDraft; if (!t) return;
    for (const b of box.querySelectorAll('[data-s]')) b.onclick = () => { this.forgeSlot = +b.dataset.s; this.forgeDraft = null; this.renderMenu(); };
    for (const b of box.querySelectorAll('[data-f]')) b.onclick = () => { if (t.form !== b.dataset.f) { t.form = b.dataset.f; t.uses = 0; t.ver = 0.1; } SFX.pick && SFX.pick(); this.renderMenu(); };
    for (const b of box.querySelectorAll('[data-st]')) b.onclick = () => { const k = b.dataset.st; t[k] = Math.max(1, Math.min(5, t[k] + (+b.dataset.d))); const keep = $('tabBody') ? $('pnlBox').scrollTop : 0; this.renderMenu(); $('pnlBox').scrollTop = keep; };
    const nm = $('fName'); if (nm) nm.oninput = () => { t.name = nm.value; };
    const sv = $('fSave'); if (sv) sv.onclick = () => { if (!t.name.trim()) t.name = FORMS[t.form].name; const old = G.techs[this.forgeSlot]; if (old && old.form === t.form) { t.uses = old.uses; t.ver = old.ver; } G.techs[this.forgeSlot] = Object.assign({}, t); for (let i = 0; i < 3; i++) if (G.techs[i] === undefined) G.techs[i] = null; G.techs = G.techs.slice(0, 3); this.toast(`Técnica forjada: ${t.name} V${t.ver.toFixed(1)}`, 'good'); SFX.eco(); this.forgeDraft = null; this.renderMenu(); };
    const dl = $('fDel'); if (dl) dl.onclick = () => { G.techs[this.forgeSlot] = null; this.forgeDraft = null; this.renderMenu(); };
  }
});

// ================= GUIA: objetivo na tela, dicas na primeira vez, marcas de interação, Como jogar =================
function goalText() {
  const f = G.flags;
  if (!f.eco_desperto) return 'Pegue a relíquia que brilha entre os corpos da vala.';
  if (!f.refugio) return 'Siga a fumaça a nordeste até o Refúgio do Casco.';
  if (f.council1_pending) return 'Volte ao Refúgio: o Conselho quer falar com você.';
  if (!f.tome) return 'Procure o velho Tomé na Vila Seca, seguindo a trilha ao norte.';
  if (f.dov_visto && !f.dov_salvo && !f.dov_morto) return 'O Dov sangra no sul das salinas. Leve uma atadura antes que seja tarde.';
  if (!f.vitima) return 'Ache o morto com a sua marca nas salinas, a leste.';
  if (!f.audiencia) return 'Siga os barcos encalhados até a torre quebrada, a leste.';
  if (!f.leito && G.mapName === 'costa') return 'Desça a corda do farol, logo ao sul da torre, até o Leito.';
  if (!f.mural) return 'No Leito, ache o mural da praça. Ele mostra a ordem dos pilares.';
  if (!f.comporta) { const seq = f.pilar_seq || []; const nx = ['concha', 'peixe', 'olho'][seq.length]; return `Acenda os pilares na ordem concha, peixe, olho. Agora: o pilar do ${nx}.`; }
  if (!G.bossDead) return 'Passe pela comporta a leste e enfrente o Guardião.';
  if (!G.chapterDone && !f.capitulo1) return 'Pegue a memória no fundo da sala da comporta.';
  return 'Explore a Costa e o Leito e faça o Refúgio crescer.';
}
function refGoal() {
  if (!G.flags.refugio || !G.ref.jobs) return '';
  try {
    const idle = workers() - jobSum();
    if (idle > 0) return `Refúgio: ${idle} ${idle > 1 ? 'pessoas sem função' : 'pessoa sem função'}. Menu, Refúgio.`;
    if (G.ref.mant <= 1) return 'Refúgio: a comida está no fim. Ponha gente cozinhando ou leve mantimentos.';
    if (G.ref.pessoas < refCap() && (G.ref.errantes || []).length) return 'Refúgio: há sobreviventes vagando pela Costa. Fale com eles.';
  } catch (e) { }
  return '';
}
objective = function () { return G ? goalText() : ''; };

const HINT = { q: [], cur: null, el: null, t: 0, walk: 0, mapSeen: 0 };
function hintSeen(id) { return !!(G && G.flags.dicas && G.flags.dicas[id]); }
function hintOnce(id, icon, title, text) {
  if (!G || hintSeen(id) || HINT.q.some(h => h.id === id) || (HINT.cur && HINT.cur.id === id)) return;
  HINT.q.push({ id, icon, title, text }); if (!HINT.cur) hintNext();
}
function hintNext() {
  const h = HINT.q.shift(); HINT.cur = h || null; if (!HINT.el) return;
  if (!h) { HINT.el.classList.remove('on'); return; }
  G.flags.dicas = G.flags.dicas || {}; G.flags.dicas[h.id] = 1;
  HINT.el.innerHTML = `${ic(h.icon, 'big')}<div><b>${h.title}</b><p>${h.text}</p><small>Toque para fechar</small></div>`;
  HINT.el.classList.add('on'); SFX.pick && SFX.pick();
}
function btn(t, k) { return UI.touchOn ? t : k; }
function onboardTick(dt) {
  if (!G || !P || G.mode !== 'play') return;
  HINT.t += dt; if (HINT.t < 0.3) return; const step = HINT.t; HINT.t = 0;
  const f = G.flags;
  const near = (o, r) => Math.hypot((o.fx ?? o.x * 16 + 8) - P.x, (o.fy ?? o.y * 16 + 8) - P.y) < r;
  if (M.objs.some(o => o.kind === 'fire' && !o.gone && near(o, 70))) hintOnce('fogo', 'flame', 'Fogueira', `Aqui você descansa, salva o jogo e forja técnicas do Eco. Chegue perto e toque em ${btn('Falar / Pegar', 'E')}. Descansar baixa um pouco a Maré Interior.`);
  if (ENTS.some(e => !e.dead && e.state && e.state !== 'idle' && e.state !== 'sleep' && Math.hypot(e.x - P.x, e.y - P.y) < 100)) hintOnce('luta', 'sword', 'Luta', `${btn('Atacar', 'J ou clique')} bate. ${btn('Rolar', 'Espaço')} desvia e te deixa intocável por um instante. Quando o inimigo piscar e se preparar, role para o lado e depois ataque.`);
  if (P.hurt > 0) hintOnce('bloquear', 'escudo', 'Bloquear e aparar', `Segure ${btn('Bloquear', 'K')} para levar bem menos dano. Se apertar bem na hora em que o golpe chega, você apara e o inimigo fica tonto.`);
  if (P.walk !== undefined && (Math.abs(touch.mx || 0) + Math.abs(touch.my || 0) > 0.2 || held('a', 'arrowleft', 'd', 'arrowright', 'w', 'arrowup', 's', 'arrowdown'))) HINT.walk += step;
  if (HINT.walk > 25) hintOnce('correr', 'leaf', 'Correr', UI.touchOn ? 'Empurre a bolinha até a borda para correr, ou toque em Correr (embaixo, à direita) para ligar e desligar. Correr gasta fôlego, a barra verde.' : 'Segure Shift para correr. Correr gasta fôlego, a barra verde.');
  if (f.eco_desperto) hintOnce('eco', 'eco', 'O Eco', `Os botões ${btn('Eco 1, 2 e 3', '1, 2 e 3')} soltam técnicas. Numa fogueira, abra Menu e depois Forja para criar e mudar as suas.`);
  if (G.mare >= 1) hintOnce('mare', 'wave', 'Maré Interior', 'A barra azul sobe toda vez que você usa o Eco. Em 3, 6 e 9 você esquece algo de quem era. Em 10, você se perde. Descansar numa fogueira baixa um pouco.');
  if (f.refugio) hintOnce('refugio', 'anvil', 'Seu Refúgio', 'Agora você tem um lugar. Abra Menu e depois Refúgio para dar funções às pessoas: coletar sucata, cozinhar, guardar e curar. Recrute quem vaga pela Costa. O Gaspar, na Vila Seca, contrata gente por sucata.');
  if (f.refugio && G.day >= 2) hintOnce('estoque', 'bread', 'Comida do Refúgio', 'Todo dia o Refúgio come. Quem cozinha traz comida, quem coleta traz sucata. Se a comida acabar, alguém vai embora. A cada 4 dias, caçadores atacam: ponha guardas.');
  if (G.scars.length) hintOnce('cicatriz', 'scar', 'Cicatriz', 'Quando você quase morre, o corpo guarda uma marca que muda seus números para sempre. Veja na Ficha, no Menu.');
  if (f.refugio) { HINT.mapSeen += step; if (HINT.mapSeen > 60) hintOnce('mapa', 'flag', 'Mapa e seta', 'O Menu tem um Mapa dos lugares por onde você passou. A seta azul na tela aponta para o objetivo. Dá para desligar em Menu, Como jogar.'); }
  if (M.dark) hintOnce('escuro', 'flask', 'Escuridão', `Aqui só se enxerga onde a lanterna ou o Eco iluminam. A lanterna gasta óleo. ${btn('Lanterna', 'L')} enche de novo.`);
}
// marcas sobre quem dá para falar, fogueiras e coisas para pegar
const _drawCompass = drawCompass;
drawCompass = function (cx, cy) {
  _drawCompass(cx, cy);
  if (!G || !P || G.mode === 'menu') return;
  const best = nearestInteract();
  for (const o of M.objs) {
    if (o.gone || o.hidden || o.errante) continue; if (!o.talk && o.kind !== 'pickup' && o.kind !== 'fire') continue;
    const ox = (o.fx ?? o.x * 16 + 8), oy = (o.fy ?? o.y * 16 + 8); const d = Math.hypot(ox - P.x, oy - P.y); if (d > 120) continue;
    const x = Math.round(ox - cx), y = Math.round(oy - cy - (o.kind === 'npc' ? 20 : 14) + Math.sin(animT * 4 + o.x) * 1.5);
    if (x < -8 || x > VW + 8 || y < -8 || y > VH + 8) continue;
    const hot = o === best; ctx.globalAlpha = hot ? 1 : Math.max(0.35, 1 - d / 140);
    ctx.fillStyle = '#000';
    if (o.kind === 'pickup') { ctx.fillRect(x - 3, y - 1, 7, 3); ctx.fillRect(x - 1, y - 3, 3, 7); ctx.fillStyle = hot ? '#fff' : PAL.eco; ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x, y - 2, 1, 5); }
    else if (o.kind === 'fire') { ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillStyle = hot ? '#fff' : '#e0b24a'; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = '#e07a2a'; ctx.fillRect(x - 1, y - 1, 3, 3); }
    else { ctx.fillRect(x - 5, y - 4, 11, 8); ctx.fillRect(x - 1, y + 4, 3, 2); ctx.fillStyle = hot ? PAL.eco : '#f4f1e8'; ctx.fillRect(x - 4, y - 3, 9, 6); ctx.fillRect(x, y + 3, 1, 2); ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1); }
  }
  ctx.globalAlpha = 1;
};
// HUD: objetivo e linha do refúgio
const _hud = UI.hud;
UI.hud = function (dt) {
  _hud.call(this, dt);
  if (!G) return; const r = refGoal(); const el = $('obj2'); if (el && el.textContent !== r) { el.textContent = r; el.style.display = r ? '' : 'none'; }
  onboardTick(dt);
};
UI.tab_ajuda = function () {
  const t = UI.touchOn; const k = (a, b) => `<b>${t ? a : b}</b>`;
  const sec = (icon, title, body) => `<div class="attr">${ic(icon, 'big')}<div class="ab"><div class="an"><span>${title}</span></div><div class="at">${body}</div></div></div>`;
  return `<div class="fx"><div class="scroll"><p>Você é um Retornado: acordou num corpo que não é seu, numa costa onde o mar sumiu. O objetivo atual fica sempre no canto da tela, e a seta azul aponta para onde ir.</p></div>
    <div class="pcard"><h4>${ic('feather')} Andar e explorar</h4>
      ${sec('feather', 'Andar', t ? 'Encoste o dedo em qualquer lugar da metade esquerda e arraste.' : 'WASD ou setas.')}
      ${sec('leaf', 'Correr', t ? 'Empurre a bolinha até a borda, ou toque em <b>Correr</b> para ligar e desligar. Gasta fôlego.' : 'Segure Shift. Gasta fôlego.')}
      ${sec('voice', 'Falar e pegar', `Quando aparecer um balão ou um brilho sobre algo, chegue perto e use ${k('Falar / Pegar', 'E')}.`)}</div>
    <div class="pcard"><h4>${ic('sword')} Lutar</h4>
      ${sec('sword', 'Atacar', `${k('Atacar', 'J ou clique')} bate. Segure para golpes seguidos.`)}
      ${sec('wind', 'Rolar', `${k('Rolar', 'Espaço')} desvia e te deixa intocável por um instante. Role quando o inimigo piscar.`)}
      ${sec('escudo', 'Bloquear e aparar', `Segure ${k('Bloquear', 'K')}. Apertando bem na hora do golpe, você apara e o inimigo fica tonto.`)}
      ${sec('bandage', 'Curar', `${k('Atadura', 'Q')} usa uma atadura e recupera vida.`)}</div>
    <div class="pcard"><h4>${ic('eco')} Eco e Maré</h4>
      ${sec('spark', 'Técnicas', `${k('Eco 1, 2 e 3', '1, 2 e 3')} soltam as técnicas que você forjou.`)}
      ${sec('wave', 'Maré Interior', 'Cada técnica enche a barra azul. Em 3, 6 e 9 você esquece algo. Em 10, você se perde.')}
      ${sec('flame', 'Fogueira', 'Descansa, salva, baixa a Maré e abre a Forja.')}</div>
    <div class="pcard"><h4>${ic('anvil')} Refúgio</h4>
      ${sec('voice', 'Gente', 'Recrute quem vaga pela Costa. O Gaspar, na Vila Seca, contrata por sucata.')}
      ${sec('gear', 'Funções', 'Menu, Refúgio: dê a cada pessoa uma função. Coleta traz sucata, cozinha traz comida, guarda defende, cura faz ataduras.')}
      ${sec('bread', 'Comida', 'O Refúgio come todo dia. Sem comida, gente vai embora. A cada 4 dias, caçadores atacam.')}</div>
    <div class="pcard"><h4>${ic('flag')} Ajudas</h4>
      <div class="fbtns"><button id="aSeta">${G.flags.compass_off ? 'Ligar a seta do objetivo' : 'Desligar a seta do objetivo'}</button><button id="aDicas">Mostrar as dicas de novo</button></div></div></div>`;
};
UI.bindAjuda = function () {
  const s = $('aSeta'); if (s) s.onclick = () => { G.flags.compass_off = !G.flags.compass_off; this.renderMenu(); };
  const d = $('aDicas'); if (d) d.onclick = () => { G.flags.dicas = {}; HINT.walk = 0; HINT.mapSeen = 0; this.toast('As dicas vão aparecer de novo.', 'good'); };
};
(function hintInit() {
  const el = document.createElement('div'); el.id = 'hint'; ($('wrap') || document.body).appendChild(el); HINT.el = el;
  const close = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } hintNext(); };
  el.addEventListener('click', close); el.addEventListener('touchend', close, { passive: false });
  addEventListener('keydown', e => { if (HINT.cur && (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ')) { close(e); } }, true);
  const o = $('obj'); if (o && !$('obj2')) { const o2 = document.createElement('div'); o2.id = 'obj2'; o2.style.display = 'none'; o.after(o2); }
})();
