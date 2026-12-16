/* Reporte de redes - noviembre 2026. Una lámina = una idea. Datos en js/data.js (sale del Excel de respaldo). */
(() => {
const R = window.R, $ = s => document.querySelector(s);
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (v, d = 0) => v == null || isNaN(v) ? 's/d' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = v => '$' + fmt(v, 0), money2 = v => '$' + fmt(v, 2);
const sgn = v => (v > 0 ? '+' : '') + fmt(v);
const pct = v => fmt(v * 100) + '%';
const dia = f => +f.slice(3, 5) + ' nov';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Colores por marca. Asadito, Pedazo y Casamarena salen de su manual de identidad.
   Romita, Lomas, San Ángel y Terra son PROVISIONALES hasta tener su manual (cambiar aquí). */
const THEME = {
  grupo:        { bg: '#F6F2E9', ink: '#09093A', ac: '#1E3B2C', soft: '#E4E4DF', sand: '#CDBFA6', name: 'Grupo Zeru' },
  'Asadito de Mar': { bg: '#F4F3F1', ink: '#1D2340', ac: '#394DA5', soft: '#D3E2FB', sand: '#CAB5A0' },
  'Tacos Romita':   { bg: '#F5EFE6', ink: '#2A1A14', ac: '#B4472C', soft: '#EFDCCF', sand: '#D9B48F' },
  'Pedazo de Cielo':{ bg: '#F7F1E7', ink: '#1B2A3A', ac: '#1A7AD9', soft: '#DCE9F7', sand: '#CDB79E' },
  'Casamarena':     { bg: '#F4EAE4', ink: '#3A2E28', ac: '#BF8677', soft: '#DAEBEF', sand: '#C9B6A7' },
  'Zeru Lomas':     { bg: '#F2EFEA', ink: '#1E1E1E', ac: '#8C6A43', soft: '#E6DED2', sand: '#BFA98C' },
  'Zeru San Ángel': { bg: '#F2EFEA', ink: '#1E1E1E', ac: '#7A5230', soft: '#E6DED2', sand: '#BFA98C' },
  'Terra':          { bg: '#EFEDE6', ink: '#232A20', ac: '#4F5E3E', soft: '#DCE0D0', sand: '#B9AE93' },
  'Terra Cocktail Bar': { bg: '#232A20', ink: '#EFEDE6', ac: '#C9B98F', soft: '#3A4434', sand: '#8C8A6A' }
};
const COLORNAME = { Verde: 'Bien', Amarillo: 'Más o menos', Rojo: 'Hay que moverle' };

/* Lo que dice cada marca, en una frase. Cifras del Excel; «*» = la pauta pudo influir. */
const MSG = {
  'Asadito de Mar': { portada: 'Su mejor mes: más seguidores que nunca, casi todos con pauta.', top: 'El humor «godín» gana: la posada llegó a 2,933 cuentas sin pauta y la compartieron 206 veces.', bottom: 'Los reels de «relación con el aguachile» no prendieron.', repetir: 'Humor de oficina con un plan real (posada, comida).', dejar: 'Reels genéricos de antojo sin chiste.' },
  'Tacos Romita': { portada: 'Llegamos a menos gente sin pauta que en agosto.', top: 'La curiosidad funciona: «¿cecina y jamón serrano?» fue la que más llegó y la que más seguidores trajo.', bottom: 'Los reels de «antojo» sin historia se quedaron abajo de 340 cuentas.', repetir: 'Preguntas curiosas sobre el producto y detrás de la barra.', dejar: 'Reels de antojo sin una idea detrás.' },
  'Pedazo de Cielo': { portada: 'Más del doble de conversaciones que en octubre.*', top: 'La amiga que nunca llega con las manos vacías: regalo y amistad conectan.', bottom: 'El carrusel de «pídela por app» casi no movió a nadie.', repetir: 'Reels de regalo y amistad.', dejar: 'Carruseles solo para avisar dónde pedir.' },
  'Casamarena': { portada: 'Más interacción que en agosto, gracias en parte a las publicaciones del grupo.', top: 'Lo que más jaló: el reel del grupo, la fuente de Sea You Sunday y el langostino.', bottom: 'Los carruseles de un solo platillo fueron los más bajos.', repetir: 'Sea You Sunday en reel, la mesa llena.', dejar: 'Carruseles de un platillo suelto.' },
  'Zeru Lomas': { portada: 'No hubo publicaciones propias; solo las 3 del grupo.', top: 'Sus 3 publicaciones fueron las del menú navideño del grupo.', bottom: '', repetir: 'Eventos con comunidad, como el Mahjong.', dejar: 'Un mes sin publicar nada propio.' },
  'Zeru San Ángel': { portada: 'Casi el triple de interacción que en agosto.', top: 'Los reels ganan: el del grupo y el de desayunos y cenas.', bottom: 'Los carruseles de un platillo: de 18 a 27 interacciones.', repetir: 'Reels del lugar y del momento (desayuno, cena).', dejar: 'Carrusel tras carrusel de platillos.' },
  'Terra': { portada: 'Llegaron menos seguidores nuevos que en agosto y octubre.', top: 'Lo que más se vio: la cena con Micaela Marylena y el reconocimiento como mejor apertura.', bottom: '', repetir: 'Chefs invitados y reconocimientos.', dejar: 'Un mes sin reels propios del chef.' }
};
const NOTE = { // guion corto por lámina (vista de presentador y celular)
  semaforo: 'Un color por marca. Se arma con dos cosas: cuánto se guarda y comparte lo que publicamos, y la métrica de su etapa contra agosto.',
  top: 'Las 3 que más funcionaron y las 3 que menos, sin contar lo que pagamos en pauta. Clic en cada una abre su fila en el Excel.',
  seg: 'Seguidores netos = los que llegaron menos los que se fueron. Comparo contra octubre. El círculo dice cuánta gente que nos vio ya nos seguía y cuánta era nueva.',
  hist: '«Sin saltar» = 1 menos los toques para saltar o salir entre las vistas. Es aproximado. Las respuestas dicen si llevaron a una acción.',
  pauta: 'Cuánto gastamos, cuánto nos costó cada resultado y el mejor y peor anuncio. Las barras son el gasto por día; las de color arena son el Buen Fin.',
  comp: 'Mismos datos que da Meta de cuentas públicas: seguidores, cuántos llegaron en noviembre y la interacción promedio por publicación.',
  rep: 'Cuánto de cada tipo para enero: descubrir (que nos conozcan), conectar (confianza) y vender (reservar o pedir). Es propuesta para Val.'
};

/* ---------- utilidades de dibujo ---------- */
const H = (cls, html) => { const e = document.createElement('section'); e.className = 'slide ' + (cls || ''); e.innerHTML = html; return e; };
const delta = (now, before, pctMode = true) => {
  if (before == null || now == null) return '';
  const d = pctMode && before >= 30 ? now / before - 1 : now - before; const up = d >= 0;
  return `<span class="delta ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${pctMode && before >= 30 ? fmt(Math.abs(d) * 100) + '%' : fmt(Math.abs(d))}</span>`;
};
const postCard = (p, unit) => `<a class="post rv" href="${p.sheet}" target="_blank" rel="noopener" title="Abrir su fila en el Excel">
  <div class="thumb" style="background-image:url('${p.img}')">${p.grupo ? '<b>Grupo</b>' : ''}</div>
  <div class="pbody"><span class="tag">${p.fecha} - ${p.fmt}${p.pauta ? ' - tuvo pauta' : ''}</span>
  <div class="pnum">${fmt(p.score)}<small>${unit}</small></div><div class="ptxt">${esc(p.txt)}</div></div></a>`;
const bars = rows => `<div class="bars">${rows.map(r => `<div class="bar rv"><span>${r[0]}</span><div class="track"><div class="fill ${r[3] || ''}" data-w="${r[1]}"></div></div><b>${r[2]}</b></div>`).join('')}</div>`;

/* ---------- láminas ---------- */
const S = [];
const add = (brand, title, build, data, note) => S.push({ brand, title, build, data, note: note || '' });
const M = R.marcas, G = 'grupo';

add(G, 'Portada', () => H('', `<p class="kick rv">Grupo Zeru - reporte de redes</p><h1 class="h1 rv">Noviembre <em>2026</em></h1>
  <p class="lead rv">Cómo le fue a cada marca en Instagram, explicado en una idea por lámina. Todo el detalle está en el Excel (botón «Ver datos»).</p>
  <div class="grid7 rv" style="margin-top:2vh">${M.map(m => `<div class="mini"><span class="dot ${m.semaforo}"></span><b>${m.nombre}</b><span class="small">${COLORNAME[m.semaforo]}</span></div>`).join('')}</div>`), R.sheet + '#gid=' + R.gid.Indice,
  'Siete marcas, un color cada una. Verde va bien, amarillo más o menos, rojo hay que moverle. Ahora vamos marca por marca.');

add(G, 'Lo que pasó en noviembre', () => {
  const up = M.filter(m => m.seg.netos > m.seg.netos_oct).length;
  return H('', `<p class="kick rv">Lo que pasó en noviembre</p><div class="row">
  <div class="box grow rv"><div class="big s" data-count="4">4</div><p class="h2" style="font-size:clamp(20px,2vw,30px)">marcas se quedaron sin pauta en pleno Buen Fin</p><p class="small">San Ángel, Casamarena, Pedazo y Romita, del 16 al 19 de noviembre, por el cambio de agencia. Solo Asadito tuvo pauta todo el Buen Fin.</p></div>
  <div class="box grow rv"><div class="big s" data-count="${up}">${up}</div><p class="h2" style="font-size:clamp(20px,2vw,30px)">de 7 marcas ganaron más seguidores netos que en octubre</p><p class="small">Netos = los que llegaron menos los que se fueron.*</p></div>
  <div class="box dark grow rv"><div class="big s">9 de 10</div><p class="h2" style="font-size:clamp(20px,2vw,30px)">que nos vieron no nos seguían (en 5 de 6 marcas)</p><p class="small">Casi todo el alcance fue pagado: la pauta trae público nuevo. La excepción es Lomas, sin pauta, donde 6 de 10 ya nos seguían.</p></div></div>
  <p class="small rv">* Coincide con la pauta; Meta no separa cuánto se debe a ella.</p>`);
}, R.bfSheet, 'Tres ideas antes de entrar: el Buen Fin nos agarró sin pauta, la mayoría de las marcas creció en seguidores y casi todo lo que se ve es público nuevo pagado.');

add(G, 'Cómo leer', () => H('', `<p class="kick rv">Cómo leer este reporte</p><div class="row">
  <div class="box grow rv"><p class="lab">El color</p><p class="lead" style="color:var(--ink)"><span class="chip"><i class="Verde"></i>Bien</span> <span class="chip"><i class="Amarillo"></i>Más o menos</span> <span class="chip"><i class="Rojo"></i>Hay que moverle</span></p><p class="small" style="margin-top:10px">Junta dos cosas: si guardan y comparten lo que publicamos, y la métrica de la etapa de la marca contra agosto (el mes sin pauta).</p></div>
  <div class="box grow rv"><p class="lab">Sin pauta</p><p class="lead" style="color:var(--ink)">Los rankings cuentan solo lo orgánico.</p><p class="small" style="margin-top:10px">A cada publicación le quitamos lo que vino de anuncios. Así compiten parejo.</p></div>
  <div class="box grow rv"><p class="lab">El asterisco *</p><p class="lead" style="color:var(--ink)">La pauta pudo influir.</p><p class="small" style="margin-top:10px">Decimos «coincide con», nunca «gracias a». Todo es propuesta para validar con Val.</p></div></div>`),
  R.sheet + '#gid=' + R.gid.Notas, 'Tres reglas: el color, que los rankings son sin pauta, y que el asterisco quiere decir que la pauta pudo influir.');

for (const m of M) {
  const T = m.nombre, msg = MSG[T];
  // 1. portada con semáforo
  add(T, `${T}: semáforo`, () => H('', `<p class="kick rv">${T} - ${m.etapa}</p>
    <div class="light"><div class="bulb ${m.semaforo} rv">${COLORNAME[m.semaforo]}</div>
    <div><h2 class="h2 rv">${msg.portada}</h2>
    <div class="row rv" style="margin-top:2vh;gap:28px">
      <div><div class="big s" data-count="${m.met[2]}" data-dec="${m.met[2] < 100 ? 1 : 0}">${fmt(m.met[2])}</div><div class="unit">${m.metrica} en noviembre</div>
      <div style="margin-top:8px">${delta(m.met[2], m.met[0])} <span class="small">vs agosto (${fmt(m.met[0])})</span> &nbsp; ${delta(m.met[2], m.met[1])} <span class="small">vs octubre (${fmt(m.met[1])})</span></div></div>
      ${m.senal != null ? `<div><div class="big s">${fmt(m.senal, 1)}</div><div class="unit">de cada 100 que la vieron, la guardaron o compartieron</div></div>` : `<div class="small" style="max-width:30ch">Meta no da el alcance de @terra_x_zeru (su página de Facebook no tiene Instagram vinculado), así que no hay señal.</div>`}
    </div></div></div>`), m.sheetSem, NOTE.semaforo);

  // 2. mejores y peores
  add(T, `${T}: mejores y peores`, () => H('', `<p class="kick rv">${T} - publicaciones</p><h2 class="h2 rv">${msg.top}</h2>
    <div><p class="lab good rv">Las que más funcionaron</p><div class="posts">${m.top.map(p => postCard(p, m.unidad)).join('')}</div></div>
    ${m.bottom.length ? `<div><p class="lab bad rv">Las que menos</p><div class="posts">${m.bottom.map(p => postCard(p, m.unidad)).join('')}</div></div>` : `<p class="lead rv">${m.n} publicaciones en el mes: no alcanza para un «peores 3».</p>`}`), m.sheetPub, NOTE.top + (msg.bottom ? ' ' + msg.bottom : ''));

  // 3. seguidores y alcance
  add(T, `${T}: seguidores`, () => {
    const s = m.seg, tot = s.alc_f != null && s.alc_nf != null ? s.alc_f + s.alc_nf : null;
    const pf = tot ? s.alc_f / tot : null, pp = s.alc && s.alc_pag != null ? s.alc_pag / s.alc : null;
    return H('', `<p class="kick rv">${T} - seguidores y alcance</p><div class="row">
    <div class="grow rv"><div class="big" data-count="${s.netos}" data-pre="${s.netos > 0 ? '+' : ''}">${sgn(s.netos)}</div><div class="unit">seguidores netos en noviembre (${fmt(s.nuevos)} llegaron, ${fmt(s.fueron)} se fueron)</div>
      <div style="margin-top:10px">${delta(s.netos, s.netos_oct, false)} <span class="small">vs octubre (${sgn(s.netos_oct)})</span></div>
      ${s.mejor ? `<p class="lab" style="margin-top:3vh">La que más seguidores trajo</p><div style="max-width:440px">${postCard({ ...s.mejor, score: s.mejor_seg }, 'seguidores desde esa publicación')}</div>` : ''}</div>
    <div class="grow">${tot ? `<p class="lab rv">De quién nos vio en noviembre</p>
      <div class="split rv"><div style="background:var(--ink)" data-w="${pf * 100}">${pct(pf)} seguidores</div><div style="background:var(--ac)" data-w="${(1 - pf) * 100}">${pct(1 - pf)} público nuevo</div></div>
      <p class="lab rv" style="margin-top:3vh">Cómo llegamos a ellos</p>
      <div class="split rv"><div style="background:var(--sand);color:var(--ink)" data-w="${(1 - pp) * 100}">${pct(1 - pp)} sin pauta</div><div style="background:var(--ac)" data-w="${pp * 100}">${pct(pp)} con pauta</div></div>
      <p class="small rv" style="margin-top:12px">${pct(pf)} ya nos seguía y ${pct(1 - pp)} llegó sin pauta. ${fmt(s.alc)} cuentas alcanzadas en el mes. El corte pagado/orgánico es de Meta para la cuenta completa.</p>` : `<div class="box rv"><p class="lead">Meta no da el alcance de esta cuenta; solo seguidores.</p></div>`}</div></div>`);
  }, m.seg.sheet, NOTE.seg);

  // 4. historias
  if (m.hist) add(T, `${T}: historias`, () => {
    const h = m.hist;
    return H('', `<p class="kick rv">${T} - historias</p><h2 class="h2 rv">${h.n} historias; en promedio <em>${pct(h.stay)}</em> las vio sin saltarlas ni salirse.</h2>
    <div class="row">
      <div class="box grow rv"><p class="lab good">La que más retuvo</p><div class="row" style="align-items:center"><div class="phone"><b>${dia(h.mejor.f)}</b>${esc(h.mejor.t)}</div><div><div class="big s">${pct(h.mejor.s)}</div><div class="unit">la vio sin saltar - ${fmt(h.mejor.v)} vistas</div></div></div></div>
      <div class="box grow rv"><p class="lab bad">La que menos</p><div class="row" style="align-items:center"><div class="phone"><b>${dia(h.peor.f)}</b></div><div><div class="big s">${pct(h.peor.s)}</div><div class="unit">la vio sin saltar - ${fmt(h.peor.v)} vistas</div></div></div></div>
      <div class="grow rv">${bars([['Video', (h.video || 0) * 100 / .6, h.video != null ? pct(h.video) : 's/d'], ['Foto', (h.foto || 0) * 100 / .6, h.foto != null ? pct(h.foto) : 'no hubo', 'b']])}
        <p class="lead" style="margin-top:2vh">${h.resp} respuesta${h.resp === 1 ? '' : 's'} en todo el mes: las historias informan, pero casi no llevan a una acción.</p>
        ${h.repost ? `<p class="small">${h.repost} fueron reposteo de otra cuenta del grupo.</p>` : ''}</div></div>`);
  }, m.hist.sheet, NOTE.hist);

  // 5. pauta
  if (m.pauta) add(T, `${T}: pauta`, () => {
    const p = m.pauta, mx = Math.max(...p.dias, 1), off = p.dias.slice(12, 17).filter(v => v === 0).length;
    return H('', `<p class="kick rv">${T} - pauta</p><div class="row">
      <div class="rv"><div class="big s">${money(p.gasto)}</div><div class="unit">gastados en noviembre</div></div>
      <div class="rv"><div class="big s">${money2(p.cpr)}</div><div class="unit">por ${p.resultado} (${fmt(p.res)} en total)</div></div>
      <div class="box grow rv"><p class="lab good">Mejor anuncio</p><a href="${p.mejor.ig}" target="_blank" rel="noopener">${esc(p.mejor.n)}</a> - <b>${money2(p.mejor.cpr)}</b> por ${p.resultado}
        <p class="lab bad" style="margin-top:10px">Peor anuncio</p><a href="${p.peor.ig}" target="_blank" rel="noopener">${esc(p.peor.n)}</a> - <b>${money2(p.peor.cpr)}</b></div></div>
      <div class="rv"><p class="lab">Gasto por día - en arena, el Buen Fin (13 al 17)</p>
      <div class="days">${p.dias.map((v, i) => `<span class="${i >= 12 && i <= 16 ? 'bf' : ''} ${v === 0 ? 'zero' : ''}" data-h="${v / mx * 100}" title="${i + 1} nov: ${money(v)}"></span>`).join('')}</div>
      <div class="daylab">${p.dias.map((v, i) => `<span>${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ''}</span>`).join('')}</div></div>
      <p class="lead rv">${off ? `En el Buen Fin hubo ${off} día${off > 1 ? 's' : ''} sin pauta (cambio de agencia).` : 'Hubo pauta todos los días del Buen Fin.'}</p>`);
  }, m.pauta.sheet, NOTE.pauta);

  // 6. competencia
  if (m.comp.length) add(T, `${T}: competencia`, () => {
    const rows = [...m.comp.map(c => ({ ...c, me: false })), { u: T, ...m.yo, me: true }].sort((a, b) => b.nuevos - a.nuevos);
    const best = m.comp.slice().sort((a, b) => (b.inter || 0) - (a.inter || 0))[0];
    return H('', `<p class="kick rv">${T} - competencia en Instagram</p><h2 class="h2 rv">${rows[0].me ? `Crecimos más que nuestra competencia: <em>${fmt(m.yo.nuevos)}</em> seguidores nuevos.` : `@${rows[0].u} creció más que nosotros en noviembre.`}</h2>
    <table class="tbl rv"><tr><th>Cuenta</th><th>Seguidores</th><th>Nuevos en noviembre</th><th>Publicaciones</th><th>Interacción promedio</th></tr>
    ${rows.map(r => `<tr class="${r.me ? 'me' : ''}"><td>${r.me ? r.u : '@' + r.u}</td><td class="n">${fmt(r.seg)}</td><td class="n">${fmt(r.nuevos)}</td><td>${r.pubs}</td><td>${r.inter != null ? fmt(r.inter) : 's/d'}</td></tr>`).join('')}</table>
    ${best ? `<p class="lead rv">Lo que mejor le funcionó a @${best.u}: ${best.fmt ? best.fmt.toLowerCase() + ' - ' : ''}«${esc(best.mejor)}».</p>` : ''}
    <p class="small rv">Interacción = me gusta + comentarios + compartidos (Meta no da guardados de otras cuentas).</p>`);
  }, m.compSheet, NOTE.comp);

  // 7. reparto de enero + qué repetir
  add(T, `${T}: enero`, () => {
    const r = m.rep, lb = ['Descubrir', 'Conectar', 'Vender'], cls = ['', 'c', 'b'];
    return H('', `<p class="kick rv">${T} - qué hacemos en enero</p><h2 class="h2 rv">${r.ene[0] >= r.ene[1] && r.ene[0] >= r.ene[2] ? `${r.ene[0] / 10} de cada 10 para que nos <em>descubran</em>.` : r.ene[1] >= r.ene[2] ? `${r.ene[1] / 10} de cada 10 para <em>conectar</em>.` : `${r.ene[2] / 10} de cada 10 para <em>vender</em>.`}</h2><div class="row">
    <div class="grow"><p class="lab rv">De cada 10 publicaciones en enero</p>
      ${bars(lb.map((l, i) => [l, r.ene[i], `${r.ene[i] / 10} de 10`, cls[i]]))}
      <p class="small rv" style="margin-top:12px">En noviembre fue: ${lb.map((l, i) => `${l.toLowerCase()} ${r.nov[i]}%`).join(', ')} (clasificación automática, validar con Val).</p><p class="lead rv" style="margin-top:2vh;font-size:clamp(14px,1.15vw,18px)"><b style="color:var(--ink)">Por qué:</b> ${esc(r.why)}</p></div>
    <div class="grow do rv"><div class="box"><h4 class="star">Repetir</h4><p>${msg.repetir}</p></div><div class="box dark"><h4>Dejar</h4><p>${msg.dejar}</p></div></div></div>`);
  }, m.rep.sheet, NOTE.rep);

  if (T === 'Terra') add('Terra Cocktail Bar', 'Terra Cocktail Bar', () => {
    const a = R.tc.acc;
    return H('', `<p class="kick rv">Terra Cocktail Bar - @terra_cocktailbar</p><h2 class="h2 rv">Seis publicaciones en el mes (en octubre fue una), pero llegamos a menos gente.</h2>
    <div class="row"><div class="rv"><div class="big s">${R.tc.posts}</div><div class="unit">publicaciones (octubre: 1)</div></div>
    <div class="rv"><div class="big s">${fmt(a.nov.reach)}</div><div class="unit">cuentas alcanzadas (octubre: ${fmt(a.oct.reach)})</div></div>
    <div class="rv"><div class="big s">${fmt(a.followers_now)}</div><div class="unit">seguidores; ${sgn(a.nov.new - a.nov.lost)} netos en el mes</div></div></div>
    <p class="small rv">Desde este mes sale de Business Suite (antes se leía a mano). Sin pauta.</p>`);
  }, R.tc.sheet, 'El bar ya aparece en Business Suite. Publicó más, pero llegó a menos cuentas que en octubre.');
}

add(G, 'Cierre: semáforos', () => H('', `<p class="kick rv">Cierre</p><h2 class="h2 rv">Así quedó noviembre</h2>
  <div class="grid7">${M.map(m => `<a class="mini rv" href="${m.sheetSem}" target="_blank" rel="noopener"><span class="dot ${m.semaforo}"></span><b>${m.nombre}</b><span class="small">${COLORNAME[m.semaforo]}</span><span class="small">${m.metrica}: ${fmt(m.met[2], m.met[2] < 100 ? 1 : 0)}</span><span class="small">Netos: ${sgn(m.seg.netos)}</span></a>`).join('')}</div>
  <p class="lead rv">Siguiente paso: validar con Val el reparto de enero y lo que se repite y se deja en cada marca.</p>`),
  R.sheet + '#gid=' + R.gid.Semaforo, 'Cierro con los siete colores y el siguiente paso: validar con Val el reparto de enero.');

/* ---------- motor ---------- */
let cur = -1, el = null;
const PRESENTER = new URLSearchParams(location.search).has('presenter');
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('redes-nov') : null;
const theme = b => { const t = THEME[b] || THEME.grupo, r = document.documentElement.style; r.setProperty('--bg', t.bg); r.setProperty('--ink', t.ink); r.setProperty('--ac', t.ac); r.setProperty('--soft', t.soft); r.setProperty('--sand', t.sand); r.setProperty('--line', t.ink + '22'); r.setProperty('--mute', t.ink + '99'); };
function animate(root) {
  const rv = [...root.querySelectorAll('.rv')];
  if (REDUCE) { gsap.set(rv, { opacity: 1 }); }
  else gsap.fromTo(rv, { opacity: 0, y: 26, rotateX: -8 }, { opacity: 1, y: 0, rotateX: 0, duration: .9, stagger: .06, ease: 'expo.out', delay: .1 });
  root.querySelectorAll('.split [data-w]').forEach(e => { if (+e.dataset.w < 14) e.textContent = ''; });
  root.querySelectorAll('[data-w]').forEach((e, i) => gsap.to(e, { width: Math.max(0, Math.min(100, +e.dataset.w)) + '%', duration: REDUCE ? 0 : 1.3, delay: .35 + i * .05, ease: 'expo.out' }));
  root.querySelectorAll('[data-h]').forEach((e, i) => { if (e.classList.contains('zero')) return; gsap.to(e, { height: Math.max(2, +e.dataset.h) + '%', duration: REDUCE ? 0 : .9, delay: .3 + i * .02, ease: 'expo.out' }); });
  root.querySelectorAll('[data-count]').forEach(e => { const to = +e.dataset.count, dec = +(e.dataset.dec || 0), pre = e.dataset.pre || '', o = { v: 0 }; if (REDUCE) return; gsap.to(o, { v: to, duration: 1.5, delay: .3, ease: 'expo.out', onUpdate: () => e.textContent = pre + fmt(o.v, dec) }); });
}
function go(i) {
  i = Math.max(0, Math.min(S.length - 1, i)); if (i === cur) return;
  const dir = i > cur ? 1 : -1; cur = i; const s = S[i];
  theme(s.brand); $('#brandName').textContent = s.brand === G ? 'Grupo Zeru' : s.brand;
  const same = S.filter(x => x.brand === s.brand), k = same.indexOf(s);
  $('#dots').innerHTML = same.length > 1 ? same.map((x, j) => `<i class="${j === k ? 'on' : j < k ? 'done' : ''}"></i>`).join('') : '';
  $('#pos').textContent = `${i + 1} de ${S.length}`; $('#data').href = s.data || R.sheet;
  const old = el; el = s.build(); $('#stage').appendChild(el);
  if (old) gsap.to(old, { opacity: 0, x: -40 * dir, duration: REDUCE ? 0 : .35, ease: 'power2.in', onComplete: () => old.remove() });
  animate(el); history.replaceState(null, '', '#m' + (i + 1)); broadcast();
}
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
