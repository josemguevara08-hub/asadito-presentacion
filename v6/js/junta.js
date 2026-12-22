/* Junta del 22 de diciembre de 2026: la calle de Asadito, 19 láminas en 30 minutos.
   Cada lámina es un lugar de la misma calle (calle.js dibuja el mundo; aquí va lo que se dice).
   Fuentes: Excel v16 (8_Historia, Las_Piezas, Carta_Precios), Excel "Asadito por sucursal 2027" (todo el dinero y los tres
   escenarios), Excel v17 (cuadre), cuestionario de las visitas (15 al 19 de dic), focus group de diciembre, 10 participantes. */
import { C, $, $$, fmt, REDUCE, svg } from './paper.js';
import { lugar } from './calle.js';

const money = v => (v < 0 ? '−$' : '$') + fmt(Math.abs(Math.round(v)));
const LINK = {
  form: 'https://docs.google.com/forms/d/1dyNjqOUrY_Ao6rwh_IqXFsj-ZNKJgb9nZx4J8riGWpc/edit#responses',
  fotos: 'https://drive.google.com/drive/folders/1EOKw-FguE7C-MRn5qAyowsUS3feM9bd0',
  focus: 'https://docs.google.com/document/d/1fKL7HsgORGkxblZfa-Mgx5euhaOAVwaIcWmzgQn33oI/edit',
};

/* ---------- datos por sucursal: Excel "Asadito por sucursal 2027" ---------- */
const S = {
  sj: { n: 'San Jerónimo', tk: 590, fc: .2415, hoy: 1887, inv: 173750, invS: 149784, deja: 447.515, need: 335, meta: 37 },
  sa: { n: 'Satélite', tk: 543, fc: .3614, hoy: 2013, inv: 226250, invS: 195043, deja: 346.7598, need: 562, meta: 33 },
};
const NEED = S.sj.need + S.sa.need;                                              // 897
const PCT = k => Math.round(S[k].fc * 100);
const MES = ['feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESL = ['febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* Los tres escenarios (Excel v17, Junta_Escenarios). dia = personas más al día; ac = personas acumuladas de la campaña y sus regresos (las que pagan el plan).
   esp es el "Esperado" del Excel "Asadito por sucursal 2027", tal cual; opt y pes son su "Optimista" y su "Pesimista" (regresan 15 y 7 u 8 de cada 100),
   con la gente de la campaña en el rango alto y bajo del presupuesto (1,150 y 650; el esperado trae 860). El pesimista nunca va arriba del esperado. */
const TRAE = { pes: 650, esp: 860, opt: 1150 };
const F = {
  sj: { opt: { dia: [3.67, 12.01, 23.02, 28.34, 32.0, 36.0, 39.0, 43.0, 46.0, 50.0, 53.0], ac: [72.21, 236.69, 521.51, 690, 788.95, 861.16, 917.33, 964.13, 1009.59, 1052.38, 1095.17] },
    esp: { dia: [3, 10, 19, 24, 27, 29, 32, 34, 37, 39, 42], ac: [54, 177, 390, 508, 574, 620, 654, 683, 710, 735, 760] },
    pes: { dia: [2.51, 8.27, 14.53, 18.76, 20.0, 20.0, 21.0, 22.0, 23.0, 24.0, 25.0], ac: [40.81, 133.78, 294.77, 374.88, 415.7, 441.4, 459.53, 473.9, 486.74, 498.84, 510.93] } },
  sa: { opt: { dia: [4.67, 14.35, 27.36, 32.67, 37.34, 41.0, 45.0, 49.0, 53.0, 57.0, 61.0], ac: [86.92, 284.83, 628.49, 843.78, 970.81, 1063.08, 1133.95, 1194.13, 1251.63, 1305.12, 1358.6] },
    esp: { dia: [3, 11, 22, 28, 31, 34, 37, 39, 43, 45, 48], ac: [65, 213, 470, 621, 706, 764, 808, 844, 878, 910, 942] },
    pes: { dia: [3, 9.02, 17.29, 21.51, 21.76, 23.0, 24.0, 25.0, 26.0, 27.0, 29.0], ac: [49.13, 160.99, 355.23, 458.02, 510.17, 543.43, 566.86, 585, 601.63, 616.74, 631.86] } },
};
/* escenario con costo de operación: apagado de inicio (ver el final del archivo) */
const OP = { on: false, act: false, v: { re: true, tk: true, ge: false } };
const INVJ0 = Math.round(4e5 / 1.16); let INVJ = INVJ0;
/* una sola función para la gráfica, las fechas y el respaldo */
const serie = (k, c) => {
  if (k !== 'ju') { const s = S[k], f = F[k][c]; return { n: s.n, dia: f.dia, din: f.ac.map(v => v * s.deja), inv: s.invS, meta: s.meta }; }
  const a = serie('sj', c), b = serie('sa', c); return { n: 'Las dos juntas', dia: a.dia.map((v, i) => v + b.dia[i]), din: a.din.map((v, i) => v + b.din[i]), inv: INVJ, meta: a.meta + b.meta };
};
const llega = (k, c) => { const s = serie(k, c); return s.dia.findIndex(v => v >= s.meta); };
const paga = (k, c) => { const s = serie(k, c); return s.din.findIndex(v => v >= s.inv); };
/* en qué parte del mes se paga, si la gente llega pareja dentro del mes */
const parte = (k, c) => { const s = serie(k, c), m = paga(k, c); if (m < 0) return 'No en 2027'; const p = m ? s.din[m - 1] : 0, f = (s.inv - p) / (s.din[m] - p); return (f < 1 / 3 ? 'inicio' : f < 2 / 3 ? 'mediados' : 'fines') + ' de ' + MESL[m]; };
/* si al redondear parece que llegó y no llegó, se muestra con un decimal */
const mues = (v, meta) => v < meta && Math.round(v) >= meta ? v.toFixed(1) : String(Math.round(v));
const roas = (k, m) => Math.round(F[k].esp.ac[m] * S[k].tk / S[k].invS * 100);
const roi = (k, m) => Math.round((F[k].esp.ac[m] * S[k].deja / S[k].invS - 1) * 100);
const pc = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';

/* ---------- íconos ---------- */
const I = {
  eye: '<path d="M1.8 12S5.6 5 12 5s10.2 7 10.2 7-3.8 7-10.2 7S1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.6 15.6L21.5 21.5"/>',
  id: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.3"/><path d="M5 16c.6-1.6 2-2.4 3.5-2.4S11.4 14.4 12 16M14.5 10h4.5M14.5 13.5h3"/>',
  door: '<path d="M5.5 21V3h11v18M3 21h18"/><circle cx="13.5" cy="12" r="1" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20.2s-7.6-4.6-9.1-9.3C1.9 7.6 4.1 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 2.9 0 5.1 2.6 4.1 5.9-1.5 4.7-9.1 9.3-9.1 9.3z"/>',
  chart: '<path d="M3.5 20.5h17M6.5 17v-5M11 17V8M15.5 17v-7M20 17V5"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.6-.6-.6-2.6z"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  plate: '<circle cx="12.5" cy="13" r="7.5"/><circle cx="12.5" cy="13" r="3.8"/><path d="M2 4.5v5.5M2 7.2h1.6M22.2 4.5v9"/>',
  tag: '<path d="M3 12.2V3h9.2l8.8 8.8-9.2 9.2z"/><circle cx="7.6" cy="7.6" r="1.6"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  team: '<circle cx="9" cy="7.8" r="3.1"/><circle cx="17.2" cy="9" r="2.5"/><path d="M2.8 20c0-3.6 2.7-6.2 6.2-6.2s6.2 2.6 6.2 6.2M15.4 14.4c3.1 0 5.8 2.2 5.8 5.6"/>',
  pot: '<path d="M4 10.5h16v5.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16zM2 10.5h2M20 10.5h2M9 7.5c-.6-.9.6-1.7 0-2.7M12 7.5c-.6-.9.6-1.7 0-2.7M15 7.5c-.6-.9.6-1.7 0-2.7"/>',
  store: '<path d="M3.5 9.5L5 4h14l1.5 5.5M3.5 9.5h17M3.5 9.5c0 1.7 1.3 2.8 2.9 2.8S9.2 11.2 9.2 9.5c0 1.7 1.3 2.8 2.8 2.8s2.8-1.1 2.8-2.8c0 1.7 1.3 2.8 2.9 2.8s2.8-1.1 2.8-2.8M5 12.3V20.5h14v-8.2M10 20.5v-5h4v5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.2 0-2.2-.5-2.7-1.3M12 6.3v11.4"/>',
  chat: '<path d="M3.5 4.5h17v11.5h-11l-6 4.5z"/>',
  pin: '<path d="M12 21.5s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10.5" r="2.4"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  loop: '<path d="M4 12a8 8 0 0 1 13.8-5.5M20 12a8 8 0 0 1-13.8 5.5"/><path d="M18.3 2.8v4.1h-4.1M5.7 21.2v-4.1h4.1"/>',
  poster: '<rect x="6" y="2.5" width="12" height="16" rx="1"/><path d="M9 7h6M9 10h6M9 13h3M12 18.5V21.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3.2 6l8.8 7.2L20.8 6"/>',
  camera: '<path d="M3.5 8h3.4l2-2.7h6.2l2 2.7h3.4v11.5h-17z"/><circle cx="12" cy="13.3" r="3.6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  hand: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5v-5a1.5 1.5 0 0 1 3 0V10M13 9.5V6a1.5 1.5 0 0 1 3 0v6.5M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.6-2.2L3.6 14.9a1.6 1.6 0 0 1 2.4-2.1L7 14"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
};
const ic = k => `<svg class="yi" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg>`;

/* ---------- piezas ---------- */
const sec = (cls, html) => { const e = document.createElement('section'); e.className = 'y y-' + cls; e.innerHTML = html; return e; };
const T = () => REDUCE ? 0 : window.__inst ? .1 : .85;                           // espera a que la cámara llegue
const AIC = { Operaciones: 'store', Piso: 'store', Caja: 'card', Cocina: 'pot', Marketing: 'chat', 'PR y B2B': 'hand', Finanzas: 'coin', Sistemas: 'gear', Dirección: 'chart', Todos: 'team' };
/* la idea de cada área es un letrero de la calle; nunca va encima de un dato. v: placa (en poste) o pizarra (en la banqueta) */
const letrero = (area, t, pos = 'r', v = 'placa') => `<aside class="y-sg p-${pos} v-${v}"><div>${ic(AIC[area] || 'spark')}<p>${t}</p></div></aside>`;
const per = (cls = '') => `<svg class="yp ${cls}" viewBox="0 0 20 40"><use href="#y-per"/></svg>`;
const gente = (n, f) => Array.from({ length: n }, (_, i) => per(typeof f === 'function' ? f(i) : f || '')).join('');
const pts = (n, f) => Array.from({ length: n }, (_, i) => `<i class="${f(i) || ''}"></i>`).join('');
const sale = (els, d = 0, o = {}) => { els = [].concat(els).filter(Boolean); if (REDUCE || !els.length) return; gsap.fromTo(els, { opacity: 0, y: o.y ?? 18 }, { opacity: 1, y: 0, duration: o.dur || .8, delay: d, stagger: o.st ?? .08, ease: 'expo.out', clearProps: 'opacity,transform' }); };
const brota = (els, d = 0, o = {}) => { els = [].concat(els).filter(Boolean); if (REDUCE || !els.length) return; gsap.fromTo(els, { scale: 0 }, { scale: 1, transformOrigin: '50% 100%', duration: o.dur || .5, delay: d, stagger: o.st ?? .012, ease: 'back.out(2)' }); };
const crece = (els, d = 0, o = {}) => { els = [].concat(els).filter(Boolean); if (REDUCE || !els.length) return; const y = o.y; gsap.fromTo(els, y ? { scaleY: 0 } : { scaleX: 0 }, { ...(y ? { scaleY: 1 } : { scaleX: 1 }), transformOrigin: o.org || (y ? 'bottom' : 'left'), duration: o.dur || 1.1, delay: d, stagger: o.st ?? .06, ease: 'expo.out' }); };
const cuenta = (el, to, o = {}) => { if (!el) return; const put = v => { el.textContent = (o.pre || '') + fmt(v) + (o.post || ''); }; if (REDUCE) return put(to); const v = { x: o.from || 0 }; put(v.x); gsap.to(v, { x: to, duration: o.dur || 1.4, delay: o.d || 0, ease: 'power3.out', onUpdate: () => put(v.x) }); };
const clavado = p => { const e = $('.y-sg', p); if (e && !REDUCE) gsap.fromTo(e, { yPercent: 130 }, { yPercent: 0, duration: 1, delay: T() + .9, ease: 'back.out(1.3)' }); };
const simple = (p, f) => ({ el: p, enter(k) { clavado(p); f && f(T(), k); } });
const chips = (cls, ls, on) => `<div class="y-ch ${cls}" role="group">${ls.map(([k, n]) => `<button data-k="${k}" class="${k === on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const CH = { a: 'Objetivos', b: 'De dónde partimos', c: 'Lo que vimos', d: 'De vernos a volver', e: 'El plan', f: 'Si se paga', g: 'Qué cambiar', h: 'Cómo medir' };
if (typeof document !== 'undefined' && document.body && !document.getElementById('y-sprite')) {
  const d = document.createElement('div'); d.id = 'y-sprite';
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="y-per" viewBox="0 0 20 40"><circle cx="10" cy="6.2" r="5.2"/><path d="M3.2 15.5c0-2.4 1.9-4.2 4.2-4.2h5.2c2.3 0 4.2 1.8 4.2 4.2v9.8c0 1.2-.9 2-2 2h-.7l-.7 10.2c-.1 1.1-1 1.9-2.1 1.9h-.6c-1.1 0-2-.8-2.1-1.9l-.7-10.2h-.7c-1.1 0-2-.8-2-2z"/></symbol></defs></svg>';
  document.body.appendChild(d);
}
/* la cámara de cada lámina */
const cam = (i, o = {}) => ({ x: lugar(i), z: .28, road: 58, sol: i / 18, llena: .25 + i * .035, ...o });

/* ============ 1. Portada ============ */
const j1 = {
  ch: CH.a, title: '¿Cómo atacamos el problema?', w: cam(0, { x: 150, z: 1, road: 104, cielo: 'manana', llena: .5, sol: .6 }),
  steps: [{ note: 'Treinta minutos. Venimos del diagnóstico; hoy vemos cómo el plan de medios nos acerca a los 3,000 comensales al mes, qué aprendimos yendo como clientes a la competencia y cómo vamos a medir cada paso. Vamos a caminar por la calle de Asadito, de la mañana a la noche.' }],
  build: () => ({ el: sec('port', `<img class="lg" src="../img/logo_azul.webp" alt="Asadito de Mar">
      <h1>¿Cómo atacamos el problema?</h1>
      <p class="le">Plan a la vista 2027, San Jerónimo y Satélite: qué aprendimos, cuánto cuesta, cuándo se paga y cómo lo medimos.</p>
      <p class="fe">Grupo Zeru, Marketing. Junta del 22 de diciembre de 2026.</p>`), enter() {} }),
};

/* ============ 2. Objetivos ============ */
const j2 = {
  ch: CH.a, title: 'Tres cosas que queremos dejar claras hoy', w: cam(1, { cielo: 'manana' }),
  steps: [{ note: 'Tres objetivos. Uno: mostrar cómo el plan de medios ayuda a llegar, con el tiempo, a 3,000 comensales al mes en cada sucursal. Dos: explicar cómo alguien que nos ve termina comiendo con nosotros, y vuelve. Tres: acordar con qué herramientas medimos cada paso para decidir dónde ajustar. Hoy estamos en unos 1,950 comensales al mes por sucursal. Los letreros de la calle son ideas de cómo cada área puede ayudarnos a medir o a vender lo que proponemos; al final las juntamos.' }],
  build() {
    const c = (n, vis, t, d) => `<article><div class="vz">${vis}</div><h2><i>${n}</i>${t}</h2><p>${d}</p></article>`;
    const p = sec('obj', `<h1>Tres cosas que queremos dejar claras hoy</h1>
      <div class="y-b"><div class="tr">
        ${c(1, `<div class="g">${gente(45, i => i < 30 ? 'az' : 'cb')}</div>`, 'El plan de medios nos acerca a 3,000', 'Cuánta gente más trae y cuándo se paga')}
        ${c(2, `<div class="em">${[100, 62, 34, 15].map(w => `<i style="width:${w}%"></i>`).join('')}</div>`, 'De que nos vean a que vuelvan', 'Cuántos pasan cada paso y por qué importan los leads')}
        ${c(3, `<div class="hh">${['ElCheff', 'Simphony', 'SevenRooms', 'Luyoa', 'Google', 'Meta'].map(t => `<span>${t}</span>`).join('')}</div>`, 'Medir cada paso con lo que ya tenemos', 'Para decidir con datos dónde ajustar')}
      </div>
      <div class="mt"><div class="ln"><i></i><u style="left:65%"></u></div><p class="hoy" style="left:65%"><b data-n>1,950</b> comensales al mes hoy, en promedio por sucursal</p><p class="eq"><b>3,000</b> punto de equilibrio</p></div></div>
      ${letrero('Todos', 'En la calle van apareciendo letreros: cómo puede ayudarnos cada área a medir o a vender la idea.', 'l')}`);
    return simple(p, t => { brota($$('.g .yp', p), t); crece($$('.em i', p), t + .2, { org: 'center', st: .14 }); sale($$('.hh span', p), t + .3); crece($('.ln i', p), t + .5, { dur: 1.8 }); cuenta($('[data-n]', p), 1950, { d: t + .5 }); });
  },
};

/* ============ 3. De dónde partimos ============ */
const DIAS = { sj: [30, 43, 51, 53, 75, 100, 106], sa: [28, 35, 39, 46, 70, 126, 128] };
const j3 = {
  ch: CH.b, title: 'De dónde partimos: el hueco está de lunes a jueves', data: ['8_Historia', 'A52:F64'], w: cam(2, { cielo: 'dia' }),
  src: 'Diagnóstico de demanda presentado el 2 de diciembre: 14,760 cuentas de ElCheff, 12,221 reservas de OpenTable, registros de SevenRooms y 167 encuestas en mesa. Personas por día de abril a octubre de 2026 (Excel v16, 8_Historia). Cada personita es una persona al día: 100 son 3,000 al mes. Faltan = (3,000 − comensales de hoy) ÷ 30.',
  steps: [
    { note: 'Así encontramos el problema: cruzamos casi 15 mil cuentas, 12 mil reservas y 167 encuestas.' },
    { note: 'El fin de semana ya llegamos a 99 personas al día; de lunes a jueves no. Y de cada 100 clientes nuevos, solo vuelven 5 en San Jerónimo y 7 en Satélite.' },
    { note: 'Por eso nuestros clientes clave son Miguel, que come cerca de su oficina entre semana, y Enrique, que sale en familia el fin de semana. Miguel es el hueco; Enrique ya llega.' },
    { note: 'Entonces, ¿cuántos faltan? Cada personita es una persona al día; 100 son 3,000 al mes. En San Jerónimo faltan 37 al día y en Satélite 33. Lo propuesto por el equipo de Marketing fue sumar 225 por semana. Lo que no teníamos era la voz de los clientes: por eso fuimos a la competencia como clientes y los escuchamos en un focus group.' },
  ],
  build() {
    const M = 135, bar = (v, c) => `<i class="${c}" style="height:${v / M * 100}%"><em>${v}</em></i>`;
    const falt = k => `<div class="fl ${k}"><div class="g">${gente(100, i => i < 100 - S[k].meta ? 'gr' : k)}</div><p><b>+${S[k].meta}</b>al día en<br>${S[k].n}</p></div>`;
    const p = sec('part', `<h1>De dónde partimos: el hueco está de lunes a jueves</h1>
      <div class="y-b">
        <section class="c0"><h2>Cómo lo encontramos</h2>${[['14,760', 'cuentas de ElCheff'], ['12,221', 'reservas de OpenTable'], ['167', 'encuestas en mesa'], ['3', 'meses de SevenRooms']].map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</section>
        <section class="c1"><h2>El problema</h2>
          <div class="dy"><u style="bottom:calc(30px + (100% - 30px) * ${99 / M})"><b>99 al día</b></u>${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<div class="${i < 4 ? 'lj' : ''}"><div class="bb">${bar(DIAS.sj[i], 'sj')}${bar(DIAS.sa[i], 'sa')}</div><span>${d}</span></div>`).join('')}</div>
          <p class="lg"><i class="sj"></i>San Jerónimo<i class="sa"></i>Satélite</p>
          <div class="rt"><span>De cada 100 nuevos vuelven</span><div><div class="pp">${pts(100, i => i < 5 ? 'sj' : '')}</div><b class="sj">5</b></div><div><div class="pp">${pts(100, i => i < 7 ? 'sa' : '')}</div><b class="sa">7</b></div></div></section>
        <section class="c2"><h2>A quién buscamos</h2><div class="bp"><figure><img src="../img/miguel_solo.webp" alt=""><figcaption><b>Miguel, 36</b>Entre semana, cerca de su oficina<em>Es el hueco</em></figcaption></figure><figure><img src="../img/enrique_solo.webp" alt=""><figcaption><b>Enrique, 48</b>Fin de semana, en familia<em class="ok">Ya llega</em></figcaption></figure></div></section>
        <section class="c3"><h2>Cuántos faltan</h2>${falt('sj')}${falt('sa')}<p class="pr">Lo propuesto: <b>+225 por semana</b> en cada sucursal</p></section>
      </div>
      <p class="nx">${ic('chat')}Nos faltaba la voz de los clientes. Por eso fuimos como clientes a la competencia y los escuchamos en un focus group.</p>
      ${letrero('Piso', 'Piso puede ayudarnos a confirmar quién es Miguel: preguntar "¿vienen de la oficina?" y anotarlo en SevenRooms.', 'r')}`);
    let prev = -1;
    const set = (k, t) => {
      $$('.y-b > section', p).forEach((e, i) => { const on = i <= k, was = e.classList.contains('on'); e.classList.toggle('on', on); e.classList.toggle('cur', i === k); if (on && !was) sale(e, t); });
      $('.nx', p).classList.toggle('on', k >= 3); $('.y-sg', p).classList.toggle('off', k < 2);
      if (k > prev) { if (k === 1) crece($$('.dy i', p), t + .2, { y: 1, st: .05 }); if (k === 3) { brota([...$$('.fl.sj .yp.sj', p), ...$$('.fl.sa .yp.sa', p)], t + .4, { st: .025 }); sale($('.nx', p), t + 2.2); } }
      if (k === 2 && prev < 2) clavado(p); prev = k;
    };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 4. Mystery shopper: el tiempo ============ */
const ligas = `<nav class="y-lk"><a href="${LINK.form}" target="_blank" rel="noopener">${ic('link')}Respuestas</a><a href="${LINK.fotos}" target="_blank" rel="noopener">${ic('camera')}Fotos</a></nav>`;
const STAY = [
  ['El Corazón de Mar', 'Comida entre semana', '15:20 a 16:20', 60], ['El Camarón Guasaveño', 'Comida entre semana', '14:48 a 15:54', 66], ['Chili’s', 'Comida entre semana', '14:07 a 15:40', 82],
  ['Barrita de Mar', 'Sábado', '12:22 a 13:41', 79], ['Los Arcos', 'Afterwork, una persona', '19:02 a 19:50', 48], ['Fisher’s House', 'Afterwork', '19:50 a 21:30', 100],
];
const reloj = (m, cls, sub) => { const r = 88, c = 2 * Math.PI * r; return `<figure class="rj ${cls}"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="100" class="ca"/><circle cx="110" cy="110" r="${r}" class="bg"/><circle cx="110" cy="110" r="${r}" class="fg" transform="rotate(-90 110 110)" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - m / 120)).toFixed(1)}" data-c="${c.toFixed(1)}" data-o="${(c * (1 - m / 120)).toFixed(1)}"/>${Array.from({ length: 12 }, (_, i) => `<line x1="110" y1="34" x2="110" y2="${i % 3 ? 40 : 46}" transform="rotate(${i * 30} 110 110)"/>`).join('')}</svg><b><span data-m="${m}">${m}</span><small>min</small></b><figcaption>${sub}</figcaption></figure>`; };
const j4 = {
  ch: CH.c, title: 'Entre semana, una comida fuera dura hora y cuarto', w: cam(3, { cielo: 'dia', x: lugar(3) - 60 }),
  src: 'Cuestionario de las visitas, 15 al 19 de diciembre de 2026: hora de llegada y de salida de cada respuesta. Comida entre semana: 7 respuestas en El Camarón Guasaveño, El Corazón de Mar y Chili’s, promedio 72 minutos (Chili’s: 82, promedio de sus tres respuestas). Asadito no se visitó: su dato es la estancia de mesas de dos de lunes a jueves en SevenRooms (28-ago a 31-oct). Dos horas de comida: focus group del 17 de diciembre.',
  steps: [{ note: 'El mystery shopper es ir como cliente a la competencia y anotar lo mismo en todos lados. Lo primero que medimos fue cuánto dura la visita completa, de que te sientas a que te vas. Entre semana, en la comida, el promedio fue 72 minutos: hora y cuarto. En Asadito, una mesa de dos se queda 107 minutos en San Jerónimo y 85 en Satélite. Y varias mesas de oficina que ya estaban cuando llegamos seguían ahí cuando nos fuimos. Esto nos dice que quien sale a comer fuera entre semana no tiene solo una hora: tiene un horario más flexible, y en el focus group nos dijeron que su comida es de dos horas.' }],
  build() {
    const p = sec('est', `<h1>Entre semana, una comida fuera dura hora y cuarto</h1>
      <div class="y-b">
        <div class="wy">${ic('search')}<p>Fuimos como clientes a seis lugares y medimos la visita completa: de que te sientas a que te vas.</p>${ligas}</div>
        <div class="rjs">${reloj(72, 'mk', 'La competencia, comida entre semana')}${reloj(107, 'sj', 'Asadito San Jerónimo, mesa de dos')}${reloj(85, 'sa', 'Asadito Satélite, mesa de dos')}<p>La vuelta completa son las 2 horas de comida que nos contaron en el focus group</p></div>
        <div class="bs">${STAY.map(([n, o, h, m]) => `<div><p><b>${n}</b><small>${o}, ${h}</small></p><span><i style="width:${m / 120 * 100}%"><em>${m} min</em></i></span></div>`).join('')}<div class="ax"><p></p><span>${[0, 30, 60, 90, 120].map(v => `<small style="left:${v / 120 * 100}%">${v === 60 ? '1 hora' : v === 120 ? '2 horas' : v}</small>`).join('')}</span></div></div>
        <ul>
          <li>${ic('team')}<p><b>Varias mesas de oficina ya estaban al llegar y seguían ahí al irnos</b>El Corazón de Mar, Chili’s y El Camarón Guasaveño</p></li>
          <li>${ic('clock')}<p><b>La cuenta tardó más de 10 minutos en 2 de 6 lugares</b>Y en Chili’s, las 3 respuestas anotaron un error</p></li>
          <li>${ic('store')}<p><b>De menos de la mitad a 3 de cada 4 mesas ocupadas</b>El Camarón Guasaveño, de 2:48 a 3:54 de la tarde</p></li>
        </ul>
      </div>
      ${letrero('Operaciones', 'Operaciones puede ayudarnos a medir la estancia real: que SevenRooms registre a qué hora se sienta y a qué hora se va cada mesa.', 'r')}`);
    return simple(p, t => { if (REDUCE) return; $$('.rj .fg', p).forEach((c, i) => gsap.fromTo(c, { strokeDashoffset: +c.dataset.c }, { strokeDashoffset: +c.dataset.o, duration: 2, delay: t + i * .25, ease: 'power2.out' })); $$('[data-m]', p).forEach((e, i) => cuenta(e, +e.dataset.m, { d: t + i * .25, dur: 2 })); crece($$('.bs i', p), t + .3); });
  },
};

/* ============ 5. Mystery shopper: el plato ============ */
const PLATE = [
  ['camaron_plato', 'Camarones al gusto', 'El Camarón Guasaveño', '$349, 250 g', 'Ensalada, papas y arroz llenan el plato', 1],
  ['camaron_tostada', 'Tostada de atún', 'El Camarón Guasaveño', '$266', 'Cama de aguacate y torre de zanahoria; el atún, poco', 1],
  ['corazon_filete', 'Filete de pescado', 'El Corazón de Mar', '$280, 200 g', '"la porción muy generosa y guarniciones sustanciosas"', 1],
  ['arcos_aguachile', 'Aguachile de camarón', 'Los Arcos', '$294, 180 g', 'Justa, pero "muy acompañada de tostadas y verduras"', 1],
  ['barrita_ceviche', 'Ceviche', 'Barrita de Mar', '$139, 120 g', 'Solo, sin acompañar; "le hacía falta sal y sabor"', 0],
  ['fishers_ceviche', 'Ceviche', 'Fisher’s House', '$230, 150 g', 'Porción chica; "bajaron mucho su calidad"', 0],
];
const j5 = {
  ch: CH.c, title: 'Lo que hace ver abundante un plato', w: cam(4, { cielo: 'dia', x: lugar(4) - 500 }),
  src: 'Cuestionario de las visitas: platillo, precio en carta, gramaje, nota, porción contra precio y "¿volverías?". Volverían: 7 de 7 donde la porción se calificó generosa o muy acompañada; 0 de 3 donde se calificó justa o chica. Fotos tomadas en cada visita. Aguachile por cada 100 g: $309 ÷ 200 g en El Camarón Guasaveño, $294 ÷ 180 g en Los Arcos y $309 ÷ 120 g en Barrita de Mar.',
  steps: [{ note: 'Lo segundo fue el plato. En los lugares donde volveríamos, la porción se veía grande, pero no siempre por la proteína: en El Camarón Guasaveño la tostada de atún llevaba una cama de aguacate y una torre de zanahoria, y el plato de camarones llevaba ensalada, papas y arroz. Los Arcos sirve un aguachile justo, pero muy acompañado de tostadas y verduras. Donde la porción se vio justa o chica, como en Barrita de Mar y Fisher’s, no volveríamos. Se puede mejorar cómo se ve el plato sin subir la proteína.' }],
  build() {
    const p = sec('pla', `<h1>Lo que hace ver abundante un plato</h1>
      <div class="y-b">
        <div class="ph">${PLATE.map(([img, d, w, pr, obs, v]) => `<figure class="${v ? 'si' : 'no'}"><img src="../img/ms/${img}.webp" alt="${d}, ${w}"><span class="vb">${ic('heart')}${v ? 'Volvería' : 'No volvería'}</span><figcaption><b>${d}</b><small>${w}, ${pr}</small><span>${obs}</span></figcaption></figure>`).join('')}</div>
        <aside>
          <div class="nn"><div class="pp">${gente(7, 'az')}</div><b>7 de 7</b><p>volverían donde la porción se vio generosa o muy acompañada</p></div>
          <div class="nn no"><div class="pp">${gente(3, 'gr')}</div><b>0 de 3</b><p>volverían donde se vio justa o chica</p></div>
          <div class="ag"><p>Lo que cuestan 100 g de aguachile</p>${[['El Camarón Guasaveño', 155], ['Los Arcos', 163], ['Barrita de Mar', 258]].map(([n, v]) => `<div><small>${n}</small><span><i style="width:${v / 258 * 100}%"></i></span><b>$${v}</b></div>`).join('')}</div>
          ${ligas}
        </aside>
      </div>
      ${letrero('Cocina', 'Cocina puede ayudarnos a probar guarniciones que llenen el aguachile y el coctel.', 'r')}`);
    return simple(p, t => { if (REDUCE) return; gsap.fromTo($$('.ph img', p), { scale: 1.18 }, { scale: 1, duration: 2, delay: i => t - .4 + i * .07, ease: 'power2.out' }); brota($$('.nn .yp', p), t + .3, { st: .07 }); crece($$('.ag i', p), t + .7); });
  },
};

/* ============ 6. Mystery shopper: la mesa y el pago ============ */
const j6 = {
  ch: CH.c, title: 'Lo que pasa en la mesa y al pagar', w: cam(5, { cielo: 'dia', x: lugar(5) - 700 }),
  src: 'Cuestionario de las visitas: "¿Te invitaron a volver?", "¿Te pidieron reseña en Google o una encuesta?", "¿Te recomendó algún platillo?", trato del mesero, pantallas, promociones y música. Chili’s: 4 de las 5 personas que fueron notaron el cambio de trato al pedir el "3 para mí". Fotos de Chili’s San Jerónimo (16 de dic), Barrita de Mar Satélite (19 de dic) y Fisher’s House Altavista (17 de dic).',
  steps: [{ note: 'Lo tercero, la mesa y el cierre. En Chili’s la oferta está en la mesa: el "3 para mí" desde 199 pesos y un QR de cashback. Barrita tiene una ruleta de cumpleaños patrocinada por una marca de tequila. Pero al pagar, nadie hizo nada: en ninguna de las 10 respuestas nos pidieron reseña, y solo Los Arcos nos invitó a volver, de palabra, con el nombre del mesero. Solo Los Arcos recomendó un platillo. Y en Chili’s, cuatro de los cinco que fuimos notamos que el trato cambió al pedir el menú ejecutivo.' }],
  build() {
    const f = (img, b, s, alt) => `<figure><img src="../img/ms/${img}.webp" alt="${alt}"><figcaption><b>${b}</b>${s}</figcaption></figure>`;
    const d = (k, n, on, b, s, x = '') => `<article><div class="pp">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}">${ic(k)}</i>`).join('')}</div><b>${b}</b><p>${s}</p>${x ? `<small>${x}</small>` : ''}</article>`;
    const p = sec('mes', `<h1>Lo que pasa en la mesa y al pagar</h1>
      <div class="y-b">
        <div class="ph">${f('chilis_menu', 'Chili’s: la oferta está en la mesa', '"3 para mí" desde $199, toda la semana', "Menú 3 para mí de Chili's")}${f('chilis_clip', 'QR en la mesa y en el ticket', 'Cashback de hasta $150', 'QR de cashback en la mesa')}${f('barrita_ruleta', 'Barrita: ruleta de cumpleaños', 'Con una marca de tequila', 'Ruleta de cumpleaños')}${f('fishers_ambiente', 'Fisher’s: no se puede platicar', 'Videos musicales "como si fueran antro"', "Ambiente de Fisher's")}</div>
        <div class="st">${d('star', 10, 0, '0 de 10', 'respuestas dicen que les pidieron reseña o encuesta')}${d('heart', 6, 1, '1 de 6', 'lugares nos invitó a volver', 'Los Arcos: el mesero, por su nombre')}${d('chat', 6, 1, '1 de 6', 'lugares nos recomendó un platillo', 'También Los Arcos')}${d('team', 5, 4, '4 de 5', 'en Chili’s notamos que el trato cambió al pedir el ejecutivo')}</div>
      </div>
      ${letrero('Piso', 'Piso puede ayudarnos a contar lo que hoy nadie hace: marcar en la comanda si se ofreció la tarjeta y si se pidió la reseña.', 'l', 'pizarra')}`);
    $('.y-b', p).insertAdjacentHTML('beforeend', ligas);
    return simple(p, t => { if (REDUCE) return; gsap.fromTo($$('.ph img', p), { scale: 1.18 }, { scale: 1, duration: 2, delay: i => t - .4 + i * .08, ease: 'power2.out' }); brota($$('.st .pp i', p), t + .2, { st: .03 }); });
  },
};

/* ============ 7. Ni uno ni otro: la conclusión de las visitas ============ */
const j7 = {
  ch: CH.c, title: 'Hoy no llegamos ni a uno ni a otro', osc: 1, w: cam(6, { cielo: 'azul', z: .64, llena: .45 }),
  src: 'Cuestionario de las visitas. Los Arcos: 5 de 5 en servicio, ambiente, comida, porción y precio, y limpieza. El Camarón Guasaveño: porción "generosa" en 3 de 3 respuestas, servicio de 1 y 2 de 5, y 3 de 3 volverían; "tienen su concepto bien definido para el godín". Asadito gana en calidad o sabor de la comida en 9 de 10 respuestas; la competencia gana en porciones en 5 de 10. Miguel y Enrique: focus group, 10 participantes.',
  steps: [
    { note: 'Esta es la lámina más importante de lo que vimos. Los Arcos gana con el servicio: fue el único con 5 de 5 en todo. El Guasaveño gana con el plato lleno: con un servicio de 1 y 2 de 5, los tres volverían por la porción y el precio. Asadito gana en calidad en 9 de 10 respuestas, pero hoy no se entiende ni como uno ni como otro.' },
    { note: 'Y son dos clientes distintos. De lunes a jueves llega Miguel, y su vara es el Guasaveño: plato lleno y precio claro. El fin de semana llega Enrique, y su vara es Los Arcos: un mesero presente, sin ser invasivo. Un mismo Asadito, con dos formas de recibir. Más adelante les proponemos decidir qué camino manda en la marca.' },
  ],
  build() {
    const p = sec('neu', `<div class="y-b">
        <h1><span class="u">Hoy no llegamos ni a uno ni a otro</span><span class="d">Cada uno es la vara de un cliente distinto</span></h1>
        <div class="tr">
          <article class="l"><div class="u"><h2>El apapacho</h2><b>5 de 5</b><p>en todo: el único lugar que lo sacó</p></div><div class="d"><img src="../img/enrique_solo.webp" alt=""><div><em>El fin de semana</em><h2>Enrique mide el servicio</h2><p>Un mesero presente, sin tener que buscarlo y sin ser invasivo</p></div></div></article>
          <article class="m"><div class="u"><h2>La mejor comida</h2><b>9 de 10</b><p>dicen que en calidad gana Asadito, pero no se entiende como Los Arcos ni como el Guasaveño</p></div><div class="d"><h2>Un mismo Asadito, dos formas de recibir</h2></div></article>
          <article class="r"><div class="u"><h2>El plato lleno</h2><b>3 de 3</b><p>volverían por la porción y el precio, con un servicio de 1 y 2 de 5</p></div><div class="d"><img src="../img/miguel_solo.webp" alt=""><div><em>De lunes a jueves</em><h2>Miguel mide el plato</h2><p>Que se vea lleno y tenga un precio claro, cerca de su oficina</p></div></div></article>
        </div>
      </div>`);
    const set = (k, t, an) => { p.classList.toggle('k1', k >= 1); if (!an) return; if (k >= 1) { sale($$('h1 .d', p), t); sale($$('article .d', p), t + .25, { st: .15 }); } else sale($$('article .u', p), t, { st: .15 }); };
    return { el: p, enter(k) { set(k, T(), true); }, step(k) { set(k, .05, true); } };
  },
};

/* ============ 8. En sus palabras ============
   Título: la conclusión. Debajo: la prueba. Abajo: cuántos de los 10 participantes la respaldan (conteo de Jose, 22-dic: 6 Migueles, 4 Enriques, 4 de ellos clientes frecuentes).
   Entre comillas, solo citas textuales. Lo de Elvia y Ruy va sin comillas: sale de notas. */
const FG = [
  ['Entre semana', 'mi', [
    ['La cercanía decide dónde se come entre semana', '"es muy importante que esté cerca"', 'Manu', 7, 'Lo dijeron 7 de 10'],
    ['Les gusta que haya música, si se puede platicar', '"tratan de mantenerla bajita para que las personas platiquen"', 'Manu, sobre un lugar que le gustó', 4, 'Lo dijeron 4 de 10'],
    ['El ejecutivo convence a quien ya lo probó', '"pagas poco y comes bien"', 'Roberto', 2, 'Lo dijeron 2 de 10'],
    ['Un lugar limpio invita a quedarse', '"Que los baños estén súper limpios, eso es muy importante para mí"', 'Vero', 3, 'Lo dijeron 3 de 10']]],
  ['El fin de semana', 'en', [
    ['Servicio atento, y porciones visibles en la carta', 'Le gusta que el capitán sea amable sin ser invasivo', 'Ruy', 5, 'Lo dijeron 5 de 10'],
    ['Aunque manejen, a 15 minutos a lo mucho', 'Siempre va en coche y prefiere quedarse en su zona', 'Elvia', 4, 'Lo dijeron 4 de 10']]],
  ['Para volver', 'vo', [
    ['La tarjeta de cliente frecuente gusta', '"Yo quiero esa tarjetita"', 'Vero', 5, '5 de 10: cuatro la tienen y una la quiere'],
    ['La quieren en el celular', 'La física se le queda en la guantera; la pide en el wallet', 'Ruy', 8, 'De acuerdo, 8 de 10']]],
];
const QUI = [
  ['chat', '10 participantes', 'De San Jerónimo y de la zona norte: Satélite, Atizapán y Perinorte'],
  ['clock', '6 Migueles', 'Salen a comer entre semana, desde el trabajo'],
  ['team', '4 Enriques', 'Salen en familia el fin de semana'],
  ['card', '4 ya son clientes frecuentes', 'Están entre esos mismos 10, en los dos perfiles'],
];
const j8 = {
  ch: CH.c, title: 'En sus palabras: cómo eligen dónde comer', w: cam(7, { cielo: 'oro' }),
  src: 'Focus group "Cómo elegimos dónde comer", diciembre de 2026, 10 participantes. Entre comillas, citas textuales; sin comillas, lo que contaron. Son 10 personas: orientan, no son estadística.',
  steps: [{ note: 'Primero, de dónde sale esto: diez participantes. Seis son Migueles, que salen a comer entre semana desde el trabajo, y cuatro son Enriques, que salen en familia el fin de semana. Cuatro de esos diez ya son clientes frecuentes. Son pocas personas, así que nos orientan, no son estadística. Arriba de cada tarjeta está la conclusión y abajo la prueba, con cuántos la respaldan. Entre semana decide la cercanía: siete de diez. Les gusta que haya música, siempre que se pueda platicar. El fin de semana, cinco de diez aprecian un servicio atento que no hostigue, y porciones que se vean desde la carta; y cuatro de diez manejan, pero quince minutos a lo mucho. Y para volver, la tarjeta gusta, y ocho de diez la quieren en el celular, que es justo como funciona Luyoa.' }],
  build() {
    const p = sec('voz', `<h1>En sus palabras: cómo eligen dónde comer</h1>
      <div class="qui">${QUI.map(([k, n, d]) => `<div>${ic(k)}<p><b>${n}</b>${d}</p></div>`).join('')}</div>
      <div class="y-b">${FG.map(([g, cl, cs]) => `<section class="${cl}"><h3>${g}</h3><div class="cs">${cs.map(([t, q, w, n, r]) => `<article><h2>${t}</h2><p class="q">${q}<cite>${w}</cite></p><div class="re"><span>${gente(10, i => i < n ? 'si' : 'no')}</span><b>${r}</b></div></article>`).join('')}</div></section>`).join('')}</div>
      ${letrero('Piso', 'Piso puede ayudarnos a agregar la tarjeta al celular del cliente al cerrar la cuenta.', 'l')}`);
    return simple(p, t => { sale($$('.qui > div', p), t, { st: .08 }); sale($$('article', p), t + .25, { st: .07 }); });
  },
};

/* ============ 9. El cruce: lo que vimos y lo que dijeron ============ */
const CRZ = [
  ['72 min', 'dura la comida entre semana', '"vamos a las 2. Y salimos como 5:30, 6"', 'Roberto', 'Ir por la comida larga'],
  ['7 de 7', 'volverían con el plato lleno', '"Lo primero que pruebo es el aguachile"', 'Manu', 'Un aguachile abundante'],
  ['5 de 5', 'en servicio, solo Los Arcos', 'Quiere un mesero presente', 'Helue', 'Servicio que acompañe'],
  ['Ruido', 'en Fisher’s: no se puede platicar', '"para que las personas platiquen"', 'Manu', 'Música que deje platicar'],
];
const SOR = [
  ['team', 'El veto', 'Quien no come mariscos puede cambiar el plan de todos', 'Enseñar arrachera y hamburguesa', 'A 1 de 10 ya le pasó; 2 de 10 no son fans del marisco'],
  ['tag', 'El precio que nadie ve', 'Las fotos gustan, pero sin precio parece caro', 'Foto con precio: ejecutivo de $290', '2 de 10 nos imaginan un poco caros'],
  ['coin', 'La botella sin inflar', 'Un cliente frecuente ya lo valora', 'Decirlo en la sobremesa de San Jerónimo', 'Lo mencionó una persona'],
  ['card', 'La tarjeta en la guantera', 'Un cliente la tiene, pero no la trae', 'Llevarla en el celular con Luyoa', '8 de 10 la quieren en el celular'],
];
const j9 = {
  ch: CH.c, title: 'Lo que vimos afuera y lo que dijeron los clientes, juntos', w: cam(8, { cielo: 'hueso' }),
  steps: [
    { src: 'Cuestionario de las visitas (15 al 19 de diciembre), focus group (10 participantes): citas textuales entre comillas; lo que contaron va sin comillas. 7 de 7: respuestas que calificaron la porción como generosa o muy acompañada. Manu habla de un lugar al que sí fue, La Capitana.', note: 'Este es el cruce de las dos investigaciones. Lo que vimos y lo que nos dijeron coincide en cuatro cosas: la comida entre semana es larga, el aguachile es la prueba de entrada, para Enrique la vara del servicio es Los Arcos, y poder platicar hace quedarse.' },
    { src: 'Cuestionario de las visitas y focus group. Ejecutivo de $290: Carta_Precios; en Satélite también hay uno de $245. Precio de la botella: lo que contó Ruy, no la carta. En Satélite el alcohol se vende por copa y con alimentos, por eso la idea de la botella es para San Jerónimo.', note: 'Y esto es lo que no esperábamos. Uno, el veto: quien no come mariscos puede cambiar el plan de toda la mesa, y Asadito sí tiene qué darle: arrachera y hamburguesa. Dos, el precio que nadie ve: las fotos gustan, pero sin precio imaginan que es caro. Tres, la botella sin inflar: un cliente frecuente ya lo valora y nadie lo dice. Cuatro, la tarjeta en la guantera: la quieren, pero en el celular. Y un aviso para Satélite: a una persona la frenan los rumores sobre el estacionamiento de Samara. Es una percepción, no un hecho, pero conviene saber qué se dice.' },
  ],
  build() {
    const p = sec('cru', `<h1><span class="k0">Lo que vimos y lo que dijeron coincide</span><span class="k1">Cuatro cosas que no esperábamos</span></h1>
      <div class="y-b"><div class="tb k0"><div class="h"><span>${ic('search')}Lo que vimos</span><span>${ic('chat')}Lo que dijeron</span><span>${ic('spark')}Entonces</span></div>
        ${CRZ.map(([n, a, q, w, s]) => `<div class="r"><p class="a"><b>${n}</b>${a}</p><p class="q">${q}<cite>${w}</cite></p><p class="s"><span>${s}</span></p></div>`).join('')}</div>
        <div class="tb k1">${SOR.map(([k, n, a, s, r]) => `<article>${ic(k)}<h2>${n}</h2><p>${a}</p><small class="rs">${r}</small><b>${s}</b></article>`).join('')}</div></div>
      <aside class="y-sg p-l v-alerta"><div>${ic('pin')}<p><b>Ojo en Satélite.</b> A una persona la frenan rumores sobre el estacionamiento de Samara. Es percepción, no un hecho.</p></div></aside>`);
    const set = (k, t) => { p.dataset.k = k; const tb = $('.tb.k' + k, p); sale($$('.r,article', tb), t, { st: .12 }); const e = $('.y-sg', p); e.classList.toggle('off', k < 1); if (k && !REDUCE) gsap.fromTo(e, { yPercent: 130 }, { yPercent: 0, duration: 1, delay: t + 1, ease: 'back.out(1.3)' }); };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 10. De que nos vean a que vuelvan (ejemplo ilustrativo) ============ */
const FST = [
  { k: 'eye', t: 'Visibilidad', q: 'Nos ven', n: 100, media: ['Pósters junto a oficinas', 'Convenios', 'Meta', 'Creadores', 'Google local'], tools: [['Meta Business Suite', 'alcance de cada anuncio'], ['Google Business Profile', 'vistas del perfil']],
    idea: ['PR y B2B', 'PR y B2B puede ayudarnos a contar cuántos nos ven por cada convenio: a cuántos empleados les llegó la invitación.'] },
  { k: 'search', t: 'Interés', q: 'Les da curiosidad', n: 60, media: ['Google local', 'QR en pósters y cartas', 'Videos con platillo y precio'], tools: [['Google Business Profile', 'rutas, llamadas y clics'], ['QR con origen', 'qué pieza escanearon']],
    idea: ['Sistemas', 'Sistemas puede ayudarnos a que cada QR lleve su origen, para saber qué pieza despertó la curiosidad.'] },
  { k: 'id', t: 'Leads', q: 'Dejan su dato', n: 30, media: ['Registro desde Meta', 'Código descargable', 'WhatsApp', 'Código por oficina'], tools: [['Meta Business Suite', 'registros por anuncio'], ['WhatsApp', 'chats con etiqueta'], ['SevenRooms', 'perfil de cada lead']], lead: 1,
    idea: ['Piso', 'Piso puede ayudarnos a que cada código se vuelva un lead: pedir nombre y teléfono al canjearlo.'] },
  { k: 'door', t: 'Conversión', q: 'Se sientan', n: 12, media: ['Promociones con código', 'Convenios', 'Evento piloto'], tools: [['Simphony', 'códigos canjeados en San Jerónimo'], ['ElCheff', 'códigos canjeados en Satélite'], ['Encuesta en mesa', '"¿cómo supieron de nosotros?"']],
    idea: ['Caja', 'Al cobrar, Caja puede ayudarnos a capturar el código: así sabemos qué medio trajo a esa mesa.'] },
  { k: 'heart', t: 'Fidelización', q: 'Vuelven', n: 5, media: ['Tarjeta en el celular', 'Mensaje para la segunda visita'], tools: [['Luyoa', 'sellos de cada visita'], ['SevenRooms', 'segunda visita'], ['OpenTable', 'regreso mes a mes']],
    idea: ['Operaciones', 'Operaciones puede ayudarnos a vender la tarjeta: contarle al cliente por qué le conviene ser parte.'] },
];
const RATE = [['card', 'Lealtad', 71], ['mail', 'Volanteo', 43], ['tag', 'Promociones con código', 24], ['hand', 'Actividades en sitio', 21], ['poster', 'Pósters y acciones de calle', 1], ['phone', 'Meta', .7], ['camera', 'Creadores de contenido', .5]];
const j10 = {
  ch: CH.d, title: 'De que nos vean a que vuelvan', w: cam(9, { cielo: 'dia', x: lugar(9) + 150, llena: .6 }),
  steps: [
    ...FST.map((f, i) => ({ src: 'Ejemplo ilustrativo para explicar cómo se va reduciendo la gente en cada paso: no son cifras de Asadito. Medios y herramientas: plan de medios y herramientas en uso.', note: ['Este es un ejemplo, no son nuestras cifras: imaginen que 100 personas nos ven. Aquí trabajan los pósters, los convenios, Meta, los creadores y Google local, y se mide con el alcance de Meta y las vistas de Google.', 'De esas 100, a 60 les da curiosidad: buscan el lugar, ven la carta, escanean el QR. Se mide con las rutas y llamadas de Google y con el origen de cada QR.', 'De esas 60, 30 dejan su dato: son leads. Un lead es alguien que ya levantó la mano: dejó su nombre, su teléfono o descargó un código. Importan porque se les vuelve a invitar sin pagar otro anuncio, y cuando canjean sabemos qué medio los trajo.', 'De esos 30, 12 se sientan a comer. Con los códigos en Simphony y ElCheff y la encuesta en mesa sabemos de dónde vino cada mesa.', 'Y de esos 12, 5 vuelven. Por eso conviene cuidar cada paso: si mejoramos uno, todos los que siguen suben.'][i] })),
    { src: 'Personas que se sientan por cada 1,000 que ven o reciben cada medio: tasas de planeación del equipo de Marketing (lealtad 1 de 14, volanteo 1 de 23, promociones con código 1 de 41, actividades en sitio 1 de 48, pósters y calle 1 de 1,000, Meta 1 de 1,450, creadores 1 de 2,000).', note: 'Y no todos los canales convierten igual. De cada 1,000 personas que ven un póster se sienta 1; de cada 1,000 que reciben una promoción con código, 24; con lealtad, 71. Los que están lejos de la mesa sirven para que nos conozcan; los que están cerca son los que sientan gente. Se necesitan los dos.' },
  ],
  build() {
    const p = sec('fun', `<h1><span class="k0">De que nos vean a que vuelvan</span><span class="k1">Y cada canal convierte distinto</span></h1>
      <div class="y-b">
        <div class="em">${FST.map((f, i) => `<div class="e" data-i="${i}"><div class="g">${gente(f.n, '')}</div><b>${f.n}</b><h2>${f.q}</h2><small>${f.t}</small></div>`).join('')}<p class="ej">Ejemplo, no son cifras de Asadito</p></div>
        <div class="dt"><div class="ld"><h3>Qué es un lead</h3><p>Alguien que ya levantó la mano: dejó su nombre, su teléfono o descargó un código. <b>Lo volvemos a invitar sin pagar otro anuncio.</b></p></div><div><h3>Lo que la mueve</h3><p class="me"></p></div><div><h3>Con qué la medimos</h3><ul class="to"></ul></div></div>
        <div class="ra"><p class="rh">De cada 1,000 personas que lo ven o lo reciben, se sientan</p>${RATE.map(([k, n, r]) => `<div><span class="ico">${ic(k)}</span><h2>${n}</h2><div class="g">${gente(Math.max(1, Math.round(r)), r < 1 ? 'me' : '')}</div><b>${r < 1 ? 'menos de 1' : r}</b></div>`).join('')}</div>
      </div>
      ${letrero('Piso', '', 'r')}`);
    let prev = -1;
    const set = (k, t) => {
      p.classList.toggle('rate', k > 4); const sg = $('.y-sg', p); sg.classList.toggle('off', k > 4);
      if (k > 4) { $$('.ra > div', p).forEach((e, i) => brota($$('.yp', e), t + i * .12, { st: .012 })); prev = k; return; }
      $$('.e', p).forEach((e, i) => { e.classList.toggle('on', i <= k); e.classList.toggle('cur', i === k); if (i <= k && i > prev) brota($$('.yp', e), t + (prev < 0 ? i * .1 : 0), { st: .008 }); });
      const f = FST[k]; $('.ld', p).classList.toggle('on', !!f.lead); $('.me', p).innerHTML = f.media.map(m => `<span>${m}</span>`).join(''); $('.to', p).innerHTML = f.tools.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
      $('.y-sg div', p).innerHTML = `${ic(AIC[f.idea[0]])}<p>${f.idea[1]}</p>`; clavado(p); sale($$('.dt > div', p), prev < 0 ? t : .1); prev = k;
    };
    return { el: p, enter(k) { set(k, T()); }, step(k) { if (k < prev) prev = k - 1; set(k, .05); } };
  },
};

/* ============ 11. El presupuesto completo, antes y ahora ============ */
// [línea, con IVA, subió o es nuevo]
const ANTES = [['Cartelera y pósters', 120000], ['Contenido y creadores', 90000], ['Cartas y photospot', 52000], ['Meta', 50000], ['BTL, pilotos y CRM', 43000], ['Contingencia', 27000], ['MUPIs', 20000]];
const AHORA = [['Pósters', 106720], ['Convenios, cartas y sampling', 100000, 1], ['Reserva para lo que funcione', 48000, 1], ['Google local', 45000, 1], ['Meta y remarketing', 35000], ['CRM y segunda visita', 20000], ['Material para promociones', 15000, 1], ['Evento piloto en San Jerónimo', 12000], ['Producción de contenido', 10000], ['Saldo para el calendario de pósters', 8280]];
const sumaP = l => l.reduce((a, x) => a + x[1], 0);
const j11 = {
  ch: CH.e, title: 'Lo que encontramos movió el dinero del plan', w: cam(10, { cielo: 'tarde' }),
  src: 'Cifras con IVA. Antes: "Plan a la vista 2027", sus siete líneas. Ahora: Excel "Asadito por sucursal 2027", sus diez líneas: San Jerónimo $173,750 y Satélite $226,250. El 10% a empresas cercanas tuvo 76 usos en diciembre y enero. Personas que se sientan por cada 1,000: tasas de planeación del equipo de Marketing.',
  steps: [{ note: 'Este es el presupuesto completo, antes y ahora. En azul, lo que subió o es nuevo. Los convenios con oficinas pasan de 52 mil a 100 mil, entra Google local con 45 mil, la reserva sube a 48 mil y hay material para promociones. Para eso bajan contenido y creadores, espectaculares y MUPIs, Meta, y BTL con CRM. ¿Por qué? Un ejemplo: antes se contemplaba que los espectaculares formarían parte del plan. Pero el 10% a empresas cercanas ya tuvo 76 usos en dos meses. Una pieza en la calle sienta a 1 de cada 1,000 personas; una promoción con código, a 24, y cada uso queda registrado en Simphony y ElCheff.' }],
  build() {
    const mx = 120000, fila = ([n, v, up]) => `<div class="r${up ? ' up' : ''}"><span>${n}</span><div><i style="width:${v / mx * 100}%"></i></div><b>${money(v)}</b></div>`;
    const p = sec('bud', `<h1>Lo que encontramos movió el dinero del plan</h1>
      <div class="y-b">
        <section><h2>Antes<b>${money(sumaP(ANTES))}</b></h2>${ANTES.map(fila).join('')}
          <div class="pq"><p><b>1 de cada 1,000</b>se sienta con una pieza en la calle</p><p><b>24 de cada 1,000</b>se sientan con un código</p></div></section>
        <section class="ah"><h2>Ahora<b>${money(sumaP(AHORA))}</b></h2>${AHORA.map(fila).join('')}</section>
      </div>
      <p class="y-iv"><i></i>Subió o es nuevo<span>Cifras con IVA</span></p>
      ${letrero('PR y B2B', 'PR y B2B puede ayudarnos a que cada oficina tenga su propio código.', 'r')}`);
    return simple(p, t => { sale($$('section:first-child .r', p), t, { st: .05 }); sale($$('.ah .r', p), t + .4, { st: .05 }); crece($$('.r i', p), t + .3, { st: .04 }); sale($$('.pq p', p), t + 1.2, { st: .2 }); });
  },
};

/* ============ 12. De cada $100, cuánto nos queda ============ */
const j12 = {
  ch: CH.f, title: 'De cada $100 que cobramos, ¿cuánto nos queda?', w: cam(11, { cielo: 'tarde' }),
  src: 'Ticket por persona sin IVA de abril a octubre de 2026 (Excel v16, 8_Historia): $590 en San Jerónimo y $543 en Satélite. Costo de alimentos, bebidas y materia prima de noviembre: 24.15% en Escenaria (San Jerónimo) y 36.14% en Satélite. Margen de contribución = ticket sin IVA menos ese costo: 75.85% y 63.86%, como se acordó con Dirección y Finanzas. Personas para pagar el plan = gasto sin IVA ($149,784 y $195,043) ÷ lo que deja cada una.',
  steps: [
    { note: 'De acuerdo con nuestras consultas de datos con ustedes, acordamos calcular el margen de contribución solo con el porcentaje del costo de los alimentos. Empecemos: cuando una mesa paga 116 pesos, 16 son IVA y van al SAT. Nos quedan 100. Cada círculo es un peso.' },
    { note: 'De esos 100 se van los alimentos, las bebidas y la materia prima: 24 en San Jerónimo y 36 en Satélite, porque ahí se venden más menús ejecutivos.' },
    { note: `Lo que queda es el margen de contribución: 76 de cada 100 en San Jerónimo y 64 en Satélite. Cada persona deja ${money(S.sj.deja)} en San Jerónimo y ${money(S.sa.deja)} en Satélite. Para pagar su parte del plan, San Jerónimo necesita ${S.sj.need} personas extra y Satélite ${S.sa.need}.` },
  ],
  build() {
    let s = 'sj', K = 0;
    const p = sec('mar', `<h1>De cada $100 que cobramos, ¿cuánto nos queda?</h1>${chips('su', [['sj', 'San Jerónimo'], ['sa', 'Satélite']], 'sj')}
      <div class="y-b">
        <div class="mo"><div class="iv"><div>${pts(16, () => '')}</div><p>La mesa paga <b>$116</b><br><b>$16</b> son IVA, para el SAT</p></div><div class="co">${pts(100, () => '')}</div></div>
        <div class="tx">
          <p class="ac">${OP.act ? 'Este escenario suma el <b>costo de operación</b>: nómina, renta, luz y gas. Usa el supuesto de trabajo de la junta del 15 de diciembre, igual en las dos sucursales:' : 'De acuerdo con nuestras consultas de datos con ustedes, acordamos calcular el margen de contribución <b>solo con el porcentaje del costo de los alimentos</b>. Esto es lo que nos da:'}</p>
          <div class="it on" data-k="0"><b>$100</b><span>es lo nuestro, ya sin IVA</span></div>
          <div class="it f" data-k="1"><b data-f></b><span>alimentos, bebidas y materia prima</span></div>${OP.act ? `
          <div class="it o" data-k="1"><b>−$${OPM.ope}</b><span>operación: nómina, renta, luz y gas</span></div>` : ''}
          <div class="it q" data-k="2"><b data-q></b><span>margen de contribución</span></div>
          <div class="re" data-k="2"><p><b data-ct></b>deja cada persona, de un ticket de <span data-tk></span></p><p><b data-nd></b>pagan su parte del plan: <span data-wk></span> por semana en 13 semanas</p></div>
        </div>
      </div>
      <p class="y-iv">Cifras sin IVA</p>
      ${letrero('Cocina', 'Cocina puede ayudarnos a que este número sea exacto: actualizar en ElCheff el costo de cada receta cuando cambie un precio.', 'l')}`);
    const co = $$('.co i', p);
    const paint = (k, t, an) => {
      const f = PCT(s); $('[data-f]', p).textContent = '−$' + (OP.act ? OPM.com : f); $('[data-q]', p).textContent = '$' + (100 - f); $('[data-ct]', p).textContent = money(S[s].deja); $('[data-tk]', p).textContent = money(S[s].tk); $('[data-nd]', p).textContent = fmt(S[s].need) + ' personas'; $('[data-wk]', p).textContent = 'unas ' + Math.round(S[s].need / 13);
      const pv = co.map(c => c.className); co.forEach((c, i) => c.className = k >= 1 && i < f ? (OP.act && i >= OPM.com ? 'f o' : 'f') : k >= 2 ? 'q' : '');
      $$('.tx [data-k]', p).forEach(e => { const on = +e.dataset.k <= k, was = e.classList.contains('on'); e.classList.toggle('on', on); if (on && !was && an) sale(e, t); });
      $('.iv', p).classList.toggle('no', k >= 1); if (an && !REDUCE) gsap.fromTo(co.filter((c, i) => c.className && c.className !== pv[i]), { scale: .2 }, { scale: 1, duration: .5, delay: t, stagger: .012, ease: 'back.out(2)' });
    };
    const set = (k, t) => { paint(k, t, true); $('.y-sg', p).classList.toggle('off', k < 2); if (k >= 2 && K < 2) clavado(p); K = k; };
    $$('.y-ch.su button', p).forEach(b => b.onclick = () => { s = b.dataset.k; $$('.y-ch.su button', p).forEach(x => x.classList.toggle('on', x === b)); paint(K, 0, true); });
    return { el: p, enter(k) { K = -1; set(k, T()); if (!REDUCE && k === 0) gsap.fromTo(co, { scale: 0 }, { scale: 1, duration: .45, delay: T(), stagger: .008, ease: 'back.out(2)' }); }, step(k) { set(k, .05); } };
  },
};

/* ============ 13. ROAS y ROI, con monedas ============ */
const j13 = {
  ch: CH.f, title: '¿Ganamos con la campaña?', w: cam(12, { cielo: 'oro' }),
  src: 'Cifras sin IVA, caso esperado: venta acumulada de la gente que trae la campaña y sus regresos (Excel "Asadito por sucursal 2027"). ROAS (retorno de la inversión publicitaria) = venta ÷ gasto. ROI (retorno de la inversión) = (venta − comida − gasto) ÷ gasto. Comida: 24.15% de la venta en San Jerónimo y 36.14% en Satélite. Se recuperan los $100 con un ROAS de 132% en San Jerónimo y 157% en Satélite. Importes redondeados.',
  steps: [
    { note: `Cada moneda son 10 pesos. Sigan los 100 pesos de San Jerónimo, de izquierda a derecha. Pusimos 100 en la campaña. Con eso se vendieron 154: ese es el ROAS, 154%. De esa venta, 37 se fueron en comida. Nos quedaron 117: recuperamos los 100 y ganamos 17. Ese es el ROI, más 17%. Ahora Satélite, en abril: vendimos 131, que suena bien, pero la comida costó 47 y quedaron 84. Todavía faltan 16 para recuperar lo que pusimos: ROI de menos 16%. Por eso vemos los dos: el ROAS dice cuánto se vendió y el ROI dice si ganamos.` },
    { note: `Y así se ve en diciembre, con la gente que vuelve. San Jerónimo vende ${roas('sj', 10)} por cada 100 y gana ${roi('sj', 10)}. Satélite vende ${roas('sa', 10)} y gana ${roi('sa', 10)}. Las dos ya recuperaron lo que pusimos.` },
  ],
  build() {
    const p = sec('roi', `<h1>¿Ganamos con la campaña?</h1>
      <div class="y-b"><p class="me"><span>En abril, al terminar la campaña</span><span>En diciembre, con la gente que vuelve</span></p>
        <div class="tb"><div class="r th"><span></span><span>Pusimos</span><span class="ra">Vendimos<em>ROAS</em></span><span>${OP.act ? 'Comida y operación' : 'Se fue en comida'}</span><span>Nos quedó</span><span class="ro">¿Ganamos?<em>ROI</em></span></div>
          ${['sj', 'sa'].map(k => `<div class="r fi ${k}"><h2>${S[k].n}</h2>${[0, 1, 2, 3].map(j => `<div class="c"><b></b>${j === 1 ? '<small></small>' : ''}<div class="mo"></div></div>`).join('')}<div class="g"><b></b><p></p></div></div>`).join('')}</div>
        <p class="le"><i></i>Cada moneda son $10</p></div>
      <p class="y-iv">Cifras sin IVA</p>
      ${letrero('Finanzas', 'Finanzas puede ayudarnos a confirmar el costo de alimentos de cada sucursal.', 'r')}`);
    /* v pesos en monedas de $10; la última puede ir incompleta. cls(i) pinta cada moneda */
    const mon = (v, cls) => Array.from({ length: Math.ceil(v / 10) }, (_, i) => `<i class="${cls(i)}" style="--p:${Math.min(1, v / 10 - i)}"></i>`).join('');
    const set = (k, t) => {
      const m = k ? 10 : 2; $$('.me span', p).forEach((e, i) => e.classList.toggle('on', i === k));
      ['sj', 'sa'].forEach((s, i) => { const v = roas(s, m), co = Math.round(v * S[s].fc), q = v - co, r = roi(s, m), e = $('.fi.' + s, p), C = $$('.c', e), d = t + i * 1.5;
        const val = [100, v, co, q], cl = [() => 'gr', () => '', () => 'co', j => j < 10 ? '' : 'ga'];
        C.forEach((x, j) => { $('b', x).textContent = (j === 2 ? '−$' : '$') + val[j]; $('.mo', x).innerHTML = j === 3 && q < 100 ? Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.floor(q / 10) ? '' : 'fa'}" style="--p:${i < Math.floor(q / 10) ? 1 : Math.max(0, q / 10 - i)}"></i>`).join('') : mon(val[j], cl[j]); });
        $('small', e).textContent = `ROAS de ${v}%`;
        const g = $('.g', e); g.className = 'g ' + (r < 0 ? 'neg' : 'pos'); $('b', g).textContent = r < 0 ? `Faltan $${100 - q}` : `Sí, $${q - 100}`; $('p', g).textContent = `ROI de ${pc(r)}`;
        [...C, g].forEach((x, j) => { sale(x, d + j * .35); brota($$('i', x), d + j * .35 + .1, { st: .012, dur: .35 }); }); });
    };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 14. Los tres escenarios ============ */
const MESDE = (k, c, f) => { const m = f(k, c); return m < 0 ? null : MESL[m]; };
const may = t => t.charAt(0).toUpperCase() + t.slice(1);
/* si no se paga en 2027 (solo pasa con costo de operación), dice cuánto falta */
const cuando = (s, k) => { const m = MESDE(s, k, paga); if (m) return `<b>${may(m)}</b>`; const z = serie(s, k); return `<b class="no">Falta ${Math.max(1, Math.round((1 - z.din[10] / z.inv) * 100))}%</b>`; };
const opFrase = () => { const si = ESC.filter(([k]) => paga('sj', k) >= 0 && paga('sa', k) >= 0).map(e => 'el ' + e[1].toLowerCase()), n = `con ${fmt(S.sj.need + S.sa.need)} personas extra`; return si.length === 3 ? `<b>En los tres el plan se paga en 2027</b>, ${n}.` : si.length ? `<b>El plan se paga en 2027 en ${si.join(' y en ')}</b>, ${n}, ya con comida y operación.` : `<b>Así, el plan no se paga en 2027.</b> Hacen falta ${fmt(S.sj.need + S.sa.need)} personas extra.`; };
const ESC = [['pes', 'Pesimista', 8, '7 u 8'], ['esp', 'Esperado', 12, '12'], ['opt', 'Optimista', 15, '15']];
const j14 = {
  ch: CH.f, title: 'Los tres escenarios', w: cam(13, { cielo: 'oro' }),
  src: `Los tres escenarios: Excel "Asadito por sucursal 2027". Gente de la campaña: rango bajo, base y alto del presupuesto, hasta abril. Llegar a 3,000 pide ${S.sj.meta} más al día en San Jerónimo y ${S.sa.meta} en Satélite. Hoy vuelven 5 y 7 de cada 100. Es una proyección, no fechas garantizadas.`,
  steps: [{ note: `Son tres escenarios. Cambian dos cosas: cuánta gente trae la campaña, que va de 650 a 1,150 personas según el rango del presupuesto, y cuántos clientes nuevos vuelven. En los tres el plan se paga en 2027, con ${fmt(NEED)} personas extra, pero no al mismo tiempo. En el optimista se paga en abril en las dos sucursales; en el esperado, en abril San Jerónimo y en mayo Satélite; en el pesimista, en mayo y en agosto. Llegar a 3,000 al mes toma más: en el esperado, Satélite llega en julio y San Jerónimo en octubre; en el optimista, en junio y agosto; en el pesimista no llegamos en 2027: cierran diciembre a 4 y 12 personas al día de la meta. Los tres suponen que cambiamos horario y ofertas; sin eso, no llegamos en 2027.` }],
  build() {
    const p = sec('dos', `<h1>Los tres escenarios</h1>
      <div class="y-b">
        <p class="ig">${ic('coin')}<span>${OP.act ? opFrase() : `<b>En los tres el plan se paga en 2027</b>, con ${fmt(NEED)} personas extra. Lo que cambia es cuándo.`}</span></p>
        <div class="es">${ESC.map(([k, n, g, t]) => { const f = s => { const m = MESDE(s, k, llega); return m ? `<b>${may(m)}</b>` : `<b class="no">Faltan ${S[s].meta - Math.round(F[s][k].dia[10])}</b>`; }; return `<article class="${k}"><h2>${n}</h2><div class="pp">${gente(g)}</div><p>Vuelven ${t} de cada 100 y la campaña trae ${fmt(OP.act && OP.v.ge ? Math.round(TRAE[k] * 1.1) : TRAE[k])} personas</p><div class="re"><span class="th"><i></i><em>San Jerónimo</em><em>Satélite</em></span><span><i>Se paga</i>${cuando('sj', k)}${cuando('sa', k)}</span><span><i>3,000 al mes</i>${f('sj')}${f('sa')}</span></div></article>`; }).join('')}</div>
        <p class="sn">${ic('clock')}${OP.act ? 'A diciembre: Faltan, personas al día; Falta %, del plan.' : 'Faltan: personas al día en diciembre.'} Sin cambio de horario y ofertas, no llegamos en 2027.</p>
      </div>
      ${letrero('Finanzas', 'Finanzas puede ayudarnos a revisar el ticket de cada mes.', 'l')}`);
    return simple(p, t => { sale($('.ig', p), t); sale($$('.es article', p), t + .5, { st: .25 }); $$('.es article', p).forEach((e, i) => brota($$('.yp', e), t + .8 + i * .25, { st: .03 })); sale($('.sn', p), t + 1.6); });
  },
};

/* ============ 15. La gráfica: los tres escenarios contra la meta ============ */
const COLE = { pes: '#FFA08C', esp: '#FFFFFF', opt: '#8FE0C0' };
const j15 = {
  ch: CH.f, title: 'Cuándo se paga el plan y cuándo llegamos a 3,000', osc: 1, w: cam(14, { cielo: 'noche', z: .2 }),
  src: 'Los tres escenarios: Excel "Asadito por sucursal 2027". Números: personas más al día en cada mes. 1: cuando la gente de la campaña (650, 860 y 1,150 según el rango del presupuesto), ya pagada la comida, cubre lo que cuesta el plan: $149,784 en San Jerónimo y $195,043 en Satélite, sin IVA. 2: personas más al día para 3,000 al mes. "Faltan" es a diciembre. Es una proyección.',
  steps: [
    { note: 'San Jerónimo. Son tres líneas, una por escenario, y dos rayas punteadas. La uno pasa por el momento en que cada escenario paga el plan: el optimista a mediados de abril, el esperado a fines de abril y el pesimista a mediados de mayo. La dos es la meta, 37 personas más al día, que son las que faltan para 3,000 al mes. El esperado la alcanza en octubre: arranca con 3 en febrero, va por 27 en junio y llega a 37. El optimista llega antes, en agosto. El pesimista cierra diciembre en 25: le faltan 12.' },
    { note: 'Satélite. El plan cuesta más aquí, porque lleva más pósters y convenios, y la comida pesa más. El optimista lo paga a fines de abril, el esperado a mediados de mayo y el pesimista hasta fines de agosto. La meta son 33 más al día: el esperado llega en julio y el optimista en junio. El pesimista cierra en 29: le faltan 4.' },
    { note: 'Las dos juntas. El plan completo se paga a mediados de abril en el optimista, al inicio de mayo en el esperado y a mediados de junio en el pesimista. La meta son 70 más al día, 6,000 comensales al mes entre ambas: el esperado llega en septiembre y el optimista en julio. El pesimista cierra en 54: le faltan 16.' },
  ],
  build() {
    let k = 'sj', tl = null;
    const p = sec('gra', `<h1>Cuándo se paga el plan y cuándo llegamos a 3,000</h1>${chips('su', [['sj', 'San Jerónimo'], ['sa', 'Satélite'], ['ju', 'Las dos juntas']], 'sj')}
      <div class="y-b"><svg class="cv"></svg><div class="ca">${[...ESC].reverse().map(([q, n]) => `<article class="${q}"><h2>${n}<small></small></h2><p><i>1</i><span>Se paga</span><b></b></p><p><i>2</i><span class="mt"></span><b></b></p></article>`).join('')}</div></div>
      ${letrero('Todos', 'Cada área puede ayudarnos a ver este avance: el tablero se revisa cada 2 semanas.', 'r')}`);
    const V = $('.cv', p);
    const draw = d0 => {
      tl && tl.kill(); V.innerHTML = '';
      const W = V.clientWidth || 1070, H = V.clientHeight || 560, n = 11, pl = 60, pr = 34, pt = 62, pb = 50, m1 = H - 50, bw = (W - pl - pr) / n, Q = ESC.map(e => [e[0], serie(k, e[0])]), meta = Q[0][1].meta, PG = Object.fromEntries(ESC.map(e => [e[0], paga(k, e[0])]));
      V.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const top = Math.max(...Q.map(q => q[1].dia[10])) * 1.12, st = top > 80 ? 20 : 10, X = i => pl + bw * (i + .5), Y = v => H - pb - (H - pt - pb) * v / top;
      const t = (x, y, tx, cl, an = 'middle', par = V) => { const e = svg('text', { x, y, 'text-anchor': an, class: cl }, par); e.textContent = tx; return e; };
      const num = (x, y, n, g) => { svg('circle', { cx: x, cy: y, r: 14, class: 'bn' }, g); t(x, y + 6.5, n, 'bt', 'middle', g); };
      for (let v = 0; v <= top; v += st) { svg('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'gl' }, V); t(pl - 12, Y(v) + 6, v ? '+' + v : '0', 'yl', 'end'); }
      MES.forEach((m, i) => { svg('line', { x1: X(i), x2: X(i), y1: m1, y2: m1 + 8, class: 'tk' }, V); t(X(i), m1 + 34, may(m), 'xl' + (Object.values(PG).includes(i) ? ' on' : '')); }); t(pl - 12, m1 + 34, '2027', 'xl', 'end');
      /* las dos rayas punteadas: 1 pasa por el mes en que cada línea paga el plan (se paga por acumulado, por eso no es un nivel fijo); 2, la meta de personas al día */
      const pp = ['opt', 'esp', 'pes'].filter(q => PG[q] >= 0).map(q => [X(PG[q]), Y(Q.find(z => z[0] === q)[1].dia[PG[q]])]);
      const bd = svg('g', { class: 'pg' }, V); if (pp.length) { svg('path', { d: `M${pp[0][0]},30L${pp.map(z => z.join(',')).join('L')}L${pp[pp.length - 1][0]},${m1}`, class: 'inv' }, bd); num(pp[0][0], 16, '1', bd); t(pp[0][0] + 24, 23, 'Se paga el plan', 'invt', 'start', bd); }
      svg('line', { x1: pl, x2: X(10), y1: Y(meta), y2: Y(meta), class: 'inv' }, V); num(pl + 16, Y(meta) - 22, '2', V); t(pl + 38, Y(meta) - 15, `Meta: +${meta} al día`, 'invt', 'start');
      const id = 'yc' + Math.round(performance.now()), rc = svg('rect', { x: 0, y: 0, width: W, height: H }, svg('clipPath', { id }, svg('defs', {}, V))), gr = svg('g', { 'clip-path': `url(#${id})` }, V), tops = [];
      Q.forEach(([q, s]) => svg('path', { d: 'M' + s.dia.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('L'), class: 'li ' + q, stroke: COLE[q] }, gr));
      /* cada mes, las personas más al día: optimista arriba, esperado en globo, pesimista abajo */
      const [P, E, O] = Q.map(q => q[1]);
      MES.forEach((_, i) => { const x = X(i), yo = Y(O.dia[i]), ye = Y(E.dia[i]), yp = Y(P.dia[i]), g = svg('g', { class: 'nm' }, V), te = mues(E.dia[i], meta), on = i === llega(k, 'esp') || i === PG.esp, w = te.length > 2 ? 66 : 56, tt = v => '+' + mues(v, meta);
        [[PG.opt, yo], [PG.pes, yp]].forEach(([z, y]) => z === i && svg('circle', { cx: x, cy: y, r: 9, class: 'pq' }, g));
        const r = svg('rect', { x: x - w / 2, y: ye - 15, width: w, height: 30, rx: 15, class: 'gb' + (on ? ' on' : '') }, g); t(x, ye + 7.5, '+' + te, 'gt', 'middle', g);
        if (i) { t(x, Math.min(yo, ye - 4) - 18, tt(O.dia[i]), 'no', 'middle', g).style.fill = COLE.opt; t(x, Math.max(yp, ye + 4) + 30, tt(P.dia[i]), 'no', 'middle', g).style.fill = COLE.pes; }
        g._x = x; tops.push(g); });
      [['opt', O], ['esp', E]].forEach(([q, s]) => { const m = llega(k, q); if (m < 0) return; const y = Y(s.dia[m]), g = svg('g', { class: 'cz' }, V); if (q === 'opt') svg('circle', { cx: X(m), cy: y, r: 9, fill: COLE[q] }, g); t(X(m) + (q === 'opt' ? 26 : 0), q === 'opt' ? Math.min(y, Y(E.dia[m]) - 4) - 42 : y + 46, may(MESL[m]), 'czt', q === 'opt' ? 'end' : 'middle', g).style.fill = q === 'opt' ? COLE.opt : '#FFD68A'; g._x = X(m); tops.push(g); });
      if (REDUCE) return;
      const D = 6, a = X(0), z = X(10), at = x => d0 + D * (x - a) / (z - a), o = { x: a }; tl = gsap.timeline(); rc.setAttribute('width', a);
      tl.to(o, { x: z + 2, duration: D, ease: 'none', onUpdate: () => rc.setAttribute('width', o.x) }, d0).fromTo(bd, { opacity: 0 }, { opacity: 1, duration: .8 }, at(pp.length ? pp[0][0] : z));
      tops.forEach(g => tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: .5 }, at(g._x)));
    };
    const lado = () => { $$('.y-ch.su button', p).forEach(b => b.classList.toggle('on', b.dataset.k === k)); ESC.forEach(([q]) => { const e = $('.ca .' + q, p), m = llega(k, q), s = serie(k, q); const v = mues(s.dia[10], s.meta), B = $$('b', e); $('small', e).textContent = `vuelven ${ESC.find(x => x[0] === q)[3].replace('cerca de', 'casi')} de 100`; $('.mt', e).textContent = `+${s.meta} al día`; B[0].textContent = may(parte(k, q)); B[0].className = paga(k, q) < 0 ? 'no' : ''; B[1].textContent = m >= 0 ? may(MESL[m]) : v.includes('.') ? 'Casi, en dic' : `Faltan ${s.meta - v}`; B[1].className = m >= 0 ? '' : 'no'; }); };
    const pon = d => { lado(); draw(d); if (d < .5) sale($$('.ca article', p), d, { st: .1 }); };
    $$('.y-ch.su button', p).forEach(b => b.onclick = () => { k = b.dataset.k; pon(.2); });
    const paso = (i, d) => { k = ['sj', 'sa', 'ju'][i]; pon(d); };
    return { el: p, enter(i) { clavado(p); requestAnimationFrame(() => paso(i, T() + .2)); }, step(i) { paso(i, .2); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ 16. Acciones en conjunto para llegar a 3,000 en 2027 ============
   Las personitas son el esperado: personas más al día en el mes en que cada sucursal llega (San Jerónimo octubre, 37; Satélite julio, 34, le faltan 33). Abajo, dónde quedan los tres escenarios. */
const ACC = [
  ['chat', 'mk', 'Que nos recomienden', 7, 6, 'Pedir la reseña al pagar', 'Marketing y Piso'],
  ['cal', 'mk2', 'Seguir con lo que funcionó', 3, 3, 'Con el presupuesto anual', 'Marketing'],
  ['loop', 're', 'Que los clientes nuevos vuelvan', 20, 16, 'Plato lleno, trato y tarjeta', 'Piso, Cocina y Marketing'],
  ['clock', 'ho', 'Cambio de horario y ofertas', 7, 9, 'Más horas y una oferta de sobremesa', 'Operaciones, Cocina y Dirección'],
];
const j16 = {
  ch: CH.f, title: 'Lo que tenemos que hacer juntos para llegar a 3,000 en 2027', osc: 1, w: cam(15, { cielo: 'noche', z: .23, llena: .85 }),
  src: 'Personitas: escenario esperado (Excel "Asadito por sucursal 2027"), en el mes en que cada sucursal llega a la meta. El pesimista es a diciembre. Aporte de Marketing en el esperado: campaña, recomendados y seguir con lo que funcionó, 10 de 37 (27%) en San Jerónimo y 9 de 34 (26%) en Satélite. Revisión de julio: menos de 25 o de 28 más al día.',
  steps: [
    { note: 'Si buscamos llegar al punto de equilibrio en 2027, estas acciones, de la mano con las demás áreas, aportarían hasta un 30% de lo que hace falta. Cada personita es una persona más al día. Así se arma el escenario esperado. En San Jerónimo, lo que va de la mano de Marketing son 10 de las 37; en Satélite, 9 de 34: la gente que llega recomendada y seguir con lo que funcionó.' },
    { note: 'Y así se completa la mesa: que los clientes nuevos vuelvan, con un plato que se vea lleno, el mismo trato para todos y la tarjeta en el celular, y el cambio de horario y ofertas. Debajo de cada sucursal están los tres escenarios. En San Jerónimo, el pesimista cierra diciembre en 25 de 37, el esperado llega en octubre y el optimista en agosto. En Satélite, 29 de 33, julio y junio. En julio hacemos un corte: si vamos por debajo de 25 más al día en San Jerónimo o de 28 en Satélite, cambiamos el plan a tiempo.' },
  ],
  build() {
    const gru = (a, j) => `<span class="${a[1]}">${gente(a[j], '')}<em>${a[j]}</em></span>`;
    const esc = s => ESC.map(([q, n]) => { const m = llega(s, q), mt = S[s].meta, v = Math.round(F[s][q].dia[m < 0 ? 10 : m]); return `<li class="${q}"><i style="--w:${Math.min(100, v / mt * 100)}%"></i><b>${n}</b><span>${m < 0 ? `${v} de ${mt}, faltan ${mt - v}` : `llegamos en ${MESL[m]}`}</span></li>`; }).join('');
    const fila = (s, m, j) => `<div class="fi"><h2>${S[s].n}<small>esperado, en ${m}</small></h2><div><div class="g"><div class="gm"><strong>${j === 3 ? '10 de 37' : '9 de 34'}, de la mano de Marketing</strong>${ACC.slice(0, 2).map(x => gru(x, j)).join('')}</div>${ACC.slice(2).map(x => gru(x, j)).join('')}</div><ul class="es">${esc(s)}</ul></div></div>`;
    const p = sec('acc', `<h1>Si buscamos llegar al punto de equilibrio en 2027, estas acciones, de la mano con las demás áreas, aportarían hasta un 30% de lo que hace falta.</h1>
      <div class="y-b"><div class="fs">${fila('sj', 'octubre', 3)}${fila('sa', 'julio', 4)}</div>
        <div class="ac">${ACC.map(([k, cl, n, , , q, w]) => `<article class="${cl}">${ic(k)}<div><h2>${n}</h2><p>${q}</p><small>${w}</small></div></article>`).join('')}</div></div>
      ${letrero('Dirección', 'Dirección puede ayudarnos a decidir en julio: con menos de 25 más al día en San Jerónimo o de 28 en Satélite, cambiamos el plan.', 'r')}`);
    const set = (k, t) => { const was = p.classList.contains('k1'); p.classList.toggle('k1', k > 0); $('.y-sg', p).classList.toggle('off', k < 1);
      if (!k) { brota($$('.mk .yp,.mk2 .yp', p), t, { st: .05 }); sale($$('article.mk,article.mk2', p), t + .5); sale($$('.es li', p), t + 1, { st: .1 }); crece($$('.es i', p), t + 1.1, { st: .1 }); } else { if (!was || t > .3) { brota($$('.re .yp,.ho .yp', p), t, { st: .025 }); sale($$('article.re,article.ho', p), t + .5); } clavado(p); } };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 17. Qué Asadito queremos ser, y qué probamos en piso ============ */
/* Cruce del 22-dic. Cuentas de salón de lunes a jueves, abril a octubre (San Jerónimo a septiembre): ElCheff_Cuentas. Detalle en Excel v17, Concepto_Evidencia. */
const EVI = [
  ['clock', 'Quien se queda, gasta más', '47%', 'de la venta de lunes a jueves en San Jerónimo la dejan mesas de más de 2 horas; en Satélite, 37%', 'Punto de venta'],
  ['tag', 'Precio claro antes que descuento', '43 y 44', 'personas al día en San Jerónimo, los días con más y con menos descuento. El ejecutivo de $290 lo piden 3 de cada 10', 'Punto de venta y carta'],
  ['music', 'La fiesta no es nuestro negocio', '7%', 'de la venta de lunes a jueves en San Jerónimo llega desde las 5:30; en Satélite, 13%. El alcohol es 22 y 17% de lo que vendemos', 'Punto de venta'],
  ['pot', 'Lo primero es el sazón', '16 de 32', 'opiniones bajas hablan de sabor o frescura; 8, de servicio, y 5, de porción', 'Google y Uber Eats'],
  ['plate', 'El plato lleno invita a volver', '7 de 7', 'volverían donde se vio lleno; donde se vio chico, 0 de 3. Y 5 de 10 participantes aprecian el servicio atento y ver la porción', 'Visitas y focus group'],
  ['loop', 'Quienes vuelven sostienen la casa', '37%', 'de las visitas en San Jerónimo las hacen 16 de cada 100 clientes, los que regresan; en Satélite, 22%', 'OpenTable'],
];
const PRU = [
  ['plate', 'Guarniciones que llenen el plato', 'Más tostadas y verduras en el aguachile y el coctel', '7 de 7', 'volverían donde el plato se vio lleno', 'Calificación de la porción en la encuesta'],
  ['camera', 'Todo nuestro material, más visual', 'Carta, mesa, pósters, redes y Google: llenos de fotos reales que respalden los gráficos, con porción y precio', '5 de 10', 'participantes quieren ver la porción antes de decidir', 'Qué platillos suben y qué pieza trae más códigos'],
  ['card', 'Recompensas que se sientan personales', 'Luyoa desde enero y SevenRooms: su platillo, su fecha y su mesero', '5 y 7 de 100', 'clientes nuevos vuelven hoy', 'Quién volvió y con qué recompensa'],
];
/* La sobremesa: qué hacen los demás. Chili's: vigente del 7-ene-2026 al 31-ene-2027; Fisher's, Barrita y Los Arcos: visitas del 16 al 19 de diciembre. */
const OTR = [['Chili’s', '"3 para mí" a $199, todos los días'], ['Fisher’s', 'Botellas a precio de súper, los miércoles'], ['Barrita de Mar', 'Ruleta de cumpleaños'], ['Los Arcos', 'Un ceviche de cortesía, sin descuento']];
const j17 = {
  ch: CH.g, title: 'Qué Asadito queremos ser, y qué probamos en piso', w: cam(16, { cielo: 'hueso', llena: .9 }),
  steps: [
    { src: 'Cuentas de salón de lunes a jueves, abril a octubre de 2026 (San Jerónimo a septiembre): 1,535 y 1,638. Descuento: días arriba y abajo de la mitad; en Satélite, 38 y 33 personas, diferencia no concluyente. Desde las 5:30: desde la apertura. Opiniones de 1 a 3 estrellas. Visitas: 10 respuestas de nuestro equipo. OpenTable: noviembre de 2025 a agosto de 2026. Mercado: OpenTable vía Publimetro (4-dic-2026) y Fortune (1-oct-2026).', note: 'Cruzamos todo lo que tenemos: punto de venta, OpenTable, Google, Uber Eats, las visitas a la competencia, el focus group y el mercado. Y apuntan al mismo lado: el reajuste es calidad para quedarse, con el plato lleno y el precio claro. No es cambiar de concepto; es cumplir lo que ya promete nuestro manual, un lugar sin prisa. Uno: quien se queda gasta más. Entre semana, en San Jerónimo, las mesas de más de dos horas son 3 de cada 10 y dejan casi la mitad de la venta: 748 pesos por persona contra 493. Dos: los días con más descuento no llega más gente en San Jerónimo; en Satélite la diferencia es chica y no es concluyente. En cambio el ejecutivo, que es un precio claro, lo piden 3 de cada 10. Tres: la fiesta hoy no es nuestro negocio; la noche es 7 y 13 por ciento de la venta entre semana, y esa gente gasta menos por persona. Cuatro: lo que más nos reclaman es el sabor, antes que la porción; por ahí se empieza. Cinco: donde el plato se vio lleno, volveríamos. Y seis: los pocos que regresan hacen más de una tercera parte de las visitas en San Jerónimo. Afuera pasa igual: Red Lobster perdió 23.5 millones de dólares en medio año con el camarón ilimitado, aunque no fue la única causa de su quiebra. ¿Qué nos haría cambiar de opinión? Que quien llega con promoción regrese igual o más; eso lo vamos a medir con los códigos.' },
    { src: 'Mesas a las 4 de la tarde: cuentas de salón de lunes a jueves abiertas antes de las 4 y cerradas después, abril a octubre de 2026 (San Jerónimo a septiembre). Lo que hacen los demás: visitas del 16 al 19 de diciembre; la vigencia de Chili’s, Promodescuentos. Porción: visitas y focus group. Regreso de clientes nuevos: SevenRooms (8_Historia). En Satélite el alcohol se vende por copa y con alimentos. Luyoa en contratación.', note: 'Y esto es lo que probamos en piso para llegar ahí. Primero, la sobremesa. En lugar de traer gente nueva en la noche, trabajamos con la que ya está sentada: a las 4 de la tarde, la mitad de las mesas del día en San Jerónimo sigue ahí, y en Satélite, más de una tercera parte. Queremos que se queden por el ambiente y por la oferta: café, postre, botana y bebida, con música que deje platicar. Y aquí abrimos la discusión: ¿nos atrevemos a una promoción agresiva? Los demás ya tienen la suya: Chili’s, su 3 para mí de 199 todos los días; Fisher’s, botellas a precio de súper los miércoles; Barrita, una ruleta de cumpleaños; y Los Arcos no descuenta, regala un ceviche. Si la hacemos, que sea solo en la sobremesa y con principio y fin, para no vivir del descuento. Ojo: en Satélite el alcohol se vende por copa y con alimentos. Además, tres pruebas: guarniciones que llenen el plato sin subir la proteína; todo nuestro material más visual, no solo la carta: también lo que va en la mesa, los pósters, las redes y Google, lleno de fotos reales que respalden los gráficos y enseñen porción y precio, siempre que el platillo llegue como en la foto; y recompensas personales con Luyoa y SevenRooms.' },
  ],
  build() {
    const p = sec('ope', `<h1><span class="k0">El reajuste que indican los datos</span><span class="k1">Lo que probamos en piso</span></h1>
      <div class="y-b"><div class="de k0">
          <article class="con"><h2>Calidad para quedarse, con el plato lleno</h2><p>Es cumplir lo que ya promete nuestro manual: un lugar sin prisa.</p>
            <dl><dt>Se queda</dt><dd>El lugar: 4.8 y 4.7 en Google</dd><dt>Se ajusta</dt><dd>Sazón constante, guarniciones, porción y precio a la vista, y cerrar bien la visita</dd><dt>No conviene</dt><dd>Vivir del descuento, de la fiesta o de lo ilimitado</dd></dl></article>
          <div class="ev">${EVI.map(([k, t, n, d, f]) => `<article><h3>${ic(k)}${t}</h3><b>${n}</b><p>${d}</p><small>${f}</small></article>`).join('')}</div>
          <p class="co"><span>Afuera pasa igual: 88% de los comensales en México ve muy importante la relación calidad-precio, y Red Lobster perdió 23.5 millones de dólares en medio año con el camarón ilimitado.</span><b>¿Vamos por aquí?</b></p></div>
        <div class="pr k1">
          <article class="sob"><h2>${ic('clock')}La sobremesa, nuestro mejor momento</h2><p>Que se queden por el ambiente y por la oferta: café, postre, botana y bebida, con música para platicar.</p>
            <div class="da"><b>51%</b><span>de las mesas del día sigue sentada a las 4 de la tarde en San Jerónimo; en Satélite, 36%</span></div>
            <div class="dis"><h3>${ic('chat')}¿Nos atrevemos a una promoción agresiva, solo en la sobremesa?</h3><ul>${OTR.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join('')}</ul></div>
            <small>${ic('chart')}Mesas de más de 2 horas y gasto por persona</small></article>
          <div class="tr">${PRU.map(([k, n, q, d, s, m]) => `<article>${ic(k)}<div><h2>${n}</h2><p>${q}</p></div><div class="da"><b>${d}</b><span>${s}</span></div><small>${ic('chart')}${m}</small></article>`).join('')}</div></div></div>
      ${letrero('Operaciones', 'Operaciones puede ayudarnos a escoger la promoción de la sobremesa y el día de prueba en cada sucursal.', 'r')}`);
    const set = (k, t) => { p.dataset.k = k; const e = $('.y-sg', p); e.classList.toggle('off', k < 1);
      if (!k) { sale($('.de .con', p), t); sale($$('.ev article', p), t + .4, { st: .12 }); sale($('.co', p), t + 1.4); } else { sale($$('.pr article', p), t, { st: .15 }); if (!REDUCE) gsap.fromTo(e, { yPercent: 130 }, { yPercent: 0, duration: 1, delay: t + 1, ease: 'back.out(1.3)' }); } };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 18. Cada herramienta cuenta un pedazo ============ */
const TOOLS = [
  ['ElCheff', 'Satélite', 'Mesas, personas, ticket y códigos', ['Conversión'], 'card'],
  ['Simphony', 'San Jerónimo', 'Cuántas veces se canjeó cada código', ['Conversión'], 'card'],
  ['SevenRooms', 'Las dos', 'De qué medio llegó cada cliente y cada cuánto vuelve', ['Conversión', 'Fidelización'], 'cal'],
  ['OpenTable', 'Las dos', 'Reservas, regreso mes a mes y opiniones', ['Conversión', 'Fidelización'], 'cal'],
  ['Uber Eats', 'San Jerónimo', 'De 100 que ven la tienda, 6 abren el menú; de esos, 8 piden', ['Interés', 'Conversión'], 'phone'],
  ['Google Business Profile', 'Las dos', 'Vistas, búsquedas, rutas y llamadas', ['Visibilidad', 'Interés'], 'pin'],
  ['Meta Business Suite', 'Las dos', 'Alcance, clics, mensajes y registros', ['Visibilidad', 'Leads'], 'eye'],
  ['Luyoa', 'Las dos', 'Frecuencia de cada socio, sin depender del mesero', ['Fidelización'], 'loop'],
  ['Encuesta en mesa', 'Las dos', '"¿Cómo supieron de nosotros?"', ['Conversión'], 'chat'],
];
const STG = ['Visibilidad', 'Interés', 'Leads', 'Conversión', 'Fidelización'];
const j18 = {
  ch: CH.h, title: 'Cada herramienta que ya tenemos cuenta un pedazo del camino', w: cam(17, { cielo: 'dia', llena: .9 }),
  src: 'Herramientas en uso en Asadito. Uber Eats: 42,639 personas vieron la tienda, 2,750 el menú y 223 pidieron (diciembre de 2025 a octubre de 2026). Luyoa en contratación. SevenRooms se puede conectar con Simphony; con ElCheff, por confirmar.',
  steps: [{ note: 'Para medir todo casi no hace falta comprar nada: casi todo ya lo tenemos. Cada herramienta responde una parte del camino. Toquen una etapa para ver qué herramientas la cuentan.' }],
  build() {
    let st = '';
    const p = sec('her', `<h1>Cada herramienta que ya tenemos cuenta un pedazo del camino</h1>
      <div class="y-b">${chips('et', [['', 'Todo el camino'], ...STG.map(x => [x, x])], '')}
        <div class="gl">${TOOLS.map(([n, w, d, ss, k]) => `<article data-s="${ss.join('|')}">${ic(k)}<h2>${n}<small>${w}</small></h2><p>${d}</p><div class="pa">${STG.map(x => `<i class="${ss.includes(x) ? 'on' : ''}"></i>`).join('')}<span>${ss.join(' y ')}</span></div></article>`).join('')}</div></div>
      ${letrero('Sistemas', 'Sistemas puede ayudarnos a conectar SevenRooms con Simphony y a tener listos los códigos de cada medio antes del 1 de febrero.', 'l')}`);
    const dib = () => { $$('.y-ch.et button', p).forEach(b => b.classList.toggle('on', b.dataset.k === st)); $$('.gl article', p).forEach(e => e.classList.toggle('no', !!st && !e.dataset.s.split('|').includes(st))); };
    $$('.y-ch.et button', p).forEach(b => b.onclick = () => { st = b.dataset.k; dib(); });
    return simple(p, t => { st = ''; dib(); sale($$('.gl article', p), t, { st: .06 }); });
  },
};

/* ============ 19. Las propuestas, por área ============ */
const AREAS = [
  ['store', 'Operaciones y piso', ['Probar la sobremesa de lunes a jueves: ambiente y oferta', 'Cerrar cada visita: ofrecer la tarjeta y pedir la reseña', 'Probar música, luz y acomodo según la hora', 'Capturar el código y el origen de cada mesa']],
  ['pot', 'Cocina', ['Guarniciones que llenen el aguachile y el coctel', 'Revisar las recetas en Satélite']],
  ['chat', 'Marketing', ['Todo el material más visual: fotos reales con porción y precio', 'Recompensas personales con Luyoa y SevenRooms', 'Dar seguimiento a cada lead y a la segunda visita', 'Metas mensuales de clientes nuevos, revisadas cada 2 semanas']],
  ['hand', 'PR y B2B', ['Convenios con las oficinas cercanas, cada una con su código', 'Ofrecer Asadito para comidas largas: cumpleaños y reuniones de equipo']],
  ['gear', 'Sistemas', ['Códigos por medio en Simphony y ElCheff', 'Conectar SevenRooms con Simphony']],
  ['coin', 'Finanzas', ['Confirmar el costo de alimentos de cada sucursal', 'Revisar la reserva en el día 45']],
];
const j19 = {
  ch: CH.h, title: 'Las ideas que fueron saliendo, por área', osc: 1, w: cam(18, { cielo: 'noche', z: .5, llena: 1 }),
  steps: [{ note: 'En resumen, así se reparten las ideas que fueron saliendo, por área. Ninguna es nueva: cada una salió de un dato de las láminas anteriores. Y así queremos ver la calle: de noche y con Asadito lleno. Conversemos.' }],
  build() {
    const p = sec('fin', `<h1>Las ideas que fueron saliendo, por área</h1>
      <div class="y-b">${AREAS.map(([k, a, ls]) => `<article>${ic(k)}<h2>${a}</h2><ul>${ls.map(l => `<li>${l}</li>`).join('')}</ul></article>`).join('')}</div>
      <p class="cv">Conversemos.</p>
      <nav class="qu"><a href="?anexo#m1">Anexo</a><button class="lk" aria-label="Respaldo">${ic('lock')}</button></nav>`);
    $('.lk', p).onclick = e => { e.stopPropagation(); window.__respaldo && window.__respaldo(); };
    return { el: p, enter() { sale($$('.y-b article', p), T() - .2, { st: .1 }); sale($('.cv', p), T() + .8); } };
  },
};

export const JUNTA = [j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12, j13, j14, j15, j16, j17, j18, j19];
JUNTA.forEach((s, i) => { s.n = i + 1; s.part = s.ch; s.mode = '2d'; });
export const JUNTA_PARTS = [...new Set(JUNTA.map(s => s.ch))];

/* ============ Escenario con costo de operación (solo si lo piden) ============
   Un botón discreto en el pie de las láminas 12 a 15, o la tecla O. Arranca apagado y al apagarse deja los datos como estaban.
   Margen: 35% en las dos sucursales, el supuesto de trabajo de la minuta del 15-dic (comida y bebidas 32%, operación 33%).
   Variables que lo hacen viable: no gastar la reserva, $30 más de ticket sin IVA y 10% más de gente de la campaña. */
const copia = x => JSON.parse(JSON.stringify(x));
const S0 = copia(S), F0 = copia(F);
const CAMPD = { sj: [2, 3, 6, 1, 0, 0, 0, 0, 0, 0, 0], sa: [2, 4, 7, 2, 1, 0, 0, 0, 0, 0, 0] }; // personas al día que trae la campaña (Excel por sucursal, filas 12 y 36)
const mete = (dst, src) => Object.keys(src).forEach(k => { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) mete(dst[k], src[k]); else dst[k] = Array.isArray(src[k]) ? src[k].slice() : src[k]; });
const OPM = { m: .35, com: 32, ope: 33 };
const aplica = si => {
  mete(S, S0); mete(F, F0); INVJ = INVJ0; OP.act = si; if (!si) return;
  const v = OP.v;
  ['sj', 'sa'].forEach(k => { const s = S[k], s0 = S0[k]; s.tk = s0.tk + (v.tk ? 30 : 0); s.deja = s.tk * OPM.m; s.fc = 1 - OPM.m; s.inv = s0.inv - (v.re ? 24000 : 0); s.invS = Math.round(s.inv / 1.16); s.need = Math.round(s.inv / 1.16 / s.deja);
    if (v.ge) ['pes', 'esp', 'opt'].forEach(c => { F[k][c].ac = F0[k][c].ac.map(x => x * 1.1); F[k][c].dia = F0[k][c].dia.map((x, i) => x + CAMPD[k][i] * .1 * TRAE[c] / 860); }); });
  INVJ = Math.round((4e5 - (v.re ? 48000 : 0)) / 1.16);
};
const VAR = [['re', 'No gastar la reserva', '$48,000 menos'], ['tk', 'Subir el ticket', '$30 más, sin IVA'], ['ge', 'Más gente de la campaña', '10% más']];
const opPanel = p => {
  p.classList.add('op');
  const e = document.createElement('div'); e.className = 'y-op';
  e.innerHTML = `<p><b>Con costo de operación</b>De cada $100 quedan $35</p><div><span>Variables que lo hacen viable</span>${VAR.map(([k, n, d]) => `<button data-v="${k}" class="${OP.v[k] ? 'on' : ''}" aria-pressed="${OP.v[k]}"><i></i><span><b>${n}</b>${d}</span></button>`).join('')}</div>`;
  $$('button', e).forEach(b => b.onclick = ev => { ev.stopPropagation(); OP.v[b.dataset.v] = !OP.v[b.dataset.v]; window.__remount && window.__remount(); b.blur(); });
  p.appendChild(e);
};
const conOp = api => { if (OP.act) opPanel(api.el); return api; };
[j12, j13, j14, j15].forEach(j => { const b = j.build; j.op = 1; j.build = (...a) => conOp(b(...a)); });
/* textos del pie y notas del presentador en este escenario */
const enMes = (k, c) => { const t = parte(k, c); return t === 'No en 2027' ? 'no se paga en 2027' : 'se paga a ' + t.replace(/^inicio/, 'inicios'); };
const varTxt = () => { const l = VAR.filter(v => OP.v[v[0]]).map(v => ({ re: 'no se gasta la reserva de $48,000', tk: 'el ticket sube $30 por persona, sin IVA', ge: 'la campaña trae 10% más de gente' })[v[0]]); return l.length ? 'Variables encendidas: ' + l.join('; ') + '.' : 'Sin mover ninguna variable.'; };
const SRCM = () => `Escenario con costo de operación: margen de contribución de 35% en las dos sucursales, supuesto de trabajo de la junta del 15 de diciembre (alimentos y bebidas 32%; operación 33%: nómina, renta, luz y gas). ${varTxt()} Es la cuenta más exigente: la nómina y la renta no suben por cada persona extra. Cifras sin IVA. Es una proyección.`;
const NOTM = {
  12: k => `Este es el escenario con costo de operación, solo si lo piden. De cada 100 pesos se van 32 en alimentos y bebidas y 33 en operación: nómina, renta, luz y gas. Quedan 35. Con las variables encendidas, cada persona deja ${money(S.sj.deja)} en San Jerónimo y ${money(S.sa.deja)} en Satélite, y pagan el plan ${fmt(S.sj.need)} y ${fmt(S.sa.need)} personas. Es la cuenta más exigente, porque la renta y la nómina ya se pagan aunque esa persona no venga.`,
  13: k => { const m = k ? 10 : 2; return `La misma cuenta, ya con operación. ${k ? 'En diciembre' : 'En abril, al terminar la campaña'}, San Jerónimo lleva un ROAS de ${roas('sj', m)}% y un ROI de ${pc(roi('sj', m))}; Satélite, ${roas('sa', m)}% y ${pc(roi('sa', m))}. ${k ? '' : 'En abril todavía no se recupera: con operación, el plan tarda más en pagarse.'}`; },
  14: () => `Los tres escenarios con costo de operación. En el esperado, San Jerónimo ${enMes('sj', 'esp')} y Satélite ${enMes('sa', 'esp')}. En el optimista, ${enMes('sj', 'opt')} y ${enMes('sa', 'opt')}. En el pesimista, ${enMes('sj', 'pes')} y ${enMes('sa', 'pes')}. Llegar a 3,000 al mes casi no se mueve, porque eso se cuenta en personas, no en margen. ${varTxt()} Se pueden prender y apagar abajo para ver qué cambia.`,
  15: k => { const s = ['sj', 'sa', 'ju'][k]; return `${{ sj: 'San Jerónimo', sa: 'Satélite', ju: 'Las dos juntas' }[s]}, con costo de operación. En el esperado ${enMes(s, 'esp')}; en el optimista ${enMes(s, 'opt')}; en el pesimista ${enMes(s, 'pes')}. La meta de personas al día es la misma de siempre. ${varTxt()}`; },
};
window.__op = {
  puede: s => !!s.op, on: () => OP.on,
  lamina: s => aplica(OP.on && !!s.op),
  txt: (s, k, q) => !(OP.on && s.op) ? undefined : q === 'src' ? SRCM() : NOTM[s.n](k),
  cambia: () => { OP.on = !OP.on; window.__remount && window.__remount(); },
};

export const DATOS = { S, F, serie, llega, paga, roas, roi, NEED };
