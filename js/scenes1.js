/* Escenas: apertura, la meta, cómo vendemos, a quién le hablamos, mercado, método, seis piezas */
(() => {
'use strict';
const D = window.D, SJ = 'San Jerónimo', SA = 'Satélite';
const C = window.COL = { az: '#394DA5', cb: '#B57C3A', ci: '#D3E2FB', ar: '#CAB5A0', ti: '#1D2340', mu: '#666B7E', cb2: '#EAD3B8', ci2: '#E6EEFC', li: '#DEDBD4', hu: '#F4F3F1' };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];


/* utilidades de dibujo */
const H = window.H = {
  mk(el) { el.innerHTML = ''; const W = Math.max(240, el.clientWidth), Hh = Math.max(160, el.clientHeight); const s = U.svg('svg', { viewBox: `0 0 ${W} ${Hh}`, preserveAspectRatio: 'xMidYMid meet' }, el); return { s, W, H: Hh }; },
  t(s, x, y, txt, a = {}) { const e = U.svg('text', { x, y, 'font-family': a.serif ? 'Instrument Serif, Georgia, serif' : 'Instrument Sans, Arial, sans-serif', 'font-size': a.size || 13, fill: a.fill || C.ti, 'text-anchor': a.anchor || 'start', 'font-weight': a.bold ? 600 : 400, 'dominant-baseline': a.base || 'auto', ...(a.attrs || {}) }, s); e.textContent = txt; return e; },
  hbars(el, rows, o = {}) {
    el.innerHTML = '';
    const max = o.max || Math.max(...rows.map(r => r.v));
    rows.forEach(r => {
      const row = U.el('div', 'hbar', `<div class="lab">${r.lab}</div><div class="track"><div class="fill m3" style="width:${Math.max(.6, r.v / max * 100) * (o.room || .82)}%;background:${r.c || C.az}"></div><div class="val" style="left:calc(${Math.max(.6, r.v / max * 100) * (o.room || .82)}% + 10px)">${r.txt}</div></div>`, el);
      row._fill = $('.fill', row); row._val = $('.val', row);
    });
  },
  growH(el, delay = 0) { const f = $$('.fill', el), v = $$('.val', el); gsap.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: 1.1, delay, stagger: .09, ease: 'expo.out' }); gsap.fromTo(v, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: .6, delay: delay + .35, stagger: .09 }); },
  ease: { out: t => 1 - Math.pow(1 - t, 3), inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 },
  hex(c) { const h = c.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; },
};

/* lienzo de partículas (personas) */
class Field {
  constructor(canvas) { (window.FIELDS = window.FIELDS || []).push(this); this.c = canvas; this.x = canvas.getContext('2d'); this.P = []; this.run = false; this.t = { v: 1 }; this.resize(); }
  resize() { const r = { width: this.c.clientWidth, height: this.c.clientHeight }; this.dpr = Math.min(2, devicePixelRatio || 1); this.W = Math.max(10, r.width); this.H = Math.max(10, r.height); this.c.width = this.W * this.dpr; this.c.height = this.H * this.dpr; }
  add(n, f) { for (let i = 0; i < n; i++) { const p = { x: 0, y: 0, r: 0, a: 0, c: [57, 77, 165], ring: 0, d: 0 }; Object.assign(p, f ? f(i) : {}); p.f = { ...p }; p.to = { ...p }; this.P.push(p); } }
  morph(fn, o = {}) {
    this.P.forEach((p, i) => { p.f = { x: p.x, y: p.y, r: p.r, a: p.a, c: p.c, ring: p.ring }; p.to = { ...p.f, ...fn(p, i) }; p.d = o.delay ? o.delay(p, i) : 0; });
    const st = o.spread || 0; this.t.v = 0;
    gsap.killTweensOf(this.t);
    this.start();
    gsap.to(this.t, { v: 1 + st, duration: U.REDUCE ? 0 : (o.dur || 1.6) * (1 + st), ease: 'none', onComplete: () => { this.frame(); if (!this.keep) this.run = false; } });
    this._st = st;
  }
  frame() {
    const T = this.t.v, e = H.ease.inOut;
    this.P.forEach(p => {
      const l = Math.max(0, Math.min(1, T - p.d)), k = e(l), f = p.f, t = p.to;
      p.x = f.x + (t.x - f.x) * k; p.y = f.y + (t.y - f.y) * k; p.r = f.r + (t.r - f.r) * k; p.a = f.a + (t.a - f.a) * k;
      p.c = [0, 1, 2].map(j => f.c[j] + (t.c[j] - f.c[j]) * k); p.ring = k > .5 ? t.ring : f.ring;
    });
    this.draw();
  }
  draw() {
    if (window.GLON) return;
    const x = this.x; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, this.W, this.H);
    this.P.forEach(p => {
      if (p.a < .01 || p.r < .2) return;
      x.globalAlpha = p.a; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832);
      const col = `rgb(${p.c[0] | 0},${p.c[1] | 0},${p.c[2] | 0})`;
      if (p.ring) { x.lineWidth = Math.max(1.5, p.r * .28); x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); }
    });
    x.globalAlpha = 1;
  }
  start() { if (this.run) return; this.run = true; const loop = () => { if (!this.run) return; this.tick ? this.tick() : this.frame(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  stop() { this.run = false; }
}
window.Field = Field;

/* ---------- capítulos (portadas) ---------- */
scene('op', { perEl: el => ({ beats: [{ t: el.dataset.t, note: el.dataset.note }] }) });

/* ---------- apertura ---------- */
scene('intro', {
  beats: [
    { t: '¿Qué está sucediendo con Asadito de Mar?', note: 'Todo lo que vamos a ver termina el 31 de octubre de 2026: lo que pasó después no está en este análisis. Es un diagnóstico de demanda: entender por qué no llega gente suficiente. Costos y estado de resultados quedaron fuera de alcance.', src: 'Diagnóstico de demanda. Corte de datos: 31 de octubre de 2026.' },
    { t: 'Dos sucursales, la misma propuesta', note: 'Las dos sucursales, solo con lo esencial: cuándo abrieron, su horario y dónde están. De lunes a miércoles y en domingo cierran a las 7; de jueves a sábado, a las 9.', src: 'Fuente: Google Maps (horarios y ubicación); primera venta registrada en el punto de venta.', data: ['Horarios_Google', 'A1:J12'] },
  ],
  init(el) {
    const L = D.LOGO, s = $('#logo', el);
    s.innerHTML = `<g class="g-asa"><path fill-rule="evenodd" d="${L.asadito}"/></g><g class="g-de"><path class="de" fill-rule="evenodd" d="${L.de}"/></g><g class="g-mar"><path fill-rule="evenodd" d="${L.mar}"/></g>`;
    const cards = [
      { n: SJ, c: C.az, img: 'pescado_zarandeado', rows: [['Abrió', '7 de noviembre de 2025'], ['Horario', 'Lunes a miércoles y domingo, 12 a 7 pm. Jueves a sábado, 12 a 9 pm'], ['Ubicación', 'Plaza Escenaria, Av. San Jerónimo 263, CDMX']] },
      { n: SA, c: C.cb, img: 'tostada_atun', rows: [['Abrió', '26 de diciembre de 2025'], ['Horario', 'Lunes a miércoles y domingo, 1 a 7 pm. Jueves a sábado, 1 a 9 pm'], ['Ubicación', 'Plaza Samara, Cto. Centro Comercial 16, Naucalpan']] }];
    $('#sucursales', el).innerHTML = cards.map(c => `<div class="card suc-card"><div class="photo"><img src="img/${c.img}.webp" alt=""></div><div><h3 class="t3" style="font-size:clamp(24px,2.2vw,34px);margin-bottom:12px;color:${c.c}">${c.n}</h3><dl>${c.rows.map(r => `<div><dt style="color:${c.c}">${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl></div></div>`).join('');
  },
  go(k, prev, el) {
    if (k === 0) gsap.fromTo($$('#logo g', el), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: .18, ease: 'expo.out', delay: .1 });
    if (k === 1) gsap.fromTo($$('.suc-card', el), { autoAlpha: 0, y: 50, rotate: i => i ? 1.5 : -1.5 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 1.2, stagger: .15, ease: 'expo.out', delay: .2 });
  },
});

/* ---------- la meta: 3,000 personas que se vuelven 99 ---------- */
let metaF;
function metaLayout(k) {
  if (!metaF) return;
  const W = metaF.W, Hh = metaF.H, AZ = H.hex(C.az), CB = H.hex(C.cb), CI = H.hex('#9FB3E8');
  if (k < 1) return metaF.morph(p => ({ a: 0, r: 0 }), { dur: .5 });
  if (k === 1) {
    const cols = 75, rows = 40, cell = Math.min(W / cols, Hh / rows), ox = (W - cell * cols) / 2, oy = (Hh - cell * rows) / 2;
    metaF.morph((p, i) => ({ x: ox + (i % cols + .5) * cell, y: oy + (Math.floor(i / cols) + .5) * cell, r: cell * .34, a: .9, c: i < 99 ? AZ : CI, ring: 0 }),
      { dur: 1.5, spread: .8, delay: (p, i) => (Math.floor(i / 75) / 40) * .8 });
  } else {
    const cols = 11, rows = 9, cell = Math.min(W / cols, Hh / rows), ox = (W - cell * cols) / 2, oy = (Hh - cell * rows) / 2;
    const pos = i => ({ x: ox + (i % cols + .5) * cell, y: oy + (Math.floor(i / cols) + .5) * cell });
    metaF.morph((p, i) => {
      if (i < 99) return { ...pos(i), r: cell * .36, a: 1, c: k === 3 && i >= 66 ? CB : AZ, ring: k === 3 && i >= 66 ? 1 : 0 };
      return { ...pos(i % 99), r: 0, a: 0, c: AZ, ring: 0 };
    }, { dur: 1.7, spread: k === 2 ? .5 : .4, delay: (p, i) => k === 3 ? (i >= 66 && i < 99 ? (i - 66) / 33 * .4 : 0) : Math.random() * .5 });
  }
}
scene('meta', {
  beats: [
    { t: 'Por qué existe el proyecto', note: 'Por qué existe el proyecto: ninguna sucursal ha llegado a su punto de equilibrio. Antes de decidir, nos preguntamos de qué tipo de problema se trata: concepto, alcance, precio, a quién le hablamos o que la gente no regresa.', src: 'Fuente: documento interno del equipo de Marketing (meta y punto de equilibrio).', data: ['8_Historia', 'A5:H8'] },
    { cam: { sel: '#metaField', yaw: -11, pitch: 4 }, t: '3,000 comensales al mes', note: 'La meta son 3,000 comensales al mes en cada sucursal. Cada punto es una persona.', src: 'Fuente: documento interno del equipo de Marketing.', data: ['8_Historia', 'A5:H8'] },
    { cam: { sel: '#metaField', yaw: -11, pitch: 4 }, t: '99 personas por día', note: 'Repartido en el mes, son unas 99 personas al día, todos los días, de lunes a domingo: 3,000 entre 30.4 días.', src: '3,000 / 30.4 días = 98.7 personas por día.', data: ['8_Historia', 'A5:H8'] },
    { cam: { sel: '#metaField', yaw: -11, pitch: 4 }, t: 'Unas 33 personas al día', note: 'El equipo de Marketing estimaba que, en promedio, faltaban unas 33 personas diarias en cada sucursal. Ahora vamos a ver de dónde sale esa diferencia.', src: 'Fuente: documento interno del equipo de Marketing.', data: ['8_Historia', 'A5:H8'] },
  ],
  init(el) { metaF = new Field($('#metaField canvas', el)); metaF.add(3000, i => ({ x: Math.random() * metaF.W, y: Math.random() * metaF.H, r: 0, a: 0 })); },
  resize(el, k) { metaF.resize(); metaF.k = -9; this.go(k, null, el); },
  go(k) { if (metaF.k === k) return; metaF.k = k; metaLayout(k); },
});

/* ---------- cómo vendemos ---------- */
const V = {};
function buildVentas(el) {
  const box = $('#chVentas', el), { s, W, H: Hh } = H.mk(box);
  const L = 46, R = 10, T = 16, B = 30, pw = W - L - R, ph = Hh - T - B, n = 12;
  const X = i => L + pw * (i + .5) / n;
  const gV = U.svg('g', {}, s), gC = U.svg('g', {}, s), gA = U.svg('g', {}, s);
  // eje de meses
  D.meses.forEach((m, i) => H.t(gA, X(i), Hh - 8, m, { anchor: 'middle', fill: C.mu, size: 12 }));
  // venta: líneas
  const YV = v => T + ph * (1 - v / 1.6);
  [0, .4, .8, 1.2, 1.6].forEach(v => { U.svg('line', { x1: L, x2: W - R, y1: YV(v), y2: YV(v), stroke: C.li }, gV); H.t(gV, L - 8, YV(v) + 4, '$' + v.toFixed(1) + ' M', { anchor: 'end', fill: C.mu, size: 11 }); });
  V.lines = [SJ, SA].map((suc, k) => {
    const pts = D.venta_mes[suc].map((v, i) => v == null ? null : [X(i), YV(v), v]).filter(Boolean);
    const p = U.svg('path', { d: 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'), fill: 'none', stroke: k ? C.cb : C.az, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gV);
    const dots = pts.map(q => { const g = U.svg('g', {}, gV); U.svg('circle', { cx: q[0], cy: q[1], r: 5, fill: k ? C.cb : C.az }, g); const tt = H.t(g, q[0], q[1] - 12, '$' + q[2].toFixed(2), { anchor: 'middle', size: 11, fill: k ? C.cb : C.az, bold: true }); tt.style.opacity = 0; g.onmouseenter = () => tt.style.opacity = 1; g.onmouseleave = () => tt.style.opacity = 0; return g; });
    return { p, dots };
  });
  // comensales: barras
  const YC = v => T + ph * (1 - v / 3200), bw = pw / n * .34;
  V.meta = U.svg('line', { x1: L, x2: W - R, y1: YC(3000), y2: YC(3000), stroke: C.ti, 'stroke-dasharray': '6 5', 'stroke-width': 1.4, class: 'm3w' }, gC);
  V.metaT = H.t(gC, W - R, YC(3000) - 8, 'meta 3,000', { anchor: 'end', size: 12, bold: true });
  V.bars = [];
  [SJ, SA].forEach((suc, k) => D.comensales_mes[suc].forEach((v, i) => {
    if (v == null) return;
    const x = X(i) + (k ? 2 : -bw - 2), part = suc === SA && i === 1;
    const r = U.svg('rect', { x, y: YC(0), width: bw, height: 0, rx: 3, fill: part ? C.cb2 : (k ? C.cb : C.az), class: 'm3' }, gC);
    r._y = YC(v); r._h = YC(0) - YC(v);
    const best = (suc === SJ && i === 6) || (suc === SA && i === 8);
    if (best) { r._lab = H.t(gC, x + bw / 2, YC(v) - 8, U.fmt(v), { anchor: 'middle', size: 12, bold: true, fill: k ? C.cb : C.az }); r._lab.style.opacity = 0; }
    V.bars.push(r);
  }));
  V.gV = gV; V.gC = gC;
}
function ventasState(k, instant) {
  const d = instant ? 0 : 1;
  if (k <= 0) {
    gsap.to(V.gC, { autoAlpha: 0, duration: .4 * d }); gsap.to(V.gV, { autoAlpha: 1, duration: .5 * d });
    V.lines.forEach((l, i) => { const len = l.p.getTotalLength(); gsap.fromTo(l.p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2 * d, delay: .3 * d + i * .35 * d, ease: 'power2.inOut' }); gsap.fromTo(l.dots, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: .5 * d, stagger: .1 * d, delay: .5 * d + i * .35 * d, ease: 'back.out(3)' }); });
    gsap.to('#vLegMeta', { opacity: 0, duration: .3 });
  } else if (k === 1) {
    gsap.to(V.gV, { autoAlpha: 0, duration: .5 * d }); gsap.set(V.gC, { autoAlpha: 1 });
    V.bars.forEach((r, i) => { gsap.fromTo(r, { attr: { y: r._y + r._h, height: 0 } }, { attr: { y: r._y, height: r._h }, duration: 1.1 * d, delay: (.2 + (i % 12) * .05) * d, ease: 'expo.out' }); if (r._lab) gsap.fromTo(r._lab, { opacity: 0 }, { opacity: 1, delay: 1 * d }); });
    gsap.fromTo([V.meta, V.metaT], { opacity: 0 }, { opacity: 1, duration: .6 * d, delay: .9 * d });
    gsap.to('#vLegMeta', { opacity: 1, duration: .5 });
  }
}
function buildTops(el) {
  const tops = { [SJ]: [['Pescado a la talla', 224, 'pescado_talla'], ['Tostada de atún', 204, 'tostada_atun'], ['Coctel Acapulco', 173, 'coctel_acapulco']],
    [SA]: [['Terrina de lechón', 276, null], ['Pescado zarandeado', 225, 'pescado_zarandeado'], ['Pescado a la talla', 210, 'pescado_talla']] };
  $('#tops', el).innerHTML = `<p class="kick" style="margin-bottom:1.4vh">Después del Menú Ejecutivo, el top 3 de cada sucursal (venta con IVA, abril a septiembre)</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:3vw">` +
    [SJ, SA].map((s, k) => `<div><h3 class="t3" style="color:${k ? C.cb : C.az};margin-bottom:1.2vh">${s}</h3><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1vw">` +
      tops[s].map((t, i) => `<div class="top"><div class="photo" style="aspect-ratio:4/3;position:relative">${t[2] ? `<img src="img/${t[2]}.webp" alt="">` : `<div style="position:absolute;inset:0;display:grid;place-items:center;color:${C.az};font-size:12px;text-align:center;padding:10px">Sin foto en la biblioteca</div>`}<span style="position:absolute;left:8px;top:8px;width:28px;height:28px;border-radius:50%;background:${k ? C.cb : C.az};color:#fff;display:grid;place-items:center;font:15px var(--serif)">${i + 1}</span></div><p style="font-weight:600;font-size:14px;margin-top:8px;line-height:1.2">${t[0]}</p><p class="num" style="font-size:clamp(20px,1.8vw,28px);color:${k ? C.cb : C.az}">$${t[1]}k</p></div>`).join('') + `</div></div>`).join('') + `</div>`;
}
function buildHeat(el) {
  const box = $('#heat', el); box.innerHTML = '';
  [SJ, SA].forEach((suc, k) => {
    const rows = D.heat[suc], mx = Math.max(...rows.flat());
    const w = U.el('div', '', `<h3 class="t3" style="color:${k ? C.cb : C.az};margin-bottom:8px">${suc}</h3>`, box);
    const g = U.el('div', 'heat', '', w); g.style.gridTemplateColumns = '34px repeat(10, minmax(0,1fr))';
    const base = H.hex(C.hu), top = H.hex(k ? C.cb : C.az);
    rows.forEach((r, i) => { U.el('span', 'lab', D.dias[i], g); r.forEach(v => { const q = Math.pow(v / mx, .85); const c = base.map((b, j) => Math.round(b + (top[j] - b) * q)); const cell = U.el('i', '', '', g); cell.style.background = `rgb(${c})`; cell.title = ''; }); });
    U.el('span', 'lab', '', g); D.horas.forEach(h => U.el('span', 'lab', h > 12 ? h - 12 : h, g));
  });
}
scene('ventas', {
  beats: [
    { t: 'Cada sucursal vende alrededor de $1.1 millones al mes', note: 'Radiografía comercial. Promedio de abril a octubre: San Jerónimo $1.11 millones al mes con ticket de $590; Satélite $1.09 millones con ticket de $543. Todo sin IVA y sin las ventas internas a CEDIS. Satélite sí vendió en junio: $1.26 millones sin IVA según ElCheff.', src: 'Fuente: documento interno del equipo de Marketing (dic-sep), Simphony (SJ octubre), ElCheff entre 1.16 (Satélite junio y octubre).', data: ['8_Historia', 'A33:H49'] },
    { cam: { sel: '#chVentas', yaw: 10, pitch: -5 }, t: 'El año, mes por mes', note: 'El año mes por mes. San Jerónimo tuvo su mejor mes en mayo (2,481) y Satélite en julio (2,339). Ningún mes llegó a 3,000. Octubre sale del punto de venta. La intención aquí es dar contexto, no alarmar.', src: 'Fuente: documento interno del equipo de Marketing (dic-sep), punto de venta (octubre), OpenTable (SJ noviembre).', data: ['8_Historia', 'A11:H23'] },
    { t: 'Lo más vendido: el Menú Ejecutivo', note: 'Lo primero: el Menú Ejecutivo es lo más vendido en las dos sucursales. Lo pide 30% de las personas en San Jerónimo y 34% en Satélite de lunes a jueves.', src: 'Fuente: ElCheff, pestaña Productos (venta en pesos con IVA, abril a septiembre).', data: ['Productos', 'A1:J40'] },
    { t: 'El top 3 de cada sucursal', note: 'Después, San Jerónimo es casi todo mar: pescado a la talla, tostada de atún y coctel Acapulco. En Satélite, el primer lugar después del Menú Ejecutivo es la terrina de lechón.', src: 'Fuente: ElCheff, pestaña Productos (venta con IVA, abril a septiembre). La terrina de lechón no tiene foto en la biblioteca.', data: ['Productos', 'A1:J40'] },
    { cam: { sel: '#heat', yaw: -8, pitch: 3 }, t: 'Cuándo llega la gente', note: 'Cuándo llega la gente. El pico es la comida, de 2 a 5, sobre todo sábado y domingo. De cada 100 personas de la semana, 61 llegan de viernes a domingo en San Jerónimo y 69 en Satélite. De lunes a jueves, de cada 100 pesos, 12 entran después de las 6 en San Jerónimo y 18 en Satélite.', src: 'Fuente: ElCheff por hora (apertura a octubre); personas por día abr-oct en 8_Historia fila 63; venta después de 6 pm, fila 118.', data: ['Hora_x_Dia', 'A4:S18'] },
  ],
  init(el) { buildVentas(el); buildTops(el); buildHeat(el); gsap.set(V.gC, { autoAlpha: 0 }); },
  resize(el, k) { buildVentas(el); gsap.set(V.gC, { autoAlpha: 0 }); ventasState(k, true); },
  go(k, prev, el) {
    if (k <= 1) ventasState(k);
    if (k === 2) gsap.set($('#tops', el), { autoAlpha: 0 });
    if (k === 3) { gsap.to($('#tops', el), { autoAlpha: 1, duration: .3 }); gsap.fromTo($$('.top', el), { autoAlpha: 0, y: 40, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, stagger: .1, ease: 'expo.out' }); gsap.to($('#menuBand', el), { scale: .97, opacity: .55, duration: .6 }); }
    if (k === 2) gsap.to($('#menuBand', el), { scale: 1, opacity: 1, duration: .6 });
    if (k === 4) gsap.fromTo($$('#heat i', el), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'back.out(2)', stagger: { each: .006, from: 'start' }, delay: .3 });
  },
});

/* ---------- a quién le hablamos ---------- */
function personaPos(k, el, instant) {
  const m = $('#pMiguel', el), e = $('#pEnrique', el), vw = innerWidth, mob = U.isM();
  const base = Math.min(vw * (mob ? .44 : .3), innerHeight * .52), big = Math.min(vw * (mob ? .5 : .38), innerHeight * (mob ? .34 : .68));
  const railw = mob ? 0 : 64, pad = Math.max(20, Math.min(80, vw * .05));
  const st = {
    0: [{ x: vw / 2 - base - vw * .02, w: base, o: 1 }, { x: vw / 2 + vw * .02, w: base, o: 1 }],
    1: [{ x: mob ? vw - big * .8 : pad, w: big, o: mob ? .25 : 1 }, { x: vw + 40, w: base, o: 0 }],
    2: [{ x: -big - 40, w: base, o: 0 }, { x: mob ? vw - big * .8 : vw - railw - pad - big, w: big, o: mob ? .25 : 1 }],
  }[Math.max(0, k || 0)];
  [m, e].forEach((img, i) => gsap.to(img, { x: st[i].x, width: st[i].w, opacity: st[i].o, duration: instant ? 0 : 1.4, ease: 'power3.inOut' }));
}
scene('persona', {
  beats: [
    { t: 'Dos personas, dos ocasiones', note: 'Para Asadito se pensó en dos personas: Miguel, la comida de entre semana, y Enrique, el fin de semana en familia.', src: 'Fuente: documento «Buyer persona Grupo Zeru». Ilustraciones propias.' },
    { t: 'Miguel Mendoza, 36 años', note: 'Miguel Mendoza, 36 años, coordinador senior en una empresa de telecomunicaciones; licenciado en Administración, nivel ABC+, casado y con hijos pequeños. Su lema: «Menos juntas. Más comida.» Busca algo práctico y fresco en horario de oficina, cerca, sin pretensiones, y le gusta terminar la jornada con una comida ligera y un trago.', src: 'Fuente: documento «Buyer persona Grupo Zeru» e intro del proyecto.' },
    { t: 'Enrique Campo, 48 años', note: 'Enrique Campo, 48 años, director financiero en una empresa de bienes raíces, contador público, ABC+, casado y con hijos adolescentes. Busca un lugar familiar y confiable, calidad y frescura, sobremesas largas y un menú variado y abundante. Es el cliente del fin de semana.', src: 'Fuente: documento «Buyer persona Grupo Zeru».' },
  ],
  init(el) { $$('.pimg', el).forEach(i => gsap.set(i, { left: 0, x: innerWidth / 2 })); personaPos(0, el, true); },
  resize(el, k) { personaPos(k, el, true); },
  go(k, prev, el) { personaPos(k, el); },
});

/* ---------- el mercado ---------- */
function buildMkt(el) {
  const box = $('#mkt', el); box.innerHTML = '';
  const wrap = U.el('div', '', '', box); wrap.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2vw;height:100%';
  // 1 afluencia
  const p1 = U.el('div', 'card mk col', `<p class="kick" style="color:var(--muted)">Va menos gente</p><div style="flex:1;display:flex;gap:16%;align-items:flex-start;justify-content:center;padding-top:10px">
    <div class="col" style="align-items:center;gap:6px;width:36%"><div class="arr" data-h="38" style="width:46%;background:${C.az}"></div><span class="num" style="font-size:clamp(26px,2.4vw,40px);color:${C.az}">-3.9%</span><span class="small" style="text-align:center">todos los restaurantes</span></div>
    <div class="col" style="align-items:center;gap:6px;width:36%"><div class="arr" data-h="80" style="width:46%;background:${C.ti}"></div><span class="num" style="font-size:clamp(26px,2.4vw,40px)">-8.8%</span><span class="small" style="text-align:center">cheque alto, Valle de México</span></div></div>
    <p class="small">Afluencia de abril y mayo de 2026 contra 2025 (ISCAM, fuente secundaria).</p>`, wrap);
  // 2 mesas
  const p2 = U.el('div', 'card mk col', `<p class="kick" style="color:var(--muted)">Restaurantes a medio llenar</p><div class="mesas" style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:auto;width:76%"></div><p><span class="num" style="font-size:clamp(26px,2.4vw,40px);color:${C.az}">55 de cada 100</span></p><p class="small">restaurantes operaron con menos de la mitad de sus mesas ocupadas en julio de 2026 (CANIRAC).</p>`, wrap);
  const ms = $('.mesas', p2); for (let i = 0; i < 20; i++) { const d = U.el('i', 'm3s', '', ms); d.style.cssText = `display:block;aspect-ratio:1;border-radius:50%;background:${i < 11 ? C.az : C.li}`; }
  // 3 ticket
  const p3 = U.el('div', 'card mk col', `<p class="kick" style="color:var(--muted)">Cuánto gasta cada cliente</p><div class="scale" style="position:relative;height:120px;margin:28px 6px 10px"></div><p>Asadito, como Casual Dining de mariscos, cobra arriba del rango más común. En un año en que la gente gasta con cuidado, el valor percibido pesa más.</p><p class="small">Consumo por cliente, julio 2026 (CANIRAC). Asadito: ticket sin IVA abril a octubre. Gasto en restaurantes: 6.7 puntos abajo de enero 2025 (BBVA).</p>`, wrap);
  const sc = $('.scale', p3), X = v => v / 650 * 100;
  sc.innerHTML = `<div style="position:absolute;left:0;right:0;top:60px;height:6px;border-radius:3px;background:${C.li}"></div>
   <div class="rng" style="position:absolute;left:${X(200)}%;width:${X(400) - X(200)}%;top:52px;height:22px;border-radius:6px;background:${C.ci}"></div>
   <div style="position:absolute;left:${X(200)}%;width:${X(400) - X(200)}%;top:80px;text-align:center;font-size:12px;color:${C.mu}">mercado<br>$200 a $400</div>
   <div class="pin" style="position:absolute;left:calc(${X(543)}% - 13px);top:50px"><div style="width:26px;height:26px;border-radius:50%;background:${C.cb};border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.2)"></div><div style="position:absolute;bottom:34px;right:-4px;white-space:nowrap;font:600 13px var(--sans);color:${C.cb}">Satélite $543</div></div>
   <div class="pin" style="position:absolute;left:calc(${X(590)}% - 13px);top:50px"><div style="width:26px;height:26px;border-radius:50%;background:${C.az};border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.2)"></div><div style="position:absolute;top:34px;right:-4px;white-space:nowrap;font:600 13px var(--sans);color:${C.az}">San Jerónimo $590</div></div>`;
  // frente al mercado
  const vs = $('#vsMkt', el);
  const blocks = [
    { h: 'Venta de la semana de viernes a domingo', s: 'Womply vía FSR Magazine (36,000 restaurantes, 2019)', rows: [['Mercado', 54], ['San Jerónimo', 64], ['Satélite', 69]], max: 80, f: v => v + '%', r: 'Asadito concentra más el fin de semana que el promedio' },
    { h: 'Clientes nuevos que regresan en 30 días', s: 'Bloom Intelligence: 12.7% de quienes llegan caminando regresa; 36% de esos, en 30 días', rows: [['Mercado', 4.6], ['San Jerónimo', 4.4], ['Satélite', 5.6]], max: 8, f: v => v.toFixed(1) + '%', r: 'Asadito está en el rango del mercado' },
    { h: 'Clientes nuevos que regresan sin programa de lealtad', s: 'Toast, Q1 2026 (EE. UU.)', rows: [['Mercado', 7.0], ['San Jerónimo', 5.1], ['Satélite', 7.2]], max: 10, f: v => v.toFixed(1) + '%', r: 'Con programa de lealtad, el mercado llega a casi 30%' }];
  vs.innerHTML = blocks.map(b => `<div class="card col vsb" style="gap:10px"><h3 class="t3">${b.h}</h3><p class="small">${b.s}</p><div class="col" style="gap:10px;flex:1;justify-content:center">${b.rows.map((r, i) => `<div><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${r[0]}</span><b style="color:${[C.mu, C.az, C.cb][i]}">${b.f(r[1])}</b></div><div style="height:12px;border-radius:6px;background:${C.hu};margin-top:4px"><div class="vf m3" style="height:100%;border-radius:6px;width:${r[1] / b.max * 100}%;background:${[C.ar, C.az, C.cb][i]};transform-origin:0 50%"></div></div></div>`).join('')}</div><p style="color:${C.az};font-family:var(--serif);font-size:clamp(17px,1.4vw,21px);line-height:1.2">${b.r}</p></div>`).join('');
}
scene('mercado', {
  beats: [
    { t: 'El mercado en 2026: va menos gente', note: 'El mercado en 2026. Va menos gente: la afluencia cayó 3.9% en abril y mayo, y casi 9% en los restaurantes de cheque alto del Valle de México.', src: 'Fuente: ISCAM vía LinkedIn (fuente secundaria).', data: ['8_Historia', 'A122:H131'] },
    { t: 'Restaurantes a medio llenar', note: 'Más de la mitad de los restaurantes operó con menos de la mitad de sus mesas ocupadas en julio.', src: 'Fuente: CANIRAC vía El CEO (julio 2026).', data: ['8_Historia', 'A122:H131'] },
    { t: 'Cuánto gasta cada cliente', note: 'El consumo más común por cliente está entre 200 y 400 pesos. Asadito, como Casual Dining de mariscos, está arriba de ese rango: 590 en San Jerónimo y 543 en Satélite.', src: 'Fuentes: CANIRAC (julio 2026); BBVA Research (14-may-2026).', data: ['8_Historia', 'A122:H131'] },
    { t: 'Asadito frente al mercado', note: 'Comparación lado a lado solo donde la medida se parece. Asadito concentra más venta de viernes a domingo que los restaurantes del estudio de Womply: 64 y 69 contra 54. A 30 días regresa 4.4% de los clientes nuevos en San Jerónimo y 5.6% en Satélite, en el rango del mercado. Sin programa de lealtad el mercado está en 7%; con programa, casi 30%.', src: 'Fuentes: Toast (Q1 2026), Bloom Intelligence (jun 2026), Womply (2019). Asadito: 8_Historia, filas 98 y 123-126.', data: ['8_Historia', 'A122:H131'] },
  ],
  init(el) { buildMkt(el); },
  resize(el, k) { buildMkt(el); this.go(k, null, el, true); },
  go(k, prev, el, instant) {
    const cards = $$('.mk', el);
    if (k >= 0 && k <= 2) {
      cards.forEach((c, i) => gsap.to(c, { autoAlpha: U.isM() ? (i === k ? 1 : 0) : (i <= k ? 1 : 0), y: i <= k ? 0 : 30, scale: i === k ? 1 : .97, filter: i === k || i > k ? 'none' : 'saturate(.5)', duration: instant ? 0 : .9, ease: 'expo.out' }));
      if (k === 0) gsap.fromTo($$('.arr', el), { height: 0 }, { height: (i, t) => t.dataset.h * 1.6 + 'px', duration: 1.4, stagger: .2, ease: 'expo.out', delay: .3 });
      if (k === 1) gsap.fromTo($$('.mesas i', el), { scale: 0 }, { scale: 1, duration: .5, stagger: .04, ease: 'back.out(2.5)', delay: .2 });
      if (k === 2) { gsap.fromTo($('.rng', el), { scaleX: 0 }, { scaleX: 1, duration: .9, ease: 'expo.out', delay: .2 }); gsap.fromTo($$('.pin', el), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, stagger: .2, ease: 'bounce.out', delay: .6 }); }
    }
    if (k === 3) gsap.fromTo($$('.vf', el), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: .07, ease: 'expo.out', delay: .4 });
  },
});

/* ---------- método ---------- */
function buildFuentes(el) {
  const box = $('#fuentes', el), { s, W, H: Hh } = H.mk(box);
  const cx = W / 2, cy = Hh / 2, R = Math.min(W, Hh) * .4;
  const F = [['Documento interno del equipo de Marketing', 'Meta, ventas, comensales y acciones'], ['ElCheff', 'Venta por día, hora y platillo'], ['Simphony', 'San Jerónimo desde octubre'], ['OpenTable', 'Reservas hasta agosto'], ['SevenRooms', 'Clientes y mesas desde agosto'], ['Google Business y Uber Eats', 'Calificaciones y opiniones'], ['Encuesta de la agencia', '167 respuestas en mesa'], ['Meta Business Suite', 'Pauta y redes'], ['Lealtad «Asadito Crew»', 'Registro a mano'], ['INEGI DENUE', 'Empleadores cercanos'], ['Google Places', 'Competencia y oficinas'], ['Estudios públicos', 'CANIRAC, Toast, Bloom, BBVA, ISCAM, ANPEC']];
  const gl = U.svg('g', {}, s), gn = U.svg('g', {}, s);
  V.fNodes = F.map((f, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / F.length, x = cx + R * Math.cos(a), y = cy + R * .92 * Math.sin(a);
    const ln = U.svg('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: '#9FB3E8', 'stroke-width': 1 }, gl);
    const g = U.svg('g', {}, gn); U.svg('circle', { cx: x, cy: y, r: 5, fill: C.az }, g);
    const right = Math.cos(a) > .2, left = Math.cos(a) < -.2, anchor = right ? 'start' : left ? 'end' : 'middle', dx = right ? 10 : left ? -10 : 0, dy = Math.sin(a) < -.5 ? -22 : Math.sin(a) > .5 ? 18 : -2;
    H.t(g, x + dx, y + dy, f[0], { anchor, size: 12.5, bold: true, fill: C.az }); H.t(g, x + dx, y + dy + 15, f[1], { anchor, size: 11, fill: C.mu });
    return { ln, g };
  });
  const c = U.svg('g', {}, s); U.svg('circle', { cx, cy, r: Math.min(W, Hh) * .14, fill: C.az }, c);
  H.t(c, cx, cy - 4, 'Excel v14', { anchor: 'middle', size: 22, fill: '#fff', serif: true }); H.t(c, cx, cy + 18, '65 pestañas con fórmulas', { anchor: 'middle', size: 11, fill: C.ci });
  V.fCenter = c;
}
scene('metodo', {
  beats: [
    { t: 'De dónde sale cada número', note: 'Todas las cifras viven en un solo Excel (v14) con fórmulas, para que cualquiera pueda revisar de dónde sale cada número. Doce fuentes. Costos y estado de resultados quedaron fuera de alcance, como se acordó el 11 de noviembre.', src: 'Inventario completo en Excel v14, pestaña Inventario_Fuentes.', data: ['Inventario_Fuentes', 'A1:H45'] },
    { t: 'Le pedimos a una computadora que buscara patrones', note: 'Para revisar las teorías usamos un modelo de machine learning muy simple, un bosque aleatorio. Encuentra relaciones, no prueba causas. Con lo que sabemos de un día, lo que más le sirvió para saber cuántas personas llegan fue el día de la semana: 79 de cada 100 partes. Con la primera visita no pudo saber quién va a regresar: le atinó menos que una moneda. No hay un tipo de cliente que regrese más; el bajo regreso es parejo. Este modelo no cambia ninguna cifra.', src: 'Modelo propio sobre Ventas_Diario, Simphony_Oct_SJ, Clientes_SevenRooms y SevenRooms_Registros. Validación cruzada de 5 partes (R² 0.57; AUC 0.33).', data: ['Ventas_Diario', 'A4:N660'] },
  ],
  init(el) { buildFuentes(el); H.hbars($('#mlBars', el), [{ lab: 'Día de la semana', v: 79, txt: '79' }, { lab: 'Mes', v: 12, txt: '12', c: '#9FB3E8' }, { lab: 'Sucursal', v: 6, txt: '6', c: '#9FB3E8' }, { lab: 'Quincena', v: 3, txt: '3', c: '#9FB3E8' }], { max: 100, room: .9 }); },
  resize(el, k) { buildFuentes(el); },
  go(k, prev, el) {
    if (k === 0) { gsap.fromTo(V.fCenter, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 1, ease: 'back.out(1.6)' }); V.fNodes.forEach((n, i) => { gsap.fromTo(n.ln, { opacity: 0 }, { opacity: 1, duration: .5, delay: .4 + i * .07 }); gsap.fromTo(n.g, { opacity: 0, scale: .6, transformOrigin: 'center' }, { opacity: 1, scale: 1, duration: .7, delay: .5 + i * .07, ease: 'back.out(2)' }); }); }
    if (k === 1) { H.growH($('#mlBars', el), .5); gsap.fromTo('#coin', { rotateY: 0 }, { rotateY: 720, duration: 1.6, ease: 'power3.out', delay: .6 }); }
  },
});

/* ---------- las seis piezas ---------- */
const PZ = window.PZ = [['1', 'La meta y el flujo de la semana'], ['2', 'La competencia'], ['3', 'Buyer persona contra cliente real'], ['4', 'El regreso'], ['5', 'La voz del cliente'], ['6', 'Alcance y ocasiones']];
function buildWheel(el) {
  const box = $('#wheel', el), { s, W, H: Hh } = H.mk(box);
  const cx = W / 2, cy = Hh / 2, R = Math.min(W, Hh) * (U.isM() ? .28 : .36), r = Math.min(W, Hh) * (U.isM() ? .08 : .1);
  V.wh = PZ.map((p, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const g = U.svg('g', { class: 'wp' }, s);
    U.svg('circle', { cx: x, cy: y, r, fill: 'rgba(255,255,255,.1)', stroke: 'rgba(255,255,255,.5)' }, g);
    H.t(g, x, y + 8, p[0], { anchor: 'middle', size: r * .8, fill: '#fff', serif: true });
    const right = Math.cos(a) > .3, left = Math.cos(a) < -.3;
    const words = p[1].split(' '); const mid = Math.ceil(words.length / 2);
    const lx = x + (right ? r + 12 : left ? -r - 12 : 0), ly = y + (Math.sin(a) < -.5 ? -r - 26 : Math.sin(a) > .5 ? r + 22 : -4);
    H.t(g, lx, ly, words.slice(0, mid).join(' '), { anchor: right ? 'start' : left ? 'end' : 'middle', size: 13.5, fill: '#fff', bold: true });
    H.t(g, lx, ly + 17, words.slice(mid).join(' '), { anchor: right ? 'start' : left ? 'end' : 'middle', size: 13.5, fill: '#fff', bold: true });
    return g;
  });
  const c = U.svg('g', {}, s);
  H.t(c, cx, cy - 6, '¿Por qué no llegamos', { anchor: 'middle', size: 22, fill: '#fff', serif: true }); H.t(c, cx, cy + 20, 'a 99 al día?', { anchor: 'middle', size: 22, fill: '#fff', serif: true });
  V.whc = c;
}
scene('piezas', {
  beats: [{ t: 'Las seis piezas', note: 'Las seis piezas, con el mismo peso. Cada una contesta una parte de la pregunta: por qué no llegamos a 99 personas al día. Las vamos a recorrer una por una y al final las juntamos.', src: 'Detalle de cada pieza en el Excel, pestaña Las_Piezas.', data: ['Las_Piezas', 'A1:G20'] }],
  init(el) { buildWheel(el); },
  resize(el) { buildWheel(el); },
  go(k) { if (k === 0) { gsap.fromTo(V.wh, { opacity: 0, scale: .3, transformOrigin: '50% 50%', rotate: -30 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.2, stagger: .12, ease: 'expo.out', delay: .3 }); gsap.fromTo(V.whc, { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.2 }); } },
});
})();
