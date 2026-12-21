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
for (const k in S) { const s = S[k]; s.ct = s.tk * (1 - s.fc); s.invS = Math.round(s.inv / IVA); s.need = Math.round(s.invS / s.ct); s.falta = 3000 - s.hoy; }
/* escenarios: clientes nuevos (rango del presupuesto 800 a 1,410 contra 1,065), ticket (2026 varió hasta 8% mes a mes),
   regreso a 30 días (hoy 5 y 7; meta 10 y 14), recomendación (encuesta en mesa: 20 de cada 100 llegaron recomendados) */
const SC = {
  baja: { c: .75, t: .95, r: { sj: .075, sa: .10 }, rec: .10, mant: 0 },
  base: { c: 1, t: 1, r: { sj: .10, sa: .14 }, rec: .20, mant: 90 },
  alta: { c: 1.32, t: 1.05, r: { sj: .15, sa: .20 }, rec: .30, mant: 135 },
};
const OPS = { sj: 28, sa: 21 };                       // personas más al día que tienen que sumar los cambios de oferta y horario para llegar en 2027 (escenario base)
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
  const ops = Array.from({ length: H }, (_, m) => OPS[k] * 30 * Math.min(1, (m + 1) / 9));
  const comp = { campana: camp.map((n, m) => n + rc[m]), regreso: ret, mant, ops };
  const ext = Array.from({ length: H }, (_, m) => comp.campana[m] + ret[m] + mant[m] + ops[m]);
  const hit = ext.findIndex(v => v >= s.falta);
  return { cumv, pay, comp, ext, hit, ct };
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
const BUB = (who, t) => `<aside class="jx-bub" data-later="1"><b>${ic('spark')}Por ejemplo, ${who}</b><span>${t}</span></aside>`;
const SIN = t => `<span class="jx-pill">${t || 'Cifras sin IVA'}</span>`;
const popBub = p => { const b = $('.jx-bub', p); if (!b) return; if (REDUCE) { b.style.opacity = 1; return; } gsap.fromTo(b, { opacity: 0, y: 14, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .8, delay: 1.6, ease: 'back.out(1.6)' }); };
const counter = (el, to, o = {}) => { if (!el) return; const d = o.d || 0; if (REDUCE) { el.textContent = (o.pre || '') + fmt(to, d) + (o.post || ''); return; } const v = { x: 0 }; gsap.to(v, { x: to, duration: o.dur || 1.6, delay: o.delay || .3, ease: 'power3.out', onUpdate: () => el.textContent = (o.pre || '') + fmt(v.x, d) + (o.post || '') }); };
const enterStd = (p, extra) => ({ el: p, enter(k) { reveal(p, .1); popBub(p); extra && extra(k); } });
const CH = { a: 'Para qué', b: 'De dónde partimos', c: 'Lo que escuchamos', d: 'De vernos a sentarse', e: 'El plan', f: 'Si se paga', g: 'Qué cambiar', h: 'Cómo medir' };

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
  steps: [{ note: 'Tres cosas. Primero, que el plan de medios es la forma en que Marketing ayuda a llegar, con el tiempo, a 3,000 comensales al mes. Segundo, cómo alguien que nos ve termina sentado en la mesa. Tercero, con qué herramientas vamos a medir cada parte para decidir dónde ajustar.' }],
  build() {
    const card = (n, k, t, d) => `<div class="jx-goal rv"><span class="n">${n}</span><span class="ico">${ic(k)}</span><b>${t}</b><p>${d}</p></div>`;
    const p = tpl(page('jt jx-goals'), `<h1 class="rv">Para qué es esta junta</h1>
      <div class="jx-goals-g">
        ${card(1, 'route', 'El plan de medios nos acerca a 3,000', 'Es cómo Marketing ayuda a llegar, con el tiempo, a 3,000 comensales al mes en cada sucursal.')}
        <i class="jx-arrow rv"></i>
        ${card(2, 'door', 'De que nos vean a que se sienten', 'El funnel explica cómo alguien que nos ve termina siendo comensal, y vuelve.')}
        <i class="jx-arrow rv"></i>
        ${card(3, 'chart', 'Medir cada parte y ajustar', 'Qué herramienta cuenta cada paso, para decidir con datos dónde mover algo.')}
      </div>
      <div class="jx-meta rv"><span>Hoy</span><b data-c1>0</b><em>comensales al mes en promedio por sucursal</em><span class="to">Meta</span><b class="g">3,000</b></div>
      ${BUB('todos', 'al final cada área verá qué propuestas le tocan; ninguna llega de sorpresa: las vamos sembrando lámina por lámina.')}`);
    return enterStd(p, () => counter($('[data-c1]', p), 1950, { delay: .8 }));
  },
};

/* ============ 3. De dónde partimos ============ */
const DIAS = { sj: [30, 43, 51, 53, 75, 100, 106], sa: [28, 35, 39, 46, 70, 126, 128] };
const j3 = {
  ch: CH.b, mode: '2d', title: 'Entonces, ¿de dónde partimos?', data: ['8_Historia', 'A52:F64'],
  src: 'Diagnóstico de demanda presentado el 2 de diciembre: 14,760 cuentas de ElCheff, 12,221 reservas de OpenTable, registros de SevenRooms y 167 encuestas en mesa. Personas por día de abril a octubre de 2026 (Excel v16, 8_Historia). Meta al día = (3,000 − comensales de hoy) ÷ 30.',
  steps: [
    { note: 'Así encontramos el problema: cruzamos casi 15 mil cuentas, 12 mil reservas y 167 encuestas.' },
    { note: 'El problema: el fin de semana ya llegamos a 99 personas al día; de lunes a jueves no. Y de cada 100 clientes nuevos, solo vuelven 5 en San Jerónimo y 7 en Satélite.' },
    { note: 'Por eso nuestros clientes clave son Miguel, que come cerca de su oficina entre semana, y Enrique, que sale en familia el fin de semana. Miguel es el hueco; Enrique ya llega.' },
    { note: 'Esto nos indica cuántas personas faltan: 37 más al día en San Jerónimo y 33 en Satélite. Lo propuesto por el equipo de Marketing fue sumar 225 por semana. Lo que no teníamos era la voz de los clientes: por eso hicimos dos estudios.' },
  ],
  build() {
    const bar = (v, c) => `<i style="--h:${v / 130 * 100}%;--c:${c}"><em>${v}</em></i>`;
    const p = tpl(page('jt jx-recap'), `<h1 class="rv">Entonces, ¿de dónde partimos?</h1>
      <div class="jx-rc">
        <section class="pn p0"><span class="k">Cómo lo encontramos</span>
          <div class="src">${[['14,760', 'cuentas de ElCheff'], ['12,221', 'reservas de OpenTable'], ['167', 'encuestas en mesa'], ['3', 'meses de SevenRooms']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>
        <section class="pn p1"><span class="k">El problema</span>
          <div class="jt-days">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<div><div class="b">${bar(DIAS.sj[i], C.az)}${bar(DIAS.sa[i], C.cb)}</div><span>${d}</span></div>`).join('')}<u style="bottom:${99 / 130 * 100}%"><b>99 al día</b></u></div>
          <p class="mini">De lunes a jueves no llegamos. <b>De cada 100 nuevos, vuelven 5 y 7.</b></p></section>
        <section class="pn p2"><span class="k">A quién buscamos</span>
          <div class="bp"><figure><img src="../img/miguel.webp" alt=""><figcaption><b>Miguel, 36</b><span>Come cerca de su oficina entre semana. Es el hueco.</span></figcaption></figure>
          <figure><img src="../img/enrique.webp" alt=""><figcaption><b>Enrique, 48</b><span>Sale en familia el fin de semana. Ya llega.</span></figcaption></figure></div></section>
        <section class="pn p3"><span class="k">Cuántos faltan</span>
          <div class="gap"><div class="sj"><b>+37</b><span>al día en San Jerónimo</span></div><div class="sa"><b>+33</b><span>al día en Satélite</span></div></div>
          <p class="mini">Lo propuesto: <b>+225 personas por semana</b> en cada sucursal.</p></section>
      </div>
      <div class="jx-next" data-later="1">${ic('chat')}<span>Nos faltaban datos cualitativos para fijar el rumbo. Por eso, dos estudios.</span></div>
      ${BUB('el piso', 'Miguel tiene una hora para comer: lo que lo trae es rapidez y un precio claro.')}`);
    const set = k => {
      $$('.pn', p).forEach((e, i) => { e.classList.toggle('on', i <= k); e.classList.toggle('cur', i === k); });
      if (k === 1 && !REDUCE) gsap.fromTo($$('.jt-days i', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: 1.1, stagger: .04, ease: 'expo.out' });
      const nx = $('.jx-next', p); if (k >= 3 && !nx.classList.contains('on')) { nx.classList.add('on'); show(nx, { delay: .6 }); } else if (k < 3) nx.classList.remove('on');
    };
    return { el: p, enter(k) { reveal(p, .1); popBub(p); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 4. Mystery shopper: lado a lado ============ */
const MS = [
  { n: 'Chili\u2019s', w: 'SJ, comida', pp: '$264 a $324', cc: '«3 para mí» $199', pl: 'Menos de 10 min', vol: 'No', mus: 'Se platica' },
  { n: 'El Camarón Guasaveño', w: 'SJ, comida', pp: '$349 a $369', cc: 'No tiene', pl: '10 a 30 min', vol: 'No', mus: 'Se platica' },
  { n: 'El Corazón de Mar', w: 'Manacar, comida', pp: '$339', cc: 'No tiene', pl: 'Menos de 10 min', vol: 'No', mus: 'Se platica' },
  { n: 'Los Arcos', w: 'SJ, afterwork', pp: '$379', cc: 'No tiene', pl: 'Menos de 10 min', vol: 'Sí, de palabra', mus: 'Se platica' },
  { n: 'Fisher\u2019s House', w: 'Altavista, afterwork', pp: '$390', cc: 'Paquetes para grupos', pl: '20 a 30 min', vol: 'No', mus: 'No se puede' },
  { n: 'Barrita de Mar', w: 'Satélite, fin de semana', pp: '$463', cc: 'No tiene', pl: '10 a 20 min', vol: 'No', mus: 'Se platica' },
];
const j4 = {
  ch: CH.c, mode: '2d', title: 'Mystery shopper: seis lugares, lado a lado con Asadito',
  src: 'Cuestionario de las visitas del 15 al 19 de diciembre de 2026 (Google Forms) y fotos en Drive. Asadito: ticket por persona de abril a octubre con IVA ($590 y $543 sin IVA, Excel v16), menú ejecutivo de $290 en San Jerónimo y $245 en Satélite, estancia de mesas de dos de lunes a jueves (SevenRooms) y voz del cliente.',
  steps: [{ note: 'El mystery shopper es ir como cliente a la competencia y anotar lo mismo en todos lados: tiempos, porción, precio, servicio y ambiente. Sirve para ver dónde estamos parados con hechos, no con opiniones. Aquí están lado a lado con Asadito.' }],
  build() {
    const cols = [['pp', 'Por persona'], ['cc', 'Comida completa'], ['pl', 'Primer plato'], ['vol', '¿Invitaron a volver?'], ['mus', '¿Se puede platicar?']];
    const p = tpl(page('jt jx-ms'), `<div class="jt-hd"><h1 class="rv">Mystery shopper: seis lugares, lado a lado con Asadito</h1>
        <nav class="jx-links rv"><a href="${LINK.form}" target="_blank" rel="noopener">${ic('link')}Respuestas</a><a href="${LINK.fotos}" target="_blank" rel="noopener">${ic('camera')}Fotos</a></nav></div>
      <p class="jx-why rv">${ic('search')}Ir como cliente y anotar lo mismo en todos lados: así vemos dónde estamos parados, con hechos.</p>
      <div class="jx-mt">
        <div class="r h"><span></span>${cols.map(c => `<span>${c[1]}</span>`).join('')}</div>
        <div class="r me"><span><img src="../img/logo_azul.webp" alt="Asadito de Mar"></span><span><b>$684</b> SJ<br><b>$630</b> Sat</span><span>Ejecutivo<br><b>$290</b> y <b>$245</b></span><span>Mesa de dos:<br><b>107 y 85 min</b></span><span><b>Tarjeta</b> de sellos</span><span>Sí</span></div>
        ${MS.map(m => `<div class="r"><span><b>${m.n}</b><small>${m.w}</small></span>${cols.map(c => `<span class="${m[c[0]] === 'No' || m[c[0]] === 'No tiene' || m[c[0]] === 'No se puede' ? 'no' : ''}">${m[c[0]]}</span>`).join('')}</div>`).join('')}
      </div>
      <p class="jx-foot rv">Precios con IVA. Asadito: ticket promedio por persona de abril a octubre; la competencia: lo que pagamos en la visita.</p>
      ${BUB('el piso', 'en 9 de 10 visitas nadie nos invitó a volver. Asadito tiene tarjeta: ofrecerla siempre ya es diferencia.')}`);
    return enterStd(p, () => { if (REDUCE) return; gsap.fromTo($$('.jx-mt .r', p), { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: .8, delay: .4, stagger: .08, ease: 'expo.out' }); });
  },
};

/* ============ 5. Mystery shopper: lo que significa para Asadito ============ */
const MSI = [
  ['tag', 'Un precio claro abre la puerta', 'Chili\u2019s vende comida completa a $199 con promos en la mesa. El ejecutivo de Asadito, de $290 y cuatro tiempos, no se ve desde afuera.', '«El menú antoja mucho a alguien con presupuesto»'],
  ['clock', 'El oficinista come en una hora', 'Chili\u2019s, Los Arcos y El Corazón de Mar sirven el primer plato en menos de 10 minutos. En Asadito una mesa de dos se queda 107 minutos.', '«Contempla los tiempos de oficinistas»'],
  ['plate', 'La porción se juzga con los ojos', '6 de 10 visitas calificaron la porción como generosa. En Google, las quejas de Asadito hablan de porción chica para el precio.', '«Porciones 100%, siento que estoy en Sinaloa»'],
  ['heart', 'Nadie invita a volver', '9 de 10 visitas sin invitación a volver y 10 de 10 sin pedir reseña. Asadito ya tiene tarjeta de sellos.', '«Invita a formar parte de un plan de lealtad. Los Arcos no lo hace»'],
  ['music', 'Poder platicar es ventaja', 'En 9 de 10 se platicaba bien; en Fisher\u2019s no se podía. Asadito tiene un volumen agradable.', '«No puedes ni hablar»'],
  ['star', 'La calidad ya es nuestra', 'Al comparar, el equipo dijo que Asadito gana en calidad de alimentos, limpieza y servicio.', '«Los alimentos son mucho mejores, en calidad y sabor»'],
];
const j5 = {
  ch: CH.c, mode: '2d', title: 'Esto nos dice para Asadito',
  src: 'Cuestionario de las visitas: porción, primer plato, invitación a volver, reseña, música, «lo que hacen mejor que Asadito» y «lo que Asadito hace mejor». Voz del cliente: opiniones bajas de Google con temas de porción, sabor y servicio. Estancia de mesas: SevenRooms, lunes a jueves.',
  steps: [{ note: 'No importa cuánto calificamos a cada lugar; importa qué nos dice para Asadito. El precio claro abre la puerta, el oficinista come en una hora, la porción se juzga con los ojos, nadie invita a volver, poder platicar es ventaja y la calidad ya es nuestra.' }],
  build() {
    const p = tpl(page('jt jx-msi'), `<h1 class="rv">Esto nos dice para Asadito</h1>
      <div class="jx-ig">${MSI.map(([k, t, d, q]) => `<article class="rv"><span class="ico">${ic(k)}</span><b>${t}</b><p>${d}</p><q>${q}</q></article>`).join('')}</div>
      ${BUB('Cocina', 'servir la porción con acompañamientos que la hagan ver completa, como lo hacen Los Arcos y El Camarón Guasaveño.')}`);
    return enterStd(p);
  },
};

/* ============ 6. Focus group ============ */
const FG = [
  ['Lo cerca y el tiempo deciden entre semana', 'En una comida de trabajo pesan la cercanía y regresar a tiempo.', [['«es muy importante que esté cerca»', 'Manu'], ['«intentamos ajustarnos a nuestras 2 horas de comida»', 'Equipo de Totalplay']]],
  ['El ejecutivo es la puerta de entrada', 'Rinde, y deja comer a quien no es fan de los mariscos.', [['«pagas poco y comes bien»', 'Roberto'], ['«me permite a mí comer, como que no soy tan fan del marisco»', 'Nayeli']]],
  ['Limpieza y ambiente hacen quedarse', 'Baños, salón y entrada limpios; música para platicar.', [['«eso hace que me quiera quedar más tiempo»', 'Vero'], ['«sí se siente como si estuvieras en la playa»', 'Roberto']]],
  ['Google da el último empujón', 'Antes de ir, revisan fotos y calificación en Google Maps.', [['«4 cachitos, para que ya ese sea mi último empujón»', 'Manu'], ['«veo fotos en Google Maps específicamente»', 'Paco']]],
  ['La tarjeta hace volver', 'Los que ya vienen la tienen; los que no conocían Asadito la quieren.', [['«ya nos hemos ganado varias veces nuestras tarjetitas porque sí vamos mucho»', 'Ángel'], ['«Yo quiero esa tarjetita»', 'Vero']]],
];
const j6 = {
  ch: CH.c, mode: '2d', title: 'Focus group: lo que dijeron los clientes',
  src: 'Focus group «Cómo elegimos dónde comer», 17 de diciembre de 2026, por videollamada. Citas textuales del análisis de la sesión.',
  steps: [{ note: 'El focus group es escuchar cómo deciden los clientes, en sus palabras. Sirve para entender el porqué detrás de los números. Cinco hallazgos: lo cerca y el tiempo deciden entre semana; el ejecutivo es la puerta; limpieza y ambiente hacen quedarse; Google da el último empujón; y la tarjeta hace volver.' }],
  build() {
    const p = tpl(page('jt jx-fg'), `<div class="jt-hd"><h1 class="rv">Focus group: lo que dijeron los clientes</h1>
        <nav class="jx-links rv"><a href="${LINK.focus}" target="_blank" rel="noopener">${ic('link')}Análisis completo</a></nav></div>
      <p class="jx-why rv">${ic('chat')}Escuchar cómo deciden, en sus palabras: el porqué detrás de los números.</p>
      <div class="jx-fgg">${FG.map(([t, d, qs], i) => `<article class="rv"><span class="n">${i + 1}</span><b>${t}</b><p>${d}</p>${qs.map(([q, w]) => `<blockquote>${q}<cite>${w}</cite></blockquote>`).join('')}</article>`).join('')}</div>
      ${BUB('Marketing', 'pedir reseña y fotos reales en Google después de cada visita: es lo que revisan antes de ir.')}`);
    return enterStd(p);
  },
};

/* ============ 7. Funnel ============ */
const FUN = [
  { k: 'eye', t: 'Visibilidad', q: 'Nos ven', et: 'Ocasión y descubrimiento', pct: '100%', w: 100, how: 'Alcance en Meta, vistas en Google Maps, piezas entregadas', who: 'Marketing', plus: 'Sumar los convenios con oficinas a los canales por los que nos descubren' },
  { k: 'search', t: 'Interés', q: 'Les da curiosidad', et: 'Consideración', pct: '5%', w: 82, how: 'Clics, rutas y llamadas desde Google, escaneos de QR', who: 'Marketing', plus: 'Fotos reales de platillos y carta en Google' },
  { k: 'id', t: 'Leads', q: 'Dejan su dato', et: 'Intención', pct: '0.9%', w: 64, how: 'Registro en la landing, código descargado, mensaje por WhatsApp', who: 'Marketing', plus: 'Cada lead se vuelve a invitar sin pagar otro anuncio' },
  { k: 'door', t: 'Conversión', q: 'Se sientan', et: 'Compromiso y consumo', pct: '0.07%', w: 46, how: 'Código capturado en caja y origen de la mesa en SevenRooms', who: 'Operaciones', plus: 'Cumplir la oferta y registrar la visita' },
  { k: 'heart', t: 'Fidelización', q: 'Vuelven', et: 'Segunda visita y recomendación', pct: '12 de 100', w: 30, how: 'Sellos en Luyoa y segunda visita en SevenRooms', who: 'Piso, Marketing y Operaciones', plus: 'Piso invita a volver, Marketing da seguimiento y Operaciones registra la segunda visita en SevenRooms' },
];
const RATE = [['poster', 'Pósters y acciones de calle', 1000], ['phone', 'Meta', 1450], ['camera', 'Creadores de contenido', 2000], ['hand', 'Actividades y stand ups en sitio', 48], ['tag', 'Promociones', 41], ['mail', 'Volanteo', 23], ['card', 'Lealtad', 14]];
const j7 = {
  ch: CH.d, mode: '2d', title: 'Cómo alguien que nos ve termina en la mesa',
  src: 'Interés: 5 de cada 100 vistas de un perfil de Google terminan en llamada, ruta o clic (BrightLocal, 45,000 perfiles); en Asadito San Jerónimo fue 7 de cada 100 (2,494 rutas y llamadas de 35,146 vistas, junio a noviembre de 2026). Leads: 18 de cada 100 clics de restaurantes dejan su dato en Meta (WordStream 2025). Se sientan: 1 de cada 1,450 personas alcanzadas por Meta (tasa de planeación del equipo de Marketing). Vuelven: meta de 12 de cada 100; hoy 5 y 7.',
  steps: [
    { note: 'El funnel. De cada 100,000 personas que nos ven, unas 5,000 se interesan, unas 900 dejan su dato y unas 70 se sientan; de los que se sientan, la meta es que vuelvan 12 de cada 100. Cada etapa tiene quién la mueve y con qué se mide.' },
    { note: 'Los leads importan porque son gente que ya levantó la mano: se les puede volver a invitar sin pagar otro anuncio. Y cada canal convierte distinto: de cada 1,000 que ven un póster se sienta 1; con lealtad, 1 de cada 14. Por eso lo que está cerca de la mesa rinde más.' },
  ],
  build() {
    const p = tpl(page('jt jx-fn'), `<h1 class="rv">Cómo alguien que nos ve termina en la mesa</h1>
      <div class="jx-fun">
        ${FUN.map(f => `<div class="lv rv"><div class="bar" style="--w:${f.w}%"><span class="ico">${ic(f.k)}</span><b>${f.t}</b><em>${f.q}</em><strong>${f.pct}</strong></div>
          <div class="row"><small>${f.et}</small><span>${ic('tool')}${f.how}</span><span class="who">${ic('team')}${f.who}: ${f.plus}</span></div></div>`).join('')}
      </div>
      <div class="jx-rates" data-later="1"><div class="hd"><b>Cada canal convierte distinto</b><span>de cada cuántas personas que ven la acción, se sienta 1</span></div>
        <div class="g">${RATE.map(([k, n, r]) => `<div class="rt"><span class="ico">${ic(k)}</span><b>${n}</b><div class="tr"><i style="--w:${Math.max(6, Math.log10(r) / Math.log10(2000) * 100)}%"></i></div><em>1 de ${fmt(r)}</em></div>`).join('')}</div>
        <p class="lead">${ic('id')}<span><b>Por qué importan los leads:</b> ya levantaron la mano. Se les vuelve a invitar sin pagar otro anuncio.</span></p></div>
      ${BUB('Operaciones', 'cada código canjeado en caja es la prueba de qué canal trajo a esa mesa.')}`);
    const set = k => { const r = $('.jx-rates', p), was = r.classList.contains('on'); r.classList.toggle('on', k >= 1); p.classList.toggle('two', k >= 1); if (k >= 1 && !was && !REDUCE) { show($$('.jx-rates .rt, .jx-rates .lead', p), { stagger: .08 }); gsap.fromTo($$('.jx-rates .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: .3, stagger: .08, ease: 'expo.out' }); } };
    return { el: p, enter(k) { reveal(p, .1); popBub(p); if (!REDUCE) gsap.fromTo($$('.jx-fun .bar', p), { scaleX: .15, transformOrigin: 'left' }, { scaleX: 1, duration: 1.2, delay: i => .3 + i * .15, ease: 'expo.out' }); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 8. Presupuesto antes y ahora ============ */
const BUD0 = [['Cartelera y pósters', 120000, 'poster'], ['Contenido y creadores', 90000, 'camera'], ['Cartas y photospot', 52000, 'mail'], ['Meta', 50000, 'phone'], ['BTL, pilotos y CRM', 43000, 'hand'], ['Contingencia', 27000, 'lock'], ['MUPIs', 20000, 'pin']];
const BUD1 = [['Pósters (8,000 en 8 semanas)', 106720, 'poster'], ['Convenios, correspondencia y sampling', 100000, 'mail'], ['Reserva para lo que funcione', 48000, 'lock'], ['Google local', 45000, 'pin'], ['Meta y remarketing', 35000, 'phone'], ['CRM y segunda visita', 20000, 'loop'], ['Material para promociones', 15000, 'tag'], ['Evento piloto en SJ', 12000, 'spark'], ['Producción de contenido', 10000, 'camera'], ['Saldo del calendario de pósters', 8280, 'cal']];
const j8 = {
  ch: CH.e, mode: '2d', title: 'Esto nos llevó a reajustar el presupuesto',
  src: 'Antes: «Plan a la vista 2027», suma de las siete líneas ($402,000; la portada del plan dice $400,000). Ahora: presupuesto reajustado por sucursal (Excel «Asadito por sucursal 2027»), $400,000 con IVA: San Jerónimo $173,750 y Satélite $226,250. Convenios: el 10% a empresas cercanas tuvo 76 usos en diciembre y enero, la acción del historial que sí movió gente. Comensales de convenios: escenario base del presupuesto reajustado.',
  steps: [{ note: 'Lo que acabamos de ver nos llevó a mover el dinero. Sale el espectacular y entra lo que está cerca de la mesa: pósters junto a las oficinas, convenios, Google local y una reserva que solo se usa en lo que funcione. Abajo, un ejemplo de por qué este cambio sí mueve gente.' }],
  build() {
    const max = 120000;
    const col = (rows, cls) => rows.map(([n, v, k]) => `<div class="bl ${cls}"><span class="n">${ic(k)}${n}</span><span class="t"><i style="--w:${v / max * 100}%"></i></span><b>${money(v)}</b></div>`).join('');
    const p = tpl(page('jt jx-bud'), `<div class="jt-hd"><h1 class="rv">Esto nos llevó a reajustar el presupuesto</h1>${SIN('Cifras con IVA')}</div>
      <div class="jx-bud-g">
        <div class="side a rv"><h2>Antes</h2>${col(BUD0, 'a')}<div class="tot">${money(402000)}</div></div>
        <div class="mid rv">${ic('route')}</div>
        <div class="side b rv"><h2>Ahora</h2>${col(BUD1, 'b')}<div class="tot">${money(400000)}<small>SJ ${money(173750)} y Satélite ${money(226250)}</small></div></div>
      </div>
      <div class="jx-ex rv"><span class="tag">Por qué sí mueve</span>
        <div class="c"><b>Espectacular</b><span>Nos ven miles, pero no sabemos quién entra: no lleva código.</span></div><i class="vs">contra</i>
        <div class="c ok"><b>Convenios con oficinas</b><span>El 10% a empresas cercanas ya tuvo <strong>76 usos</strong> en dos meses. Con $100,000, el escenario base es <strong>280 comensales</strong> (210 a 380), cada uno con código.</span></div></div>
      ${BUB('PR y B2B', 'firmar convenios con las oficinas a menos de 15 minutos caminando: hay 7 prospectos por sucursal.')}`);
    return enterStd(p, () => { if (!REDUCE) gsap.fromTo($$('.jx-bud .t i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .5, stagger: .05, ease: 'expo.out' }); });
  },
};

/* ============ 9. Margen de contribución ============ */
const j9 = {
  ch: CH.f, mode: '2d', title: 'Cuánto aporta cada persona que llega por el plan',
  src: 'Ticket por persona sin IVA de abril a octubre de 2026 (Excel v16, 8_Historia): $590 en San Jerónimo y $543 en Satélite. Costo de alimentos, bebidas y materia prima de noviembre: 24.15% en Escenaria (San Jerónimo) y 36.14% en Satélite. Personas para pagar el plan = gasto de cada sucursal sin IVA ($149,784 y $195,043) ÷ lo que aporta cada persona.',
  steps: [{ note: 'El margen de contribución es lo que deja cada persona después de pagar lo que se comió y se bebió. Es la referencia para saber cuántas personas pagan el plan. En San Jerónimo, de $590 se van $142 en alimentos y bebidas: aporta $448. En Satélite, de $543 se van $196: aporta $347. Con ese patrón, San Jerónimo necesita 335 personas para pagar su parte del plan, unas 26 por semana durante 13 semanas, y Satélite 562, unas 43 por semana.' }],
  build() {
    const card = k => { const s = S[k]; return `<div class="jx-mc ${k} rv"><h2>${s.n}</h2>
        <div class="tk"><i class="f" style="--w:${s.fc * 100}%"><span>${money(s.tk * s.fc)}<small>alimentos y bebidas</small></span></i><i class="c" style="--w:${(1 - s.fc) * 100}%"><span>${money(s.ct)}<small>aporta cada persona</small></span></i></div>
        <div class="tkl"><span>Ticket ${money(s.tk)}</span><span>Costo ${fmt(s.fc * 100, 2)}%</span></div>
        <div class="nd"><b data-n="${s.need}">0</b><span>personas pagan su parte del plan<br><em>unas ${Math.round(s.need / 13)} por semana durante 13 semanas</em></span></div></div>`; };
    const p = tpl(page('jt jx-mg'), `<div class="jt-hd"><h1 class="rv">Cuánto aporta cada persona que llega por el plan</h1>${SIN()}</div>
      <p class="jx-def rv"><b>Margen de contribución:</b> lo que deja cada persona después de pagar lo que se comió y se bebió. Con ese dato sabemos cuántas personas pagan el plan.</p>
      <div class="jx-mg-g">${card('sj')}${card('sa')}</div>
      ${BUB('Cocina', 'en Satélite el costo es mayor porque se venden más menús ejecutivos: revisar su receta sube lo que aporta cada persona.')}`);
    return enterStd(p, () => { $$('[data-n]', p).forEach(e => counter(e, +e.dataset.n, { delay: 1 })); if (!REDUCE) gsap.fromTo($$('.jx-mc .tk i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: i => .5 + (i % 2) * .5, ease: 'expo.out' }); });
  },
};

/* ============ 10. Punto de equilibrio, ROAS y ROI ============ */
const j10 = {
  ch: CH.f, mode: '2d', title: 'Dos puntos de equilibrio y dos formas de medirlos',
  src: 'Punto de equilibrio del plan: 335 personas en San Jerónimo y 562 en Satélite. Punto de equilibrio de Asadito: 3,000 comensales al mes por sucursal; hoy 1,887 y 2,013 (abril a octubre de 2026). ROAS de equilibrio = 1 ÷ lo que queda de cada peso de venta: 1 ÷ 75.85% = 1.32 en San Jerónimo y 1 ÷ 63.86% = 1.57 en Satélite.',
  steps: [{ note: 'Hay dos puntos de equilibrio. El del plan: 897 personas lo pagan. El de Asadito: 3,000 comensales al mes en cada sucursal. El primero es el paso para el segundo. Y lo medimos de dos formas: el ROAS dice cuánta venta trae cada peso; el ROI dice cuánto queda después de pagar todo. En San Jerónimo, cada peso tiene que traer $1.32 de venta para salir tablas; en Satélite, $1.57.' }],
  build() {
    const p = tpl(page('jt jx-be'), `<h1 class="rv">Dos puntos de equilibrio y dos formas de medirlos</h1>
      <div class="jx-two">
        <div class="eq rv"><span class="k">El del plan</span><b data-n="897">0</b><span>personas pagan los $400,000</span><div class="sp"><span style="--c:${C.az}">SJ 335</span><span style="--c:${C.cb}">Sat 562</span></div></div>
        <div class="step rv">${ic('route')}<span>es el paso para</span></div>
        <div class="eq hi rv"><span class="k">El de Asadito</span><b>3,000</b><span>comensales al mes en cada sucursal</span><div class="sp"><span style="--c:${C.az}">SJ hoy 1,887</span><span style="--c:${C.cb}">Sat hoy 2,013</span></div></div>
      </div>
      <div class="jx-rr rv">
        <div class="m a"><b>ROAS</b><p>¿Cuánta <em>venta</em> trae cada peso?</p></div>
        <div class="flow">
          <div class="r"><span>Invertimos</span><span class="t"><i class="inv" style="--w:${100 / 1.7}%"></i></span><b>$1.00</b></div>
          <div class="r"><span>Venta para salir tablas en SJ</span><span class="t"><i class="sj" style="--w:${132 / 1.7}%"></i></span><b>$1.32</b></div>
          <div class="r"><span>Venta para salir tablas en Satélite</span><span class="t"><i class="sa" style="--w:${157 / 1.7}%"></i></span><b>$1.57</b></div>
        </div>
        <div class="m b"><b>ROI</b><p>¿Cuánto <em>queda</em> ya pagado todo?</p><small>0% es salir tablas</small></div>
      </div>
      <p class="jx-foot rv">Los dos importan: un ROAS alto con ROI negativo vende, pero no deja dinero.</p>
      ${BUB('Finanzas', 'validar con los estados financieros el costo de alimentos de cada sucursal para cerrar estos números.')}`);
    return enterStd(p, () => { counter($('[data-n]', p), 897, { delay: .7 }); if (!REDUCE) gsap.fromTo($$('.jx-rr .flow i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.3, delay: .9, stagger: .2, ease: 'expo.out' }); });
  },
};

/* ============ 11. Pronóstico ============ */
const VARS = [['team', 'Clientes nuevos de la campaña', ['645', '860', '1,135'], 'Embudo por sucursal; rango del presupuesto'], ['coin', 'Ticket promedio', ['−5%', 'igual', '+5%'], 'En 2026 varió hasta 8% de un mes a otro'], ['loop', 'Regresan en 30 días, de cada 100 (SJ y Sat)', ['7.5 y 10', '10 y 14', '15 y 20'], 'Hoy 5 y 7; la meta es duplicarlo'], ['chat', 'Llegan recomendados, de cada 100', ['10', '20', '30'], 'Encuesta en mesa: 20 de cada 100']];
const j11 = {
  ch: CH.f, mode: '2d', title: 'Cómo se verían estos datos mes a mes', data: ['Regreso_Mes_a_Mes'],
  src: 'Cálculo mes a mes por sucursal: comensales de la campaña (embudo de febrero a abril, 390 en San Jerónimo y 470 en Satélite, y los que siguen llegando después) más sus regresos, con la curva de regreso de los clientes nuevos de 2026 en OpenTable, por lo que aporta cada persona. Se compara contra el gasto de cada sucursal sin IVA. Recomendaciones: encuesta en mesa. Ticket: venta por persona mensual de 2026. Proyección, no fechas garantizadas.',
  steps: [
    { note: 'Así armamos el pronóstico: combinamos la gente que trae el embudo, cuánto gasta, cuántos regresan y cuántos llegan recomendados, con datos de 2026 de Asadito y del mercado. Cada escenario mueve esas cuatro palancas.' },
    { note: 'Y esta es la curva: lo que van dejando esas personas mes a mes contra lo que cuesta el plan. En el escenario base, las dos sucursales se pagan en abril. En el bajo, San Jerónimo en mayo y Satélite en septiembre.' },
  ],
  build() {
    let s = 'sj';
    const p = tpl(page('jt jx-fc'), `<div class="jt-hd"><h1 class="rv">Cómo se verían estos datos mes a mes</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-fc-g">
        <div class="vars rv"><div class="vh"><span></span><span class="baja">Baja</span><span class="base">Base</span><span class="alta">Alta</span></div>
          ${VARS.map(([k, n, v, w]) => `<div class="vr"><span class="nm">${ic(k)}<span><b>${n}</b><small>${w}</small></span></span>${v.map((x, i) => `<span class="${['baja', 'base', 'alta'][i]}">${x}</span>`).join('')}</div>`).join('')}
          ${SIN()}</div>
        <div class="chart rv"><svg class="jx-cv"></svg><div class="kk">${['baja', 'base', 'alta'].map(k => `<span class="${k}" data-k="${k}"><i></i><b>${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</b><em data-pay></em></span>`).join('')}</div></div>
      </div>
      ${BUB('Operaciones', 'la curva baja es la que pasa si la gente no vuelve: cada segunda visita registrada nos mueve hacia la base.')}`);
    const S0 = $('.jx-cv', p); let tl = null;
    const draw = animate => {
      tl && tl.kill(); S0.innerHTML = '';
      const W = S0.clientWidth || 700, Hh = S0.clientHeight || 360; S0.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
      const n = 11, pl = 64, pr = 14, pt = 16, pb = 34, inv = S[s].invS, ms = { baja: model(s, 'baja'), base: model(s, 'base'), alta: model(s, 'alta') };
      const raw = Math.max(inv * 1.4, ms.alta.cumv[n - 1]), stp = [50e3, 100e3, 150e3, 200e3, 250e3].find(x => raw / 4 <= x) || 250e3, ymax = stp * 4;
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
        const m = ms[k].pay; $(`[data-k="${k}"] [data-pay]`, p).textContent = m >= 0 ? `se paga en ${MESL[m]}` : 'no se paga en 2027';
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
    return { el: p, enter(k) { s = 'sj'; done = false; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); popBub(p); draw(false); set(k); }, step(k) { set(k); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ 12. Camino a 3,000 en 2027 ============ */
const PART = [['campana', 'Gente de la campaña', C.az], ['regreso', 'Más gente que vuelve', '#7C8CCB'], ['mant', 'Seguir con lo que funcionó', '#B9C3EC'], ['ops', 'Cambios de oferta y horario', C.cb]];
const j12 = {
  ch: CH.f, mode: '2d', title: 'Y el camino a 3,000 comensales al mes en 2027',
  src: 'Personas más al día por fuente, escenario base: gente de la campaña y sus regresos; mejora del regreso de los 504 y 582 clientes nuevos que ya llegan cada mes (de 5 y 7 a 10 y 14 de cada 100); seguir después de mayo con el presupuesto anual de la marca (unas 3 personas más al día, Excel de sucursales); cambios de oferta y horario que suben poco a poco hasta octubre. Meta = (3,000 − comensales de hoy) ÷ 30.',
  steps: [{ note: 'Para llegar a 3,000 el próximo año, cada fuente aporta una parte. La campaña abre la puerta, el regreso la sostiene, y lo que más pesa son los cambios de oferta y horario: unas 28 personas más al día en San Jerónimo y 21 en Satélite para octubre. Con eso, en el escenario base, Satélite llega en noviembre de 2027 y San Jerónimo en diciembre.' }],
  build() {
    let s = 'sj';
    const p = tpl(page('jt jx-road'), `<div class="jt-hd"><h1 class="rv">Y el camino a 3,000 comensales al mes en 2027</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      <div class="jx-road-g">
        <div class="chart rv"><svg class="jx-st"></svg><div class="lg">${PART.map(([k, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div></div>
        <aside class="sum rv"><div><b data-hit></b><span>llegamos a 3,000 en el escenario base</span></div><div class="ops"><b data-ops></b><span>personas más al día que tienen que sumar los cambios de oferta y horario para octubre</span></div><div class="sc" data-sc></div></aside>
      </div>
      ${BUB('Operaciones', 'la mayor parte del camino es de oferta y horario: eso vemos en la siguiente lámina.')}`);
    const S0 = $('.jx-st', p);
    const draw = animate => {
      S0.innerHTML = ''; const W = S0.clientWidth || 700, Hh = S0.clientHeight || 340; S0.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
      const n = 11, pl = 40, pr = 10, pt = 14, pb = 30, md = model(s, 'base'), meta = S[s].meta, ymax = 50;
      const bw = (W - pl - pr) / n * .62, X = i => pl + (W - pl - pr) * (i + .5) / n, Y = v => pt + (Hh - pt - pb) * (1 - v / ymax);
      for (let g = 0; g <= 5; g++) { svg('line', { x1: pl, x2: W - pr, y1: Y(g * 10), y2: Y(g * 10), class: 'gl' }, S0); svg('text', { x: pl - 6, y: Y(g * 10) + 4, 'text-anchor': 'end', class: 'yl' }, S0).textContent = g * 10; }
      const bars = [];
      for (let m = 0; m < n; m++) { let y0 = 0; PART.forEach(([k, , c]) => { const v = md.comp[k][m] / 30; const r = svg('rect', { x: X(m) - bw / 2, y: Y(y0 + v), width: bw, height: Math.max(0, Y(y0) - Y(y0 + v)), fill: c }, S0); r._y = Y(y0 + v); r._h = Math.max(0, Y(y0) - Y(y0 + v)); r._b = Y(0); r._m = m; bars.push(r); y0 += v; }); svg('text', { x: X(m), y: Hh - 10, 'text-anchor': 'middle', class: 'xl' }, S0).textContent = MES[m]; }
      svg('line', { x1: pl, x2: W - pr, y1: Y(meta), y2: Y(meta), class: 'meta' }, S0);
      svg('text', { x: pl + 6, y: Y(meta) - 7, class: 'metat' }, S0).textContent = `Meta: +${meta} al día`;
      const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
      $('[data-hit]', p).textContent = md.hit >= 0 ? cap(MESL[md.hit]) + (md.hit < 11 ? ' de 2027' : '') : 'Después de 2027';
      $('[data-ops]', p).textContent = '+' + OPS[s];
      const ba = model(s, 'baja').hit, al = model(s, 'alta').hit;
      $('[data-sc]', p).innerHTML = `<span><i class="baja"></i>Baja: ${ba >= 0 && ba < 11 ? MESL[ba] : 'después de 2027'}</span><span><i class="alta"></i>Alta: ${al >= 0 ? MESL[al] : 'después de 2027'}</span>`;
      if (animate && !REDUCE) bars.forEach(r => gsap.fromTo(r, { attr: { y: r._b, height: 0 } }, { attr: { y: r._y, height: r._h }, duration: .9, delay: .2 + r._m * .07, ease: 'expo.out' }));
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); draw(true); });
    return { el: p, enter() { s = 'sj'; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x.dataset.s === 'sj')); reveal(p, .1); popBub(p); draw(true); } };
  },
};

/* ============ 13. Cambios que tocan a operación ============ */
const OPX = [
  ['tag', 'Una promoción de primera visita', 'El encargo: ayudarnos a diseñar una oferta tan atractiva que alguien venga por primera vez, pruebe la calidad de Asadito y quiera regresar. Es inversión de adquisición: el precio cubre lo que cuesta atender esa visita.', 'Piso del precio: lo que cuesta la comida de una persona, <b>$142</b> en SJ y <b>$196</b> en Satélite, sin IVA.', 'Chili\u2019s gana con $199 a la vista; «pagas poco y comes bien» (Roberto)'],
  ['clock', 'Comer en una hora', 'Un circuito para oficina: primer plato en menos de 10 minutos y la cuenta sin esperar.', 'La mesa de dos se queda <b>107 min</b> en SJ y <b>85</b> en Satélite de lunes a jueves.', 'Tres competidores sirven el primer plato en menos de 10 minutos'],
  ['heart', 'Invitar a volver, siempre', 'Ofrecer la tarjeta en cada mesa y registrar la segunda visita.', 'Hoy regresan <b>5 y 7</b> de cada 100; la meta es 10 y 14.', '9 de 10 competidores no invitaron a volver; «Yo quiero esa tarjetita» (Vero)'],
  ['plate', 'Porción contra precio', 'Que el plato se vea completo con acompañamientos, sin subir el costo.', 'Porción chica para el precio aparece en las opiniones bajas de Google.', '6 de 10 visitas: porción generosa en la competencia'],
  ['music', 'Música para platicar', 'Mantener el volumen bajo y cuidar la sobremesa: es ventaja contra la competencia.', 'En Satélite, opiniones bajas mencionan música alta.', '«la música la tratan de mantener bajita para que las personas platiquen» (Manu)'],
  ['star', 'Pedir reseña y fotos', 'Al cerrar la cuenta, invitar a calificar en Google y subir fotos reales.', 'Google: <b>4.8</b> en SJ y <b>4.7</b> en Satélite.', '«4 cachitos... mi último empujón» (Manu); ningún competidor lo pidió'],
];
const j13 = {
  ch: CH.g, mode: '2d', title: 'Lo que tiene impacto directo en operación',
  src: 'Costo de la comida por persona: ticket sin IVA por el costo de alimentos y bebidas de noviembre (SJ $590 × 24.15%; Satélite $543 × 36.14%). Estancia de mesas: SevenRooms, lunes a jueves. Regreso: SevenRooms (cifra oficial). Opiniones: Google y voz del cliente. Competencia: cuestionario de las visitas. Citas: focus group del 17 de diciembre.',
  steps: [{ note: 'Todo lo anterior se conecta aquí. Estas son las acciones del plan que tocan a operación, cada una con su porqué. La más importante es un encargo: ayudarnos a diseñar una promoción de primera visita tan atractiva que alguien venga, pruebe la calidad de Asadito y quiera regresar. La tratamos como inversión de adquisición, con un precio que cubra el costo de atender esa primera visita.' }],
  build() {
    const p = tpl(page('jt jx-ops'), `<h1 class="rv">Lo que tiene impacto directo en operación</h1>
      <div class="jx-ops-g">${OPX.map(([k, t, d, dato, ev], i) => `<article class="rv ${i === 0 ? 'hero' : ''}"><span class="ico">${ic(k)}</span><b>${t}</b><p>${d}</p><div class="dt">${ic('chart')}<span>${dato}</span></div><div class="ev">${ic('chat')}<span>${ev}</span></div></article>`).join('')}</div>`);
    return enterStd(p);
  },
};

/* ============ 14. Qué nos dice cada herramienta ============ */
const TOOLS = [
  ['ElCheff', 'Satélite', 'Hora de apertura y cierre de cada mesa, personas, ticket y platillos. Los códigos de cada promoción.', ['Conversión']],
  ['Simphony', 'San Jerónimo', 'Descuentos con nombre: cuántas veces se canjeó cada código y por cuánto.', ['Conversión']],
  ['SevenRooms', 'Las dos', 'Perfil de cada cliente, de qué medio llegó, cada cuánto vuelve y encuesta después de la visita.', ['Conversión', 'Fidelización']],
  ['OpenTable', 'Las dos', 'Reservas y comensales; regreso mes a mes y opiniones de Google y TripAdvisor.', ['Conversión', 'Fidelización']],
  ['Uber Eats', 'San Jerónimo', 'Su propio funnel: de cada 100 que ven la tienda, 6 abren el menú; de esos, 8 piden. Etiquetas como «no vale lo que cuesta».', ['Interés', 'Conversión']],
  ['Google Business Profile', 'Las dos', 'Vistas, palabras que buscaron, rutas pedidas y llamadas por día y hora.', ['Visibilidad', 'Interés']],
  ['Meta Business Suite', 'Las dos', 'Alcance, clics, mensajes y registros de cada anuncio.', ['Visibilidad', 'Leads']],
  ['Luyoa', 'Las dos', 'Sellos en el Wallet: frecuencia exacta de cada socio sin depender del mesero.', ['Fidelización']],
  ['Encuesta en mesa', 'Las dos', '¿Cómo supieron de nosotros? La pregunta que une todo lo anterior.', ['Conversión']],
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
      <div class="jx-tg">${TOOLS.map(([n, w, d, ss]) => `<article class="rv" data-s="${ss.join('|')}"><div class="hd"><b>${n}</b><small>${w}</small></div><p>${d}</p><div class="tg">${ss.map(x => `<span>${x}</span>`).join('')}</div></article>`).join('')}</div>
      ${BUB('Sistemas', 'conectar SevenRooms con Simphony para saber qué pide cada cliente, y crear los códigos de cada medio antes del 1 de febrero.')}`);
    const draw = () => { $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', b.dataset.s === (st || ''))); $$('.jx-tg article', p).forEach(e => e.classList.toggle('dim', !!st && !e.dataset.s.split('|').includes(st))); };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { st = b.dataset.s || null; draw(); });
    return enterStd(p, () => { st = null; draw(); });
  },
};

/* ============ 15. Propuestas por área ============ */
const AREAS = [
  ['store', 'Operaciones y piso', ['Diseñar con Marketing la promoción de primera visita', 'Invitar a volver y ofrecer la tarjeta en cada mesa', 'Capturar el código y el origen de cada mesa', 'Circuito de comida en una hora']],
  ['pot', 'Cocina', ['Porción que se vea completa sin subir el costo', 'Revisar la receta del menú ejecutivo en Satélite']],
  ['chat', 'Marketing', ['Pedir reseña y fotos reales en Google', 'Dar seguimiento a cada lead y a la segunda visita', 'Revisar el tablero cada 2 semanas']],
  ['hand', 'PR y B2B', ['Convenios con las oficinas cercanas, cada una con su código']],
  ['gear', 'Sistemas', ['Códigos por medio en Simphony y ElCheff', 'Conectar SevenRooms con la caja']],
  ['coin', 'Finanzas', ['Validar el costo de alimentos por sucursal', 'Revisar la reserva en el día 45']],
];
const j15 = {
  ch: CH.h, mode: '2d', title: 'Así se reparten las propuestas',
  steps: [{ note: 'En resumen, así se reparten las propuestas que fuimos viendo, por área. Ninguna es nueva: cada una salió de un dato de las láminas anteriores. Conversemos.' }],
  build() {
    const p = tpl(page('jt jx-sum'), `<h1 class="rv">Así se reparten las propuestas</h1>
      <div class="jx-sum-g">${AREAS.map(([k, a, ls]) => `<article class="rv"><div class="hd"><span class="ico">${ic(k)}</span><b>${a}</b></div><ul>${ls.map(l => `<li>${l}</li>`).join('')}</ul></article>`).join('')}</div>
      <p class="rv jt-conv">Conversemos.</p>
      <nav class="jt-quiet rv"><a href="?anexo#m1">Anexo</a><button class="jt-lockb" aria-label="Respaldo">${ic('lock')}</button></nav>`);
    $('.jt-lockb', p).onclick = e => { e.stopPropagation(); window.__respaldo && window.__respaldo(); };
    return { el: p, enter() { reveal(p, .1); } };
  },
};

export const JUNTA = [j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12, j13, j14, j15];
JUNTA.forEach((s, i) => { s.n = i + 1; s.part = s.ch; });
export const JUNTA_PARTS = [...new Set(JUNTA.map(s => s.ch))];
export const MODEL = model;
