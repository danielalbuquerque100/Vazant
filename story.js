// VAZANTE — história, conversas, Conselho e Audiência
'use strict';
const PORT = { ivo: { scar: true, beard: true }, odila: { longHair: true }, caelis: { glow: true, longHair: true }, tome: { beard: true }, nadja: {}, sabre: { scar: true }, nina: { longHair: true } };
function S(who, look, text, extra) { return Object.assign({ who, look, text }, extra || {}); }
function ME(text, extra) { return () => S('Você', G.look, text, Object.assign({ me: true }, extra || {})); }
function N(text) { return S('', null, text, { narr: true }); }
function choice(text, choices, who, look, extra) { return Object.assign({ who: who || '', look: look || null, text, choices }, extra || {}); }
function has(k, n) { return (G.inv[k] || 0) >= n; }
function addSurvivor(id, name, look) { if (G.ref.survivors.some(s => s.id === id)) return; G.ref.survivors.push({ id, name, look }); G.ref.pessoas++; G.flags[id + '_refugio'] = true; toast(`${name} vai para o Refúgio. Pessoas: ${G.ref.pessoas}`, 'good'); }
function ivoN() { return councilName('ivo') === '???' ? '???' : 'Ivo Sarrant'; }

const MEMS = {
  vala: { title: 'Fragmento de memória: a porta de ferro', text: 'Água por todos os lados, pesada e fria. Uma porta de ferro do tamanho de uma casa. Sua mão, que não é esta mão, gira uma roda. Uma voz atrás de você implora: "não feche". Você fecha.', fx: 'Você desperta o Eco. Técnica ganha: Agulha V0.1 (tecla 1).' },
  dunas: { title: 'Fragmento de memória: areia molhada', text: 'Você corre descalço na beira do mar, quando ainda havia beira. Alguém ri atrás de você e não consegue te alcançar.', fx: 'Agilidade +1.' },
  pier: { title: 'Fragmento de memória: segurar a porta', text: 'Ombro contra a madeira, a água empurrando do outro lado. Você aguenta. Alguém do seu lado grita seu nome, e o nome some antes de você ouvir.', fx: 'Nova forma de técnica na Forja: Escudo.' },
  ruina: { title: 'Fragmento de memória: a cidade de Thal', text: 'Torres verdes sob a água, gente que respira mar. Você caminha entre elas como hóspede. Ninguém aqui sabe o que você vai fazer.', fx: 'Nova forma de técnica na Forja: Espinhos.' },
  casa: { title: 'Fragmento de memória: um nome bordado', text: 'Uma rede de pesca pendurada numa parede. Um nome bordado num pano de criança. Você conhece esse nome. Você não consegue ler.', fx: 'Vida máxima +2.' },
  fundo: { title: 'Fragmento de memória: o fundo', text: 'Trezentos anos atrás. A roda da comporta nas suas mãos. Do outro lado da porta, no escuro, algo enorme dorme, e o mar inteiro é a corrente que o prende. Você não drena o mar para salvar ninguém. Você drena para que ele não acorde. E agora você lembra do resto: a prisão é o próprio vazio. Sem água, ela enfraquece a cada ano.', fx: 'Fim do capítulo 1.' }
};

const STORY = {
  talk(o) {
    const f = TALK[o.talk]; if (!f) { UI.dialog([N('Nada de especial aqui.')]); return; }
    UI.dialog(f(o));
  },
  memory(o) {
    const id = o.item === 'reliquia' ? 'vala' : o.mem; const m = MEMS[id];
    if (!G.mems.includes(id)) G.mems.push(id);
    if (id === 'vala') { G.flags.eco_desperto = true; G.techs.push({ name: 'Agulha', form: 'agulha', alc: 3, forca: 2, custo: 2, carga: 1, uses: 0, ver: 0.1 }); addMare(0.5); }
    if (id === 'dunas') G.attrs.agi = Math.min(6, G.attrs.agi + 1);
    if (id === 'casa') P.hp += 2;
    UI.memory(m.title, m.text, m.fx, () => {
      if (id === 'vala') { diary('Os caçadores vão voltar. A nordeste sobe uma fumaça fina: alguém vive ali.', true); UI.tip('Aperte 1 (ou o botão Eco) para lançar a Agulha. Cada uso enche um pouco a sua Maré Interior.'); }
      if (id === 'fundo') { G.chapterDone = true; UI.report(); }
      if (id === 'pier' || id === 'ruina') UI.tip('Numa fogueira, abra a Forja (Tab, depois Forja) para montar uma técnica com a forma nova.');
    });
  },
  hasNews(o) {
    const fl = G.flags;
    switch (o.id) {
      case 'ivo': return !fl.refugio; case 'tome': return fl.refugio && !fl.tome; case 'sabre': return !fl.sabre; case 'nadja': return !fl.nadja;
      case 'nina': return !fl.nina_refugio; case 'dov': return !fl.dov_salvo; case 'lio': return !fl.lio_livre; case 'sargento': return !fl.sargento;
    }
    return false;
  },
  pillarLit(o) { return G.flags.comporta || (G.flags.pilar_seq || []).includes(o.glyph); },
  tick(dt) {
    if (G.mode !== 'play') return; const fl = G.flags;
    if (M.name === 'costa') {
      const dRef = Math.hypot(P.x - (37 * 16 + 8), P.y - (60 * 16 + 8));
      if (fl.refugio && dRef < 70) {
        if (fl.council1_pending) { fl.council1_pending = false; return UI.dialog(COUNCIL1()); }
        if (fl.lio_refugio && !fl.lio_ivo && !fl.ivo_expulso) { fl.lio_ivo = true; return UI.dialog(LIO_IVO()); }
        if (fl.audiencia && !fl.council2) { fl.council2 = true; return UI.dialog(COUNCIL2()); }
      }
      if (fl.vitima && !fl.audiencia && Math.hypot(P.x - (108 * 16 + 8), P.y - (40 * 16 + 8)) < 44) { fl.audiencia = true; return UI.dialog(AUDIENCIA()); }
      if (fl.dov_visto && !fl.dov_salvo && !fl.dov_morto && G.day >= fl.dov_dia + 2) { fl.dov_morto = true; const d = M.objs.find(x => x.id === 'dov'); if (d) d.gone = true; diary('Dov não aguentou esperar. Morreu sozinho no sal.'); }
    }
  }
};

const TALK = {
  ivo(o) {
    const fl = G.flags; const L = 'ivo', pp = PORT.ivo;
    if (!fl.refugio) return [
      S('Homem de besta', L, 'Parado. Mais um passo e eu atiro.', { p: pp }),
      S('Homem de besta', L, 'Essa marca no seu pescoço... brilha. Você é um Retornado. Saiu da vala dos caçadores, não foi?', { p: pp }),
      choice('O que você responde?', [
        { t: 'Eu só quero sobreviver. Como você.', f: () => [S('Homem de besta', L, 'Todo mundo aqui só quer sobreviver. É por isso que a gente não confia em ninguém.', { p: pp })] },
        { t: 'Abaixe isso, ou eu abaixo pra você.', f: () => G.attrs.pre >= 3 || G.attrs.for >= 4 ? [S('Homem de besta', L, '...Você fala como soldado. Tudo bem. Por enquanto.', { p: pp })] : [S('Homem de besta', L, 'Engraçado. Você mal para em pé.', { p: pp })] },
        { t: 'Você já viu outros como eu?', f: () => { fl.ivo_desviou = true; return [S('Homem de besta', L, '...Já. Não acabou bem pra eles. Não pergunta mais.', { p: pp })]; } }
      ]),
      S('Velha Odila', 'odila', 'Ivo, guarda essa besta. Se os caçadores querem essa pessoa viva, ela vale alguma coisa pra nós.', { p: PORT.odila }),
      S('Velha Odila', 'odila', 'Eu sou Odila. Esse resmungão é o Ivo Sarrant. Isso aqui é o Refúgio do Casco: três barcos mortos, uma fogueira e um punhado de gente teimosa.', { p: PORT.odila }),
      S('Velha Odila', 'odila', 'Fica, se quiser. Traz sucata e comida pra cá e a gente cresce junto. E se quer saber o que está acontecendo na costa, procura o velho Tomé, na Vila Seca, ao norte. Siga a trilha.', { p: PORT.odila }),
      () => { fl.refugio = true; G.lastCamp = { map: 'costa', x: 37, y: 61 }; diary('Encontrei o Refúgio do Casco. Odila mandou procurar o velho Tomé na Vila Seca, seguindo a trilha para o norte.', true); addMark('Fundou o Refúgio do Casco'); UI.tip('Ivo e Odila são o seu Conselho. Na fogueira você descansa, salva o jogo e forja técnicas.'); return N('Ivo e Odila agora formam o Conselho do Refúgio.'); }
    ];
    if (fl.ivo_expulso) return [N('Ivo não está mais aqui.')];
    const lines = [S(ivoN(), L, fl.vitima ? 'Furos de anzol? Isso não é caçador. Caçador quer você inteiro pra vender. Isso é coisa de quem odeia o que você é.' : 'Se for andar pela costa, anda pelo mato alto. Caçador enxerga longe no sal.', { p: pp })];
    lines.push(choice('', [
      { t: 'Como está o Refúgio?', f: () => [S(ivoN(), L, `Somos ${G.ref.pessoas}. Defesa ${refDef()}, comida pra ${G.ref.mant} dias. Pelo menu, na aba Refúgio, você diz quem faz o quê e o que a gente constrói. ${refDef() < 4 ? 'Se vierem com força, a gente cai.' : 'Dá pra segurar uns caçadores.'}`, { p: pp })] },
      { t: 'Me fala de você.', f: () => fl.lio_ivo_verdade ? [S(ivoN(), L, 'Você já sabe o pior. O resto é marcha, frio e ordem.', { p: pp })] : [S(ivoN(), L, 'Servi o Império. Saí. Pronto, é isso.', { p: pp })] },
      { t: 'Até depois.', f: () => [] }
    ], ivoN(), L, { p: pp }));
    return lines;
  },
  odila(o) {
    const L = 'odila', pp = PORT.odila; const fl = G.flags;
    if (!fl.refugio) return [S('Velha Odila', L, 'Fala com o Ivo primeiro, criatura. Ele é desconfiado, mas não é burro.', { p: pp })];
    const give = G.inv.sucata + G.inv.mant;
    return [
      S('Velha Odila', L, ['O sal come tudo. A gente, os barcos, a memória.', 'Quando eu era menina, meu avô dizia que o mar ia voltar cobrando. Eu ria.', 'Gente nova chega, comida some. É sempre assim.'][G.day % 3], { p: pp }),
      choice('', [
        { t: give ? `Entregar recursos (${G.inv.sucata} sucata, ${G.inv.mant} mantimento)` : 'Entregar recursos (você não tem nada)', off: !give, f: () => { refEnsure(); G.ref.stock.sucata += G.inv.sucata; G.ref.mant += G.inv.mant; const t = `Estoque com ${G.ref.stock.sucata} sucata, comida ${G.ref.mant}. Use a sucata nas construções, pela aba Refúgio do menu.`; G.inv.sucata = 0; G.inv.mant = 0; SFX.pick(); if (refDef() >= 8 && !fl.defesa8) { fl.defesa8 = true; addMark('Fortaleceu o Refúgio'); } return [S('Velha Odila', L, 'Isso vai ajudar. ' + t, { p: pp })]; } },
        { t: 'O que eu devia fazer agora?', f: () => [S('Velha Odila', L, objective() || 'Andar. A costa é grande e tem gente precisando de abrigo.', { p: pp })] },
        { t: 'Até depois.', f: () => [] }
      ], 'Velha Odila', L, { p: pp })
    ];
  },
  tome() {
    const L = 'pescador', pp = PORT.tome, fl = G.flags;
    if (!fl.refugio) return [S('Tomé', L, 'Não te conheço. Quem não tem casa na costa, não tem conversa.', { p: pp })];
    if (!fl.tome) return [
      S('Tomé', L, 'A Odila te mandou? Então senta. Velho fala devagar.', { p: pp }),
      S('Tomé', L, 'Ontem os meninos acharam um homem nas salinas, a leste, depois dos barcos encalhados. Morto. Cheio de furos, como se tivessem pescado ele.', { p: pp }),
      S('Tomé', L, 'Ele tinha uma marca igual a essa no seu pescoço. Brilhava ainda quando acharam. Depois apagou.', { p: pp }),
      S('Tomé', L, 'E mais uma coisa: no fim do píer velho, o que aponta pro nada, as crianças juram que brilha uma coisa à noite. Ninguém tem coragem de ir.', { p: pp }),
      () => { fl.tome = true; diary('Tomé contou de um morto com a minha marca nas salinas, a leste, depois dos barcos encalhados.', true); diary('Algo brilha no fim do píer velho da Vila Seca.'); return N('Anotado no diário.'); }
    ];
    return [S('Tomé', L, fl.vitima ? 'Um pescador de gente... Na minha época só se pescava peixe.' : 'As salinas ficam a leste. Siga os barcos encalhados. Cuidado com os caranguejos de sal, eles mordem fundo.', { p: pp })];
  },
  sabre() {
    const L = 'contrab', pp = PORT.sabre, fl = G.flags;
    if (G.trust.contrab <= -3) return [S('Sabre', L, 'Contigo eu não negocio mais.', { p: pp })];
    const first = !fl.sabre; fl.sabre = true;
    const shop = () => choice('Sabre abre um pano cheio de coisas.', [
      { t: 'Óleo de lanterna (2 sucata)', off: !has('sucata', 2), f: () => { G.inv.sucata -= 2; G.inv.oleo++; SFX.pick(); return [shop()]; } },
      { t: 'Atadura (2 sucata)', off: !has('sucata', 2), f: () => { G.inv.sucata -= 2; G.inv.atadura++; SFX.pick(); return [shop()]; } },
      { t: 'Trocar 2 mantimentos por 3 sucata', off: !has('mant', 2), f: () => { G.inv.mant -= 2; G.inv.sucata += 3; SFX.pick(); return [shop()]; } },
      { t: 'Dar 3 sucata para a rede de contrabando', off: !has('sucata', 3) || fl.sabre_doou, f: () => { G.inv.sucata -= 3; fl.sabre_doou = true; trustAdd('contrab', 1); return [S('Sabre', L, 'Presente? Gosto de gente que entende como a costa funciona. Se precisar sumir com um rastro, me procura.', { p: pp })]; } },
      { t: 'Ir embora', f: () => [] }
    ], 'Sabre', L, { p: pp });
    return first ? [S('Sabre', L, 'Um Retornado na Vila Seca, à luz do dia. Corajoso ou burro. Tanto faz: os dois pagam.', { p: pp }), S('Sabre', L, 'Eu vendo o que o Império não deixa vender. Óleo, ataduras, silêncio.', { p: pp }), shop()] : [shop()];
  },
  aldea() {
    const fl = G.flags; const tips = [];
    if (!fl.nina_refugio) tips.push('Tem uma menina escondida num barco naufragado nas dunas, a oeste. Os caranguejos não deixam ela sair.');
    if (!fl.dov_salvo && !fl.dov_morto) tips.push('Um contrabandista do Sabre sumiu no sul das salinas. Disseram que estava sangrando.');
    if (!fl.lio_livre) tips.push('Os soldados da Guarnição, lá no noroeste, prenderam um pescador numa jaula. Dizem que ele voltou dos mortos.');
    tips.push('Antes da Vazante isso aqui era praia. Hoje a água mais perto fica a dias de caminhada.');
    const t = tips[G.day % tips.length]; if (tips.length > 1) { const dt = 'Uma aldeã contou: ' + t; if (!G.diary.some(d => d.t === dt)) diary(dt); }
    return [S('Aldeã', 'aldeao', t)];
  },
  sargento() {
    const L = 'imperial', fl = G.flags;
    if (G.origin === 'soldado' && !fl.sarg_reconheceu) {
      fl.sarg_reconheceu = true;
      return [S('Sargento Vael', L, 'Espera. Eu conheço esse rosto. Você era da Terceira Coluna. Desertor.'), choice('O sargento põe a mão na espada.', [
        { t: 'Esse corpo era dele. Eu não sou ele.', f: () => [S('Sargento Vael', L, '...Retornado. Pior ainda. Some da minha frente antes que eu lembre do meu dever.')] },
        { t: 'Pagar 3 sucata pra ele esquecer', off: !has('sucata', 3), f: () => { G.inv.sucata -= 3; trustAdd('imperio', 1); return [S('Sargento Vael', L, 'Nunca te vi.')]; } }
      ], 'Sargento Vael', L)];
    }
    fl.sargento = true;
    return [S('Sargento Vael', L, G.trust.imperio < -2 ? 'Você não é bem-vindo aqui.' : 'Guarnição do Império de Varkhal. Fala rápido.'), choice('', [
      { t: 'Quem paga os caçadores de Retornados?', f: () => [S('Sargento Vael', L, 'Uma mulher chamada Caelis Morr. A Arquivista. Paga bem por Retornado vivo e paga melhor por Retornado que lembra de coisas. O Império finge que não vê.')] },
      { t: 'O preso na jaula. Quanto pra soltar?', off: fl.lio_livre, f: () => [choice('Sargento Vael cruza os braços. "Fiança de 4 sucata. Ou um bom motivo."', [
        { t: 'Pagar 4 sucata', off: !has('sucata', 4), f: () => { G.inv.sucata -= 4; freeLio(false); return [S('Sargento Vael', L, 'Leva. Menos uma boca pra alimentar.')]; } },
        { t: 'Convencer (Presença)', off: G.attrs.pre < 4, f: () => { freeLio(false); trustAdd('imperio', -1); return [S('Sargento Vael', L, '...Tá bom. Mas se ele causar problema, a culpa é sua.')]; } },
        { t: 'Deixar pra lá', f: () => [] }
      ], 'Sargento Vael', L)] },
      { t: 'Pagar taxa de passagem (3 sucata)', off: !has('sucata', 3) || fl.taxa, f: () => { G.inv.sucata -= 3; fl.taxa = true; trustAdd('imperio', 1); return [S('Sargento Vael', L, 'Agora sim. O Império lembra de quem paga.')]; } },
      { t: 'Até mais.', f: () => [] }
    ], 'Sargento Vael', L)];
  },
  guarda() { return [S('Guarda', 'imperial', isNight() ? 'Hm? ...Circulando. *boceja*' : 'Circulando, civil.')]; },
  lio() {
    const L = 'pescador', fl = G.flags; if (fl.lio_livre) return [N('A jaula está vazia.')];
    const night = isNight();
    return [S('Lio', L, 'Ei. Ei! Você tem a marca. Você é como eu. Me tira daqui, eles vão me levar pra Varkhal.'), choice('A jaula é velha e enferrujada.', [
      { t: night ? 'Arrombar a jaula agora (Força ou Agilidade)' : 'Arrombar a jaula (de dia os guardas veem tudo; volte à noite)', off: !night || (G.attrs.for < 3 && G.attrs.agi < 4), f: () => { freeLio(true); return [S('Lio', L, 'Sabia que você vinha. Pra onde eu vou?'), S('Você', G.look, 'Refúgio do Casco. Ao sul, perto dos três barcos.', { me: true })]; } },
      { t: 'Vou falar com o sargento.', f: () => [S('Lio', L, 'Ele vai te pedir dinheiro. Ele sempre pede.')] },
      { t: 'Ainda não.', f: () => [] }
    ], 'Lio', L)];
  },
  nina() {
    const fl = G.flags, L = 'menina', pp = PORT.nina; if (fl.nina_refugio) return [];
    const crabs = ENTS.filter(e => e.type === 'crab' && !e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 100).length;
    if (crabs) return [S('Nina', L, 'Os caranguejos! Ainda tem caranguejo lá fora! Não vou sair!', { p: pp })];
    return [S('Nina', L, 'Você matou eles? ...Você brilha no pescoço. Mamãe dizia que quem brilha voltou do fundo.', { p: pp }), S('Nina', L, 'Eu não tenho pra onde ir.', { p: pp }), choice('', [
      { t: 'Vá para o Refúgio do Casco, a sudeste. Diga que eu mandei.', f: () => { addSurvivor('nina', 'Nina', 'menina'); councilAdd('odila', 1); return [S('Nina', L, 'Tá. Eu sei correr rápido.', { p: pp })]; } }
    ], 'Nina', L, { p: pp })];
  },
  dov() {
    const fl = G.flags, L = 'contrab'; if (fl.dov_salvo) return [];
    if (!fl.dov_visto) { fl.dov_visto = true; fl.dov_dia = G.day; }
    return [S('Dov', L, 'Água... não. Não tem água. Atadura. Você tem atadura? Eu tô vazando aqui.'), choice('', [
      { t: 'Usar uma atadura em Dov', off: !has('atadura', 1), f: () => { G.inv.atadura--; fl.dov_salvo = true; addSurvivor('dov', 'Dov', 'contrab'); trustAdd('contrab', 1); return [S('Dov', L, 'Eu devo uma pra você. O Sabre também vai saber disso.')]; } },
      { t: 'Volto com uma atadura.', f: () => { diary('Dov, um contrabandista, está sangrando no sul das salinas. Precisa de uma atadura logo.', true); return [S('Dov', L, 'Volta rápido. Não sei quantos dias eu tenho.')]; } }
    ], 'Dov', L)];
  },
  vitima() {
    const fl = G.flags;
    const lines = [N('Um homem caído no sal, com a mesma marca no pescoço que você carrega. A marca está apagada.'), N('Os braços e o peito estão cheios de furos pequenos, como de anzol. O Eco foi arrancado dele.')];
    if (G.attrs.men >= 3) lines.push(N('(Mente) Os furos seguem um desenho. Quem fez isso sabia exatamente onde o Eco mora no corpo. Não é caçador comum. É alguém que conhece Retornados por dentro.'));
    lines.push(N('Na mão dele, um anzol de osso. No sal ao lado, alguém riscou: A TORRE VÊ.'));
    if (!fl.vitima) lines.push(() => { fl.vitima = true; if (fl.refugio) fl.council1_pending = true; diary('O assassino de Retornados usa anzóis. Chamam ele de Pescador. Alguém riscou "A TORRE VÊ". Seguir os barcos encalhados até a torre quebrada, a leste.', true); M.objs.find(x => x.id === 'caelis').hidden = false; return N('Anotado no diário.'); });
    return lines;
  },
  nadja() {
    const fl = G.flags, L = 'inquis', pp = PORT.nadja;
    if (fl.nadja) return [S('Irmã Nadja', L, fl.nadja_confiou ? 'Se encontrar a Arquivista, não aceite o primeiro preço. Ela sempre cobra o dobro depois.' : 'Que a maré te encontre preparado.', { p: pp })];
    fl.nadja = true;
    return [S('Irmã Nadja', L, 'Paz, viajante. Sou a Irmã Nadja, da Maré Branca. Procuramos Retornados. Heresia viva, a Madre diz.', { p: pp }), S('Irmã Nadja', L, 'Você viu algum? Eles têm uma marca. Às vezes brilha.', { p: pp }), choice('A marca no seu pescoço está escondida pela gola. Por enquanto.', [
      { t: 'Mentir: "Não vi ninguém assim." (Presença)', f: () => (G.attrs.pre >= 3 || G.scars.includes('rosto')) ? [S('Irmã Nadja', L, 'Hm. Que bom. Vá em paz.', { p: pp })] : (() => { trustAdd('mare', -1); ENTS.push(makeEnemy('cacador', P.x + 60, P.y - 30), makeEnemy('cacador', P.x - 60, P.y + 30)); return [S('Irmã Nadja', L, 'Você está mentindo. Eu vi a luz debaixo da gola. Caçadores! Aqui!', { p: pp })]; })() },
      { t: 'Abaixar a gola e mostrar a marca.', f: () => { fl.nadja_confiou = true; trustAdd('mare', 1); addMark('Mostrou a marca a uma inquisidora'); return [S('Irmã Nadja', L, '...Você me mostrou. Nenhum herege me mostrou antes.', { p: pp }), S('Irmã Nadja', L, 'Eu devia chamar os caçadores. Eu não vou. Não hoje. Não sei mais se a Madre está certa.', { p: pp })]; } },
      { t: 'Atacar antes que ela grite.', f: () => { trustAdd('mare', -3); addMark('Atacou uma inquisidora'); M.objs.find(x => x.id === 'nadja').gone = true; G.flags.nadja_fugiu = true; return [N('Ela é mais rápida do que parece. Some entre as dunas gritando. A Maré Branca vai lembrar de você.')]; } }
    ], 'Irmã Nadja', L, { p: pp })];
  },
  caelis() { if (!G.flags.audiencia) { G.flags.audiencia = true; return AUDIENCIA(); } return [N('Só sobra um cheiro de sal queimado onde ela estava.')]; },
  torre() { return [N(G.flags.vitima ? 'O farol morto. Daqui se vê a costa inteira e o abismo do Leito. Alguém esteve aqui há pouco: há marcas frescas no sal.' : 'Um farol morto. O fogo não acende há trezentos anos. Daqui se vê o abismo do Leito, a leste.')]; },
  corda() {
    const fl = G.flags;
    return [N('Uma corda grossa presa em estacas desce pelo penhasco até o escuro do Leito. Lá embaixo, nem a lua chega.'), choice(fl.vitima ? '' : 'Quem desce sem saber o que procura costuma não voltar. Mas ninguém te impede.', [
      { t: 'Descer para o Leito', f: () => { UI.fade(() => { loadMap('leito'); if (!fl.leito) { fl.leito = true; diary('Desci ao Leito. Uma cidade afogada, cheia de afogados que andam. Minha lanterna é tudo que tenho. (L enche a lanterna)', true); if (G.lamp <= 0) G.lamp = 100; UI.tip('No Leito, só se enxerga onde a lanterna ou o Eco iluminam. A lanterna gasta óleo.'); } else if (G.lamp <= 0 && G.inv.oleo > 0) useOil(false); }); return []; } },
      { t: 'Ficar na superfície', f: () => [] }
    ])];
  },
  subir() { return [choice('A corda sobe até a Costa de Sal.', [{ t: 'Subir', f: () => { UI.fade(() => loadMap('costa', 114, 47)); return []; } }, { t: 'Ficar', f: () => [] }])]; },
  mural() {
    const lines = [N('Um mural de pedra verde. Três figuras brilham fraco: uma concha, um peixe e um olho, da esquerda para a direita.')];
    if (G.attrs.men >= 3 || G.mems.includes('vala')) lines.push(N('Você sabe ler isso, e não sabe como sabe: "A concha guarda. O peixe leva. O olho fecha." É a ordem dos pilares que abrem a comporta.'));
    else lines.push(N('Embaixo, marcas de mãos gastas. A concha está mais gasta, depois o peixe, depois o olho. Alguém tocava sempre nessa ordem.'));
    lines.push(() => { if (!G.flags.mural) { G.flags.mural = true; diary('O mural da praça mostra a ordem dos pilares: concha (noroeste), peixe (nordeste), olho (sul). Depois, a comporta a leste.', true); } return N('Anotado no diário.'); });
    return lines;
  },
  pilar(o) {
    if (G.flags.comporta || (G.flags.pilar_seq || []).includes(o.glyph)) return [N('O pilar brilha, cheio de Eco.')];
    const nome = { concha: 'uma concha', peixe: 'um peixe', olho: 'um olho' }[o.glyph];
    return [choice(`Um pilar com ${nome} entalhado. Ele parece pedir Eco.`, [
      { t: 'Emprestar Eco ao pilar (Maré Interior +0.3)', f: () => {
        if (!G.flags.eco_desperto) return [N('Nada acontece. Você ainda não sabe usar o Eco.')];
        addMare(0.3); const order = ['concha', 'peixe', 'olho']; const seq = G.flags.pilar_seq = G.flags.pilar_seq || [];
        if (order[seq.length] === o.glyph) { seq.push(o.glyph); SFX.eco(); if (seq.length === 3) { G.flags.comporta = true; openDoor(false); diary('Os três pilares acenderam. A comporta a leste está aberta.', true); return [N('Os três pilares acendem juntos. Longe, a leste, ferro velho geme.')]; } return [N('O pilar acende. Faltam ' + (3 - seq.length) + '.')]; }
        G.flags.pilar_seq = []; SFX.hurt(); for (let i = 0; i < 2; i++) ENTS.push(makeEnemy('drowned', P.x + (i ? 50 : -50), P.y + 30)); return [N('O pilar pisca e apaga. Os outros também. Algo se mexe na água escura.')];
      } },
      { t: 'Deixar', f: () => [] }
    ])];
  },
  comporta() { return [N('Uma porta de ferro do tamanho de uma casa. Igual à da sua lembrança. Três sulcos vazios em volta dela esperam luz.')]; },
  refugiado_nina() { return [S('Nina', 'menina', ['Odila me deu sopa! De verdade!', 'Eu ajudo a carregar sucata. Sou forte.', 'Você vai descer no Leito? Traz uma concha pra mim.'][G.day % 3], { p: PORT.nina })]; },
  refugiado_dov() { return [S('Dov', 'contrab', 'Tô costurado. O Sabre manda lembrança. E diz que você tem crédito com ele.')]; },
  refugiado_lio() { return [S('Lio', 'pescador', G.flags.lio_ivo_verdade ? 'Eu durmo longe do Ivo. Mas durmo.' : 'Obrigado por me tirar daquela jaula.')]; }
};

function freeLio(broke) {
  const fl = G.flags; fl.lio_livre = true; addSurvivor('lio', 'Lio', 'pescador');
  const l = M.objs.find(o => o.id === 'lio'); if (l) l.gone = true; const j = M.objs.find(o => o.id === 'jaula'); if (j) j.broken = true;
  if (broke) { trustAdd('imperio', -2); addMark('Libertou um preso do Império'); }
}

function COUNCIL1() {
  const pI = PORT.ivo, pO = PORT.odila; const fl = G.flags;
  const ivoOk = has('sucata', 3), odOk = G.ref.mant >= 2;
  return [
    N('CONSELHO DO REFÚGIO'),
    S('Velha Odila', 'odila', 'Os caçadores acharam nosso rastro nas dunas. Se nada mudar, amanhã eles batem aqui.', { p: pO }),
    S(ivoN(), 'ivo', 'Paliçada. Uso a sucata que você trouxer e fecho a entrada entre os cascos. Gente que corre morre cansada.', { p: pI }),
    S('Velha Odila', 'odila', 'Ou pago o Sabre pra varrer nosso rastro com os bodes dele. Ninguém briga, ninguém morre. Custa comida.', { p: pO }),
    choice('O que o Refúgio faz?', [
      { t: 'Plano do Ivo: paliçada (3 sucata sua)' + (ivoOk ? '' : ', falta sucata'), off: !ivoOk, f: () => { G.inv.sucata -= 3; const ref = G.council.odila <= -2; G.ref.defesa += ref ? 1 : 3; councilAdd('ivo', 1); councilAdd('odila', -1); return [S(ivoN(), 'ivo', 'Certo. Amanhã tem muro.', { p: pI }), ref ? S('Velha Odila', 'odila', 'Não conte comigo pra carregar madeira. Da última vez você também não me ouviu.', { p: pO }) : S('Velha Odila', 'odila', 'Muro não segura fome. Mas tá.', { p: pO })]; } },
      { t: 'Plano da Odila: pagar o Sabre (2 mantimentos do Refúgio)' + (odOk ? '' : ', falta comida'), off: !odOk, f: () => { G.ref.mant -= 2; const ref = G.council.ivo <= -2; trustAdd('contrab', 1); councilAdd('odila', 1); councilAdd('ivo', -1); if (!ref) G.ref.defesa += 1; return [S('Velha Odila', 'odila', 'Sabre vem hoje à noite. Ninguém vai achar a gente por uns dias.', { p: pO }), ref ? S(ivoN(), 'ivo', 'Eu não vou ficar de vigia pra contrabandista. Se der errado, é com você.', { p: pI }) : S(ivoN(), 'ivo', 'Pagar ladrão pra esconder a gente. Bonito.', { p: pI })]; } },
      { t: 'Nenhum dos dois. Eu mesmo cuido dos caçadores.', f: () => { fl.cacadores_noite = true; councilAdd('odila', -1); return [S('Velha Odila', 'odila', 'Teimosia é um jeito caro de morrer. Mas a decisão é sua.', { p: pO }), N('Haverá mais caçadores rondando o Refúgio.')]; } }
    ])
  ];
}

function COUNCIL2() {
  const pI = PORT.ivo, pO = PORT.odila, fl = G.flags; const ivoGone = fl.ivo_expulso;
  const opts = [];
  if (!ivoGone) opts.push({ t: 'Plano do Ivo: pedir proteção à Guarnição (3 sucata)' + (has('sucata', 3) ? '' : ', falta sucata') + (G.trust.imperio < -1 ? ', o Império não confia em você' : ''), off: !has('sucata', 3) || G.trust.imperio < -1, f: () => {
    G.inv.sucata -= 3; const ref = G.council.odila <= -2; G.ref.defesa += 4; trustAdd('imperio', 1); addMark('Pôs o Refúgio sob o Império'); councilAdd('ivo', 1); councilAdd('odila', -1);
    if (ref) { G.ref.pessoas = Math.max(1, G.ref.pessoas - 1); return [S('Velha Odila', 'odila', 'Eu não moro debaixo de bandeira. Vou embora com quem quiser vir.', { p: pO }), N('Odila se recusa a cumprir. Uma pessoa sai com ela por uns dias. O Refúgio perde 1 pessoa.')]; }
    return [S(ivoN(), 'ivo', 'Muros de verdade. O Vael vai cobrar, mas cobra de todo mundo.', { p: pI })];
  } });
  opts.push({ t: 'Plano da Odila: esconder o povo debaixo dos cascos (2 mantimentos)' + (G.ref.mant >= 2 ? '' : ', falta comida'), off: G.ref.mant < 2, f: () => {
    G.ref.mant -= 2; const ref = !ivoGone && G.council.ivo <= -2; G.ref.defesa += ref ? 1 : 2; addMark('Escondeu o Refúgio no sal'); councilAdd('odila', 1); if (!ivoGone) councilAdd('ivo', -1);
    return [S('Velha Odila', 'odila', 'A gente cava. Se ela vier, só encontra barco velho.', { p: pO }), ref ? S(ivoN(), 'ivo', 'Eu não cavo buraco pra me esconder. Façam vocês.', { p: pI }) : N('O Refúgio passa a dormir debaixo da terra.')];
  } });
  return [N('CONSELHO DO REFÚGIO'), S('Velha Odila', 'odila', 'Você falou com a Arquivista. Se ela sabe de você, sabe da gente.', { p: pO }),
    ivoGone ? N('A cadeira do Ivo está vazia.') : S(ivoN(), 'ivo', 'A Guarnição tem muros. Se pagarmos o Vael, o Império protege o Refúgio. Perdemos liberdade, ganhamos pedra.', { p: pI }),
    S('Velha Odila', 'odila', 'E viramos gado do Império? Não. A gente se enterra no sal. Ninguém acha quem não quer ser achado.', { p: pO }),
    choice('O que o Refúgio faz?', opts)];
}

function LIO_IVO() {
  const pI = PORT.ivo, fl = G.flags;
  return [N('Na fogueira, Lio para de comer e encara o Ivo.'), S('Lio', 'pescador', 'Esse homem. Eu lembro dele. Ele me pôs numa jaula em Varkhal, antes da minha primeira morte.'), S(ivoN(), 'ivo', '...', { p: pI }),
    choice('Todo mundo olha pra você.', [
      { t: 'Ivo, é verdade?', f: () => { fl.lio_ivo_verdade = true; addMark('Descobriu o passado de Ivo'); return [S(ivoN(), 'ivo', 'É. Eu caçava gente como vocês. Pagavam por cabeça. Foi por isso que eu fugi: um dia o Retornado na minha jaula era uma criança.', { p: pI }), choice('E agora?', [
        { t: 'Todo mundo aqui carrega um crime. Ele fica.', f: () => { councilAdd('ivo', 2); return [S('Lio', 'pescador', 'Se você diz. Mas eu durmo longe dele.'), S(ivoN(), 'ivo', 'Não vou esquecer disso.', { p: pI })]; } },
        { t: 'Você mentiu pra mim. Uma chance. Só uma.', f: () => { councilAdd('ivo', -1); return [S(ivoN(), 'ivo', 'É justo.', { p: pI })]; } },
        { t: 'Saia do Refúgio, Ivo.', f: () => { fl.ivo_expulso = true; const i = MAPS.costa.objs.find(o => o.id === 'ivo'); if (i) i.gone = true; addMark('Expulsou Ivo do Refúgio'); G.ref.defesa = Math.max(0, G.ref.defesa - 2); return [S(ivoN(), 'ivo', 'Tá. Cuida deles melhor do que eu cuidei.', { p: pI }), N('Ivo pega a besta e vai embora pelo sal. O Conselho fica com uma cadeira vazia. Defesa -2.')]; } }
      ])]; } },
      { t: 'O passado dele não importa aqui.', f: () => { councilAdd('ivo', 1); return [S('Lio', 'pescador', 'Pra você, talvez.')]; } }
    ])];
}

function AUDIENCIA() {
  const L = 'caelis', pp = PORT.caelis, fl = G.flags; const a = { audience: true, p: pp };
  const after = () => { fl.audiencia = true; const c = MAPS.costa.objs.find(o => o.id === 'caelis'); if (c) c.hidden = true; diary('Falei com a Arquivista na torre. A corda do farol, logo ao sul da torre, desce para o Leito. A resposta está lá embaixo.', true); return N('A imagem de Caelis se desfaz em pó de sal ciano.'); };
  return [
    N('AUDIÊNCIA'),
    N('No alto do farol morto, o ar fica frio. Uma mulher aparece feita de luz ciano, como um reflexo na água que não existe.'),
    S('Caelis Morr', L, 'Você acordou na minha vala, Retornado. Não era para acordar. Eu sou Caelis Morr. Chamam de Arquivista.', a),
    S('Caelis Morr', L, 'Não vim te matar. Isso é trabalho de outra pessoa, e ela já está procurando você. Vim negociar.', a),
    S('Caelis Morr', L, 'Você trouxe uma lembrança da vala: uma porta de ferro debaixo do mar. Me dê essa lembrança e eu te digo quem é o Pescador.', a),
    choice('Escolha o tom.', [
      { t: 'Firme: "Minhas memórias não estão à venda."', f: () => { trustAdd('arquivo', -2); addMark('Recusou a Arquivista'); fl.cacadores_noite = true; return [S('Caelis Morr', L, 'Ninguém vende. Todo mundo perde. A diferença é se você escolhe pra quem.', a), S('Caelis Morr', L, 'Esta noite meus caçadores vão bater na sua porta. Não é vingança. É inventário.', a), after()]; } },
      { t: 'Astuto: "Uma lembrança por um nome inteiro, não um pedaço."', f: () => (G.attrs.pre >= 3 || G.attrs.men >= 4) ? (() => { G.inv.oleo += 2; trustAdd('arquivo', 1); fl.caelis_pista = true; return [S('Caelis Morr', L, '...Esperto. Tudo bem, um nome inteiro, e você me paga depois.', a), S('Caelis Morr', L, 'O Pescador te conheceu antes de você morrer. Te amou, até. E mata Retornados para que você nunca lembre por quê.', a), S('Caelis Morr', L, 'Tome óleo para a sua lanterna. Lá embaixo você vai precisar. E eu vou cobrar.', a), N('(Você ganhou 2 óleos de lanterna e não entregou nada. Por enquanto.)'), after()]; })() : (() => { trustAdd('arquivo', -1); return [S('Caelis Morr', L, 'Você mente mal para alguém que coleciona mentiras. Volte quando souber negociar.', a), after()]; })() },
      { t: 'Generoso: "Se isso salva vidas, me explique por quê."', f: () => { trustAdd('arquivo', 2); return [
        S('Caelis Morr', L, 'Finalmente uma pergunta boa. O mar está voltando. Devagar, mas está. E quando voltar, cidades inteiras afundam.', a),
        S('Caelis Morr', L, 'Eu junto memórias de Retornados para entender como a Vazante foi feita. Se eu souber fazer, posso fazer de novo.', a),
        S('Caelis Morr', L, 'Então eu te testo. Me dê a lembrança. E me diga onde fica o lugar que te abriga. Vou precisar de gente quando a água subir.', a),
        choice('Ela está pedindo o Refúgio.', [
          { t: 'Entregar a lembrança, mas não o Refúgio.', f: () => { G.lostMem.push('porta'); fl.caelis_ordem = true; trustAdd('arquivo', 1); const lm = MAPS.leito; for (let i = 0; i < lm.seen.length; i++) lm.seen[i] = 1; return [N('Ela toca sua testa. A porta de ferro some da sua cabeça. Você sabe que esqueceu algo, e não sabe o quê.'), S('Caelis Morr', L, 'Generosidade com limite. Gosto disso. Em troca: o mapa da primeira camada do Leito. Está na sua cabeça agora.', a), after()]; } },
          { t: 'Entregar a lembrança e o Refúgio.', f: () => { G.lostMem.push('porta'); trustAdd('arquivo', 2); addMark('Entregou o Refúgio à Arquivista'); G.ref.pessoas = Math.max(1, G.ref.pessoas - 2); G.ref.mant = Math.max(0, G.ref.mant - 2); councilAdd('odila', -2); fl.caelis_ordem = true; return [S('Caelis Morr', L, 'Vou levar só os que me servem. Os outros ficam. Isso é mais do que o mar faria.', a), N('Dias depois, duas pessoas somem do Refúgio. Odila sabe que foi você.'), after()]; } },
          { t: 'Recusar as duas coisas.', f: () => [S('Caelis Morr', L, 'Perguntar e não pagar. Você vai longe, ou vai cedo.', a), after()] }
        ])]; } }
    ], 'Caelis Morr', L, a)
  ];
}
