/* Escenas: el problema, las 12 preguntas, qué sigue, resumen y cierre */
(() => {
'use strict';
const D = window.D, SJ = 'San Jerónimo', SA = 'Satélite', C = window.COL, H = window.H;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- A y B: el problema cubre las seis piezas ---------- */
scene('ab', {
  beats: [{ t: 'Un problema que cubre las seis piezas', note: 'El problema tiene dos mitades y entre las dos cubren las seis piezas. A: entre semana, Asadito no es la opción de todos los días; la sostienen la meta y el flujo, la competencia, el cliente real y el alcance. B: quien viene una vez casi no vuelve; la sostienen el regreso y la voz del cliente. Juntas explican por qué la meta no se alcanza aunque el fin de semana llene.', src: 'Teorías construidas solo con las seis piezas; sin teorías nuevas.', data: ['Las_Piezas', 'A1:G20'] }],
  init(el) {
    const A = [[1, 'De lunes a jueves llegan 30 a 53 personas; el fin de semana pasa de 99.'], [2, 'Entre semana se compite con comidas de $199 y con marisquerías a una calle.'], [3, 'Miguel existe cerca, pero la mesa dura más de una hora y cuesta $290.'], [6, 'Nos encuentran de paso (53%); el anuncio trae a 4 de cada 100.']];
    const B = [[4, 'Regresan 5 y 7 de cada 100; nada de la primera visita anticipa quién vuelve.'], [5, 'Gusta (4.8 y 4.7), pero las quejas con nombre hablan de sabor, porción y servicio.']];
    const col = (L, ttl, bg, items) => `<div class="col" style="gap:1.4vh"><div class="card abh" style="background:${bg};color:#fff"><span class="num" style="font-size:clamp(36px,3vw,52px)">${L}</span><h3 class="t3" style="color:#fff;margin-top:4px">${ttl}</h3></div>${items.map(i => `<div class="abi" style="display:grid;grid-template-columns:42px 1fr;gap:12px;align-items:center"><span style="width:42px;height:42px;border-radius:50%;background:${bg};color:#fff;display:grid;place-items:center;font:18px var(--serif)">${i[0]}</span><div><b style="color:${bg};font-size:14px">${window.PZ[i[0] - 1][1]}</b><p style="font-size:14px;line-height:1.35">${i[1]}</p></div></div>`).join('')}</div>`;
    $('#abGrid', el).innerHTML = col('A', 'Entre semana, Asadito no es la opción de todos los días', C.az, A) + `<div class="col" style="gap:1.4vh">${col('B', 'Quien viene una vez casi no vuelve', C.ti, B).replace(/^<div class="col" style="gap:1.4vh">/, '').replace(/<\/div>$/, '')}<div class="card abj" style="background:${C.ci};box-shadow:none;margin-top:auto"><b class="az">Juntas</b><p style="font-size:14.5px;margin-top:4px">Si entre semana viene poca gente y casi nadie regresa, la venta depende de gente nueva cada mes. Por eso la meta no se alcanza aunque el fin de semana llene.</p></div></div>`;
  },
  go(k, prev, el) { if (k === 0) { gsap.fromTo($$('.abh', el), { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .2, ease: 'expo.out', delay: .2 }); gsap.fromTo($$('.abi', el), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: .8, stagger: .18, ease: 'expo.out', delay: .7 }); gsap.fromTo($$('.abj', el), { autoAlpha: 0, scale: .95 }, { autoAlpha: 1, scale: 1, duration: .9, delay: 2, ease: 'expo.out' }); } },
});

/* ---------- las 12 preguntas ---------- */
const QS = [
  ['¿Quién es el cliente real?', 'Entre semana, mesas de 1 o 2 sin reserva; el fin de semana, grupos.'],
  ['¿Se parece a Miguel y a Enrique?', 'Sí en el patrón. No sabemos la edad ni el oficio de quien come.'],
  ['¿De qué zona viene?', 'No hay domicilio registrado. 53% entró al pasar.'],
  ['¿Qué días y horas se llenan?', 'Sábado y domingo, de 2 a 5. El lunes es el más vacío. Es comida, no cena.'],
  ['¿De qué tamaño son las mesas?', '1 o 2 personas entre semana; 3 o más el fin de semana.'],
  ['¿Menú ejecutivo, promociones o carta?', 'Menú Ejecutivo: 3 de cada 10 personas entre semana. Descuentos: 3 a 5% de la venta.'],
  ['¿Qué se vende y qué deja margen?', 'Menú Ejecutivo y pescado a la talla. El margen necesita el costo por platillo, que hoy no tenemos.'],
  ['¿Mariscos o no?', 'San Jerónimo es casi todo mar; en Satélite pesa más la terrina de lechón.'],
  ['¿Cuánto vuelve en 30, 60 y 90 días?', 'A 30 días, 4% y 6%. A 90 días todavía no se puede medir.'],
  ['¿Quién regresa más?', 'Por canal casi no hay diferencia, y el modelo no encontró un tipo de cliente que regrese más. Por motivo de visita no hay registro.'],
  ['¿Qué dicen las reseñas?', '4.8 y 4.7. Las opiniones bajas repiten sabor, porción y servicio.'],
  ['¿Qué sucursal tiene futuro?', 'Las dos, con ajuste y no con un concepto nuevo.'],
];
const dot = (c, s = 18) => `<i class="qv" style="display:inline-block;width:${s}px;height:${s}px;border-radius:50%;background:${c}"></i>`;
const person = (c, s = 34) => `<span class="qv" style="display:inline-flex;flex-direction:column;align-items:center;gap:2px"><i style="width:${s * .45}px;height:${s * .45}px;border-radius:50%;background:${c}"></i><i style="width:${s * .8}px;height:${s * .6}px;border-radius:${s * .4}px ${s * .4}px 4px 4px;background:${c}"></i></span>`;
const row = (html, gap = 10) => `<div style="display:flex;gap:${gap}px;align-items:center;justify-content:center;flex-wrap:wrap;height:100%">${html}</div>`;
const VIS = [
  () => row(`<div style="text-align:center">${row(dot(C.az, 28) + dot(C.az, 28), 6)}<p class="small">lunes a jueves</p></div><div style="width:40px"></div><div style="text-align:center">${row([1, 2, 3, 4, 5].map(() => dot(C.cb, 24)).join(''), 6)}<p class="small">fin de semana</p></div>`),
  () => row(`<img class="qv" src="img/miguel.webp" style="height:min(150px,18vh)"><span class="qv num" style="font-size:40px;color:${C.az}">sí</span><span class="qv num" style="font-size:70px;color:${C.ar}">?</span><span class="qv num" style="font-size:40px;color:${C.az}">sí</span><img class="qv" src="img/enrique.webp" style="height:min(150px,18vh)">`, 14),
  () => row(`<span class="qv num" style="font-size:clamp(70px,8vw,120px);color:${C.az}">53%</span><p class="qv" style="max-width:16ch">entró al pasar frente al restaurante</p>`, 24),
  () => { const v = D.personas_dia[SJ]; return row(D.dias.map((d, i) => `<div class="qv" style="text-align:center"><div style="width:clamp(40px,4.5vw,64px);height:clamp(60px,9vh,96px);border-radius:10px;background:rgba(57,77,165,${(v[i] / 106).toFixed(2)})"></div><p class="small">${d}</p></div>`).join(''), 8); },
  () => row(`<div class="qv" style="text-align:center"><div style="width:90px;height:50px;border-radius:12px;background:${C.az};margin:16px auto"></div><p class="small">1 o 2 entre semana</p></div><div style="width:50px"></div><div class="qv" style="text-align:center"><div style="width:220px;height:50px;border-radius:12px;background:${C.cb};margin:16px auto"></div><p class="small">3 o más el fin de semana</p></div>`),
  () => row(Array.from({ length: 10 }, (_, i) => person(i < 3 ? C.az : C.li, 40)).join(''), 8),
  () => row(`<div class="col qv" style="gap:12px;width:min(420px,60vw)"><div style="display:grid;grid-template-columns:130px 1fr;align-items:center;gap:10px;font-size:13px"><span>Menú Ejecutivo</span><i style="height:18px;border-radius:9px;background:${C.az};width:100%"></i><span>Pescado a la talla</span><i style="height:18px;border-radius:9px;background:${C.az};width:57%"></i><span>Margen</span><i style="height:18px;border-radius:9px;border:2px dashed ${C.ar};width:100%;display:grid;place-items:center;font:700 13px var(--sans);color:${C.cb}">sin costo por platillo</i></div></div>`),
  () => row(`<div class="qv photo" style="width:min(240px,30vw);aspect-ratio:4/3"><img src="img/ceviche.webp" alt=""></div><div class="qv photo" style="width:min(240px,30vw);aspect-ratio:4/3"><img src="img/mesa_completa.webp" alt=""></div>`, 20),
  () => `<div style="position:relative;height:100%;display:flex;align-items:center"><div style="position:absolute;left:5%;right:5%;height:6px;border-radius:3px;background:${C.li}"></div><div class="qv" style="position:absolute;left:5%;width:30%;height:6px;border-radius:3px;background:${C.az};transform-origin:0 50%"></div>${[['30 días', '4% y 6%', 35], ['60 días', '', 65], ['90 días', 'aún sin dato', 95]].map((p, i) => `<div class="qv" style="position:absolute;left:${p[2]}%;transform:translateX(-50%);text-align:center"><div style="width:30px;height:30px;border-radius:50%;background:${i ? C.li : C.az};margin:auto"></div><p style="font-size:13px;font-weight:600;margin-top:6px">${p[0]}</p><p class="small">${p[1]}</p></div>`).join('')}</div>`,
  () => row(Array.from({ length: 5 }, () => person(C.az, 30)).join('') + `<span class="qv num" style="font-size:40px;color:${C.az};margin:0 18px">igual</span>` + Array.from({ length: 5 }, () => person(C.cb, 30)).join(''), 6),
  () => row(`<div class="qv" style="text-align:center"><span class="num" style="font-size:64px;color:${C.az}">4.8</span><p class="small">San Jerónimo</p></div><div class="qv" style="text-align:center"><span class="num" style="font-size:64px;color:${C.cb}">4.7</span><p class="small">Satélite</p></div>${['Sabor', 'Porción', 'Servicio'].map(t => `<span class="qv pill p-mid" style="font-size:14px;padding:6px 14px">${t}</span>`).join('')}`, 18),
  () => row(`<div class="qv" style="width:min(220px,28vw);height:130px;border-radius:16px;background:${C.az};color:#fff;display:grid;place-items:center;font:24px var(--serif)">San Jerónimo</div><div class="qv" style="width:min(220px,28vw);height:130px;border-radius:16px;background:${C.cb};color:#fff;display:grid;place-items:center;font:24px var(--serif)">Satélite</div>`, 20),
];
let qx = 0;
scene('preguntas', {
  beats: QS.map((q, i) => ({ t: `Pregunta ${i + 1}: ${q[0]}`, note: `Pregunta ${i + 1}: ${q[0]} ${q[1]}`, src: 'Detalle de cada respuesta y su fuente: pestaña Las_Piezas (cifras abril a octubre en 8_Historia).', data: ['Las_Piezas', 'A1:G20'] })),
  init(el) {
    $('#qtrack', el).innerHTML = QS.map((q, i) => `<article class="qcard"><div style="display:flex;gap:18px;align-items:baseline"><span class="qn">${i + 1}</span><h3>${q[0]}</h3></div><p class="ans">${q[1]}</p><div class="vis">${VIS[i]()}</div></article>`).join('');
  },
  resize(el, k) { this.go(k, null, el, true); },
  go(k, prev, el, instant) {
    if (k < 0) return;
    const cards = $$('.qcard', el), c = cards[k], tr = $('#qtrack', el);
    const x = innerWidth / 2 - (c.offsetLeft + c.offsetWidth / 2) - (U.isM() ? 0 : 32);
    gsap.to(tr, { x, duration: instant ? 0 : 1.2, ease: 'power3.inOut' });
    cards.forEach((q, i) => q.classList.toggle('dim', i !== k));
    $('#qCount').textContent = `${k + 1} de 12`;
    if (!instant) gsap.fromTo($$('.qv', c), { autoAlpha: 0, y: 26, scale: .8 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, stagger: .07, ease: 'back.out(1.8)', delay: .55 });
  },
});

/* ---------- la frase ---------- */
scene('frase', {
  beats: [{ t: 'El problema', note: 'Una sola frase: el problema. Si la junta se acaba aquí, todos salen sabiendo qué está pasando. Las dos sucursales necesitan ajuste, no un concepto nuevo. Lo que sigue son los próximos pasos para llegar a las soluciones.', src: 'Construido con las seis piezas.', data: ['Las_Piezas', 'A1:G20'] }],
  init(el) { const h = $('#frase', el); h.innerHTML = h.textContent.split(' ').map(w => `<span class="w" style="display:inline-block;white-space:pre">${w} </span>`).join(''); },
  go(k, prev, el) { if (k === 0) gsap.fromTo($$('#frase .w', el), { autoAlpha: 0, y: 30, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, stagger: .06, ease: 'expo.out', delay: .3 }); },
});

/* ---------- qué sigue ---------- */
function buildSigue(el) {
  // TAM SAM SOM
  { const { s, W, H: Hh } = H.mk($('#tam', el)); const R = Math.min(W, Hh) * .46, cx = W / 2, by = Hh / 2 + R;
    window.Z_TAM = [[R, C.ci, 'TAM', C.ti], [R * .64, '#8F9FD6', 'SAM', C.ti], [R * .32, C.az, 'SOM', '#fff']].map(([r, f, l, tc]) => { const g = U.svg('g', {}, s); U.svg('circle', { cx, cy: by - r, r, fill: f, class: 'm3s', 'data-gl-flat': '1' }, g); H.t(g, cx, by - 2 * r + 26, l, { anchor: 'middle', size: 18, fill: tc, bold: true }); return g; }); }
  $('#tamList', el).innerHTML = [['TAM', 'Todo el mercado posible', 'unos 1.5 millones de personas', 'Estudio de mercado previo a la apertura. Contexto, no meta.'], ['SAM', 'La parte que sí podemos alcanzar entre semana', '2,414 en SJ y 569 en Satélite', 'Personas que trabajan a 1.2 km en empleadores grandes (INEGI, piso).'], ['SOM', 'Lo que buscamos ganar', '3,000 comensales al mes', 'La meta de punto de equilibrio por sucursal. Hoy: 1,887 y 2,013.']]
    .map(r => `<div><p><b class="az">${r[0]}</b> <span class="mu" style="font-size:13.5px">${r[1]}</span></p><p class="num" style="font-size:clamp(22px,2vw,30px)">${r[2]}</p><p class="small">${r[3]}</p></div>`).join('');
  // plan
  const P = D.plan; $('#plan', el).innerHTML = '';
  window.Z_PLAN = [SJ, SA].map((suc, k) => {
    const w = U.el('div', 'col', `<p style="font-weight:600">${suc}: hoy ${P[suc].base_semana}, objetivo ${P[suc].objetivo_semana} por semana</p>`, $('#plan', el)); w.style.minHeight = 0;
    const f = U.el('div', 'fig', '', w); f.style.flex = 1;
    const { s, W, H: Hh } = H.mk(f), base = Hh - 24, hm = Hh - 50, vm = 180, Y = v => base - hm * v / vm, slot = W / 7, bw = slot * .6;
    U.svg('line', { x1: 0, x2: W, y1: Y(99), y2: Y(99), stroke: C.ti, 'stroke-dasharray': '6 5', 'stroke-width': 1.3, class: 'm3w' }, s); H.t(s, W, Y(99) - 6, 'meta 99', { anchor: 'end', size: 11, bold: true });
    return D.dias.map((d, i) => { const b = P[suc].base[i], o = P[suc].objetivo[i], x = slot * i + (slot - bw) / 2;
      const r1 = U.svg('rect', { x, y: base, width: bw, height: 0, fill: k ? C.cb : C.az, rx: 3, class: 'm3' }, s), r2 = U.svg('rect', { x, y: Y(b), width: bw, height: 0, fill: k ? C.cb2 : '#BCCBF3', rx: 3, class: 'm3' }, s);
      const t = H.t(s, x + bw / 2, Y(o) - 6, o, { anchor: 'middle', size: 12, bold: true }), ti = H.t(s, x + bw / 2, Y((b + o) / 2) + 4, '+' + (o - b), { anchor: 'middle', size: 10.5, fill: C.ti });
      H.t(s, x + bw / 2, base + 16, d, { anchor: 'middle', size: 11, fill: C.mu }); t.style.opacity = 0; ti.style.opacity = 0;
      return { r1, r2, t, ti, y1: Y(b), h1: base - Y(b), y2: Y(o), h2: Y(b) - Y(o) }; });
  });
  // embudo
  $('#embudo', el).innerHTML = `<div class="col" style="height:100%;justify-content:center;gap:4vh">${[['Hoy', 5, 25, C.mu], ['Escenario', 20, 100, C.az]].map(r => `<div class="col" style="gap:8px"><p class="kick" style="color:${r[3]}">${r[0]}</p><div style="display:flex;align-items:center;gap:14px"><div style="flex:1;height:44px;border-radius:10px;background:${C.ci};display:flex;align-items:center;padding-left:14px;font-weight:600">500 nuevos</div><span class="mu">x ${r[1]}%</span><div class="ef" style="width:${8 + r[2] * .9}px;height:44px;border-radius:10px;background:${r[3]};transform-origin:0 50%"></div><span class="num" style="font-size:clamp(26px,2.4vw,38px);color:${r[3]};min-width:3ch">${r[2]}</span></div><p class="small">regresan al mes</p></div>`).join('')}<div class="card" style="background:${C.az};color:#fff"><span class="num" style="font-size:clamp(34px,3vw,52px)">+75</span><p>clientes al mes que regresan, con la misma gente nueva</p></div></div>`;
  // pasos
  const S = [['Completar los datos que faltan', 'Costo por platillo, motivo de la visita y zona de donde viene la gente.'], ['Medir el regreso a 90 días', 'Con SevenRooms ya se puede leer desde abril de 2027.'], ['Escuchar a quien no regresa', 'Preguntas cortas a clientes nuevos: qué les gustó y qué los haría volver.'], ['Conocer la oferta de la competencia', 'Menú ejecutivo, precio y tiempos de servicio de cada competidor cercano.'], ['Definir KPIs y responsables', 'SOM, regreso y personas por semana, con quién los mide y cada cuánto.'], ['Diseñar pruebas pequeñas por ocasión', 'Con lo anterior en la mano, probar antes de decidir.']];
  $('#pasos', el).innerHTML = `<svg class="ppath" viewBox="0 0 1000 300" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M60 70 H940 C990 70 990 230 940 230 H60" fill="none" stroke="${C.ar}" stroke-width="2" stroke-dasharray="7 7" vector-effect="non-scaling-stroke"/></svg><div style="position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2vh 2vw;height:100%">${S.map((p, i) => `<div class="card ps col" style="gap:6px;${i >= 3 ? 'order:' + (9 - i) : ''}"><span style="width:38px;height:38px;border-radius:50%;background:${C.az};color:#fff;display:grid;place-items:center;font:18px var(--serif)">${i + 1}</span><b style="font-size:15.5px">${p[0]}</b><p class="small" style="color:var(--tinta)">${p[1]}</p></div>`).join('')}</div>`;
  // KPIs
  const K = [['Indicador', 'Para quién', 'Punto de partida (31-oct)', 'Cómo se mide'], ['Comensales al mes (SOM)', 'Los dos', '1,887 y 2,013', 'Punto de venta, cada mes'], ['Clientes nuevos que regresan', 'Los dos', '5 y 7 de cada 100', 'SevenRooms, cada mes'], ['Personas por semana', 'Los dos', '457 y 471', 'Punto de venta, cada semana'], ['Personas los lunes', 'Miguel', '30 y 28', 'Punto de venta, cada semana'], ['Sábado y domingo en San Jerónimo', 'Enrique', '73 por día (sep-oct)', 'Punto de venta, cada semana'], ['Venta después de las 6 pm, lunes a jueves', 'Miguel', '12% y 18%', 'Punto de venta por hora, cada mes'], ['Mesas con nombre y motivo', 'Los dos', 'Ninguna', 'SevenRooms, cada semana']];
  $('#kpis', el).innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:clamp(13px,1.05vw,16px)">${K.map((r, i) => `<tr class="kr" style="${i ? 'border-bottom:1px solid var(--linea)' : `background:${C.ti};color:#fff`}">${r.map((c, j) => `<td style="padding:${i ? '12px' : '10px'} 14px;${j === 2 && i ? `color:${C.az};font-family:var(--serif);font-size:1.3em` : ''}${j === 0 ? ';font-weight:600' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
}
scene('sigue', {
  beats: [
    { cam: { sel: '#tam', yaw: 12, pitch: -3 }, t: 'TAM, SAM y SOM', note: 'TAM, SAM y SOM, explicado simple: el TAM es todo el mercado posible, el SAM es la parte que de verdad podemos alcanzar, y el SOM es lo que buscamos ganar. Los usaremos como indicadores del siguiente paso: el SOM, 3,000 comensales, dice si llegamos; el SAM dice si el mercado cercano alcanza. En Satélite, las oficinas no alcanzan solas.', src: 'Fuente: documento interno del equipo de Marketing (TAM); INEGI DENUE; 8_Historia, filas 135-140.', data: ['8_Historia', 'A134:H140'] },
    { cam: { sel: '#plan', yaw: -9, pitch: -6 }, t: 'El plan: 225 personas más por semana', note: 'Cómo se vería a largo plazo. Sobre lo que hoy llega en una semana promedio, 457 personas en San Jerónimo y 471 en Satélite, el equipo de Marketing propone sumar 225 por semana, repartidas por ocasión. Satélite llegaría a la meta; San Jerónimo quedaría en 98.7%. Es un objetivo para medir, no un resultado.', src: 'Fuente: incrementos del equipo de Marketing; base semanal abril a octubre en 8_Historia, filas 67-81.', data: ['8_Historia', 'A66:H81'] },
    { t: 'Si más gente vuelve, cada cliente nuevo rinde más', note: 'Con 500 clientes nuevos al mes, al 5% regresan 25; al 20%, 100: 75 clientes más sin gastar en traer gente nueva. Con nuestros datos, la meta para el día 90 es duplicar el regreso, de 5 a 10 en San Jerónimo y de 7 a 14 en Satélite; el 20 queda como escenario. Las personas se cuentan multiplicando clientes por personas por mesa (2.9 y 2.8).', src: 'Fuente: plan del equipo de Marketing (ejemplo de 500); datos reales en 8_Historia, filas 99-108.', data: ['8_Historia', 'A93:H108'] },
    { t: 'Pasos sugeridos', note: 'Los pasos que sugerimos antes de hablar de soluciones: completar los datos que faltan, medir el regreso a 90 días, escuchar a quien no regresa, conocer la oferta de la competencia, definir KPIs y responsables, y con eso diseñar pruebas pequeñas por ocasión.', src: 'Propuesta de marketing para discutir. Responsables y fechas se definen en la junta.' },
    { t: 'Indicadores y punto de partida', note: 'La tabla de indicadores: para quién es cada uno, el punto de partida al 31 de octubre y cómo se mide. Las metas se definen cuando diseñemos las pruebas.', src: 'Fuente: 8_Historia y SevenRooms.', data: ['8_Historia', 'A52:H118'] },
  ],
  init(el) { buildSigue(el); },
  resize(el) { buildSigue(el); },
  go(k, prev, el) {
    if (k === 0) gsap.fromTo(window.Z_TAM, { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 1.3, stagger: .25, ease: 'expo.out', delay: .3 });
    if (k === 1) { let t = .4; window.Z_PLAN.flat().forEach(b => { gsap.fromTo(b.r1, { attr: { y: b.y1 + b.h1, height: 0 } }, { attr: { y: b.y1, height: b.h1 }, duration: 1, delay: t, ease: 'expo.out' }); t += .04; }); t += .5; window.Z_PLAN.flat().forEach(b => { gsap.fromTo(b.r2, { attr: { y: b.y1, height: 0 } }, { attr: { y: b.y2, height: b.h2 }, duration: 1, delay: t, ease: 'expo.out' }); gsap.fromTo([b.t, b.ti], { opacity: 0 }, { opacity: 1, delay: t + .5 }); t += .05; }); }
    if (k === 2) gsap.fromTo($$('.ef', el), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: .4, ease: 'expo.out', delay: .5 });
    if (k === 3) { const p = $('.ppath path', el), L = 2200; gsap.fromTo(p, { strokeDashoffset: L, strokeDasharray: '7 7' }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', delay: .2 }); gsap.fromTo($$('.ps', el), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .8, stagger: .22, ease: 'expo.out', delay: .4 }); }
    if (k === 4) gsap.fromTo($$('.kr', el), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: .6, stagger: .08, ease: 'expo.out', delay: .3 });
  },
});

/* ---------- resumen ---------- */
scene('resumen', {
  beats: [{ t: 'En una página', note: 'El resumen, con cada número en su contexto. De lunes a jueves, San Jerónimo recibe de 30 a 53 personas por día y Satélite de 28 a 46, contra una meta de 99 cada día. Sábado y domingo ya pasan la meta. De cada 100 clientes nuevos regresan 5 y 7. Y con 225 personas más por semana, Satélite llegaría a la meta y San Jerónimo quedaría en 98.7%.', src: 'Fuente: 8_Historia (personas por día abril a octubre, regreso y plan del equipo de Marketing).', data: ['8_Historia', 'A52:H81'] }],
  init(el) {
    const pd = D.personas_dia, mini = (vals, cols, hi) => `<div style="display:flex;gap:6px;align-items:flex-end;height:90px;position:relative;margin-top:auto"><div style="position:absolute;left:0;right:0;bottom:${99 / 130 * 90}px;border-top:1.5px dashed ${C.ti}"></div>${vals.map((v, i) => `<div class="mb m3" style="flex:1;height:${v / 130 * 90}px;border-radius:4px 4px 0 0;background:${cols[i]};transform-origin:50% 100%"></div>`).join('')}<span style="position:absolute;right:0;bottom:${99 / 130 * 90 + 4}px;font:600 11px var(--sans)">99</span></div>`;
    const cards = [
      { h: 'De lunes a jueves no llegamos', p: 'San Jerónimo recibe de <b>30 a 53</b> personas por día y Satélite de <b>28 a 46</b>. La meta es <b>99</b> cada día.', v: mini([...pd[SJ].slice(0, 4), ...pd[SA].slice(0, 4)], [...Array(4).fill(C.az), ...Array(4).fill(C.cb)]) },
      { h: 'El fin de semana ya pasa la meta', p: 'Sábado y domingo: <b>100 y 106</b> en San Jerónimo, <b>126 y 128</b> en Satélite.', v: mini([...pd[SJ].slice(5), ...pd[SA].slice(5)], [C.az, C.az, C.cb, C.cb]) },
      { h: 'Casi nadie regresa', p: 'De cada 100 clientes nuevos, regresan <b>5</b> en San Jerónimo y <b>7</b> en Satélite.', v: `<div style="display:flex;gap:18px;margin-top:auto">${[[5, C.az], [7, C.cb]].map(([n, c]) => `<div style="display:grid;grid-template-columns:repeat(20,1fr);gap:3px;flex:1">${Array.from({ length: 100 }, (_, i) => `<i class="md m3s" style="display:block;aspect-ratio:1;border-radius:50%;background:${i < n ? c : C.li}"></i>`).join('')}</div>`).join('')}</div>` },
      { h: 'Cómo se vería a largo plazo', p: 'Con <b>225</b> personas más por semana en cada sucursal, Satélite llegaría a la meta y San Jerónimo quedaría en <b>98.7%</b>.', v: `<div class="col" style="gap:8px;margin-top:auto;font-size:12px">${[[SJ, 457, 682, C.az], [SA, 471, 696, C.cb]].map(r => `<div><div style="display:flex;justify-content:space-between"><span>${r[0]}: ${r[1]} a ${r[2]}</span><span>meta 691</span></div><div style="position:relative;height:14px;border-radius:7px;background:${C.hu};margin-top:4px"><div class="mb2" style="position:absolute;left:0;top:0;bottom:0;width:${r[2] / 720 * 100}%;border-radius:7px;background:${r[3]};opacity:.35;transform-origin:0 50%"></div><div class="mb2" style="position:absolute;left:0;top:0;bottom:0;width:${r[1] / 720 * 100}%;border-radius:7px;background:${r[3]};transform-origin:0 50%"></div><i style="position:absolute;left:${691 / 720 * 100}%;top:-3px;bottom:-3px;border-left:2px solid ${C.ti}"></i></div></div>`).join('')}</div>` },
    ];
    $('#resumen', el).innerHTML = cards.map(c => `<div class="card rc col" style="gap:8px"><h3 class="t3">${c.h}</h3><p style="font-size:clamp(14px,1.15vw,17px)">${c.p}</p>${c.v}</div>`).join('') + `<div class="rc" style="grid-column:1/-1;font-family:var(--serif);font-size:clamp(20px,1.8vw,28px);color:${C.az};line-height:1.2">El problema: entre semana Asadito no es la opción de todos los días, y quien viene una vez casi no vuelve.</div>`;
  },
  go(k, prev, el) { if (k === 0) { gsap.fromTo($$('.rc', el), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .15, ease: 'expo.out', delay: .2 }); gsap.fromTo($$('.mb', el), { scaleY: 0 }, { scaleY: 1, duration: 1, stagger: .04, ease: 'expo.out', delay: .8 }); gsap.fromTo($$('.mb2', el), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: .1, ease: 'expo.out', delay: 1 }); } },
});

scene('fin', { beats: [{ t: 'Conversemos', note: 'Espacio de discusión. Cuatro preguntas para salir de la junta con los siguientes pasos claros. Cada cifra está en el Excel con su fórmula.', src: 'Google Sheets con todas las cifras y fórmulas.', data: ['8_Historia', 'A1:H140'] }] });
})();
