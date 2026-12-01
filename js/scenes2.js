/* Escenas: las seis piezas y la convergencia */
(() => {
'use strict';
const D = window.D, SJ = 'San Jerónimo', SA = 'Satélite', C = window.COL, H = window.H;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Z = {};

/* ---------- pieza 1: zoom del año al día ---------- */
const ZL = [
  { lvl: 'Año', title: 'De lejos: el año 2026', sub: 'Comensales de enero a octubre contra la meta de 30,000', meta: 30000, mlab: '30,000', v: [[D.anual[SJ].comensales_2026], [D.anual[SA].comensales_2026]], read: 'A diez meses del año, cada sucursal lleva cerca de dos terceras partes de la meta.' },
  { lvl: 'Mes', title: 'Más cerca: el mes', sub: 'Comensales en un mes promedio (abril a octubre) contra la meta de 3,000', meta: 3000, mlab: '3,000', v: [[D.base_mes[SJ].comensales], [D.base_mes[SA].comensales]], read: 'Mes a mes la distancia es parecida: faltan unos 1,100 comensales en San Jerónimo y 990 en Satélite.' },
  { lvl: 'Semana', title: 'Más cerca: la semana', sub: 'Personas en una semana promedio (abril a octubre) contra la meta de 691', meta: 691, mlab: '691', v: [[D.semana[SJ]], [D.semana[SA]]], read: 'A la semana faltan 234 personas en San Jerónimo y 220 en Satélite. Ahora, ¿qué días?' },
  { lvl: 'Día', title: 'De cerca: el día', sub: 'Personas por día, promedio abril a octubre, contra la meta de 99', meta: 99, mlab: '99', v: [D.personas_dia[SJ], D.personas_dia[SA]], read: 'Sábado y domingo ya pasan de 99. De lunes a jueves no llegan ni a la mitad: ahí está el hueco, y es la ocasión de Miguel.' },
];
function buildZoom(el) {
  const lv = $('#zLevels', el); lv.innerHTML = '';
  Z.lens = U.el('div', '', '', lv); Z.lens.style.cssText = `position:absolute;left:-14px;width:120px;height:56px;border:2px solid ${C.az};border-radius:16px;pointer-events:none`;
  Z.lvls = ZL.map((z, i) => { const d = U.el('div', '', z.lvl, lv); d.style.cssText = 'font:400 clamp(24px,2.2vw,34px)/1 var(--serif);color:var(--muted);height:56px;display:flex;align-items:center;transition:color .5s'; d.dataset.lob = String(i); d.dataset.lobW = '64'; d.dataset.lobDx = '120'; d.dataset.lobRot = '0'; return d; });
  const box = $('#zoom', el), { s, W, H: Hh } = H.mk(box);
  Z.s = s; Z.W = W; Z.H = Hh;
  const gap = W * .06, pw = (W - gap) / 2, base = Hh - 30, hm = (Hh - 70) * .74;
  Z.panels = [SJ, SA].map((suc, k) => {
    const x0 = k * (pw + gap), g = U.svg('g', {}, s);
    H.t(g, x0, 18, suc, { size: 15, bold: true, fill: k ? C.cb : C.az });
    const ml = U.svg('line', { x1: x0, x2: x0 + pw, y1: base - hm, y2: base - hm, stroke: C.ti, 'stroke-dasharray': '6 5', 'stroke-width': 1.4, class: 'm3w' }, g);
    const mt = H.t(g, x0 + pw, base - hm - 8, '', { anchor: 'end', size: 12, bold: true });
    U.svg('line', { x1: x0, x2: x0 + pw, y1: base, y2: base, stroke: C.li }, g);
    const bars = [], labs = [], dl = [];
    for (let i = 0; i < 7; i++) {
      bars.push(U.svg('rect', { x: x0, y: base, width: 0, height: 0, rx: 4, fill: k ? C.cb : C.az, class: 'm3' }, g));
      labs.push(H.t(g, x0, base, '', { anchor: 'middle', size: 13, bold: true }));
      dl.push(H.t(g, x0, base + 18, '', { anchor: 'middle', size: 11.5, fill: C.mu }));
    }
    return { x0, pw, base, hm, bars, labs, dl, mt, k };
  });
  Z.weekTrack();
}
Z.weekTrack = () => {};
function zoomState(k, instant) {
  if (k < 0 || k > 3) return;
  const z = ZL[k], d = instant ? 0 : 1;
  // lente y niveles
  Z.lvls.forEach((e, i) => e.style.color = i === k ? 'var(--tinta)' : 'var(--muted)');
  gsap.to(Z.lens, { top: Z.lvls[k].offsetTop, duration: 1.1 * d, ease: 'power3.inOut' });
  // textos
  [['#zTitle', z.title], ['#zSub', z.sub], ['#zRead', z.read]].forEach(([id, t]) => { const e = $(id); gsap.to(e, { autoAlpha: 0, y: -10, duration: .25 * d, onComplete: () => { e.textContent = t; gsap.fromTo(e, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .7 * d, ease: 'expo.out' }); } }); });
  gsap.to('#p1who', { autoAlpha: k === 3 ? 1 : 0, duration: .4 });
  Z.panels.forEach(P => {
    const vals = z.v[P.k], n = vals.length, vm = z.meta;
    P.mt.textContent = 'meta ' + z.mlab;
    const slot = n === 7 ? P.pw / 7 : P.pw, bw = n === 7 ? slot * .64 : Math.min(P.pw * .34, 150);
    for (let i = 0; i < 7; i++) {
      const on = i < n, v = on ? vals[i] : (n === 1 ? vals[0] : 0);
      const cx = n === 7 ? P.x0 + slot * (i + .5) : P.x0 + P.pw / 2;
      const h = P.hm * (on ? v : vals[0]) / vm, y = P.base - h;
      const under = (on ? v : 0) < vm;
      const col = P.k ? (under ? C.cb2 : C.cb) : (under ? '#BCCBF3' : C.az);
      gsap.to(P.bars[i], { attr: { x: cx - bw / 2, width: bw, y, height: h }, fill: n === 1 ? (P.k ? C.cb2 : '#BCCBF3') : col, opacity: on || n === 1 ? (on ? 1 : 0) : 0, duration: 1.3 * d, ease: 'power3.inOut', delay: n === 7 ? i * .05 * d : 0 });
      const L = P.labs[i], DL = P.dl[i];
      gsap.to([L, DL], { opacity: 0, duration: .2 * d, onComplete: () => {
        if (!on) return;
        L.setAttribute('x', cx); L.setAttribute('y', y - 8); L.textContent = U.fmt(v);
        DL.setAttribute('x', cx); DL.setAttribute('y', P.base + 18); DL.textContent = n === 7 ? D.dias[i] : U.pct(v / vm) + ' de la meta';
        gsap.to([L, DL], { opacity: 1, duration: .5 * d, delay: (1 + (n === 7 ? i * .05 : 0)) * d });
      } });
    }
  });
}
function buildWeekMkt(el) {
  const box = $('#weekMkt', el);
  const rows = [['Restaurantes locales (mercado)', .54, C.mu, C.li], [SJ, .64, C.az, '#BCCBF3'], [SA, .69, C.cb, C.cb2]];
  box.innerHTML = `<div style="display:flex;justify-content:space-between;font:600 12px var(--sans);color:var(--muted);margin-left:min(28%,230px)"><span>Lunes a jueves</span><span>Viernes a domingo</span></div>` +
    rows.map(r => `<div style="display:grid;grid-template-columns:min(28%,230px) 1fr;gap:16px;align-items:center"><div style="text-align:right;font-weight:600">${r[0]}</div><div style="display:flex;height:clamp(40px,7vh,64px);border-radius:10px;overflow:hidden"><div class="wk a" style="flex:${1 - r[1]};background:${r[3]};display:grid;place-items:center;font:600 17px var(--sans)">$${Math.round((1 - r[1]) * 100)}</div><div class="wk b" data-f="${r[1]}" style="flex:${r[1]};background:${r[2]};color:#fff;display:grid;place-items:center;font:600 17px var(--sans)">$${Math.round(r[1] * 100)}</div></div></div>`).join('');
}
scene('p1', {
  beats: [
    { cam: { sel: '#zoom', yaw: -10, pitch: -6 }, t: 'Pieza 1. De lejos: el año', note: 'Empezamos de lejos. De enero a octubre, San Jerónimo lleva 18,680 comensales y Satélite 19,315, contra 30,000 de meta en diez meses: 62% y 64%.', src: 'Fuente: 8_Historia, filas 12-30 (comensales del documento interno y del punto de venta).', data: ['8_Historia', 'A11:H30'] },
    { cam: { sel: '#zoom', yaw: -10, pitch: -6 }, t: 'Pieza 1. El mes', note: 'Un mes promedio, de abril a octubre: 1,887 en San Jerónimo y 2,013 en Satélite, contra 3,000.', src: 'Fuente: 8_Historia, filas 12-30.', data: ['8_Historia', 'A11:H30'] },
    { cam: { sel: '#zoom', yaw: -10, pitch: -6 }, t: 'Pieza 1. La semana', note: 'Una semana promedio: 457 y 471 personas contra 691. Cambia la medida: personas del punto de venta, que se parecen a los comensales pero no son idénticas.', src: 'Fuente: 8_Historia, filas 53-63 (personas del punto de venta; octubre de SJ en Simphony).', data: ['8_Historia', 'A52:H63'] },
    { cam: { sel: '#zoom', yaw: -10, pitch: -6 }, t: 'Pieza 1. El día', note: 'Y de cerca, el día. El fin de semana pasa la meta en las dos sucursales. Lunes a jueves es donde no llegamos.', src: 'Fuente: 8_Historia, filas 53-63.', data: ['8_Historia', 'A52:H63'] },
    { t: 'Pieza 1. La semana contra el mercado', note: 'Comparamos la semana de Asadito con el mercado. En el estudio de Womply, los restaurantes locales hacen 54 de cada 100 pesos de viernes a domingo. Asadito hace 64 en San Jerónimo y 69 en Satélite. Como Casual Dining de mariscos dependemos más del fin de semana que el promedio.', src: 'Fuentes: Womply vía FSR Magazine (restaurantes locales, EE. UU., 2019); Asadito: 8_Historia filas 123-126.', data: ['8_Historia', 'A122:H131'] },
  ],
  init(el) { buildZoom(el); buildWeekMkt(el); },
  resize(el, k) { buildZoom(el); zoomState(Math.min(3, Math.max(0, k)), true); },
  go(k, prev, el) { if (k >= 0 && k <= 3) zoomState(k, prev == null || prev < 0); if (k === 4) { $$('.wk.b', el).forEach((b, i) => gsap.fromTo(b, { flexGrow: 0.0001 }, { flexGrow: +b.dataset.f, duration: 1.4, delay: .4 + i * .15, ease: 'expo.out' })); } },
});

/* ---------- pieza 2: competencia ---------- */
function buildRadars(el) {
  const box = $('#radars', el); box.innerHTML = '';
  Z.radar = [SJ, SA].map((suc, k) => {
    const w = U.el('div', 'col', `<h3 class="t3" style="text-align:center;color:${k ? C.cb : C.az}">${suc}</h3>`, box); w.style.minHeight = 0;
    const f = U.el('div', 'fig', '', w); f.style.flex = 1;
    const { s, W, H: Hh } = H.mk(f);
    const cx = W / 2, cy = Hh / 2, R = Math.min(Hh * .46, W * .24), DM = 3000;
    const rings = [500, 1500, 3000].map(m => { const r = R * Math.sqrt(m / DM); const c = U.svg('circle', { cx, cy, r, fill: 'none', stroke: C.li, 'stroke-width': 1.2 }, s); const t = H.t(s, cx + r * .72, cy - r * .72 - 4, m < 1000 ? m + ' m' : m / 1000 + ' km', { size: 10, fill: C.mu }); return [c, t]; });
    const me = U.svg('circle', { cx, cy, r: 9, fill: k ? C.cb : C.az }, s);
    const L = D.comp[suc];
    const pts = L.map((c, i) => { const r = R * Math.sqrt(Math.max(c.d, 40) / DM), a = -Math.PI / 2 + i * 2 * Math.PI / L.length + .25; return { ...c, x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), right: Math.cos(a) >= 0 }; });
    const items = [];
    [true, false].forEach(side => {
      const grp = pts.filter(p => p.right === side).sort((a, b) => a.y - b.y);
      grp.forEach((p, j) => {
        const ly = Hh * .06 + j * (Hh * .88 / Math.max(grp.length - 1, 1)), lx = side ? cx + R + 16 : cx - R - 16;
        const g = U.svg('g', {}, s);
        U.svg('line', { x1: p.x, y1: p.y, x2: lx, y2: ly, stroke: '#C9C6BF', 'stroke-width': .8 }, g);
        U.svg('circle', { cx: p.x, cy: p.y, r: 5.5, fill: p.t === 'p' ? C.ti : C.cb }, g);
        H.t(g, lx + (side ? 4 : -4), ly - 1, p.n, { anchor: side ? 'start' : 'end', size: 11.5, bold: true });
        H.t(g, lx + (side ? 4 : -4), ly + 13, p.d < 1000 ? U.fmt(p.d) + ' m' : (p.d / 1000).toFixed(1) + ' km', { anchor: side ? 'start' : 'end', size: 10.5, fill: C.mu });
        items.push({ g, d: p.d });
      });
    });
    return { rings, me, items };
  });
}
function buildP2(el) {
  const prop = $('#propuesta', el);
  const cerca = [['Los Arcos', 'A 236 m de SJ y 210 m de Satélite', 'Cocina del Pacífico, comidas de negocio y familias. No publica menú ejecutivo.', '4.6 en Google, 4,582 y 1,795 opiniones'], ['Fisher\'s', 'A 1.5 km de SJ y 287 m de Satélite', 'Marisquería casual; abre desde el desayuno y cierra tarde, con ambiente nocturno.', '4.5 y 4.4, 1,839 y 1,266 opiniones'], ['Mi Gusto Es', 'A 3.7 km de SJ y 5.2 km de Satélite', 'Marisquería sinaloense de cadena, de 12 a 7:30 pm.', '4.4, 2,466 y 1,078 opiniones'], ['El Camarón Guasaveño', 'En San Jerónimo', 'Familiar, con área de juegos y horario corrido de 11 a 8 pm.', '4.7 con 4,102 opiniones']];
  const exito = [['Mariscocho', 'Polanco', 'Sinaloa, música y ambiente de fiesta a la comida; el concepto más parecido a Asadito. Hasta $300. También le reclaman precio contra porción.'], ['Mi Compa Chava', 'Roma y Coyoacán', 'Un platillo icónico (la torre «Señora Torres») y meseros que ofrecen como carreta sinaloense.'], ['La Docena', 'Roma y Polanco', 'Especialidad clara: barra de ostiones y cerveza propia. Unos $500.'], ['Contramar', 'Roma', 'Un producto firma, la tostada de atún, que se volvió referencia de la ciudad.']];
  prop.innerHTML = `<div class="col" style="gap:1.2vh"><p class="kick">Compiten directo</p>${cerca.map(c => `<div class="card pc" style="padding:12px 16px"><b style="font-size:15px">${c[0]}</b> <span class="small">${c[1]}</span><p style="font-size:13.5px;margin-top:3px">${c[2]}</p><p style="font-size:12.5px;color:${C.az};margin-top:2px">${c[3]}</p></div>`).join('')}</div>
   <div class="col" style="gap:1.2vh"><p class="kick">Casos de éxito en la ciudad</p>${exito.map(c => `<div class="card pc" style="padding:12px 16px;background:${C.ci2};box-shadow:none"><b style="font-size:15px">${c[0]}</b> <span class="small">${c[1]}</span><p style="font-size:13.5px;margin-top:3px">${c[2]}</p></div>`).join('')}</div>`;
  H.hbars($('#precios', el), [{ lab: 'Comida corrida en CDMX (promedio)', v: 100, txt: '$100', c: C.ar }, { lab: 'Chili\'s «3 para mí»', v: 199, txt: '$199', c: C.ar }, { lab: 'Italianni\'s «Paradiso» (por confirmar)', v: 199, txt: '$199', c: C.ar }, { lab: 'Asadito Satélite: comida completa', v: 245, txt: '$245', c: C.cb }, { lab: 'Asadito: Menú Ejecutivo', v: 290, txt: '$290', c: C.az }], { max: 300, room: .85 });
  // minutos en mesa
  { const { s, W, H: Hh } = H.mk($('#minutos', el)); const base = Hh - 40, vm = 120, hm = Hh - 70, Y = v => base - hm * v / vm;
    const data = [['Mesa de 1', 76, 71], ['Mesa de 2', 107, 85]]; Z.min = [];
    U.svg('line', { x1: 0, x2: W, y1: Y(60), y2: Y(60), stroke: C.ti, 'stroke-dasharray': '6 5', 'stroke-width': 1.4, class: 'm3w' }, s); H.t(s, W, Y(60) - 8, 'una hora de comida: 60 min', { anchor: 'end', size: 11.5, bold: true });
    data.forEach((d, i) => { const gx = W * (i * .5 + .1), bw = W * .14; [d[1], d[2]].forEach((v, j) => { const x = gx + j * (bw + 8); const r = U.svg('rect', { x, y: base, width: bw, height: 0, rx: 4, fill: j ? C.cb : C.az, class: 'm3' }, s); r._y = Y(v); r._h = base - Y(v); const t = H.t(s, x + bw / 2, Y(v) - 8, v, { anchor: 'middle', size: 14, bold: true }); t.style.opacity = 0; Z.min.push([r, t]); }); H.t(s, gx + bw + 4, base + 20, d[0], { anchor: 'middle', size: 12.5 }); });
    H.t(s, 0, Hh - 2, '■ San Jerónimo', { size: 11, fill: C.az }); H.t(s, 110, Hh - 2, '■ Satélite', { size: 11, fill: C.cb }); }
  // noche
  { const { s, W, H: Hh } = H.mk($('#noche', el)); const base = Hh - 40, vm = 32, hm = Hh - 70, Y = v => base - hm * v / vm; Z.noche = [];
    ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].forEach((dn, j) => { const gx = W * j / 6 + W * .02, bw = W / 6 * .36; [SJ, SA].forEach((suc, k) => { const v = D.despues6[suc][j], x = gx + k * (bw + 3); const strong = j >= 2; const r = U.svg('rect', { x, y: base, width: bw, height: 0, rx: 3, fill: strong ? (k ? C.cb : C.az) : (k ? C.cb2 : '#BCCBF3'), class: 'm3' }, s); r._y = Y(v); r._h = base - Y(v); const t = H.t(s, x + bw / 2, Y(v) - 6, v + '%', { anchor: 'middle', size: suc === SA && j === 3 ? 14 : 11, bold: true }); t.style.opacity = 0; Z.noche.push([r, t]); }); H.t(s, gx + bw + 1, base + 20, dn, { anchor: 'middle', size: 12 }); });
    H.t(s, 0, Hh - 2, 'Lunes a miércoles se cierra a las 7; jueves a sábado, a las 9.', { size: 11, fill: C.mu }); }
}
function grow(list, delay = 0) { list.forEach(([r, t], i) => { gsap.fromTo(r, { attr: { y: r._y + r._h, height: 0 } }, { attr: { y: r._y, height: r._h }, duration: 1.1, delay: delay + i * .06, ease: 'expo.out' }); gsap.fromTo(t, { opacity: 0 }, { opacity: 1, duration: .5, delay: delay + .6 + i * .06 }); }); }
scene('p2', {
  beats: [
    { t: 'Pieza 2. La competencia está a una calle', note: 'La competencia en un radio de 3 km. Por propuesta, Los Arcos está a 236 metros de San Jerónimo y a 210 de Satélite. Por conveniencia, además de Chili\'s, Italianni\'s y Hooters, hay cadenas como Vips, Toks y Sanborns, y fondas de comida corrida. En Satélite, casi todo está a menos de 600 metros.', src: 'Fuente: benchmarking de competencia (13-nov) y Google Maps (30-nov-2026).' },
    { t: 'Pieza 2. Otras marisquerías Casual Dining', note: 'La competencia por propuesta gastronómica: otras marisquerías Casual Dining. Los Arcos es la más fuerte, en la misma avenida; Fisher\'s abre desde el desayuno; Mi Gusto Es es cadena sinaloense; El Camarón Guasaveño es familiar con área de juegos. Y los casos de éxito de la ciudad ganan con un platillo o un ritual reconocible, no con precio bajo.', src: 'Fuente: benchmarking de competencia (13-nov-2026): Google Maps, OpenTable, El Universal, Time Out, Restaurant Guru.' },
    { t: 'Pieza 2. Precio entre semana', note: 'Antes de ver precios, una aclaración: no comparamos a Asadito con una fonda. Pero entre semana, en su hora de comida, Miguel busca dónde comer bien, rápido y a buen precio, y a veces eso es una cadena o una comida corrida. Ahí el Menú Ejecutivo de 290 compite con comidas completas de 199 a menos de 500 metros. Lo que hacemos mejor: calificación y ser la única marisquería con menú ejecutivo.', src: 'Fuentes: ANPEC vía Publimetro (ene-2026), Promodescuentos (Chili\'s, Italianni\'s), carta de Asadito.', data: ['Carta_Precios', 'A1:H40'] },
    { cam: { sel: '#minutos', yaw: 9, pitch: -5 }, t: 'Pieza 2. Tiempo de mesa y noche', note: 'Dos datos de tiempo. La mesa entre semana se queda más de una hora: 76 minutos una mesa de 1 en San Jerónimo, 107 una de 2. Para quien tiene una hora de comida, no cabe. Y cuando el restaurante abre de noche, hay venta después de las 6: entre 13% y 16% del día en San Jerónimo de miércoles a sábado, y 28% el jueves en Satélite. Es un indicio, no una conclusión.', src: 'Fuentes: SevenRooms, tiempo de mesa lunes a jueves (24-nov); ElCheff por hora (apertura a octubre).', data: ['Hora_x_Dia', 'A4:S18'] },
  ],
  init(el) { buildRadars(el); buildP2(el); },
  resize(el) { buildRadars(el); buildP2(el); },
  go(k, prev, el) {
    if (k === 0) Z.radar.forEach((R, j) => { R.rings.forEach((r, i) => gsap.fromTo(r, { opacity: 0, scale: .2, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 1.2, delay: .3 + i * .15 + j * .2, ease: 'expo.out' })); gsap.fromTo(R.me, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .8, delay: .3, ease: 'back.out(3)' }); R.items.sort((a, b) => a.d - b.d).forEach((it, i) => gsap.fromTo(it.g, { opacity: 0 }, { opacity: 1, duration: .5, delay: .9 + i * .08 + j * .1 })); });
    if (k === 1) gsap.fromTo($$('.pc', el), { autoAlpha: 0, x: (i) => i < 4 ? -30 : 30 }, { autoAlpha: 1, x: 0, duration: .9, stagger: .08, ease: 'expo.out', delay: .3 });
    if (k === 2) H.growH($('#precios', el), .4);
    if (k === 3) { grow(Z.min, .4); grow(Z.noche, .7); }
  },
});

/* ---------- pieza 3: buyer persona contra cliente real ---------- */
const CT = {
  Miguel: { img: 'miguel', read: 'Miguel existe cerca, pero hoy Asadito no le resuelve la comida diaria ni la salida de la oficina.', rows: [['Opción práctica y fresca en horario de oficina', 'La mesa de 1 se queda 76 min en SJ y 71 en Satélite de lunes a jueves.'], ['Cerca, sin grandes traslados', '7 empleadores de más de 250 personas a menos de 600 m de SJ; 53% de la gente entró al pasar.'], ['Relajarse después del trabajo con una comida ligera y un trago', 'De lunes a jueves, después de las 6 pm entra 12% y 18% de la venta; de lunes a miércoles se cierra a las 7.'], ['Sin pretensiones, con buena calidad y servicio', 'Menú Ejecutivo a $290 contra comidas completas de $199; en las opiniones bajas se repite el servicio.']] },
  Enrique: { img: 'enrique', read: 'Enrique sí llega (103 y 127 personas por día en fin de semana), pero en San Jerónimo bajó de 114 a 73 desde septiembre.', rows: [['Familiar y confiable, para ir con su esposa e hijos', '55% y 51% de las mesas de fin de semana son de 3 o más; 18% y 16% de 5 o más.'], ['Calidad: frescura y servicio atento', '4.8 y 4.7 en Google; en las opiniones bajas se repiten sabor y servicio.'], ['Sobremesas largas, sin prisa', 'No hay dato del tiempo de mesa en fin de semana.'], ['Menú variado y abundante', 'En las opiniones bajas se repite la porción chica para el precio.']] },
};
function setContraste(el, who) {
  const c = CT[who];
  $('#ctTitle', el).textContent = `${who}: lo que buscaría contra lo que encuentra`;
  $('#ctImg', el).src = `img/${c.img}.webp`; $('#ctRead', el).textContent = c.read;
  $('#contraste', el).innerHTML = c.rows.map(r => `<div class="ctr" style="display:grid;grid-template-columns:1fr 1fr;gap:1.6vw;align-items:stretch"><div class="card" style="padding:12px 16px;font-size:14.5px;display:flex;align-items:center">${r[0]}</div><div class="card" style="padding:12px 16px;font-size:14px;background:${C.ci2};box-shadow:none;display:flex;align-items:center;position:relative">${r[1]}</div></div>`).join('');
}
function buildP3(el) {
  const ex = $('#existen', el);
  const M = [['69% y 67%', 'de las mesas de lunes a jueves son de 1 o 2 personas'], ['96% y 98%', 'llegan sin reservar'], ['30% y 34%', 'de las personas pide el Menú Ejecutivo'], ['7', 'empleadores de más de 250 personas a menos de 600 m de San Jerónimo']];
  const E = [['55% y 51%', 'de las mesas de sábado y domingo son de 3 o más'], ['18% y 16%', 'son de 5 o más'], ['103 y 127', 'personas por día de sábado y domingo (meta: 99)'], ['114 a 73', 'personas por día de fin de semana en SJ, de abril-agosto a septiembre-octubre']];
  const card = (who, img, lead, rows, read) => `<div class="card col ex" style="gap:1.4vh"><div style="display:flex;gap:14px;align-items:center"><img src="img/${img}.webp" alt="" style="width:64px;height:64px;border-radius:50%;background:${C.ci}"><div><h3 class="t3">${who}</h3><p class="small">Se pensó: ${lead}</p></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:1.4vh 1.4vw">${rows.map(r => `<div><div class="num" style="font-size:clamp(24px,2.2vw,36px);color:${C.az}">${r[0]}</div><p style="font-size:13px;line-height:1.3">${r[1]}</p></div>`).join('')}</div><p style="font-family:var(--serif);font-size:clamp(17px,1.5vw,22px);color:${C.az};line-height:1.2;margin-top:auto">${read}</p></div>`;
  ex.innerHTML = card('Miguel', 'miguel', 'comida de oficina de lunes a jueves, cerca de su trabajo.', M, 'Sí se parece. Pero viene poco: le pedimos más de una hora y $290 cuando al lado hay comida completa a $199.') + card('Enrique', 'enrique', 'comida en familia el fin de semana.', E, 'Sí se parece y sí llega. En San Jerónimo dejó de llegar igual desde septiembre.');
  // venn
  const { s, W, H: Hh } = H.mk($('#venn', el)); const r = Math.min(W, Hh) * .27, cx = W / 2, cy = Hh / 2 + r * .1;
  const P = [[cx, cy - r * .62, 'Tiempo', 'La mesa de 1 se queda 76 min en SJ y 71 en Satélite'], [cx - r * .68, cy + r * .5, 'Precio', 'Fonda unos $100. Chili\'s $199. Asadito $290, o $245 en Satélite'], [cx + r * .68, cy + r * .5, 'Ocasión', 'De lunes a jueves es la comida diaria; Asadito se elige para algo especial']];
  Z.venn = P.map((p, i) => { const g = U.svg('g', {}, s); U.svg('circle', { cx: p[0], cy: p[1], r, fill: ['#394DA5', '#4F63B5', '#6577C0'][i], 'fill-opacity': .55 }, g); const ty = i === 0 ? p[1] - r * .45 : p[1] + r * .5; H.t(g, p[0] + (i === 1 ? -r * .2 : i === 2 ? r * .2 : 0), ty, p[2], { anchor: 'middle', size: 21, fill: '#fff', serif: true }); return g; });
  Z.vennHub = H.t(s, cx, cy + r * .12, 'Miguel decide aquí', { anchor: 'middle', size: 13, fill: '#fff', bold: true });
  const notes = U.el('div', '', P.map(p => `<p style="font-size:12.5px;margin-bottom:6px"><b class="az">${p[2]}:</b> ${p[3]}</p>`).join(''), $('#venn', el)); notes.style.cssText = 'position:absolute;left:0;right:0;bottom:-6px';
}
scene('p3', {
  beats: [
    { t: 'Pieza 3. Miguel y Enrique sí existen', note: 'Correspondencia entre buyer persona y cliente real. Miguel existe: mesas de 1 o 2, sin reserva, 3 de cada 10 piden Menú Ejecutivo y hay empresas grandes cerca. Pero viene poco: una comida de oficina dura alrededor de una hora y cuesta $100 en una fonda o $199 en Chili\'s. Enrique también existe y es el que llena el fin de semana; en San Jerónimo dejó de llegar igual desde septiembre.', src: 'Fuente: 8_Historia, filas 112-117 (SevenRooms 28-ago a 31-oct; Menú Ejecutivo abr-oct); INEGI DENUE (19-nov).', data: ['8_Historia', 'A111:H118'] },
    { t: 'Pieza 3. Miguel: lo que busca contra lo que encuentra', note: 'Ponemos frente a frente lo que Miguel buscaría, según el documento de buyer persona, y lo que muestran los datos. Miguel existe cerca, pero hoy Asadito no le resuelve la comida diaria ni la salida de la oficina.', src: 'Fuente: documento «Buyer persona Grupo Zeru»; SevenRooms; INEGI DENUE; encuesta en mesa; 8_Historia.', data: ['8_Historia', 'A111:H118'] },
    { t: 'Pieza 3. Enrique: lo que busca contra lo que encuentra', note: 'Lo mismo para Enrique. Sí llega: 103 y 127 personas por día en fin de semana. Pero en San Jerónimo bajó de 114 a 73 desde septiembre.', src: 'Fuente: documento «Buyer persona Grupo Zeru»; SevenRooms; Google; 8_Historia.', data: ['8_Historia', 'A111:H118'] },
    { t: 'Pieza 3. Tiempo, precio y ocasión', note: 'Tiempo, precio y ocasión. Para la comida de entre semana, Miguel decide por las tres al mismo tiempo. Asadito gana en ocasión, pero en tiempo y precio pierde contra una fonda o una cadena. El ejemplo de los 150 pesos es ilustrativo.', src: 'Fuente: SevenRooms (tiempo de mesa); ANPEC; Promodescuentos; carta de Asadito.', data: ['8_Historia', 'A111:H118'] },
  ],
  init(el) { buildP3(el); setContraste(el, 'Miguel'); },
  resize(el, k) { buildP3(el); },
  go(k, prev, el) {
    if (k === 0) gsap.fromTo($$('.ex', el), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .2, ease: 'expo.out', delay: .3 });
    if (k === 1 || k === 2) {
      const who = k === 1 ? 'Miguel' : 'Enrique';
      const doIt = () => { setContraste(el, who); const rows = $$('.ctr', el); rows.forEach((r, i) => { const [a, b] = r.children; gsap.fromTo(a, { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: .8, delay: .3 + i * .3, ease: 'expo.out' }); gsap.fromTo(b, { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: .8, delay: .5 + i * .3, ease: 'expo.out' }); }); gsap.fromTo('#ctImg', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out' }); gsap.fromTo('#ctRead', { autoAlpha: 0 }, { autoAlpha: 1, delay: 1.6 }); gsap.to('#ctTitle', { autoAlpha: 1 }); };
      if (prev === 1 || prev === 2) gsap.to(['#contraste', '#ctImg', '#ctRead', '#ctTitle'], { autoAlpha: 0, duration: .3, onComplete: () => { gsap.set(['#contraste'], { autoAlpha: 1 }); doIt(); } }); else doIt();
    }
    if (k === 3) { Z.venn.forEach((g, i) => gsap.fromTo(g, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.2, delay: .3 + i * .3, ease: 'elastic.out(1,.7)' })); gsap.fromTo(Z.vennHub, { opacity: 0 }, { opacity: 1, delay: 1.6 }); }
  },
});

/* ---------- pieza 4: el regreso ---------- */
const RG = [['Asadito San Jerónimo', 5, C.az, '5 de 100'], ['Asadito Satélite', 7, C.cb, '7 de 100'], ['Mercado sin lealtad', 7, C.mu, '7 de 100'], ['Mercado con lealtad', 30, C.ti, 'casi 30']];
function buildGrids(el) {
  const g = $('#grids', el); g.innerHTML = '';
  Z.grids = RG.map((r, k) => {
    const w = U.el('div', 'col', '', g); w.style.cssText = 'align-items:center;gap:10px';
    const grid = U.el('div', '', '', w); grid.style.cssText = 'display:grid;grid-template-columns:repeat(10,1fr);gap:clamp(3px,.45vw,7px);width:min(100%,30vh)';
    const dots = []; for (let i = 0; i < 100; i++) { const d = U.el('i', 'm3s', '', grid); d.style.cssText = `display:block;aspect-ratio:1;border-radius:50%;background:${C.li}`; dots.push(d); }
    U.el('p', '', r[0], w).style.cssText = 'font-weight:600;font-size:14px;text-align:center';
    const n = U.el('p', 'num', r[3], w); n.style.cssText = `font-size:clamp(30px,2.8vw,46px);color:${r[2]}`;
    return { w, dots, k: r[1], c: r[2] };
  });
}
function gridsState(k) {
  Z.grids.forEach((G, i) => {
    const show = i < 2 || k >= 1;
    gsap.to(G.w, { autoAlpha: show ? 1 : (k < 1 ? .0 : 1), y: show ? 0 : 20, duration: .8, ease: 'expo.out', delay: i >= 2 ? (i - 2) * .2 : 0 });
    if (show) G.dots.forEach((d, j) => { const on = j < G.k; gsap.to(d, { background: on ? G.c : C.li, scale: on ? 1.08 : 1, duration: .4, delay: (i >= 2 && k >= 1 ? .4 : .3) + (on ? j * .05 : 0) }); });
  });
  const t = k >= 1 ? 'Y así se ve contra el mercado' : 'De cada 100 clientes nuevos, regresan 5 y 7';
  const sub = k >= 1 ? 'Sin programa de lealtad, el mercado está en unos 7 de cada 100. Con programa de lealtad, casi 30 (Toast, Q1 2026, EE. UU.).' : 'Clientes con primera visita del 28 de agosto al 30 de septiembre (623 en San Jerónimo y 739 en Satélite) que volvieron antes del 31 de octubre. Es un piso: a 90 días todavía no se puede medir.';
  [['#rgTitle', t], ['#rgSub', sub]].forEach(([id, x]) => { const e = $(id); if (e.textContent === x) return; gsap.to(e, { autoAlpha: 0, duration: .25, onComplete: () => { e.textContent = x; gsap.to(e, { autoAlpha: 1, duration: .6 }); } }); });
}
/* flujo de clientes nuevos que se van */
let fuga;
function buildFuga(el) {
  const fig = $('#fuga', el); $$('.fl', fig).forEach(x => x.remove());
  fuga = new Field($('canvas', fig)); fuga.keep = true;
  const W = fuga.W, Hh = fuga.H;
  const lanes = [SJ, SA].map((suc, k) => { const r = D.regreso[suc], nv = r.nuevos_mes.prom, reg = Math.round(nv * r.regresaron / r.nuevos); return { suc, k, nv, reg, no: nv - reg, y: Hh * (k ? .73 : .27), p: reg / nv, col: H.hex(k ? C.cb : C.az), pool: [] }; });
  const sx = W * .14, px = W * .86;
  lanes.forEach(L => {
    const lab = (x, y, html, al = 'left') => { const d = U.el('div', 'fl', html, fig); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;transform:translate(${al === 'center' ? '-50%' : al === 'right' ? '-100%' : '0'},-50%);font-size:13px;line-height:1.25;text-align:${al}`; return d; };
    lab(sx, L.y, `<div class="num" style="font-size:clamp(30px,2.8vw,46px);color:${L.k ? C.cb : C.az}">${L.nv}</div>llegan a ${L.suc}`, 'right').style.left = (sx - 34) + 'px';
    lab(W * .58, L.y + Hh * .12, `<b style="font-size:16px">${L.no}</b> vienen una sola vez`, 'center');
    lab(px + 40, L.y - Hh * .1, `<div class="num" style="font-size:clamp(26px,2.4vw,40px);color:${L.k ? C.cb : C.az}">${L.reg}</div>regresan`, 'left');
  });
  fuga.lanes = lanes; fuga.sx = sx; fuga.px = px;
  fuga.tick = function () {
    const W = this.W, Hh = this.H;
    this.lanes.forEach(L => {
      for (let q = 0; q < 2; q++) if (this.on && Math.random() < .7) {
        const stay = Math.random() < L.p * 1.0;
        this.P.push({ x: this.sx, y: L.y + (Math.random() - .5) * 8, r: 2.2 + Math.random() * 1.6, a: .9, c: L.col, ring: 0, vx: 2.2 + Math.random() * 1.6, vy: (Math.random() - .5) * 1.4, stay, L, life: 0 });
      }
    });
    this.P = this.P.filter(p => {
      p.life++;
      if (p.stay && !p.home) {
        // sube hacia el estanque de los que regresan
        const tx = this.px + (Math.random() - .5) * 2, ty = p.L.y - Hh * .1;
        p.x += (tx - p.x) * .035; p.y += (ty - p.y) * .035;
        if (Math.abs(p.x - tx) < 6 && Math.abs(p.y - ty) < 6) { p.home = true; const n = p.L.pool.length; const ang = n * 2.4, rad = 4 + Math.sqrt(n) * 5; p.hx = tx + Math.cos(ang) * rad; p.hy = ty + Math.sin(ang) * rad; p.L.pool.push(p); }
        return true;
      }
      if (p.home) { p.x += (p.hx - p.x) * .1; p.y += (p.hy - p.y) * .1; return p.L.pool.indexOf(p) > p.L.pool.length - 40 || (p.L.pool.splice(p.L.pool.indexOf(p), 1), false); }
      p.x += p.vx; p.y += p.vy + Math.sin(p.life * .05) * .3; p.vy *= 1.004;
      if (p.x > W * .72) p.a -= .02;
      return p.x < W + 10 && p.a > 0;
    });
    // fuente
    const x = this.x; this.draw();
    this.lanes.forEach(L => { x.globalAlpha = .12; x.fillStyle = `rgb(${L.col})`; x.beginPath(); x.arc(this.sx, L.y, 26, 0, 6.28); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(this.sx, L.y, 9, 0, 6.28); x.fill(); x.globalAlpha = .2; x.strokeStyle = `rgb(${L.col})`; x.lineWidth = 1.5; x.beginPath(); x.arc(this.px, L.y - this.H * .1, 34, 0, 6.28); x.stroke(); x.globalAlpha = 1; });
  };
}
scene('p4', {
  beats: [
    { cam: { sel: '#grids', yaw: 9, pitch: -5 }, t: 'Pieza 4. De cada 100 nuevos, regresan 5 y 7', note: 'De cada 100 clientes nuevos regresan 5 en San Jerónimo y 7 en Satélite. La medición es un piso y todavía no alcanza para 90 días.', src: 'Fuente: SevenRooms. 8_Historia, filas 94-98.', data: ['8_Historia', 'A93:H98'] },
    { cam: { sel: '#grids', yaw: 9, pitch: -5 }, t: 'Pieza 4. Contra el mercado', note: 'Ahora el mercado en los mismos 100 puntos: sin programa de lealtad regresan unos 7 de cada 100; con programa de lealtad, casi 30.', src: 'Fuente: Toast (Q1 2026, EE. UU.). 8_Historia, filas 123-126.', data: ['8_Historia', 'A122:H126'] },
    { t: 'Pieza 4. Cada mes empezamos casi desde cero', note: 'Bajamos el regreso a un mes. San Jerónimo recibe unos 504 clientes nuevos al mes: 478 vienen una sola vez y 26 regresan. Satélite, 582: 540 y 42. Es como llenar una cubeta con fuga: cada mes empezamos casi desde cero. Por eso la baja de septiembre en San Jerónimo pegó completa.', src: 'Fuente: 8_Historia, filas 96-101 (clientes nuevos sep-oct y de cada 100). Redondeado a personas enteras.', data: ['8_Historia', 'A93:H101'] },
    { t: 'Pieza 4. El regreso se puede trabajar', note: 'El regreso de Asadito está en el rango del mercado sin programa de lealtad. Los restaurantes que invitan a volver logran más regreso. No es una propuesta todavía: es una pista para explorar en la siguiente etapa.', src: 'Fuentes: Toast (Q1 2026, EE. UU.); Bloom Intelligence (jun-2026, EE. UU.): 12.7% x 36% = 4.6%, derivado. Medidas parecidas, no idénticas.', data: ['8_Historia', 'A122:H126'] },
  ],
  init(el) { buildGrids(el); buildFuga(el); H.hbars($('#rgMkt', el), [{ lab: 'Asadito San Jerónimo, 30 días', v: 4.4, txt: '4.4%', c: C.az }, { lab: 'Asadito Satélite, 30 días', v: 5.6, txt: '5.6%', c: C.cb }, { lab: 'Mercado, quien llega caminando, 30 días (Bloom)', v: 4.6, txt: '4.6%', c: C.ar }, { lab: 'Mercado sin programa de lealtad (Toast)', v: 7, txt: '7.0%', c: C.ar }, { lab: 'Mercado con programa de lealtad (Toast)', v: 30, txt: '30.0%', c: '#8F9FD6' }], { max: 32, room: .85 }); },
  resize(el, k) { buildFuga(el); if (k === 2) { fuga.on = true; fuga.start(); } },
  go(k, prev, el) {
    if (k === 0 || k === 1) gridsState(k);
    if (k === 2) { fuga.resize(); fuga.P = []; fuga.lanes.forEach(L => L.pool = []); fuga.on = true; fuga.start(); gsap.fromTo($$('.fl', el), { autoAlpha: 0 }, { autoAlpha: 1, duration: .8, stagger: .15, delay: .6 }); }
    else if (fuga) { fuga.on = false; setTimeout(() => { if (!fuga.on) fuga.stop(); }, 4000); }
    if (k === 3) H.growH($('#rgMkt', el), .4);
  },
});

/* ---------- pieza 5: voz del cliente ---------- */
function buildP5(el) {
  $('#stars', el).innerHTML = [SJ, SA].map((suc, k) => { const g = D.google[suc], tot = g.opiniones, rows = [['5', g.cinco], ['4', g.cuatro], ['3', g.tres], ['2', g.dos], ['1', g.una]];
    return `<div class="card col" style="gap:8px"><h3 class="t3" style="color:${k ? C.cb : C.az}">${suc}</h3><div><span class="num big" style="font-size:clamp(56px,6vw,96px);color:${k ? C.cb : C.az}" data-count>${g.calif}</span></div><p class="small">en Google, con ${g.opiniones} opiniones</p>${rows.map(r => `<div style="display:grid;grid-template-columns:18px 1fr 34px;gap:8px;align-items:center;font-size:12.5px"><span>${r[0]}</span><div style="height:10px;border-radius:5px;background:${C.hu}"><div class="sf m3" style="height:100%;border-radius:5px;width:${r[1] / tot * 100}%;background:${k ? C.cb : C.az};transform-origin:0 50%"></div></div><span class="mu">${r[1]}</span></div>`).join('')}</div>`; }).join('');
  $('#temas', el).innerHTML = [['Sabor', 'Platillos simples o salados; camarón con textura rara.'], ['Porción', 'Chica para el precio, sobre todo en tacos y tostadas.'], ['Servicio', 'Tardado, insistente con la propina o poco capacitado.']].map(t => `<div class="card tm" style="background:${C.ar};box-shadow:none"><h3 class="t3" style="font-size:clamp(26px,2.4vw,38px)">${t[0]}</h3><p style="font-size:14px;margin-top:6px">${t[1]}</p></div>`).join('');
  $('#resenas', el).style.alignItems = 'start'; $('#resenas', el).innerHTML = [['Omar Enrique Téllez Romero', 'San Jerónimo, 3 estrellas, mayo', 'Lugar bonito y buen servicio; la comida le pareció simple. Dice que no regresa.'], ['Camaras Test', 'San Jerónimo, 2 estrellas, diciembre', 'Porciones chicas y servicio tardado; compara con Los Arcos, cerca, por el mismo precio.'], ['Paola TG', 'Satélite, 2 estrellas, octubre', 'Pidió el Menú Ejecutivo; no lo recomienda por la calidad contra lo que pagó.'], ['Mariana Cesar', 'Satélite, 2 estrellas, septiembre', 'Decoración linda, pero comida sin sazón y mala atención.']].map(r => `<div class="card rs" style="font-size:13.5px"><b>${r[0]}</b><p class="small" style="margin:2px 0 8px">${r[1]}</p><p>${r[2]}</p></div>`).join('');
}
scene('p5', {
  beats: [
    { t: 'Pieza 5. A la gente le gusta Asadito', note: 'Empezamos por lo que funciona. 4.8 en San Jerónimo y 4.7 en Satélite, con más de 260 opiniones cada una; más de 9 de cada 10 son de 4 o 5 estrellas. Lo que más se elogia: el lugar, la atención y el ambiente.', src: 'Fuente: Google Business Profile y Google Maps (11 y 20-nov-2026).', data: ['Google_Business', 'A1:J30'] },
    { t: 'Pieza 5. Tres temas en las opiniones bajas', note: 'A la gente le gusta el lugar, y quien se queja casi siempre habla de lo mismo: sabor, porción y servicio. Son pocas opiniones, pero tienen nombre y fecha, y algunas dicen explícitamente que no regresan. Por eso conectan con la pieza 4.', src: 'Fuente: Google Maps (20-nov-2026; mes aproximado) y Uber Eats Manager. Lista completa con nombre en Resenas_Nombres.', data: ['Resenas_Nombres', 'A1:H45'] },
  ],
  init(el) { buildP5(el); },
  go(k, prev, el) {
    if (k === 0) gsap.fromTo($$('.sf', el), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: .05, ease: 'expo.out', delay: .5 });
    if (k === 1) { gsap.fromTo($$('.tm', el), { autoAlpha: 0, y: 40, rotate: (i) => [-3, 2, -2][i] }, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, stagger: .15, ease: 'expo.out', delay: .3 }); gsap.fromTo($$('.rs', el), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .12, ease: 'expo.out', delay: .8 }); }
  },
});

/* ---------- pieza 6: alcance ---------- */
function buildP6(el) {
  const e = D.encuesta, tot = e.Total;
  H.hbars($('#encuesta', el), [['Los vi al pasar y entré', e['Los vi mientras caminaba y entré'], C.az], ['Me lo recomendaron', e['Recomendación de alguien'], C.cb], ['Ya era cliente', e['Ya los conocía / Soy cliente'], '#9FB3E8'], ['Google', e['Los encontré en Google'], '#9FB3E8'], ['Anuncio en Facebook o Instagram', e['Vi un anuncio publicitario en Facebook / Instagram'], '#9FB3E8'], ['Tripadvisor u OpenTable', e['Búsqueda en Tripadvisor / Opentable'], '#9FB3E8']].map(r => ({ lab: r[0], v: r[1] / tot, txt: U.pct(r[1] / tot), c: r[2] })), { max: .6, room: .9 });
  const A = [['Dic 2025 - ene 2026', '10% a empresas cercanas', '76 usos, casi todos Totalplay y Be Grand', 'ok'], ['Dic 2025 - ene 2026', 'Tarjetas de 10% en 11 agencias', '1 descuento usado', 'no'], ['Ene 2026', '9 talentos de El Heraldo', '1 descuento aplicado', 'no'], ['Feb 2026', 'Opening parties para público joven', '101 personas en SJ y 51 en Satélite', 'mid'], ['Mar 2026', 'Anuncio en revista Moi (3 meses)', '15 escaneos', 'no'], ['Abr-may 2026', 'Ruleta en la Universidad Anáhuac', '1,562 seguidores, 1 vale canjeado', 'no'], ['Abr 2026', 'Menú Ejecutivo de $290', '200 vendidos en SJ y 47 en Satélite en abril', 'ok'], ['Dic 2025 - may 2026', 'Tarjeta física «Asadito Crew»', '2,028 tarjetas, 66 recompensas', 'mid'], ['Sep - oct 2026', 'Pauta con la agencia', '4 de cada 100 dicen que llegaron por un anuncio', 'mid']];
  const lab = { ok: 'Movió gente', mid: 'Parcial', no: 'No movió' };
  $('#acciones', el).innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2vw;height:100%">${A.map(a => `<div class="card ac col" style="gap:4px;padding:14px 16px;${a[3] === 'ok' ? `outline:2px solid ${C.az}` : ''}"><span class="small">${a[0]}</span><b style="font-size:15px;line-height:1.25">${a[1]}</b><p style="font-size:13px;color:var(--muted)">${a[2]}</p><span class="pill p-${a[3]}" style="align-self:flex-start;margin-top:auto">${lab[a[3]]}</span></div>`).join('')}</div>`;
  const pros = { [SJ]: [['Centro Pedregal', 117], ['Fuego 61', 260], ['IVO Pedregal', 271]], [SA]: [['Hospital Azura', 124], ['Edificio La Cascada', 140], ['SACH Office Hosting', 797]] }, big = { [SJ]: '2,414', [SA]: '569' };
  $('#oficinas', el).innerHTML = [SJ, SA].map((suc, k) => `<div class="card of" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.6vw;align-items:center"><div class="ofmap" data-k="${k}" style="position:relative;aspect-ratio:1"></div><div class="col" style="gap:8px"><h3 class="t3" style="color:${k ? C.cb : C.az}">${suc}</h3>${pros[suc].map(p => `<p style="font-size:13.5px"><b>${p[0]}</b> <span class="mu">${p[1]} m</span></p>`).join('')}<p class="small">7 prospectos a 15 minutos caminando</p><span class="num" style="font-size:clamp(34px,3.4vw,56px);color:${k ? C.cb : C.az}" data-count>${big[suc]}</span><p style="font-size:13px">personas, como mínimo, trabajan en empleadores grandes a 1.2 km</p></div></div>`).join('');
  $$('.ofmap', el).forEach(m => { const k = +m.dataset.k, suc = k ? SA : SJ; m.innerHTML = `<svg viewBox="0 0 200 200" style="width:100%;height:100%"><circle cx="100" cy="100" r="45" fill="none" stroke="${C.li}"/><circle cx="100" cy="100" r="90" fill="none" stroke="${C.li}"/><circle cx="100" cy="100" r="7" fill="${k ? C.cb : C.az}"/>${pros[suc].map((p, i) => { const r = 90 * Math.min(p[1] / 800, 1), a = -Math.PI / 2 + i * 2.1; return `<circle class="op" cx="${100 + r * Math.cos(a)}" cy="${100 + r * Math.sin(a)}" r="6" fill="${C.ar}"/>`; }).join('')}<text x="100" y="50" font-size="9" fill="${C.mu}" text-anchor="middle">400 m</text><text x="100" y="6" font-size="9" fill="${C.mu}" text-anchor="middle">800 m</text></svg>`; });
}
scene('p6', {
  beats: [
    { t: 'Pieza 6. La gente llega por pasar', note: 'Cómo nos encuentra la gente: 53% entró al pasar y 20% por recomendación; el anuncio, 4%. Y aquí hay una paradoja: si 20% llega porque alguien se lo recomendó, a la gente le gusta Asadito. Pero casi nadie regresa. Nuestra hipótesis es que recomiendan porque les gustó, pero no tienen una razón propia para volver. La consecuencia: sin algo que invite a regresar, cada baja de clientes nuevos se siente completa.', src: 'Fuente: encuesta en mesa de la agencia (Encuestas_Resumen); regreso en 8_Historia, filas 94-98.', data: ['Encuestas_Resumen', 'A1:H25'] },
    { t: 'Pieza 6. Lo que ya se probó', note: 'Las acciones de marketing desde la apertura, con su resultado tal como está en el documento interno del equipo de Marketing. Lo que movió gente tiene algo en común: una empresa cercana o un precio claro, como el 10% a empresas cercanas y el Menú Ejecutivo. Lo que no, alcance sin razón para venir ese día.', src: 'Fuente: documento interno del equipo de Marketing, tabla de acciones (resultados como los registró marketing).' },
    { t: 'Pieza 6. Oficinas cerca', note: 'El potencial local. Hay 7 prospectos a 15 minutos caminando de cada sucursal, sin contar los convenios vigentes. Según INEGI, al menos 2,414 personas trabajan en empleadores grandes a 1.2 km de San Jerónimo y 569 de Satélite. La salida de oficina es una ocasión que hoy no existe: de lunes a miércoles se cierra a las 7.', src: 'Fuente: estudio de oficinas potenciales (Google Places, 12-nov); INEGI DENUE (19-nov), 8_Historia fila 136.', data: ['8_Historia', 'A134:H140'] },
  ],
  init(el) { buildP6(el); },
  go(k, prev, el) {
    if (k === 0) H.growH($('#encuesta', el), .4);
    if (k === 1) gsap.fromTo($$('.ac', el), { autoAlpha: 0, y: 30, scale: .95 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, stagger: .09, ease: 'expo.out', delay: .3 });
    if (k === 2) { gsap.fromTo($$('.of', el), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .2, ease: 'expo.out', delay: .3 }); gsap.fromTo($$('.op', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .6, stagger: .12, ease: 'back.out(3)', delay: .9 }); }
  },
});

/* ---------- convergencia ---------- */
const DATO = ['Lunes a jueves: 30 a 53 personas por día', 'Comida completa a $199 a 500 m', '69% de mesas de 1 o 2 entre semana', '5 y 7 de cada 100 regresan', '4.8 y 4.7; las bajas: sabor, porción, servicio', '53% llegó al pasar'];
function buildConv(el) {
  const box = $('#conv', el); box.innerHTML = '';
  const W = box.clientWidth || innerWidth, Hh = box.clientHeight || innerHeight, cx = W / 2 - (U.isM() ? 0 : 32), cy = Hh / 2;
  const R = Math.min(W * .34, Hh * .36), rr = Math.min(W, Hh) * .085;
  const center = U.el('div', '', `<p class="kick" style="color:var(--cielo)">Las seis piezas juntas</p><h2 style="font-size:clamp(30px,3.2vw,52px);margin-top:8px">Donde se cruzan<br>está el problema</h2>`, box);
  center.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;text-align:center;width:min(360px,60vw)`; gsap.set(center, { xPercent: -50, yPercent: -50 });
  Z.conv = PZ.map((p, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const d = U.el('div', '', `<div style="width:${rr * 2}px;height:${rr * 2}px;border-radius:50%;background:rgba(211,226,251,.12);border:1.5px solid rgba(211,226,251,.6);display:grid;place-items:center;font:400 ${rr * .9}px var(--serif);color:#fff;margin:0 auto">${p[0]}</div><p style="font-weight:600;font-size:13.5px;margin-top:8px">${p[1]}</p><p style="font-size:13px;color:var(--cielo);margin-top:2px">${DATO[i]}</p>`, box);
    d.style.cssText = `position:absolute;left:${x}px;top:${y}px;text-align:center;width:${Math.min(220, W * .2)}px`; gsap.set(d, { xPercent: -50, yPercent: -50 });
    d._far = { x: (x - cx) * 1.8, y: (y - cy) * 1.8 };
    return d;
  });
  Z.convC = center;
}
scene('converge', {
  beats: [{ t: 'Las seis piezas juntas', note: 'Juntamos las seis piezas, cada una con su dato: de lunes a jueves llegan 30 a 53 personas al día; al lado hay comidas completas de 199; entre semana las mesas son de 1 o 2; regresan 5 y 7 de cada 100; a la gente le gusta, pero las quejas repiten sabor, porción y servicio; y más de la mitad llega al pasar. Donde se cruzan está el problema.', src: 'Detalle de cada pieza: pestaña Las_Piezas.', data: ['Las_Piezas', 'A1:G20'] }],
  init(el) { buildConv(el); },
  resize(el) { buildConv(el); },
  go(k, prev, el) { if (k === 0) { Z.conv.forEach((d, i) => gsap.fromTo(d, { x: d._far.x, y: d._far.y, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.8, delay: .2 + i * .12, ease: 'expo.out' })); gsap.fromTo(Z.convC, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: 1.2, delay: 1.2, ease: 'expo.out' }); } },
});
})();
