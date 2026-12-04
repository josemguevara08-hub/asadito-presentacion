/* Parte II: las seis piezas (diapositivas 16 a 40 del artefacto). */
import { D, SJ, SA, C, $, $$, h, svg, page, reveal, show, hide, count, countAll, drawPaths, rgb, vbars, growBars, fmt, isM, REDUCE } from './paper.js';
import * as W from './world.js';
import { partSlide, LEALTAD, PART1 } from './part1.js';
const V3 = W.V3;
const tpl = (p, html) => { p.innerHTML = html; return p; };
const pos = (i, rx, ry) => { const a = (i * 60 - 90) * Math.PI / 180; return `left:${50 + rx * Math.cos(a)}%;top:${50 + ry * Math.sin(a)}%`; };
const HABLA = who => `<p class="habla rv">Le habla a ${who.map(w => `<b class="${w === 'Miguel' ? 'mi' : 'en'}">${w}</b>`).join(' y ')}</p>`;

/* ============ 16 y 17 ============ */
const s16 = partSlide(16, 'II', 'Las seis piezas', 'Seis lecturas de los mismos datos. Ninguna pesa más que otra.', 'Las seis piezas', 'Segunda parte: las seis piezas. Son seis lecturas de los mismos datos; ninguna pesa más que otra.');
const PIEZAS = ['La meta y el flujo de la semana', 'La competencia', 'Buyer persona contra cliente real', 'El regreso', 'La voz del cliente', 'Alcance y ocasiones'];
const s17 = {
  n: 17, ch: 'Las seis piezas', mode: '2d', title: 'Seis piezas, el mismo peso', data: ['Las_Piezas'],
  steps: [{ note: 'Las seis piezas, con el mismo peso. Cada una contesta una parte de la pregunta: por qué no llegamos a 99 personas al día. Las vamos a recorrer una por una y al final las juntamos.' }],
  build() {
    const p = tpl(page('piezas'), `<h1 class="rv">Seis piezas, el mismo peso</h1><p class="rv lede">Ninguna explica sola lo que pasa. Cada una ilumina una parte de la misma pregunta.</p>
      <div class="pz-ring"><div class="pz-q rv">¿Por qué no llegamos a 99 al día?</div>${PIEZAS.map((t, i) => `<div class="pz" style="${pos(i, 36, 40)}"><span>${i + 1}</span><b>${t}</b></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.pz', p), { opacity: 0 }, { opacity: 1, duration: 1, delay: .5, stagger: .12 }); } };
  },
};

/* ============ 18 a 21: de lejos a de cerca ============ */
const ZOOM = ['Año', 'Mes', 'Semana', 'Día'];
const PZ1 = [
  { ref: 18, title: 'De lejos: el año 2026', meta: 30000, v: [18680, 19315], what: 'Comensales de enero a octubre contra la meta de 30,000', foot: 'A diez meses del año, cada sucursal lleva cerca de dos terceras partes de la meta.', src: 'Fuente: 8_Historia, filas 12-30 (comensales, documento interno y punto de venta).', data: ['Resumen_Mensual'], note: 'Empezamos de lejos. De enero a octubre, San Jerónimo lleva 18,680 comensales y Satélite 19,315, contra 30,000 de meta en diez meses: 62% y 64%.' },
  { ref: 19, title: 'Más cerca: el mes', meta: 3000, v: [1887, 2013], what: 'Comensales en un mes promedio (abril a octubre) contra la meta de 3,000', foot: 'Mes a mes la distancia es parecida: faltan unos 1,100 comensales en San Jerónimo y 990 en Satélite.', src: 'Fuente: 8_Historia, filas 12-30 (comensales, documento interno y punto de venta).', data: ['Resumen_Mensual'], note: 'Un mes promedio, de abril a octubre: 1,887 en San Jerónimo y 2,013 en Satélite, contra 3,000. Faltan unos 1,100 y 990 comensales al mes.' },
  { ref: 20, title: 'Más cerca: la semana', meta: 691, v: [457, 471], what: 'Personas en una semana promedio (abril a octubre) contra la meta de 691', foot: 'A la semana faltan 234 personas en San Jerónimo y 220 en Satélite. Ahora, ¿qué días?', src: 'Fuente: 8_Historia, filas 53-63 (personas del punto de venta; octubre de SJ en Simphony).', data: ['Ventas_Diario'], note: 'Una semana promedio: 457 y 471 personas contra 691. Cambia la medida: personas del punto de venta, que se parecen a los comensales pero no son idénticas.' },
  { ref: 21, title: 'De cerca: el día', meta: 99, what: 'Personas por día, promedio abril a octubre, contra la meta de 99', foot: 'Sábado y domingo ya pasan de 99. De lunes a jueves no llegan ni a la mitad: ahí está el hueco, y es la ocasión de Miguel.', src: 'Fuente: 8_Historia, filas 53-63 (personas del punto de venta; octubre de SJ en Simphony).', data: ['Ventas_Diario'], note: 'Y de cerca, el día. El fin de semana pasa la meta en las dos sucursales. De lunes a jueves no llegan ni a la mitad: ahí está el hueco, y es la ocasión de Miguel.' },
];
const s18 = {
  n: 18, ch: 'Pieza 1. La meta y el flujo de la semana', mode: '2d', title: 'De lejos a de cerca',
  steps: PZ1.map(z => ({ ref: z.ref, title: z.title, note: z.note, src: z.src, data: z.data })),
  build() {
    const p = tpl(page('zoom'), `<div class="zm-nav rv">${ZOOM.map((z, i) => `<span data-i="${i}">${z}</span>`).join('')}</div>
      <div class="zm-h"><h1></h1><p class="lede"></p></div><div class="zm-b"></div><p class="pnote zm-f"></p>`);
    let cur = -1;
    const meters = z => `<div class="mtr">${[SJ, SA].map((s, j) => { const v = z.v[j], pc = Math.round(v / z.meta * 100); return `<div class="mt ${j ? 'sa' : 'sj'}"><p class="tag">${s}</p><div class="bar"><i style="--w:${v / z.meta * 100}%"></i><span class="goal">${fmt(z.meta)}</span></div><div class="row"><span class="mid" data-count="${v}">${fmt(v)}</span><span class="pc">${pc}% de la meta</span></div></div>`; }).join('')}</div>`;
    const days = () => `<div class="dias">${[SJ, SA].map((s, j) => `<div><p class="tag ${j ? 'sa' : 'sj'}">${s}</p><div class="chhost" data-s="${s}"></div></div>`).join('')}</div>`;
    const set = (k, dir) => {
      if (k === cur) return; cur = k; const z = PZ1[k];
      $$('.zm-nav span', p).forEach((s, i) => s.classList.toggle('on', i === k));
      const hd = $('.zm-h', p), bd = $('.zm-b', p), ft = $('.zm-f', p);
      gsap.to([hd, bd, ft], { opacity: 0, y: dir > 0 ? -14 : 14, duration: .3, onComplete: () => {
        $('h1', hd).textContent = z.title; $('.lede', hd).textContent = z.what; ft.textContent = z.foot;
        bd.innerHTML = z.v ? meters(z) : days();
        gsap.fromTo([hd, bd, ft], { opacity: 0, y: dir > 0 ? 18 : -18 }, { opacity: 1, y: 0, duration: .8, stagger: .08, ease: 'expo.out' });
        if (z.v) { countAll(bd, .2); if (!REDUCE) gsap.fromTo($$('.bar i', bd), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .2, stagger: .15, ease: 'expo.out' }); }
        else $$('.chhost', bd).forEach((hst, j) => { const v = D.personas_dia[hst.dataset.s]; const s = vbars(hst, D.dias.map((d, i) => ({ cat: d, v: [v[i]], c: [v[i] >= 99 ? (j ? C.cb : C.az) : (j ? C.cb2 : C.az2)], labels: [String(v[i])] })), { line: 99, lineLabel: 'meta 99', max: 140, barW: 44, top: 20 }); growBars(s, .2 + j * .2); });
      } });
    };
    return { el: p, enter(k) { reveal(p); set(k, 1); }, step(k, dir) { set(k, dir); } };
  },
};

/* ============ 21 en la maqueta: la misma gráfica contra el mercado ============ */
const dayShare = s => { const r = D.heat[s].map(row => row.reduce((a, b) => a + b, 0)), t = r.reduce((a, b) => a + b, 0); return r.map(v => v / t * 100); };
const MKT = [11.5, 11.5, 11.5, 11.5, 18.9, 19.9, 15.2];
const SZ = V3(128, 0, -48), SDX = 5.2, SH = .42;   // zona, separación entre días, altura por punto porcentual
W.zone('semana', () => {
  const { mesh, rbox, M } = W.api;
  mesh(rbox(44, .25, 16, .4), M.clay2, SZ.x, .12, SZ.z);
  const sj = dayShare(SJ), sa = dayShare(SA), bars = [];
  D.dias.forEach((d, i) => [[sj[i], M.azul], [sa[i], M.cobre], [MKT[i], M.gris]].forEach(([v, m], j) => {
    const b = mesh(rbox(1.25, 1, 1.25, .22), m, SZ.x - 3 * SDX + i * SDX + (j - 1) * 1.4, .25, SZ.z); b.scale.y = .001; b.userData = { h: v * SH }; b.visible = false; bars.push(b);
  }));
  W.OBST.push(() => bars[0].visible ? new W.T.Box3(V3(SZ.x - 3.6 * SDX, 0, SZ.z - 1), V3(SZ.x + 3.6 * SDX, 28 * SH, SZ.z + 1)) : null);
  SEM.bars = bars; SEM.sj = sj; SEM.sa = sa;
});
const SEM = {};
W.HOOKS.semana = { show(api, hl) {
      const { bars, sj, sa } = SEM; if (!bars) return;
      bars.forEach((b, n) => { const h = b.userData.h, i = Math.floor(n / 3); gsap.killTweensOf([b.scale, b.position]); b.visible = true; b.scale.y = .001; b.position.y = .25;
        gsap.to(b.scale, { y: h, duration: 1.3, delay: .2 + i * .1 + (n % 3) * .05, ease: 'expo.out' }); gsap.to(b.position, { y: .25 + h / 2, duration: 1.3, delay: .2 + i * .1 + (n % 3) * .05, ease: 'expo.out' }); });
      D.dias.forEach((d, i) => api.label(d, [SZ.x - 3 * SDX + i * SDX, .3, SZ.z + 3.2], 'ground axis'));
      const top = (i, j) => V3(SZ.x - 3 * SDX + i * SDX + j * 1.4, .25 + bars[i * 3 + j + 1].userData.h + .1, SZ.z);
      if (hl === 'q4') {
        // cada cifra con su flecha y lo que significa
        api.setCalloutCenter(V3(SZ.x, 3, SZ.z));
        [[0, -1, 'sj', `<b>${sj[0].toFixed(0)}%</b><span>San Jerónimo, lunes: su día más vacío</span>`, -1], [1, 0, 'sa', `<b>${sa[1].toFixed(0)}%</b><span>Satélite, martes: su día más vacío</span>`, -1], [0, 1, 'mk', `<b>11.5%</b><span>Mercado: cada día de lunes a jueves</span>`, -1],
          [6, -1, 'sj', `<b>${sj[6].toFixed(0)}%</b><span>de la venta semanal de San Jerónimo entra en domingo</span>`, 1], [5, 0, 'sa', `<b>${sa[5].toFixed(0)}%</b><span>de la venta semanal de Satélite entra en sábado</span>`, 1], [5, 1, 'mk', `<b>${MKT[5].toFixed(0)}%</b><span>Mercado: el sábado</span>`, 1]]
          .forEach(([i, j, cls, h, side], k) => { const co = api.callout(h, top(i, j), side, 'cw keep ' + cls); api.later(() => api.showCallout(co, true), REDUCE ? 0 : 1300 + k * 180); });
      } else [[5, sj[5], 'sj', -1], [5, sa[5], 'sa', 0], [5, MKT[5], '', 1], [0, sj[0], 'sj', -1], [0, MKT[0], '', 1]].forEach(([i, v, cls, j]) => api.label(`<b>${v.toFixed(0)}%</b>`, [SZ.x - 3 * SDX + i * SDX + j * 1.4, .25 + v * SH + 1.2, SZ.z], cls + ' small'));
} };
const s21b = {
  n: 21, ch: 'Pieza 1. La meta y el flujo de la semana', mode: '3d', zone: 'semana', title: 'La misma semana, contra el mercado', data: ['Hora_x_Dia'],
  src: 'Asadito: venta por día, ElCheff por hora (apertura a octubre). Mercado: Womply vía FSR Magazine y Bloomberg (restaurantes locales, EE. UU., 2019).',
  steps: [{
    cam: [V3(SZ.x - 10, 14, SZ.z + 34), V3(SZ.x, 4, SZ.z), [[SZ.x - 3.4 * SDX, 0, SZ.z - 1.5], [SZ.x + 3.4 * SDX, 12, SZ.z + 3]]], mcam: V3(SZ.x + 20, 12, SZ.z + 30),
    lob: [SZ.x + 21, SZ.z + 6, -Math.PI * .7, 1.4],
    kicker: 'Qué parte de la venta de la semana cae en cada día', txt: 'El sábado y el domingo pesan más en Asadito que en el mercado; de lunes a jueves, menos.', sub: 'Azul San Jerónimo, cobre Satélite, gris el mercado. El estudio del mercado no trae cada día de lunes a jueves: su 46% está repartido parejo, 11.5% por día.',
    note: 'La misma gráfica de días, ahora en porcentaje de la venta de la semana y contra el mercado. En Asadito el sábado y el domingo pesan alrededor de 23 a 28 de cada 100 pesos; en el mercado, 20 y 15. De lunes a jueves Asadito queda abajo del mercado. Ojo: el estudio de Womply solo da viernes, sábado y domingo por separado; el 46% de lunes a jueves lo repartimos parejo, 11.5% por día. Asadito sale de ElCheff por hora, de la apertura a octubre.',
    enter(api) { W.HOOKS.semana.show(api, false); },
  }],
};


/* ============ 19: la misma semana, en porcentaje y contra el mercado (2D) ============ */
const s19 = {
  n: 21, ch: 'Pieza 1. La meta y el flujo de la semana', mode: '2d', title: 'La misma semana, contra el mercado', data: ['Hora_x_Dia'],
  src: 'Asadito: venta por día, ElCheff por hora (apertura a octubre). Mercado: Womply vía FSR Magazine y Bloomberg (restaurantes locales, EE. UU., 2019); el 46% de lunes a jueves va repartido parejo, 11.5% por día.',
  steps: [
    { title: 'Qué parte de la venta de la semana cae en cada día', note: 'La misma semana, ahora en porcentaje de la venta. En San Jerónimo el sábado y el domingo se llevan 23 y 24 de cada 100 pesos de la semana; en Satélite, 28 y 25. El lunes, apenas 6 y 7.' },
    { title: 'La misma semana, contra el mercado', note: 'Y contra el mercado. En los restaurantes del estudio de Womply el sábado pesa 20 y el domingo 15. De lunes a jueves el mercado reparte 46 pesos de cada 100, que repartimos parejo, 11.5 por día porque el estudio no trae cada día. Asadito queda abajo del mercado de lunes a jueves y arriba el fin de semana.' },
  ],
  build() {
    const sj = dayShare(SJ), sa = dayShare(SA);
    const p = tpl(page('sem'), `<h1 class="rv">De cada $100 de la semana, cuántos entran cada día</h1>
      <div class="sm-leg rv"><span><i style="background:${C.az}"></i>${SJ}</span><span><i style="background:${C.cb}"></i>${SA}</span><span class="mk"><i style="background:${C.gr}"></i>Mercado (Womply)</span></div>
      <div class="sm-ch rv"></div>
      <p class="pnote rv sm-f">El fin de semana pesa más en Asadito que en el mercado; de lunes a jueves, menos.</p>`);
    let s = null, cur = -1;
    const draw = () => {
      const host = $('.sm-ch', p); host.innerHTML = '';
      const Wd = Math.max(300, host.clientWidth), H = Math.max(220, host.clientHeight), L = 8, B = 28, T0 = 24, max = 30;
      s = svg('svg', { class: 'ch', viewBox: `0 0 ${Wd} ${H}` }, host);
      const gw = (Wd - 2 * L) / 7, bw = Math.min(40, gw / 4), Y = v => T0 + (H - T0 - B) * (1 - v / max);
      s._b = [[], [], []];
      D.dias.forEach((d, i) => { const cx = L + gw * (i + .5);
        [[sj[i], C.az], [sa[i], C.cb], [MKT[i], C.gr]].forEach(([v, c], j) => { const x = cx + (j - 1) * (bw + 4) - bw / 2;
          const nar = bw < 20, r = svg('rect', { x, y: Y(v), width: bw, height: Y(0) - Y(v), rx: Math.min(4, bw / 3), fill: c, opacity: 0 }, s), t = svg('text', nar ? { x: x + bw / 2 + 3, y: Y(v) - 4, 'text-anchor': 'start', fill: C.ti, opacity: 0, transform: `rotate(-90 ${x + bw / 2 + 3} ${Y(v) - 4})`, 'font-size': 10 } : { x: x + bw / 2, y: Y(v) - 6, 'text-anchor': 'middle', fill: C.ti, opacity: 0 }, s);
          t.textContent = v.toFixed(j === 2 && i < 4 ? 1 : 0) + '%'; r.dataset.base = Y(0); r.dataset.y = Y(v); r._t = t; s._b[j].push(r); });
        svg('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, s).textContent = d; });
    };
    const grow = (rs, delay) => rs.forEach((r, i) => { const y = +r.dataset.y, b = +r.dataset.base, o = { k: 0 }; r.setAttribute('opacity', 1);
      if (REDUCE) { r._t.setAttribute('opacity', 1); return; }
      gsap.to(o, { k: 1, duration: 1.1, delay: delay + i * .07, ease: 'expo.out', onUpdate: () => { r.setAttribute('y', b - (b - y) * o.k); r.setAttribute('height', (b - y) * o.k); } }); gsap.to(r._t, { attr: { opacity: 1 }, duration: .5, delay: delay + .5 + i * .07 }); });
    const set = k => {
      if (k === cur) return; const prev = cur; cur = k;
      if (prev < 0) { draw(); grow(s._b[0], .4); grow(s._b[1], .55); }
      gsap.to($('.sm-leg .mk', p), { opacity: k ? 1 : .25, duration: .5 });
      gsap.to($('.sm-f', p), { opacity: k ? 1 : 0, duration: .5 });
      if (k === 1) grow(s._b[2], prev < 0 ? 1.2 : .1);
      else if (prev === 1) s._b[2].forEach(r => { gsap.to(r, { attr: { opacity: 0 }, duration: .3 }); gsap.to(r._t, { attr: { opacity: 0 }, duration: .3 }); });
    };
    return { el: p, enter(k) { reveal(p); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 22 y 23 ============ */
const s22 = {
  n: 22, ch: 'Pieza 1. La meta y el flujo de la semana', mode: '2d', title: 'Asadito depende del fin de semana más que el mercado', data: ['Ventas_Diario'],
  src: 'Fuentes: Womply vía FSR Magazine (restaurantes locales, EE. UU., 2019); Asadito: 8_Historia, filas 123-126 (venta de viernes a domingo).',
  steps: [{ note: 'Comparamos la semana de Asadito con el mercado. En el estudio de Womply, los restaurantes locales hacen 54 de cada 100 pesos de viernes a domingo. Asadito hace 64 en San Jerónimo y 69 en Satélite. Como Casual Dining de mariscos dependemos más del fin de semana que el promedio. Lo que vimos por día se confirma: el hueco está de lunes a jueves.' }],
  build() {
    const row = (n, a, b, cls) => `<div class="sp rv ${cls}"><span class="sp-n">${n}</span><div class="sp-b"><i class="lj" style="flex:${a}"><b>$${a}</b></i><i class="fs" style="flex:${b}"><b>$${b}</b></i></div></div>`;
    const p = tpl(page('split'), `${HABLA(['Miguel', 'Enrique'])}<h1 class="rv">Asadito depende del fin de semana más que el mercado</h1>
      <p class="rv lede">De cada $100 que se venden en la semana, cuántos entran de lunes a jueves y cuántos de viernes a domingo.</p>
      <div class="sp-g"><div class="sp-leg rv"><span><i class="lj"></i>Lunes a jueves</span><span><i class="fs"></i>Viernes a domingo</span></div>
      ${row('Restaurantes locales (mercado)', 46, 54, '')}${row(SJ, 36, 64, 'sj')}${row(SA, 31, 69, 'sa')}</div>
      <p class="pnote rv">Asadito, como Casual Dining de mariscos, concentra 10 a 15 pesos más del fin de semana que el promedio. Lo que vimos por día se confirma contra el mercado: el hueco está de lunes a jueves.</p>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.sp-b i', p), { scaleX: 0 }, { scaleX: 1, duration: 1.1, delay: i => .5 + i * .1, ease: 'expo.out' }); } };
  },
};

/* ============ 24: la competencia, en un mapa en relieve ============ */
// distancias reales; la dirección es real donde hay coordenadas, y aproximada en el resto
const BEAR = { [SJ]: { 'Chazz': -113, 'Tizataco (comida corrida)': -83, 'Asaderos Grill': 56, 'Sanborns Pedregal': -113, 'Toks Plaza SJ': -118, 'Vips San Jerónimo': -113, 'Los Arcos': 160, "Fisher's House": 20, "Chili's": -150, 'Fonda Argentina': 100, 'Hooters San Ángel': -20, "Italianni's": 135 },
  [SA]: { 'Vips Plaza Satélite': -16, 'Sanborns': 11, 'Toks Satélite': -102, 'Caserísimo (comida para llevar)': 118, 'Cocina Juanita (comida corrida)': -97, 'Texas Ribs': 70, 'Los Arcos': 160, "Fisher's": -60, "Italianni's": 40, 'Hooters': -140, "Chili's": 85, "Gino's": -175 } };
const KM = 5.2;  // unidades de la maqueta por kilómetro
const MAPC = { [SJ]: V3(-58, 0, -78), [SA]: V3(-4, 0, -78) };
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function cityMap(name, accent) {
  const { mesh, rbox, M, T } = W.api, c = MAPC[name], R = 3.2 * KM, rnd = seeded(name === SJ ? 7 : 11);
  mesh(new T.CylinderGeometry(R + 1.2, R + 1.6, 1.2, 128), M.clay2, c.x, .2, c.z);
  // manzanas con edificios bajos: un relieve de ciudad, no un plano exacto
  const geo = rbox(1, 1, 1, .08, 2), blocks = [];
  for (let x = -R; x <= R; x += 2.1) for (let z = -R; z <= R; z += 2.1) {
    const d = Math.hypot(x, z); if (d > R - .6 || d < 1.6) continue;
    if (Math.abs(x % 8.4) < 1 || Math.abs(z % 10.5) < 1) continue;     // avenidas
    const hgt = .35 + Math.pow(rnd(), 2.6) * (name === SJ ? 3.2 : 2.4) + (d < 4 ? .6 : 0);
    blocks.push([c.x + x + (rnd() - .5) * .4, c.z + z + (rnd() - .5) * .4, .8 + rnd() * .9, hgt, .8 + rnd() * .9]);
  }
  const inst = new T.InstancedMesh(geo, M.clay, blocks.length), o = new T.Object3D();
  blocks.forEach(([x, z, w, hh, d], i) => { o.position.set(x, .8 + hh / 2, z); o.scale.set(w, hh, d); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
  inst.castShadow = inst.receiveShadow = true; W.api.scene().add(inst);
  // anillos de 500 m, 1.5 km y 3 km
  [.5, 1.5, 3].forEach(k => { const r = new T.Mesh(new T.TorusGeometry(k * KM, .05, 8, 200), new T.MeshBasicMaterial({ color: 0x1D2340, transparent: true, opacity: .35 })); r.rotation.x = Math.PI / 2; r.position.set(c.x, .86, c.z); W.api.scene().add(r); });
  // Asadito al centro
  const pin = mesh(new T.CylinderGeometry(.55, .55, 3.2, 32), accent, c.x, 2.4, c.z); mesh(new T.SphereGeometry(.95, 32, 16), accent, c.x, 4.2, c.z);
  // cada lugar va sobre el anillo de su distancia (500 m, 1.5 km o 3 km), repartidos alrededor
  const band = d => d <= 500 ? .5 : d <= 1500 ? 1.5 : 3, groups = {};
  D.comp[name].forEach(q => (groups[band(q.d)] = groups[band(q.d)] || []).push(q));
  const ang = q => { const g = groups[band(q.d)], i = g.indexOf(q); return (i / g.length) * Math.PI * 2 + band(q.d) * .9 + (name === SJ ? 0 : .4); };
  const comps = D.comp[name].map(q => { const a = ang(q), r = band(q.d) * KM;
    const p = V3(c.x + Math.sin(a) * r, .8, c.z - Math.cos(a) * r), hh = q.t === 'p' ? 3.2 : 1.9;
    const m = mesh(new T.CylinderGeometry(.22, .22, hh, 16), q.t === 'p' ? M.tinta : M.gris, p.x, .8 + hh / 2, p.z); const b = mesh(new T.SphereGeometry(q.t === 'p' ? .5 : .38, 24, 12), q.t === 'p' ? M.tinta : M.gris, p.x, .8 + hh + .2, p.z);
    m.scale.y = b.scale.y = .001; m.visible = b.visible = false; return { q, p, m, b, hh }; });
  return { c, comps, R };
}
const MAPS = {};
W.zone('mapas', () => { MAPS[SJ] = cityMap(SJ, W.M.azul); MAPS[SA] = cityMap(SA, W.M.cobre); });
function popComps(api, name) {
  const { comps, c } = MAPS[name];
  api.setCalloutCenter(c.clone().setY(1));
  [...comps].sort((a, b) => a.q.d - b.q.d).forEach(({ q, p, m, b, hh }, i) => {
    [m, b].forEach(o => { gsap.killTweensOf(o.scale); o.visible = true; o.scale.y = .001; gsap.to(o.scale, { y: 1, duration: .8, delay: .4 + i * .22, ease: 'back.out(2)' }); });
    const co = api.callout(`<b>${q.n}</b><span>${q.d >= 1000 ? (q.d / 1000).toFixed(1) + ' km' : q.d + ' m'}, ${q.t === 'p' ? 'por propuesta' : 'por conveniencia'}</span>`, V3(p.x, .8 + hh + .3, p.z), name === SJ ? -1 : 1, q.t === 'p' ? 'cpr' : 'ccv');
    setTimeout(() => api.showCallout(co, true), REDUCE ? 0 : 900 + i * 260);
  });
}
const mapFrames = name => { const c = MAPC[name];
  return { near: { cam: [V3(c.x + (name === SJ ? -3 : 3), 7, c.z + 9), c.clone().setY(1.5), [[c.x - 2.5, 0, c.z - 2.5], [c.x + 2.5, 4.5, c.z + 2.5]]], sideRoom: 300, roomSide: name === SJ ? -1 : 1 },
    far: { cam: [V3(c.x + (name === SJ ? -6 : 6), 30, c.z + 30), c.clone().setY(1), [[c.x - 17, 0, c.z - 17], [c.x + 17, 4, c.z + 17]]], sideRoom: 300, roomSide: name === SJ ? -1 : 1, mcam: V3(c.x, 36, c.z + 24) } }; };
const ringLabels = (api, name) => { const c = MAPS[name].c; [[.5, '500 m'], [1.5, '1.5 km'], [3, '3 km']].forEach(([k, t]) => api.label(t, [c.x + k * KM * .71, .9, c.z + k * KM * .71], 'ground')); };
const s24 = {
  n: 24, ch: 'Pieza 2. La competencia', mode: '3d', zone: 'mapas', title: 'La competencia está a una calle', data: null,
  src: 'Fuente: benchmarking de competencia (13-nov) y Google Maps (30-nov-2026). Cada lugar va en el anillo de su distancia en línea recta; la posición alrededor es ilustrativa.',
  steps: [SJ, SA].map(name => { const F = mapFrames(name), c = MAPC[name], sj = name === SJ;
    return { ...F.near, lob: [c.x + (sj ? 19 : -19), c.z + 12, sj ? -Math.PI * .75 : -Math.PI * .25, 1.6],
      kicker: `Restaurantes a menos de 3 km de ${name}`, txt: sj ? 'La competencia está a una calle.' : 'En Satélite, casi todo está a menos de 600 m.',
      sub: 'Columnas altas: marisquerías que compiten por propuesta. Bajas: competencia por conveniencia, incluso comida corrida y cadenas de cafetería. Anillos a 500 m, 1.5 km y 3 km.',
      note: sj ? 'Empezamos en la sucursal de San Jerónimo y nos alejamos hasta los 3 km. Las columnas altas son marisquerías que compiten por propuesta: Los Arcos a 236 metros y Fisher\'s House a 1.5 km. Las bajas compiten por conveniencia: Tizataco con comida corrida a 320 metros, Chazz, Sanborns, Toks, Vips, Chili\'s. Cada restaurante va en el anillo de su distancia en línea recta; la posición alrededor del anillo es ilustrativa.'
        : 'Ahora Satélite, igual: de la sucursal hacia afuera. Aquí casi todo está a menos de 600 metros: Texas Ribs a 11, Los Arcos a 210, Vips a 270, Fisher\'s a 287, Italianni\'s y Hooters a 455, Chili\'s a 492. Por propuesta compiten Los Arcos y Fisher\'s; por conveniencia, todo lo demás.',
      enter(api) { ringLabels(api, name); popComps(api, name); api.later(() => api.reframe(F.far, 3.2), REDUCE ? 0 : 1100); } }; }),
};

/* ============ 25: otras marisquerías ============ */
const s25 = {
  n: 25, ch: 'Pieza 2. La competencia', mode: '2d', title: 'Por propuesta: otras marisquerías Casual Dining',
  src: 'Fuente: benchmarking de competencia (13-nov-2026): Google Maps, OpenTable, El Universal, Time Out, Restaurant Guru. Campomar: OpenTable (dic-2026).',
  steps: [{ note: 'La competencia por propuesta gastronómica: otras marisquerías Casual Dining. Los Arcos es la más fuerte, en la misma avenida de las dos sucursales; Fisher\'s abre desde el desayuno y cierra tarde; Mi Gusto Es es cadena sinaloense; El Camarón Guasaveño tiene área de juegos. Y los casos de éxito en la ciudad: Mariscocho, Mi Compa Chava, La Docena y Campomar, cocina nayarita de cuatro generaciones con su botana de mariscos y su aguachile como sello. Lo que tienen en común los que ganan: un platillo o ritual que la gente reconoce y comparte. Ninguno compite por precio bajo.' }],
  build() {
    const dir = [['Los Arcos', 'A 236 m de SJ y 210 m de Satélite', 'Cocina del Pacífico, comidas de negocio y familias. No publica menú ejecutivo.', '4.6 en Google, 4,582 y 1,795 opiniones'], ["Fisher's", 'A 1.5 km de SJ y 287 m de Satélite', 'Marisquería casual; abre desde el desayuno y cierra tarde, con ambiente nocturno.', '4.5 y 4.4, 1,839 y 1,266 opiniones'], ['Mi Gusto Es', 'A 3.7 km de SJ y 5.2 km de Satélite', 'Marisquería sinaloense de cadena, horario de 12 a 7:30 pm.', '4.4, 2,466 y 1,078 opiniones'], ['El Camarón Guasaveño', 'En San Jerónimo', 'Marisquería familiar con área de juegos y horario corrido de 11 a 8 pm.', '4.7 con 4,102 opiniones']];
    const win = [['Mariscocho', 'Polanco', 'Sinaloa, música y ambiente de fiesta a la comida; el concepto más parecido a Asadito. Hasta $300. También le reclaman precio contra porción.'], ['Mi Compa Chava', 'Roma y Coyoacán', 'Un platillo icónico (la torre «Señora Torres») y meseros que ofrecen como carreta sinaloense.'], ['La Docena', 'Roma y Polanco', 'Especialidad clara: barra de ostiones y cerveza propia. Unos $500.'], ['Campomar', 'Polanco, Insurgentes y Mitikah', 'Cocina nayarita con el sazón de cuatro generaciones; su botana de mariscos y el aguachile son su sello. De $310 a $500 por persona.']];
    const p = tpl(page('mar scroll'), `${HABLA(['Enrique'])}<h1 class="rv">Por propuesta: otras marisquerías Casual Dining</h1>
      <div class="mr-g"><div><p class="tag rv">Compiten directo</p>${dir.map(([n, d, t, r]) => `<div class="mr rv"><b>${n}</b><span class="d">${d}</span><p>${t}</p><span class="r">${r}</span></div>`).join('')}</div>
      <div><p class="tag rv">Casos de éxito en la ciudad</p>${win.map(([n, d, t]) => `<div class="mr w rv"><b>${n}</b><span class="d">${d}</span><p>${t}</p></div>`).join('')}</div></div>
      <p class="pnote rv">Lo que tienen en común los que ganan: un platillo o ritual que la gente reconoce y comparte. Ninguno compite por precio bajo.</p>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 26 y 27 ============ */
const s26 = {
  n: 26, ch: 'Pieza 2. La competencia', mode: '2d', title: 'Entre semana, Miguel también elige por precio y tiempo', data: ['Carta_Precios'],
  src: 'Fuentes: ANPEC vía Publimetro (ene-2026), Promodescuentos (Chili\'s, Italianni\'s), carta de Asadito.',
  steps: [{ note: 'Antes de ver precios, una aclaración: no comparamos a Asadito con una fonda. Pero entre semana, en su hora de comida, Miguel busca dónde comer bien, rápido y a buen precio, y a veces eso es una cadena o una comida corrida. Ahí el Menú Ejecutivo de 290 compite con comidas completas de 199 a menos de 500 metros. Lo que hacemos mejor: la calificación y ser la única marisquería de la lista con menú ejecutivo publicado.' }],
  build() {
    const rows = [['Comida corrida en CDMX (promedio)', 100, ''], ["Chili's «3 para mí»", 199, ''], ["Italianni's «Paradiso» (por confirmar)", 199, ''], ['Asadito Satélite: comida completa', 245, 'sa'], ['Asadito: Menú Ejecutivo', 290, 'sj']];
    const p = tpl(page('precio'), `${HABLA(['Miguel'])}<h1 class="rv">Entre semana, Miguel también elige por precio y tiempo</h1>
      <p class="rv lede">No comparamos a Asadito con una fonda. Pero de lunes a jueves, en su hora de comida, Miguel no siempre busca una marisquería: busca dónde comer bien, rápido y a buen precio. A veces eso es una cadena o una comida corrida.</p>
      <div class="pr-g"><p class="tag rv">Comida completa por persona, lunes a jueves</p>${rows.map(([n, v, c]) => `<div class="pr rv ${c}"><span>${n}</span><i style="--w:${v / 300 * 100}%"></i><b data-count="${v}" data-pre="$">$${v}</b></div>`).join('')}</div>
      <p class="pnote rv">Lo que Asadito hace mejor: 4.8 y 4.7 en Google, y es la única marisquería de la lista con menú ejecutivo publicado.</p>`);
    return { el: p, enter() { reveal(p); countAll(p, .6); if (!REDUCE) gsap.fromTo($$('.pr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.1, delay: i => .6 + i * .1, ease: 'expo.out' }); } };
  },
};
const s27 = {
  n: 27, ch: 'Pieza 2. La competencia', mode: '2d', title: 'La comida no cabe en una hora; la noche sí tiene venta', data: ['SevenRooms_Registros'],
  src: 'Fuentes: SevenRooms, tiempo de mesa lunes a jueves (24-nov); ElCheff por hora (Hora_x_Dia, apertura a octubre).',
  steps: [{ note: 'Dos datos de tiempo. La mesa entre semana se queda más de una hora: 76 minutos una mesa de 1 en San Jerónimo y 71 en Satélite; una de 2, 107 y 85. Para quien tiene una hora de comida, no cabe. Y cuando el restaurante abre de noche, hay venta después de las 6: el jueves en Satélite, 28 de cada 100 pesos del día, contando pedidos hechos después de las 6, con la sobremesa de mesas que llegaron antes; de las mesas sentadas desde las 5:30 son 16. Es un indicio, no una conclusión.' }],
  build() {
    const p = tpl(page('tiempo'), `${HABLA(['Miguel'])}<h1 class="rv">La comida no cabe en una hora; la noche sí tiene venta</h1>
      <div class="ti-g"><div class="rv"><p class="tag">Minutos en la mesa, lunes a jueves</p><div class="clk"></div></div>
      <div class="rv"><p class="tag">Venta del día que entra después de las 6 pm</p><div class="chhost"></div><p class="note">Son pedidos hechos después de las 6, con la sobremesa de mesas que llegaron antes. Lunes a miércoles cierra a las 7; jueves a sábado, a las 9.</p></div></div>
      <p class="pnote rv">La mesa entre semana se queda más de una hora. Y cuando hay noche, hay venta: el jueves en Satélite, 28 de cada 100 pesos del día entran en pedidos después de las 6. De las mesas que se sentaron desde las 5:30, son 16.</p>`);
    const clocks = () => { const hst = $('.clk', p);
      hst.innerHTML = [['Mesa de 1', 76, 71], ['Mesa de 2', 107, 85]].map(([n, a, b]) => `<div class="mn"><b>${n}</b>${[[a, 'sj'], [b, 'sa']].map(([m, c]) => `<div class="mn-r ${c}"><i style="--w:${m / 120 * 100}%"></i><span>${m} min</span></div>`).join('')}</div>`).join('') + `<div class="hr1"><span>una hora de comida</span></div>`;
      if (!REDUCE) gsap.fromTo($$('.mn-r i', hst), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .5, stagger: .12, ease: 'expo.out' }); };
    return { el: p, enter() { reveal(p); clocks();
      const v = D.despues6; setTimeout(() => { const s = vbars($('.chhost', p), ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d, i) => ({ cat: d, v: [v[SJ][i], v[SA][i]], labels: [v[SJ][i] + '%', v[SA][i] + '%'] })), { colors: [C.az, C.cb], barW: 26, max: 32, top: 18 }); growBars(s, .3); }, 300); } };
  },
};

/* ============ 28 a 31: buyer persona contra cliente real ============ */
const s28 = {
  n: 28, ch: 'Pieza 3. Buyer persona contra cliente real', mode: '2d', title: 'Miguel y Enrique sí existen', data: ['SevenRooms_Registros'],
  src: 'Fuente: Excel v14, pestaña 8_Historia, filas 112-117 (SevenRooms 28-ago a 31-oct; Menú Ejecutivo abr-oct); INEGI DENUE (19-nov); 2_Dias_de_la_Semana.',
  steps: [{ note: 'Correspondencia entre buyer persona y cliente real. Miguel existe: mesas de 1 o 2, sin reserva, 3 de cada 10 piden Menú Ejecutivo y hay empresas grandes cerca. Pero viene poco: le pedimos más de una hora y $290 cuando al lado hay comida completa a $199. Enrique sí se parece y sí llega: mesas de 3 o más, 103 y 127 personas por día en fin de semana. En San Jerónimo dejó de llegar igual desde septiembre. Lo que no sabemos: edad, oficio y domicilio de quien come; los datos describen mesas y días, no personas.' }],
  build() {
    const it = (a, b, t) => `<div class="ex rv"><span class="mid"><span class="sj">${a}</span>${b ? ` <small>y</small> <span class="sa">${b}</span>` : ''}</span><p>${t}</p></div>`;
    const p = tpl(page('existen scroll'), `<h1 class="rv">Miguel y Enrique sí existen</h1>
      <div class="ex-g"><div class="exc"><div class="exh rv"><img src="../img/miguel3d.webp" alt=""><div><b class="mi">Miguel</b><p>Se pensó: comida de oficina de lunes a jueves, cerca de su trabajo.</p></div></div>
        ${it('69%', '67%', 'de las mesas de lunes a jueves son de 1 o 2 personas')}${it('96%', '98%', 'llegan sin reservar')}${it('30%', '34%', 'de las personas pide el Menú Ejecutivo')}${it('7', null, 'empleadores de más de 250 personas a menos de 600 m de San Jerónimo')}
        <p class="vd rv">Sí se parece. Pero viene poco: le pedimos más de una hora y $290 cuando al lado hay comida completa a $199.</p></div>
      <div class="exc"><div class="exh rv"><img src="../img/enrique3d.webp" alt=""><div><b class="en">Enrique</b><p>Se pensó: comida en familia el fin de semana.</p></div></div>
        ${it('55%', '51%', 'de las mesas de sábado y domingo son de 3 o más')}${it('18%', '16%', 'son de 5 o más')}${it('103', '127', 'personas por día de sábado y domingo (meta: 99)')}${it('114 a 73', null, 'personas por día de fin de semana en SJ, de abril-agosto a septiembre-octubre')}
        <p class="vd rv">Sí se parece y sí llega. En San Jerónimo dejó de llegar igual desde septiembre.</p></div></div>
      <p class="pnote rv">Lo que no sabemos: edad, oficio y domicilio de quien come. Los datos describen mesas y días, no personas.</p>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};
const vsSlide = (n, who, img, rows, foot, note) => ({
  n, ch: 'Pieza 3. Buyer persona contra cliente real', mode: '2d', title: `${who}: Público Objetivo vs Público Real`, data: ['SevenRooms_Registros'],
  src: 'Fuente: documento «Buyer persona Grupo Zeru»; SevenRooms; INEGI DENUE; Google Maps; encuesta en mesa; 8_Historia.',
  steps: [{ note }],
  build() {
    const p = tpl(page('vs'), `${HABLA([who])}<h1 class="rv">Público Objetivo vs Público Real</h1>
      <div class="vs-g"><figure class="vs-f rv"><img src="../img/${img}.webp" alt="${who} en 3D"><figcaption>${who}</figcaption></figure>
      <div class="vs-t"><div class="vs-h rv"><span class="tag">Público objetivo: lo que dice el buyer persona</span><span class="tag">Público real: lo que dicen los datos</span></div>
      ${rows.map(([a, b, ok]) => `<div class="vs-r rv"><p class="a">${a}</p><i class="${ok}"></i><p class="b">${b}</p></div>`).join('')}</div></div>
      <p class="pnote rv">${foot}</p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($('.vs-f img', p), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, delay: .2, ease: 'expo.out' }); } };
  },
});
const s29 = vsSlide(29, 'Miguel', 'miguel3d', [
  ['Opción práctica y fresca en horario de oficina', 'La mesa de 1 se queda 76 min en SJ y 71 en Satélite de lunes a jueves.', 'no'],
  ['Cerca, sin grandes traslados', '7 empleadores de más de 250 personas a menos de 600 m de SJ; 53% de la gente entró al pasar.', 'si'],
  ['Relajarse después del trabajo con una comida ligera y un trago', 'De lunes a jueves, después de las 6 pm entra 12% y 18% de la venta, en pedidos con sobremesa incluida; de lunes a miércoles se cierra a las 7.', 'no'],
  ['Sin pretensiones, con buena calidad y servicio', 'Menú Ejecutivo a $290 contra comidas completas de $199; en las opiniones bajas se repite el servicio.', 'mid']],
  'Miguel existe cerca, pero hoy Asadito no le resuelve la comida diaria ni la salida de la oficina.',
  'Ponemos frente a frente lo que Miguel buscaría según el documento de buyer persona, el público objetivo, y lo que muestran los datos, el público real. Cerca sí: hay empresas grandes a menos de 600 metros y 53% entra al pasar. Pero la mesa dura más de una hora, la noche entre semana casi no existe y el precio compite con comidas de 199. Miguel existe cerca, pero hoy Asadito no le resuelve la comida diaria ni la salida de la oficina.');
const s30 = vsSlide(30, 'Enrique', 'familia3d', [
  ['Familiar y confiable, para ir con su esposa e hijos', '55% y 51% de las mesas de fin de semana son de 3 o más; 18% y 16% de 5 o más.', 'si'],
  ['Calidad: frescura y servicio atento', '4.8 y 4.7 en Google; en las opiniones bajas se repiten sabor y servicio.', 'mid'],
  ['Sobremesas largas, sin prisa', 'No hay dato del tiempo de mesa en fin de semana.', 'nd'],
  ['Menú variado y abundante', 'En las opiniones bajas se repite la porción chica para el precio.', 'no']],
  'Enrique sí llega (103 y 127 personas por día en fin de semana), pero en San Jerónimo bajó de 114 a 73 desde septiembre.',
  'Lo mismo para Enrique, público objetivo contra público real. Sí llega: 103 y 127 personas por día en fin de semana, y las mesas de 3 o más son la mitad. Pero en San Jerónimo bajó de 114 a 73 desde septiembre, y en las opiniones bajas se repite la porción chica para el precio.');
const s31 = {
  n: 31, ch: 'Pieza 3. Buyer persona contra cliente real', mode: '2d', title: 'Tiempo, precio y ocasión', data: ['SevenRooms_Registros'],
  src: 'Fuente: SevenRooms (tiempo de mesa lun-jue); ANPEC; Promodescuentos; carta de Asadito. El ejemplo de $150 es ilustrativo.',
  steps: [{ note: 'Tiempo, precio y ocasión. Para la comida de entre semana, Miguel decide por las tres al mismo tiempo. Asadito gana en ocasión, pero en tiempo y precio pierde contra una fonda o una cadena. Ejemplo: un martes con una hora y 150 pesos, la fonda de la esquina resuelve las tres cosas; Asadito, hoy, solo la ocasión. El ejemplo es ilustrativo.' }],
  build() {
    const p = tpl(page('venn'), `${HABLA(['Miguel'])}<h1 class="rv">Tiempo, precio y ocasión</h1><p class="rv lede">Miguel decide su comida de entre semana por tres cosas al mismo tiempo.</p>
      <div class="vn-g"><svg class="vn" viewBox="0 0 420 380"><circle cx="150" cy="140" r="110"/><circle cx="270" cy="140" r="110"/><circle cx="210" cy="240" r="110"/>
        <text x="110" y="110">Tiempo</text><text x="310" y="110" text-anchor="end">Precio</text><text x="210" y="320" text-anchor="middle">Ocasión</text><text x="210" y="178" text-anchor="middle" class="c">Miguel</text><text x="210" y="196" text-anchor="middle" class="c">decide aquí</text></svg>
        <div class="vn-t"><div class="rv"><b>Tiempo</b><p>La mesa de 1 se queda 76 min en SJ y 71 en Satélite; la de 2, 107 y 85.</p></div><div class="rv"><b>Precio</b><p>Fonda unos $100. Chili's $199. Asadito $290, o $245 en Satélite.</p></div><div class="rv"><b>Ocasión</b><p>De lunes a jueves es la comida diaria; Asadito se elige para algo especial.</p></div></div></div>
      <p class="pnote rv">Ejemplo: un martes con una hora y $150, la fonda de la esquina resuelve las tres cosas; Asadito, hoy, solo la ocasión.</p>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.vn circle', p), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' }, { scale: 1, duration: 1.2, delay: .4, stagger: .15, ease: 'expo.out' }); } };
  },
};

/* ============ 32 y 33: el regreso, en la maqueta ============ */
const RZ = V3(70, 0, 52);
const RG = {};
W.zone('regreso', () => {
  const { mesh, rbox, M } = W.api;
  RG.rest = W.restaurant(RZ.x, RZ.z - 14, 0, M.azul);
  mesh(rbox(62, .2, 26, .4), M.clay2, RZ.x, .1, RZ.z);
  RG.a = new W.Crowd(100, M.azul); RG.b = new W.Crowd(100, M.cobre); RG.m = new W.Crowd(100, M.gris);
  RG.ga = new W.Crowd(600, W.mat(0x394DA5)); RG.gb = new W.Crowd(600, W.mat(0xB57C3A)); RG.m2 = new W.Crowd(100, M.gris);
  W.HOOKS.regreso = {
    hideAll() { [RG.a, RG.b, RG.m, RG.m2, RG.ga, RG.gb].forEach(c => c.reset()); },
    // 100 personas pasan frente a la puerta; k de ellas entran
    passBy(k) { this.hideAll(); const door = RG.rest.door, pick = new Set(Array.from({ length: 100 }, (_, i) => i).sort((a, b) => ((a * 37) % 100) - ((b * 37) % 100)).slice(0, k));
      RG.m.cur.forEach((p, i) => Object.assign(p, { x: RZ.x - 34 - i * .7, z: RZ.z + 6 + (i % 3) * .7, y: 0, s: 0, r: -Math.PI / 2 }));
      RG.m.morph(i => ({ s: 1 }), .4, .2);
      setTimeout(() => RG.m.morph(i => pick.has(i) ? { x: door.x - 2 + (i % 6) * .7, z: door.z + 1 + Math.floor((i % 30) / 6) * .7, r: Math.PI, s: 1, hop: .3 } : { x: RZ.x + 34 + (i % 20) * .6, z: RZ.z + 6 + (i % 3) * .7, s: .001 }, 3.2, 1.2, i => i * .012), 400);
    },
    // dos grupos por canal: casi igual regreso
    channels() { this.hideAll(); const g1 = grid10(RZ.x - 12, RZ.z + 2), g2 = grid10(RZ.x + 12, RZ.z + 2);
      RG.m.cur.forEach((p, i) => Object.assign(p, g1(i), { y: 0, s: 0, r: Math.PI })); RG.m2.cur.forEach((p, i) => Object.assign(p, g2(i), { y: 0, s: 0, r: Math.PI }));
      RG.m.morph(i => ({ s: i < 5 ? 0 : .6 }), .8, .8); RG.m2.morph(i => ({ s: i < 6 ? 0 : .6 }), .8, .8);
      RG.a.cur.forEach((p, i) => Object.assign(p, i < 5 ? g1(i) : i < 11 ? g2(i - 5) : g1(0), { y: 0, s: 0, r: Math.PI }));
      RG.a.morph(i => i < 11 ? { s: 1.1, hop: .8 } : { s: 0 }, 1, .6, i => .6 + i * .05);
    },
  };
});
const grid10 = (cx, cz, sp = .9) => i => ({ x: cx - 4.5 * sp + (i % 10) * sp, z: cz - 4.5 * sp + Math.floor(i / 10) * sp });
function hundred(cr, cx, k, mat0) {
  const g = grid10(cx, RZ.z + 2);
  cr.cur.forEach((p, i) => Object.assign(p, g(i), { y: 0, s: 0, r: Math.PI }));
  cr.morph(i => ({ s: 1, hop: .6 }), 1, 1.2, i => (i % 10) * .05 + Math.floor(i / 10) * .08);
  setTimeout(() => cr.morph(i => i < k ? { ...g(i), z: RZ.z - 7.5 + Math.floor(i / 5) * .8, x: cx - 1.6 + (i % 5) * .8, s: 1.1, hop: 1.2 } : { s: .55, y: 0 }, 1.4, .6), REDUCE ? 0 : 2400);
}
const s32 = {
  n: 32, ch: 'Pieza 4. El regreso', mode: '3d', zone: 'regreso', title: 'De cada 100 clientes nuevos, regresan 5 y 7', data: ['Clientes_SevenRooms', '8_Historia'],
  src: 'Fuente: SevenRooms; Toast (Q1 2026, EE. UU.). 8_Historia, filas 94-98 y 123-126.',
  steps: [
    { cam: [V3(RZ.x, 22, RZ.z + 34), V3(RZ.x, 1.5, RZ.z - 2), [[RZ.x - 22, 0, RZ.z - 9], [RZ.x + 22, 4, RZ.z + 7]]], mcam: V3(RZ.x, 30, RZ.z + 30),
      lob: [RZ.x + 26, RZ.z + 6, -Math.PI * .7, 1.5],
      kicker: 'De cada 100 clientes nuevos', num: '5 y 7', txt: 'regresan a San Jerónimo y a Satélite.', sub: 'En el mercado regresan por su cuenta 7 de cada 100 (Toast, restaurantes de EE. UU., primer trimestre de 2026). Asadito: primera visita del 28 de agosto al 30 de septiembre (623 y 739 clientes) y regreso antes del 31 de octubre. Es un piso.',
      note: 'De cada 100 clientes nuevos regresan 5 en San Jerónimo y 7 en Satélite. En medio está el mercado: en los restaurantes que mide Toast en Estados Unidos, el regreso natural es de 7 de cada 100. Satélite está en el promedio y San Jerónimo, abajo. Medimos a quien vino por primera vez del 28 de agosto al 30 de septiembre, 623 y 739 clientes, y volvió antes del 31 de octubre. Es un piso y todavía no alcanza para 90 días.',
      enter(api) { hundred(RG.a, RZ.x - 12, 5); hundred(RG.m, RZ.x, 7); hundred(RG.b, RZ.x + 12, 7); [RG.ga, RG.gb].forEach(c => c.morph(() => ({ s: 0 }), .3, 0));
        [['San Jerónimo', -12, 'sj'], ['Mercado (Toast, EE. UU.)', 0, ''], ['Satélite', 12, 'sa']].forEach(([t, dx, c]) => api.label(t, [RZ.x + dx, .3, RZ.z + 7.2], 'ground axis ' + c));
        api.later(() => [[5, -12, 'sj'], [7, 0, ''], [7, 12, 'sa']].forEach(([n, dx, c]) => api.label(`<b>${n}</b>regresan`, [RZ.x + dx, 3, RZ.z - 7], c)), REDUCE ? 0 : 3600); } }
  ],
};
const s33 = {
  n: 33, ch: 'Pieza 4. El regreso', mode: '3d', zone: 'regreso', title: 'Cada mes empezamos casi desde cero', data: ['Clientes_SevenRooms'],
  src: 'Fuente: 8_Historia, filas 96-101 (clientes nuevos sep-oct y de cada 100). Redondeado a personas enteras.',
  steps: [{ cam: [V3(RZ.x, 26, RZ.z + 38), V3(RZ.x, 1.5, RZ.z), [[RZ.x - 26, 0, RZ.z - 10], [RZ.x + 26, 4, RZ.z + 12]]], mcam: V3(RZ.x, 34, RZ.z + 32),
    lob: [RZ.x, RZ.z + 16, -Math.PI / 2, 1.5],
    kicker: 'Clientes nuevos en un mes (promedio septiembre y octubre)', txt: 'Cada mes empezamos casi desde cero.', sub: 'San Jerónimo: llegan 504, 478 vienen una sola vez y 26 regresan. Satélite: llegan 582, 540 una vez y 42 regresan. Sin clientes frecuentes que amortigüen, cada baja de gente nueva se siente completa.',
    note: 'Bajamos el regreso a un mes. San Jerónimo recibe unos 504 clientes nuevos al mes: 478 vienen una sola vez y 26 regresan. Satélite, 582: 540 y 42. Es como llenar una cubeta con fuga: cada mes empezamos casi desde cero. Por eso la baja de septiembre en San Jerónimo pegó completa.',
    enter(api) {
      [RG.a, RG.b, RG.m].forEach(c => c.morph(() => ({ s: 0 }), .4, 0));
      const lay = (cr, n, keep, cx) => {
        const cols = 30; cr.cur.forEach((p, i) => Object.assign(p, { x: cx - 10.5 + (i % cols) * .72, z: RZ.z + 11 - Math.floor(i / cols) * .72, y: 0, s: 0, r: Math.PI }));
        cr.morph(i => i < n ? { s: .75, hop: .4 } : { s: 0 }, .9, 1.2, i => Math.floor(i / 30) * .05 + Math.random() * .2);
        api.later(() => cr.morph(i => i >= n ? { s: 0 } : i < keep ? { x: cx - 2.4 + (i % 7) * .8, z: RZ.z - 7.5 + Math.floor(i / 7) * .8, s: 1.1, hop: 1.4 } : { x: cx + (cx < RZ.x ? -36 : 36) + Math.random() * 6, z: RZ.z + 18 + Math.random() * 6, s: .001 }, 2.2, 1.2), REDUCE ? 0 : 2600);
      };
      lay(RG.ga, 504, 26, RZ.x - 13); lay(RG.gb, 582, 42, RZ.x + 13);
      // primero llegan todos; cuando se van, la etiqueta cambia a los que no vuelven
      const ll = [api.label('<b>504</b>llegan', [RZ.x - 13, 2.6, RZ.z + 5], 'sj'), api.label('<b>582</b>llegan', [RZ.x + 13, 2.6, RZ.z + 5], 'sa')];
      api.later(() => ll.forEach(l => l.element.classList.remove('on')), REDUCE ? 0 : 2700);
      api.later(() => { api.label('<b>26</b>regresan', [RZ.x - 13, 3.2, RZ.z - 7], 'sj'); api.label('<b>42</b>regresan', [RZ.x + 13, 3.2, RZ.z - 7], 'sa');
        api.label('<b>478</b>vinieron una sola vez', [RZ.x - 13, .4, RZ.z + 6], 'ground'); api.label('<b>540</b>vinieron una sola vez', [RZ.x + 13, .4, RZ.z + 6], 'ground'); }, REDUCE ? 0 : 5200);
    } }],
};

/* ============ 34 a 36 ============ */
const s34 = {
  n: 34, ch: 'Pieza 4. El regreso', mode: '2d', title: 'En el mercado, el regreso se puede trabajar', data: ['Clientes_SevenRooms'],
  src: 'Fuentes: Toast (Q1 2026, EE. UU.); Bloom Intelligence (jun-2026, EE. UU.): 12.7% x 36% = 4.6%, derivado. Medidas parecidas, no idénticas. 8_Historia, filas 98 y 123-125.',
  steps: [{ note: 'El regreso de Asadito está en el rango del mercado sin acciones de lealtad. Los restaurantes que invitan a volver logran más regreso: casi 30 de cada 100. Recordemos qué es lealtad: la suma de lo que hace volver, que la comida sepa bien, que el servicio sea bueno y rápido, y además las acciones que invitan a regresar, no solo un programa de puntos. No es una propuesta todavía: es una pista para explorar en la siguiente etapa.' }],
  build() {
    const rows = [['Asadito San Jerónimo, 30 días', 4.4, 'sj'], ['Asadito Satélite, 30 días', 5.6, 'sa'], ['Mercado, quien llega caminando, 30 días (Bloom)', 4.6, ''], ['Mercado sin acciones de lealtad (Toast)', 7.0, ''], ['Mercado con acciones de lealtad (Toast)', 30.0, 'lz']];
    const p = tpl(page('trab'), `<h1 class="rv">En el mercado, el regreso se puede trabajar</h1><p class="rv lede">Clientes nuevos que regresan, Asadito contra restaurantes del mercado Casual Dining.</p>
      <div class="tb-g">${rows.map(([n, v, c]) => `<div class="tb rv ${c}"><span>${n}</span><i style="--w:${v / 30 * 100}%"></i><b data-count="${v}" data-dec="1" data-suf="%">${v}%</b></div>`).join('')}</div>
      <p class="pnote rv">Asadito está en el rango del mercado. Los restaurantes que invitan a volver logran que más gente regrese: es una pista que vale la pena explorar en la siguiente etapa.</p>
      <p class="note rv lz-note"><b>Qué es lealtad.</b> ${LEALTAD}</p>`);
    return { el: p, enter() { reveal(p); countAll(p, .6); if (!REDUCE) gsap.fromTo($$('.tb i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .6 + i * .12, ease: 'expo.out' }); } };
  },
};
const s35 = {
  n: 35, ch: 'Pieza 5. La voz del cliente', mode: '2d', title: 'A la gente le gusta Asadito', data: ['Google_Business'],
  src: 'Fuente: Google Business Profile y Google Maps (leído el 11 y 20-nov-2026). Excel v14, pestañas Google_Business y Resenas_Temas.',
  steps: [{ note: 'Empezamos por lo que funciona. 4.8 en San Jerónimo y 4.7 en Satélite, con más de 260 opiniones cada una; 95 y 92 de cada 100 son de 4 o 5 estrellas. Lo que más se elogia: el lugar y la decoración, la atención del personal, y la música y el ambiente. Aun las opiniones bajas reconocen el lugar.' }],
  build() {
    const g = s => { const x = D.google[s], tot = x.opiniones; return `<div class="gg ${s === SJ ? 'sj' : 'sa'} rv"><p class="tag">${s}</p><span class="big" data-count="${x.calif}" data-dec="1">${x.calif}</span><p class="lede">en Google, con ${x.opiniones} opiniones</p>
      ${[['5', x.cinco], ['4', x.cuatro], ['3', x.tres], ['2', x.dos], ['1', x.una]].map(([k, v]) => `<div class="st"><span>${k}</span><i style="--w:${v / tot * 100}%"></i><b>${v}</b></div>`).join('')}</div>`; };
    const p = tpl(page('google'), `${HABLA(['Miguel', 'Enrique'])}<h1 class="rv">A la gente le gusta Asadito</h1>
      <div class="gg-g">${g(SJ)}${g(SA)}<div class="rv gg-t"><p class="tag">Lo que más se repite en lo bueno</p><ul><li>El lugar y la decoración.</li><li>La atención del personal.</li><li>La música y el ambiente.</li></ul><p>Aun las opiniones bajas reconocen el lugar.</p></div></div>
      <p class="pnote rv"><b>95% y 92%</b> de las opiniones son de 4 o 5 estrellas.</p>`);
    return { el: p, enter() { reveal(p); countAll(p, .5); if (!REDUCE) gsap.fromTo($$('.st i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .6 + (i % 5) * .08, ease: 'expo.out' }); } };
  },
};
const s36 = {
  n: 36, ch: 'Pieza 5. La voz del cliente', mode: '2d', title: 'Y en las opiniones bajas, tres temas se repiten', data: ['Resenas_Nombres'],
  src: 'Fuente: Google Maps (20-nov-2026; mes aproximado) y Uber Eats Manager. Lista completa con nombre en Excel v14, pestaña Resenas_Nombres.',
  steps: [{ note: 'A la gente le gusta el lugar, y quien se queja casi siempre habla de lo mismo: sabor, porción y servicio. Son pocas opiniones, pero tienen nombre y fecha, y algunas dicen explícitamente que no regresan. Por eso conectan con la Pieza 4. Es un resumen nuestro, no cita textual.' }],
  build() {
    const temas = [['Sabor', 'Platillos simples o salados; camarón con textura rara.'], ['Porción', 'Chica para el precio, sobre todo en tacos y tostadas.'], ['Servicio', 'Tardado, insistente con la propina o poco capacitado.']];
    const rev = [['Omar Enrique Téllez Romero', 'San Jerónimo, 3 estrellas, mayo', 'Lugar bonito y buen servicio; la comida le pareció simple. Dice que no regresa.'], ['Camaras Test', 'San Jerónimo, 2 estrellas, diciembre', 'Porciones chicas y servicio tardado; compara con Los Arcos, cerca, por el mismo precio.'], ['Paola TG', 'Satélite, 2 estrellas, octubre', 'Pidió el Menú Ejecutivo; no lo recomienda por la calidad contra lo que pagó.'], ['Mariana Cesar', 'Satélite, 2 estrellas, septiembre', 'Decoración linda, pero comida sin sazón y mala atención.']];
    const p = tpl(page('bajas'), `<h1 class="rv">Y en las opiniones bajas, tres temas se repiten</h1><p class="rv lede">Opiniones de 1 a 3 estrellas en Google y Uber Eats, antes del 31 de octubre. Resumen nuestro, no cita textual.</p>
      <div class="grid3 tm-g">${temas.map(([t, d]) => `<div class="rv tm"><b class="mid">${t}</b><p>${d}</p></div>`).join('')}</div>
      <div class="rv-g">${rev.map(([n, w, t]) => `<div class="rv rw"><b>${n}</b><span>${w}</span><p>${t}</p></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p); } };
  },
};

/* ============ 37: cómo nos conocieron ============ */
const s37 = {
  n: 37, ch: 'Pieza 6. Alcance y ocasiones', mode: '2d', title: 'La gente llega por pasar, no por un anuncio', data: ['Encuestas_Agencia'],
  src: 'Fuente: encuesta en mesa de la agencia (Encuestas_Resumen), 164 respuestas con canal al 31 de octubre.',
  steps: [{ note: 'Cómo nos encuentra la gente: 53% entró al pasar, 20% por recomendación y 16% ya era cliente. El resto, 11%, todavía no lo podemos leer con precisión: las herramientas que tenemos, SevenRooms, las encuestas y demás, aún se están puliendo para darnos mejor detalle. La ubicación trae a más de la mitad, y la recomendación trae más de 4 veces lo que trae el anuncio en Facebook e Instagram: 32 personas contra 7. Para repasar, no para decir en voz alta salvo que pregunten: hay una paradoja. Si 20% llega porque alguien se lo recomendó, a la gente le gusta Asadito, pero casi nadie regresa. Hipótesis: recomiendan porque les gustó, pero no tienen una razón propia para volver; sin algo que invite a regresar, cada baja de clientes nuevos se siente completa.' }],
  build() {
    const e = D.encuesta, T = e.Total, pc = v => Math.round(v / T * 100);
    const rows = [['Los vi al pasar y entré', pc(e['Los vi mientras caminaba y entré'])], ['Me lo recomendaron', pc(e['Recomendación de alguien'])], ['Ya era cliente', pc(e['Ya los conocía / Soy cliente'])]];
    const rest = 100 - rows.reduce((a, r) => a + r[1], 0);
    const p = tpl(page('canal'), `${HABLA(['Miguel', 'Enrique'])}<h1 class="rv">La gente llega por pasar, no por un anuncio</h1>
      <p class="rv lede">¿Cómo nos conociste? Encuesta en mesa al 31 de octubre (164 respuestas con canal).</p>
      <div class="cn-w"><div class="cn-g">${rows.map(([n, v], i) => `<div class="cn rv"><span>${n}</span><i style="--w:${v}%" class="${i ? '' : 'on'}"></i><b data-count="${v}" data-suf="%">${v}%</b></div>`).join('')}
        <div class="cn rest rv"><span>El resto</span><i style="--w:${rest}%"></i><b>${rest}%</b><p>Está en proceso de ser más preciso: las herramientas tecnológicas que tenemos, SevenRooms, encuestas y demás, aún se están puliendo para darnos mejor detalle de datos.</p></div></div>
      <p class="bignote rv">La ubicación trae a más de la mitad de la gente; la recomendación trae 4&nbsp;veces más que el anuncio.</p></div>`);
    return { el: p, enter() { reveal(p); countAll(p, .6); if (!REDUCE) gsap.fromTo($$('.cn i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .6 + i * .12, ease: 'expo.out' }); } };
  },
};

/* ============ 38: lo que ya se probó ============ */
const ACC = [['Dic 2025 - ene 2026', '10% a empresas cercanas', '76 usos, casi todos Totalplay y Be Grand', 'si', 0], ['Dic 2025 - ene 2026', 'Tarjetas de 10% en 11 agencias', '1 descuento usado', 'no', 0], ['Ene 2026', '9 talentos de El Heraldo', '1 descuento aplicado', 'no', 0], ['Feb 2026', 'Opening parties para público joven', '101 personas en SJ y 51 en Satélite', 'mid', 0], ['Mar 2026', 'Anuncio en revista Moi (3 meses)', '15 escaneos', 'no', 0], ['Abr-may 2026', 'Ruleta en la Universidad Anáhuac', '1,562 seguidores, 1 vale canjeado', 'no', 0], ['Abr 2026', 'Menú Ejecutivo de $290', '200 vendidos en SJ y 47 en Satélite en abril', 'si', 0], ['Dic 2025 - may 2026', 'Tarjeta física «Asadito Crew»', '2,028 tarjetas, 66 recompensas', 'mid', 1], ['Sep - oct 2026', 'Pauta con la agencia', '4 de cada 100 dicen que llegaron por un anuncio', 'mid', 0]];
const RES = { si: 'Movió gente', no: 'No movió', mid: 'Parcial' };
const s38 = {
  n: 38, ch: 'Pieza 6. Alcance y ocasiones', mode: '2d', title: 'Lo que ya se probó, y qué movió gente', data: ['Lealtad_Registro'],
  src: 'Fuente: documento interno del equipo de Marketing, tabla de acciones de marketing (resultados como los registró marketing). Encuesta: Encuestas_Resumen.',
  steps: [{ note: 'Las acciones de marketing desde la apertura, con su resultado tal como está en el documento interno del equipo de Marketing. Lo que movió gente tiene algo en común: una empresa cercana o un precio claro, como el 10% a empresas cercanas y el Menú Ejecutivo. Lo que no, alcance sin razón para venir ese día. La única acción de lealtad hasta hoy fue la tarjeta física Asadito Crew: 2,028 tarjetas y 66 recompensas.' }],
  build() {
    const p = tpl(page('acc scroll'), `<h1 class="rv">Lo que ya se probó, y qué movió gente</h1>
      <div class="ac-g"><div class="ac-h rv"><span>Cuándo</span><span>Qué se hizo</span><span>Resultado</span></div>${ACC.map(([w, q, r, k, lz]) => `<div class="ac rv r-${k}"><span class="w">${w}</span><span class="q">${q}${lz ? ' <em class="lzt">acción de lealtad</em>' : ''}</span><span class="r"><i></i><b>${RES[k]}</b> ${r}</span></div>`).join('')}</div>
      <p class="pnote rv">Lo que funcionó tiene algo en común: una empresa cercana o un precio claro. Lo que no, alcance sin razón para venir ese día.</p>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 39: oficinas cerca, sobre los mismos mapas ============ */
const OFI = { [SJ]: [['Centro Pedregal', 117, 30], ['Fuego 61', 260, -40], ['IVO Pedregal', 271, 140]], [SA]: [['Hospital Azura', 124, 60], ['Edificio La Cascada', 140, -120], ['SACH Office Hosting', 797, 20]] };
function offices(api, name) {
  const { c } = MAPS[name], { mesh, rbox, M, T } = W.api;
  if (!MAPS[name].ofi) {
    MAPS[name].ofi = OFI[name].map(([n, d, a], i) => { const r = (d <= 500 ? .5 : 1.5) * KM, t = (i * 120 + 30) * Math.PI / 180, p = V3(c.x + Math.sin(t) * r, .8, c.z - Math.cos(t) * r);
      const b = mesh(rbox(1.3, 4, 1.3, .1), name === SJ ? M.azul : M.cobre, p.x, .8 + 2, p.z); b.scale.y = .001; b.position.y = .8; return { n, d, p, b }; });
    const ring = (k) => { const r = new T.Mesh(new T.TorusGeometry(k * KM, .09, 8, 200), new T.MeshBasicMaterial({ color: name === SJ ? 0x394DA5 : 0xB57C3A, transparent: true, opacity: 0 })); r.rotation.x = Math.PI / 2; r.position.set(c.x, .9, c.z); api.scene().add(r); return r; };
    MAPS[name].walk = ring(.923); MAPS[name].inegi = ring(1.2);
  }
  MAPS[name].comps.forEach(({ m, b }) => { m.visible = b.visible = false; });
  api.setCalloutCenter(c.clone().setY(1));
  MAPS[name].ofi.forEach(({ n, d, p, b }, i) => { gsap.killTweensOf([b.scale, b.position]); b.scale.y = .001; b.position.y = .8; gsap.to(b.scale, { y: 1, duration: 1.1, delay: .4 + i * .3, ease: 'expo.out' }); gsap.to(b.position, { y: 2.8, duration: 1.1, delay: .4 + i * .3, ease: 'expo.out' });
    const co = api.callout(`<b>${n}</b><span>a ${d} m de la sucursal</span>`, V3(p.x, 4.9, p.z), name === SJ ? -1 : 1); setTimeout(() => api.showCallout(co, true), REDUCE ? 0 : 1000 + i * 350); });
  gsap.to([MAPS[name].walk.material, MAPS[name].inegi.material], { opacity: .7, duration: 1, delay: 1.2 });
  api.label('15 min caminando', [c.x + .923 * KM * .7, 1, c.z + .923 * KM * .7], 'ground'); api.label('1.2 km', [c.x - 1.2 * KM * .7, 1, c.z + 1.2 * KM * .7], 'ground');
}
const ofiFrames = name => { const c = MAPC[name], sj = name === SJ;
  return { near: { cam: [V3(c.x + (sj ? -3 : 3), 7, c.z + 9), c.clone().setY(1.5), [[c.x - 2.5, 0, c.z - 2.5], [c.x + 2.5, 5, c.z + 2.5]]], sideRoom: 300, roomSide: sj ? -1 : 1 },
    far: { cam: [V3(c.x + (sj ? -4 : 4), 22, c.z + 18), c.clone().setY(1), [[c.x - 7, 0, c.z - 7], [c.x + 7, 6, c.z + 7]]], sideRoom: 300, roomSide: sj ? -1 : 1, mcam: V3(c.x, 28, c.z + 16) } }; };
const s39 = {
  n: 39, ch: 'Pieza 6. Alcance y ocasiones', mode: '3d', zone: 'mapas', title: 'Hay oficinas cerca que todavía no conocen Asadito', data: ['8_Historia', 'A134:H140'],
  src: 'Fuente: estudio de oficinas potenciales (Google Places, 12-nov); INEGI DENUE (19-nov), 8_Historia fila 136.',
  steps: [
    { ...ofiFrames(SJ).near,
      lob: [MAPC[SJ].x + 9, MAPC[SJ].z + 6, -Math.PI * .75, 1.2],
      kicker: 'San Jerónimo', num: '2,414', txt: 'personas como mínimo trabajan en empleadores grandes a 1.2 km.', sub: '7 prospectos a 15 minutos caminando, entre ellos Centro Pedregal a 117 m, Fuego 61 a 260 m e IVO Pedregal a 271 m. Convenios vigentes: Totalplay y Be Grand.',
      note: 'El potencial local, sobre el mismo mapa de la competencia. Hay 7 prospectos a 15 minutos caminando de San Jerónimo, sin contar los convenios vigentes con Totalplay y Be Grand: Centro Pedregal a 117 metros, Fuego 61 a 260, IVO Pedregal a 271. Según INEGI, al menos 2,414 personas trabajan en empleadores grandes a 1.2 km. Cada edificio va en el anillo de su distancia; la posición alrededor es ilustrativa.',
      enter(api) { offices(api, SJ); api.later(() => api.reframe(ofiFrames(SJ).far, 3), REDUCE ? 0 : 1100); } },
    { ...ofiFrames(SA).near,
      lob: [MAPC[SA].x - 9, MAPC[SA].z + 6, -Math.PI * .25, 1.2],
      kicker: 'Satélite', num: '569', txt: 'personas como mínimo trabajan en empleadores grandes a 1.2 km.', sub: '7 prospectos a 15 minutos caminando: Hospital Azura a 124 m, Edificio La Cascada a 140 m, SACH Office Hosting a 797 m. Convenios vigentes: Hospital San Ángel Inn y Roshfrans. La salida de oficina sigue sin resolver: de lunes a miércoles se cierra a las 7.',
      note: 'En Satélite también hay 7 prospectos a 15 minutos caminando, sin contar Hospital San Ángel Inn y Roshfrans: Hospital Azura a 124 metros, Edificio La Cascada a 140, SACH Office Hosting a 797. Pero el mercado de oficinas es más chico: al menos 569 personas en empleadores grandes a 1.2 km. Y la salida de oficina es una ocasión que hoy no existe: de lunes a miércoles se cierra a las 7.',
      enter(api) { offices(api, SA); api.later(() => api.reframe(ofiFrames(SA).far, 3), REDUCE ? 0 : 1100); } },
  ],
};

/* ============ 40: juntas ============ */
const J = [['La meta y el flujo de la semana', 'Lun-jue: 30 a 53 personas por día'], ['La competencia', 'Comida completa a $199 a 500 m'], ['Buyer persona contra cliente real', '69% de mesas de 1 o 2 entre semana'], ['El regreso', '5 y 7 de cada 100 regresan'], ['La voz del cliente', '4.8 y 4.7; las bajas: sabor, porción, servicio'], ['Alcance y ocasiones', '53% llegó al pasar']];
const s40 = {
  n: 40, ch: 'Las seis piezas', mode: '2d', title: 'Juntas, las seis piezas apuntan al mismo lugar', data: ['Las_Piezas'],
  steps: [{ note: 'Juntamos las seis piezas, cada una con su dato: de lunes a jueves llegan 30 a 53 personas al día; al lado hay comidas completas de 199; entre semana las mesas son de 1 o 2; regresan 5 y 7 de cada 100; a la gente le gusta, pero las quejas repiten sabor, porción y servicio; y más de la mitad llega al pasar. Donde se cruzan está el problema.' }],
  build() {
    const p = tpl(page('juntas'), `<h1 class="rv">Juntas, las seis piezas apuntan al mismo lugar</h1><p class="rv lede">Donde se cruzan está el problema. Ninguna domina a las otras.</p>
      <div class="jn"><svg class="jn-l" aria-hidden="true"></svg><div class="jn-c rv">El problema</div>${J.map(([t, d], i) => `<div class="jn-p" style="${pos(i, 36, 40)}"><span>${i + 1}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>`);
    const lines = () => { const s = $('.jn-l', p), r = $('.jn', p).getBoundingClientRect(), c = $('.jn-c', p).getBoundingClientRect(); s.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); s.innerHTML = '';
      return $$('.jn-p', p).map(e => { const q = e.getBoundingClientRect(); return svg('line', { x1: q.left - r.left + q.width / 2, y1: q.top - r.top + q.height / 2, x2: c.left - r.left + c.width / 2, y2: c.top - r.top + c.height / 2 }, s); }); };
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.jn-p', p), { opacity: 0 }, { opacity: 1, duration: .9, delay: .3, stagger: .1 }); setTimeout(() => drawPaths(lines(), { delay: 0, dur: .8, stagger: .08 }), REDUCE ? 0 : 900); } };
  },
};

const s23 = { ...PART1.find(s => s.n === 7), n: 23, ch: 'Pieza 1. La meta y el flujo de la semana', steps: [{ note: 'Volvemos al año mes por mes, ahora como parte de la Pieza 1: ningún mes ha llegado a 3,000 comensales. El mejor mes fue mayo en San Jerónimo, 2,481, y julio en Satélite, 2,339.' }] };

export const PART2 = [s16, s17, s18, s19, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s34, s35, s36, s37, s38, s39, s40];
