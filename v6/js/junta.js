/* Junta del 22 de diciembre de 2026: la calle de Asadito, 19 láminas en 30 minutos.
   Cada lámina es un lugar de la misma calle (calle.js dibuja el mundo; aquí va lo que se dice).
   Fuentes: Excel v16 (8_Historia, Las_Piezas, Carta_Precios), Excel "Asadito por sucursal 2027" (todo el dinero, el pronóstico y las
   fechas), cuestionario de las visitas (15 al 19 de dic), focus group del 17 de dic, entrevistas a clientes de fin de semana y frecuentes. */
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
/* dia = personas más al día (total de las cinco fuentes); ac = personas acumuladas de la campaña y sus regresos (las que pagan el plan) */
const F = {
  sj: { esp: { dia: [3, 10, 19, 24, 27, 29, 32, 34, 37, 39, 42], ac: [54, 177, 390, 508, 574, 620, 654, 683, 710, 735, 760] },
    opt: { dia: [3, 11, 21, 28, 32, 36, 39, 43, 46, 50, 53], ac: [54, 177, 390, 516, 590, 644, 686, 721, 755, 787, 819] },
    pes: { dia: [3, 9, 16, 19, 20, 20, 21, 22, 23, 24, 25], ac: [54, 177, 390, 496, 550, 584, 608, 627, 644, 660, 676] },
    sin: { dia: [2, 6, 11, 14, 15, 17, 19, 21, 22, 24, 26], ac: [54, 177, 390, 508, 574, 620, 654, 683, 710, 735, 760] } },
  sa: { esp: { dia: [3, 11, 22, 28, 31, 34, 37, 39, 43, 45, 48], ac: [65, 213, 470, 621, 706, 764, 808, 844, 878, 910, 942] },
    opt: { dia: [4, 13, 25, 32, 37, 41, 45, 49, 53, 57, 61], ac: [65, 213, 470, 631, 726, 795, 848, 893, 936, 976, 1016] },
    pes: { dia: [4, 10, 19, 22, 22, 23, 24, 25, 26, 27, 29], ac: [65, 213, 470, 606, 675, 719, 750, 774, 796, 816, 836] },
    sin: { dia: [2, 7, 13, 16, 17, 19, 21, 23, 25, 27, 29], ac: [65, 213, 470, 621, 706, 764, 808, 844, 878, 910, 942] } },
};
const CASOS = [['esp', 'Esperado'], ['opt', 'Optimista'], ['pes', 'Pesimista'], ['sin', 'Sin cambio de horario y ofertas']];
/* una sola función para la gráfica, las fechas y el respaldo */
const serie = (k, c) => {
  if (k !== 'ju') { const s = S[k], f = F[k][c]; return { n: s.n, dia: f.dia, din: f.ac.map(v => v * s.deja), inv: s.invS, meta: s.meta }; }
  const a = serie('sj', c), b = serie('sa', c); return { n: 'Las dos juntas', dia: a.dia.map((v, i) => v + b.dia[i]), din: a.din.map((v, i) => v + b.din[i]), inv: a.inv + b.inv, meta: a.meta + b.meta };
};
const llega = (k, c) => { const s = serie(k, c); return s.dia.findIndex(v => v >= s.meta); };
const paga = (k, c) => { const s = serie(k, c); return s.din.findIndex(v => v >= s.inv); };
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
  ch: CH.a, title: 'Cómo vamos a llenar las mesas de lunes a jueves', w: cam(0, { x: 150, z: 1, road: 104, cielo: 'manana', llena: .5, sol: .6 }),
  steps: [{ note: 'Treinta minutos. Venimos del diagnóstico; hoy vemos cómo el plan de medios nos acerca a los 3,000 comensales al mes, qué aprendimos yendo como clientes a la competencia y cómo vamos a medir cada paso. Vamos a caminar por la calle de Asadito, de la mañana a la noche.' }],
  build: () => ({ el: sec('port', `<img class="lg" src="../img/logo_azul.webp" alt="Asadito de Mar">
      <h1>Cómo vamos a llenar las mesas de lunes a jueves</h1>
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
      ${letrero('Cocina', 'Cocina puede ayudarnos a compararnos con datos: pesar y fotografiar cada semana el aguachile y el coctel.', 'r')}`);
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
  src: 'Cuestionario de las visitas. Los Arcos: 5 de 5 en servicio, ambiente, comida, porción y precio, y limpieza. El Camarón Guasaveño: porción "generosa" en 3 de 3 respuestas, servicio de 1 y 2 de 5, y 3 de 3 volverían; "tienen su concepto bien definido para el godín". Asadito gana en calidad o sabor de la comida en 9 de 10 respuestas; la competencia gana en porciones en 5 de 10. Miguel y Enrique: focus group del 17 de diciembre y entrevistas a clientes de fin de semana.',
  steps: [
    { note: 'Esta es la lámina más importante de lo que vimos. Los Arcos gana con el servicio: fue el único con 5 de 5 en todo. El Guasaveño gana con el plato lleno: con un servicio de 1 y 2 de 5, los tres volverían por la porción y el precio. Asadito gana en calidad en 9 de 10 respuestas, pero hoy no se entiende ni como uno ni como otro.' },
    { note: 'Y aquí está la salida. No hay que escoger, porque son dos clientes distintos. De lunes a jueves llega Miguel, y su vara es el Guasaveño: plato lleno y precio claro. El fin de semana llega Enrique, y su vara es Los Arcos: un mesero presente, sin ser invasivo. Un mismo Asadito, con dos formas de recibir.' },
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
   Entre comillas, solo citas textuales del análisis de la sesión de Migueles. Lo de Elvia, Helue y Ruy va sin comillas: sale de las notas de sus entrevistas. */
const FG = [
  ['m', 'Miguel', 'Entre semana deciden la cercanía y el tiempo', 'es muy importante que esté cerca', 'Manu', [], 'En San Jerónimo una mesa de dos se queda 107 minutos'],
  ['m', 'Miguel', 'El ejecutivo es la puerta de entrada', 'pagas poco y comes bien', 'Roberto', [], 'Cuatro tiempos por $290; en Satélite también hay uno de $245'],
  ['f', 'Miguel y cliente frecuente', 'La tarjeta gusta, si va en el celular', 'Yo quiero esa tarjetita', 'Vero', [['Ruy', 'la suya se le queda en la guantera; la quiere en el celular']], 'Luyoa vive en el wallet del celular'],
  ['e', 'Enrique', 'El fin de semana, la vara es Los Arcos', '', '', [['Helue', 'lo clave es un mesero presente, sin tener que buscarlo'], ['Elvia', 'también va a Los Arcos Satélite; cada domingo comen fuera']], 'Los Arcos sacó 5 de 5 en todo en las visitas'],
  ['e', 'Enrique', 'A cada quien lo convence un canal distinto', '', '', [['Elvia', 'TikTok, con el platillo y lo que cuesta'], ['Helue', 'Google, los grupos de su zona y el boca a boca'], ['Ruy', 'Instagram y el chat de la familia']], 'Helue nunca ha visto contenido de Asadito en redes'],
  ['e', 'Enrique', 'Las fotos enamoran; el precio se queda en duda', '', '', [['Elvia', 'bonito, limpio, con ambiente de playa: sí lo probaría'], ['Helue', 'muy atractivo, pero no le pareció barato']], 'A Helue el cupón la animaría; a Elvia todavía no la hizo buscarnos'],
];
const j8 = {
  ch: CH.c, title: 'En sus palabras: cómo eligen dónde comer', w: cam(7, { cielo: 'oro' }),
  src: 'Focus group "Cómo elegimos dónde comer", 17 de diciembre de 2026 (Migueles): citas textuales entre comillas. Entrevistas a clientes de fin de semana de Satélite y a un cliente frecuente de San Jerónimo: lo que contaron va sin comillas. Cruces: SevenRooms (estancia), Excel v16 (menú ejecutivo) y cuestionario de las visitas.',
  steps: [{ note: 'El focus group y las entrevistas son escuchar cómo deciden los clientes, en sus palabras. Entre semana, Miguel decide por lo cerca y el tiempo, y el ejecutivo es su puerta de entrada. El fin de semana, Enrique decide en grupo, en coche y en su zona, y su referencia es Los Arcos: lo que pide es un mesero presente sin tener que buscarlo. A cada quien lo convence un canal distinto: Google, TikTok, Instagram o el boca a boca. Las fotos de Asadito gustan mucho, pero sin precio a la vista imaginan que es caro. Y la tarjeta gusta, pero se queda en la guantera: nos pidieron llevarla en el celular, que es justo como funciona Luyoa.' }],
  build() {
    const c = ([k, sg, t, q, w, pf, x]) => `<article class="${k}"><em>${sg}</em><h2>${t}</h2>${q ? `<blockquote>"${q}"<cite>${w}</cite></blockquote>` : ''}${pf.length ? `<ul class="n${pf.length}">${pf.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join('')}</ul>` : ''}<p>${ic('chart')}${x}</p></article>`;
    const p = sec('voz', `<h1>En sus palabras: cómo eligen dónde comer</h1>
      <div class="y-b"><p class="oc">${[['team', 'Comida de trabajo', 'cercanía y tiempo'], ['spark', 'Festejo', 'el festejado elige'], ['music', 'Después del trabajo', 'un lugar para platicar'], ['store', 'Fin de semana', 'en familia y en su zona']].map(([k, t, d]) => `<span>${ic(k)}<b>${t}</b>${d}</span>`).join('')}<a href="${LINK.focus}" target="_blank" rel="noopener">${ic('link')}Análisis</a></p>
      <div class="gl">${FG.map(c).join('')}</div></div>
      ${letrero('Piso', 'Piso puede ayudarnos a que la tarjeta no se quede en la guantera: al cerrar la cuenta, agregarla al celular del cliente.', 'l')}`);
    return simple(p, t => brota($$('.gl article', p), t, { st: .1, dur: .7 }));
  },
};

/* ============ 9. El cruce: lo que vimos y lo que dijeron ============ */
// [ícono, nombre corto, lo que vimos, [quién, cita textual], paráfrasis, entonces, foto]
const CRZ = [[
  ['clock', '', '<b>72 minutos</b> dura la comida entre semana, y las mesas de oficina se quedan más', ['Roberto', 'vamos a las 2. Y salimos como 5:30, 6'], '', 'Vamos por la comida que se alarga: cumpleaños, comida con el jefe, reunión de equipo'],
  ['plate', '', '<b>7 de 7</b> volverían donde la porción se vio generosa o muy acompañada', ['Manu', 'Lo primero que pruebo es el aguachile'], '', 'El aguachile es nuestra prueba de entrada: tiene que verse abundante', 'arcos_aguachile'],
  ['star', '', 'Los Arcos, el único con <b>5 de 5</b> en todo: lo recibieron tres personas y le recomendaron platillos', null, '<b>Helue y Elvia</b> van a Los Arcos Satélite; Helue quiere un mesero presente, sin tener que buscarlo', 'Para Enrique, el servicio es lo que justifica el precio'],
  ['music', '', 'En Fisher’s <b>no se puede platicar</b>, y no volveríamos', ['Manu', 'tratan de mantenerla bajita para que las personas platiquen'], '', 'Un volumen para platicar es una razón para quedarse y volver'],
], [
  ['team', 'El veto', '<b>5 de 6 lugares</b> tienen opciones sin mariscos o para niños. En Asadito son 2.4% de la venta de alimentos en San Jerónimo y 11.4% en Satélite', ['Nayeli', 'me permite a mí comer, como que no soy tan fan del marisco'], '<b>Helue:</b> su mamá no quiso mariscos en diciembre, y en su casa decide la mayoría', 'Quien no come mariscos puede cambiar el plan: hay que enseñar que también hay arrachera y hamburguesa'],
  ['tag', 'El precio que nadie ve', 'Chili’s pone su <b>$199</b> en la mesa, con foto', null, '<b>Elvia</b> decide con videos que muestran el platillo y lo que cuesta. A <b>Helue</b>, solo con las fotos, no le pareció barato', 'Foto real con precio: el ejecutivo son cuatro tiempos por $290', 'chilis_menu'],
  ['coin', 'La botella sin inflar', 'Fisher’s vende botellas a <b>precio de supermercado</b> los miércoles', null, '<b>Ruy</b> valora que en Asadito las botellas no estén infladas: una Chandon, unos $800', 'En San Jerónimo ya tenemos el argumento para el after: hay que decirlo'],
  ['card', 'La tarjeta en la guantera', '<b>1 de 6</b> lugares invitó a volver, y Los Arcos no invita a un plan de lealtad', ['Vero', 'Yo quiero esa tarjetita'], '<b>Ruy</b> la tiene, pero se le queda en la guantera', 'Que viva en el celular: Luyoa ya funciona en el wallet'],
]];
const j9 = {
  ch: CH.c, title: 'Lo que vimos afuera y lo que dijeron los clientes, juntos', w: cam(8, { cielo: 'hueso' }),
  steps: [
    { src: 'Cuestionario de las visitas (15 al 19 de diciembre), focus group (17 de diciembre): citas textuales entre comillas, y entrevistas a clientes de fin de semana: lo que contaron va sin comillas. Porción: calificación de "porción contra precio" de cada respuesta. Manu habla de un lugar al que sí fue, La Capitana.', note: 'Este es el cruce de las dos investigaciones. Primero, lo que coincide: la comida de trabajo fuera es larga, el aguachile es la prueba de entrada, para Enrique la vara del servicio es Los Arcos, y poder platicar hace quedarse.' },
    { src: 'Cuestionario de las visitas, focus group y entrevistas. Lo que no es de mar: Excel v16 (Las_Piezas). Ejecutivo de $290: Carta_Precios; en Satélite también hay uno de $245. Precio de la botella: lo que contó Ruy, no la carta. En Satélite el alcohol se vende por copa y con alimentos, por eso la idea de la botella es para San Jerónimo.', note: 'Y esto es lo que no esperábamos. Uno, el veto: quien no come mariscos puede cambiar el plan de toda la mesa, y Asadito sí tiene qué darle. Dos, el precio que nadie ve: las fotos gustan, pero sin precio imaginan que es caro. Tres, la botella sin inflar: un cliente frecuente ya lo valora y nadie lo dice. Cuatro, la tarjeta en la guantera: la quieren, pero en el celular. Y un aviso para Satélite: a una clienta la frenan los rumores sobre el estacionamiento de Samara. Es una percepción, no un hecho, pero conviene saber qué se dice.' },
  ],
  build() {
    const row = ([k, n, a, q, pf, s, img]) => `<div class="r">${n ? `<h2>${n}</h2>` : ''}<span class="ico">${ic(k)}</span><p class="a">${img ? `<img src="../img/ms/${img}.webp" alt="">` : ''}<span>${a}</span></p><p class="q">${q ? `<span class="ci">"${q[1]}"<cite>${q[0]}</cite></span>` : ''}${pf ? `<span class="pf">${pf}</span>` : ''}</p><p class="s"><span>${s}</span></p></div>`;
    const p = sec('cru', `<h1><span class="k0">Lo que vimos afuera y lo que dijeron los clientes coincide</span><span class="k1">Y cuatro cosas que no esperábamos</span></h1>
      <div class="y-b"><div class="h"><span></span><span>${ic('search')}Lo que vimos</span><span>${ic('chat')}Lo que dijeron</span><span>${ic('spark')}Entonces</span></div>
        <div class="tb k0">${CRZ[0].map(row).join('')}</div><div class="tb k1">${CRZ[1].map(row).join('')}</div></div>
      <aside class="y-sg p-l v-alerta"><div>${ic('pin')}<p><b>Ojo en Satélite.</b> A una clienta la frenan los rumores de inseguridad en el estacionamiento de Samara. Es una percepción, no un hecho.</p></div></aside>`);
    const set = (k, t) => { p.dataset.k = k; const tb = $('.tb.k' + k, p); sale($$('.r', tb), t, { st: .12 }); if (!REDUCE) gsap.fromTo($$('.s span', tb), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: .8, delay: i => t + .7 + i * .14, ease: 'expo.out' }); const e = $('.y-sg', p); e.classList.toggle('off', k < 1); if (k) { if (!REDUCE) gsap.fromTo(e, { yPercent: 130 }, { yPercent: 0, duration: 1, delay: t + 1.4, ease: 'back.out(1.3)' }); } };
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

/* ============ 11. El presupuesto: de dónde salió y a dónde entró ============ */
const BAJA = [['camera', 'Contenido y creadores', 90000, 10000], ['poster', 'Espectaculares, MUPIs y pósters', 140000, 115000, 'ahora solo pósters'], ['phone', 'Meta', 50000, 35000], ['hand', 'BTL, pilotos y CRM', 43000, 32000]];
const SUBE = [['mail', 'Oficinas: convenios, cartas y sampling', 52000, 100000], ['pin', 'Google local', 0, 45000], ['lock', 'Reserva para lo que funcione', 27000, 48000], ['tag', 'Material para promociones', 0, 15000]];
const j11 = {
  ch: CH.e, title: 'Lo que encontramos movió el dinero del plan', w: cam(10, { cielo: 'tarde' }),
  src: 'Cifras con IVA. Antes: "Plan a la vista 2027", suma de sus siete líneas, $402,000 (oficinas: cartas y photospot, $52,000). Ahora: Excel "Asadito por sucursal 2027", $400,000: San Jerónimo $173,750 y Satélite $226,250. Pósters: $106,720 más $8,280 de saldo. BTL, pilotos y CRM: evento piloto $12,000 y CRM $20,000. El 10% a empresas cercanas: 76 usos en diciembre y enero. Por cada 1,000: tasas de planeación del equipo de Marketing.',
  steps: [{ note: 'Esto nos llevó a mover el dinero. A la izquierda, de dónde salió; a la derecha, a dónde entró. Un ejemplo: antes se contemplaba que los espectaculares formarían parte del plan. Pero encontramos un dato: el 10% a empresas cercanas ya tuvo 76 usos en dos meses. Una promoción con código sienta a 24 de cada 1,000 personas que la reciben; una pieza en la calle, a 1 de cada 1,000. Y además se mide sola, porque cada uso queda registrado en Simphony y ElCheff. Por eso los convenios pasan a ser lo segundo más grande del plan.' }],
  build() {
    const mx = 140000, r = ([k, n, a, b, x], up) => `<div class="r"><span class="ico">${ic(k)}</span><div><h2>${n}</h2><div class="ba"><i class="an" style="width:${a / mx * 100}%"></i><i class="ah" style="width:${b / mx * 100}%"></i></div><p>${a ? `de ${money(a)} a ${money(b)}${x ? ', ' + x : ''}` : `entra con ${money(b)}`}</p></div><b>${up ? '+' : '−'}${money(Math.abs(b - a))}</b></div>`;
    const p = sec('bud', `<h1>Lo que encontramos movió el dinero del plan</h1>
      <div class="y-b">
        <section class="ba0"><h3>De aquí salió</h3>${BAJA.map(x => r(x, 0)).join('')}</section>
        <section class="su"><h3>Aquí entró</h3>${SUBE.map(x => r(x, 1)).join('')}</section>
        <div class="ej">
          <article><svg viewBox="0 0 120 90"><rect x="8" y="6" width="104" height="48" rx="3" fill="#1D2340"/><rect x="13" y="11" width="94" height="38" fill="#D3E2FB"/><path d="M34 54v34M86 54v34" stroke="#1D2340" stroke-width="5"/><path d="M30 38q30-26 60 0" fill="none" stroke="#394DA5" stroke-width="3"/></svg><p><em>Antes</em><b>1 de cada 1,000</b>se sienta con una pieza en la calle, y es difícil saber quién vino por ella</p></article>
          <article class="da"><p><em>El dato</em><b>76 usos en dos meses</b>del 10% a empresas cercanas</p></article>
          <article><svg viewBox="0 0 120 90"><rect x="10" y="14" width="100" height="62" rx="8" fill="#394DA5"/><rect x="22" y="28" width="34" height="34" fill="#fff"/><path d="M26 32h10v10H26zM42 32h10v10H42zM26 48h10v10H26zM44 50h4v4h-4zM50 56h4v4h-4z" fill="#394DA5"/><path d="M66 36h32M66 46h32M66 56h20" stroke="#D3E2FB" stroke-width="4" stroke-linecap="round"/></svg><p><em>Ahora</em><b>24 de cada 1,000</b>se sientan con un código, y cada uso queda en Simphony o ElCheff</p></article>
        </div>
      </div>
      ${letrero('PR y B2B', 'PR y B2B puede ayudarnos a que cada oficina tenga su propio código: así cada convenio se mide solo.', 'r')}`);
    return simple(p, t => { if (REDUCE) return; $$('.r', p).forEach((e, i) => { const a = parseFloat($('.an', e).style.width), h = $('.ah', e); gsap.fromTo(h, { width: a + '%' }, { width: h.style.width, duration: 1.6, delay: t + .4 + (i % 4) * .15, ease: 'expo.inOut' }); }); sale($$('.ej article', p), t + .9, { st: .3 }); });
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
          <p class="ac">De acuerdo con nuestras consultas de datos con ustedes, acordamos calcular el margen de contribución <b>solo con el porcentaje del costo de los alimentos</b>. Esto es lo que nos da:</p>
          <div class="it on" data-k="0"><b>$100</b><span>es lo nuestro, ya sin IVA</span></div>
          <div class="it f" data-k="1"><b data-f></b><span>alimentos, bebidas y materia prima</span></div>
          <div class="it q" data-k="2"><b data-q></b><span>margen de contribución</span></div>
          <div class="re" data-k="2"><p><b data-ct></b>deja cada persona, de un ticket de <span data-tk></span></p><p><b data-nd></b>pagan su parte del plan: <span data-wk></span> por semana en 13 semanas</p></div>
        </div>
      </div>
      <p class="y-iv">Cifras sin IVA</p>
      ${letrero('Cocina', 'Cocina puede ayudarnos a que este número sea exacto: actualizar en ElCheff el costo de cada receta cuando cambie un precio.', 'l')}`);
    const co = $$('.co i', p);
    const paint = (k, t, an) => {
      const f = PCT(s); $('[data-f]', p).textContent = '−$' + f; $('[data-q]', p).textContent = '$' + (100 - f); $('[data-ct]', p).textContent = money(S[s].deja); $('[data-tk]', p).textContent = money(S[s].tk); $('[data-nd]', p).textContent = S[s].need + ' personas'; $('[data-wk]', p).textContent = 'unas ' + Math.round(S[s].need / 13);
      const pv = co.map(c => c.className); co.forEach((c, i) => c.className = k >= 1 && i < f ? 'f' : k >= 2 ? 'q' : '');
      $$('.tx [data-k]', p).forEach(e => { const on = +e.dataset.k <= k, was = e.classList.contains('on'); e.classList.toggle('on', on); if (on && !was && an) sale(e, t); });
      $('.iv', p).classList.toggle('no', k >= 1); if (an && !REDUCE) gsap.fromTo(co.filter((c, i) => c.className && c.className !== pv[i]), { scale: .2 }, { scale: 1, duration: .5, delay: t, stagger: .012, ease: 'back.out(2)' });
    };
    const set = (k, t) => { paint(k, t, true); $('.y-sg', p).classList.toggle('off', k < 2); if (k >= 2 && K < 2) clavado(p); K = k; };
    $$('.y-ch.su button', p).forEach(b => b.onclick = () => { s = b.dataset.k; $$('.y-ch.su button', p).forEach(x => x.classList.toggle('on', x === b)); paint(K, 0, true); });
    return { el: p, enter(k) { K = -1; set(k, T()); if (!REDUCE && k === 0) gsap.fromTo(co, { scale: 0 }, { scale: 1, duration: .45, delay: T(), stagger: .008, ease: 'back.out(2)' }); }, step(k) { set(k, .05); } };
  },
};

/* ============ 13. ROAS y ROI, desde cero ============ */
const j13 = {
  ch: CH.f, title: 'Vender más no siempre es ganar: por eso vemos dos números', w: cam(12, { cielo: 'oro' }),
  src: 'Cifras sin IVA, caso esperado, venta acumulada de la gente que trae la campaña y sus regresos (Excel "Asadito por sucursal 2027"). ROAS (retorno de la inversión publicitaria) = venta ÷ gasto. ROI (retorno de la inversión) = (venta − comida − gasto) ÷ gasto. Comida: 24.15% de la venta en San Jerónimo y 36.14% en Satélite. ROAS para salir tablas: 132% en San Jerónimo y 157% en Satélite. Los importes de la barra están redondeados.',
  steps: [
    { note: `Dos números distintos, y necesitamos los dos. El ROAS dice cuánta venta trajo cada 100 pesos: sirve para saber qué medio jala. El ROI dice cuánto quedó después de pagar la comida y el plan: sirve para saber si convino. Vean abril. San Jerónimo vende 154 por cada 100, y después de la comida le quedan 117: ya ganó 17. Satélite vende 131, que suena bien, pero después de la comida le quedan 84: todavía le faltan 16. Si solo viéramos el ROAS, creeríamos que las dos ya ganaron.` },
    { note: `Y en diciembre, con la gente que vuelve, las dos ganan. San Jerónimo llega a un ROAS de ${roas('sj', 10)}% y un ROI de ${pc(roi('sj', 10))}; Satélite, a ${roas('sa', 10)}% y ${pc(roi('sa', 10))}. Para salir tablas, San Jerónimo necesita un ROAS de 132% y Satélite de 157%, porque ahí la comida pesa más.` },
  ],
  build() {
    const mx = 310, fila = k => `<div class="fi ${k}"><h2>${S[k].n}</h2><div class="ps"><div class="ba"><i class="qu"><em></em></i><i class="co"><em></em></i></div><div class="df"><span></span></div></div><div class="nu"><p class="ra"><b></b>ROAS<small>empata en ${Math.round(100 / (1 - S[k].fc))}%</small></p><p class="ro"><b></b>ROI</p></div></div>`;
    const p = sec('roi', `<h1>Vender más no siempre es ganar: por eso vemos dos números</h1>
      <div class="y-b">
        <div class="de"><article class="a"><h2>ROAS</h2><p><b>¿Cuánto se vendió</b> por cada $100 que pusimos?</p><small>Sirve para elegir medios: a cuál le subimos y a cuál le bajamos. Se ve cada 2 semanas.</small></article>
          <article class="b"><h2>ROI</h2><p><b>¿Cuánto quedó</b> después de pagar la comida y esos $100?</p><small>Sirve para decidir si el plan convino y si se repite. Se ve al cierre de cada mes.</small></article></div>
        <div class="cg"><p class="me"><span class="on">Abril, al terminar la campaña</span><span>Diciembre, con la gente que vuelve</span></p>
          ${fila('sj')}${fila('sa')}
          <u class="cien" style="left:calc(var(--l) + (100% - var(--l) - var(--r)) * ${100 / mx})"><b>Los $100 que pusimos</b></u>
          <p class="le"><i class="qu"></i>lo que queda para pagar los $100<i class="co"></i>se va en comida</p></div>
      </div>
      <p class="y-iv">Cifras sin IVA</p>
      ${letrero('Finanzas', 'Finanzas puede ayudarnos a cerrar el ROI real cada mes: la venta de cada sucursal contra los códigos canjeados.', 'r')}`);
    const set = (k, t) => {
      const m = k ? 10 : 2; $$('.me span', p).forEach((e, i) => e.classList.toggle('on', i === k)); p.classList.toggle('dic', !!k);
      ['sj', 'sa'].forEach((s, i) => { const v = roas(s, m), c = Math.round(v * S[s].fc), q = v - c, r = roi(s, m), e = $('.fi.' + s, p), a = $('i.co', e), b = $('i.qu', e), d = t + i * .5;
        $('em', a).textContent = '$' + c; $('em', b).textContent = '$' + q;
        if (REDUCE) { a.style.width = c / mx * 100 + '%'; b.style.width = q / mx * 100 + '%'; } else { gsap.to(b, { width: q / mx * 100 + '%', duration: 1.6, delay: d, ease: 'power3.inOut' }); gsap.to(a, { width: c / mx * 100 + '%', duration: 1.6, delay: d, ease: 'power3.inOut' }); }
        const df = $('.df', e), fa = Math.min(100, q), la = Math.max(100, q); df.className = 'df ' + (r < 0 ? 'neg' : 'pos'); df.style.left = fa / mx * 100 + '%'; df.style.width = (la - fa) / mx * 100 + '%'; $('span', df).textContent = r < 0 ? `faltan $${100 - q}` : `$${q - 100} de ganancia`; sale(df, d + 1.4, { y: -8 });
        cuenta($('.ra b', e), v, { d, post: '%', from: k ? roas(s, 2) : 0, dur: 1.8 }); const ro = $('.ro', e); ro.className = 'ro ' + (r < 0 ? 'neg' : 'pos'); $('b', ro).textContent = pc(r); sale(ro, d + 1.2, { y: 8 }); });
    };
    return { el: p, enter(k) { if (!REDUCE) gsap.set($$('.ba i', p), { width: 0 }); set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 14. Dos metas y lo que mueve cada caso ============ */
const mesDe = (k, c, f) => { const m = f(k, c); return m < 0 ? null : MESL[m]; };
const may = t => t.charAt(0).toUpperCase() + t.slice(1);
const ORD = ['pes', 'esp', 'opt', 'sin'];
const j14 = {
  ch: CH.f, title: 'Dos metas distintas: pagar el plan y llegar a 3,000', w: cam(13, { cielo: 'oro' }),
  src: 'Pagar el plan: gasto sin IVA de cada sucursal ÷ lo que deja cada persona ($149,784 ÷ $448 y $195,043 ÷ $347). Llegar a 3,000: comensales al mes en cada sucursal; hoy 1,887 en San Jerónimo y 2,013 en Satélite (abril a octubre de 2026). Casos: Excel "Asadito por sucursal 2027"; en todos, la campaña trae la misma gente hasta abril (390 en San Jerónimo y 470 en Satélite). Hoy regresan 5 de cada 100 en San Jerónimo y 7 en Satélite.',
  steps: [{ note: `Hay dos puntos de equilibrio y no son lo mismo. El primero es el del plan: ${fmt(NEED)} personas extra lo pagan. El segundo es el de Asadito: 3,000 comensales al mes en cada sucursal. Uno es el paso para el otro. Para pronosticarlo armamos cuatro casos. En todos, la campaña trae la misma gente y el plan se paga. Lo que cambia es cuántos regresan y si hay cambio de horario y ofertas: esas dos cosas deciden si llegamos a 3,000 en 2027.` }],
  build() {
    const lleg = c => { const a = mesDe('sj', c, llega), b = mesDe('sa', c, llega); return a || b ? `<em><b>${may(a)}</b>San Jerónimo</em><em><b>${may(b)}</b>Satélite</em>` : '<b>No en 2027</b>'; };
    const p = sec('dos', `<h1>Dos metas distintas: pagar el plan y llegar a 3,000</h1>
      <div class="y-b">
        <div class="ru"><i class="tr"></i>
          <article class="h0"><u></u><h2>Hoy</h2><p><b>1,887</b> al mes en San Jerónimo<br><b>2,013</b> en Satélite</p></article>
          <article class="h1"><u>${ic('coin')}</u><h2><span data-n>${fmt(NEED)}</span> personas extra</h2><p>pagan el plan: <b>${S.sj.need}</b> en San Jerónimo y <b>${S.sa.need}</b> en Satélite</p></article>
          <article class="h2"><u>${ic('store')}</u><h2>3,000 al mes</h2><p>en cada sucursal: <b>${S.sj.meta}</b> más al día en San Jerónimo y <b>${S.sa.meta}</b> en Satélite</p></article></div>
        <div class="ta">
          <div class="r th"><span>Lo que mueve cada caso</span><span>Pesimista</span><span class="es">Esperado</span><span>Optimista</span><span>Sin cambio de horario y ofertas</span></div>
          <div class="r"><span>${ic('team')}Clientes que trae la campaña</span><span class="to">860 hasta abril, los mismos en los cuatro casos</span></div>
          <div class="r"><span>${ic('coin')}Ticket por persona, sin IVA</span><span class="to">$590 en San Jerónimo y $543 en Satélite, igual en los cuatro</span></div>
          <div class="r va"><span>${ic('loop')}De cada 100 nuevos, regresan</span><span><b>7 u 8</b></span><span class="es"><b>12</b></span><span><b>15</b></span><span><b>12</b></span></div>
          <div class="r va"><span>${ic('clock')}Cambio de horario y ofertas</span><span><b>Sí</b></span><span class="es"><b>Sí</b></span><span><b>Sí</b></span><span class="no"><b>No</b></span></div>
          <div class="r fi"><span>${ic('cal')}Se paga el plan</span><span class="to">San Jerónimo en ${mesDe('sj', 'esp', paga)} y Satélite en ${mesDe('sa', 'esp', paga)}, en los cuatro casos</span></div>
          <div class="r fi lo"><span>${ic('store')}Llegamos a 3,000</span>${ORD.map(c => `<span class="${c === 'esp' ? 'es' : ''}${llega('sj', c) < 0 ? ' no' : ''}">${lleg(c)}</span>`).join('')}</div>
        </div>
      </div>
      ${letrero('Finanzas', 'Finanzas puede ayudarnos a revisar el ticket de cada mes: si cambia, el pronóstico cambia con él.', 'l')}`);
    return simple(p, t => { crece($('.ru .tr', p), t, { dur: 2 }); brota($$('.ru u', p), t + .3, { st: .5 }); cuenta($('[data-n]', p), NEED, { d: t + .7 }); sale($$('.ta .r', p), t + .5, { st: .08, y: 10 }); });
  },
};

/* ============ 15. La gráfica: cuándo se paga y cuándo llegamos a 3,000 ============ */
const COL = { sj: '#A9B8FF', sa: '#F2B774', ju: '#FFFFFF' };
const j15 = {
  ch: CH.f, title: 'Cuándo se paga el plan y cuándo llegamos a 3,000', osc: 1, w: cam(14, { cielo: 'noche', z: .2 }),
  src: 'Excel "Asadito por sucursal 2027". La línea es dinero: lo que va dejando la gente de la campaña y sus regresos después de pagar la comida, acumulado y sin IVA. Los globos son personas: cuántas más llegan al día en cada sucursal ese mes, sumando campaña, regresos, recomendados, cambio de horario y ofertas y lo que siga funcionando. Meta: 37 más al día en San Jerónimo, 33 en Satélite y 70 juntas. Es una proyección, no fechas garantizadas.',
  steps: [
    { note: 'San Jerónimo, caso esperado. La línea es el dinero que va dejando la gente de la campaña; la raya punteada es lo que cuesta el plan. Se cruzan en abril: ahí el plan ya se pagó. Los globos son cuántas personas más llegan al día: 3 en febrero, 19 en abril, y en octubre son 37, que son las que nos faltan para 3,000 al mes. Si todo sale mejor, en agosto. En el caso pesimista, o sin cambio de horario y ofertas, no llega en 2027.' },
    { note: 'Satélite. Cuesta más porque ahí van más pósters y convenios, y la comida pesa más: se paga en mayo. Pero crece más rápido: en julio ya son 34 más al día y solo le faltan 33. En el caso optimista llega en junio.' },
    { note: 'Las dos juntas. El plan completo se paga en mayo, y en septiembre ya suman 73 personas más al día: la meta de las dos son 70, es decir, 6,000 comensales al mes entre ambas. En el optimista, julio. Ojo: juntas llegan antes que San Jerónimo sola porque Satélite va adelantada.' },
  ],
  build() {
    let k = 'sj', c = 'esp', tl = null;
    const p = sec('gra', `<h1>Cuándo se paga el plan y cuándo llegamos a 3,000</h1>${chips('su', [['sj', 'San Jerónimo'], ['sa', 'Satélite'], ['ju', 'Las dos juntas']], 'sj')}
      <div class="y-b"><svg class="cv"></svg>
        <div class="ca"><h2>Llegamos a 3,000</h2>${CASOS.map(([q, n]) => `<button data-c="${q}"><span>${n}</span><b></b></button>`).join('')}</div></div>
      ${letrero('Todos', 'Cada área puede ayudarnos a ver este avance: el tablero se revisa cada 2 semanas y se comparte con todas.', 'r')}`);
    const V = $('.cv', p);
    const draw = d0 => {
      tl && tl.kill(); V.innerHTML = '';
      const W = V.clientWidth || 1456, H = V.clientHeight || 560, s = serie(k, c), n = 11, pl = 88, pr = 150, pt = 96, pb = 46, bw = (W - pl - pr) / n, col = COL[k];
      V.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const top = Math.max(...s.din, s.inv) * 1.06, st = [25e3, 50e3, 100e3, 150e3, 200e3].find(x => top / x <= 5) || 250e3, X = i => pl + bw * i, Y = v => H - pb - (H - pt - pb) * v / top;
      const pun = [0, ...s.din], en = x => { const q = Math.max(0, Math.min(n, (x - pl) / bw)), i = Math.min(n - 1, Math.floor(q)); return pun[i] + (pun[i + 1] - pun[i]) * (q - i); };
      const t = (x, y, tx, cl, a = 'middle') => { const e = svg('text', { x, y, 'text-anchor': a, class: cl }, V); e.textContent = tx; return e; };
      const mp = paga(k, c), ml = llega(k, c);
      if (ml >= 0) { const g = svg('g', { class: 'met' }, V); svg('rect', { x: X(ml), y: pt - 34, width: bw, height: H - pb - pt + 34, rx: 10 }, g); g._m = ml; V._met = g; } else V._met = null;
      for (let v = 0; v <= top; v += st) { svg('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'gl' }, V); t(pl - 12, Y(v) + 6, v ? '$' + fmt(v / 1000) + ' mil' : '$0', 'yl', 'end'); }
      MES.forEach((m, i) => t(X(i + .5), H - 14, m, 'xl' + (i === ml ? ' on' : '')));
      const ln = svg('line', { x1: pl, x2: W - pr, y1: Y(s.inv), y2: Y(s.inv), class: 'inv' }, V); t(W - pr, Y(s.inv) + 26, `Lo que cuesta el plan: ${money(s.inv)}`, 'invt', 'end');
      const id = 'yc' + Math.round(performance.now()), cp = svg('clipPath', { id }, svg('defs', {}, V)), rc = svg('rect', { x: 0, y: 0, width: W, height: H }, cp);
      const pts = pun.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`), gr = svg('g', { 'clip-path': `url(#${id})` }, V);
      svg('path', { d: `M${pts.join('L')}L${X(n)},${Y(0)}L${X(0)},${Y(0)}Z`, class: 'ar', fill: col }, gr); svg('path', { d: 'M' + pts.join('L'), class: 'li', stroke: col }, gr);
      const px = mp >= 0 ? X(mp + (s.inv - pun[mp]) / (pun[mp + 1] - pun[mp])) : -999;
      const gs = s.dia.map((v, i) => { const x0 = X(i + .5), x = Math.abs(px - x0) < 48 ? px + (px > x0 ? -48 : 48) : x0, y = Y(en(x)), g = svg('g', { class: 'gb' + (i === ml ? ' on' : '') }, V), w = i === ml ? 74 : 54, h = i === ml ? 44 : 34, a = svg('g', {}, g); svg('path', { d: `M${x - 6} ${y - 18}l6 8 6-8z` }, a); svg('rect', { x: x - w / 2, y: y - 18 - h, width: w, height: h, rx: h / 2 }, a); const e = svg('text', { x, y: y - 18 - h / 2 + (i === ml ? 9.5 : 7.5), 'text-anchor': 'middle' }, a); e.textContent = '+' + v; svg('circle', { cx: x, cy: y, r: 4.5, fill: col }, g); g._x = x; return g; });
      let pay = null; if (mp >= 0) { const a = pun[mp], b = pun[mp + 1], x = X(mp + (s.inv - a) / (b - a)); pay = svg('g', { class: 'pay' }, V); svg('circle', { cx: x, cy: Y(s.inv), r: 19, class: 'ha' }, pay); svg('circle', { cx: x, cy: Y(s.inv), r: 10 }, pay); const e = svg('text', { x: x + 6, y: Y(s.inv) + 52, 'text-anchor': 'start' }, pay); e.textContent = `Se paga en ${MESL[mp]}`; pay._x = x; }
      const fin = svg('g', { class: 'fin' }, V); [[money(s.din[10]), 'a', 0], ['deja la campaña', 'b', 24], ['a diciembre', 'b', 44]].forEach(([x, cl, dy]) => { const e = svg('text', { x: X(n) + 14, y: Y(s.din[10]) + 6 + dy, class: cl }, fin); e.textContent = x; });
      const mt = ml >= 0 ? svg('g', { class: 'mt' }, V) : null; if (mt) { const x = X(ml + .5), an = ml > 8 ? 'end' : 'middle', xx = ml > 8 ? X(ml + 1) : x; const e = svg('text', { x: xx, y: pt - 48, 'text-anchor': an }, mt); e.textContent = `${may(MESL[ml])}: ${k === 'ju' ? '6,000 al mes entre las dos' : 'llegamos a 3,000'}`; mt._x = X(ml + .5); }
      const hd = svg('circle', { r: 8, class: 'hd', fill: col }, V);
      if (REDUCE) { hd.style.opacity = 0; return; }
      const D = 10, a = X(0), z = X(n), at = x => d0 + D * (x - a) / (z - a), o = { x: a }; tl = gsap.timeline();
      const mueve = () => { rc.setAttribute('width', o.x); hd.setAttribute('cx', o.x); hd.setAttribute('cy', Y(en(o.x))); }; mueve();
      tl.to(o, { x: z, duration: D, ease: 'none', onUpdate: mueve }, d0).to(hd, { opacity: 0, duration: .4 }, d0 + D);
      gs.forEach((g, i) => tl.fromTo(g, { opacity: 0, scale: .3, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: .55, ease: 'back.out(2)' }, at(g._x)));
      if (pay) tl.fromTo(pay, { opacity: 0 }, { opacity: 1, duration: .5 }, at(pay._x));
      if (V._met) tl.fromTo(V._met, { opacity: 0 }, { opacity: 1, duration: 1.2 }, at(mt._x)).fromTo(mt, { opacity: 0 }, { opacity: 1, duration: .6 }, at(mt._x) + .2);
      tl.fromTo(fin, { opacity: 0 }, { opacity: 1, duration: .6 }, d0 + D - .2);
    };
    const lado = () => { $('.ca h2', p).textContent = k === 'ju' ? 'Llegamos a 6,000 entre las dos' : 'Llegamos a 3,000 al mes'; $$('.y-ch.su button', p).forEach(b => b.classList.toggle('on', b.dataset.k === k)); $$('.ca button', p).forEach(b => { const q = b.dataset.c, m = llega(k, q); b.classList.toggle('on', q === c); b.classList.toggle('no', m < 0); $('b', b).textContent = m >= 0 ? may(MESL[m]) : 'No en 2027'; }); };
    const pon = d => { lado(); draw(d); };
    $$('.y-ch.su button', p).forEach(b => b.onclick = () => { k = b.dataset.k; pon(.2); }); $$('.ca button', p).forEach(b => b.onclick = () => { c = b.dataset.c; pon(.2); });
    const paso = (i, d) => { k = ['sj', 'sa', 'ju'][i]; c = 'esp'; pon(d); };
    return { el: p, enter(i) { clavado(p); requestAnimationFrame(() => paso(i, T() + .2)); }, step(i) { paso(i, .2); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ 16. Acciones en conjunto para llegar a 3,000 en 2027 ============
   Personas más al día en el mes en que cada sucursal llega (caso esperado): San Jerónimo en octubre (37), Satélite en julio (34, le faltan 33). */
const ACC = [
  ['chat', 'mk', 'Que nos recomienden', 7, 6, 'Pedir la reseña al pagar, y una tarjeta que se pueda compartir', 'Marketing y Piso'],
  ['cal', 'mk2', 'Seguir con lo que funcionó', 3, 3, 'Desde mayo, con el presupuesto anual de la marca', 'Marketing'],
  ['loop', 're', 'Que 12 de cada 100 nuevos vuelvan', 20, 16, 'Plato lleno, el mismo trato y tarjeta en el celular. Aquí vuelve la gente de la campaña', 'Piso, Cocina y Marketing'],
  ['clock', 'ho', 'Cambio de horario y ofertas', 7, 9, 'Abrir más horas y una promoción de primera visita que dé ganas de volver', 'Operaciones, Cocina y Dirección'],
];
const j16 = {
  ch: CH.f, title: 'Lo que tenemos que hacer juntos para llegar a 3,000 en 2027', osc: 1, w: cam(15, { cielo: 'noche', z: .23, llena: .85 }),
  src: 'Excel "Asadito por sucursal 2027", caso esperado, en el mes en que cada sucursal llega a la meta: San Jerónimo en octubre (37 más al día) y Satélite en julio (34; le faltan 33). La campaña ya terminó en esos meses: su gente aparece en los que vuelven. Aporte de Marketing: campaña, recomendados y seguir con lo que funcionó, 10 de 37 (27%) en San Jerónimo y 9 de 34 (26%) en Satélite. Revisión de julio: menos de 25 o de 28 más al día.',
  steps: [
    { note: 'Si buscamos llegar al punto de equilibrio en 2027, estas acciones, de la mano con las demás áreas, aportarían hasta un 30% de lo que hace falta. Cada personita es una persona más al día. En San Jerónimo, lo que hace Marketing son 10 de las 37; en Satélite, 9 de 34: la gente que llega recomendada y seguir con lo que funcionó.' },
    { note: 'Y así se completa la mesa. Que 12 de cada 100 clientes nuevos vuelvan, con un plato que se vea lleno, el mismo trato para todos y la tarjeta en el celular. Y el cambio de horario y ofertas. Con las cuatro cosas juntas, Satélite llega en julio y San Jerónimo en octubre. En julio hacemos un corte: si vamos por debajo de 25 más al día en San Jerónimo o de 28 en Satélite, cambiamos el plan a tiempo.' },
  ],
  build() {
    const gru = (a, j) => `<span class="${a[1]}">${gente(a[j], '')}<em>${a[j]}</em></span>`;
    const fila = (n, m, j) => `<div class="fi"><h2>${n}<small>en ${m}</small></h2><div class="g"><div class="gm"><strong>${j === 3 ? '10 de 37' : '9 de 34'}, de la mano de Marketing</strong>${ACC.slice(0, 2).map(gr => gru(gr, j)).join('')}</div>${ACC.slice(2).map(gr => gru(gr, j)).join('')}</div></div>`;
    const p = sec('acc', `<h1>Si buscamos llegar al punto de equilibrio en 2027, estas acciones, de la mano con las demás áreas, aportarían hasta un 30% de lo que hace falta.</h1>
      <div class="y-b"><div class="fs">${fila('San Jerónimo', 'octubre', 3)}${fila('Satélite', 'julio', 4)}</div>
        <div class="ac">${ACC.map(([k, cl, n, , , q, w]) => `<article class="${cl}">${ic(k)}<h2>${n}</h2><p>${q}</p><small>${w}</small></article>`).join('')}</div></div>
      ${letrero('Dirección', 'Dirección puede ayudarnos a decidir a tiempo: si en julio van menos de 25 más al día en San Jerónimo o de 28 en Satélite, cambiamos el plan.', 'r')}`);
    const set = (k, t) => { const was = p.classList.contains('k1'); p.classList.toggle('k1', k > 0); $('.y-sg', p).classList.toggle('off', k < 1);
      if (!k) { brota($$('.mk .yp,.mk2 .yp', p), t, { st: .05 }); sale($$('article.mk,article.mk2', p), t + .5); } else { if (!was || t > .3) { brota($$('.re .yp,.ho .yp', p), t, { st: .025 }); sale($$('article.re,article.ho', p), t + .5); } clavado(p); } };
    return { el: p, enter(k) { set(k, T()); }, step(k) { set(k, .05); } };
  },
};

/* ============ 17. Lo que cambia en el piso ============ */
const COM = k => Math.round(S[k].tk * S[k].fc), CHI = Math.round(199 / 1.16);
const j17 = {
  ch: CH.g, title: 'Lo que cambia en el piso, y por qué', w: cam(16, { cielo: 'hueso', llena: .9 }),
  src: `Costo de la comida de una persona promedio, sin IVA: $590 × 24.15% = $${COM('sj')} en San Jerónimo y $543 × 36.14% = $${COM('sa')} en Satélite. Chili’s "3 para mí": $199 con IVA, $${CHI} sin IVA. Estancia: cuestionario de las visitas y SevenRooms. Reseña, invitación a volver, trato, porción y música: cuestionario de las visitas. Citas: focus group del 17 de diciembre.`,
  steps: [{ note: `Todo lo anterior se conecta aquí. La primera acción es un encargo: ayudarnos a diseñar una promoción de primera visita tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. La tratamos como inversión de adquisición, con un precio que cubra lo que cuesta la comida de esa visita: ${COM('sj')} pesos sin IVA en San Jerónimo y ${COM('sa')} en Satélite. Las demás salen de las visitas y de lo que nos dijeron: la comida larga es nuestra ocasión, cerrar cada visita pidiendo volver y reseña, guarniciones que llenen el plato, el mismo trato a quien pide el ejecutivo y un volumen para platicar.` }],
  build() {
    const X = (v, k) => v / S[k].tk * 100, re = k => `<div class="re ${k}"><p>${S[k].n}</p><div><i style="width:${X(COM(k), k)}%"></i><u style="left:${X(COM(k), k)}%"><b>$${COM(k)}</b></u><u class="ch" style="left:${X(CHI, k)}%"><b>$${CHI}</b></u><u class="tk" style="left:100%"><b>$${S[k].tk}</b></u></div></div>`;
    const is = (k, n, on) => `<span class="is">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}">${ic(k)}</i>`).join('')}</span>`;
    const r = (k, t, v, d, q) => `<article>${ic(k)}<h2>${t}</h2><div class="vz">${v}</div><p>${d}<q>${q}</q></p></article>`;
    const p = sec('ope', `<h1>Lo que cambia en el piso, y por qué</h1>
      <div class="y-b">
        <section><img src="../img/tostada_atun.webp" alt=""><h2>Una promoción de primera visita</h2><p>El encargo: una oferta tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar.</p>
          <div class="rs">${re('sj')}${re('sa')}<p class="le"><i></i>lo que cuesta la comida<i class="ch"></i>los $199 de Chili’s, sin IVA<i class="tk"></i>ticket</p></div></section>
        <div class="ls">
          ${r('clock', 'La comida larga es nuestra', `<span class="ti"><i style="width:${72 / 107 * 100}%">72</i><i class="a">107 min</i></span>`, 'Asadito San Jerónimo contra la competencia.', '"una reunioncilla que se pueda extender" (Manu)')}
          ${r('heart', 'Cerrar cada visita', is('star', 10, 0), '<b>0 de 10</b> pidieron reseña y <b>1 de 6</b> invitó a volver.', '"Yo quiero esa tarjetita" (Vero)')}
          ${r('plate', 'Guarniciones que llenen el plato', '<img src="../img/ms/arcos_aguachile.webp" alt="">', '<b>7 de 7</b> volverían donde la porción se vio generosa.', '"Lo primero que pruebo es el aguachile" (Manu)')}
          ${r('team', 'El mismo trato para todos', is('team', 5, 4), '<b>4 de 5</b> notamos el cambio en Chili’s al pedir el ejecutivo.', '"pagas poco y comes bien" (Roberto)')}
          ${r('music', 'Un volumen para platicar', `<span class="eq">${[3, 5, 8, 6, 9, 5, 3].map(h => `<i style="height:${h * 10}%"></i>`).join('')}</span>`, 'En Fisher’s no se podía platicar: no volveríamos.', '"para que las personas platiquen" (Manu)')}
        </div>
      </div>`);
    return simple(p, t => { crece($$('.re i', p), t + .3); sale($$('.re u', p), t + .8, { y: -6 }); sale($$('.ls article', p), t, { st: .12 }); crece($$('.ti i', p), t + .5); crece($$('.eq i', p), t + .9, { y: 1, st: .06 }); });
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
  ['store', 'Operaciones y piso', ['Diseñar con Marketing la promoción de primera visita', 'Al cerrar la cuenta, ofrecer la tarjeta y pedir la reseña', 'El mismo trato a quien pide el ejecutivo', 'Capturar el código y el origen de cada mesa']],
  ['pot', 'Cocina', ['Guarniciones que llenen el aguachile y el coctel', 'Pesar y fotografiar las porciones cada semana', 'Revisar las recetas en Satélite']],
  ['chat', 'Marketing', ['Mostrar el ejecutivo con foto real y precio', 'Dar seguimiento a cada lead y a la segunda visita', 'Metas mensuales de clientes nuevos, revisadas cada 2 semanas']],
  ['hand', 'PR y B2B', ['Convenios con las oficinas cercanas, cada una con su código', 'Ofrecer Asadito para comidas largas: cumpleaños y reuniones de equipo']],
  ['gear', 'Sistemas', ['Códigos por medio en Simphony y ElCheff', 'Conectar SevenRooms con Simphony']],
  ['coin', 'Finanzas', ['Confirmar el costo de alimentos de cada sucursal', 'Cerrar el ROI cada mes', 'Revisar la reserva en el día 45']],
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
export const DATOS = { S, F, serie, llega, paga, roas, roi, NEED };
