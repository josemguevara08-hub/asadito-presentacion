/* Junta del 22 de diciembre de 2026: ruta de 30 minutos (versión final).
   Narrativa: para qué la junta, de dónde partimos, lo que escuchamos (mystery shopper y focus group), funnel,
   presupuesto antes y ahora, margen de contribución, punto de equilibrio, pronóstico, camino a 3,000 en 2027,
   cambios que tocan a operación, qué nos dice cada herramienta y las propuestas por área.
   Fuentes: Excel v16 (8_Historia, Regreso_Mes_a_Mes, Ventas_Mensual), Excel «Asadito por sucursal 2027» (presupuesto
   y embudo por sucursal), cuestionario de las visitas (15 al 19 de dic), focus group del 17 de dic,
   voz del cliente (Google, SevenRooms, OpenTable, Uber Eats) y referencias de mercado con su liga en el respaldo. */
import { C, $, $$, page, reveal, show, fmt, REDUCE, svg } from './paper.js';

const tpl = (p, html) => { p.innerHTML = html; return p; };
const money = v => (v < 0 ? '−$' : '$') + fmt(Math.abs(Math.round(v)));
const IVA = 1.16;
const LINK = {
  form: 'https://docs.google.com/forms/d/1dyNjqOUrY_Ao6rwh_IqXFsj-ZNKJgb9nZx4J8riGWpc/edit#responses',
  fotos: 'https://drive.google.com/drive/folders/1EOKw-FguE7C-MRn5qAyowsUS3feM9bd0',
  focus: 'https://docs.google.com/document/d/1fKL7HsgORGkxblZfa-Mgx5euhaOAVwaIcWmzgQn33oI/edit',
};

/* ---------- datos por sucursal ---------- */
const S = {
  sj: { n: 'San Jerónimo', c: C.az, tk: 590, fc: .2415, hoy: 1887, inv: 173750, nuevos: 504, r0: .05, meta: 37, camp: [54, 123, 213, 43, 15, 6, 2, 1] },
  sa: { n: 'Satélite', c: C.cb, tk: 543, fc: .3614, hoy: 2013, inv: 226250, nuevos: 582, r0: .07, meta: 33, camp: [65, 148, 257, 57, 20, 8, 3, 1] },
};
for (const k in S) { const s = S[k]; s.mc = 1 - s.fc; s.ct = s.tk * s.mc; s.invS = Math.round(s.inv / IVA); s.need = Math.round(s.invS / s.ct); s.falta = 3000 - s.hoy; }
/* escenarios: clientes nuevos (rango del presupuesto 800 a 1,410 contra 1,065), ticket (2026 varió hasta 8% mes a mes),
   regreso a 30 días (hoy 5 y 7; meta 10 y 14), recomendación (encuesta en mesa: 20 de cada 100 llegaron recomendados) */
const SC = {
  baja: { c: .75, t: .95, r: { sj: .075, sa: .10 }, rec: .10, mant: 0 },
  base: { c: 1, t: 1, r: { sj: .10, sa: .14 }, rec: .20, mant: 90 },
  alta: { c: 1.32, t: 1.05, r: { sj: .15, sa: .20 }, rec: .30, mant: 135 },
};
const SHAPE = [1, .73, .51, .49, .46, .38];          // regreso mes a mes tras la primera visita, relativo al primer mes (OpenTable, cohortes ene-abr 2026)
const sh = k => k < SHAPE.length ? SHAPE[k] : .38 * Math.pow(.85, k - 5);
const H = 23;
const MES = ['feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic', 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESL = ['febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre', 'enero de 2028', 'febrero de 2028', 'marzo de 2028', 'abril de 2028', 'mayo de 2028', 'junio de 2028', 'julio de 2028', 'agosto de 2028', 'septiembre de 2028', 'octubre de 2028', 'noviembre de 2028', 'diciembre de 2028'];
function model(k, sc) {
  const s = S[k], p = SC[sc];
  const camp = Array.from({ length: H }, (_, m) => (s.camp[m] || 0) * p.c * (1 + p.rec));
  const rc = Array(H).fill(0);
  camp.forEach((n, m) => { for (let t = m + 1; t < H; t++) rc[t] += n * p.r[k] * sh(t - m - 1); });
  const ct = s.ct * p.t; let cum = 0, pay = -1;
  const cumv = camp.map((n, m) => { cum += (n + rc[m]) * ct; if (pay < 0 && cum >= s.invS) pay = m; return cum; });
  const mant = Array.from({ length: H }, (_, m) => m >= 3 ? p.mant * (1 + p.rec) : 0), ret = Array(H).fill(0);
  for (let m = 0; m < H; m++) { const rr = s.r0 + (p.r[k] - s.r0) * Math.min(1, (m + 1) / 3); for (let t = m + 1; t < H; t++) ret[t] += s.nuevos * (rr - s.r0) * sh(t - m - 1) + mant[m] * p.r[k] * sh(t - m - 1); }
  const comp = { campana: camp.map((n, m) => n + rc[m]), regreso: ret, mant };
  const ext = Array.from({ length: H }, (_, m) => comp.campana[m] + ret[m] + mant[m]);
  const dia = m => ext[m] / 30, share = m => Math.min(1, ext[m] / s.falta);
  return { cumv, pay, comp, ext, ct, dia, share };
}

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
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg>`;

/* ---------- piezas comunes ---------- */
const AIC = { Operaciones: 'store', Piso: 'store', Caja: 'card', Cocina: 'pot', Marketing: 'chat', 'PR y B2B': 'hand', Finanzas: 'coin', Sistemas: 'gear', Todos: 'team' };
/* idea por área: dice cómo esa área nos ayuda a medir o a vender la idea; va dentro del acomodo, nunca encima de un dato. v: strip, note, side, tag */
const IDEA = (area, t, v = 'strip') => `<aside class="jx-idea v-${v}" data-later="1"><span class="ai">${ic(AIC[area] || 'spark')}</span><p>${t}</p></aside>`;
const popIdea = p => { const b = $('.jx-idea', p); if (!b) return; if (REDUCE) { b.style.opacity = 1; return; } gsap.fromTo(b, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .9, delay: 1.5, ease: 'expo.out' }); };
const SIN = t => `<span class="jx-pill">${t || 'Cifras sin IVA'}</span>`;
const counter = (el, to, o = {}) => { if (!el) return; const d = o.d || 0; if (REDUCE) { el.textContent = (o.pre || '') + fmt(to, d) + (o.post || ''); return; } const v = { x: o.from || 0 }; gsap.to(v, { x: to, duration: o.dur || 1.6, delay: o.delay || .3, ease: 'power3.out', onUpdate: () => el.textContent = (o.pre || '') + fmt(v.x, d) + (o.post || '') }); };
const enterStd = (p, extra) => ({ el: p, enter(k) { reveal(p, .1); popIdea(p); extra && extra(k); } });
const dots = (n, on, cls = '') => Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on ' + cls : ''}"></i>`).join('');
const pop = (els, d = .3) => { if (!REDUCE && els.length) gsap.fromTo(els, { scale: 0 }, { scale: 1, duration: .5, delay: d, stagger: .012, ease: 'back.out(2.2)' }); };
const CH = { a: 'Objetivos', b: 'De dónde partimos', c: 'Lo que vimos', d: 'De vernos a volver', e: 'El plan', f: 'Si se paga', g: 'Qué cambiar', h: 'Cómo medir' };
const PCT = k => Math.round(S[k].fc * 100);

/* personitas: un símbolo SVG que se reusa en toda la junta */
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="jx-per" viewBox="0 0 20 40"><circle cx="10" cy="6.2" r="5.2"/><path d="M3.2 15.5c0-2.4 1.9-4.2 4.2-4.2h5.2c2.3 0 4.2 1.8 4.2 4.2v9.8c0 1.2-.9 2-2 2h-.7l-.7 10.2c-.1 1.1-1 1.9-2.1 1.9h-.6c-1.1 0-2-.8-2.1-1.9l-.7-10.2h-.7c-1.1 0-2-.8-2-2z"/></symbol>
  <symbol id="jx-car" viewBox="0 0 120 52"><path d="M10 34c0-6 3-9 9-10l14-12c3-2.5 6-3.5 10-3.5h30c4 0 7 1.5 10 4l12 11.5c9 1 15 4 15 10v6c0 2-1.5 3.5-3.5 3.5H13.5C11.5 43.5 10 42 10 40z"/><path d="M36 22l9-8c1.5-1.3 3-1.8 5-1.8h10v9.8zM66 12.2h7c2 0 3.6.6 5 1.8l9 8.2H66z" fill="#fff" opacity=".75"/><circle cx="34" cy="43" r="8.5" fill="#1D2340"/><circle cx="34" cy="43" r="3.4" fill="#CAB5A0"/><circle cx="92" cy="43" r="8.5" fill="#1D2340"/><circle cx="92" cy="43" r="3.4" fill="#CAB5A0"/></symbol>
</defs></svg>`;
if (typeof document !== 'undefined' && document.body && !document.getElementById('jx-sprite')) { const d = document.createElement('div'); d.id = 'jx-sprite'; d.innerHTML = SPRITE; document.body.appendChild(d); }
const per = (cls = '') => `<svg class="pp ${cls}" viewBox="0 0 20 40"><use href="#jx-per"/></svg>`;
const people = (n, on, cls = 'on') => Array.from({ length: n }, (_, i) => per(i < on ? cls : '')).join('');

/* ============ 1. Portada: una calle con oficinas, gente y coches que llegan a Asadito ============ */
const SCENE = () => {
  const win = (x, y, c, r) => Array.from({ length: r }, (_, j) => Array.from({ length: c }, (_, i) => `<rect x="${x + i * 17}" y="${y + j * 22}" width="10" height="14" rx="1.5"/>`).join('')).join('');
  const walker = (x, col, d) => `<g class="wk" data-d="${d}" transform="translate(${x} 0)"><use href="#jx-per" x="0" y="392" width="20" height="40" fill="${col}"/></g>`;
  return `<svg class="jx-scene" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle class="sun" cx="808" cy="96" r="46" fill="#F1E1C8"/>
    <g class="cl" fill="#fff" opacity=".9"><ellipse cx="190" cy="88" rx="58" ry="16"/><ellipse cx="225" cy="76" rx="34" ry="16"/><ellipse cx="640" cy="60" rx="46" ry="12"/></g>
    <g class="bird" fill="none" stroke="#394DA5" stroke-width="2" stroke-linecap="round"><path d="M560 120q8-8 16 0q8-8 16 0"/><path d="M604 104q6-6 12 0q6-6 12 0"/></g>
    <g class="tw"><rect x="40" y="150" width="150" height="270" rx="4" fill="#B9C3EC"/><g fill="#EAF0FC">${win(56, 168, 7, 11)}</g>
      <rect x="196" y="210" width="120" height="210" rx="4" fill="#9AA6D6"/><g fill="#D3E2FB">${win(210, 228, 6, 8)}</g>
      <rect x="40" y="132" width="150" height="20" rx="3" fill="#394DA5"/><text x="115" y="146.5" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-size="11" font-weight="600" fill="#fff">OFICINAS</text></g>
    <g class="palm"><path d="M880 420c-4-60-2-110 8-150" stroke="#B57C3A" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#4E8F5A"><path d="M888 270c-30-18-62-14-82 4 28-4 52 2 82-4z"/><path d="M888 270c22-26 56-32 84-18-30 0-54 8-84 18z"/><path d="M888 270c-10-30-38-50-66-50 22 10 44 28 66 50z"/><path d="M888 270c16-34 44-46 70-40-24 8-46 20-70 40z"/></g></g>
    <g class="shop">
      <rect x="470" y="236" width="350" height="184" rx="6" fill="#FFFFFF"/>
      <rect x="470" y="236" width="350" height="44" rx="6" fill="#394DA5"/>
      <image href="../img/logo_azul.webp" x="560" y="242" width="170" height="32" preserveAspectRatio="xMidYMid meet" style="filter:brightness(0) invert(1)"/>
      <path d="M458 280h374l-14 34H472z" fill="#D3E2FB"/>
      <g fill="#394DA5">${Array.from({ length: 11 }, (_, i) => `<path d="M${458 + i * 34} 280h17l-2 34h-15z"/>`).join('')}</g>
      <g fill="none" stroke="#394DA5" stroke-width="2">${Array.from({ length: 11 }, (_, i) => `<path d="M${472 + i * 34} 314q8.5 10 17 0"/>`).join('')}</g>
      <rect x="490" y="330" width="120" height="78" rx="4" fill="#EAF0FC"/><rect x="680" y="330" width="120" height="78" rx="4" fill="#EAF0FC"/>
      <rect x="622" y="328" width="46" height="92" rx="3" fill="#CAB5A0"/><circle cx="660" cy="376" r="2.6" fill="#1D2340"/>
      <g fill="#B57C3A"><rect x="506" y="378" width="34" height="5" rx="2"/><rect x="560" y="378" width="34" height="5" rx="2"/><rect x="700" y="378" width="34" height="5" rx="2"/><rect x="752" y="378" width="34" height="5" rx="2"/></g>
      <g fill="#394DA5"><circle cx="516" cy="366" r="6"/><circle cx="532" cy="366" r="6"/><circle cx="572" cy="366" r="6"/><circle cx="712" cy="366" r="6"/><circle cx="772" cy="366" r="6"/><circle cx="586" cy="366" r="6" fill="#B57C3A"/></g>
    </g>
    <g class="terr"><path d="M846 340l-30 22h60z" fill="#B57C3A"/><rect x="845" y="360" width="2.5" height="56" fill="#1D2340"/><rect x="822" y="392" width="48" height="5" rx="2" fill="#1D2340"/>
      <use href="#jx-per" x="814" y="384" width="16" height="32" fill="#394DA5"/><use href="#jx-per" x="864" y="384" width="16" height="32" fill="#B57C3A"/></g>
    <rect x="0" y="420" width="1000" height="22" fill="#E7DCCD"/>
    <rect x="0" y="442" width="1000" height="78" fill="#2C3360"/>
    <g class="lane" fill="#F4F3F1">${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 80}" y="478" width="40" height="5" rx="2"/>`).join('')}</g>
    <g class="walk">${walker(150, '#394DA5', 0)}${walker(210, '#B57C3A', 1.2)}${walker(260, '#6474BE', 2.4)}${walker(330, '#1D2340', 3.6)}</g>
    <g class="car c1"><use href="#jx-car" x="-140" y="446" width="120" height="52" fill="#B57C3A"/></g>
    <g class="car c2"><g transform="translate(1160 466) scale(-1 1)"><use href="#jx-car" width="120" height="52" fill="#D3E2FB"/></g></g>
  </svg>`;
};
const j1 = {
  ch: CH.a, mode: '2d', title: 'Cómo vamos a llenar las mesas de lunes a jueves',
  steps: [{ note: 'Treinta minutos. Venimos del diagnóstico; hoy vemos cómo el plan de medios nos acerca a los 3,000 comensales al mes, qué aprendimos yendo como clientes a la competencia y cómo vamos a medir cada paso.' }],
  build() {
    const p = tpl(page('jt jt-port jx-port'), `<div class="jx-pt">
        <img class="rv jt-logo" src="../img/logo_azul.webp" alt="Asadito de Mar">
        <h1 class="rv">Cómo vamos a llenar las mesas de lunes a jueves</h1>
        <p class="rv lede">Plan a la vista 2027 para San Jerónimo y Satélite: lo que aprendimos, cuánto cuesta, cuándo se paga y cómo lo vamos a medir.</p>
        <p class="rv jt-k">Grupo Zeru, Marketing. Junta del 22 de diciembre de 2026.</p>
      </div>
      <div class="jx-sc rv">${SCENE()}</div>`);
    let tl = null;
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      tl = gsap.timeline();
      tl.fromTo($$('.jx-scene .tw rect, .jx-scene .shop', p), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .03, ease: 'expo.out' }, .2);
      $$('.jx-scene .wk', p).forEach(w => { gsap.fromTo(w, { x: 0 }, { x: 300, duration: 9, delay: +w.dataset.d, repeat: -1, ease: 'none' }); gsap.to($('use', w), { y: -3, duration: .32, repeat: -1, yoyo: true, ease: 'sine.inOut' }); });
      gsap.fromTo($('.jx-scene .c1', p), { x: 0 }, { x: 1300, duration: 7, repeat: -1, ease: 'none', delay: .6 });
      gsap.fromTo($('.jx-scene .c2', p), { x: 0 }, { x: -1300, duration: 9, repeat: -1, ease: 'none', delay: 2 });
      gsap.to($('.jx-scene .cl', p), { x: 40, duration: 14, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to($('.jx-scene .bird', p), { x: 60, y: -14, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.fromTo($('.jx-scene .sun', p), { scale: .85, transformOrigin: '808px 96px' }, { scale: 1, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }, leave() { gsap.killTweensOf($$('.jx-scene *', p)); tl && tl.kill(); } };
  },
};

/* ============ 2. Objetivos de la reunión ============ */
const j2 = {
  ch: CH.a, mode: '2d', title: 'Tres cosas que queremos dejar claras hoy',
  steps: [{ note: 'Tres objetivos. Uno: mostrar cómo el plan de medios ayuda a llegar, con el tiempo, a 3,000 comensales al mes en cada sucursal. Dos: explicar cómo alguien que nos ve termina comiendo con nosotros, y vuelve. Tres: acordar con qué herramientas medimos cada paso para decidir dónde ajustar. Hoy estamos en unos 1,950 comensales al mes por sucursal.' }],
  build() {
    const st = (n, vis, t, d) => `<div class="xob rv"><div class="vz">${vis}</div><span class="n">${n}</span><b>${t}</b><span class="d">${d}</span></div>`;
    const p = tpl(page('jt jx-goals'), `<h1 class="rv">Tres cosas que queremos dejar claras hoy</h1>
      <div class="jx-obs">
        ${st(1, `<div class="g3">${people(30, 30, 'on')}</div>`, 'El plan de medios nos acerca a 3,000', 'Cuánta gente más trae y cuándo se paga')}
        ${st(2, `<div class="fl">${[100, 60, 34, 18].map((w, i) => `<i style="--w:${w}%"></i>`).join('')}</div>`, 'De que nos vean a que vuelvan', 'Cuántos pasan cada paso y por qué importan los leads')}
        ${st(3, `<div class="tl">${['ElCheff', 'Simphony', 'SevenRooms', 'Luyoa', 'Google', 'Meta'].map(t => `<span>${t}</span>`).join('')}</div>`, 'Medir cada paso con lo que ya tenemos', 'Para decidir con datos dónde ajustar')}
      </div>
      <div class="jx-goalbar rv"><div class="tr"><i></i><u></u></div><div class="lb"><span><b data-c1>0</b> comensales al mes hoy, en promedio por sucursal</span><span class="g"><b>3,000</b> punto de equilibrio</span></div></div>
      ${IDEA('Todos', 'En cada lámina va una idea de cómo cada área puede ayudarnos a medir o a vender lo que proponemos. Al final las juntamos.')}`);
    return enterStd(p, () => {
      counter($('[data-c1]', p), 1950, { delay: .9 });
      if (REDUCE) return;
      gsap.fromTo($('.jx-goalbar .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.8, delay: .9, ease: 'expo.out' });
      pop($$('.xob .g3 .pp', p), .5);
      gsap.fromTo($$('.xob .fl i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'center', duration: 1, delay: i => .7 + i * .15, ease: 'expo.out' });
      gsap.fromTo($$('.xob .tl span', p), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .6, delay: i => .9 + i * .08, ease: 'expo.out' });
    });
  },
};

/* ============ 3. De dónde partimos ============ */
const DIAS = { sj: [30, 43, 51, 53, 75, 100, 106], sa: [28, 35, 39, 46, 70, 126, 128] };
const j3 = {
  ch: CH.b, mode: '2d', title: 'De dónde partimos: el hueco está de lunes a jueves', data: ['8_Historia', 'A52:F64'],
  src: 'Diagnóstico de demanda presentado el 2 de diciembre: 14,760 cuentas de ElCheff, 12,221 reservas de OpenTable, registros de SevenRooms y 167 encuestas en mesa. Personas por día de abril a octubre de 2026 (Excel v16, 8_Historia). Cada personita es una persona al día: 100 son 3,000 al mes. Faltan = (3,000 − comensales de hoy) ÷ 30.',
  steps: [
    { note: 'Así encontramos el problema: cruzamos casi 15 mil cuentas, 12 mil reservas y 167 encuestas.' },
    { note: 'El fin de semana ya llegamos a 99 personas al día; de lunes a jueves no. Y de cada 100 clientes nuevos, solo vuelven 5 en San Jerónimo y 7 en Satélite.' },
    { note: 'Por eso nuestros clientes clave son Miguel, que come cerca de su oficina entre semana, y Enrique, que sale en familia el fin de semana. Miguel es el hueco; Enrique ya llega.' },
    { note: 'Entonces, ¿cuántos faltan? Cada personita es una persona al día; 100 son 3,000 al mes. En San Jerónimo faltan 37 al día y en Satélite 33. Lo propuesto por el equipo de Marketing fue sumar 225 por semana. Lo que no teníamos era la voz de los clientes: por eso fuimos a la competencia como clientes y los escuchamos en un focus group.' },
  ],
  build() {
    const bar = (v, c) => `<i style="--h:${v / 130 * 100}%;--c:${c}"><em>${v}</em></i>`;
    const grid = k => { const s = S[k]; return `<div class="xdg ${k === 'sj' ? 'cs' : 'cc'}"><div class="g">${people(100, 100 - s.meta, 'hoy')}</div><b>+${s.meta}</b><span>al día en ${s.n}</span></div>`; };
    const p = tpl(page('jt jx-recap'), `<h1 class="rv">De dónde partimos: el hueco está de lunes a jueves</h1>
      <div class="jx-rc">
        <section class="pn p0"><span class="k">Cómo lo encontramos</span>
          <div class="src">${[['14,760', 'cuentas de ElCheff'], ['12,221', 'reservas de OpenTable'], ['167', 'encuestas en mesa'], ['3', 'meses de SevenRooms']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
        <section class="pn p1"><span class="k">El problema</span>
          <div class="jt-days">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<div><div class="b">${bar(DIAS.sj[i], C.az)}${bar(DIAS.sa[i], C.cb)}</div><span>${d}</span></div>`).join('')}<u style="bottom:${99 / 130 * 100}%"><b>99 al día</b></u></div>
          <div class="ret"><span class="hd">${ic('heart')}De cada 100 nuevos vuelven</span><div class="xrw"><div class="m cs">${dots(100, 5)}</div><b class="cs">5</b><span>SJ</span></div><div class="xrw"><div class="m cc">${dots(100, 7)}</div><b class="cc">7</b><span>Sat</span></div></div></section>
        <section class="pn p2"><span class="k">A quién buscamos</span>
          <div class="bp"><figure><img src="../img/miguel3d.webp" alt=""><figcaption><b>Miguel, 36</b><span>Entre semana, cerca de su oficina</span><em>Es el hueco</em></figcaption></figure>
          <figure><img src="../img/enrique3d.webp" alt=""><figcaption><b>Enrique, 48</b><span>Fin de semana, en familia</span><em class="ok">Ya llega</em></figcaption></figure></div>
          ${IDEA('Piso', 'Piso puede ayudarnos a confirmar quién es Miguel: preguntar en la mesa "¿vienen de la oficina?" y anotarlo en SevenRooms.', 'tag')}</section>
        <section class="pn p3"><span class="k">Cuántos faltan</span>
          <div class="dgs">${grid('sj')}${grid('sa')}</div>
          <p class="mini">Lo propuesto: <b>+225 por semana</b> en cada sucursal</p></section>
      </div>
      <div class="jx-next" data-later="1">${ic('chat')}<span>Nos faltaba la voz de los clientes. Por eso fuimos como clientes a la competencia y los escuchamos en un focus group.</span></div>`);
    const set = k => {
      $$('.pn', p).forEach((e, i) => { e.classList.toggle('on', i <= k); e.classList.toggle('cur', i === k); });
      if (k === 1 && !REDUCE) gsap.fromTo($$('.jt-days i', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: 1.1, stagger: .04, ease: 'expo.out' });
      const id = $('.jx-idea', p); if (k >= 2 && !id.classList.contains('on')) { id.classList.add('on'); show(id, { delay: .8 }); } else if (k < 2) { id.classList.remove('on'); id.style.opacity = 0; }
      if (k === 3 && !REDUCE) $$('.xdg', p).forEach((g, j) => gsap.fromTo($$('.pp:not(.hoy)', g), { scale: 0 }, { scale: 1, duration: .45, delay: .3 + j * .4, stagger: .02, ease: 'back.out(2.5)' }));
      const nx = $('.jx-next', p); if (k >= 3 && !nx.classList.contains('on')) { nx.classList.add('on'); show(nx, { delay: 1.6 }); } else if (k < 3) nx.classList.remove('on');
    };
    return { el: p, enter(k) { reveal(p, .1); set(k); }, step(k) { set(k); } };
  },
};

/* ============ Mystery shopper ============
   Fuente: cuestionario de las visitas (Google Forms, 10 respuestas de 6 lugares, 15 al 19 de dic de 2026) y sus fotos. */
const MSL = LINK => `<nav class="jx-links rv"><a href="${LINK.form}" target="_blank" rel="noopener">${ic('link')}Respuestas</a><a href="${LINK.fotos}" target="_blank" rel="noopener">${ic('camera')}Fotos</a></nav>`;
const STAY = [
  { n: 'El Corazón de Mar', w: 'Manacar', o: 'Comida entre semana', t: '15:20 a 16:20', m: 60 },
  { n: 'El Camarón Guasaveño', w: 'San Jerónimo', o: 'Comida entre semana', t: '14:48 a 15:54', m: 66 },
  { n: 'Chili\u2019s', w: 'San Jerónimo', o: 'Comida entre semana', t: '14:07 a 15:40', m: 82 },
  { n: 'Barrita de Mar', w: 'Satélite', o: 'Sábado', t: '12:22 a 13:41', m: 79 },
  { n: 'Los Arcos', w: 'San Jerónimo', o: 'Afterwork, una persona', t: '19:02 a 19:50', m: 48 },
  { n: 'Fisher\u2019s House', w: 'Altavista', o: 'Afterwork', t: '19:50 a 21:30', m: 100 },
];
const ring = (m, cls, lbl, sub) => { const r = 54, c = 2 * Math.PI * r, f = Math.min(m, 120) / 120; return `<figure class="rg ${cls}"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="${r}" class="bg"/><circle cx="70" cy="70" r="${r}" class="fg" style="--c:${c.toFixed(1)};--o:${(c * (1 - f)).toFixed(1)}" transform="rotate(-90 70 70)"/><line x1="70" y1="8" x2="70" y2="20" class="tk"/><line x1="70" y1="120" x2="70" y2="132" class="tk"/></svg><b>${lbl}</b><figcaption>${sub}</figcaption></figure>`; };
const jm1 = {
  ch: CH.c, mode: '2d', title: 'Mystery shopper: entre semana, una comida fuera dura hora y cuarto',
  src: 'Cuestionario de las visitas, 15 al 19 de diciembre de 2026: hora de llegada y de salida de cada respuesta. Comida entre semana: 7 respuestas en El Camarón Guasaveño, El Corazón de Mar y Chili\u2019s, promedio 72 minutos (Chili\u2019s: 82 minutos, promedio de sus tres respuestas). Asadito no se visitó: su dato es la estancia de mesas de dos de lunes a jueves en SevenRooms (28-ago a 31-oct). Dos horas de comida: focus group del 17 de diciembre.',
  steps: [{ note: 'El mystery shopper es ir como cliente a la competencia y anotar lo mismo en todos lados. Lo primero que medimos fue cuánto dura la visita completa, de que te sientas a que te vas. Entre semana, en la comida, el promedio fue 72 minutos: hora y cuarto. En Asadito, una mesa de dos se queda 107 minutos en San Jerónimo y 85 en Satélite. Y varias mesas de oficina que ya estaban cuando llegamos seguían ahí cuando nos fuimos. Esto nos dice que quien sale a comer fuera entre semana no tiene solo una hora: tiene un horario más flexible, y en el focus group nos dijeron que su comida es de dos horas.' }],
  build() {
    const p = tpl(page('jt jx-m1'), `<div class="jt-hd"><h1 class="rv">Entre semana, una comida fuera dura hora y cuarto</h1>${MSL(LINK)}</div>
      <p class="jx-why rv">${ic('search')}Fuimos como clientes a seis lugares y medimos la visita completa: de que te sientas a que te vas.</p>
      <div class="jx-m1-g">
        <div class="rings rv">
          ${ring(72, 'mk', '72 min', 'la competencia, comida entre semana')}
          ${ring(107, 'sj', '107 min', 'Asadito San Jerónimo, mesa de dos')}
          ${ring(85, 'sa', '85 min', 'Asadito Satélite, mesa de dos')}
          <p class="rl"><i></i>Cada círculo completo son las 2 horas de comida que nos contaron en el focus group</p>
        </div>
        <div class="bars rv">
          ${STAY.map(s => `<div class="r"><span class="nm"><b>${s.n}</b><small>${s.o}</small></span><span class="t"><i style="--w:${s.m / 120 * 100}%"></i><em>${s.m} min</em></span><small class="hr">${s.t}</small></div>`).join('')}
          <div class="r ax"><span></span><span class="t">${[0, 30, 60, 90, 120].map(v => `<small style="left:${v / 120 * 100}%">${v === 60 ? '1 hora' : v === 120 ? '2 horas' : v}</small>`).join('')}</span><span></span></div>
        </div>
        <ul class="obs rv">
          <li>${ic('team')}<span><b>Mesas de oficina que ya estaban al llegar seguían ahí al irnos</b> en El Corazón de Mar, Chili\u2019s y una de El Camarón Guasaveño.</span></li>
          <li>${ic('clock')}<span><b>La cuenta tardó más de 10 minutos</b> en 2 de 6 lugares, y en Chili\u2019s vino con errores en 2 de 3 respuestas.</span></li>
          <li>${ic('store')}<span><b>A las 2:48, menos de la mitad ocupado; al salir, 3 de cada 4 mesas</b> en El Camarón Guasaveño: oficinistas, familias y jubilados.</span></li>
        </ul>
      </div>
      ${IDEA('Operaciones', 'Operaciones puede ayudarnos a medir la estancia real de cada mesa: que SevenRooms registre a qué hora se sienta y a qué hora se va, de lunes a jueves.')}`);
    return enterStd(p, () => {
      if (REDUCE) return;
      $$('.rg .fg', p).forEach((c, i) => gsap.fromTo(c, { strokeDashoffset: c.style.getPropertyValue('--c') }, { strokeDashoffset: c.style.getPropertyValue('--o'), duration: 2, delay: .5 + i * .3, ease: 'power2.out' }));
      gsap.fromTo($$('.jx-m1 .bars .t i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: i => .8 + i * .1, ease: 'expo.out' });
    });
  },
};

const PLATE = [
  ['camaron_plato', 'Camarones al gusto', 'El Camarón Guasaveño', '$349, 250 g', 'Ensalada, papas y arroz llenan el plato', 1],
  ['camaron_tostada', 'Tostada de atún', 'El Camarón Guasaveño', '$266', 'Cama de aguacate y torre de zanahoria; el atún, poco', 1],
  ['corazon_filete', 'Filete de pescado', 'El Corazón de Mar', '$280, 200 g', 'Arroz y ensalada: "porción muy generosa"', 1],
  ['arcos_aguachile', 'Aguachile de camarón', 'Los Arcos', '$294, 180 g', 'Porción justa, pero "muy acompañada de tostadas y verduras"', 1],
  ['barrita_ceviche', 'Ceviche', 'Barrita de Mar', '$139, 120 g', 'Solo, sin acompañar; "le hacía falta sal y sabor"', 0],
  ['fishers_ceviche', 'Ceviche', 'Fisher\u2019s House', '$230, 150 g', 'Porción chica; "bajaron mucho su calidad"', 0],
];
const jm2 = {
  ch: CH.c, mode: '2d', title: 'Mystery shopper: lo que hace ver abundante un plato',
  src: 'Cuestionario de las visitas: platillo, precio en carta, gramaje y nota de cada platillo; porción contra precio; "¿volverías?". Fotos tomadas en cada visita. Aguachile por cada 100 g: $309 ÷ 200 g en El Camarón Guasaveño, $294 ÷ 180 g en Los Arcos y $309 ÷ 120 g en Barrita de Mar. El servicio de El Camarón Guasaveño se calificó con 1 y 2 de 5.',
  steps: [{ note: 'Lo segundo fue el plato. En los lugares donde volveríamos, la porción se veía grande, pero no siempre por la proteína: en El Camarón Guasaveño la tostada de atún llevaba una cama de aguacate y una torre de zanahoria, y el plato de camarones llevaba ensalada, papas y arroz. Los Arcos sirve un aguachile justo, pero muy acompañado de tostadas y verduras. Donde el plato llegó solo, como en Barrita de Mar y Fisher\u2019s, no volveríamos. Y un dato fuerte: en El Camarón Guasaveño el servicio sacó 1 y 2 de 5, y aun así los tres que fueron dijeron que volverían, por la porción.' }],
  build() {
    const p = tpl(page('jt jx-m2'), `<div class="jt-hd"><h1 class="rv">Lo que hace ver abundante un plato</h1>${MSL(LINK)}</div>
      <div class="jx-m2-g">
        <div class="ph">${PLATE.map(([img, d, w, pr, obs, v]) => `<figure class="rv ${v ? 'si' : 'no'}"><img src="../img/ms/${img}.webp" alt="${d}, ${w}"><span class="pr">${pr}</span><span class="vb">${ic('heart')}${v ? 'Volvería' : 'No volvería'}</span><figcaption><b>${d}</b><small>${w}</small><span>${obs}</span></figcaption></figure>`).join('')}</div>
        <aside class="sd">
          <div class="xbig rv"><div class="dd">${dots(7, 7)}</div><b>7 de 7</b><span>volverían donde la porción se vio generosa o muy acompañada</span></div>
          <div class="xbig rv no"><div class="dd">${dots(3, 0)}</div><b>0 de 3</b><span>volverían donde llegó justa y sola</span></div>
          <div class="agu rv"><span class="h">Aguachile, por cada 100 g</span>${[['El Camarón Guasaveño', 155], ['Los Arcos', 163], ['Barrita de Mar', 258]].map(([n, v]) => `<div><small>${n}</small><i style="--w:${v / 258 * 100}%"></i><b>$${v}</b></div>`).join('')}</div>
          <div class="srv rv">${ic('star')}<span>En El Camarón Guasaveño el servicio sacó <b>1 y 2 de 5</b>, y aun así <b>3 de 3</b> volverían.</span></div>
          ${IDEA('Cocina', 'Cocina puede ayudarnos a compararnos con datos: pesar una vez por semana el aguachile y el coctel, y tomar la foto de cómo salen a la mesa.', 'note')}
        </aside>
      </div>`);
    return enterStd(p, () => { if (REDUCE) return; gsap.fromTo($$('.jx-m2 .ph img', p), { scale: 1.15 }, { scale: 1, duration: 1.8, delay: i => .2 + i * .08, ease: 'power2.out' }); pop($$('.jx-m2 .dd i', p), 1); gsap.fromTo($$('.jx-m2 .agu i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: 1.2, stagger: .15, ease: 'expo.out' }); });
  },
};

const jm3 = {
  ch: CH.c, mode: '2d', title: 'Mystery shopper: lo que pasa en la mesa y al pagar',
  src: 'Cuestionario de las visitas: "¿Te invitaron a volver?", "¿Te pidieron reseña en Google o una encuesta?", "¿Te recomendó algún platillo?", trato del mesero, pantallas, promociones vistas y música. Fotos de Chili\u2019s San Jerónimo (16 de dic), Barrita de Mar (19 de dic) y Fisher\u2019s House Altavista (17 de dic).',
  steps: [{ note: 'Lo tercero, la mesa y el cierre. En Chili\u2019s la oferta está en la mesa: el "3 para mí" desde 199 pesos y un QR de cashback. Barrita tiene una ruleta de cumpleaños patrocinada por una marca de tequila. Pero al pagar, nadie hizo nada: en ninguna de las 10 visitas nos pidieron reseña, y solo Los Arcos nos invitó a volver, de palabra, con el nombre del mesero. Solo Los Arcos recomendó un platillo. Y en Chili\u2019s, dos de tres notamos que el trato cambió al pedir el menú ejecutivo.' }],
  build() {
    const tile = (vis, big, t, sub = '') => `<div class="tl rv"><div class="vz">${vis}</div><b>${big}</b><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const icons = (k, n, on) => Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}">${ic(k)}</i>`).join('');
    const p = tpl(page('jt jx-m3'), `<div class="jt-hd"><h1 class="rv">Lo que pasa en la mesa y al pagar</h1>${MSL(LINK)}</div>
      <div class="jx-m3-g">
        <div class="ph">
          <figure class="rv a"><img src="../img/ms/chilis_menu.webp" alt="Menú 3 para mí de Chili's"><figcaption><b>Chili\u2019s: la oferta está en la mesa</b><span>"3 para mí" desde $199, toda la semana</span></figcaption></figure>
          <figure class="rv b"><img src="../img/ms/chilis_clip.webp" alt="QR de cashback en la mesa"><figcaption><b>QR en la mesa y en el ticket</b><span>Cashback de hasta $150</span></figcaption></figure>
          <figure class="rv c"><img src="../img/ms/barrita_ruleta.webp" alt="Ruleta de cumpleaños"><figcaption><b>Barrita: ruleta de cumpleaños</b><span>Con marca de tequila</span></figcaption></figure>
          <figure class="rv d"><img src="../img/ms/fishers_ambiente.webp" alt="Ambiente de Fisher's"><figcaption><b>Fisher\u2019s: no se puede platicar</b><span>Videos musicales "como antro"</span></figcaption></figure>
        </div>
        <div class="tls">
          ${tile(`<div class="ic5">${icons('star', 10, 0)}</div>`, '0 de 10', 'visitas nos pidieron reseña en Google o una encuesta')}
          ${tile(`<div class="ic5">${icons('heart', 6, 1)}</div>`, '1 de 6', 'lugares nos invitó a volver', '"Oscar, mi mesero, personalmente se encargaría" (Los Arcos)')}
          ${tile(`<div class="ic5">${icons('chat', 6, 1)}</div>`, '1 de 6', 'lugares nos recomendó un platillo')}
          ${tile(`<div class="ic5">${icons('team', 3, 2)}</div>`, '2 de 3', 'en Chili\u2019s notaron que el trato cambió al pedir el ejecutivo')}
        </div>
      </div>
      ${IDEA('Piso', 'Piso puede ayudarnos a contar lo que hoy nadie hace: marcar en la comanda si se ofreció la tarjeta y si se pidió la reseña.', 'strip')}`);
    return enterStd(p, () => { if (REDUCE) return; gsap.fromTo($$('.jx-m3 .ph img', p), { scale: 1.15 }, { scale: 1, duration: 1.8, delay: i => .2 + i * .1, ease: 'power2.out' }); pop($$('.jx-m3 .ic5 i', p), .8); });
  },
};

const INS = [
  ['clock', 'La comida de trabajo fuera es larga', 'Entre semana, la visita dura 72 minutos y las mesas de oficina se quedan más.', 'Quien sale a comer tiene un horario flexible. Asadito, con 107 minutos, compite por la comida que se alarga, no por la rápida.'],
  ['plate', 'La abundancia se arma con guarniciones', 'Ensalada, papas, arroz, aguacate y tostadas llenan los platos donde volveríamos.', 'Se puede mejorar cómo se ve la porción sin subir la proteína.'],
  ['star', 'La porción pesa más que el servicio', 'Servicio de 1 y 2 de 5 en El Camarón Guasaveño, y 3 de 3 volverían.', 'Para volver, lo primero que se juzga es el plato.'],
  ['heart', 'Nadie cierra la visita', '0 de 10 pidieron reseña y 1 de 6 invitó a volver.', 'El momento de la cuenta está libre: quien pida volver y reseña se distingue sin gastar.'],
  ['tag', 'La oferta se vende en la mesa', 'Chili\u2019s pone su $199 y su QR en la mesa; el trato cambió con el ejecutivo.', 'Hay que mostrar el ejecutivo donde se decide y tratar igual a quien lo pide.'],
];
const jm4 = {
  ch: CH.c, mode: '2d', title: 'Cinco cosas que solo vimos yendo como clientes',
  src: 'Cuestionario de las visitas (10 respuestas). "Lo que Asadito hace mejor": calidad o sabor de la comida en 9 de 10 respuestas, servicio en 6, limpieza en 3. "Lo que hacen mejor que Asadito": porciones en 5 de 10, precio o combo económico en 3, promociones a la vista en 4. La frase sobre Los Arcos y El Camarón Guasaveño es de la visita a Los Arcos.',
  steps: [{ note: 'Juntando todo, cinco aprendizajes. La comida de trabajo fuera es larga. La abundancia se arma con guarniciones. La porción pesa más que el servicio para volver. Nadie cierra la visita. Y la oferta se vende en la mesa. Y una pregunta para la mesa: en la visita a Los Arcos anotamos que Asadito no se entiende ni como Los Arcos, que apapacha con el servicio, ni como El Camarón Guasaveño, que llena el plato. En calidad ganamos en 9 de 10 respuestas; en porción, la competencia gana en 5 de 10.' }],
  build() {
    const p = tpl(page('jt jx-m4'), `<h1 class="rv">Cinco cosas que solo vimos yendo como clientes</h1>
      <div class="jx-m4-g">
        <div class="ins">${INS.map(([k, t, d, s], i) => `<article class="rv"><span class="n">${i + 1}</span><span class="ico">${ic(k)}</span><b>${t}</b><p class="d"><em>Vimos</em>${d}</p><p class="s"><em>Entonces</em>${s}</p></article>`).join('')}</div>
        <aside class="xq rv">
          <blockquote>"Asadito no se entiende ni como Los Arcos, ni como el Camarón Guasaveño"</blockquote><cite>Visita a Los Arcos</cite>
          <div class="sc"><div><span>Calidad de la comida</span><b>9 de 10</b><small>dicen que gana Asadito</small></div><div class="c"><span>Porción</span><b>5 de 10</b><small>dicen que gana la competencia</small></div></div>
          <p class="pq">Para platicar: ¿queremos el apapacho de Los Arcos o el plato lleno del Guasaveño?</p>
        </aside>
      </div>`);
    return enterStd(p);
  },
};

/* ============ Focus group ============ */
const FG = [
  ['pin', 'Lo cerca y el tiempo deciden entre semana', 'es muy importante que esté cerca', 'Manu', 'Una mesa de dos se queda 107 min en SJ'],
  ['tag', 'El ejecutivo es la puerta de entrada', 'pagas poco y comes bien', 'Roberto', 'Ejecutivo: $290 en SJ y $245 en Satélite'],
  ['music', 'Limpieza y ambiente hacen quedarse', 'eso hace que me quiera quedar más tiempo', 'Vero', 'En Satélite, opiniones bajas por música alta'],
  ['star', 'Google da el último empujón', '4 cachitos, para que ya ese sea mi último empujón', 'Manu', 'Google: 4.8 en SJ y 4.7 en Satélite'],
  ['card', 'La tarjeta hace volver', 'Yo quiero esa tarjetita', 'Vero', 'Hoy vuelven 5 y 7 de cada 100 nuevos'],
];
const j6 = {
  ch: CH.c, mode: '2d', title: 'En sus palabras: cómo eligen dónde comer',
  src: 'Focus group "Cómo elegimos dónde comer", 17 de diciembre de 2026, por videollamada. Citas textuales del análisis de la sesión. Cruces: SevenRooms (estancia), Excel v16 (menú ejecutivo y regreso), Google Business Profile y voz del cliente.',
  steps: [{ note: 'El focus group es escuchar cómo deciden los clientes, en sus palabras: el porqué detrás de los números. Cinco hallazgos, cada uno cruzado con un dato nuestro. Lo cerca y el tiempo deciden entre semana. El ejecutivo es la puerta: "pagas poco y comes bien". Limpieza y ambiente hacen quedarse. Google da el último empujón. Y la tarjeta hace volver: también la quieren los que no conocían Asadito.' }],
  build() {
    const p = tpl(page('jt jx-fg'), `<div class="jt-hd"><h1 class="rv">En sus palabras: cómo eligen dónde comer</h1>
        <nav class="jx-links rv"><a href="${LINK.focus}" target="_blank" rel="noopener">${ic('link')}Análisis completo</a></nav></div>
      <div class="jx-occ rv">${[['team', 'Comida de trabajo', 'cercanía y tiempo para regresar'], ['spark', 'Festejo', 'el festejado elige'], ['music', 'Después del trabajo', 'un lugar para platicar']].map(([k, t, d]) => `<span>${ic(k)}<b>${t}</b>${d}</span>`).join('')}</div>
      <div class="jx-fgg">${FG.map(([k, t, q, w, d], i) => `<article class="rv"><div class="tp"><span class="ico">${ic(k)}</span><span class="qm">"</span></div><blockquote>"${q}"</blockquote><div class="who"><span class="av a${i % 3}">${w[0]}</span><cite>${w}</cite></div><b>${t}</b><div class="x">${ic('chart')}<span>${d}</span></div></article>`).join('')}</div>
      ${IDEA('Piso', 'Al pedir la reseña, Piso puede ayudarnos a explicar por qué una foto real en Google le sirve al siguiente cliente: es lo último que revisan antes de ir.')}`);
    return enterStd(p, () => { if (!REDUCE) gsap.fromTo($$('.jx-fgg blockquote', p), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, delay: i => .6 + i * .12, ease: 'expo.out' }); });
  },
};

/* ============ Cruce final: lo que vimos afuera y lo que dijeron los clientes ============ */
const CRZ = [
  ['clock', '72 min dura la comida entre semana; las mesas de oficina se quedan más', '"intentamos ajustarnos a nuestras 2 horas de comida"', 'Equipo de Totalplay', 'Asadito es para la comida que se alarga: cumpleaños, comida con el jefe, reunión de equipo.'],
  ['plate', '7 de 7 volverían donde la porción se vio llena; donde llegó sola, 0 de 3', '"Lo primero que pruebo es el aguachile, y ya si está bueno... me da confianza"', 'Manu', 'El aguachile es nuestra prueba de entrada: tiene que verse abundante.', 'arcos_aguachile'],
  ['heart', '0 de 10 visitas nos pidieron reseña; 1 de 6 invitó a volver', '"4 cachitos... mi último empujón" y "Yo quiero esa tarjetita"', 'Manu y Vero', 'Pedir reseña y ofrecer la tarjeta al cerrar la cuenta nos distingue sin gastar.'],
  ['tag', 'Chili\u2019s pone su "3 para mí" de $199 en la mesa', '"te reciben con un consomé, un shotcito de camarón... costras, empanadas... y el postre"', 'Equipo de Totalplay', 'Nuestro ejecutivo da más que un "3 para mí", pero no se ve. Hay que mostrarlo con foto real.', 'chilis_menu'],
  ['music', 'En Fisher\u2019s no se puede platicar y no volveríamos', '"la tratan de mantener bajita para que las personas platiquen"', 'Manu', 'Un volumen para platicar es una razón para quedarse y regresar.'],
];
const jx = {
  ch: CH.c, mode: '2d', title: 'Lo que vimos afuera y lo que dijeron los clientes, juntos',
  src: 'Mystery shopper (cuestionario de las visitas, 15 al 19 de diciembre) y focus group (17 de diciembre). Las citas son textuales del análisis de la sesión.',
  steps: [{ note: 'Este es el cruce de las dos investigaciones. Lo que vimos yendo como clientes coincide con lo que nos dijeron: la comida de trabajo fuera es larga, el aguachile es la prueba de entrada, nadie cierra la visita, nuestro ejecutivo da más pero no se ve, y poder platicar hace quedarse. De aquí salen las acciones que vamos a ver en el plan y en operación.' }],
  build() {
    const p = tpl(page('jt jx-cr'), `<h1 class="rv">Lo que vimos afuera y lo que dijeron los clientes, juntos</h1>
      <div class="jx-cr-g">
        <div class="h rv"><span></span><span>${ic('search')}Lo que vimos en la competencia</span><span>${ic('chat')}Lo que dijeron los clientes</span><span>${ic('spark')}Entonces</span></div>
        ${CRZ.map(([k, a, q, w, s, img]) => `<div class="r rv"><span class="ico">${ic(k)}</span><span class="a">${img ? `<img src="../img/ms/${img}.webp" alt="">` : ''}${a}</span><span class="xq">${q}<cite>${w}</cite></span><span class="s">${s}</span></div>`).join('')}
      </div>`);
    return enterStd(p, () => { if (!REDUCE) gsap.fromTo($$('.jx-cr .r .s', p), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .9, delay: i => 1 + i * .15, ease: 'expo.out' }); });
  },
};

/* ============ Funnel: de cada 100, cuántos pasan a la siguiente etapa ============ */
const FST = [
  { k: 'eye', t: 'Visibilidad', q: 'Nos ven', n: 5, big: '5 de 100', lab: 'que nos ven se interesan', src: 'BrightLocal, 45,000 perfiles de Google; en Asadito San Jerónimo fueron 7 de cada 100',
    media: ['Pósters junto a oficinas', 'Convenios con oficinas', 'Meta', 'Creadores', 'Google local'], tools: [['Meta Business Suite', 'alcance de cada anuncio'], ['Google Business Profile', 'vistas del perfil']],
    how: 'En Visibilidad, sumar los convenios con oficinas a los canales por los que nos descubren.', idea: ['PR y B2B', 'PR y B2B puede ayudarnos a contar cuántos nos ven por cada convenio: pedir a cada oficina cuántos empleados recibieron la invitación.'] },
  { k: 'search', t: 'Interés', q: 'Les da curiosidad', n: 18, big: '18 de 100', lab: 'interesados dejan su dato', src: 'WordStream 2025: clics a registro de restaurantes en Meta',
    media: ['Google local', 'QR en pósters y cartas', 'Meta'], tools: [['Google Business Profile', 'rutas, llamadas y clics'], ['QR con origen', 'qué pieza escanearon']],
    how: 'Fotos reales de platillos y de la carta en Google: es lo que revisan antes de ir.', idea: ['Sistemas', 'Sistemas puede ayudarnos a que cada QR lleve su origen, para saber qué pieza despertó la curiosidad.'] },
  { k: 'id', t: 'Leads', q: 'Dejan su dato', n: 8, big: '8 de 100', lab: 'leads se sientan a comer', src: 'Cálculo del funnel: de 900 leads se sientan unos 69 (1 de cada 1,450 personas alcanzadas en Meta, tasa de planeación del equipo de Marketing)',
    media: ['Landing de Meta', 'Código descargable', 'WhatsApp', 'Código por oficina en convenios'], tools: [['Meta Business Suite', 'registros por anuncio'], ['WhatsApp', 'chats con etiqueta'], ['SevenRooms', 'perfil de cada lead']],
    how: '', lead: 1, idea: ['Piso', 'Piso puede ayudarnos a que cada código se vuelva un lead: pedir nombre y teléfono al canjearlo, en lugar de solo aplicar el descuento.'] },
  { k: 'door', t: 'Conversión', q: 'Se sientan', n: 0, big: '0 de 100', lab: 'mesas tienen hoy registrado de dónde vinieron', src: 'SevenRooms: mesas con origen registrado, agosto a octubre de 2026',
    media: ['Promociones con código', 'Convenios', 'Evento piloto'], tools: [['Simphony', 'códigos canjeados en SJ'], ['ElCheff', 'códigos canjeados en Satélite'], ['SevenRooms', 'origen de cada mesa'], ['Encuesta en mesa', '"¿cómo supieron de nosotros?"']],
    how: 'Operaciones: cumplir la oferta y registrar la visita.', idea: ['Caja', 'Al cobrar, Caja puede ayudarnos a capturar el código: así sabemos qué medio trajo a esa mesa.'] },
  { k: 'heart', t: 'Fidelización', q: 'Vuelven', n: 5, n2: 12, big: '5 de 100', lab: 'nuevos vuelven hoy en SJ; la meta es 12', src: 'SevenRooms: regreso a 30 días (SJ 5, Satélite 7); meta del plan: 12 de 100',
    media: ['CRM y segunda visita', 'Tarjeta y Luyoa'], tools: [['Luyoa', 'sellos de cada visita'], ['SevenRooms', 'segunda visita'], ['OpenTable', 'regreso mes a mes']],
    how: 'Piso invita a volver, Marketing da seguimiento y la segunda visita la registra Operaciones en SevenRooms.', idea: ['Operaciones', 'Al hablar de la medición en Luyoa, Operaciones puede ayudarnos a vender la idea de por qué al cliente le conviene ser parte de nuestro plan de lealtad.'] },
];
const RATE = [['poster', 'Pósters y acciones de calle', 1000], ['phone', 'Meta', 1450], ['camera', 'Creadores de contenido', 2000], ['hand', 'Actividades y stand ups en sitio', 48], ['tag', 'Promociones con código', 41], ['mail', 'Volanteo', 23], ['card', 'Lealtad', 14]];
const jf = {
  ch: CH.d, mode: '2d', title: 'De que nos vean a que vuelvan: cuántos pasan cada paso',
  src: 'Interés: BrightLocal (45,000 perfiles de Google); Asadito San Jerónimo, 2,494 rutas y llamadas de 35,146 vistas (junio a noviembre de 2026). Leads: WordStream 2025. Se sientan: 1 de cada 1,450 personas alcanzadas por Meta (planeación del equipo de Marketing). Origen de mesas y regreso: SevenRooms. Tasas por canal: planeación del equipo de Marketing.',
  steps: [
    { note: 'Primera etapa, visibilidad. De cada 100 personas que nos ven, 5 se interesan; en San Jerónimo fueron 7. Aquí trabajan los pósters, los convenios, Meta, los creadores y Google local, y se mide con el alcance de Meta y las vistas de Google.' },
    { note: 'Interés. De cada 100 que se interesan, 18 dejan su dato. Se mide con las rutas y llamadas de Google y con el origen de cada QR.' },
    { note: 'Leads, la etapa más importante. Un lead es alguien que ya levantó la mano: dejó su nombre o su teléfono, o descargó un código. De cada 100 leads se sientan unos 8. Importan porque se les vuelve a invitar sin pagar otro anuncio, y cuando canjean sabemos qué medio los trajo.' },
    { note: 'Conversión. Hoy, de cada 100 mesas, ninguna tiene registrado de dónde vino. Con los códigos en Simphony y ElCheff, el origen en SevenRooms y la encuesta en mesa, esto se vuelve medible.' },
    { note: 'Fidelización. De cada 100 clientes nuevos vuelven hoy 5 en San Jerónimo y 7 en Satélite; la meta es 12. Se mide con los sellos de Luyoa, la segunda visita en SevenRooms y el regreso mes a mes de OpenTable.' },
    { note: 'Y no todos los canales convierten igual. De cada 1,000 personas que ven un póster se sienta 1; de cada 1,000 que reciben una promoción con código, 24; con lealtad, 71. Por eso lo que está cerca de la mesa rinde más.' },
  ],
  build() {
    const p = tpl(page('jt jx-fn2'), `<h1 class="rv">De que nos vean a que vuelvan: cuántos pasan cada paso</h1>
      <div class="jx-fn2-g">
        <nav class="stg rv">${FST.map((f, i) => `<div data-i="${i}" style="--w:${100 - i * 6}%"><span class="ico">${ic(f.k)}</span><b>${f.t}</b><em>${f.q}</em></div>`).join('')}<div data-i="5" class="rt">${ic('chart')}<b>Cada canal convierte distinto</b></div></nav>
        <section class="xst rv">
          <div class="gw"><div class="pg">${people(100, 0)}</div><div class="cap"><b data-big></b><span data-lab></span><small data-src></small></div></div>
          <aside class="pn">
            <div class="ld" hidden><b>${ic('id')}Qué es un lead</b><p>Alguien que dejó su nombre, su teléfono o descargó un código.</p><ul><li>Ya levantó la mano</li><li>Se le vuelve a invitar sin pagar otro anuncio</li><li>Al canjear, sabemos qué medio lo trajo</li></ul></div>
            <div><span class="h">${ic('spark')}Lo que la mueve del plan</span><div class="ch" data-media></div></div>
            <div><span class="h">${ic('tool')}Con qué la medimos</span><div class="tl" data-tools></div></div>
            <p class="hw" data-how></p>
            <aside class="jx-idea v-tag" style="opacity:1"><span class="ai" data-ai></span><p data-idea></p></aside>
          </aside>
          <div class="rts" hidden>${RATE.map(([k, n, r]) => { const per1k = 1000 / r; return `<div class="rr"><span class="ico">${ic(k)}</span><b>${n}</b><div class="dd">${dots(Math.max(1, Math.round(per1k)), Math.max(1, Math.round(per1k)))}</div><em>${per1k < 1 ? 'menos de 1' : Math.round(per1k)} <small>de cada 1,000</small></em></div>`; }).join('')}</div>
        </section>
      </div>`);
    const pp = $$('.pg .pp', p);
    const set = (k, anim) => {
      $$('.stg [data-i]', p).forEach(e => { e.classList.toggle('on', +e.dataset.i === k); e.classList.toggle('done', +e.dataset.i < k); });
      const rate = k >= 5; $('.rts', p).hidden = !rate; $('.gw', p).hidden = rate; $('.pn', p).hidden = rate;
      if (rate) { if (anim && !REDUCE) pop($$('.rts .dd i', p), .2); return; }
      const f = FST[k];
      $('[data-big]', p).textContent = f.big; $('[data-lab]', p).textContent = f.lab; $('[data-src]', p).textContent = f.src;
      $('[data-media]', p).innerHTML = f.media.map(m => `<span>${m}</span>`).join('');
      $('[data-tools]', p).innerHTML = f.tools.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('');
      const hw = $('[data-how]', p); hw.textContent = f.how; hw.hidden = !f.how;
      $('.ld', p).hidden = !f.lead;
      $('[data-ai]', p).innerHTML = ic(AIC[f.idea[0]] || 'spark'); $('[data-idea]', p).textContent = f.idea[1];
      const prev = pp.map(e => e.getAttribute('class'));
      pp.forEach((e, i) => e.setAttribute('class', 'pp ' + (i < f.n ? 'on' : f.n2 && i < f.n2 ? 'meta' : '')));
      if (anim && !REDUCE) { pop(pp.filter((e, i) => e.getAttribute('class') !== prev[i] && /on|meta/.test(e.getAttribute('class'))), .2); gsap.fromTo($$('.pn > *', p), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .6, stagger: .06, ease: 'expo.out' }); }
    };
    return { el: p, enter(k) { reveal(p, .1); set(k, true); if (!REDUCE && k === 0) pop(pp, .4); }, step(k) { set(k, true); } };
  },
};

/* ============ Presupuesto antes y ahora ============ */
const BUD0 = [['Cartelera y pósters', 120000, 'poster'], ['Contenido y creadores', 90000, 'camera'], ['Cartas y photospot', 52000, 'mail'], ['Meta', 50000, 'phone'], ['BTL, pilotos y CRM', 43000, 'hand'], ['Contingencia', 27000, 'lock'], ['MUPIs', 20000, 'pin']];
const BUD1 = [['Pósters (8,000 en 8 semanas)', 106720, 'poster'], ['Convenios, correspondencia y sampling', 100000, 'mail'], ['Reserva para lo que funcione', 48000, 'lock'], ['Google local', 45000, 'pin'], ['Meta y remarketing', 35000, 'phone'], ['CRM y segunda visita', 20000, 'loop'], ['Material para promociones', 15000, 'tag'], ['Evento piloto en SJ', 12000, 'spark'], ['Producción de contenido', 10000, 'camera'], ['Saldo del calendario de pósters', 8280, 'cal']];
const jb = {
  ch: CH.e, mode: '2d', title: 'Lo que encontramos movió el dinero del plan',
  src: 'Antes: "Plan a la vista 2027", suma de las siete líneas ($402,000; la portada del plan dice $400,000). Ahora: presupuesto reajustado por sucursal (Excel "Asadito por sucursal 2027"), $400,000 con IVA: San Jerónimo $173,750 y Satélite $226,250. Convenios: el 10% a empresas cercanas tuvo 76 usos en diciembre y enero. Conversión por cada 1,000: tasas de planeación del equipo de Marketing (calle 1 de 1,000; promociones con código 1 de 41).',
  steps: [{ note: 'Esto nos llevó a mover el dinero. Antes se contemplaba que los espectaculares formarían parte del plan. Pero encontramos un dato: el 10% a empresas cercanas ya tuvo 76 usos en dos meses. Una promoción con código trae 24 de cada 1,000 personas que la reciben; una pieza en la calle, 1 de cada 1,000. Y además se mide sola: cada uso queda registrado con su código en Simphony y ElCheff. Por eso sale el espectacular y entran los convenios.' }],
  build() {
    const max = 120000;
    const col = (rows, cls) => rows.map(([n, v, k]) => `<div class="bl ${cls}"><span class="n">${ic(k)}${n}</span><span class="t"><i style="--w:${v / max * 100}%"></i></span><b>${money(v)}</b></div>`).join('');
    const k1000 = (on, cls) => `<div class="k1 ${cls}">${dots(1000, on)}</div>`;
    const p = tpl(page('jt jx-bud'), `<div class="jt-hd"><h1 class="rv">Lo que encontramos movió el dinero del plan</h1>${SIN('Cifras con IVA')}</div>
      <div class="jx-bud-g">
        <div class="side a rv"><h2>Antes</h2>${col(BUD0, 'a')}<div class="tot">${money(402000)}</div></div>
        <div class="mid rv">${ic('route')}</div>
        <div class="side b rv"><h2>Ahora</h2>${col(BUD1, 'b')}<div class="tot">${money(400000)}<small>SJ ${money(173750)} y Satélite ${money(226250)}</small></div></div>
      </div>
      <div class="jx-ex2 rv">
        <p class="tx">Antes se contemplaba que <b>los espectaculares</b> formarían parte del plan. Pero gracias a un dato que encontramos, <b>el 10% a empresas cercanas ya tuvo 76 usos en dos meses</b>, vimos que <b>los convenios con código</b> traen más gente por cada 1,000 y se miden solos con <b>Simphony y ElCheff</b>.</p>
        <div class="cmp"><figure>${k1000(1, 'g')}<figcaption><b>1</b> de cada 1,000<small>se sienta con una pieza en la calle</small></figcaption></figure>
          <figure>${k1000(24, 'a')}<figcaption><b>24</b> de cada 1,000<small>se sientan con una promoción con código</small></figcaption></figure></div>
        ${IDEA('PR y B2B', 'PR y B2B puede ayudarnos a que cada oficina tenga su propio código: así cada convenio se mide solo.', 'side')}
      </div>`);
    return enterStd(p, () => { if (!REDUCE) { gsap.fromTo($$('.jx-bud .t i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .5, stagger: .05, ease: 'expo.out' }); gsap.fromTo($$('.k1 i.on', p), { scale: 0 }, { scale: 2.2, duration: .6, delay: 1.4, yoyo: true, repeat: 1, ease: 'power2.out' }); } });
  },
};

/* ============ Margen de contribución: de cada $100 ============ */
const j9 = {
  ch: CH.f, mode: '2d', title: 'De cada $100 que cobramos, ¿cuánto nos queda?',
  src: 'Ticket por persona sin IVA de abril a octubre de 2026 (Excel v16, 8_Historia): $590 en San Jerónimo y $543 en Satélite. Costo de alimentos, bebidas y materia prima de noviembre: 24.15% en Escenaria (San Jerónimo) y 36.14% en Satélite. Margen de contribución = ticket sin IVA menos ese costo: 75.85% y 63.86%, como se acordó con Dirección y Finanzas. Personas para pagar el plan = gasto de cada sucursal sin IVA ($149,784 y $195,043) ÷ lo que aporta cada persona.',
  steps: [
    { note: 'De acuerdo con nuestras consultas de datos con ustedes, acordamos calcular el margen de contribución solo con el porcentaje del costo de los alimentos. Empecemos: cuando una mesa paga 116 pesos, 16 son IVA y van al SAT. Nos quedan 100. Cada círculo es un peso.' },
    { note: 'De esos 100 se van los alimentos, las bebidas y la materia prima: 24 en San Jerónimo y 36 en Satélite, porque ahí se venden más menús ejecutivos.' },
    { note: `Lo que queda es el margen de contribución: 76 de cada 100 en San Jerónimo y 64 en Satélite. Cada persona deja ${money(S.sj.ct)} en San Jerónimo y ${money(S.sa.ct)} en Satélite. Para pagar su parte del plan, San Jerónimo necesita ${S.sj.need} personas extra y Satélite ${S.sa.need}.` },
  ],
  build() {
    let s = 'sj', K = 0;
    const p = tpl(page('jt jx-mg'), `<div class="jt-hd"><h1 class="rv">De cada $100 que cobramos, ¿cuánto nos queda?</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <p class="jx-lead2 rv">${ic('chat')}<span>De acuerdo con nuestras consultas de datos con ustedes, acordamos calcular el margen de contribución <b>solo con el porcentaje del costo de los alimentos</b>. Esto es lo que nos da:</span></p>
      <div class="jx-cn">
        <div class="cw rv"><div class="iva"><div class="ig">${dots(16, 16)}</div><span>La mesa paga <b>$116</b>: <b>$16</b> son IVA, para el SAT</span></div><div class="coins">${Array.from({ length: 100 }, () => '<i></i>').join('')}</div></div>
        <div class="lg rv">
          <div class="it on" data-k="0"><i class="all"></i><b>$100</b><span>lo que es nuestro, sin IVA</span></div>
          <div class="it" data-k="1"><i class="f"></i><b data-f></b><span>alimentos, bebidas y materia prima</span></div>
          <div class="it q" data-k="2"><i class="q"></i><b data-q></b><span>margen de contribución</span></div>
          <div class="res" data-k="2"><div><span>Cada persona deja</span><b data-ct></b><small data-tk></small></div><div><span>Pagan su parte del plan</span><b data-nd></b><small data-wk></small></div></div>
          ${IDEA('Cocina', 'Cocina puede ayudarnos a que este número sea exacto: actualizar en ElCheff el costo de cada receta cuando cambie un precio.', 'tag')}
        </div>
      </div>
      ${SIN()}`);
    const coins = $$('.coins i', p);
    const paint = (k, anim) => {
      const f = PCT(s);
      $('[data-f]', p).textContent = '−$' + f; $('[data-q]', p).textContent = '$' + (100 - f);
      $('[data-ct]', p).textContent = money(S[s].ct); $('[data-tk]', p).textContent = `de ${money(S[s].tk)} de ticket, menos ${money(S[s].tk * S[s].fc)} de comida`;
      $('[data-nd]', p).textContent = fmt(S[s].need) + ' personas'; $('[data-wk]', p).textContent = `unas ${Math.round(S[s].need / 13)} por semana en 13 semanas`;
      const prev = coins.map(c => c.className);
      coins.forEach((c, i) => c.className = k >= 1 && i < f ? 'f' : k >= 2 ? 'q' : '');
      $$('.lg [data-k]', p).forEach(e => e.classList.toggle('on', +e.dataset.k <= k));
      $('.iva', p).classList.toggle('gone', k >= 1);
      if (anim && !REDUCE) pop(coins.filter((c, i) => c.className && c.className !== prev[i]), .1);
    };
    const set = k => { const up = k > K; K = k; paint(k, up); const id = $('.jx-idea', p); if (k >= 2 && !id.classList.contains('on')) { id.classList.add('on'); show(id, { delay: 1 }); } else if (k < 2) { id.classList.remove('on'); id.style.opacity = 0; } };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); paint(K, true); });
    return { el: p, enter(k) { s = 'sj'; K = k; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); paint(k, false); set(k); if (!REDUCE && k === 0) { gsap.fromTo(coins, { scale: 0 }, { scale: 1, duration: .45, delay: .4, stagger: .008, ease: 'back.out(2)' }); gsap.fromTo($$('.iva .ig i', p), { scale: 0 }, { scale: 1, duration: .4, delay: .2, stagger: .02 }); } }, step(k) { set(k); } };
  },
};

/* ============ ROAS y ROI en porcentaje ============ */
const RQ = k => 1 / S[k].mc;
const RR = (k, m) => { const c = model(k, 'base').cumv[m], inv = S[k].invS; return { roas: Math.round(c / S[k].mc / inv * 100), roi: Math.round((c / inv - 1) * 100) }; };
const pc = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
const jr = {
  ch: CH.f, mode: '2d', title: 'Cuánto tiene que vender cada peso del plan para pagarse',
  src: 'ROAS = venta sin IVA de los comensales extra ÷ gasto sin IVA. ROI = (lo que deja esa venta después de la comida − gasto) ÷ gasto. ROAS de equilibrio = 1 ÷ margen de contribución: 132% en San Jerónimo (1 ÷ 75.85%) y 157% en Satélite (1 ÷ 63.86%). Abril y diciembre: escenario base del pronóstico, venta acumulada de la gente de la campaña y sus regresos.',
  steps: [{ note: `Dos medidas distintas e igual de importantes. El ROAS dice cuánta venta trae cada peso. El ROI dice cuánto queda ya pagado todo. Para que el plan se pague, en San Jerónimo cada 100 pesos tienen que traer 132 de venta: 32 se van en la comida y 100 regresan. En Satélite, 157. Ahí el ROI es cero. En el escenario base, para abril San Jerónimo llega a un ROAS de ${RR('sj', 2).roas}% y un ROI de ${pc(RR('sj', 2).roi)}; Satélite, ${RR('sa', 2).roas}% y ${pc(RR('sa', 2).roi)}. Para diciembre, con la gente que vuelve, ${RR('sj', 10).roas}% y ${pc(RR('sj', 10).roi)} en San Jerónimo, y ${RR('sa', 10).roas}% y ${pc(RR('sa', 10).roi)} en Satélite.` }],
  build() {
    const mx = 170, row = k => { const r = RQ(k) * 100; return `<div class="r"><span class="l">${S[k].n}</span><span class="t" style="--w:${r / mx * 100}%"><i class="cst" style="--w:${(r - 100) / r * 100}%"><em>${Math.round(r - 100)}%</em></i><i class="ret ${k === 'sa' ? 'b' : ''}" style="--w:${100 / r * 100}%"><em>100% regresa</em></i></span><b>${Math.round(r)}%</b></div>`; };
    const kp = (k, m, lbl) => { const v = RR(k, m); return `<div class="xkp ${k}"><span>${lbl}</span><b>${v.roas}%</b><small>ROAS</small><em class="${v.roi >= 0 ? 'pos' : 'neg'}">${pc(v.roi)}</em><small>ROI</small></div>`; };
    const p = tpl(page('jt jx-roas'), `<h1 class="rv">Cuánto tiene que vender cada peso del plan para pagarse</h1>
      <div class="jx-ro rv">
        <div class="m a"><b>ROAS</b><p>¿Cuánta <em>venta</em> trae cada peso?</p></div>
        <div class="vis">
          <div class="r"><span class="l">Invertimos</span><span class="t" style="--w:${100 / mx * 100}%"><i class="inv"><em>100%</em></i></span><b></b></div>
          ${row('sj')}${row('sa')}
          <p class="cap"><i class="k1"></i>se va en comida <i class="k2"></i>paga lo invertido. Con esa venta salimos tablas: <b>ROI de 0%</b>.</p>
        </div>
        <div class="m b"><b>ROI</b><p>¿Cuánto <em>queda</em> ya pagado todo?</p></div>
      </div>
      <div class="jx-kps rv"><span class="h">Lo que esperamos en el escenario base</span>
        <div class="g">${kp('sj', 2, 'San Jerónimo, abril')}${kp('sa', 2, 'Satélite, abril')}${kp('sj', 10, 'San Jerónimo, diciembre')}${kp('sa', 10, 'Satélite, diciembre')}</div></div>
      ${IDEA('Finanzas', 'Finanzas puede ayudarnos a cerrar el ROI real cada mes: con la venta de cada sucursal y los códigos canjeados sabemos qué parte trajo el plan.')}`);
    return enterStd(p, () => { if (!REDUCE) { gsap.fromTo($$('.jx-ro .t', p), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, delay: .8, stagger: .4, ease: 'expo.out' }); gsap.fromTo($$('.jx-kps .xkp', p), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .8, delay: i => 1.6 + i * .12, ease: 'expo.out' }); } });
  },
};

/* ============ Crecimiento diario mes a mes y cuándo se paga (escenario base) ============ */
const GSRC = [['campana', 'Gente de la campaña y sus regresos', C.az], ['regreso', 'Más clientes nuevos que vuelven', '#7C8CCB'], ['mant', 'Seguir con lo que funcionó', '#B9C3EC']];
const jg = {
  ch: CH.f, mode: '2d', title: 'Mes a mes: cuánta gente más llega y cuándo se paga el plan', data: ['Regreso_Mes_a_Mes'],
  src: 'Excel v16 (Regreso_Mes_a_Mes y 8_Historia), escenario base: comensales de la campaña por el embudo de cada sucursal (390 en San Jerónimo y 470 en Satélite de febrero a abril, y los que siguen llegando), más sus regresos con la curva de clientes nuevos de 2026 en OpenTable; mejora del regreso de los 504 y 582 clientes nuevos al mes (de 5 y 7 a 10 y 14 de cada 100); seguir después de mayo con el presupuesto anual de la marca. Lo que deja cada persona: ticket sin IVA menos costo de alimentos ($448 y $347).',
  steps: [{ note: 'Así se ve el escenario base mes con mes. Las barras son cuántas personas más llegan al día: en marzo y abril, con la campaña, es cuando más crece; después siguen los que vuelven y lo que mantenemos. Abajo, lo que va dejando esa gente después de pagar la comida, contra lo que cuesta el plan. En las dos sucursales la línea cruza el costo en abril: ahí el plan ya se pagó.' }],
  build() {
    let s = 'sj';
    const p = tpl(page('jt jx-grow'), `<div class="jt-hd"><h1 class="rv">Mes a mes: cuánta gente más llega y cuándo se paga el plan</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-grow-g">
        <div class="chart rv"><svg class="jx-gr"></svg><div class="lg">${GSRC.map(([, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}<span><i class="ln"></i>Lo que deja esa gente, acumulado</span><span><i class="cs"></i>Lo que cuesta el plan</span></div></div>
        <aside class="sum rv"><div class="pay"><span>Escenario base</span><b data-pay></b><small>el plan ya se pagó</small></div><div class="pk"><b data-pk></b><span>personas más al día en abril, el mes más fuerte</span></div><div class="dc"><b data-dc></b><span>personas más al día en diciembre</span></div>
          ${IDEA('Operaciones', 'Operaciones puede ayudarnos a saber si vamos en esta curva: registrar la segunda visita en SevenRooms es lo que alimenta la parte de "vuelven".', 'side')}</aside>
      </div>
      ${SIN()}`);
    const S0 = $('.jx-gr', p);
    const draw = animate => {
      S0.innerHTML = ''; const W = S0.clientWidth || 760, Hh = S0.clientHeight || 420; S0.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
      const n = 11, md = model(s, 'base'), inv = S[s].invS, pl = 56, pr = 70, top = 10, split = Hh * .52, bot = Hh - 26;
      const day = m => GSRC.reduce((a, [k]) => a + md.comp[k][m] / 30, 0), dmax = Math.ceil(Math.max(...Array.from({ length: n }, (_, m) => day(m))) / 5) * 5 + 5;
      const bw = (W - pl - pr) / n * .58, X = i => pl + (W - pl - pr) * (i + .5) / n, Yd = v => split - 18 - (split - 18 - top) * v / dmax;
      for (let g = 0; g <= dmax; g += 5) { svg('line', { x1: pl, x2: W - pr, y1: Yd(g), y2: Yd(g), class: 'gl' }, S0); svg('text', { x: pl - 8, y: Yd(g) + 4, 'text-anchor': 'end', class: 'yl' }, S0).textContent = g; }
      svg('text', { x: pl - 8, y: top + 2, 'text-anchor': 'end', class: 'yt' }, S0).textContent = 'al día';
      const bars = [];
      for (let m = 0; m < n; m++) { let y0 = 0; GSRC.forEach(([k, , c]) => { const v = md.comp[k][m] / 30; const y = Yd(y0 + v), h = Math.max(0, Yd(y0) - Yd(y0 + v)); const r = svg('rect', { x: X(m) - bw / 2, y, width: bw, height: h, fill: c, rx: 2 }, S0); r._y = y; r._h = h; r._b = Yd(y0); r._m = m; bars.push(r); y0 += v; });
        svg('text', { x: X(m), y: Yd(day(m)) - 6, 'text-anchor': 'middle', class: 'bv' }, S0).textContent = Math.round(day(m)); }
      const cmax = Math.max(inv * 1.3, md.cumv[n - 1]) * 1.05, Yc = v => bot - (bot - split - 10) * v / cmax;
      svg('line', { x1: pl, x2: W - pr, y1: Yc(inv), y2: Yc(inv), class: 'inv' }, S0);
      svg('text', { x: W - pr + 6, y: Yc(inv) + 4, class: 'invt' }, S0).textContent = money(inv);
      const pts = md.cumv.slice(0, n).map((v, i) => `${X(i).toFixed(1)},${Yc(v).toFixed(1)}`);
      svg('path', { d: `M${X(0)},${Yc(0)} L${pts.join(' L')} L${X(n - 1)},${Yc(0)} Z`, class: 'ar' }, S0);
      const ln = svg('path', { d: 'M' + pts.join(' L'), class: 'cl' }, S0);
      svg('text', { x: W - pr + 6, y: Yc(md.cumv[n - 1]) + 4, class: 'clt' }, S0).textContent = money(md.cumv[n - 1]);
      MES.slice(0, n).forEach((m, i) => { svg('text', { x: X(i), y: Hh - 6, 'text-anchor': 'middle', class: 'xl' }, S0).textContent = m; });
      const pm = md.pay; let dot = null;
      if (pm >= 0 && pm < n) { dot = svg('g', { class: 'pd' }, S0); svg('circle', { cx: X(pm), cy: Yc(md.cumv[pm]), r: 8 }, dot); svg('text', { x: X(pm), y: Yc(md.cumv[pm]) - 14, 'text-anchor': 'middle' }, dot).textContent = 'se pagó'; }
      $('[data-pay]', p).textContent = pm >= 0 ? MESL[pm].charAt(0).toUpperCase() + MESL[pm].slice(1) : 'Después de 2027';
      $('[data-pk]', p).textContent = '+' + Math.round(Math.max(...Array.from({ length: n }, (_, m) => day(m))));
      $('[data-dc]', p).textContent = '+' + Math.round(day(10));
      if (!animate || REDUCE) return;
      bars.forEach(r => gsap.fromTo(r, { attr: { y: r._b, height: 0 } }, { attr: { y: r._y, height: r._h }, duration: .9, delay: .2 + r._m * .1, ease: 'expo.out' }));
      const L = ln.getTotalLength(); ln.style.strokeDasharray = L; gsap.fromTo(ln, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 3, delay: .6, ease: 'power1.inOut' });
      if (dot) gsap.fromTo(dot, { opacity: 0, scale: .4, transformOrigin: 'center' }, { opacity: 1, scale: 1, duration: .6, delay: 1.6, ease: 'back.out(2)' });
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); draw(true); });
    return { el: p, enter() { s = 'sj'; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); popIdea(p); requestAnimationFrame(() => draw(true)); } };
  },
};

/* ============ Dos puntos de equilibrio y las variables de los tres escenarios ============ */
const NEED = S.sj.need + S.sa.need;
const VARS = [['team', 'Clientes nuevos de la campaña', ['645', '860', '1,135'], 'Embudo por sucursal; rango del presupuesto'], ['coin', 'Ticket promedio', ['−5%', 'igual', '+5%'], 'En 2026 varió hasta 8% de un mes a otro'], ['loop', 'Regresan en 30 días, de cada 100 (SJ y Sat)', ['7.5 y 10', '10 y 14', '15 y 20'], 'Hoy 5 y 7 en SevenRooms'], ['chat', 'Llegan recomendados, de cada 100', ['10', '20', '30'], 'Encuesta en mesa: 20 de cada 100'], ['cal', 'Seguir después de mayo, personas al mes', ['0', '90', '135'], 'Con el presupuesto anual de la marca']];
const jv = {
  ch: CH.f, mode: '2d', title: 'Dos metas distintas: pagar el plan y llegar a 3,000',
  src: `Punto de equilibrio del plan: ${fmt(S.sj.need)} personas en San Jerónimo y ${fmt(S.sa.need)} en Satélite (gasto sin IVA ÷ lo que deja cada persona). Punto de equilibrio de Asadito: 3,000 comensales al mes por sucursal; hoy 1,887 y 2,013 (abril a octubre de 2026). Variables: rango del presupuesto (800 a 1,410 comensales), venta por persona mensual de 2026, regreso de SevenRooms, encuesta en mesa y Excel de sucursales.`,
  steps: [{ note: `Hay dos puntos de equilibrio. El del plan: ${fmt(NEED)} personas extra lo pagan. El de Asadito: 3,000 comensales al mes en cada sucursal. El primero es el paso para el segundo. Para pronosticar cuándo llegamos usamos cinco variables, y cada escenario las mueve: cuántos clientes nuevos trae la campaña, cuánto gasta cada uno, cuántos regresan, cuántos llegan recomendados y cuánta gente seguimos atrayendo después de mayo.` }],
  build() {
    const p = tpl(page('jt jx-bev jx-fc'), `<h1 class="rv">Dos metas distintas: pagar el plan y llegar a 3,000</h1>
      <div class="jx-bev-g">
        <div class="jx-two">
          <div class="eq rv"><span class="k">El del plan</span><b data-n="${NEED}">0</b><span>personas extra pagan los $400,000</span><div class="pg">${people(18, 18, 'on')}</div><div class="sp"><span style="--c:${C.az}">SJ ${fmt(S.sj.need)}</span><span style="--c:${C.cb}">Sat ${fmt(S.sa.need)}</span></div></div>
          <div class="step rv">${ic('route')}<span>es el paso para</span></div>
          <div class="eq hi rv"><span class="k">El de Asadito</span><b>3,000</b><span>comensales al mes en cada sucursal</span><div class="pg">${people(30, 19, 'on')}</div><div class="sp"><span style="--c:#fff">SJ hoy 1,887</span><span style="--c:${C.cb2}">Sat hoy 2,013</span></div></div>
        </div>
        <div class="vars rv"><div class="vh"><span>Lo que mueve cada escenario</span><span class="baja">Baja</span><span class="base">Base</span><span class="alta">Alta</span></div>
          ${VARS.map(([k, n, v, w]) => `<div class="vr"><span class="nm">${ic(k)}<span><b>${n}</b><small>${w}</small></span></span>${v.map((x, i) => `<span class="${['baja', 'base', 'alta'][i]}">${x}</span>`).join('')}</div>`).join('')}</div>
      </div>
      ${IDEA('Finanzas', 'Finanzas puede ayudarnos a revisar el ticket de cada mes: es una de las cinco variables y la que más rápido cambia el pronóstico.', 'note')}`);
    return enterStd(p, () => { counter($('[data-n]', p), NEED, { delay: .7 }); pop($$('.jx-bev .pg .pp', p), .6); });
  },
};

/* ============ Pronóstico: cuándo se paga y cuánto aporta Marketing a 3,000 ============ */
const GAP = sc => { const o = {}; for (const k of ['sj', 'sa']) { const m = model(k, sc), DEC = 10; const parts = GSRC.map(([c]) => m.comp[c][DEC] / 30); let r = parts.map(Math.round); const tot = Math.round(parts.reduce((a, b) => a + b, 0)); r[0] += tot - r.reduce((a, b) => a + b, 0); o[k] = { parts: r.map(v => Math.max(0, v)), tot: Math.min(tot, S[k].meta) }; } o.pct = Math.round((o.sj.tot + o.sa.tot) / (S.sj.meta + S.sa.meta) * 100); return o; };
const jp = {
  ch: CH.f, mode: '2d', title: 'Cuándo se paga el plan y cuánto nos acerca a 3,000', data: ['Regreso_Mes_a_Mes'],
  src: 'Cálculo mes a mes por sucursal con las cinco variables de cada escenario (Excel v16). Curva: lo que deja la gente de la campaña y sus regresos, acumulado, contra el gasto de cada sucursal sin IVA. Aporte a 3,000: personas más al día en diciembre de 2027 que vienen del plan ÷ las que faltan (37 en San Jerónimo y 33 en Satélite). Proyección, no fechas garantizadas.',
  steps: [{ note: `Así se ven los tres escenarios. En el base, las dos sucursales se pagan en abril; en el alto, también en abril; en el bajo, San Jerónimo en mayo y Satélite en septiembre. Y si buscamos llegar al punto de equilibrio en algún punto de 2027, estas acciones de Marketing, muy de la mano con las demás áreas, aportarían hasta un ${GAP('base').pct}% de lo que hace falta en el escenario base: ${GAP('base').sj.tot} de 37 personas al día en San Jerónimo y ${GAP('base').sa.tot} de 33 en Satélite. En el alto, ${GAP('alta').pct}%; en el bajo, ${GAP('baja').pct}%.` }],
  build() {
    let s = 'sj', sc = 'base', tl = null;
    const card = k => `<div class="gc ${k}"><h3>${S[k].n}</h3><div class="g">${Array.from({ length: S[k].meta }, () => per()).join('')}</div><p><b data-t></b> de <b>${S[k].meta}</b> al día</p></div>`;
    const p = tpl(page('jt jx-fc3'), `<div class="jt-hd"><h1 class="rv">Cuándo se paga el plan y cuánto nos acerca a 3,000</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-fc3-g">
        <div class="chart rv"><svg class="jx-cv"></svg><div class="kk">${['baja', 'base', 'alta'].map(k => `<span class="${k}" data-k="${k}"><i></i><b>${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</b><em data-pay></em></span>`).join('')}</div></div>
        <aside class="gap rv">
          <p class="ld">Si buscamos llegar al punto de equilibrio en 2027, estas acciones, de la mano con las demás áreas, aportarían hasta un <b data-pct>0%</b> de lo que hace falta.</p>
          <div class="sc" role="group" aria-label="Escenario">${['baja', 'base', 'alta'].map(k => `<button class="${k === 'base' ? 'on' : ''}" data-c="${k}">${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</button>`).join('')}</div>
          <div class="gcs">${card('sj')}${card('sa')}</div>
          <small class="ft">Diciembre de 2027. Cada personita es una persona más al día.</small>
        </aside>
      </div>
      ${IDEA('Todos', 'Cada área puede ayudarnos a ver este avance: el tablero se revisa cada 2 semanas y se comparte con todas.', 'strip')}`);
    const S0 = $('.jx-cv', p);
    const draw = animate => {
      tl && tl.kill(); S0.innerHTML = '';
      const W = S0.clientWidth || 700, Hh = S0.clientHeight || 360; S0.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
      const n = 11, pl = 64, pr = 14, pt = 16, pb = 34, inv = S[s].invS, ms = { baja: model(s, 'baja'), base: model(s, 'base'), alta: model(s, 'alta') };
      const raw = Math.max(inv * 1.3, ms.alta.cumv[n - 1]), stp = [50e3, 75e3, 100e3, 150e3, 200e3, 250e3].find(x => raw / 4 <= x) || 250e3, ymax = stp * 4;
      const X = i => pl + (W - pl - pr) * i / (n - 1), Y = v => pt + (Hh - pt - pb) * (1 - Math.min(v, ymax) / ymax);
      for (let g = 0; g <= 4; g++) { svg('line', { x1: pl, x2: W - pr, y1: Y(stp * g), y2: Y(stp * g), class: 'gl' }, S0); svg('text', { x: pl - 8, y: Y(stp * g) + 4, 'text-anchor': 'end', class: 'yl' }, S0).textContent = '$' + fmt(stp * g / 1000) + ' mil'; }
      MES.slice(0, n).forEach((m, i) => { svg('text', { x: X(i), y: Hh - 10, 'text-anchor': 'middle', class: 'xl' }, S0).textContent = m; });
      svg('rect', { x: X(0) - 10, y: pt, width: X(2) - X(0) + 20, height: Hh - pt - pb, class: 'pil', rx: 8 }, S0);
      svg('text', { x: (X(0) + X(2)) / 2, y: pt + 14, 'text-anchor': 'middle', class: 'pilt' }, S0).textContent = 'campaña';
      const il = svg('line', { x1: pl, x2: W - pr, y1: Y(inv), y2: Y(inv), class: 'inv' }, S0);
      svg('text', { x: W - pr, y: Y(inv) - 8, 'text-anchor': 'end', class: 'invt' }, S0).textContent = `Lo que cuesta: ${money(inv)}`;
      const paths = {};
      ['baja', 'base', 'alta'].forEach(k => {
        const c = ms[k].cumv.slice(0, n); paths[k] = svg('path', { d: c.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(''), class: 'cv ' + k }, S0);
        const m = ms[k].pay; $(`[data-k="${k}"] [data-pay]`, p).textContent = m >= 0 && m < n ? `se paga en ${MESL[m]}` : 'no se paga en 2027';
        if (m >= 0 && m < n) { const prev = m ? c[m - 1] : 0, fr = m ? (inv - prev) / (c[m] - prev) : 1, x = m ? X(m - 1) + (X(m) - X(m - 1)) * fr : X(0); paths[k]._dot = svg('circle', { cx: x, cy: Y(inv), r: 7, class: 'pd ' + k }, S0); paths[k]._fr = Math.max(0, (m - 1 + fr) / (n - 1)); }
      });
      Object.values(paths).forEach(e => { const L = e.getTotalLength(); e.style.strokeDasharray = L; e.style.strokeDashoffset = animate && !REDUCE ? L : 0; if (e._dot) e._dot.style.opacity = animate && !REDUCE ? 0 : 1; });
      if (!animate || REDUCE) return;
      tl = gsap.timeline({ delay: .3 }); const dur = 6;
      tl.fromTo(il, { opacity: 0 }, { opacity: 1, duration: .6 }, 0);
      ['baja', 'base', 'alta'].forEach((k, i) => { const e = paths[k]; tl.to(e, { strokeDashoffset: 0, duration: dur, ease: 'none' }, .5 + i * .4); if (e._dot) tl.to(e._dot, { opacity: 1, duration: .5 }, .5 + i * .4 + dur * e._fr); });
    };
    const paint = anim => {
      const g = GAP(sc);
      $$('.gap .sc button', p).forEach(b => b.classList.toggle('on', b.dataset.c === sc));
      counter($('[data-pct]', p), g.pct, { post: '%', delay: anim ? .4 : 0, dur: anim ? 1.4 : .01 });
      ['sj', 'sa'].forEach(k => { const cs = $$(`.gc.${k} .g .pp`, p), cl = g[k].parts.flatMap((n, j) => Array(n).fill('c' + (j + 1))); $(`.gc.${k} [data-t]`, p).textContent = g[k].tot; const ch = []; cs.forEach((c, i) => { const nc = 'pp ' + (cl[i] || ''); if (c.getAttribute('class') !== nc) { c.setAttribute('class', nc); if (cl[i]) ch.push(c); } }); if (anim) pop(ch, .4); });
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); draw(true); });
    $$('.gap .sc button', p).forEach(b => b.onclick = () => { sc = b.dataset.c; paint(true); });
    return { el: p, enter() { s = 'sj'; sc = 'base'; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); popIdea(p); requestAnimationFrame(() => draw(true)); setTimeout(() => paint(true), 600); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ Lo que cambia en el piso ============ */
const FLOOR = k => ({ f: Math.round(S[k].tk * S[k].fc), ch: Math.round(199 / IVA), tk: S[k].tk });
const j13 = {
  ch: CH.g, mode: '2d', title: 'Lo que cambia en el piso, y por qué',
  src: `Costo de la comida de una persona promedio, sin IVA: ticket por costo de alimentos de noviembre (SJ $590 × 24.15% = $${FLOOR('sj').f}; Satélite $543 × 36.14% = $${FLOOR('sa').f}). Chili’s "3 para mí": $199 con IVA, $${FLOOR('sj').ch} sin IVA. Estancia: cuestionario de las visitas y SevenRooms. Reseña, invitación a volver, trato y porción: cuestionario de las visitas. Citas: focus group del 17 de diciembre.`,
  steps: [{ note: `Todo lo anterior se conecta aquí. La primera acción es un encargo: ayudarnos a diseñar una promoción de primera visita tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. La tratamos como inversión de adquisición, con un precio que cubra lo que cuesta la comida de esa visita: ${FLOOR('sj').f} pesos sin IVA en San Jerónimo y ${FLOOR('sa').f} en Satélite. Las demás salen del mystery shopper y del focus group: la comida larga es nuestra ocasión, cerrar cada visita pidiendo volver y reseña, guarniciones que llenen el plato, el mismo trato a quien pide el ejecutivo y un volumen para platicar.` }],
  build() {
    const ruler = k => { const f = FLOOR(k), X = v => v / f.tk * 100; return `<div class="ru"><span class="nm">${k === 'sj' ? 'San Jerónimo' : 'Satélite'}</span><div class="tr"><i class="a" style="--w:${X(f.f)}%"></i><u style="left:${X(f.f)}%"><b>$${f.f}</b></u><u class="c" style="left:${X(f.ch)}%"><b>$${f.ch}</b></u><u class="t" style="left:100%"><b>$${f.tk}</b></u></div></div>`; };
    const card = (k, t, vis, q) => `<article class="rv"><span class="ico">${ic(k)}</span><b>${t}</b><div class="vz">${vis}</div><q>${q}</q></article>`;
    const icons = (k, n, on) => Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}">${ic(k)}</i>`).join('');
    const p = tpl(page('jt jx-ops'), `<h1 class="rv">Lo que cambia en el piso, y por qué</h1>
      <div class="jx-ops-g">
        <article class="rv hero"><figure class="xph"><img src="../img/tostada_atun.webp" alt=""></figure><span class="ico">${ic('tag')}</span><b>Una promoción de primera visita</b><p>El encargo: una oferta tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. Es inversión de adquisición.</p>
          <div class="rus">${ruler('sj')}${ruler('sa')}<div class="rl"><span><i class="a"></i>lo que cuesta la comida</span><span><i class="c"></i>$199 de Chili’s, sin IVA</span><span><i class="t"></i>ticket</span></div></div>
          <q>"pagas poco y comes bien" (Roberto)</q></article>
        ${card('clock', 'La comida larga es nuestra ocasión', `<div class="tm"><div><i style="--w:${72 / 107 * 100}%"></i><span><b>72 min</b> la competencia entre semana</span></div><div><i class="a" style="--w:100%"></i><span><b>107 min</b> una mesa de dos en SJ</span></div></div>`, '"una reunioncilla que se pueda extender" (Manu)')}
        ${card('heart', 'Cerrar cada visita', `<div class="ic5">${icons('star', 10, 0)}</div><span class="cap"><b>0 de 10</b> visitas nos pidieron reseña; <b>1 de 6</b> invitó a volver</span>`, '"Yo quiero esa tarjetita" (Vero)')}
        ${card('plate', 'Guarniciones que llenan el plato', `<div class="thm"><img src="../img/ms/arcos_aguachile.webp" alt=""><span class="cap"><b>7 de 7</b> volverían donde la porción se vio llena</span></div>`, '"Lo primero que pruebo es el aguachile" (Manu)')}
        ${card('team', 'El mismo trato a quien pide el ejecutivo', `<div class="ic5">${icons('team', 3, 2)}</div><span class="cap"><b>2 de 3</b> notaron en Chili’s que el trato cambió al pedirlo</span>`, '"me permite a mí comer, como que no soy tan fan del marisco" (Nayeli)')}
        ${card('music', 'Volumen para platicar', `<div class="eq5">${[3, 5, 8, 5, 3].map(h => `<i style="--h:${h}"></i>`).join('')}</div><span class="cap">En Fisher’s no se podía platicar: no volveríamos</span>`, '"la tratan de mantener bajita para que las personas platiquen" (Manu)')}
      </div>`);
    return enterStd(p, () => {
      if (REDUCE) return;
      gsap.fromTo($$('.jx-ops .ru .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .7 + i * .25, ease: 'expo.out' });
      gsap.fromTo($$('.jx-ops .ru u', p), { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: .6, delay: i => 1.2 + i * .1, ease: 'expo.out' });
      gsap.fromTo($$('.jx-ops .tm i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.5, delay: .9, stagger: .3, ease: 'expo.out' });
      pop($$('.jx-ops .ic5 i', p), 1.1);
      gsap.fromTo($$('.jx-ops .eq5 i', p), { scaleY: .2 }, { scaleY: 1, transformOrigin: 'bottom', duration: .6, delay: 1, stagger: .08, ease: 'back.out(2)' });
      gsap.fromTo($('.jx-ops .xph img', p), { scale: 1.2 }, { scale: 1, duration: 2.4, delay: .3, ease: 'power2.out' });
    });
  },
};

/* ============ Qué nos dice cada herramienta ============ */
const TOOLS = [
  ['ElCheff', 'Satélite', 'Mesas, personas, ticket y códigos', ['Conversión']],
  ['Simphony', 'San Jerónimo', 'Cuántas veces se canjeó cada código', ['Conversión']],
  ['SevenRooms', 'Las dos', 'De qué medio llegó cada cliente y cada cuánto vuelve', ['Conversión', 'Fidelización']],
  ['OpenTable', 'Las dos', 'Reservas, regreso mes a mes y opiniones', ['Conversión', 'Fidelización']],
  ['Uber Eats', 'San Jerónimo', 'De 100 que ven la tienda, 6 abren el menú; de esos, 8 piden', ['Interés', 'Conversión']],
  ['Google Business Profile', 'Las dos', 'Vistas, búsquedas, rutas y llamadas', ['Visibilidad', 'Interés']],
  ['Meta Business Suite', 'Las dos', 'Alcance, clics, mensajes y registros', ['Visibilidad', 'Leads']],
  ['Luyoa', 'Las dos', 'Frecuencia de cada socio, sin depender del mesero', ['Fidelización']],
  ['Encuesta en mesa', 'Las dos', '"¿Cómo supieron de nosotros?"', ['Conversión']],
];
const STG = ['Visibilidad', 'Interés', 'Leads', 'Conversión', 'Fidelización'];
const j14 = {
  ch: CH.h, mode: '2d', title: 'Cada herramienta que ya tenemos cuenta un pedazo del camino',
  src: 'Herramientas en uso en Asadito. Uber Eats: 42,639 personas vieron la tienda, 2,750 el menú y 223 pidieron (diciembre de 2025 a octubre de 2026). Luyoa en contratación. SevenRooms se puede conectar con Simphony; con ElCheff, por confirmar.',
  steps: [{ note: 'Para medir todo no hace falta comprar nada: casi todo ya lo tenemos. Cada herramienta responde una parte del camino. Toquen una etapa para ver qué herramientas la cuentan.' }],
  build() {
    let st = null;
    const p = tpl(page('jt jx-tools'), `<div class="jt-hd"><h1 class="rv">Cada herramienta que ya tenemos cuenta un pedazo del camino</h1>
        <div class="jt-chips rv" role="group" aria-label="Etapa"><button class="on" data-s="">Todo</button>${STG.map(x => `<button data-s="${x}">${x}</button>`).join('')}</div></div>
      <div class="jx-tg">${TOOLS.map(([n, w, d, ss], i) => `<article class="rv" data-s="${ss.join('|')}"><div class="hd"><span class="ico">${ic(['card', 'card', 'cal', 'cal', 'phone', 'pin', 'eye', 'loop', 'chat'][i])}</span><b>${n}</b><small>${w}</small></div><p>${d}</p><div class="tg">${STG.map(x => `<i class="${ss.includes(x) ? 'on' : ''}" title="${x}"></i>`).join('')}</div></article>`).join('')}</div>
      <div class="jx-tgl rv">${STG.map((x, i) => `<span><i style="--i:${i}"></i>${x}</span>`).join('')}</div>
      ${IDEA('Sistemas', 'Sistemas puede ayudarnos a conectar SevenRooms con Simphony: así lo que pide cada cliente queda en su perfil, y los códigos de cada medio quedan listos antes del 1 de febrero.')}`);
    const draw = () => { $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', b.dataset.s === (st || ''))); $$('.jx-tg article', p).forEach(e => e.classList.toggle('dim', !!st && !e.dataset.s.split('|').includes(st))); };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { st = b.dataset.s || null; draw(); });
    return enterStd(p, () => { st = null; draw(); });
  },
};

/* ============ Propuestas por área ============ */
const AREAS = [
  ['store', 'Operaciones y piso', ['Diseñar con Marketing la promoción de primera visita', 'Al cerrar la cuenta, ofrecer la tarjeta y pedir la reseña', 'El mismo trato a quien pide el ejecutivo', 'Capturar el código y el origen de cada mesa']],
  ['pot', 'Cocina', ['Guarniciones que llenen el aguachile y el coctel', 'Pesar y fotografiar las porciones cada semana', 'Revisar las recetas en Satélite']],
  ['chat', 'Marketing', ['Mostrar el ejecutivo con foto real donde se decide', 'Dar seguimiento a cada lead y a la segunda visita', 'Metas mensuales de clientes nuevos, revisadas cada 2 semanas']],
  ['hand', 'PR y B2B', ['Convenios con las oficinas cercanas, cada una con su código', 'Ofrecer Asadito para comidas largas: cumpleaños y reuniones de equipo']],
  ['gear', 'Sistemas', ['Códigos por medio en Simphony y ElCheff', 'Conectar SevenRooms con Simphony']],
  ['coin', 'Finanzas', ['Confirmar el costo de alimentos de cada sucursal', 'Cerrar el ROI cada mes', 'Revisar la reserva en el día 45']],
];
const j15 = {
  ch: CH.h, mode: '2d', title: 'Las ideas que fueron saliendo, por área',
  steps: [{ note: 'En resumen, así se reparten las ideas que fueron saliendo, por área. Ninguna es nueva: cada una salió de un dato de las láminas anteriores. Conversemos.' }],
  build() {
    const p = tpl(page('jt jx-sum'), `<h1 class="rv">Las ideas que fueron saliendo, por área</h1>
      <div class="jx-sum-g">${AREAS.map(([k, a, ls]) => `<article class="rv"><div class="hd"><span class="ico">${ic(k)}</span><b>${a}</b><em>${ls.length}</em></div><ul>${ls.map(l => `<li>${l}</li>`).join('')}</ul></article>`).join('')}</div>
      <div class="jx-end rv"><p class="jt-conv">Conversemos.</p><img src="../img/lobster2d.svg" alt=""></div>
      <nav class="jt-quiet rv"><a href="?anexo#m1">Anexo</a><button class="jt-lockb" aria-label="Respaldo">${ic('lock')}</button></nav>`);
    $('.jt-lockb', p).onclick = e => { e.stopPropagation(); window.__respaldo && window.__respaldo(); };
    return { el: p, enter() { reveal(p, .1); } };
  },
};

export const JUNTA = [j1, j2, j3, jm1, jm2, jm3, jm4, j6, jx, jf, jb, j9, jr, jg, jv, jp, j13, j14, j15];
JUNTA.forEach((s, i) => { s.n = i + 1; s.part = s.ch; });
export const JUNTA_PARTS = [...new Set(JUNTA.map(s => s.ch))];
export const MODEL = { model, S, SC };
