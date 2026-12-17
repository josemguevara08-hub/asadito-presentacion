/* Reporte de redes, noviembre 2026. Una lámina = una idea. Datos en js/data.js (sale del Excel de respaldo en Google Sheets). */
(() => {
const R = window.R, $ = s => document.querySelector(s);
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (v, d = 0) => v == null || isNaN(v) ? 's/d' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = v => '$' + fmt(v, 0), money2 = v => '$' + fmt(v, 2);
const sgn = v => (v > 0 ? '+' : '') + fmt(v);
const pct = v => fmt(v * 100) + '%';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tab = (t, r) => R.sheet + '#gid=' + R.gid[t] + (r ? '&range=' + r : '');
const IMG = 'img/';

/* Identidad por marca, tomada de cada manual. Las letras son sustitutos libres de las del manual
   (Area Inktrap > Bricolage Grotesque, Span > Cormorant Garamond, Made Tommy > Outfit, Quasimoda > Figtree, Didot del menú > Bodoni Moda). */
const ZERU_ART = { a: 'zeru_nochebuena', b: 'zeru_mandarina', c: 'zeru_hongos', d: 'zeru_elote', e: 'zeru_chile' };
const THEME = {
  grupo: { bg: '#FBFAF7', ink: '#1A1A1A', ac: '#A3313B', a2: '#6E6E6E', a3: '#C9C2B8', soft: '#EFECE6', disp: '"Bodoni Moda",Georgia,serif', dw: 400, tex: '',
    art: [[ZERU_ART.a, 'right:-2vw;top:8vh;width:26vw'], [ZERU_ART.b, 'right:6vw;bottom:9vh;width:12vw']] },
  'Asadito de Mar': { bg: '#F4F3F1', ink: '#1D2340', ac: '#394DA5', a2: '#CAB5A0', a3: '#D3E2FB', soft: '#E6EAF4', disp: '"Instrument Serif",Georgia,serif', dw: 400, tex: '',
    art: [['../../img/lobster2d.svg', 'right:-3vw;top:9vh;width:26vw;transform:rotate(-14deg)']] },
  'Tacos Romita': { bg: '#E8DCBD', ink: '#1B1410', ac: '#1A69C0', a2: '#F89A8E', a3: '#6D1160', soft: '#DED0AC', disp: '"Bricolage Grotesque",system-ui,sans-serif', dw: 800, dls: '-.02em', tex: 'noise',
    art: [['romita_elote', 'right:5vw;top:11vh;width:9vw;transform:rotate(8deg)'], ['romita_limon', 'right:4vw;bottom:13vh;width:11vw;transform:rotate(-8deg)']] },
  'Pedazo de Cielo': { bg: '#F5DBB9', ink: '#10233A', ac: '#0383E5', a2: '#62D3AD', a3: '#B73456', soft: '#EFCDA3', disp: '"Outfit",system-ui,sans-serif', dw: 800, dls: '-.02em', tex: '',
    art: [['pdc_tarta', 'right:3vw;bottom:13vh;width:15vw'], ['pdc_rebanada', 'right:4vw;top:10vh;width:11vw;transform:rotate(-10deg)']] },
  'Casamarena': { bg: '#F4EAE4', ink: '#3A2E28', ac: '#BF8677', a2: '#A2C2CC', a3: '#CEA672', soft: '#EADBD2', disp: '"Cormorant Garamond",Georgia,serif', dw: 600, tex: 'topo',
    art: [['casa_caracol', 'right:2vw;top:9vh;width:12vw;transform:rotate(12deg)'], ['casa_pez', 'right:3vw;bottom:13vh;width:10vw;transform:rotate(-18deg)']] },
  'Zeru Lomas': { bg: '#FFFFFF', ink: '#161616', ac: '#A3313B', a2: '#7B7B7B', a3: '#D6CFC6', soft: '#F1EEEA', disp: '"Bodoni Moda",Georgia,serif', dw: 400, tex: '',
    art: [[ZERU_ART.a, 'right:-2vw;top:8vh;width:24vw'], [ZERU_ART.c, 'right:4vw;bottom:13vh;width:11vw']] },
  'Zeru San Ángel': { bg: '#FFFFFF', ink: '#161616', ac: '#7C2A32', a2: '#7B7B7B', a3: '#D6CFC6', soft: '#F1EEEA', disp: '"Bodoni Moda",Georgia,serif', dw: 400, tex: '',
    art: [[ZERU_ART.d, 'right:-1vw;top:8vh;width:20vw;transform:rotate(-8deg)'], [ZERU_ART.e, 'right:5vw;bottom:13vh;width:7vw']] },
  'Terra': { bg: '#EDE3CC', ink: '#19261E', ac: '#A3503A', a2: '#294434', a3: '#E2AF6D', soft: '#E2D6BA', disp: '"Cormorant Garamond",Georgia,serif', dw: 600, tex: '',
    art: [['terra_sello', 'right:3vw;top:12vh;width:22vw;opacity:.9']] },
  'Terra Cocktail Bar': { bg: '#19261E', ink: '#EDE3CC', ac: '#E2AF6D', a2: '#94A874', a3: '#294434', soft: '#294434', disp: '"Cormorant Garamond",Georgia,serif', dw: 600, tex: '',
    art: [['terra_sello', 'right:4vw;top:14vh;width:20vw;opacity:.18;filter:invert(1)']] }
};
const STAGE = { TOFU: 'TOFU, que nos conozcan', MOFU: 'MOFU, que nos consideren', BOFU: 'BOFU, que regresen' };
const COLORNAME = { Verde: 'Va bien', Amarillo: 'A medias', Rojo: 'Hay que moverle' };

/* Lo que dice cada marca. «*» = la pauta pudo influir. */
const MSG = {
  'Asadito de Mar': { portada: 'Su mejor mes en Instagram', sub: 'Récord de seguidores y más alcance sin pauta que en agosto.',
    why: '<b>Verde:</b> 2.4 de cada 100 la guardan o comparten (meta 1.5) y cada publicación llegó a 44% más cuentas sin pauta que en agosto.',
    top: 'El humor de oficina gana', topSub: 'La posada: 2,933 cuentas sin pauta y 206 compartidos.', bottom: '',
    si: 'Humor de oficina con un plan real.', no: 'Reels de antojo sin una idea detrás.' },
  'Tacos Romita': { portada: 'Toca recuperar alcance', sub: 'Las publicaciones llegaron a menos cuentas sin pauta que en agosto.',
    why: '<b>Rojo:</b> 0.7 de cada 100 la guardan o comparten (meta 1.5) y cada publicación llegó a 43% menos cuentas sin pauta que en agosto.',
    top: 'La curiosidad funciona', topSub: '«¿Cecina y jamón serrano?» fue la que más llegó y más seguidores trajo.', bottom: '',
    si: 'Preguntas curiosas y lo que pasa detrás de la barra.', no: 'Reels de antojo sin una idea detrás.' },
  'Pedazo de Cielo': { portada: 'Más del doble de conversaciones', sub: '91 conversaciones contra 41 en octubre.*',
    why: '<b>Verde:</b> 1.8 de cada 100 la guardan o comparten y llegaron 91 conversaciones (16 en agosto).*',
    top: 'Regalo y amistad conectan', topSub: 'La amiga que nunca llega con las manos vacías fue la más fuerte.', bottom: '',
    si: 'Reels de regalo y amistad.', no: 'Carruseles que solo avisan dónde pedir.' },
  'Casamarena': { portada: 'Más interacción que en agosto', sub: 'El siguiente paso: que la guarden y la compartan.',
    why: '<b>Amarillo:</b> 55 interacciones por publicación (29% más que en agosto), pero 1.3 de cada 100 la guardan o comparten (meta 1.5).',
    top: 'Ganan la mesa llena y el reel', topSub: 'Sea You Sunday y el langostino al ajillo.', bottom: '',
    si: 'Sea You Sunday en reel, con la mesa llena.', no: 'Carruseles de un platillo suelto.' },
  'Zeru Lomas': { portada: 'Un mes con el contenido del grupo', sub: 'El menú navideño del grupo y sus historias.',
    why: '<b>Amarillo:</b> 67 interacciones por publicación, pero 1.3 de cada 100 la guardan o comparten (meta 1.5).',
    top: 'Lo que salió en su perfil', topSub: 'Las publicaciones del menú navideño.', bottom: '',
    si: 'Eventos con comunidad, como el Mahjong.', no: 'Depender solo de publicaciones del grupo.' },
  'Zeru San Ángel': { portada: 'Casi el triple de interacción', sub: 'Contra agosto. Los reels jalaron más que los carruseles.',
    why: '<b>Amarillo:</b> 40 interacciones por publicación (más del doble que en agosto), pero 1.2 de cada 100 la guardan o comparten (meta 1.5).',
    top: 'Los reels ganan', topSub: 'El del menú navideño y el de desayunos y cenas.', bottom: '',
    si: 'Reels del lugar y del momento.', no: 'Carrusel tras carrusel de platillos.' },
  'Terra': { portada: 'Toca atraer seguidores', sub: 'Llegaron menos seguidores nuevos que en agosto.',
    why: '<b>Rojo:</b> 110 seguidores nuevos contra 606 en agosto. Es lo único que se puede medir hasta vincular su Instagram a Facebook.',
    top: 'Chefs y reconocimientos', topSub: 'Lo más visto del mes.', bottom: '',
    si: 'Chefs invitados, maridajes y reconocimientos.', no: 'Publicaciones sin un chef o una historia detrás.' }
};
const NOTE = {
  sem: 'El color junta dos cosas: si guardan y comparten lo que publicamos, y el número de su etapa contra agosto. Abajo dice por qué salió así.',
  num: 'Cada número abre su fila en el Excel. Comparo noviembre contra octubre.',
  fmt: 'Cuánto publicamos de cada formato y cuánto se quedan viendo los reels.',
  top: 'Las 3 que más funcionaron y las 3 que menos, sin contar lo pagado. Clic en la imagen abre Instagram.',
  hist: '«Sin saltar» es aproximado: 1 menos los toques para saltar o salir entre las vistas.',
  pauta: 'Gasto, costo por resultado y mejor y peor anuncio. Las barras son el gasto por día; las rojas, días sin pauta.',
  ene: 'Hablamos de enero porque la parrilla de diciembre ya está hecha. Lo de noviembre entra en la de enero. Es propuesta para Val.'
};

/* ---------- utilidades ---------- */
const H = (cls, html, art) => { const e = document.createElement('section'); e.className = 'slide ' + (cls || ''); e.innerHTML = html; e._art = art; return e; };
const N = (v, href, txt) => href ? `<a class="n" href="${href}" target="_blank" rel="noopener" title="Ver en el Excel">${txt ?? v}</a>` : (txt ?? v);
const cnt = (v, d = 0, pre = '') => `<span data-count="${v}" data-dec="${d}" data-pre="${pre}">${pre}${fmt(v, d)}</span>`;
const delta = (now, before, mode = 'pct') => {
  if (before == null || now == null) return '';
  let d, t;
  if (mode === 'pct' && before > 0) { d = now / before - 1; t = fmt(Math.abs(d) * 100) + '%'; }
  else { d = now - before; t = mode === 'sec' ? fmt(Math.abs(d), 1) + ' s' : mode === 'abs1' ? fmt(Math.abs(d), 1) : fmt(Math.abs(d)); }
  const c = Math.abs(d) < 0.005 ? 'eq' : d > 0 ? 'up' : 'down';
  return `<span class="delta ${c}">${c === 'eq' ? '=' : c === 'up' ? '▲' : '▼'} ${t}</span>`;
};
const vs = (now, before, lab = 'octubre', mode = 'pct', show = v => fmt(v)) => before == null ? '' : `<div class="vs">${delta(now, before, mode)}<span>vs ${lab} (${show(before)})</span></div>`;
const T = (tag, cls, text) => `<${tag} class="${cls} split">${text}</${tag}>`;
const postCard = (p, unit, k) => `<div class="post rv">${k ? `<span class="rank">${k}</span>` : ''}
  <a class="thumb" href="${p.ig}" target="_blank" rel="noopener" title="Abrir en Instagram" style="background-image:url('${p.img}')">${p.grupo ? '<b>Grupo</b>' : ''}</a>
  <div class="pbody"><span class="ptag">${p.fecha} nov, ${p.fmt.toLowerCase()}${p.pauta ? ', tuvo pauta' : ''}</span>
  <div class="pnum">${N(fmt(p.score), p.sheet)}<small>${unit}</small></div><div class="ptxt">${esc(p.txt)}</div>
  <div class="plinks"><a href="${p.ig}" target="_blank" rel="noopener">Ver en Instagram</a></div></div></div>`;
const ex = (p, t) => p ? `<a class="exlink" href="${p.ig}" target="_blank" rel="noopener"><span class="exthumb" style="background-image:url('${p.img}')"></span>${t}</a>` : '';
const bars = rows => `<div class="bars">${rows.map(r => `<div class="bar rv"><span>${r[0]}</span><div class="track"><div class="fill ${r[3] || ''}" data-w="${r[1]}"></div></div><b>${r[2]}</b></div>`).join('')}</div>`;
const artHTML = (list) => (list || []).map(([src, st]) => `<div class="art" style="${st}"><img alt="" src="${src.includes('/') ? src : IMG + src + '.webp'}"></div>`).join('');

/* ---------- láminas ---------- */
const S = [];
const add = (brand, title, build, data, note) => S.push({ brand, title, build, data, note: note || '' });
const M = R.marcas, G = 'grupo';
const byName = n => M.find(m => m.nombre === n);

add(G, 'Portada', () => H('', `<p class="eyebrow rv">Grupo Zeru, reporte de redes</p>
  ${T('h1', 't1', 'Noviembre 2026 en Instagram')}
  <p class="sub rv">Toca un número para ver su fila en el Excel y una publicación para abrirla en Instagram.</p>
  <div class="grid7" style="max-width:min(980px,70vw)">${M.map(m => `<a class="mini rv" href="#m${S.findIndex(s => s.brand === m.nombre) + 1}"><span class="dot ${m.semaforo}"></span><b>${m.nombre}</b><span class="small">${COLORNAME[m.semaforo]}</span></a>`).join('')}</div>`),
  R.sheet + '#gid=' + R.gid.Indice, 'Siete marcas, un color cada una. Primero el contexto del mes y cómo leer, luego marca por marca.');

add(G, 'Noviembre en el calendario', () => {
  const x = d => ((d - 0.5) / 31 * 100).toFixed(2) + '%';
  const ev = [
    [0.6, 'up first', '30 oct al 1 nov', 'Fórmula 1 en CDMX', 'Carrera en Día de Muertos.'],
    [2, 'dn', '2 nov', 'Menú navideño', 'Colaboración de todo el grupo.'],
    [7.5, 'dn', '7 y 8 nov', 'Food & Wine Festival', 'Campo Marte.'],
    [13, 'up', '13 nov', 'Nueva agencia', 'La Cocina que Vende.'],
    [17.5, 'dn', '16 al 19 nov', 'Pausa de pauta', 'Por el cambio de agencia.'],
    [27, 'up', '27 nov', 'Black Friday', 'Segunda ola de ofertas.']
  ];
  const up = M.filter(m => m.seg.netos > m.seg.netos_oct).length;
  return H('', `<p class="eyebrow rv">El contexto</p>${T('h2', 't2', 'Lo que pasó en noviembre')}
  <p class="sub rv">Buen Fin del <b>13 al 17</b>, en pleno cambio de agencia.</p>
  <div class="tl"><div class="band" style="left:${x(13)};width:${(5 / 31 * 100).toFixed(2)}%;background:var(--a3)" data-band></div>
    <div class="band" style="left:${x(16)};width:${(4 / 31 * 100).toFixed(2)}%;background:var(--rojo);height:12px;top:calc(50% + 24px)" data-band></div>
    <div class="axis"></div>
    ${[1, 5, 10, 15, 20, 25, 30].map(d => `<span class="tick" style="left:${x(d)}">${d}</span>`).join('')}
    ${ev.map(e => `<span class="dot" style="left:${x(e[0])}"></span><div class="ev ${e[1]}" style="left:${x(e[0])}"><span class="d">${e[2]}</span><b>${e[3]}</b>${e[4]}</div>`).join('')}
  </div>
  <div class="row rv" style="gap:12px"><span class="part"><i style="background:var(--a3)"></i>Buen Fin, 13 al 17</span><span class="part"><i style="background:var(--rojo)"></i>Pausa de pauta</span>
  <span class="part"><i style="background:var(--ac)"></i><b>${up} de 7</b>&nbsp;marcas ganaron más seguidores netos que en octubre</span></div>`);
}, tab('Buen_Fin'), 'Antes de entrar a las marcas: la Fórmula 1 abrió el mes, el menú navideño salió el 2 y el Buen Fin nos agarró cambiando de agencia.');

add(G, 'Cómo leer', () => H('', `<p class="eyebrow rv">Cómo leer este reporte</p>${T('h2', 't2', 'Un color por marca, que sale de dos preguntas')}
  <div class="eq">
    <div class="box rv grow"><p class="t3">1. ¿La guardan o la comparten?</p><p class="lab">De cada 100 que la vieron sin pauta. <b>1.5 o más</b> es verde, de 1 a 1.5 amarillo, menos de 1 rojo.</p></div>
    <span class="op rv">+</span>
    <div class="box rv grow"><p class="t3">2. ¿Mejoró su número clave?</p><p class="lab">Contra agosto, el mes sin pauta. <b>10% o más arriba</b> es verde, 10% o más abajo rojo, en medio amarillo.</p></div>
    <span class="op rv">=</span>
    <div class="box dark rv" style="text-align:center"><div class="row" style="justify-content:center;gap:6px"><span class="bulb Verde" style="width:34px;padding:0"></span><span class="bulb Amarillo" style="width:34px;padding:0"></span><span class="bulb Rojo" style="width:34px;padding:0"></span></div><p class="lab" style="margin-top:10px">Dos verdes: <b style="color:inherit">verde</b><br>Rojo con amarillo, o dos rojos: <b style="color:inherit">rojo</b><br>Lo demás: <b style="color:inherit">amarillo</b></p></div>
  </div>
  <p class="small rv"><b>*</b> la pauta pudo influir. Los rankings cuentan solo lo orgánico.</p>`),
  tab('Semaforo'), 'Dos preguntas: si guardan o comparten, y si su número clave mejoró contra agosto. Las dos juntas dan el color.');

add(G, 'Qué le pedimos a cada marca', () => {
  const lv = [['TOFU', 'Que nos conozcan', 'Alcance sin pauta por publicación', '#1A69C0', ['Asadito de Mar', 'Tacos Romita']],
    ['MOFU', 'Que nos consideren', 'Conversaciones, guardados, seguidores', '#7C5BA6', ['Pedazo de Cielo', 'Terra']],
    ['BOFU', 'Que regresen', 'Interacciones por publicación', '#A3313B', ['Casamarena', 'Zeru San Ángel', 'Zeru Lomas']]];
  return H('', `<p class="eyebrow rv">El embudo</p>${T('h2', 't2', 'Cada marca se mide por lo que le toca')}
  <div class="funnel">${lv.map((l, i) => `<div class="flv rv"><div class="k">${l[0]}<small>${l[1]}</small></div>
    <div class="shape" style="width:${100 - i * 18}%;background:${l[3]}">${l[4].map(n => `<em>${n}</em>`).join('')}<span style="font-weight:400;opacity:.85">${l[2]}</span></div></div>`).join('')}</div>
  `);
}, tab('Notas'), 'TOFU, MOFU y BOFU. Asadito y Romita para que nos conozcan, Pedazo y Terra para que nos consideren, Casamarena y los Zeru para que regresen.');

for (const m of M) {
  const B = m.nombre, msg = MSG[B], L = m.links, th = THEME[B];
  const art = th.art;
  // 1. semáforo y por qué
  add(B, 'Semáforo', () => H('', `<p class="eyebrow rv">${B}</p>${T('h1', 't1', msg.portada)}
    <div class="hero"><a class="bulb ${m.semaforo} rv" href="${L.sem}" target="_blank" rel="noopener" style="text-decoration:none">${COLORNAME[m.semaforo]}</a>
    <div style="display:flex;flex-direction:column;gap:14px"><p class="sub rv">${msg.sub}</p><p class="why rv">${msg.why}</p>
    <div class="parts rv">${m.color_senal ? `<span class="part"><i class="${m.color_senal}"></i>Guardan o comparten: ${N(fmt(m.senal, 1), L.sem)} de cada 100</span>` : ''}
    <span class="part"><i class="${m.color_etapa}"></i>${m.metrica}: ${N(fmt(m.met[2], m.met[2] < 100 ? 1 : 0), L.sem)} (agosto ${fmt(m.met[0])})</span></div></div></div>`, art), L.sem, NOTE.sem);

  // 2. números del mes
  add(B, 'Números del mes', () => {
    const s = m.seg, k = [];
    if (m.funnel === 'TOFU') {
      k.push(`<div class="kpi lead rv"><div class="big">${N(cnt(m.met[2]), L.sem)}</div><p class="lab"><b>cuentas por publicación, sin pauta</b></p>${vs(m.met[2], m.met[1], 'octubre')}</div>`);
      k.push(`<div class="kpi rv"><div class="mid">${N(cnt(m.org_total[1]), L.seg)}</div><p class="lab"><b>cuentas nos vieron solo sin pauta</b> en todo el mes</p>${vs(m.org_total[1], m.org_total[0])}</div>`);
    } else if (B === 'Pedazo de Cielo') {
      k.push(`<div class="kpi lead rv"><div class="big">${N(cnt(m.met[2]), L.sem)}</div><p class="lab"><b>conversaciones en Instagram*</b></p>${vs(m.met[2], m.met[1], 'octubre', 'pct')}</div>`);
      k.push(`<div class="kpi rv"><div class="mid">${N(cnt(m.embudo[1]), L.seg)}</div><p class="lab"><b>visitas al perfil</b></p>${vs(m.embudo[1], 986)}</div>`);
    } else if (B === 'Terra') {
      k.push(`<div class="kpi lead rv"><div class="big">${N(cnt(s.nuevos), L.seg)}</div><p class="lab"><b>seguidores nuevos</b> (agosto: 606)</p>${vs(s.nuevos, s.nuevos_oct)}</div>`);
    } else {
      k.push(`<div class="kpi lead rv"><div class="big">${N(cnt(m.met[2]), L.sem)}</div><p class="lab"><b>interacciones por publicación</b></p>${vs(m.met[2], m.met[1], 'octubre')}</div>`);
    }
    if (m.senal != null) k.push(`<div class="kpi rv"><div class="mid">${N(cnt(m.senal, 1), L.sem)}</div><p class="lab"><b>de cada 100 la guardan o comparten</b> (meta 1.5)</p>${vs(m.senal, m.senal_oct, 'octubre', 'abs1', v => fmt(v, 1))}</div>`);
    if (B !== 'Terra') k.push(`<div class="kpi rv"><div class="mid">${N(cnt(s.nuevos), L.seg)}</div><p class="lab"><b>seguidores nuevos</b></p>${vs(s.nuevos, s.nuevos_oct)}</div>`);
    k.push(`<div class="kpi rv"><div class="mid">${N(cnt(s.netos, 0, s.netos > 0 ? '+' : ''), L.seg)}</div><p class="lab"><b>seguidores netos</b> (${fmt(s.nuevos)} llegaron, ${fmt(s.fueron)} se fueron)</p>${vs(s.netos, s.netos_oct, 'octubre', 'abs', sgn)}</div>`);
    const tot = s.alc_f != null && s.alc_nf != null ? s.alc_f + s.alc_nf : null;
    const pf = tot ? s.alc_f / tot : null, pp = s.alc && s.alc_pag != null ? s.alc_pag / s.alc : null;
    const ttl = { TOFU: 'Cuánta gente nos encontró', MOFU: 'Cuánta gente se acercó', BOFU: 'Cuánto se movió la comunidad' }[m.funnel];
    return H('', `<p class="eyebrow rv">${B}, números de noviembre</p>${T('h2', 't2', ttl)}
    <div class="kpis">${k.join('')}</div>
    ${tot ? `<div class="row rv" style="align-items:center"><div class="grow"><p class="lab" style="margin:0 0 6px"><b>Quién nos vio</b></p><div class="sbar"><div style="background:var(--ink);color:var(--bg)" data-w="${pf * 100}">${pct(pf)} ya nos seguía</div><div style="background:var(--a3);color:var(--ink)" data-w="${(1 - pf) * 100}">${pct(1 - pf)} público nuevo</div></div></div>
      <div class="grow"><p class="lab" style="margin:0 0 6px"><b>Cómo llegamos</b></p><div class="sbar"><div style="background:var(--a2);color:var(--ink)" data-w="${(1 - pp) * 100}">${pct(1 - pp)} sin pauta</div><div style="background:var(--ac);color:#fff" data-w="${pp * 100}">${pct(pp)} con pauta</div></div></div></div>
      <p class="small rv">${N(fmt(s.alc), L.seg)} cuentas alcanzadas en el mes.</p>`
      : `<p class="small rv">Al vincular su Instagram a Facebook podremos ver su alcance.</p>`}`, art);
  }, L.seg, NOTE.num);

  // 3. qué publicamos (los conteos viven en el Excel; aquí solo la dirección)
  add(B, 'Qué publicamos', () => {
    const t = m.tipos, r = m.reels, NM = { Reel: 'Reels', Carrusel: 'Carruseles', Foto: 'Fotos', Historia: 'Historias' };
    const dir = x => x.nov > x.oct ? ['up', 'Más que en octubre'] : x.nov < x.oct ? ['down', 'Menos que en octubre'] : ['eq', 'Igual que en octubre'];
    const best = t.filter(x => x.alc_nov != null).sort((a, b) => b.alc_nov - a.alc_nov)[0];
    return H('', `<p class="eyebrow rv">${B}, qué publicamos</p>${T('h2', 't2', best ? `Los ${NM[best.t].toLowerCase()} llegaron más lejos` : 'Qué publicamos')}
    <div class="fmt">${t.filter(x => x.nov || x.oct).map(x => { const d = dir(x); return `<a class="fcard rv" href="${x.link}" target="_blank" rel="noopener"><b class="t3">${NM[x.t]}</b>
      <span class="delta ${d[0]}" style="width:fit-content">${d[0] === 'up' ? '▲' : d[0] === 'down' ? '▼' : '='} ${d[1]}</span>
      ${x.alc_nov != null ? `<div class="mid" style="margin-top:6px">${cnt(x.alc_nov)}</div><span class="small">cuentas en promedio</span>` : '<span class="small">Meta no da su alcance</span>'}</a>`; }).join('')}</div>
    ${r.nov[0] != null ? `<div class="box rv"><div class="row" style="align-items:center"><div class="mid">${N(cnt(r.nov[0], 1), L.reels)} s</div>
      <div class="grow"><p class="lab" style="margin:0"><b>Se quedan viendo cada reel</b>, en promedio</p>${vs(r.nov[0], r.oct[0], 'octubre', 'sec', v => fmt(v, 1) + ' s')}
      <div class="meter"><b data-w="${Math.min(100, r.nov[0] / 15 * 100)}"></b><i style="left:${r.oct[0] / 15 * 100}%" title="octubre"></i></div></div></div></div>` : ''}`, art);
  }, L.tipos, NOTE.fmt);

  // 4. mejores y peores
  add(B, 'Mejores y peores', () => H('', `<p class="eyebrow rv">${B}, publicaciones</p>${T('h2', 't2', msg.top)}<p class="sub rv">${msg.topSub}</p>
    <div><p class="sect rv"><i style="background:var(--verde)"></i>Las que más funcionaron</p><div class="posts">${m.top.map((p, i) => postCard(p, m.unidad, i + 1)).join('')}</div></div>
    ${m.bottom.length ? `<div><p class="sect rv"><i style="background:var(--rojo)"></i>Las que menos</p><div class="posts">${m.bottom.map(p => postCard(p, m.unidad)).join('')}</div></div>` : `<p class="sub rv">${m.n} publicaciones en el mes: no alcanza para unas «peores 3».</p>`}`), L.pub, NOTE.top + (msg.bottom ? ' ' + msg.bottom : ''));

  // 5. historias
  if (m.hist) add(B, 'Historias', () => {
    const h = m.hist, part = h.total > h.n;
    return H('', `<p class="eyebrow rv">${B}, historias</p>${T('h2', 't2', `La mejor historia retuvo al ${pct(h.mejor.s)}`)}
    <p class="sub rv">Las historias informan. El reto para enero: que inviten a responder.</p>
    <div class="row">
      <div class="box grow rv"><p class="sect"><i style="background:var(--verde)"></i>La que más retuvo</p><div class="row" style="align-items:center"><div class="phone"><b>${+h.mejor.f.slice(3, 5)} nov</b>${esc(h.mejor.t)}</div><div><div class="mid">${N(pct(h.mejor.s), h.sheet)}</div><p class="lab">sin saltar, ${fmt(h.mejor.v)} vistas</p></div></div></div>
      <div class="box grow rv"><p class="sect"><i style="background:var(--rojo)"></i>La que menos</p><div class="row" style="align-items:center"><div class="phone" style="opacity:.6"><b>${+h.peor.f.slice(3, 5)} nov</b></div><div><div class="mid">${N(pct(h.peor.s), h.sheet)}</div><p class="lab">sin saltar, ${fmt(h.peor.v)} vistas</p></div></div></div>
      <div class="grow rv" style="align-self:center">${bars([['Video', (h.video || 0) * 100, h.video != null ? pct(h.video) : 's/d'], ['Foto', (h.foto || 0) * 100, h.foto != null ? pct(h.foto) : 'no hubo', 'b']])}
        </div></div>`, art);
  }, m.hist.sheet, NOTE.hist);

  // 6. pauta
  if (m.pauta) add(B, 'Pauta', () => {
    const p = m.pauta, mx = Math.max(...p.dias, 1), off = p.dias.slice(12, 17).filter(v => v === 0).length;
    return H('', `<p class="eyebrow rv">${B}, pauta</p>${T('h2', 't2', 'Así se movió la pauta')}
    <div class="kpis"><div class="kpi lead rv"><div class="big">${N(money(p.gasto), p.sheet)}</div><p class="lab"><b>gastados en noviembre</b></p></div>
      <div class="kpi rv"><div class="mid">${N(money2(p.cpr), p.sheet)}</div><p class="lab"><b>por ${p.resultado}</b>, ${fmt(p.res)} en total</p></div>
      <div class="kpi rv"><p class="sect"><i style="background:var(--verde)"></i>Mejor anuncio</p><a href="${p.mejor.ig}" target="_blank" rel="noopener">${esc(p.mejor.n)}</a><p class="lab"><b>${money2(p.mejor.cpr)}</b> por ${p.resultado}</p>
        <p class="sect" style="margin-top:12px"><i style="background:var(--rojo)"></i>Peor anuncio</p><a href="${p.peor.ig}" target="_blank" rel="noopener">${esc(p.peor.n)}</a><p class="lab"><b>${money2(p.peor.cpr)}</b> por ${p.resultado}</p></div></div>
    <div class="rv"><p class="lab" style="margin:0 0 8px"><b>Gasto por día.</b> En tono claro, el Buen Fin.</p>
    <div class="days">${p.dias.map((v, i) => `<span class="${i >= 12 && i <= 16 ? 'bf' : ''} ${v === 0 ? 'zero' : ''}" data-h="${v / mx * 100}" title="${i + 1} nov: ${money(v)}"></span>`).join('')}</div>
    <div class="daylab">${p.dias.map((v, i) => `<span>${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ''}</span>`).join('')}</div></div>`, art);
  }, m.pauta.sheet, NOTE.pauta);

  // 7. enero
  add(B, 'Enero', () => {
    const r = m.rep, lb = ['Descubrir', 'Conectar', 'Vender'], cls = ['', 'b', 'c'], e = m.embudo;
    const i = r.ene.indexOf(Math.max(...r.ene));
    const st = e ? [['Nos vieron', e[0]], ['Visitaron el perfil', e[1]], ['Dieron clic o escribieron', e[2]], ['Nos empezaron a seguir', e[3]]] : null;
    return H('', `<p class="eyebrow rv">${B}, la parrilla de enero</p>${T('h2', 't2', `${r.ene[i] / 10} de cada 10 publicaciones para ${['que nos descubran', 'conectar', 'vender'][i]}`)}
    <p class="small rv"><b>¿Por qué enero?</b> La parrilla de diciembre ya está hecha.</p>
    <div class="row"><div class="grow">${bars(lb.map((l, j) => [l, r.ene[j], `${r.ene[j] / 10} de 10`, cls[j]]))}
      </div>
    <div class="grow do rv"><div class="yes"><h4>Funcionó, vale repetir</h4><p>${msg.si}</p>${ex(m.top[0], 'Ver el ejemplo que funcionó')}</div><div class="no"><h4>No vale la pena replicar</h4><p>${msg.no}</p>${ex(m.bottom.length ? m.bottom[m.bottom.length - 1] : m.top[m.top.length - 1], 'Ver el ejemplo a no repetir')}</div></div></div>
    ${st ? `<div class="mini-fun rv"><span>Noviembre:</span>${st.map((x, j) => `${j ? '<span class="ch">›</span>' : ''}<span class="st"><b>${N(fmt(x[1]), m.embudo_link)}</b>${x[0]}</span>`).join('')}</div>` : `<div class="mini-fun rv">Noviembre: <b>${fmt(m.seg.nuevos)}</b> seguidores nuevos.</div>`}`, art);
  }, m.rep.sheet, NOTE.ene);

  if (B === 'Terra') add('Terra Cocktail Bar', 'Terra Cocktail Bar', () => {
    const a = R.tc.acc;
    return H('', `<p class="eyebrow rv">@terra_cocktailbar</p>${T('h2', 't2', 'Más publicaciones, ahora toca el alcance')}
    <div class="kpis"><div class="kpi lead rv"><div class="big">${N(cnt(R.tc.posts), R.tc.sheet)}</div><p class="lab"><b>publicaciones</b> (octubre: 1)</p></div>
    <div class="kpi rv"><div class="mid">${N(cnt(a.nov.reach), R.tc.sheet)}</div><p class="lab"><b>cuentas alcanzadas</b></p>${vs(a.nov.reach, a.oct.reach)}</div>
    <div class="kpi rv"><div class="mid">${N(cnt(a.followers_now), R.tc.sheet)}</div><p class="lab"><b>seguidores</b>, ${sgn(a.nov.new - a.nov.lost)} netos en el mes</p></div></div>
    `, THEME['Terra Cocktail Bar'].art);
  }, R.tc.sheet, 'El bar ya aparece en Business Suite. Publicó más, pero llegó a menos cuentas que en octubre.');
}

add(G, 'Así quedó noviembre', () => H('', `<p class="eyebrow rv">Cierre</p>${T('h2', 't2', 'Así quedó noviembre')}
  <div class="grid7">${M.map(m => `<a class="mini rv" href="${m.links.sem}" target="_blank" rel="noopener"><span class="dot ${m.semaforo}"></span><b>${m.nombre}</b><span class="small">${COLORNAME[m.semaforo]}</span><span class="small">${m.metrica}: <b>${fmt(m.met[2], m.met[2] < 100 ? 1 : 0)}</b></span><span class="small">Seguidores netos: <b>${sgn(m.seg.netos)}</b></span></a>`).join('')}</div>
  <p class="sub rv"><b>Romita y Terra</b> son la prioridad de enero.</p>`),
  tab('Semaforo'), 'Los siete colores. Romita y Terra son las prioridades de enero.');

add(G, 'Objetivos por marca', () => {
  const O = [['Asadito de Mar', '1,000 cuentas sin pauta por publicación', '996'], ['Tacos Romita', 'Volver a 965 cuentas por publicación y reels de 9 segundos', '551'], ['Pedazo de Cielo', '100 conversaciones al mes', '91'], ['Terra', '300 seguidores nuevos al mes y vincular su Instagram', '110'], ['Casamarena', '60 interacciones por publicación', '55'], ['Zeru San Ángel', '45 interacciones por publicación', '40'], ['Zeru Lomas', '4 publicaciones propias al mes', '0']];
  return H('', `<p class="eyebrow rv">Propuesta para medir mejor</p>${T('h2', 't2', 'Un objetivo claro por marca')}
  <p class="sub rv">Ejemplos para validar. Con una meta, el color se mide contra ella.</p>
  <table class="tbl rv"><tr><th>Marca</th><th>Objetivo de ejemplo</th><th>Noviembre</th></tr>${O.map(o => `<tr><td><b>${o[0]}</b></td><td>${o[1]}</td><td>${N(o[2], tab('Objetivos_Propuestos'))}</td></tr>`).join('')}</table>`);
}, tab('Objetivos_Propuestos'), 'Esto es propuesta: un número meta por marca para que el color se mida contra su objetivo.');

add(G, 'De la vista a la venta', () => {
  const a = byName('Asadito de Mar').embudo;
  const st = [['Nos vieron', a[0], 100], ['Visitaron el perfil', a[1], a[1] / a[0] * 100], ['Clic o mensaje', a[2], a[2] / a[0] * 100], ['Reservaron o compraron', null, 0]];
  return H('', `<p class="eyebrow rv">Propuesta a futuro</p>${T('h2', 't2', 'Fórmulas de conversión: de que nos vean a que compren')}
  <p class="sub rv">Ejemplo con Asadito. El último paso sale de <b>OpenTable, WhatsApp y caja</b>.</p>
  <div class="bars">${st.map((x, i) => `<div class="bar rv"><span>${x[0]}</span><div class="track" style="height:28px"><div class="fill ${i === 3 ? 'c' : ''}" data-w="${x[2]}"></div></div><b>${x[1] != null ? N(fmt(x[1]), tab('Objetivos_Propuestos')) : 'falta dato'}</b></div>`).join('')}</div>
  <div class="row rv"><div class="box grow"><p class="lab" style="margin:0"><b>% que visitó el perfil</b> = visitas ÷ alcance = ${fmt(a[1] / a[0] * 100, 1)}%</p></div>
  <div class="box grow"><p class="lab" style="margin:0"><b>% de vista a venta</b> = ventas atribuidas ÷ alcance</p></div></div>`);
}, tab('Objetivos_Propuestos'), 'Es propuesta para después: cruzar Instagram con reservas y pedidos para saber cuánto vende cada publicación.');

add(G, 'Parrillas en widgets', () => H('', `<p class="eyebrow rv">Propuesta de trabajo</p>${T('h2', 't2', 'Las parrillas de enero, en un widget')}
  <div class="row" style="align-items:center"><div class="grow" style="flex:1.25"><a class="shot rv" href="https://claude.ai/artifact/7HPsc7UxPNKn7oRdSpB7Nw" target="_blank" rel="noopener" style="display:block"><img src="img/parrilla_romita.webp" alt="Parrilla de Tacos Romita en un widget de Claude: vista del feed con las piezas por publicar"></a></div>
  <div class="grow steps"><div class="rv"><span class="when">Hoy</span><p class="sub" style="margin:0">Ya existe la de <b>Tacos Romita</b>.</p></div>
  <div class="rv"><span class="when">Enero</span><p class="sub" style="margin:0"><b>Todas las marcas</b>, con su manual.</p></div>
  <div class="rv"><span class="when">Marzo</span><p class="sub" style="margin:0"><b>Dominio propio</b>, como esta presentación.</p></div></div></div>`),
  'https://claude.ai/artifact/7HPsc7UxPNKn7oRdSpB7Nw', 'La parrilla de Romita ya vive en un widget. Propongo hacer así las de enero y en marzo darles dominio propio.');

add(G, 'Benchmark en el Excel', () => H('', `<p class="eyebrow rv">Para quien quiera más</p>${T('h2', 't2', 'La competencia está en el Excel')}
  <p class="sub rv">3 competidores por marca: seguidores, crecimiento y lo que mejor les funcionó.</p>
  <div class="row rv" style="gap:12px"><a class="cta" href="${tab('Competencia')}" target="_blank" rel="noopener">Abrir el benchmark</a><a class="cta" style="background:transparent;color:var(--ink);border:1px solid var(--line)" href="${tab('Indice')}" target="_blank" rel="noopener">Ver todo el Excel</a></div>`),
  tab('Competencia'), 'El benchmark de competencia vive en el Excel, con su liga.');

/* ---------- motor ---------- */
let cur = -1, el = null, curBrand = null;
const PRESENTER = new URLSearchParams(location.search).has('presenter');
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('redes-nov') : null;
const theme = b => {
  const t = THEME[b] || THEME.grupo, r = document.documentElement.style;
  for (const k of ['bg', 'ink', 'ac', 'a2', 'a3', 'soft']) r.setProperty('--' + k, t[k]);
  r.setProperty('--disp', t.disp); r.setProperty('--dw', t.dw); r.setProperty('--dls', t.dls || '0');
  r.setProperty('--line', t.ink + '24'); r.setProperty('--mute', t.ink + 'A0');
  r.setProperty('--card', b === 'Terra Cocktail Bar' ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.62)');
  document.body.dataset.tex = t.tex || '';
};
function splitWords(root) {
  root.querySelectorAll('.split').forEach(h => { h.innerHTML = h.innerHTML.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="w"><span>${w}</span></span>`).join(''); });
}
function animate(root) {
  splitWords(root);
  const rv = [...root.querySelectorAll('.rv')], words = root.querySelectorAll('.split .w>span'), arts = root.querySelectorAll('.art');
  root.querySelectorAll('.sbar>div[data-w]').forEach(e => { if (+e.dataset.w < 14) e.textContent = ''; });
  if (REDUCE) {
    root.querySelectorAll('[data-w]').forEach(e => e.style.width = Math.min(100, +e.dataset.w) + '%');
    root.querySelectorAll('[data-h]').forEach(e => { if (!e.classList.contains('zero')) e.style.height = Math.max(2, +e.dataset.h) + '%'; });
    root.querySelectorAll('.tl .axis').forEach(e => e.style.transform = 'none'); root.querySelectorAll('.tl .dot').forEach(e => e.style.transform = 'none');
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from(words, { yPercent: 110, rotate: 4, duration: 1, stagger: .045 }, .05)
    .fromTo(rv, { opacity: 0, y: 34, rotateX: -10 }, { opacity: 1, y: 0, rotateX: 0, duration: .9, stagger: .05 }, .2)
    .from(arts, { opacity: 0, y: 80, scale: .8, rotate: (i) => i % 2 ? 14 : -14, duration: 1.6, stagger: .12, ease: 'back.out(1.4)' }, .15);
  root.querySelectorAll('[data-w]').forEach((e, i) => tl.to(e, { width: Math.max(0, Math.min(100, +e.dataset.w)) + '%', duration: 1.3 }, .45 + i * .06));
  root.querySelectorAll('[data-h]').forEach((e, i) => { if (!e.classList.contains('zero')) tl.to(e, { height: Math.max(2, +e.dataset.h) + '%', duration: .9 }, .4 + i * .02); });
  root.querySelectorAll('[data-count]').forEach(e => { const to = +e.dataset.count, dec = +(e.dataset.dec || 0), pre = e.dataset.pre || '', o = { v: 0 }; tl.to(o, { v: to, duration: 1.6, onUpdate: () => e.textContent = pre + fmt(o.v, dec) }, .35); });
  root.querySelectorAll('.tl .axis').forEach(e => tl.to(e, { scaleX: 1, duration: 1.4, ease: 'power3.inOut' }, .3));
  root.querySelectorAll('.tl [data-band]').forEach((e, i) => tl.from(e, { scaleX: 0, duration: .8 }, 1.1 + i * .2));
  root.querySelectorAll('.tl .dot').forEach((e, i) => tl.to(e, { scale: 1, duration: .5, ease: 'back.out(3)' }, .6 + i * .16));
  root.querySelectorAll('.tl .ev').forEach((e, i) => tl.from(e, { opacity: 0, y: e.classList.contains('up') ? 18 : -18, duration: .7 }, .7 + i * .16));
  root.querySelectorAll('.bulb').forEach(e => tl.from(e, { scale: .4, rotate: -40, duration: 1.2, ease: 'elastic.out(1,.55)' }, .25));
  root.querySelectorAll('.shape').forEach((e, i) => tl.from(e, { scaleX: .2, opacity: 0, duration: 1, ease: 'power4.out' }, .3 + i * .15));
}
function parallax(e) {
  if (REDUCE || !el) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  el.querySelectorAll('.art').forEach((a, i) => gsap.to(a, { x: x * (18 + i * 10), y: y * (14 + i * 8), duration: 1.2, ease: 'power2.out', overwrite: 'auto' }));
}
function curtain(b, done) {
  const t = THEME[b] || THEME.grupo, c = $('#curtain');
  if (REDUCE || !c) return done();
  c.style.background = t.ac; c.style.color = b === 'Terra Cocktail Bar' ? t.bg : '#fff';
  c.style.setProperty('--cdisp', t.disp); c.style.setProperty('--cdw', t.dw);
  c.querySelector('b').textContent = b === G ? 'Grupo Zeru' : b;
  gsap.timeline().set(c, { transformOrigin: 'bottom', scaleY: 0 })
    .to(c, { scaleY: 1, duration: .42, ease: 'power3.in' })
    .fromTo(c.querySelector('b'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .35 }, '-=.05')
    .add(done)
    .set(c, { transformOrigin: 'top' })
    .to(c.querySelector('b'), { opacity: 0, duration: .2 }, '+=.25')
    .to(c, { scaleY: 0, duration: .5, ease: 'power3.out' });
}
function go(i) {
  i = Math.max(0, Math.min(S.length - 1, i)); if (i === cur) return;
  const dir = i > cur ? 1 : -1, first = cur < 0; cur = i; const s = S[i];
  const swap = () => {
    theme(s.brand); $('#brandName').textContent = s.brand === G ? 'Grupo Zeru' : s.brand;
    const mm = R.marcas.find(x => x.nombre === s.brand); $('#stageTag').textContent = mm ? STAGE[mm.funnel] : '';
    const same = S.filter(x => x.brand === s.brand), k = same.indexOf(s);
    $('#dots').innerHTML = same.length > 1 ? same.map((x, j) => `<i class="${j === k ? 'on' : j < k ? 'done' : ''}" title="${esc(x.title)}"></i>`).join('') : '';
    $('#pos').textContent = `${i + 1} de ${S.length}`; $('#data').href = s.data || R.sheet;
    const old = el; el = s.build();
    if (el._art) { const full = s.title === 'Semáforo' || s.brand === 'Terra Cocktail Bar'; el.insertAdjacentHTML('afterbegin', artHTML(full ? el._art : [[el._art[0][0], 'right:2vw;top:7.5vh;width:5.5vw;opacity:.55' + (el._art[0][1].includes('invert') ? ';filter:invert(1)' : '')]])); }
    else if (s.brand === G) el.insertAdjacentHTML('afterbegin', artHTML(i === 0 ? THEME.grupo.art : [[ZERU_ART.a, 'right:2vw;top:7.5vh;width:5.5vw;opacity:.6']]));
    $('#stage').appendChild(el);
    if (old) gsap.to(old, { opacity: 0, x: -60 * dir, duration: REDUCE ? 0 : .3, ease: 'power2.in', onComplete: () => old.remove() });
    animate(el); history.replaceState(null, '', '#m' + (i + 1)); broadcast();
  };
  if (!first && s.brand !== curBrand) { curBrand = s.brand; curtain(s.brand, swap); } else { curBrand = s.brand; swap(); }
}
addEventListener('mousemove', parallax);
let rws = null, rcode = sessionStorage.getItem('redes-sala'), rwait = 500;
const roomCode = () => { if (!rcode) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; rcode = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => A[b % A.length]).join(''); sessionStorage.setItem('redes-sala', rcode); } return rcode; };
function remoteConnect() {
  if (rws && rws.readyState <= 1) return;
  rws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/sala/' + roomCode());
  rws.onopen = () => { rwait = 500; broadcast(); };
  rws.onclose = () => setTimeout(remoteConnect, rwait = Math.min(rwait * 2, 6000));
  rws.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d.t === 'hello') { broadcast(); const st = $('#rmSt'); st.textContent = 'Celular conectado. Ya puedes cerrar esta ventana.'; st.classList.add('ok'); } if (d.t === 'cmd') go(cur + (d.c === 'next' ? 1 : -1)); };
}
function remoteOpen() {
  remoteConnect(); const url = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}remote.html?s=${roomCode()}`;
  const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  $('#rmUrl').textContent = url.replace(/^https?:\/\//, ''); $('#remoteM').hidden = false;
}
function broadcast() {
  if (PRESENTER) return; const s = S[cur], n = S[cur + 1]; if (!s) return;
  const msg = { t: 'state', pos: `${cur + 1} de ${S.length}`, title: s.title, note: s.note, ch: s.brand === G ? 'Grupo Zeru' : s.brand, next: n ? n.title : 'Fin' };
  if (rws && rws.readyState === 1) rws.send(JSON.stringify(msg)); if (bc) bc.postMessage(msg);
}
if (PRESENTER) {
  document.body.classList.add('presenter'); const t0 = { v: Date.now() }; $('#pTimer').onclick = () => t0.v = Date.now();
  setInterval(() => { const s = Math.floor((Date.now() - t0.v) / 1000); $('#pTimer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); $('#pClock').textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); }, 500);
  bc.onmessage = ({ data }) => { if (data.t !== 'state') return; $('#pNow').textContent = data.ch + ' - ' + data.title; $('#pNotes').textContent = data.note; $('#pNext').innerHTML = `<span class="plab">Sigue</span><b>${esc(data.next)}</b>`; $('#pCount').textContent = data.pos; };
  const send = c => bc.postMessage({ t: 'cmd', c }); $('#pPrev').onclick = () => send('prev'); $('#pNextB').onclick = () => send('next');
  addEventListener('keydown', e => { if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) send('next'); if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) send('prev'); });
  bc.postMessage({ t: 'hello' });
} else {
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'f' || e.key === 'F') $('#fsB').click();
    else if (e.key === 'p' || e.key === 'P') window.open(location.pathname + '?presenter', 'redes-presentador', 'width=1200,height=780');
  });
  let acc = 0, lock = 0;
  addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n < lock) return; acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(acc) > 70) { acc > 0 ? next() : prev(); acc = 0; lock = n + 900; } }, { passive: false });
  let t0 = null;
  addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)(); });
  $('#next').onclick = next; $('#prev').onclick = prev;
  $('#fsB').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  document.addEventListener('fullscreenchange', () => document.body.classList.toggle('fs', !!document.fullscreenElement));
  $('#remoteB').onclick = remoteOpen; $('.rm-x').onclick = () => $('#remoteM').hidden = true; $('#remoteM').onclick = e => { if (e.target.id === 'remoteM') $('#remoteM').hidden = true; };
  if (rcode) remoteConnect();
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') (data.c === 'next' ? next : prev)(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const m = location.hash.match(/^#m(\d+)$/); if (m && +m[1] - 1 !== cur) go(+m[1] - 1); });
  const m0 = location.hash.match(/^#m(\d+)$/);
  document.fonts.ready.then(() => go(m0 ? +m0[1] - 1 : 0));
  window.__go = go; window.__S = S;
}
})();
