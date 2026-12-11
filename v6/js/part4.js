/* Parte IV: qué sigue (diapositivas 56 a 63; la 60 se borró). */
import { D, SJ, SA, C, $, $$, svg, page, reveal, show, countAll, drawPaths, fmt, isM, REDUCE } from './paper.js';
import * as W from './world.js';
import { partSlide } from './part1.js';
const V3 = W.V3;
const tpl = (p, html) => { p.innerHTML = html; return p; };

const s56 = partSlide(56, 'IV', 'Qué sigue', 'Los próximos pasos y cómo se vería a largo plazo. En esta etapa no se toma ninguna solución.', 'Qué sigue', 'Cuarta parte: qué sigue. Los próximos pasos y cómo se vería a largo plazo. En esta etapa no se toma ninguna solución.');

/* ============ 57: TAM, SAM y SOM ============ */
const s57 = {
  n: 57, ch: 'Qué sigue', mode: '2d', title: 'TAM, SAM y SOM: el tamaño de la oportunidad', data: ['8_Historia', 'A134:H140'],
  src: 'Fuente: documento interno del equipo de Marketing (TAM); INEGI DENUE; 8_Historia, filas 135-140.',
  steps: [{ note: 'TAM, SAM y SOM, explicado simple, y a la derecha cómo se calcula cada uno: el TAM es todo el mercado posible, unos 1.5 millones de personas; el SAM es la parte que de verdad podemos alcanzar entre semana, 2,414 personas en San Jerónimo y 569 en Satélite que trabajan cerca en empleadores grandes; y el SOM es lo que buscamos ganar, 3,000 comensales al mes. Los usaremos como indicadores: el SOM dice si llegamos; el SAM, si el mercado cercano alcanza. En Satélite, las oficinas no alcanzan solas: para cubrir lo que falta de lunes a jueves, 434 visitas al mes, tendría que venir una vez al mes 76% de quienes trabajan cerca; en San Jerónimo, 18%.' }],
  build() {
    // cada nivel con su fórmula, tal como está en 8_Historia, filas 135 a 140
    const L = [['TAM', 'Todo el mercado posible', 'unos 1.5 millones de personas', 'Estudio de mercado previo a la apertura. Contexto, no meta.',
        '<b>TAM</b> = personas del mercado del concepto', 'Dato del estudio de mercado del 24 de enero de 2025. No se calcula aquí.'],
      ['SAM', 'La parte que sí podemos alcanzar entre semana', '2,414 en SJ y 569 en Satélite', 'Personas que trabajan a 1.2 km en empleadores grandes (INEGI, piso).',
        '<b>SAM</b> = Σ empleados de cada empleador de 31 o más personas a 1.2 km', 'De cada empleador se cuenta el mínimo de su rango del INEGI: 31, 51, 101 o 251. Por eso es un piso.'],
      ['SOM', 'Lo que buscamos ganar', '3,000 comensales al mes', 'La meta de punto de equilibrio por sucursal. Hoy: 1,887 y 2,013.',
        '<b>SOM</b> = meta de punto de equilibrio = 3,000 comensales al mes', '3,000 ÷ 30.4 días = 99 personas por día.']];
    const p = tpl(page('tam'), `<h1 class="rv">TAM, SAM y SOM: el tamaño de la oportunidad</h1><p class="rv lede">Tres círculos, de lo más grande a lo que de verdad buscamos. Son los indicadores que medirán si lo que hagamos funciona.</p>
      <div class="tm-w"><svg class="tm-c" viewBox="0 0 400 400"><circle cx="200" cy="200" r="190" class="c1"/><circle cx="200" cy="268" r="122" class="c2"/><circle cx="200" cy="330" r="60" class="c3"/><text x="200" y="52" text-anchor="middle">TAM</text><text x="200" y="182" text-anchor="middle">SAM</text><text x="200" y="336" text-anchor="middle" class="w">SOM</text></svg>
      <div class="tm-l">${L.map(([k, t, v, d, f, fd]) => `<div class="rv tm-r"><div><span class="tag">${k}</span><b>${t}</b><span class="mid">${v}</span><p>${d}</p></div><div class="tm-f"><p class="fx">${f}</p><p>${fd}</p></div></div>`).join('')}</div></div>
      <div class="tm-b"><p class="pnote rv">Por qué importan: el SOM nos dice si llegamos; el SAM, si el mercado cercano alcanza. En Satélite, las oficinas no alcanzan solas.</p>
        <div class="rv tm-f ck"><p class="fx"><b>¿Alcanza el SAM?</b> Lo que falta de lunes a jueves ÷ SAM</p><p>100 personas por semana × 30.4 ÷ 7 = 434 al mes. En San Jerónimo, 434 ÷ 2,414 = 18% del SAM; en Satélite, 434 ÷ 569 = 76%.</p></div></div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.tm-c circle', p), { scale: 0, transformOrigin: '50% 100%', transformBox: 'fill-box' }, { scale: 1, duration: 1.2, delay: .4, stagger: .2, ease: 'expo.out' }); } };
  },
};

/* ============ 58: el plan, contra el mercado en la misma gráfica ============ */
const MKT = [11.5, 11.5, 11.5, 11.5, 18.9, 19.9, 15.2];
const s58 = {
  n: 58, ch: 'Cómo se vería a largo plazo', mode: '2d', title: 'El plan del equipo de Marketing: +225 personas por semana', data: ['Ventas_Diario'],
  src: 'Fuente: incrementos del equipo de Marketing; base semanal abril a octubre en 8_Historia, filas 67-81. Mercado: Womply vía FSR Magazine y Bloomberg (2019); lunes a jueves repartido parejo.',
  steps: [{ note: 'Cómo se vería a largo plazo. Sobre lo que hoy llega en una semana promedio, 457 personas en San Jerónimo y 471 en Satélite, el equipo de Marketing propone sumar 225 por semana: 25 cada día de lunes a jueves, 35 el viernes y 45 sábado y domingo. Satélite llegaría a la meta, 100.8%; San Jerónimo quedaría en 98.7%. Para ver si es realista, la línea punteada reparte la misma semana objetivo como la reparte el mercado. El plan sigue cargando más el fin de semana que el mercado: no le pedimos a Asadito nada que los restaurantes no hagan ya entre semana. Es un objetivo, no un resultado.' }],
  build() {
    const p = tpl(page('plan'), `<h1 class="rv">El plan del equipo de Marketing: +225 personas por semana</h1>
      <p class="rv lede">Sobre lo que hoy llega en una semana promedio. Se mide por semana. Se ejecuta por ocasión. La línea punteada reparte la misma semana objetivo como la reparte el mercado.</p>
      <div class="pl-g">${[SJ, SA].map((s, j) => { const pl = D.plan[s]; return `<div class="rv"><p class="tag ${j ? 'sa' : 'sj'}">${s}: hoy ${pl.base_semana}, objetivo ${pl.objetivo_semana} por semana</p><div class="chhost" data-s="${s}"></div></div>`; }).join('')}</div>
      <div class="pl-leg rv"><span><i class="b"></i>hoy</span><span><i class="i"></i>lo que suma el plan</span><span><i class="m"></i>la misma semana, repartida como el mercado</span><span><i class="g"></i>meta 99 por día</span></div>
      <p class="pnote rv">Lunes a jueves +25 cada día, viernes +35, sábado y domingo +45. Satélite llegaría a la meta (100.8%); San Jerónimo quedaría en 98.7%. Aun con el plan, Asadito pide menos entre semana de lo que el mercado ya logra: es una meta realista. Es un objetivo, no un resultado.</p>`);
    const draw = (hst, s, j) => {
      const pl = D.plan[s], Wd = Math.max(300, hst.clientWidth), H = Math.max(200, hst.clientHeight), L = 8, B = 28, T0 = 16, max = 190;
      const g = svg('svg', { class: 'ch', viewBox: `0 0 ${Wd} ${H}` }, hst), gw = (Wd - L * 2) / 7, bw = Math.min(46, gw * .62), Y = v => T0 + (H - T0 - B) * (1 - v / max);
      const col = j ? C.cb : C.az, rects = [];
      const y99 = Y(99); const ml = svg('line', { x1: L, x2: Wd - L, y1: y99, y2: y99, stroke: C.ti, 'stroke-dasharray': '4 5', opacity: .5 }, g);
      D.dias.forEach((d, i) => { const cx = L + gw * (i + .5), b = pl.base[i], o = pl.objetivo[i];
        const r1 = svg('rect', { x: cx - bw / 2, y: Y(b), width: bw, height: Y(0) - Y(b), rx: 4, fill: col }, g), r2 = svg('rect', { x: cx - bw / 2, y: Y(o), width: bw, height: Y(b) - Y(o), rx: 4, fill: col, opacity: .32 }, g);
        rects.push(r1, r2); svg('text', { x: cx, y: Y(o) - 6, 'text-anchor': 'middle', fill: C.ti }, g).textContent = o; svg('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, g).textContent = d; });
      const pts = D.dias.map((d, i) => [L + gw * (i + .5), Y(pl.objetivo_semana * MKT[i] / 100)]);
      const mk = svg('path', { d: 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: C.gr, 'stroke-width': 2.4, 'stroke-dasharray': '6 6' }, g);
      pts.forEach(([x, y]) => svg('circle', { cx: x, cy: y, r: 4, fill: C.pa, stroke: C.gr, 'stroke-width': 2 }, g));
      if (!REDUCE) { gsap.fromTo(rects, { opacity: 0, y: 14 }, { opacity: (i, e) => e.getAttribute('opacity') || 1, y: 0, duration: .8, stagger: .05, delay: .3 + j * .2, ease: 'expo.out' }); gsap.fromTo(mk, { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.3 }); }
    };
    return { el: p, enter() { reveal(p); setTimeout(() => $$('.chhost', p).forEach((h, j) => draw(h, h.dataset.s, j)), 300); } };
  },
};

/* ============ 59: si más gente vuelve ============ */
const s59 = {
  n: 59, ch: 'Cómo se vería a largo plazo', mode: '2d', title: 'Si más gente vuelve, cada cliente nuevo rinde más', data: ['Clientes_SevenRooms'],
  src: 'Fuente: plan del equipo de Marketing (ejemplo de 500); datos reales en Excel v14, pestaña 8_Historia, filas 99-108 (clientes por personas por mesa: 2.9 y 2.8).',
  steps: [{ note: 'Con 500 clientes nuevos al mes, al 5% regresan 25; al 20%, 100: 75 clientes más sin gastar en traer gente nueva. Con nuestros datos, la meta para el día 90 es duplicar el regreso, de 5 a 10 en San Jerónimo y de 7 a 14 en Satélite: unas 70 y 112 personas más al mes. El 20 queda como escenario, no como meta. Las personas se cuentan multiplicando clientes por personas por mesa, 2.9 y 2.8.' }],
  build() {
    const dots = (n, k) => `<div class="dg">${Array.from({ length: 100 }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div>`;
    const p = tpl(page('esc'), `<h1 class="rv">Si más gente vuelve, cada cliente nuevo rinde más</h1><p class="rv lede">Ejemplo del equipo de Marketing por sucursal: 500 clientes nuevos al mes. Cada punto son 5 clientes.</p>
      <div class="es-g"><div class="rv"><span class="tag">Hoy</span><p class="mid">500 x 5% = <span class="sj">25</span> regresan</p>${dots(100, 5)}</div>
      <div class="rv"><span class="tag">Escenario</span><p class="mid">500 x 20% = <span class="sj">100</span> regresan</p>${dots(100, 20)}</div>
      <div class="rv es-k"><span class="big" data-count="75" data-pre="+">+75</span><p>clientes al mes que regresan, con la misma gente nueva.</p></div></div>
      <p class="pnote rv">Con los datos reales: hoy llegan unos 504 clientes nuevos al mes a San Jerónimo y 582 a Satélite. La meta al día 90 es duplicar el regreso (10 y 14 de cada 100): unas 70 y 112 personas más al mes. El escenario de 20 de cada 100 daría 214 y 211. El 20 es escenario, no meta.</p>`);
    return { el: p, enter() { reveal(p); countAll(p, .8); if (!REDUCE) gsap.fromTo($$('.dg i.on', p), { scale: 0 }, { scale: 1, duration: .4, delay: i => .7 + i * .04, ease: 'back.out(2)' }); } };
  },
};

/* ============ 61: cómo se mide, conectado con el problema ============ */
const KPI = [
  ['Comensales al mes (SOM)', 'Si llegamos a la meta', 'La meta', '1,887 y 2,013', 'Punto de venta, cada mes'],
  ['Personas los lunes', 'Si Asadito empieza a ser opción entre semana', 'A. Entre semana', '30 y 28', 'Punto de venta, cada semana'],
  ['Venta después de las 6 pm, lunes a jueves', 'Si existe la salida de oficina', 'A. Entre semana', '12% y 18%', 'Punto de venta por hora, cada mes'],
  ['Personas por semana', 'Si el plan de +225 avanza', 'A y B', '457 y 471', 'Punto de venta, cada semana'],
  ['Clientes nuevos que regresan', 'Si la gente vuelve', 'B. El regreso', '5 y 7 de cada 100', 'SevenRooms, cada mes'],
  ['Sábado y domingo en San Jerónimo', 'Si se recupera la baja de septiembre', 'La meta', '73 por día (sep-oct)', 'Punto de venta, cada semana'],
  ['Mesas con nombre y motivo', 'Saber quién vuelve y por qué', 'B. El regreso', 'Ninguna', 'SevenRooms, cada semana'],
];
const s61 = {
  n: 61, ch: 'Cómo se mide', mode: '2d', title: 'Indicadores y punto de partida', data: ['8_Historia', 'A52:H120'],
  src: 'Fuente: 8_Historia y SevenRooms. Las metas se definen al diseñar las pruebas.',
  steps: [{ note: 'La tabla de indicadores, conectada con el problema. Cada uno contesta una pregunta concreta y mide una de las dos mitades: A, que Asadito sea opción entre semana, o B, que la gente regrese. Los comensales al mes dicen si llegamos a la meta. Las personas los lunes y la venta después de las 6 de lunes a jueves dicen si entre semana empieza a pasar algo. El regreso y las mesas con nombre y motivo dicen si la gente vuelve y por qué. El punto de partida es al 31 de octubre; las metas se definen cuando diseñemos las pruebas.' }],
  build() {
    const p = tpl(page('kpi scroll'), `<h1 class="rv">Indicadores y punto de partida</h1><p class="rv lede">Cada indicador contesta una pregunta y mide una de las dos mitades del problema: <b class="sj">A</b>, que Asadito sea opción entre semana, o <b class="sa">B</b>, que la gente regrese.</p>
      <div class="kp-g"><div class="kp-h rv"><span>Indicador</span><span>Qué nos dice</span><span>Mide</span><span>Hoy, al 31-oct</span><span>Cómo se mide</span></div>
      ${KPI.map(([a, b, c, d, e]) => `<div class="kp rv"><b>${a}</b><span>${b}</span><span class="kz ${c.startsWith('A') ? 'a' : c.startsWith('B') ? 'b' : ''}">${c}</span><span class="v">${d}</span><span class="m">${e}</span></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 62: resumen ============ */
const s62 = {
  n: 62, ch: 'Resumen', mode: '2d', title: 'En una página', data: ['8_Historia', 'A52:H81'],
  src: 'Fuente: 8_Historia (personas por día abril a octubre, regreso y plan del equipo de Marketing).',
  steps: [{ note: 'El resumen, con cada número en su contexto. De lunes a jueves, San Jerónimo recibe de 30 a 53 personas por día y Satélite de 28 a 46, contra una meta de 99 cada día. Sábado y domingo ya pasan la meta. De cada 100 clientes nuevos regresan 5 y 7. Y con 225 personas más por semana, Satélite llegaría a la meta y San Jerónimo quedaría en 98.7%.' }],
  build() {
    const pd = D.personas_dia;
    const mini = (vals, cols) => `<div class="mn-c"><i class="m99"></i>${vals.map((v, i) => `<b style="height:${v / 130 * 100}%;background:${cols[i]}"></b>`).join('')}</div>`;
    const cards = [
      ['De lunes a jueves no llegamos', `San Jerónimo recibe de <b>30 a 53</b> personas por día y Satélite de <b>28 a 46</b>. La meta es <b>99</b> cada día.`, mini([...pd[SJ].slice(0, 4), ...pd[SA].slice(0, 4)], [...Array(4).fill(C.az), ...Array(4).fill(C.cb)])],
      ['El fin de semana ya pasa la meta', `Sábado y domingo: <b>100 y 106</b> en San Jerónimo, <b>126 y 128</b> en Satélite.`, mini([...pd[SJ].slice(5), ...pd[SA].slice(5)], [C.az, C.az, C.cb, C.cb])],
      ['Casi nadie regresa', `De cada 100 clientes nuevos, regresan <b>5</b> en San Jerónimo y <b>7</b> en Satélite.`, `<div class="mn-d">${[[5, C.az], [7, C.cb]].map(([n, c]) => `<div>${Array.from({ length: 100 }, (_, i) => `<i style="background:${i < n ? c : '#DEDBD4'}"></i>`).join('')}</div>`).join('')}</div>`],
      ['Cómo se vería a largo plazo', `Con <b>225</b> personas más por semana en cada sucursal, Satélite llegaría a la meta y San Jerónimo quedaría en <b>98.7%</b>.`, `<div class="mn-p">${[[SJ, 457, 682, C.az], [SA, 471, 696, C.cb]].map(r => `<div><span>${r[0]}: ${r[1]} a ${r[2]}</span><div class="tr"><i style="width:${r[2] / 720 * 100}%;background:${r[3]};opacity:.35"></i><i style="width:${r[1] / 720 * 100}%;background:${r[3]}"></i><u style="left:${691 / 720 * 100}%"></u></div></div>`).join('')}<span class="m">meta 691 por semana</span></div>`],
    ];
    const p = tpl(page('resumen'), `<h1 class="rv">En una página</h1><div class="rs-g">${cards.map(([h, t, v]) => `<div class="rs rv"><b>${h}</b><p>${t}</p>${v}</div>`).join('')}</div>
      <p class="rv rs-f">El problema: entre semana Asadito no es la opción de todos los días, y quien viene una vez casi no vuelve.</p>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) { gsap.fromTo($$('.mn-c b', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: 1, delay: .6, stagger: .04, ease: 'expo.out' }); gsap.fromTo($$('.mn-p .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: .8, stagger: .1, ease: 'expo.out' }); } } };
  },
};

/* ============ 63: conversemos, con la langosta bailando ============ */
const s63 = {
  n: 63, ch: 'Conversemos', mode: '3d', zone: null, title: 'Conversemos',
  steps: [{ cam: [V3(0, 10, 34), V3(0, 5, 6), [[-10, 0, 2], [10, 14, 12]]], lob: [0, 7, -Math.PI / 2, 3.2],
    kicker: 'Discusión', txt: 'Conversemos.', sub: '¿Coincidimos con el problema? ¿Qué dato falta para decidir? ¿Quién es responsable de cada paso? ¿Cuándo revisamos los indicadores?',
    note: 'Espacio de discusión. Cuatro preguntas para salir de la junta con los siguientes pasos claros: si coincidimos con el problema, qué dato falta para decidir, quién es responsable de cada paso y cuándo revisamos los indicadores. Cada cifra está en el Excel con su fórmula.',
    enter(api) {
      const L = api.lobster().state; gsap.to(L, { dance: 1, duration: 1.2, delay: 1 });
      ['¿Coincidimos con el problema?', '¿Qué dato falta para decidir?', '¿Quién es responsable de cada paso?', '¿Cuándo revisamos los indicadores?'].forEach((q, i) => setTimeout(() => api.label(q, [(i % 2 ? 7 : -7), 13 - Math.floor(i / 2) * 2.6, 7], 'bubble'), 1800 + i * 700));
    },
    dance: true }],
};

export const PART4 = [s56, s57, s58, s59, s61, s62, s63];
