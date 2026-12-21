/* Junta del 22 de diciembre de 2026: ruta de 30 minutos (versión final; margen de contribución = ticket menos costo de alimentos).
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
const AIC = { Operaciones: 'store', Piso: 'store', Cocina: 'pot', Marketing: 'chat', 'PR y B2B': 'hand', Finanzas: 'coin', Sistemas: 'gear', Todos: 'team' };
/* idea por área: siempre dentro del acomodo de la lámina, nunca encima de un dato. v: strip, note, side, tag */
const IDEA = (area, t, v = 'strip') => `<aside class="jx-idea v-${v}" data-later="1"><span class="ai">${ic(AIC[area] || 'spark')}</span><p>${t}</p></aside>`;
const popIdea = p => { const b = $('.jx-idea', p); if (!b) return; if (REDUCE) { b.style.opacity = 1; return; } gsap.fromTo(b, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .9, delay: 1.5, ease: 'expo.out' }); };
const SIN = t => `<span class="jx-pill">${t || 'Cifras sin IVA'}</span>`;
const counter = (el, to, o = {}) => { if (!el) return; const d = o.d || 0; if (REDUCE) { el.textContent = (o.pre || '') + fmt(to, d) + (o.post || ''); return; } const v = { x: o.from || 0 }; gsap.to(v, { x: to, duration: o.dur || 1.6, delay: o.delay || .3, ease: 'power3.out', onUpdate: () => el.textContent = (o.pre || '') + fmt(v.x, d) + (o.post || '') }); };
const enterStd = (p, extra) => ({ el: p, enter(k) { reveal(p, .1); popIdea(p); extra && extra(k); } });
const dots = (n, on, cls = '') => Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on ' + cls : ''}"></i>`).join('');
const pop = (els, d = .3) => { if (!REDUCE && els.length) gsap.fromTo(els, { scale: 0 }, { scale: 1, duration: .5, delay: d, stagger: .015, ease: 'back.out(2.2)' }); };
const CH = { a: 'Para qué', b: 'De dónde partimos', c: 'Lo que escuchamos', d: 'De vernos a sentarse', e: 'El plan', f: 'Si se paga', g: 'Qué cambiar', h: 'Cómo medir' };
const PCT = k => Math.round(S[k].fc * 100);

/* ============ 1. Portada ============ */
const j1 = {
  ch: CH.a, mode: '2d', title: 'Plan a la vista 2027: del diagnóstico a la mesa',
  steps: [{ note: 'Treinta minutos. Venimos del diagnóstico; hoy vemos cómo el plan de medios nos acerca a los 3,000 comensales al mes.' }],
  build() {
    const p = tpl(page('jt jt-port'), `<div class="jt-pt">
        <img class="rv jt-logo" src="../img/logo_azul.webp" alt="Asadito de Mar">
        <h1 class="rv">Del diagnóstico a la mesa</h1>
        <p class="rv lede">Plan a la vista 2027. San Jerónimo y Satélite.</p>
        <p class="rv jt-k">Grupo Zeru, Marketing. Junta del 22 de diciembre de 2026.</p>
      </div>
      <div class="jt-pv"><div class="ph"><img src="../img/mesa_completa.webp" alt=""></div></div>`);
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      gsap.fromTo($('.jt-pv .ph', p), { clipPath: 'inset(0 0 100% 0 round 22px)' }, { clipPath: 'inset(0 0 0% 0 round 22px)', duration: 1.6, delay: .3, ease: 'power3.inOut' });
      gsap.fromTo($('.jt-pv .ph img', p), { scale: 1.15 }, { scale: 1, duration: 2.6, delay: .3, ease: 'power2.out' });
    } };
  },
};

/* ============ 2. Para qué esta junta ============ */
const j2 = {
  ch: CH.a, mode: '2d', title: 'Para qué es esta junta',
  steps: [{ note: 'Tres cosas. Primero, que el plan de medios es la forma en que Marketing ayuda a llegar, con el tiempo, a 3,000 comensales al mes. Segundo, cómo alguien que nos ve termina sentado en la mesa. Tercero, con qué herramientas vamos a medir cada parte para decidir dónde ajustar. Hoy estamos en unos 1,950 al mes por sucursal.' }],
  build() {
    const st = (k, t, d) => `<div class="xps rv"><span class="ico">${ic(k)}</span><b>${t}</b><span>${d}</span></div>`;
    const p = tpl(page('jt jx-goals'), `<h1 class="rv">Para qué es esta junta</h1>
      <div class="jx-path">${st('route', 'El plan de medios', 'cómo Marketing ayuda a llegar a 3,000')}${st('door', 'De que nos vean a que se sienten', 'el camino de cada comensal')}${st('chart', 'Medir cada parte', 'para decidir dónde ajustar')}<svg class="ln" preserveAspectRatio="none" viewBox="0 0 100 2"><line x1="0" y1="1" x2="100" y2="1"/></svg></div>
      <div class="jx-goalbar rv"><div class="tr"><i></i><u></u></div><div class="lb"><span><b data-c1>0</b> comensales al mes hoy, en promedio por sucursal</span><span class="g"><b>3,000</b> punto de equilibrio</span></div></div>
      ${IDEA('Todos', 'En cada lámina va a aparecer una idea para alguna área. Al final las juntamos todas, para que ninguna llegue de sorpresa.')}`);
    return enterStd(p, () => {
      counter($('[data-c1]', p), 1950, { delay: .9 });
      if (REDUCE) return;
      gsap.fromTo($('.jx-goalbar .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.8, delay: .9, ease: 'expo.out' });
      const l = $('.jx-path .ln line', p); gsap.fromTo(l, { attr: { x2: 0 } }, { attr: { x2: 100 }, duration: 1.4, delay: .3, ease: 'power2.inOut' });
    });
  },
};

/* ============ 3. De dónde partimos ============ */
const DIAS = { sj: [30, 43, 51, 53, 75, 100, 106], sa: [28, 35, 39, 46, 70, 126, 128] };
const j3 = {
  ch: CH.b, mode: '2d', title: 'Entonces, ¿de dónde partimos?', data: ['8_Historia', 'A52:F64'],
  src: 'Diagnóstico de demanda presentado el 2 de diciembre: 14,760 cuentas de ElCheff, 12,221 reservas de OpenTable, registros de SevenRooms y 167 encuestas en mesa. Personas por día de abril a octubre de 2026 (Excel v16, 8_Historia). Cada punto es una persona al día: 100 puntos son 3,000 al mes. Faltan = (3,000 − comensales de hoy) ÷ 30.',
  steps: [
    { note: 'Así encontramos el problema: cruzamos casi 15 mil cuentas, 12 mil reservas y 167 encuestas.' },
    { note: 'El problema: el fin de semana ya llegamos a 99 personas al día; de lunes a jueves no. Y de cada 100 clientes nuevos, solo vuelven 5 en San Jerónimo y 7 en Satélite.' },
    { note: 'Por eso nuestros clientes clave son Miguel, que come cerca de su oficina entre semana, y Enrique, que sale en familia el fin de semana. Miguel es el hueco; Enrique ya llega.' },
    { note: 'Entonces, ¿cuántos faltan? Cada punto es una persona al día; 100 puntos son 3,000 al mes. En San Jerónimo faltan 37 al día y en Satélite 33. Lo propuesto por el equipo de Marketing fue sumar 225 por semana. Lo que no teníamos era la voz de los clientes: por eso hicimos dos estudios.' },
  ],
  build() {
    const bar = (v, c) => `<i style="--h:${v / 130 * 100}%;--c:${c}"><em>${v}</em></i>`;
    const grid = k => { const s = S[k]; return `<div class="xdg ${k === 'sj' ? 'cs' : 'cc'}"><div class="g">${dots(100, 100 - s.meta)}</div><b>+${s.meta}</b><span>al día en ${s.n}</span></div>`; };
    const p = tpl(page('jt jx-recap'), `<h1 class="rv">Entonces, ¿de dónde partimos?</h1>
      <div class="jx-rc">
        <section class="pn p0"><span class="k">Cómo lo encontramos</span>
          <div class="src">${[['14,760', 'cuentas de ElCheff'], ['12,221', 'reservas de OpenTable'], ['167', 'encuestas en mesa'], ['3', 'meses de SevenRooms']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
        <section class="pn p1"><span class="k">El problema</span>
          <div class="jt-days">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<div><div class="b">${bar(DIAS.sj[i], C.az)}${bar(DIAS.sa[i], C.cb)}</div><span>${d}</span></div>`).join('')}<u style="bottom:${99 / 130 * 100}%"><b>99 al día</b></u></div>
          <div class="ret"><span class="hd">${ic('heart')}De cada 100 nuevos vuelven</span><div class="xrw"><div class="m cs">${dots(100, 5)}</div><b class="cs">5</b><span>SJ</span></div><div class="xrw"><div class="m cc">${dots(100, 7)}</div><b class="cc">7</b><span>Sat</span></div></div></section>
        <section class="pn p2"><span class="k">A quién buscamos</span>
          <div class="bp"><figure><img src="../img/miguel3d.webp" alt=""><figcaption><b>Miguel, 36</b><span>Entre semana, cerca de su oficina</span><em>Es el hueco</em></figcaption></figure>
          <figure><img src="../img/enrique3d.webp" alt=""><figcaption><b>Enrique, 48</b><span>Fin de semana, en familia</span><em class="ok">Ya llega</em></figcaption></figure></div>
          ${IDEA('Piso', 'Miguel tiene una hora para comer: en piso, esto serviría para darle prioridad a un servicio rápido de lunes a jueves.', 'tag')}</section>
        <section class="pn p3"><span class="k">Cuántos faltan</span>
          <div class="dgs">${grid('sj')}${grid('sa')}</div>
          <p class="mini">Lo propuesto: <b>+225 por semana</b> en cada sucursal</p></section>
      </div>
      <div class="jx-next" data-later="1">${ic('chat')}<span>Nos faltaban datos cualitativos para fijar el rumbo. Por eso, dos estudios.</span></div>`);
    const set = k => {
      $$('.pn', p).forEach((e, i) => { e.classList.toggle('on', i <= k); e.classList.toggle('cur', i === k); });
      if (k === 1 && !REDUCE) gsap.fromTo($$('.jt-days i', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: 1.1, stagger: .04, ease: 'expo.out' });
      const id = $('.jx-idea', p); if (k >= 2 && !id.classList.contains('on')) { id.classList.add('on'); show(id, { delay: .8 }); } else if (k < 2) { id.classList.remove('on'); id.style.opacity = 0; }
      if (k === 3 && !REDUCE) $$('.xdg', p).forEach((g, j) => gsap.fromTo($$('i:not(.on)', g), { scale: 0 }, { scale: 1, duration: .45, delay: .3 + j * .4, stagger: .02, ease: 'back.out(2.5)' }));
      const nx = $('.jx-next', p); if (k >= 3 && !nx.classList.contains('on')) { nx.classList.add('on'); show(nx, { delay: 1.6 }); } else if (k < 3) nx.classList.remove('on');
    };
    return { el: p, enter(k) { reveal(p, .1); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 4. Mystery shopper: lado a lado ============ */
// precio por persona con IVA; hollow: comida completa o paquete; pl: primer plato en menos de 10 min; vol: invitaron a volver; pla: se puede platicar
const MS = [
  { n: 'Asadito San Jerónimo', me: 'cs', p: [684], h: 290, ht: 'ejecutivo', pl: '107 min', plt: 'mesa de dos', vol: 1, volt: 'tarjeta', pla: 1 },
  { n: 'Asadito Satélite', me: 'cc', p: [630], h: 245, ht: 'ejecutivo', pl: '85 min', plt: 'mesa de dos', vol: 1, volt: 'tarjeta', pla: 1 },
  { n: 'Chili\u2019s', w: 'SJ', p: [264, 324], h: 199, ht: '«3 para mí»', pl: 1, vol: 0, pla: 1 },
  { n: 'El Camarón Guasaveño', w: 'SJ', p: [349, 369], pl: 0, vol: 0, pla: 1 },
  { n: 'El Corazón de Mar', w: 'Manacar', p: [339], pl: 1, vol: 0, pla: 1 },
  { n: 'Los Arcos', w: 'SJ', p: [379], pl: 1, vol: 1, volt: 'de palabra', pla: 1 },
  { n: 'Fisher\u2019s House', w: 'Altavista', p: [390], ht2: 'paquetes', pl: 0, vol: 0, pla: 0 },
  { n: 'Barrita de Mar', w: 'Satélite', p: [463], pl: 0, vol: 0, pla: 1 },
];
const j4 = {
  ch: CH.c, mode: '2d', title: 'Mystery shopper: seis lugares, lado a lado con Asadito',
  src: 'Cuestionario de las visitas del 15 al 19 de diciembre de 2026 (Google Forms) y fotos en Drive. Precios con IVA: la competencia, lo que pagamos por persona en la visita; Asadito, ticket por persona de abril a octubre ($590 y $543 sin IVA, Excel v16). Menú ejecutivo: $290 en San Jerónimo y $245 en Satélite. Asadito no se visitó: su tiempo es la estancia de mesas de dos de lunes a jueves (SevenRooms).',
  steps: [{ note: 'El mystery shopper es ir como cliente a la competencia y anotar lo mismo en todos lados. Sirve para ver dónde estamos parados con hechos, no con opiniones. Asadito es el más caro por persona, pero su ejecutivo compite. Tres lugares sirven el primer plato en menos de 10 minutos. Solo Los Arcos invitó a volver, y de palabra. En Fisher\u2019s no se podía platicar.' }],
  build() {
    const lo = 150, hi = 750, X = v => (v - lo) / (hi - lo) * 100;
    const yes = (v, t) => `<span class="yn ${v ? 'y' : 'n'}"><i></i>${t ? `<small>${t}</small>` : ''}</span>`;
    const row = m => `<div class="r ${m.me ? 'me ' + m.me : ''}"><span class="nm"><b>${m.n}</b>${m.w ? `<small>${m.w}</small>` : ''}</span>
        <span class="pr"><u></u>${m.p.length > 1 ? `<em class="rg" style="left:${X(m.p[0])}%;width:${X(m.p[1]) - X(m.p[0])}%"></em>` : ''}<i class="dt" style="left:${X(m.p.length > 1 ? (m.p[0] + m.p[1]) / 2 : m.p[0])}%"><small>$${m.p.join(' a $')}</small></i>${m.h ? `<i class="ho" style="left:${X(m.h)}%"><small>$${m.h} ${m.ht}</small></i>` : ''}${m.ht2 ? `<small class="pk" style="left:${X(m.p[0])}%">${m.ht2}</small>` : ''}</span>
        ${typeof m.pl === 'string' ? `<span class="yn tx"><b>${m.pl}</b><small>${m.plt}</small></span>` : yes(m.pl)}${yes(m.vol, m.volt)}${yes(m.pla)}</div>`;
    const p = tpl(page('jt jx-ms'), `<div class="jt-hd"><h1 class="rv">Mystery shopper: seis lugares, lado a lado con Asadito</h1>
        <nav class="jx-links rv"><a href="${LINK.form}" target="_blank" rel="noopener">${ic('link')}Respuestas</a><a href="${LINK.fotos}" target="_blank" rel="noopener">${ic('camera')}Fotos</a></nav></div>
      <p class="jx-why rv">${ic('search')}Ir como cliente y anotar lo mismo en todos lados: dónde estamos parados, con hechos.</p>
      <div class="jx-msv rv">
        <div class="r h"><span></span><span class="pr"><b>Por persona, con IVA</b><span class="lg"><i class="dt"></i>precio <i class="ho"></i>comida completa</span></span><span>${ic('clock')}Primer plato en menos de 10 min</span><span>${ic('heart')}¿Invitaron a volver?</span><span>${ic('chat')}¿Se puede platicar?</span></div>
        ${MS.map(row).join('')}
        <div class="r ax"><span></span><span class="pr">${[200, 300, 400, 500, 600, 700].map(v => `<small style="left:${X(v)}%">$${v}</small>`).join('')}</span><span></span><span></span><span></span></div>
      </div>
      ${IDEA('Piso', 'Solo un lugar de seis nos invitó a volver. Si en piso ofrecemos la tarjeta en cada mesa, eso solo ya nos hace distintos.')}`);
    return enterStd(p, () => {
      if (REDUCE) return;
      gsap.fromTo($$('.jx-msv .r:not(.h):not(.ax)', p), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: .8, delay: .4, stagger: .07, ease: 'expo.out' });
      gsap.fromTo($$('.jx-msv .dt, .jx-msv .ho', p), { scale: 0 }, { scale: 1, duration: .6, delay: i => .9 + i * .05, ease: 'back.out(2.4)' });
      gsap.fromTo($$('.jx-msv .yn i', p), { scale: 0 }, { scale: 1, duration: .5, delay: i => 1.3 + i * .02, ease: 'back.out(2.4)' });
    });
  },
};

/* ============ 5. Mystery shopper: lo que significa para Asadito ============ */
const j5 = {
  ch: CH.c, mode: '2d', title: 'Esto nos dice para Asadito',
  src: 'Cuestionario de las visitas: porción, primer plato, invitación a volver, reseña, música, «lo que hacen mejor que Asadito» y «lo que Asadito hace mejor». Diez visitas a seis lugares. Estancia de mesas de dos de lunes a jueves: SevenRooms. Citas: respuestas del equipo en el cuestionario.',
  steps: [{ note: 'No importa cuánto calificamos a cada lugar; importa qué nos dice para Asadito. Chili\u2019s vende comida completa a 199 pesos a la vista; nuestro ejecutivo no se ve desde afuera. Los rápidos sirven en menos de 10 minutos; aquí una mesa de dos se queda 107. En 6 de 10 visitas la porción se veía generosa. Solo 1 de 10 visitas nos invitó a volver. En 9 de 10 se podía platicar. Y al comparar, el equipo dijo que en calidad ganamos.' }],
  build() {
    const t = (cls, vis, h, q) => `<article class="rv ${cls}"><div class="vz">${vis}</div><b>${h}</b><q>${q}</q></article>`;
    const p = tpl(page('jt jx-msi'), `<h1 class="rv">Esto nos dice para Asadito</h1>
      <div class="jx-msi-g">
        <div class="jx-ig">
          ${t('t1', `<div class="xpz"><span><b>$199</b><small>Chili\u2019s, a la vista</small></span><span class="o"><b>$290</b><small>nuestro ejecutivo, no se ve</small></span></div>`, 'Un precio claro abre la puerta', 'El menú antoja mucho a alguien con presupuesto')}
          ${t('t2', `<div class="tm"><div><i style="--w:${10 / 107 * 100}%"></i><span>10 min</span></div><div><i class="a" style="--w:100%"></i><span>107 min</span></div></div>`, 'El oficinista come en una hora', 'Contempla los tiempos de oficinistas')}
          ${t('t3', `<div class="dr">${dots(10, 6)}</div><span class="cap"><b>6 de 10</b> visitas: porción generosa</span>`, 'La porción se juzga con los ojos', 'Porciones 100%, siento que estoy en Sinaloa')}
          ${t('t4', `<div class="dr hrt">${dots(10, 1)}</div><span class="cap"><b>1 de 10</b> visitas nos invitó a volver</span>`, 'Casi nadie invita a volver', 'Invita a formar parte de un plan de lealtad. Los Arcos no lo hace')}
          ${t('t5', `<div class="dr cht">${dots(10, 9)}</div><span class="cap"><b>9 de 10</b>: se podía platicar</span>`, 'Poder platicar pesa', 'No puedes ni hablar (Fisher\u2019s)')}
          ${t('t6', `<div class="st5">${dots(5, 5)}</div><span class="cap">calidad, limpieza y servicio</span>`, 'La calidad ya es nuestra', 'Los alimentos son mucho mejores, en calidad y sabor')}
        </div>
        ${IDEA('Cocina', 'Para Cocina, esto serviría para revisar cómo se emplata: con acompañamientos, la porción se ve completa sin subir el costo.', 'note')}
      </div>`);
    return enterStd(p, () => {
      if (REDUCE) return;
      pop($$('.jx-ig .dr i, .jx-ig .st5 i', p), .7);
      gsap.fromTo($$('.jx-ig .tm i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.6, delay: .8, stagger: .3, ease: 'expo.out' });
    });
  },
};

/* ============ 6. Focus group ============ */
const FG = [
  ['pin', 'Lo cerca y el tiempo deciden entre semana', 'es muy importante que esté cerca', 'Manu', 'Una mesa de dos se queda 107 min en SJ'],
  ['tag', 'El ejecutivo es la puerta de entrada', 'pagas poco y comes bien', 'Roberto', 'Ejecutivo: $290 en SJ y $245 en Satélite'],
  ['music', 'Limpieza y ambiente hacen quedarse', 'eso hace que me quiera quedar más tiempo', 'Vero', 'En Satélite, opiniones bajas por música alta'],
  ['star', 'Google da el último empujón', '4 cachitos, para que ya ese sea mi último empujón', 'Manu', 'Google: 4.8 en SJ y 4.7 en Satélite'],
  ['card', 'La tarjeta hace volver', 'Yo quiero esa tarjetita', 'Vero', 'Hoy vuelven 5 y 7 de cada 100 nuevos'],
];
const j6 = {
  ch: CH.c, mode: '2d', title: 'Focus group: lo que dijeron los clientes',
  src: 'Focus group «Cómo elegimos dónde comer», 17 de diciembre de 2026, por videollamada. Citas textuales del análisis de la sesión. Cruces: SevenRooms (estancia), Excel v16 (menú ejecutivo y regreso), Google Business Profile y voz del cliente.',
  steps: [{ note: 'El focus group es escuchar cómo deciden los clientes, en sus palabras: el porqué detrás de los números. Cinco hallazgos, cada uno cruzado con un dato nuestro. Lo cerca y el tiempo deciden entre semana. El ejecutivo es la puerta: «pagas poco y comes bien». Limpieza y ambiente hacen quedarse. Google da el último empujón. Y la tarjeta hace volver: también la quieren los que no conocían Asadito.' }],
  build() {
    const p = tpl(page('jt jx-fg'), `<div class="jt-hd"><h1 class="rv">Focus group: lo que dijeron los clientes</h1>
        <nav class="jx-links rv"><a href="${LINK.focus}" target="_blank" rel="noopener">${ic('link')}Análisis completo</a></nav></div>
      <p class="jx-why rv">${ic('chat')}Escuchar cómo deciden, en sus palabras: el porqué detrás de los números.</p>
      <div class="jx-fgg">${FG.map(([k, t, q, w, d], i) => `<article class="rv"><div class="tp"><span class="ico">${ic(k)}</span><span class="qm">«</span></div><blockquote>${q}</blockquote><div class="who"><span class="av a${i % 3}">${w[0]}</span><cite>${w}</cite></div><b>${t}</b><div class="x">${ic('chart')}<span>${d}</span></div></article>`).join('')}</div>
      ${IDEA('Marketing', 'A Marketing le serviría para pedir reseña y fotos reales después de cada visita: es lo último que revisan antes de ir.')}`);
    return enterStd(p, () => { if (!REDUCE) gsap.fromTo($$('.jx-fgg blockquote', p), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, delay: i => .6 + i * .12, ease: 'expo.out' }); });
  },
};

/* ============ 7. Funnel ============ */
const FUN = [
  { k: 'eye', t: 'Visibilidad', q: 'Nos ven', pct: '100%', w: 100, how: 'Alcance en Meta y vistas en Google Maps', plus: 'En Visibilidad, sumar los convenios con oficinas a los canales por los que nos descubren' },
  { k: 'search', t: 'Interés', q: 'Les da curiosidad', pct: '5%', w: 82, how: 'Clics, rutas, llamadas y QR', plus: 'Fotos reales de platillos y carta en Google' },
  { k: 'id', t: 'Leads', q: 'Dejan su dato', pct: '0.9%', w: 64, how: 'Landing, código descargado y WhatsApp', plus: 'Cada lead se vuelve a invitar sin pagar otro anuncio' },
  { k: 'door', t: 'Conversión', q: 'Se sientan', pct: '0.07%', w: 46, how: 'Código en caja y origen en SevenRooms', plus: 'Operaciones: cumplir la oferta y registrar la visita' },
  { k: 'heart', t: 'Fidelización', q: 'Vuelven', pct: '12 de 100', w: 30, how: 'Sellos en Luyoa y segunda visita en SevenRooms', plus: 'Piso invita a volver, Marketing da seguimiento y la segunda visita la registra Operaciones en SevenRooms' },
];
const RATE = [['poster', 'Pósters y acciones de calle', 1000], ['phone', 'Meta', 1450], ['camera', 'Creadores de contenido', 2000], ['hand', 'Actividades y stand ups en sitio', 48], ['tag', 'Promociones', 41], ['mail', 'Volanteo', 23], ['card', 'Lealtad', 14]];
const j7 = {
  ch: CH.d, mode: '2d', title: 'Cómo alguien que nos ve termina en la mesa',
  src: 'Interés: 5 de cada 100 vistas de un perfil de Google terminan en llamada, ruta o clic (BrightLocal, 45,000 perfiles); en Asadito San Jerónimo fue 7 de cada 100 (2,494 rutas y llamadas de 35,146 vistas, junio a noviembre de 2026). Leads: 18 de cada 100 clics de restaurantes dejan su dato en Meta (WordStream 2025). Se sientan: 1 de cada 1,450 personas alcanzadas por Meta (tasa de planeación del equipo de Marketing). Vuelven: meta de 12 de cada 100; hoy 5 y 7.',
  steps: [
    { note: 'El funnel. De cada 100,000 personas que nos ven, unas 5,000 se interesan, unas 900 dejan su dato y unas 70 se sientan; de los que se sientan, la meta es que vuelvan 12 de cada 100. Cada etapa tiene con qué se mide y quién la mueve.' },
    { note: 'Los leads importan porque son gente que ya levantó la mano: se les puede volver a invitar sin pagar otro anuncio. Y cada canal convierte distinto: de cada 1,000 que ven un póster se sienta 1; con lealtad, 1 de cada 14. Por eso lo que está cerca de la mesa rinde más.' },
  ],
  build() {
    const p = tpl(page('jt jx-fn'), `<h1 class="rv">Cómo alguien que nos ve termina en la mesa</h1>
      <div class="jx-fun">
        ${FUN.map((f, i) => `<div class="lv rv"><div class="bar" style="--w:${f.w}%"><span class="ico">${ic(f.k)}</span><b>${f.t}</b><em>${f.q}</em><strong>${f.pct}</strong></div>
          <div class="row"><span>${ic('tool')}${f.how}</span><span class="who">${ic('team')}${f.plus}</span>${i === 3 ? IDEA('Operaciones', 'En Operaciones, capturar el código en caja serviría para saber qué canal trajo cada mesa.', 'tag') : ''}</div></div>`).join('')}
      </div>
      <div class="jx-rates" data-later="1"><div class="hd"><b>Cada canal convierte distinto</b><span>de cada cuántas personas que ven la acción se sienta 1</span></div>
        <div class="g">${RATE.map(([k, n, r]) => `<div class="rt"><span class="ico">${ic(k)}</span><b>${n}</b><div class="tr"><i style="--w:${Math.max(6, Math.log10(r) / Math.log10(2000) * 100)}%"></i></div><em>1 de ${fmt(r)}</em></div>`).join('')}</div>
        <p class="lead">${ic('id')}<span><b>Por qué importan los leads:</b> ya levantaron la mano. Se les vuelve a invitar sin pagar otro anuncio.</span></p></div>`);
    const set = k => { const r = $('.jx-rates', p), was = r.classList.contains('on'); r.classList.toggle('on', k >= 1); p.classList.toggle('two', k >= 1); if (k >= 1 && !was && !REDUCE) { show($$('.jx-rates .rt, .jx-rates .lead', p), { stagger: .08 }); gsap.fromTo($$('.jx-rates .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: .3, stagger: .08, ease: 'expo.out' }); } };
    return { el: p, enter(k) { reveal(p, .1); popIdea(p); if (!REDUCE) gsap.fromTo($$('.jx-fun .bar', p), { scaleX: .15, transformOrigin: 'left' }, { scaleX: 1, duration: 1.2, delay: i => .3 + i * .15, ease: 'expo.out' }); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 8. Presupuesto antes y ahora ============ */
const BUD0 = [['Cartelera y pósters', 120000, 'poster'], ['Contenido y creadores', 90000, 'camera'], ['Cartas y photospot', 52000, 'mail'], ['Meta', 50000, 'phone'], ['BTL, pilotos y CRM', 43000, 'hand'], ['Contingencia', 27000, 'lock'], ['MUPIs', 20000, 'pin']];
const BUD1 = [['Pósters (8,000 en 8 semanas)', 106720, 'poster'], ['Convenios, correspondencia y sampling', 100000, 'mail'], ['Reserva para lo que funcione', 48000, 'lock'], ['Google local', 45000, 'pin'], ['Meta y remarketing', 35000, 'phone'], ['CRM y segunda visita', 20000, 'loop'], ['Material para promociones', 15000, 'tag'], ['Evento piloto en SJ', 12000, 'spark'], ['Producción de contenido', 10000, 'camera'], ['Saldo del calendario de pósters', 8280, 'cal']];
const j8 = {
  ch: CH.e, mode: '2d', title: 'Esto nos llevó a reajustar el presupuesto',
  src: 'Antes: «Plan a la vista 2027», suma de las siete líneas ($402,000; la portada del plan dice $400,000). Ahora: presupuesto reajustado por sucursal (Excel «Asadito por sucursal 2027»), $400,000 con IVA: San Jerónimo $173,750 y Satélite $226,250. Convenios: el 10% a empresas cercanas tuvo 76 usos en diciembre y enero, la acción del historial que sí movió gente. Comensales de convenios: escenario base del presupuesto reajustado.',
  steps: [{ note: 'Lo que acabamos de ver nos llevó a mover el dinero. Sale el espectacular y entra lo que está cerca de la mesa: pósters junto a las oficinas, convenios, Google local y una reserva que solo se usa en lo que funcione. Abajo, un ejemplo de por qué este cambio sí mueve gente: el espectacular lo ven miles, pero no sabemos quién entra; los convenios ya tuvieron 76 usos y cada comensal llega con código.' }],
  build() {
    const max = 120000;
    const col = (rows, cls) => rows.map(([n, v, k]) => `<div class="bl ${cls}"><span class="n">${ic(k)}${n}</span><span class="t"><i style="--w:${v / max * 100}%"></i></span><b>${money(v)}</b></div>`).join('');
    const p = tpl(page('jt jx-bud'), `<div class="jt-hd"><h1 class="rv">Esto nos llevó a reajustar el presupuesto</h1>${SIN('Cifras con IVA')}</div>
      <div class="jx-bud-g">
        <div class="side a rv"><h2>Antes</h2>${col(BUD0, 'a')}<div class="tot">${money(402000)}</div></div>
        <div class="mid rv">${ic('route')}</div>
        <div class="side b rv"><h2>Ahora</h2>${col(BUD1, 'b')}<div class="tot">${money(400000)}<small>SJ ${money(173750)} y Satélite ${money(226250)}</small></div></div>
      </div>
      <div class="jx-ex rv">
        <div class="c"><span class="ico">${ic('poster')}</span><b>Espectacular</b><div class="eye">${dots(24, 24)}</div><span>Lo ven miles; no sabemos quién entra</span></div>
        <i class="vs">contra</i>
        <div class="c ok"><span class="ico">${ic('mail')}</span><b>Convenios con oficinas</b><div class="nn"><span><strong>76</strong>usos en dos meses</span><span><strong>280</strong>comensales base, con código</span></div></div>
        ${IDEA('PR y B2B', 'Con este dato, PR y B2B podría empezar por las oficinas a menos de 15 minutos caminando de cada sucursal.', 'note')}
      </div>`);
    return enterStd(p, () => { if (!REDUCE) { gsap.fromTo($$('.jx-bud .t i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .5, stagger: .05, ease: 'expo.out' }); gsap.fromTo($$('.jx-ex .eye i', p), { opacity: 1 }, { opacity: .15, duration: .6, delay: 1.6, stagger: { each: .03, from: 'random' } }); } });
  },
};

/* ============ 9. Margen de contribución: de cada $100 ============ */
const j9 = {
  ch: CH.f, mode: '2d', title: 'De cada $100, ¿cuánto nos queda?',
  src: 'Ticket por persona sin IVA de abril a octubre de 2026 (Excel v16, 8_Historia): $590 en San Jerónimo y $543 en Satélite. Costo de alimentos, bebidas y materia prima de noviembre: 24.15% en Escenaria (San Jerónimo) y 36.14% en Satélite. Margen de contribución = ticket sin IVA menos ese costo: 75.85% y 63.86%. Personas para pagar el plan = gasto de cada sucursal sin IVA ($149,784 y $195,043) ÷ lo que aporta cada persona.',
  steps: [
    { note: 'Empecemos con algo muy simple. Cuando una mesa paga 116 pesos, 16 son IVA y van al SAT. Nos quedan 100. Cada círculo es un peso.' },
    { note: 'De esos 100 se van los alimentos, las bebidas y la materia prima: 24 en San Jerónimo y 36 en Satélite, porque ahí se venden más menús ejecutivos.' },
    { note: `Lo que queda es el margen de contribución: 76 de cada 100 en San Jerónimo y 64 en Satélite. Cada persona deja ${money(S.sj.ct)} en San Jerónimo y ${money(S.sa.ct)} en Satélite. Para pagar su parte del plan, San Jerónimo necesita ${S.sj.need} personas extra, unas ${Math.round(S.sj.need / 13)} por semana, y Satélite ${S.sa.need}, unas ${Math.round(S.sa.need / 13)}.` },
  ],
  build() {
    let s = 'sj', K = 0;
    const p = tpl(page('jt jx-mg'), `<div class="jt-hd"><h1 class="rv">De cada $100, ¿cuánto nos queda?</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-cn">
        <div class="cw rv"><div class="iva"><div class="ig">${dots(16, 16)}</div><span>La mesa paga <b>$116</b>: <b>$16</b> son IVA, para el SAT</span></div><div class="coins">${Array.from({ length: 100 }, () => '<i></i>').join('')}</div></div>
        <div class="lg rv">
          <div class="it on" data-k="0"><i class="all"></i><b>$100</b><span>lo que es nuestro, sin IVA</span></div>
          <div class="it" data-k="1"><i class="f"></i><b data-f></b><span>alimentos, bebidas y materia prima</span></div>
          <div class="it q" data-k="2"><i class="q"></i><b data-q></b><span>margen de contribución</span></div>
          <div class="res" data-k="2"><div><span>Cada persona deja</span><b data-ct></b><small data-tk></small></div><div><span>Pagan su parte del plan</span><b data-nd></b><small data-wk></small></div></div>
          ${IDEA('Cocina', 'Cocina podría usar esto para revisar las recetas de Satélite: ahí la comida se lleva 36 de cada 100.', 'tag')}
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

/* ============ 10. Punto de equilibrio, ROAS y ROI ============ */
const NEED = S.sj.need + S.sa.need, RQ = k => 1 / S[k].mc;
const j10 = {
  ch: CH.f, mode: '2d', title: 'Dos puntos de equilibrio y dos formas de medirlos',
  src: `Punto de equilibrio del plan: ${fmt(S.sj.need)} personas en San Jerónimo y ${fmt(S.sa.need)} en Satélite (gasto sin IVA ÷ contribución por persona). Punto de equilibrio de Asadito: 3,000 comensales al mes por sucursal; hoy 1,887 y 2,013 (abril a octubre de 2026). ROAS de equilibrio = 1 ÷ margen de contribución: 1 ÷ 75.85% = ${RQ('sj').toFixed(2)} en San Jerónimo y 1 ÷ 63.86% = ${RQ('sa').toFixed(2)} en Satélite.`,
  steps: [{ note: `Hay dos puntos de equilibrio. El del plan: ${fmt(NEED)} personas extra lo pagan. El de Asadito: 3,000 comensales al mes en cada sucursal. El primero es el paso para el segundo. Y lo medimos de dos formas. El ROAS dice cuánta venta trae cada peso; el ROI dice cuánto queda ya pagado todo. Para que un peso del plan se pague, en San Jerónimo tiene que traer ${RQ('sj').toFixed(2)} de venta: 32 centavos se van en la comida y el peso que queda paga lo invertido. En Satélite, ${RQ('sa').toFixed(2)}. Ese es el ROI de cero.` }],
  build() {
    const mx = 1.7, row = k => { const r = RQ(k); return `<div class="r"><span class="l">${S[k].n}</span><span class="t" style="--w:${r / mx * 100}%"><i class="cst" style="--w:${(r - 1) / r * 100}%"><em>$${(r - 1).toFixed(2)}</em></i><i class="ret ${k === 'sa' ? 'b' : ''}" style="--w:${1 / r * 100}%"><em>$1.00 regresa</em></i></span><b>$${r.toFixed(2)}</b></div>`; };
    const p = tpl(page('jt jx-be'), `<h1 class="rv">Dos puntos de equilibrio y dos formas de medirlos</h1>
      <div class="jx-two">
        <div class="eq rv"><span class="k">El del plan</span><b data-n="${NEED}">0</b><span>personas extra pagan los $400,000</span><div class="sp"><span style="--c:${C.az}">SJ ${fmt(S.sj.need)}</span><span style="--c:${C.cb}">Sat ${fmt(S.sa.need)}</span></div></div>
        <div class="step rv">${ic('route')}<span>es el paso para</span></div>
        <div class="eq hi rv"><span class="k">El de Asadito</span><b>3,000</b><span>comensales al mes en cada sucursal</span><div class="sp"><span style="--c:#fff">SJ hoy 1,887</span><span style="--c:${C.cb2}">Sat hoy 2,013</span></div></div>
      </div>
      <div class="jx-ro rv">
        <div class="m a"><b>ROAS</b><p>¿Cuánta <em>venta</em> trae cada peso?</p></div>
        <div class="vis">
          <div class="r"><span class="l">Invertimos</span><span class="t" style="--w:${100 / mx}%"><i class="inv"><em>$1.00</em></i></span><b></b></div>
          ${row('sj')}${row('sa')}
          <p class="cap"><i class="k1"></i>se va en comida <i class="k2"></i>paga el peso invertido. Con esa venta salimos tablas: <b>ROI de 0%</b>.</p>
        </div>
        <div class="m b"><b>ROI</b><p>¿Cuánto <em>queda</em> ya pagado todo?</p></div>
      </div>
      ${IDEA('Finanzas', 'Finanzas podría confirmar con los estados financieros el costo de alimentos de cada sucursal; con eso estos números quedan cerrados.')}`);
    return enterStd(p, () => { counter($('[data-n]', p), NEED, { delay: .7 }); if (!REDUCE) { gsap.fromTo($$('.jx-ro .t', p), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, delay: 1, stagger: .4, ease: 'expo.out' }); } });
  },
};

/* ============ 11. Pronóstico ============ */
const VARS = [['team', 'Clientes nuevos de la campaña', ['645', '860', '1,135']], ['coin', 'Ticket promedio', ['−5%', 'igual', '+5%']], ['loop', 'Regresan en 30 días, de cada 100 (SJ y Sat)', ['7.5 y 10', '10 y 14', '15 y 20']], ['chat', 'Llegan recomendados, de cada 100', ['10', '20', '30']]];
const j11 = {
  ch: CH.f, mode: '2d', title: 'Cómo se verían estos datos mes a mes', data: ['Regreso_Mes_a_Mes'],
  src: 'Cálculo mes a mes por sucursal: comensales de la campaña (embudo de febrero a abril, 390 en San Jerónimo y 470 en Satélite, y los que siguen llegando después) más sus regresos, con la curva de regreso de los clientes nuevos de 2026 en OpenTable, por la contribución de cada persona (ticket menos costo de alimentos). Se compara contra el gasto de cada sucursal sin IVA. Clientes nuevos: rango del presupuesto (800 a 1,410). Ticket: en 2026 varió hasta 8% de un mes a otro. Regreso: hoy 5 y 7 de cada 100 (SevenRooms). Recomendaciones: encuesta en mesa, 20 de cada 100. Proyección, no fechas garantizadas.',
  steps: [
    { note: 'Así armamos el pronóstico: combinamos la gente que trae el embudo, cuánto gasta, cuántos regresan y cuántos llegan recomendados, con datos de 2026 de Asadito y del mercado. Cada escenario mueve esas cuatro palancas.' },
    { note: 'Y esta es la curva: lo que van dejando esas personas mes a mes contra lo que cuesta el plan. En el escenario base, las dos sucursales se pagan en abril. En el alto, también en abril. En el bajo, San Jerónimo en mayo y Satélite en septiembre: por eso importa tanto que la gente vuelva.' },
  ],
  build() {
    let s = 'sj';
    const p = tpl(page('jt jx-fc'), `<div class="jt-hd"><h1 class="rv">Cómo se verían estos datos mes a mes</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-fc-g">
        <div class="lf">
          <div class="vars rv"><div class="vh"><span></span><span class="baja">Baja</span><span class="base">Base</span><span class="alta">Alta</span></div>
            ${VARS.map(([k, n, v]) => `<div class="vr"><span class="nm">${ic(k)}<b>${n}</b></span>${v.map((x, i) => `<span class="${['baja', 'base', 'alta'][i]}">${x}</span>`).join('')}</div>`).join('')}</div>
          ${IDEA('Operaciones', 'Operaciones podría mover esta curva: cada segunda visita registrada en SevenRooms la acerca al escenario alto.', 'note')}
        </div>
        <div class="chart rv"><svg class="jx-cv"></svg><div class="kk">${['baja', 'base', 'alta'].map(k => `<span class="${k}" data-k="${k}"><i></i><b>${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</b><em data-pay></em></span>`).join('')}</div></div>
      </div>`);
    const S0 = $('.jx-cv', p); let tl = null;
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
      tl = gsap.timeline({ delay: .3 }); const dur = 7;
      tl.fromTo(il, { opacity: 0 }, { opacity: 1, duration: .6 }, 0);
      ['baja', 'base', 'alta'].forEach((k, i) => { const e = paths[k]; tl.to(e, { strokeDashoffset: 0, duration: dur, ease: 'none' }, .5 + i * .4); if (e._dot) tl.to(e._dot, { opacity: 1, duration: .5 }, .5 + i * .4 + dur * e._fr); });
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); draw(true); });
    let done = false;
    const set = k => { p.classList.toggle('two', k >= 1); if (k >= 1 && !done) { done = true; draw(true); } };
    return { el: p, enter(k) { s = 'sj'; done = false; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); popIdea(p); draw(false); set(k); }, step(k) { set(k); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ 12. ¿Y los 3,000? Lo que aporta Marketing ============ */
const SRC = [['campana', 'Gente de la campaña y sus regresos', 'c1'], ['regreso', 'Más clientes nuevos que vuelven', 'c2'], ['mant', 'Seguir con lo que funcionó', 'c3']];
const GAP = sc => { const o = {}; for (const k of ['sj', 'sa']) { const m = model(k, sc), DEC = 10; const parts = SRC.map(([c]) => m.comp[c][DEC] / 30); let r = parts.map(Math.round); const tot = Math.round(parts.reduce((a, b) => a + b, 0)); r[0] += tot - r.reduce((a, b) => a + b, 0); o[k] = { parts: r.map(v => Math.max(0, v)), tot: Math.min(tot, S[k].meta) }; } o.pct = Math.round((o.sj.tot + o.sa.tot) / (S.sj.meta + S.sa.meta) * 100); return o; };
const j12 = {
  ch: CH.f, mode: '2d', title: '¿Y los 3,000 comensales al mes?',
  src: 'Personas más al día en diciembre de 2027 que vienen del plan, por escenario: gente de la campaña y sus regresos; mejora del regreso de los 504 y 582 clientes nuevos que ya llegan cada mes; y seguir después de mayo con el presupuesto anual de la marca (unas 3 personas más al día, Excel de sucursales). Faltan = (3,000 − comensales de hoy) ÷ 30: 37 en San Jerónimo y 33 en Satélite. Porcentaje = lo que trae Marketing ÷ lo que falta, de las dos sucursales.',
  steps: [{ note: `Si buscamos llegar al punto de equilibrio, Marketing aportaría hasta un ${GAP('base').pct}% de lo que hace falta, en el escenario base, a diciembre de 2027. Cada círculo es una persona al día que falta: en San Jerónimo faltan 37 y el plan llena ${GAP('base').sj.tot}; en Satélite faltan 33 y llena ${GAP('base').sa.tot}. En el escenario alto llegaría a ${GAP('alta').pct}%; en el bajo, ${GAP('baja').pct}%.` }],
  build() {
    let sc = 'base';
    const card = k => `<div class="gc ${k} rv"><h2>${S[k].n}</h2><div class="g">${Array.from({ length: S[k].meta }, () => '<i></i>').join('')}</div><p><b data-t></b> de <b>${S[k].meta}</b> personas al día que faltan</p></div>`;
    const p = tpl(page('jt jx-gap'), `<div class="jt-hd"><h1 class="rv">¿Y los 3,000 comensales al mes?</h1>
        <div class="jt-chips rv" role="group" aria-label="Escenario">${['baja', 'base', 'alta'].map(k => `<button class="${k === 'base' ? 'on' : ''}" data-s="${k}">${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</button>`).join('')}</div></div>
      <p class="jx-lead rv">Si buscamos llegar al punto de equilibrio, Marketing aportaría hasta un <b data-pct>0%</b> de lo que hace falta.</p>
      <div class="jx-gap-g">
        ${card('sj')}${card('sa')}
        <div class="sd">
          <div class="lgd rv">${SRC.map(([, n, c]) => `<span><i class="${c}"></i>${n}</span>`).join('')}<span><i class="e"></i>Lo que falta</span></div>
          ${IDEA('Marketing', 'Con esto, Marketing podría fijar cuántos clientes nuevos buscar cada mes en cada sucursal y revisarlo cada 2 semanas.', 'side')}
        </div>
      </div>
      <p class="jx-foot rv">Diciembre de 2027. Cada círculo es una persona más al día; 37 y 33 llevan a 3,000 al mes.</p>`);
    const paint = anim => {
      const g = GAP(sc);
      $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', b.dataset.s === sc));
      counter($('[data-pct]', p), g.pct, { post: '%', delay: anim ? .4 : 0, dur: anim ? 1.4 : .01 });
      ['sj', 'sa'].forEach(k => {
        const cs = $$(`.gc.${k} .g i`, p), cl = g[k].parts.flatMap((n, j) => Array(n).fill(SRC[j][2])); $(`.gc.${k} [data-t]`, p).textContent = g[k].tot;
        const ch = []; cs.forEach((c, i) => { const nc = cl[i] || ''; if (c.className !== nc) { c.className = nc; if (nc) ch.push(c); } });
        if (anim) pop(ch, .4);
      });
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { sc = b.dataset.s; paint(true); });
    return { el: p, enter() { sc = 'base'; reveal(p, .1); popIdea(p); $$('.gc .g i', p).forEach(c => c.className = ''); setTimeout(() => paint(true), 500); } };
  },
};

/* ============ 13. Cambios que tocan a operación ============ */
const FLOOR = k => ({ f: Math.round(S[k].tk * S[k].fc), ch: Math.round(199 / IVA), tk: S[k].tk });
const j13 = {
  ch: CH.g, mode: '2d', title: 'Lo que tiene impacto directo en operación',
  src: `Costo de la comida de una persona promedio, sin IVA: ticket por costo de alimentos de noviembre (SJ $590 × 24.15% = $${FLOOR('sj').f}; Satélite $543 × 36.14% = $${FLOOR('sa').f}). Chili’s «3 para mí»: $199 con IVA, $${FLOOR('sj').ch} sin IVA. Estancia de mesas: SevenRooms, lunes a jueves. Regreso: SevenRooms. Opiniones: Google y voz del cliente. Competencia: cuestionario de las visitas. Citas: focus group del 17 de diciembre.`,
  steps: [{ note: `Todo lo anterior se conecta aquí. Estas son las acciones del plan que tocan a operación, cada una con su porqué. La primera es un encargo: ayudarnos a diseñar una promoción de primera visita tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. La tratamos como inversión de adquisición, con un precio que cubra lo que cuesta la comida de esa visita: ${FLOOR('sj').f} pesos sin IVA en San Jerónimo y ${FLOOR('sa').f} en Satélite. Como referencia, los 199 de Chili’s son ${FLOOR('sj').ch} sin IVA: con el costo promedio, en San Jerónimo alcanzaría para la comida; en Satélite, no.` }],
  build() {
    const ruler = k => { const f = FLOOR(k), X = v => v / f.tk * 100; return `<div class="ru"><span class="nm">${k === 'sj' ? 'San Jerónimo' : 'Satélite'}</span><div class="tr"><i class="a" style="--w:${X(f.f)}%"></i><u style="left:${X(f.f)}%"><b>$${f.f}</b></u><u class="c" style="left:${X(f.ch)}%"><b>$${f.ch}</b></u><u class="t" style="left:100%"><b>$${f.tk}</b></u></div></div>`; };
    const card = (k, t, vis, q, cls = '') => `<article class="rv ${cls}"><span class="ico">${ic(k)}</span><b>${t}</b><div class="vz">${vis}</div><q>${q}</q></article>`;
    const p = tpl(page('jt jx-ops'), `<h1 class="rv">Lo que tiene impacto directo en operación</h1>
      <div class="jx-ops-g">
        <article class="rv hero"><figure class="xph"><img src="../img/tostada_atun.webp" alt=""></figure><span class="ico">${ic('tag')}</span><b>Una promoción de primera visita</b><p>El encargo: una oferta tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. Es inversión de adquisición.</p>
          <div class="rus">${ruler('sj')}${ruler('sa')}<div class="rl"><span><i class="a"></i>lo que cuesta la comida</span><span><i class="c"></i>$199 de Chili’s, sin IVA</span><span><i class="t"></i>ticket</span></div></div>
          <q>«pagas poco y comes bien» (Roberto)</q></article>
        ${card('clock', 'Comer en una hora', `<div class="tm"><div><i style="--w:${10 / 107 * 100}%"></i><span><b>10 min</b> primer plato en la competencia</span></div><div><i class="a" style="--w:100%"></i><span><b>107 min</b> una mesa de dos en SJ</span></div></div>`, 'Tres competidores sirven en menos de 10 minutos')}
        ${card('heart', 'Invitar a volver, siempre', `<div class="rr"><div><span>Hoy en SJ</span><div class="d">${dots(20, 1)}</div><b>5</b></div><div><span>Meta</span><div class="d">${dots(20, 2, 'g')}</div><b>10</b></div></div>`, '«Yo quiero esa tarjetita» (Vero)')}
        ${card('plate', 'Porción contra precio', `<div class="dr">${dots(10, 6)}</div><span class="cap"><b>6 de 10</b> visitas: porción generosa afuera</span>`, 'Porción chica para el precio, en opiniones bajas de Google')}
        ${card('music', 'Música para platicar', `<div class="eq5">${[3, 5, 8, 5, 3].map(h => `<i style="--h:${h}"></i>`).join('')}</div><span class="cap">En Satélite, opiniones bajas por música alta</span>`, '«la música la tratan de mantener bajita para que las personas platiquen» (Manu)')}
        ${card('star', 'Pedir reseña y fotos', `<div class="xgg"><span><b>4.8</b>San Jerónimo</span><span><b>4.7</b>Satélite</span><span class="st5">${dots(5, 5)}</span></div>`, '«4 cachitos... mi último empujón» (Manu)')}
      </div>`);
    return enterStd(p, () => {
      if (REDUCE) return;
      gsap.fromTo($$('.jx-ops .ru .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .7 + i * .25, ease: 'expo.out' });
      gsap.fromTo($$('.jx-ops .ru u', p), { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: .6, delay: i => 1.2 + i * .1, ease: 'expo.out' });
      gsap.fromTo($$('.jx-ops .tm i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.5, delay: .9, stagger: .3, ease: 'expo.out' });
      pop($$('.jx-ops .dr i.on, .jx-ops .rr i.on, .jx-ops .st5 i', p), 1.1);
      gsap.fromTo($$('.jx-ops .eq5 i', p), { scaleY: .2 }, { scaleY: 1, transformOrigin: 'bottom', duration: .6, delay: 1, stagger: .08, ease: 'back.out(2)' });
      gsap.fromTo($('.jx-ops .xph img', p), { scale: 1.2 }, { scale: 1, duration: 2.4, delay: .3, ease: 'power2.out' });
    });
  },
};

/* ============ 14. Qué nos dice cada herramienta ============ */
const TOOLS = [
  ['ElCheff', 'Satélite', 'Mesas, personas, ticket y códigos', ['Conversión']],
  ['Simphony', 'San Jerónimo', 'Cuántas veces se canjeó cada código', ['Conversión']],
  ['SevenRooms', 'Las dos', 'De qué medio llegó cada cliente y cada cuánto vuelve', ['Conversión', 'Fidelización']],
  ['OpenTable', 'Las dos', 'Reservas, regreso mes a mes y opiniones', ['Conversión', 'Fidelización']],
  ['Uber Eats', 'San Jerónimo', 'De 100 que ven la tienda, 6 abren el menú; de esos, 8 piden', ['Interés', 'Conversión']],
  ['Google Business Profile', 'Las dos', 'Vistas, búsquedas, rutas y llamadas', ['Visibilidad', 'Interés']],
  ['Meta Business Suite', 'Las dos', 'Alcance, clics, mensajes y registros', ['Visibilidad', 'Leads']],
  ['Luyoa', 'Las dos', 'Frecuencia de cada socio, sin depender del mesero', ['Fidelización']],
  ['Encuesta en mesa', 'Las dos', '«¿Cómo supieron de nosotros?»', ['Conversión']],
];
const STG = ['Visibilidad', 'Interés', 'Leads', 'Conversión', 'Fidelización'];
const j14 = {
  ch: CH.h, mode: '2d', title: 'Qué nos dice cada herramienta que ya tenemos',
  src: 'Herramientas en uso en Asadito. Uber Eats: 42,639 personas vieron la tienda, 2,750 el menú y 223 pidieron (diciembre de 2025 a octubre de 2026). Luyoa en contratación. SevenRooms se puede conectar con Simphony; con ElCheff, por confirmar.',
  steps: [{ note: 'Para medir todo no hace falta comprar nada: casi todo ya lo tenemos. Cada herramienta responde una parte del funnel. Toquen una etapa para ver qué herramientas la cuentan.' }],
  build() {
    let st = null;
    const p = tpl(page('jt jx-tools'), `<div class="jt-hd"><h1 class="rv">Qué nos dice cada herramienta que ya tenemos</h1>
        <div class="jt-chips rv" role="group" aria-label="Etapa"><button class="on" data-s="">Todo</button>${STG.map(x => `<button data-s="${x}">${x}</button>`).join('')}</div></div>
      <div class="jx-tg">${TOOLS.map(([n, w, d, ss], i) => `<article class="rv" data-s="${ss.join('|')}"><div class="hd"><span class="ico">${ic(['card', 'card', 'cal', 'cal', 'phone', 'pin', 'eye', 'loop', 'chat'][i])}</span><b>${n}</b><small>${w}</small></div><p>${d}</p><div class="tg">${STG.map(x => `<i class="${ss.includes(x) ? 'on' : ''}" title="${x}"></i>`).join('')}</div></article>`).join('')}</div>
      <div class="jx-tgl rv">${STG.map((x, i) => `<span><i style="--i:${i}"></i>${x}</span>`).join('')}</div>
      ${IDEA('Sistemas', 'En Sistemas, conectar SevenRooms con Simphony serviría para saber qué pide cada cliente, y dejar los códigos de cada medio listos antes del 1 de febrero.')}`);
    const draw = () => { $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', b.dataset.s === (st || ''))); $$('.jx-tg article', p).forEach(e => e.classList.toggle('dim', !!st && !e.dataset.s.split('|').includes(st))); };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { st = b.dataset.s || null; draw(); });
    return enterStd(p, () => { st = null; draw(); });
  },
};

/* ============ 15. Propuestas por área ============ */
const AREAS = [
  ['store', 'Operaciones y piso', ['Diseñar con Marketing la promoción de primera visita', 'Invitar a volver y ofrecer la tarjeta en cada mesa', 'Capturar el código y el origen de cada mesa', 'Servicio rápido de lunes a jueves']],
  ['pot', 'Cocina', ['Emplatar para que la porción se vea completa', 'Revisar las recetas en Satélite']],
  ['chat', 'Marketing', ['Pedir reseña y fotos reales en Google', 'Dar seguimiento a cada lead y a la segunda visita', 'Metas mensuales de clientes nuevos, revisadas cada 2 semanas']],
  ['hand', 'PR y B2B', ['Convenios con las oficinas cercanas, cada una con su código']],
  ['gear', 'Sistemas', ['Códigos por medio en Simphony y ElCheff', 'Conectar SevenRooms con Simphony']],
  ['coin', 'Finanzas', ['Confirmar el costo de alimentos de cada sucursal', 'Revisar la reserva en el día 45']],
];
const j15 = {
  ch: CH.h, mode: '2d', title: 'Así se reparten las propuestas',
  steps: [{ note: 'En resumen, así se reparten las ideas que fueron saliendo, por área. Ninguna es nueva: cada una salió de un dato de las láminas anteriores. Conversemos.' }],
  build() {
    const p = tpl(page('jt jx-sum'), `<h1 class="rv">Así se reparten las propuestas</h1>
      <div class="jx-sum-g">${AREAS.map(([k, a, ls]) => `<article class="rv"><div class="hd"><span class="ico">${ic(k)}</span><b>${a}</b><em>${ls.length}</em></div><ul>${ls.map(l => `<li>${l}</li>`).join('')}</ul></article>`).join('')}</div>
      <div class="jx-end rv"><p class="jt-conv">Conversemos.</p><img src="../img/lobster2d.svg" alt=""></div>
      <nav class="jt-quiet rv"><a href="?anexo#m1">Anexo</a><button class="jt-lockb" aria-label="Respaldo">${ic('lock')}</button></nav>`);
    $('.jt-lockb', p).onclick = e => { e.stopPropagation(); window.__respaldo && window.__respaldo(); };
    return { el: p, enter() { reveal(p, .1); } };
  },
};

export const JUNTA = [j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12, j13, j14, j15];
JUNTA.forEach((s, i) => { s.n = i + 1; s.part = s.ch; });
export const JUNTA_PARTS = [...new Set(JUNTA.map(s => s.ch))];
export const MODEL = { model, S, SC };
