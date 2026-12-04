/* Parte I: contexto del proyecto (diapositivas 1 a 15 del artefacto). */
import { D, SJ, SA, C, $, $$, h, svg, page, reveal, show, hide, count, countAll, drawPaths, Field, rgb, vbars, growBars, fmt, isM, REDUCE } from './paper.js';
import * as W from './world.js';
const { T, V3 } = { T: W.T, V3: W.V3 };

const LOB = '../img/lobster2d.svg';
const tpl = (p, html) => { p.innerHTML = html; return p; };
const basic = (html, cls = '', after) => () => { const p = tpl(page(cls), html); return { el: p, enter() { reveal(p); countAll(p, .4); after && after(p); } }; };

/* ============ 1. Portada ============ */
const s1 = {
  n: 1, ch: 'Apertura', mode: '2d', title: '¿Qué está sucediendo con Asadito de Mar?',
  steps: [{ note: 'Todo lo que vamos a ver termina el 31 de octubre de 2026: lo que pasó después no está en este análisis. Es un diagnóstico de demanda: entender por qué no llega gente suficiente. Costos y estado de resultados quedaron fuera de alcance.', src: 'Diagnóstico de demanda para Dirección. Corte de datos: 31 de octubre de 2026.' }],
  build() {
    const p = tpl(page('cover'), `
      <div class="cv-txt">
        <p class="rv tag">Diagnóstico de demanda para Dirección</p>
        <h1 class="rv cv-h">¿Qué está sucediendo con Asadito de Mar?</h1>
        <p class="rv lede">Datos al 31 de octubre de 2026.<br>Grupo Zeru, Marketing. 2 de diciembre de 2026.</p>
      </div>
      <img class="cv-lob" src="${LOB}" alt="">`);
    return { el: p, enter() {
      reveal(p, .2);
      const l = $('.cv-lob', p);
      if (!REDUCE) { gsap.fromTo(l, { clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, delay: .5, ease: 'power3.inOut' }); gsap.to(l, { y: -10, rotate: -1.5, duration: 4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.3 }); }
    }, leave() { gsap.killTweensOf($('.cv-lob', p)); } };
  },
};

/* ============ 2. Agenda ============ */
const PARTS = [['I', 'Contexto', 'Proyecto, ventas, buyer persona, fuentes y mercado.'], ['II', 'Las seis piezas', 'Lo que dicen los datos.'], ['III', 'El problema a profundidad', 'Una vez que vimos de dónde viene, lo exploramos a fondo.'], ['IV', 'Qué sigue', 'Los próximos pasos y cómo se vería a largo plazo. En esta etapa no se toma ninguna solución.']];
const s2 = {
  n: 2, ch: 'Apertura', mode: '2d', title: 'Cuatro partes, una pregunta',
  steps: [{ note: 'Cuatro partes para contestar una sola pregunta. Primero el contexto, luego las seis piezas que salen de los datos, después el problema a fondo y al final qué sigue. En esta etapa no se decide ninguna solución.' }],
  build() {
    const p = tpl(page('agenda'), `
      <h1 class="rv">Cuatro partes, una pregunta</h1>
      <div class="ag">
        <i class="ag-line"></i>
        ${PARTS.map(([n, t, d]) => `<div class="ag-i"><span class="ag-dot"></span><span class="ag-n">${n}</span><b>${t}</b><p>${d}</p></div>`).join('')}
      </div>`);
    return { el: p, enter() {
      reveal(p); if (!REDUCE) gsap.fromTo($('.ag-line', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.8, delay: .3, ease: 'power2.inOut' });
      show($$('.ag-i', p), { delay: .45, stagger: .28 });
    } };
  },
};

/* ============ portada de parte ============ */
export function partSlide(n, num, title, lede, ch, note) {
  return { n, ch, mode: '2d', title: `Parte ${num}. ${title}`, steps: [{ note }], build() {
    const p = tpl(page('part'), `<div class="rv num">${num}</div><h1 class="rv">${title}</h1><p class="rv lede">${lede}</p><img class="lob" src="${LOB}" alt="">`);
    return { el: p, enter() { reveal(p, .1); const l = $('.lob', p); if (!REDUCE) { gsap.fromTo(l, { opacity: 0, x: 40, rotate: 6 }, { opacity: .95, x: 0, rotate: 0, duration: 1.6, delay: .3, ease: 'expo.out' }); gsap.to(l, { y: -12, duration: 4.5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.9 }); } }, leave() { gsap.killTweensOf($('.lob', p)); } };
  } };
}
const s3 = partSlide(3, 'I', 'Contexto del proyecto', 'De dónde partimos: la meta, las ventas, a quién le hablamos y con qué datos.', 'Contexto del proyecto', 'Primera parte: de dónde partimos. La meta, cómo vendemos, a quién le hablamos, con qué datos trabajamos y cómo se mueve el mercado.');

/* ============ 4. La meta, con 3,000 personas ============ */
const META = [
  { k: 'q', title: 'Por qué existe el proyecto', note: 'Por qué existe el proyecto: ninguna sucursal ha llegado a su punto de equilibrio. Antes de decidir, nos preguntamos de qué tipo de problema se trata: concepto, alcance, precio, a quién le hablamos o que la gente no regresa.' },
  { k: '3000', title: '3,000 comensales al mes', note: 'La meta son 3,000 comensales al mes en cada sucursal. Cada punto es una persona sentada a comer.' },
  { k: '99', title: '99 personas por día', note: 'Repartido en el mes, son unas 99 personas al día, todos los días, de lunes a domingo: 3,000 entre 30.4 días da 98.7.' },
  { k: '33', title: 'Unas 33 personas al día', note: 'El equipo de Marketing estimaba que, en promedio, faltaban unas 33 personas diarias en cada sucursal. Ahora vamos a ver de dónde sale esa diferencia.' },
];
const s4 = {
  n: 4, ch: 'Contexto del proyecto', mode: '2d', data: ['1_Meta_y_Brecha'], src: 'Fuente: documento interno del equipo de Marketing (meta y punto de equilibrio). 3,000 / 30.4 días = 98.7.',
  steps: META.map(m => ({ title: m.title, note: m.note })),
  build() {
    const p = tpl(page('meta'), `
      <div class="mt-q">
        <h1 class="rv">Este proyecto existe para entender por qué Asadito de Mar no ha llegado a su punto de equilibrio.</h1>
        <div class="qs">${['¿Es un problema de concepto?', '¿De alcance?', '¿De precio?', '¿De a quién le hablamos?', '¿O de que quien viene no regresa?'].map(q => `<span class="q">${q}</span>`).join('')}</div>
      </div>
      <div class="mt-f"><canvas class="field"></canvas></div>
      <div class="mt-t">
        <div class="mt-s" data-s="3000"><div class="big" data-n>3,000</div><p class="mid">comensales al mes en cada sucursal</p><p class="lede">Cada punto es una persona sentada a comer.</p></div>
        <div class="mt-s" data-s="99"><div class="big">99</div><p class="mid">por día, todos los días, de lunes a domingo</p><p class="lede">3,000 entre los 30.4 días de un mes promedio.</p></div>
        <div class="mt-s" data-s="33"><div class="big"><span class="pre">unas</span> 33</div><p class="mid">personas al día faltaban</p><p class="lede">Es lo que, en promedio, el equipo de Marketing estimaba que faltaba en cada sucursal.</p></div>
      </div>`);
    let F = null, cur = -1;
    const az = rgb(C.az), ar = rgb(C.ar);
    const layout = () => {
      const f = $('.mt-f', p), Wd = f.clientWidth, Hd = f.clientHeight;
      const cols = isM() ? 50 : 75, rows = 3000 / cols, sp = Math.min(Wd / (cols + 1), Hd / (rows + 1)), r = sp * .36;
      const ox = (Wd - sp * (cols - 1)) / 2, oy = (Hd - sp * (rows - 1)) / 2;
      const s99 = Math.min(Wd / 13, Hd / 10.5), ox9 = (Wd - s99 * 10) / 2, oy9 = (Hd - s99 * 8) / 2;
      return { grid: i => ({ x: ox + (i % cols) * sp, y: oy + Math.floor(i / cols) * sp, r }), g99: i => ({ x: ox9 + (i % 11) * s99, y: oy9 + Math.floor(i / 11) * s99, r: s99 * .3 }), cols };
    };
    const set = (k, dir) => {
      if (k === cur) return; const prev = cur; cur = k;
      const key = META[k].k, txt = $$('.mt-s', p);
      // texto: sale el anterior, entra el nuevo
      txt.forEach(t => { if (t.dataset.s === key) { t.style.display = 'block'; show($$('.big,.mid,.lede', t), { delay: .25 }); } else if (t.style.display === 'block') { const tt = t; gsap.to($$('.big,.mid,.lede', tt), { opacity: 0, y: -10, duration: .3, onComplete: () => tt.style.display = 'none' }); } });
      if (key === 'q') { $('.mt-q', p).style.display = ''; show([$('.mt-q h1', p), ...$$('.q', p)], { stagger: .12, delay: prev < 0 ? .2 : .3 }); gsap.to($('.mt-f', p), { opacity: 0, duration: .4 }); return; }
      if (prev === 0 || prev < 0) { const q = $('.mt-q', p); gsap.to([...$$('.q', q), $('h1', q)], { opacity: 0, y: -14, duration: .4, stagger: .03, onComplete: () => q.style.display = 'none' }); }
      gsap.to($('.mt-f', p), { opacity: 1, duration: .5 });
      if (!F) { F = new Field($('.field', p)); F.add(3000, () => ({ r: 0, a: 1, c: az })); const L = layout(); F.P.forEach((q, i) => Object.assign(q, L.grid(i), { r: 0 })); F.layout = () => apply(META[cur].k, true); }
      apply(key, false);
    };
    const apply = (key, instant) => {
      const f = $('.mt-f', p); if (F && (Math.abs(F.W - f.clientWidth) > 1 || Math.abs(F.H - f.clientHeight) > 1)) { F.layout = null; F.resize(); F.layout = () => apply(META[cur].k, true); }
      const L = layout(), o = instant ? { dur: .01 } : null;
      if (key === '3000') F.morph((q, i) => ({ ...L.grid(i), a: 1, c: az, ring: 0 }), o || { dur: 1.1, delay: (q, i) => (i % L.cols) / L.cols * .9 + Math.random() * .15, spread: 1 });
      if (key === '99') F.morph((q, i) => i < 99 ? { ...L.g99(i), a: 1, c: az, ring: 0 } : { ...L.grid(i), r: 0, a: 0 }, o || { dur: 1.5, spread: .7 });
      if (key === '33') F.morph((q, i) => i < 99 ? { ...L.g99(i), a: 1, c: i >= 66 ? ar : az, ring: i >= 66 ? 1 : 0 } : { r: 0, a: 0 }, o || { dur: .9, delay: (q, i) => i >= 66 ? (i - 66) * .02 : 0, spread: .8 });
    };
    hideAll();
    function hideAll() { $$('.mt-s', p).forEach(t => t.style.display = 'none'); gsap.set($$('.q,.mt-q h1', p), { opacity: 0 }); }
    return { el: p, enter(k) { set(k, 1); }, step(k, dir) { set(k, dir); }, leave() { F && F.kill(); } };
  },
};

/* ============ 5. Dos sucursales: un local con flechas ============ */
const FACADE = `
<svg class="fac" viewBox="0 0 520 420" aria-hidden="true">
  <g class="fx">
    <rect x="70" y="378" width="380" height="10" rx="5" fill="#E4DED4"/>
    <rect x="96" y="120" width="328" height="258" rx="6" fill="#FBF9F5" stroke="#1D2340" stroke-width="2"/>
    <rect x="86" y="96" width="348" height="30" rx="6" fill="#394DA5"/>
    <rect x="86" y="96" width="174" height="30" rx="6" fill="#394DA5"/><rect x="260" y="96" width="174" height="30" rx="0" fill="#B57C3A"/><rect x="404" y="96" width="30" height="30" rx="6" fill="#B57C3A"/>
    <g class="aw">${Array.from({ length: 12 }, (_, i) => `<path d="M${96 + i * 27.3} 228 h27.3 v20 a13.65 13.65 0 0 1 -27.3 0z" fill="${i % 2 ? '#FBF9F5' : '#394DA5'}" stroke="#1D2340" stroke-width="1"/>`).join('')}</g>
    <image href="../img/logo_azul.webp" x="190" y="146" width="160" height="76"/>
    <rect x="124" y="268" width="58" height="110" rx="3" fill="#1D2340"/>
    <rect x="212" y="268" width="80" height="64" rx="3" fill="#D3E2FB" stroke="#1D2340" stroke-width="1.5"/>
    <rect x="312" y="268" width="80" height="64" rx="3" fill="#D3E2FB" stroke="#1D2340" stroke-width="1.5"/>
    <circle cx="200" cy="300" r="11" fill="#FBF9F5" stroke="#1D2340" stroke-width="1.5"/><path d="M200 293 v7 l5 4" stroke="#1D2340" stroke-width="1.5" fill="none"/>
    <path d="M260 392 c-10 -18 -16 -26 -16 -34 a16 16 0 0 1 32 0 c0 8 -6 16 -16 34z" fill="#1D2340"/><circle cx="260" cy="358" r="6" fill="#FBF9F5"/>
  </g>
</svg>`;
const BR = { [SJ]: { c: 'sj', open: '7 de noviembre de 2025', hrs: ['Lunes a miércoles y domingo, de 12 a 7 pm', 'Jueves a sábado, de 12 a 9 pm'], loc: 'Plaza Escenaria, Av. San Jerónimo 263, CDMX' }, [SA]: { c: 'sa', open: '26 de diciembre de 2025', hrs: ['Lunes a miércoles y domingo, de 1 a 7 pm', 'Jueves a sábado, de 1 a 9 pm'], loc: 'Plaza Samara, Cto. Centro Comercial 16, Naucalpan' } };
const s5 = {
  n: 5, ch: 'Contexto del proyecto', mode: '2d', title: 'Dos sucursales, la misma propuesta', data: ['Horarios_Google'], src: 'Fuente: Google Maps (horarios y ubicación); primera venta registrada en el punto de venta.',
  steps: [{ note: 'Dos sucursales con la misma propuesta, solo con lo esencial. San Jerónimo abrió el 7 de noviembre de 2025 en Plaza Escenaria; Satélite, el 26 de diciembre en Plaza Samara. De lunes a miércoles y en domingo cierran a las 7; de jueves a sábado, a las 9. San Jerónimo abre a las 12 y Satélite a la 1.' }],
  build() {
    const col = (name) => { const b = BR[name]; return `<div class="br ${b.c}">
      <p class="br-n rv">${name}</p>
      <div class="br-i rv" data-a="door"><span class="tag">Abrió</span><b>${b.open}</b></div>
      <div class="br-i rv" data-a="clock"><span class="tag">Horario</span><b>${b.hrs[0]}</b><b>${b.hrs[1]}</b></div>
      <div class="br-i rv" data-a="pin"><span class="tag">Ubicación</span><b>${b.loc}</b></div></div>`; };
    const p = tpl(page('suc'), `<h1 class="rv">Dos sucursales, la misma propuesta</h1>
      <div class="suc-g">${col(SJ)}<div class="suc-c">${FACADE}</div>${col(SA)}</div><svg class="arrows" aria-hidden="true"></svg>`);
    const A = { door: [153, 300], clock: [200, 300], pin: [260, 360] };
    const arrows = () => {
      const s = $('.arrows', p), pr = p.getBoundingClientRect(), f = $('.fac', p).getBoundingClientRect(); s.innerHTML = '';
      s.setAttribute('viewBox', `0 0 ${pr.width} ${pr.height}`);
      if (isM()) return [];
      const sc = f.width / 520, out = [];
      $$('.br-i', p).forEach(it => {
        const r = it.getBoundingClientRect(), left = it.closest('.br').classList.contains('sj'), [ax, ay] = A[it.dataset.a];
        const tx = f.left - pr.left + ax * sc, ty = f.top - pr.top + ay * sc;
        const sx = left ? r.right - pr.left + 14 : r.left - pr.left - 14, sy = r.top - pr.top + 14;
        const mx = (sx + tx) / 2;
        const path = svg('path', { d: `M${sx} ${sy} C${mx} ${sy} ${mx} ${ty} ${tx + (left ? -6 : 6)} ${ty}`, class: left ? 'a-sj' : 'a-sa' }, s);
        const hd = svg('circle', { cx: tx, cy: ty, r: 4, class: left ? 'h-sj' : 'h-sa' }, s); hd.style.opacity = 0; out.push([path, hd]);
      });
      return out;
    };
    let ro;
    return { el: p, enter() {
      reveal(p, .15);
      if (!REDUCE) gsap.fromTo($('.fac .fx', p), { opacity: 0, y: 26, scale: .96, transformOrigin: '50% 100%' }, { opacity: 1, y: 0, scale: 1, duration: 1.2, delay: .25, ease: 'expo.out' });
      setTimeout(() => { const a = arrows(); drawPaths(a.map(x => x[0]), { delay: 0, stagger: .14, dur: .9 }); a.forEach(([, hd], i) => gsap.to(hd, { opacity: 1, duration: .3, delay: .8 + i * .14 })); }, REDUCE ? 0 : 1000);
      ro = () => arrows().forEach(([pa, hd]) => { pa.style.strokeDasharray = 'none'; hd.style.opacity = 1; }); addEventListener('resize', ro);
    }, leave() { removeEventListener('resize', ro); } };
  },
};

/* ============ 6. Ventas ============ */
const s6 = {
  n: 6, ch: 'Contexto de ventas', mode: '2d', title: 'Cada sucursal vende alrededor de $1.1 millones al mes', data: ['Ventas_Mensual'],
  src: 'Fuente: documento interno del equipo de Marketing (dic-sep), Simphony (SJ octubre), ElCheff / 1.16 (Satélite junio y octubre). Excel v14, pestaña 8_Historia, filas 34-49.',
  steps: [{ note: 'Radiografía comercial. Promedio de abril a octubre: San Jerónimo vende $1.11 millones al mes con ticket de $590 y 1,887 comensales; Satélite $1.09 millones con ticket de $543 y 2,013 comensales. Todo sin IVA y sin las ventas internas a CEDIS. Satélite sí vendió en junio: $1.26 millones sin IVA según ElCheff; el documento interno no lo traía. San Jerónimo además factura a CEDIS unos $0.5 millones al mes de junio a septiembre, que no cuentan aquí.' }],
  build() {
    const k = (name, cls, v, t, cm) => `<div class="kv ${cls}"><p class="tag rv">${name}</p>
      <div class="rv"><span class="mid" data-count="${v}" data-dec="2" data-pre="$" data-suf=" M">$${v} M</span><span class="kl">venta promedio al mes</span></div>
      <div class="rv"><span class="mid" data-count="${t}" data-pre="$">$${t}</span><span class="kl">ticket por persona</span></div>
      <div class="rv"><span class="mid" data-count="${cm}">${fmt(cm)}</span><span class="kl">comensales al mes</span></div></div>`;
    const p = tpl(page('ventas'), `<h1 class="rv">Cada sucursal vende alrededor de $1.1 millones al mes</h1>
      <p class="rv lede">Promedio de abril a octubre de 2026, sin IVA y sin ventas internas a CEDIS.</p>
      <div class="vt-g">${k(SJ, 'sj', 1.11, 590, 1887)}${k(SA, 'sa', 1.09, 543, 2013)}<div class="vt-ch rv"><p class="tag">Millones de pesos al mes</p><div class="chhost"></div></div></div>
      <p class="pnote rv">Satélite sí tuvo venta en junio: $1.26 M (ElCheff); el documento interno del equipo de Marketing no la traía. San Jerónimo además factura ventas internas a CEDIS (unos $0.5 M al mes de junio a septiembre) que no cuentan aquí.</p>`);
    return { el: p, enter() {
      reveal(p); countAll(p, .5);
      const g = D.meses.map((m, i) => ({ cat: m, v: [D.venta_mes[SJ][i], D.venta_mes[SA][i]] }));
      setTimeout(() => { const s = vbars($('.chhost', p), g, { colors: [C.az, C.cb], barW: 22, top: 14 }); growBars(s, .1); }, 350);
    } };
  },
};

/* ============ 7. El año, mes por mes ============ */
const s7 = {
  n: 7, ch: 'Contexto del proyecto', mode: '2d', title: 'El año, mes por mes', data: ['Resumen_Mensual'],
  src: 'Fuente: documento interno del equipo de Marketing (dic-sep), punto de venta (octubre), OpenTable para SJ noviembre. Excel v14, pestaña 8_Historia, filas 12-23.',
  steps: [{ note: 'El año mes por mes. Azul: el mes creció contra el anterior. Arena: bajó. San Jerónimo tuvo su mejor mes en mayo, con 2,481, y Satélite en julio, con 2,339. Ningún mes llegó a 3,000. Satélite abrió el 26 de diciembre: ese mes es parcial. La intención aquí es dar contexto, no alarmar.' }],
  build() {
    const p = tpl(page('anio'), `<h1 class="rv">Ningún mes ha llegado a 3,000 comensales</h1>
      <p class="rv lede">Comensales al mes. <b class="sj">Azul</b>: el mes creció contra el anterior. <b style="color:#9C8670">Arena</b>: bajó.</p>
      <div class="an-g"><div class="rv"><p class="tag sj">${SJ}</p><div class="chhost" data-s="${SJ}"></div></div><div class="rv"><p class="tag sa">${SA}</p><div class="chhost" data-s="${SA}"></div></div></div>
      <p class="pnote rv">Mejor mes: mayo en San Jerónimo (2,481) y julio en Satélite (2,339). Satélite abrió el 26 de diciembre, por eso diciembre se ve parcial.</p>`);
    return { el: p, enter() {
      reveal(p);
      setTimeout(() => $$('.chhost', p).forEach((hst, j) => {
        const v = D.comensales_mes[hst.dataset.s];
        const g = D.meses.map((m, i) => ({ cat: m, v: [v[i]], c: [v[i] == null ? C.ci : (i === 0 || v[i - 1] == null) ? (j && i === 1 ? C.ci : C.az) : v[i] >= v[i - 1] ? C.az : C.ar], labels: [v[i] == null ? '' : (v[i] / 1000).toFixed(1) + 'k'] }));
        const s = vbars(hst, g, { line: 3000, lineLabel: 'meta 3,000', max: 3300, barW: 30, top: 20 }); growBars(s, .15 + j * .25);
      }), 300);
    } };
  },
};

/* ============ 8. Lo que más se vende ============ */
const dish = (img, rank, name, v, cls) => `<figure class="dish rv ${cls}">${img ? `<img src="../img/${img}.webp" alt="">` : `<div class="nofoto"><span>${name}</span><small>No se encontró foto</small></div>`}<figcaption><span class="rk">${rank}</span><b>${name}</b><span>$${v}k</span></figcaption></figure>`;
const s8 = {
  n: 8, ch: 'Contexto de ventas', mode: '2d', title: 'Lo que más se vende', data: ['Productos'],
  src: 'Fuente: ElCheff, pestaña Productos (venta en pesos con IVA, abril a septiembre). Sin bebidas ni registros internos. No se encontró foto de calidad de los pescados.',
  steps: [{ note: 'Lo primero: el Menú Ejecutivo de $290 es lo más vendido en las dos sucursales: $393 mil en San Jerónimo y $300 mil en Satélite de abril a septiembre. De lunes a jueves lo pide 30% y 34% de las personas. Después, San Jerónimo es casi todo mar: pescado a la talla, tostada de atún y coctel Acapulco. En Satélite también es mar: pescado zarandeado, pescado a la talla y tostada de atún.' }],
  build() {
    const p = tpl(page('top'), `<h1 class="rv">Lo más vendido en las dos sucursales es el Menú Ejecutivo de $290</h1>
      <div class="me-g">
        <div class="me rv"><div class="row"><span class="mid sj" data-count="393" data-pre="$" data-suf="k">$393k</span><span class="mid sa" data-count="300" data-pre="$" data-suf="k">$300k</span></div><p class="lede">vendió en San Jerónimo y en Satélite de abril a septiembre.</p>
        <div class="row" style="margin-top:22px"><span class="mid sj" data-count="30" data-suf="%">30%</span><span class="mid sa" data-count="34" data-suf="%">34%</span></div><p class="lede">de las personas lo pide de lunes a jueves.</p></div>
        <div class="tops"><p class="tag rv">Después del Menú Ejecutivo, el top 3 de cada sucursal</p>
          <div class="trow"><span class="tag sj rv">${SJ}</span>${dish(null, 1, 'Pescado a la talla', 224, 'sj')}${dish('tostada_atun', 2, 'Tostada de atún', 204, 'sj')}${dish('coctel_acapulco_v5', 3, 'Coctel Acapulco', 173, 'sj')}</div>
          <div class="trow"><span class="tag sa rv">${SA}</span>${dish(null, 1, 'Pescado zarandeado', 225, 'sa')}${dish(null, 2, 'Pescado a la talla', 210, 'sa')}${dish('tostada_atun', 3, 'Tostada de atún', 200, 'sa')}</div>
        </div></div>`);
    return { el: p, enter() { reveal(p); countAll(p, .5); if (!REDUCE) gsap.fromTo($$('.dish img,.dish .nofoto', p), { scale: .85, rotate: -8 }, { scale: 1, rotate: 0, duration: 1.2, delay: .5, stagger: .08, ease: 'expo.out' }); } };
  },
};

/* ============ 9. Cuándo llega la gente ============ */
const s9 = {
  n: 9, ch: 'Contexto de ventas', mode: '2d', title: 'Cuándo llega la gente', data: ['Hora_x_Dia'],
  src: 'Fuente: ElCheff por hora (Hora_x_Dia, apertura a octubre); personas por día abril a octubre en 8_Historia, fila 63.',
  steps: [{ note: 'Cuándo llega la gente. El pico es la comida, de 2 a 5, sobre todo sábado y domingo. De cada 100 personas de la semana, 61 llegan de viernes a domingo en San Jerónimo y 69 en Satélite. De la venta de un día promedio, cerca de 20% entra después de las 6 pm. Dato exacto por si preguntan: contando todos los días, 12.5% en San Jerónimo y 15.8% en Satélite; de lunes a jueves, 12% y 18%. Ese porcentaje cuenta pedidos hechos después de las 6, e incluye la sobremesa de mesas que llegaron antes. De la venta de mesas que se sentaron desde las 5:30, son 9.3% en San Jerónimo y 14.5% en Satélite.' }],
  build() {
    const p = tpl(page('heat'), `<h1 class="rv">La gente llega a comer, y sobre todo el fin de semana</h1>
      <p class="rv lede">Qué parte de la venta de la semana cae en cada día y hora. Más intenso, más venta.</p>
      <div class="ht-g"><div class="rv"><p class="tag sj">${SJ}</p><div class="hm" data-s="${SJ}"></div></div><div class="rv"><p class="tag sa">${SA}</p><div class="hm" data-s="${SA}"></div></div>
        <div class="ht-k">
          <div class="rv"><span class="mid"><span class="sj" data-count="61">61</span> y <span class="sa" data-count="69">69</span></span><p class="lede">de cada 100 personas de la semana llegan de viernes a domingo.</p></div>
          <div class="rv"><span class="mid">cerca de <span data-count="20" data-suf="%">20%</span></span><p class="lede">de la venta de un día promedio entra después de las 6 pm.</p><p class="note">Son pedidos hechos después de las 6, con la sobremesa de mesas que llegaron antes. De las mesas que se sentaron desde las 5:30 viene 9.3% de la venta en San Jerónimo y 14.5% en Satélite.</p></div>
        </div></div>`);
    const draw = (host, name) => {
      const rows = D.heat[name], mx = Math.max(...rows.flat()), Wd = host.clientWidth, cw = Math.min(34, (Wd - 40) / 10), g = 3, Hh = 7 * (cw + g) + 26;
      const s = svg('svg', { class: 'ch', viewBox: `0 0 ${40 + 10 * (cw + g)} ${Hh}`, width: '100%' }, host);
      const base = rgb('#ECE6DC'), top = rgb(name === SJ ? C.az : C.cb), cells = [];
      rows.forEach((r, d) => { svg('text', { x: 0, y: d * (cw + g) + cw * .68 }, s).textContent = D.dias[d];
        r.forEach((v, hh) => { const q = Math.pow(v / mx, .85), col = base.map((b, j) => Math.round(b + (top[j] - b) * q));
          const c = svg('rect', { x: 40 + hh * (cw + g), y: d * (cw + g), width: cw, height: cw, rx: 4, fill: `rgb(${col})` }, s); c.dataset.d = d + hh; cells.push(c); }); });
      D.horas.forEach((hr, hh) => { if (hh % 3 === 0 || hh === 9) svg('text', { x: 40 + hh * (cw + g) + cw / 2, y: Hh - 4, 'text-anchor': 'middle' }, s).textContent = hr === 12 ? '12' : hr - 12; });
      const x6 = 40 + 6 * (cw + g) - g / 2; svg('line', { x1: x6, x2: x6, y1: -4, y2: 7 * (cw + g) - g + 4, stroke: C.ti, 'stroke-dasharray': '3 4', opacity: .5 }, s);
      svg('text', { x: x6 + 4, y: -8, 'font-size': 11 }, s).textContent = '6 pm';
      if (!REDUCE) gsap.fromTo(cells, { opacity: 0, scale: .4, transformOrigin: 'center', transformBox: 'fill-box' }, { opacity: 1, scale: 1, duration: .7, ease: 'back.out(2)', delay: i => .3 + (+cells[i].dataset.d) * .045 });
    };
    return { el: p, enter() { reveal(p); countAll(p, .7); setTimeout(() => $$('.hm', p).forEach(hst => draw(hst, hst.dataset.s)), 250); } };
  },
};

/* ============ 10 y 11. Buyer persona en la maqueta: escaneo de 360 grados ============ */
const PZ = V3(-62, 0, 34), PS = 3;   // dónde está el pedestal y la escala de las personas
const at = (x, y, z) => () => V3(PZ.x + x * PS, PZ.y + y * PS + .55, PZ.z + z * PS);
let PERS = {};
W.zone('personas', async () => {
  const { mesh, rbox, M, T: TT } = W.api, scene = W.api.scene();
  mesh(new TT.CylinderGeometry(3.4, 3.6, .55, 96), M.clay2, PZ.x, .27, PZ.z);
  mesh(new TT.CylinderGeometry(4.6, 4.8, .2, 96), M.clay, PZ.x, .1, PZ.z);
  W.tree(PZ.x - 9, PZ.z - 6, 1.1); W.tree(PZ.x + 10, PZ.z - 8, 1); W.tree(PZ.x - 12, PZ.z + 5, .9);
  // anillo del escáner
  const ring = new TT.Mesh(new TT.TorusGeometry(2.1, .035, 12, 160), new TT.MeshBasicMaterial({ color: 0x394DA5, transparent: true, opacity: 0 }));
  ring.rotation.x = Math.PI / 2; ring.position.copy(PZ); scene.add(ring);
  const disk = new TT.Mesh(new TT.CircleGeometry(2.1, 96), new TT.MeshBasicMaterial({ color: 0xD3E2FB, transparent: true, opacity: 0, side: TT.DoubleSide, depthWrite: false }));
  disk.rotation.x = -Math.PI / 2; disk.position.copy(PZ); scene.add(disk);
  const [mi, en, fa] = await Promise.all(['miguel', 'enrique', 'familia'].map(n => W.model(n)));
  [mi, en, fa].forEach(o => { if (!o) return; o.scale.setScalar(PS); o.position.set(PZ.x, .55, PZ.z); o.visible = false; scene.add(o); });
  PERS = { mi, en, fa, ring, disk };
  W.HOOKS.personas = { both() { appear(PERS.fa, false); appear(PERS.mi, true, -1.6); appear(PERS.en, true, 1.6); } };
  W.OBST.push(() => { const v = [mi, en, fa].filter(x => x && x.visible); if (!v.length) return null; const b = new TT.Box3(); v.forEach(o => b.expandByObject(o)); return b; });
});
function appear(o, on, dx = 0) { if (!o) return; if (on) { o.position.x = PZ.x + dx; o.visible = true; gsap.fromTo(o.scale, { x: PS * .001, y: PS * .001, z: PS * .001 }, { x: PS, y: PS, z: PS, duration: 1.1, ease: 'back.out(1.4)' }); gsap.fromTo(o.rotation, { y: -1.2 }, { y: 0, duration: 1.6, ease: 'expo.out' }); } else gsap.to(o.scale, { x: PS * .001, y: PS * .001, z: PS * .001, duration: .4, onComplete: () => o.visible = false }); }
// el anillo sube por la figura y va encendiendo las llamadas a su altura
function scan(items, height = 1.8) {
  const { ring, disk } = PERS; if (!ring) return;
  const o = { y: 0 }; ring.material.opacity = .9; disk.material.opacity = .28;
  const shown = new Set();
  gsap.fromTo(o, { y: 0 }, { y: height * PS, duration: REDUCE ? .01 : 3.6, ease: 'power1.inOut', onUpdate: () => {
    ring.position.y = .58 + o.y; disk.position.y = .58 + o.y;
    items.forEach(c => { if (!shown.has(c) && (c.h * PS) <= o.y + .1) { shown.add(c); W.showCallout(c.c, true); } });
  }, onComplete: () => { gsap.to([ring.material, disk.material], { opacity: 0, duration: .6 }); items.forEach(c => W.showCallout(c.c, true)); } });
}
const coKey = (t, s) => `<b>${t}</b>${s ? `<span>${s}</span>` : ''}`;
const s10 = {
  n: 10, ch: 'Buyer persona', mode: '3d', zone: 'personas', title: 'Miguel Mendoza, 36 años',
  src: 'Fuente: documento «Buyer persona Grupo Zeru» e intro del proyecto.',
  steps: [{
    cam: [V3(PZ.x - 6, 6.5, PZ.z + 15), V3(PZ.x, 2.9, PZ.z), [[PZ.x - 1.2, 0, PZ.z - 1.2], [PZ.x + 1.2, 6, PZ.z + 1.2]]], sideRoom: 330, mcam: V3(PZ.x - 3, 5, PZ.z + 16),
    lob: [PZ.x + 3.2, PZ.z + 4.2, -Math.PI * .85, 1], orbit: { dur: 14 },
    kicker: '¿Quién es nuestro buyer persona?', txt: 'Miguel, la comida de entre semana.', sub: '«Menos juntas. Más comida.» Le gustan los lugares con ambiente vivo y casual, con buen servicio, para desconectarse del estrés laboral con buena comida y una cerveza fría o un vodka.',
    note: 'Miguel Mendoza, 36 años. Coordinador senior en una empresa de telecomunicaciones, licenciado en Administración, nivel ABC+, casado y con hijos pequeños. Su lema: «Menos juntas. Más comida.» Lo que busca: algo práctico y fresco en horario de oficina, cerca y sin grandes traslados, sin pretensiones, y terminar la jornada con una comida ligera y un trago. Mientras la cámara le da la vuelta, cada flecha marca un rasgo.',
    enter(api) {
      appear(PERS.en, false); appear(PERS.fa, false); appear(PERS.mi, true);
      api.setCalloutCenter(V3(PZ.x, 3, PZ.z));
      const it = [
        { h: 1.76, c: api.callout(coKey('Miguel Mendoza, 36 años', 'Lic. en Administración, nivel ABC+'), at(0, 1.76, 0), 1) },
        { h: 1.25, c: api.callout(coKey('Coordinador senior en telecomunicaciones', 'El gafete de todos los días'), at(0, 1.24, .14), 1) },
        { h: .9, c: api.callout(coKey('Relajarse', 'Terminar la jornada con una comida ligera y un trago'), at(-.29, .93, .08), -1) },
        { h: 1.32, c: api.callout(coKey('Práctico y fresco', 'Comer bien en horario de oficina'), at(-.12, 1.34, .12), -1) },
        { h: .05, c: api.callout(coKey('Cerca', 'Sin grandes traslados'), at(.1, .05, .1), 1) },
        { h: 1.0, c: api.callout(coKey('Sin pretensiones', 'Casual, con buena calidad y servicio'), at(.2, 1.05, .1), 1) },
        { h: 1.55, c: api.callout(coKey('Casado, hijos pequeños'), at(-.27, .88, .03), -1) },
      ];
      setTimeout(() => scan(it), 300);
    },
  }],
};
const s11 = {
  n: 11, ch: 'Buyer persona', mode: '3d', zone: 'personas', title: 'Enrique Campo, 48 años',
  src: 'Fuente: documento «Buyer persona Grupo Zeru».',
  steps: [{
    cam: [V3(PZ.x + 6, 6.5, PZ.z + 15), V3(PZ.x, 2.9, PZ.z), [[PZ.x - 1.2, 0, PZ.z - 1.2], [PZ.x + 1.2, 6, PZ.z + 1.2]]], sideRoom: 330, mcam: V3(PZ.x + 3, 5, PZ.z + 16),
    lob: [PZ.x - 3.2, PZ.z + 4.2, -Math.PI * .15, 1], orbit: { dur: 14 },
    kicker: '¿Quién es nuestro buyer persona?', txt: 'Enrique, el fin de semana en familia.', sub: 'Le interesa pasar el fin de semana en restaurantes cómodos y de calidad, conversar sin prisa, y que haya buena atención, limpieza y servicio consistente.',
    note: 'Enrique Campo, 48 años. Director financiero en una empresa de bienes raíces, contador público, nivel ABC+, casado y con hijos adolescentes. Busca un lugar familiar y confiable, calidad y frescura, sobremesas largas y un menú variado y abundante. Es el cliente del fin de semana.',
    enter(api) {
      appear(PERS.mi, false); appear(PERS.fa, false); appear(PERS.en, true);
      api.setCalloutCenter(V3(PZ.x, 3, PZ.z));
      const it = [
        { h: 1.76, c: api.callout(coKey('Enrique Campo, 48 años', 'Contador Público, nivel ABC+'), at(0, 1.76, 0), 1) },
        { h: 1.25, c: api.callout(coKey('Director financiero en bienes raíces'), at(0, 1.25, .12), 1) },
        { h: 1.6, c: api.callout(coKey('Calidad', 'Frescura de los platillos y servicio atento'), at(.04, 1.65, .1), -1) },
        { h: .9, c: api.callout(coKey('Familiar y confiable', 'Seguro y cómodo para ir con su esposa e hijos'), at(.26, .9, .03), 1) },
        { h: 1.0, c: api.callout(coKey('Abundante', 'Menú variado para adultos y jóvenes'), at(-.1, 1.02, .13), -1) },
        { h: .05, c: api.callout(coKey('Sobremesa', 'Ambiente relajado para quedarse horas'), at(-.1, .05, .1), -1) },
      ];
      setTimeout(() => scan(it), 300);
    },
  }, {
    cam: [V3(PZ.x + 2, 7.5, PZ.z + 19), V3(PZ.x - .9, 2.6, PZ.z + .3), [[PZ.x - 4.2, 0, PZ.z - 1.4], [PZ.x + 2.4, 5.6, PZ.z + 1.6]]], mcam: V3(PZ.x - 1, 6, PZ.z + 20),
    lob: [PZ.x + 6, PZ.z + 6, -Math.PI * .75, 1.3],
    kicker: 'El fin de semana en familia', txt: 'Casado, con hijos adolescentes.', sub: 'Su esposa y sus hijos, con mucho menos detalle: lo que importa es la mesa de 3 o más.',
    note: 'Así se ve Enrique con su familia: él, su esposa y sus dos hijos adolescentes. Es la mesa de fin de semana de 3 o más personas que vamos a buscar en los datos.',
    enter(api) { appear(PERS.en, false); appear(PERS.mi, false); setTimeout(() => appear(PERS.fa, true), 250); api.label('<b>4</b>personas en la mesa', [PZ.x - .9, 6.6, PZ.z], 'sj'); },
  }],
};

/* ============ 12. Cómo lo revisamos: el modelo, explicado simple ============ */
const s12 = {
  n: 12, ch: 'Cómo lo revisamos', mode: '2d', title: 'Le pedimos a una computadora que buscara patrones', data: ['Ventas_Diario'],
  src: 'Modelo propio (bosque aleatorio) sobre Ventas_Diario, Simphony_Oct_SJ, Clientes_SevenRooms y SevenRooms_Registros. Validación cruzada de 5 partes (R² 0.57; AUC 0.33). No cambia ninguna cifra del reporte.',
  steps: [{ note: 'Explicado simple: le dimos a la computadora 426 días de las dos sucursales y le preguntamos qué tienen en común los días con más gente. Contestó que el día de la semana: de cada 100 partes de lo que logra explicar, 79 son el día. Es lo mismo que vemos en la Pieza 1. Luego le dimos 1,350 clientes nuevos, de los cuales 85 regresaron, y le preguntamos si con la primera visita podía adivinar quién iba a volver. No pudo: le atinó menos que una moneda al aire. Eso cuadra con la Pieza 4: el bajo regreso es parejo, no depende del día, la hora, la mesa ni la cuenta. El modelo encuentra relaciones, no prueba causas.' }],
  build() {
    const p = tpl(page('ml'), `<h1 class="rv">Le pedimos a una computadora que buscara patrones</h1>
      <p class="rv lede">Como enseñarle a alguien muchos ejemplos y preguntarle qué se repite. Encuentra relaciones; no prueba causas.</p>
      <div class="ml-g">
        <div class="ml-b rv"><p class="tag">Le dimos 426 días y preguntamos: ¿qué tienen en común los días con más gente?</p>
          <div class="ml-bar">${[['Día de la semana', 79, C.az], ['Mes', 12, C.az2], ['Sucursal', 6, C.ar], ['Quincena', 3, '#E4DED4']].map(([n, v, c]) => `<i style="flex:${v};background:${c}" data-v="${v}"><span>${v}</span></i>`).join('')}</div>
          <div class="ml-leg">${[['Día de la semana', C.az], ['Mes', C.az2], ['Sucursal', C.ar], ['Quincena', '#E4DED4']].map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
          <p class="ml-a"><b class="mid sj" data-count="79">79</b> de cada 100 partes de lo que logra explicar son el día de la semana. Lo mismo que vemos en la Pieza 1: el hueco está de lunes a jueves.</p></div>
        <div class="ml-b rv"><p class="tag">Le dimos 1,350 clientes nuevos (85 regresaron) y preguntamos: ¿quién va a volver?</p>
          <div class="ml-coin"><div class="coin"><span>?</span></div><div class="vs">contra</div><div class="coin m"><span>?</span></div></div>
          <p class="ml-a">Le atinó <b>menos que una moneda al aire</b>. No hay un tipo de cliente que regrese más: no depende del día, la hora, la mesa ni la cuenta. Cuadra con la Pieza 4: el bajo regreso es parejo.</p></div>
      </div>`);
    return { el: p, enter() {
      reveal(p); countAll(p, 1);
      if (!REDUCE) { gsap.fromTo($$('.ml-bar i', p), { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.1, delay: .6, stagger: .15, ease: 'expo.out' });
        gsap.fromTo($$('.coin', p), { rotateY: 0 }, { rotateY: 720, duration: 1.8, delay: 1, stagger: .25, ease: 'power3.out' }); }
    } };
  },
};

/* ============ 13. Fuentes ============ */
const INT = [['Documento interno del equipo de Marketing', 'Meta, ventas y comensales dic-sep, acciones de marketing'], ['ElCheff', 'Venta por día, hora y platillo hasta septiembre (SJ) y octubre (Sat)'], ['Simphony', 'San Jerónimo desde el 1 de octubre'], ['OpenTable', 'Reservas y comensales hasta agosto'], ['SevenRooms', 'Clientes y mesas desde el 13 de agosto'], ['Google Business y Uber Eats', 'Calificaciones, opiniones y búsquedas'], ['Encuesta de la agencia', '167 respuestas en mesa al 31 de octubre'], ['Meta Business Suite', 'Pauta y redes'], ['Lealtad «Asadito Crew»', 'Registro a mano y Manual de Sellos'], ['INEGI DENUE', 'Empleadores cerca de cada sucursal (19-nov)'], ['Google Places', 'Competencia y oficinas (12 y 13-nov)']];
const EXT = [['Toast', 'Regreso de clientes nuevos con y sin lealtad, EE. UU., Q1 2026'], ['Bloom Intelligence', 'Regreso a 30 días de quien llega caminando, EE. UU., jun 2026'], ['Womply vía FSR Magazine y Bloomberg', 'Venta por día de la semana, 36,000 restaurantes locales, EE. UU., 2019'], ['CANIRAC vía El CEO', 'Ocupación y consumo por cliente, México, julio 2026'], ['ISCAM', 'Afluencia y ticket, abril y mayo 2026 contra 2025, México'], ['BBVA Research', 'Gasto en restaurantes, 14-may-2026'], ['ANPEC vía Publimetro', 'Precio de la comida corrida en CDMX, enero 2026'], ['Benchmarking de competencia', 'Google Maps, OpenTable, El Universal, Time Out, Restaurant Guru (13-nov)']];
const s13 = {
  n: 13, ch: 'Fuentes del proyecto', mode: '2d', title: 'De dónde sale cada número', data: ['Inventario_Fuentes'],
  src: 'Inventario completo en Excel v14, pestaña Inventario_Fuentes. Costos y estado de resultados: fuera de alcance (acordado el 11-nov).',
  steps: [{ note: 'Todas las cifras de Asadito viven en un solo Excel (v14), con fórmulas, para que cualquiera pueda revisar de dónde sale cada número. A eso se suman estudios externos para comparar con el mercado: Toast, Bloom, Womply, CANIRAC, ISCAM, BBVA y ANPEC. Los estudios de regreso son de Estados Unidos; los de afluencia y consumo, de México. Costos y estado de resultados quedaron fuera de alcance, como se acordó el 11 de noviembre.' }],
  build() {
    const li = a => a.map(([n, d]) => `<li class="rv"><b>${n}</b><span>${d}</span></li>`).join('');
    const p = tpl(page('fuentes scroll'), `<h1 class="rv">De dónde sale cada número</h1>
      <div class="fu-g"><div><p class="tag rv">Datos de Asadito</p><ul class="fu">${li(INT)}</ul><p class="lede rv">Todo en el Excel v14: 65 pestañas, con fórmulas.</p></div>
      <div><p class="tag rv">Estudios externos, para comparar con el mercado</p><ul class="fu ext">${li(EXT)}</ul></div></div>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 14. El mercado en 2026 ============ */
const s14 = {
  n: 14, ch: 'Mercado', mode: '2d', title: 'El mercado en 2026: el ticket sube y la gente sale menos', data: ['8_Historia', 'A122:H131'],
  src: 'Fuentes: ISCAM vía LinkedIn (abril y mayo 2026, fuente secundaria); CANIRAC vía El CEO (julio 2026); BBVA Research (14-may-2026). Tabla en 8_Historia, filas 123-131.',
  steps: [{ note: 'Así se mueve el mercado este año, para separar lo que es del mercado de lo que es de Asadito. Primero, va menos gente: en abril y mayo, la gente que fue a restaurantes en México bajó 3.9% contra el mismo periodo de 2025, según ISCAM. En la Ciudad de México y el Valle de México, en los restaurantes de cuenta más alta, que ISCAM llama segmento ultra, el ticket promedio subió 9.8%. Por si preguntan: en ese mismo segmento la gente bajó 8.8%. CANIRAC no ha publicado un promedio de todo el año; lo más reciente es su encuesta de julio: 55 de cada 100 restaurantes operaron con menos de la mitad de sus mesas ocupadas, y el consumo más común por cliente estuvo entre 200 y 400 pesos. Asadito, como Casual Dining de mariscos, cobra arriba de ese rango: 590 en San Jerónimo y 543 en Satélite. BBVA reporta el gasto en restaurantes 6.7 puntos abajo de enero de 2025.' }],
  build() {
    const p = tpl(page('mkt'), `<h1 class="rv">El mercado en 2026: el ticket sube y la gente sale menos</h1>
      <p class="rv lede">Sirve para separar lo que es del mercado de lo que es de Asadito.</p>
      <div class="grid3 mk-g">
        <div class="rv"><p class="tag">Va menos gente, y paga más</p><div class="mk-d"><div><span class="mid" data-count="3.9" data-dec="1" data-pre="-" data-suf="%">-3.9%</span><p>menos gente fue a restaurantes en México en abril y mayo, contra el mismo periodo de 2025.</p></div>
          <div><span class="mid" data-count="9.8" data-dec="1" data-pre="+" data-suf="%">+9.8%</span><p>subió el ticket promedio en los restaurantes de cuenta más alta de la Ciudad de México y el Valle de México.</p></div></div><p class="note">ISCAM, abril y mayo de 2026 contra 2025. Es el corte más completo que hay; CANIRAC no ha publicado un promedio de todo el año.</p></div>
        <div class="rv"><p class="tag">Restaurantes a medio llenar</p><div class="half">${Array.from({ length: 100 }, (_, i) => `<i class="${i < 55 ? 'on' : ''}"></i>`).join('')}</div><p><b class="mid" data-count="55">55</b> de cada 100 restaurantes operaron con menos de la mitad de sus mesas ocupadas.</p><p class="note">CANIRAC, julio de 2026.</p></div>
        <div class="rv"><p class="tag">Cuánto gasta cada cliente</p><div class="tk"><div class="tk-r"><span>mercado</span><em class="band"><i></i></em><b>$200 a $400</b></div><div class="tk-r sa"><span>Satélite</span><i style="--w:${543 / 650 * 100}%"></i><b>$543</b></div><div class="tk-r sj"><span>${SJ}</span><i style="--w:${590 / 650 * 100}%"></i><b>$590</b></div></div><p>Asadito, como Casual Dining de mariscos, cobra arriba del rango más común. En un año en que la gente gasta con cuidado, el valor percibido pesa más.</p><p class="note">CANIRAC, julio 2026. Asadito: ticket sin IVA, abril a octubre. Gasto en restaurantes 6.7 puntos abajo de enero de 2025 (BBVA).</p></div>
      </div>`);
    return { el: p, enter() {
      reveal(p); countAll(p, .6);
      if (!REDUCE) { gsap.fromTo($$('.half i.on', p), { scale: 0 }, { scale: 1, duration: .4, delay: i => .7 + i * .012, ease: 'back.out(2)' }); gsap.fromTo($$('.tk-r i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.1, delay: 1, stagger: .15, ease: 'expo.out' }); }
    } };
  },
};

/* ============ 15. Asadito frente al mercado ============ */
export const LEALTAD = 'Lealtad es la suma de lo que hace que alguien quiera volver: que la comida sepa bien, que el servicio sea bueno y rápido, y acciones que lo invitan a regresar, como puntos o sellos, mensajes después de la visita o una recompensa. El 30% de Toast mide a clientes inscritos en un programa de lealtad; el 7%, a restaurantes sin ninguna acción de este tipo.';
const cmp = (title, src, rows, foot) => `<div class="cm rv"><p class="tag">${title}</p><p class="note">${src}</p>${rows.map(([n, v, cls, w]) => `<div class="cm-r ${cls}"><span>${n}</span><i style="--w:${w}%"></i><b>${v}</b></div>`).join('')}<p class="cm-f">${foot}</p></div>`;
const s15 = {
  n: 15, ch: 'Mercado', mode: '2d', title: 'Asadito frente al mercado', data: ['8_Historia', 'A122:H131'],
  src: 'Fuentes: Womply vía FSR Magazine (2019); Bloom Intelligence (jun 2026); Toast (Q1 2026). Los estudios de regreso son de Estados Unidos. Asadito: 8_Historia, filas 98 y 123-126.',
  steps: [{ note: 'Comparamos lado a lado solo donde la medida se parece. Asadito concentra más venta de viernes a domingo que los restaurantes del estudio de Womply: 64 y 69 contra 54. A 30 días regresa 4.4% de los clientes nuevos en San Jerónimo y 5.6% en Satélite, en el rango del mercado según Bloom. Sin acciones de lealtad el mercado está en 7%; con ellas llega a casi 30%. Cuando decimos lealtad hablamos de la suma de lo que hace volver: que la comida sepa bien, que el servicio sea bueno y rápido, y además acciones que invitan a regresar, como puntos o sellos, mensajes después de la visita o una recompensa. El 30% de Toast mide a quienes se inscribieron en un programa. No hay dato sólido de marisquerías casual en México.' }],
  build() {
    const p = tpl(page('vsm'), `<h1 class="rv">Asadito frente al mercado</h1>
      <div class="grid3 cm-g">
        ${cmp('Venta de la semana de viernes a domingo', 'Womply vía FSR Magazine (36,000 restaurantes, 2019)', [['Mercado', '54%', '', 54], [SJ, '64%', 'sj', 64], [SA, '69%', 'sa', 69]], 'Asadito concentra más el fin de semana que el promedio.')}
        ${cmp('Clientes nuevos que regresan en 30 días', 'Bloom Intelligence: 12.7% de quien llega caminando regresa; 36% de esos, en 30 días', [['Mercado', '4.6%', '', 46], [SJ, '4.4%', 'sj', 44], [SA, '5.6%', 'sa', 56]], 'Asadito está en el rango del mercado.')}
        ${cmp('Clientes nuevos que regresan', 'Toast, Q1 2026 (EE. UU.)', [['Mercado sin acciones de lealtad', '7.0%', '', 7 / 30 * 100], [SJ, '5.1%', 'sj', 5.1 / 30 * 100], [SA, '7.2%', 'sa', 7.2 / 30 * 100], ['Mercado con acciones de lealtad', 'casi 30%', 'lz', 100]], 'Con acciones de lealtad, el mercado llega a casi 30%.')}
      </div>
      <p class="pnote rv"><b>Qué es lealtad.</b> ${LEALTAD}</p>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.cm-r i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.1, delay: i => .6 + i * .08, ease: 'expo.out' }); } };
  },
};

export const PART1 = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15];
