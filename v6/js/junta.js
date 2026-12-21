/* Ruta de la junta del 22 de diciembre de 2026: 30 minutos.
   Orden acordado: recap, resultados cualitativos, presupuesto reajustado, funnel, margen y curva,
   recomendaciones operativas, medición y quién aporta qué. Las 77 láminas de la v6 quedan como anexo (?anexo).
   Cifras: presupuesto «Plan a la vista» reajustado (400,000 con IVA), Excel v16 y minuta del 15-dic.
   Todo en pesos va sin IVA salvo donde se dice. Margen de contribución de trabajo: 35% (minuta, por validar con finanzas). */
import { C, $, $$, page, reveal, show, fmt, REDUCE, svg } from './paper.js';

const tpl = (p, html) => { p.innerHTML = html; return p; };
const money = v => (v < 0 ? '−$' : '$') + fmt(Math.abs(Math.round(v)));
const IVA = 1.16, M = .35;
const TK = { sj: 590.244481084142, sa: 542.660774271536, dos: 565.68132505633 }; // ticket sin IVA abr-oct 2026 (8_Historia)
const CT = { sj: TK.sj * M, sa: TK.sa * M, dos: TK.dos * M };                   // contribución por persona

/* presupuesto reajustado, con IVA. suc: a qué sucursal va (Ruta Godín en SJ; el resto se reparte mitad y mitad) */
const B = [
  { k: 'poster', n: 'Pósters', d: '8,000 piezas en 8 semanas', v: 106720, p: 120, lo: 80, hi: 160, suc: 'sj', ic: 'poster', ev: 'La mitad de los clientes nos conoció al pasar' },
  { k: 'conv', n: 'Convenios, correspondencia y sampling', d: 'Oficinas cercanas', v: 100000, p: 280, lo: 210, hi: 380, suc: 'sj', ic: 'mail', ev: 'El 10% a empresas cercanas sí movió gente: 76 usos' },
  { k: 'google', n: 'Google local', d: 'Maps y Waze', v: 45000, p: 230, lo: 180, hi: 300, suc: 'dos', ic: 'pin', ev: 'Quien pasa y busca tiene que encontrarnos' },
  { k: 'meta', n: 'Meta y remarketing', d: 'Pauta en redes', v: 35000, p: 130, lo: 100, hi: 170, suc: 'dos', ic: 'phone', ev: 'La pauta de 2026 sí trajo gente, poca' },
  { k: 'promo', n: 'Promociones piloto', d: 'Pretextos para entre semana', v: 45000, p: 205, lo: 150, hi: 260, suc: 'dos', ic: 'tag', ev: 'El Menú Ejecutivo vendió 200 en su primer mes en San Jerónimo' },
  { k: 'crm', n: 'CRM y segunda visita', d: 'Que vuelvan', v: 20000, p: 100, lo: 80, hi: 140, suc: 'dos', ic: 'loop', ev: 'De cada 100 nuevos regresan 5 y 7' },
  { k: 'cont', n: 'Producción de contenido', d: 'Para pauta y promociones', v: 10000, p: 0, suc: 'dos', ic: 'camera', ev: 'Incluido en las acciones' },
  { k: 'res', n: 'Reserva', d: 'Se decide en el día 45', v: 30000, p: 0, lo: 100, hi: 170, suc: 'dos', ic: 'lock', ev: 'Solo para ampliar lo que funcione' },
  { k: 'saldo', n: 'Saldo de pósters', d: 'Para ajustar el calendario', v: 8280, p: 0, suc: 'sj', ic: 'cal', ev: '' },
];
const TOTAL = B.reduce((a, b) => a + b.v, 0);                                    // 400,000
const PERS = B.reduce((a, b) => a + b.p, 0);                                     // 1,065
const share = (b, s) => b.suc === s ? 1 : b.suc === 'dos' ? .5 : 0;
const SUC = s => s === 'dos' ? { cost: TOTAL, pers: PERS } : { cost: B.reduce((a, b) => a + b.v * share(b, s), 0), pers: B.reduce((a, b) => a + b.p * share(b, s), 0) };

/* regreso de clientes nuevos por mes después de su primera visita: cohortes de OpenTable, enero a abril de 2026 (Regreso_Mes_a_Mes) */
const RET = [.0331, .0608, .0445, .0311, .0295, .0282, .0229];
const ret = k => k < RET.length ? RET[k] : .0229 * Math.pow(.85, k - 6);
/* curvas: baja = rango bajo del presupuesto y el efecto se apaga en el día 90; base = escenario base, la mitad del efecto se pierde cada mes;
   alta = rango alto más la reserva, el efecto baja 30% al mes y el regreso sube 1.5 veces con lealtad */
const SC = { baja: { f: 800 / 1065, dec: 0, r: .5 }, base: { f: 1, dec: .5, r: 1 }, alta: { f: 1580 / 1065, dec: .7, r: 1.5 } };
function curve(s, sc, H = 18) {
  const { pers } = SUC(s), N = pers * SC[sc].f, p = SC[sc];
  const nw = Array.from({ length: H }, (_, m) => m < 3 ? N / 3 : N / 3 * Math.pow(p.dec, m - 2) * (p.dec ? 1 : 0));
  const vis = Array(H).fill(0);
  nw.forEach((n, m) => { for (let t = m; t < H; t++) vis[t] += (t === m ? n : 0) + n * ret(t - m) * p.r; });
  let c = 0; return vis.map(v => c += v * CT[s]);
}
const MES = ['feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic', 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul'];
const MESL = ['febrero de 2027', 'marzo de 2027', 'abril de 2027', 'mayo de 2027', 'junio de 2027', 'julio de 2027', 'agosto de 2027', 'septiembre de 2027', 'octubre de 2027', 'noviembre de 2027', 'diciembre de 2027', 'enero de 2028', 'febrero de 2028', 'marzo de 2028', 'abril de 2028', 'mayo de 2028', 'junio de 2028', 'julio de 2028'];

/* íconos de trazo */
const I = {
  poster: '<rect x="6" y="2.5" width="12" height="16" rx="1"/><path d="M9 7h6M9 10h6M9 13h3M12 18.5V21.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3.2 6l8.8 7.2L20.8 6"/>',
  pin: '<path d="M12 21.5s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10.5" r="2.4"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  tag: '<path d="M3 12.2V3h9.2l8.8 8.8-9.2 9.2z"/><circle cx="7.6" cy="7.6" r="1.6"/>',
  loop: '<path d="M4 12a8 8 0 0 1 13.8-5.5M20 12a8 8 0 0 1-13.8 5.5"/><path d="M18.3 2.8v4.1h-4.1M5.7 21.2v-4.1h4.1"/>',
  camera: '<path d="M3.5 8h3.4l2-2.7h6.2l2 2.7h3.4v11.5h-17z"/><circle cx="12" cy="13.3" r="3.6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  eye: '<path d="M1.8 12S5.6 5 12 5s10.2 7 10.2 7-3.8 7-10.2 7S1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.6 15.6L21.5 21.5"/>',
  door: '<path d="M5.5 21V3h11v18M3 21h18"/><circle cx="13.5" cy="12" r="1" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20.2s-7.6-4.6-9.1-9.3C1.9 7.6 4.1 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 2.9 0 5.1 2.6 4.1 5.9-1.5 4.7-9.1 9.3-9.1 9.3z"/>',
  id: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.3"/><path d="M5 16c.6-1.6 2-2.4 3.5-2.4S11.4 14.4 12 16M14.5 10h4.5M14.5 13.5h3"/>',
  pen: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5-11 11z"/><path d="M13.5 7l3.5 3.5"/>',
  chat: '<path d="M3.5 4.5h17v11.5h-11l-6 4.5z"/>',
  hand: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5v-5a1.5 1.5 0 0 1 3 0V10M13 9.5V6a1.5 1.5 0 0 1 3 0v6.5M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.6-2.2L3.6 14.9a1.6 1.6 0 0 1 2.4-2.1L7 14"/>',
  flag: '<path d="M5 21.5V3.5M5 4h12l-2.5 4L17 12H5"/>',
  chart: '<path d="M3.5 20.5h17M6.5 17v-5M11 17V8M15.5 17v-7M20 17V5"/>',
  store: '<path d="M3.5 9.5L5 4h14l1.5 5.5M3.5 9.5h17M3.5 9.5c0 1.7 1.3 2.8 2.9 2.8S9.2 11.2 9.2 9.5c0 1.7 1.3 2.8 2.8 2.8s2.8-1.1 2.8-2.8c0 1.7 1.3 2.8 2.9 2.8s2.8-1.1 2.8-2.8M5 12.3V20.5h14v-8.2M10 20.5v-5h4v5"/>',
  pot: '<path d="M4 10.5h16v5.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16zM2 10.5h2M20 10.5h2M9 7.5c-.6-.9.6-1.7 0-2.7M12 7.5c-.6-.9.6-1.7 0-2.7M15 7.5c-.6-.9.6-1.7 0-2.7"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.2 0-2.2-.5-2.7-1.3M12 6.3v11.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  plate: '<circle cx="12.5" cy="13" r="7.5"/><circle cx="12.5" cy="13" r="3.8"/><path d="M2 4.5v5.5M2 7.2h1.6M22.2 4.5v9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  team: '<circle cx="9" cy="7.8" r="3.1"/><circle cx="17.2" cy="9" r="2.5"/><path d="M2.8 20c0-3.6 2.7-6.2 6.2-6.2s6.2 2.6 6.2 6.2M15.4 14.4c3.1 0 5.8 2.2 5.8 5.6"/>',
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg>`;
const SIN = '<span class="jt-iva">Cifras sin IVA</span>';
const SUP = t => `<span class="jt-sup">${t}</span>`;
const CH = { a: 'Dónde estamos', b: 'Lo que escuchamos', c: 'El plan', d: 'Si se paga', e: 'Qué cambiar', f: 'Cómo se mide', g: 'Decisión' };

/* ============ 1. portada ============ */
const j1 = {
  ch: CH.a, mode: '2d', title: 'Plan a la vista 2027: del diagnóstico a la mesa',
  steps: [{ note: 'Treinta minutos. Venimos del diagnóstico; hoy vemos qué escuchamos de los clientes y de la competencia, cómo quedó el presupuesto, cuánta gente trae, cuándo se paga y qué le toca a cada área.' }],
  build() {
    const p = tpl(page('jt jt-port'), `<div class="jt-pt">
        <img class="rv jt-logo" src="../img/logo_azul.webp" alt="Asadito de Mar">
        <h1 class="rv">Del diagnóstico a la mesa</h1>
        <p class="rv lede">Plan a la vista 2027. San Jerónimo y Satélite, del 1 de febrero al 30 de abril.</p>
        <p class="rv jt-k">Grupo Zeru, Marketing. Junta del 22 de diciembre de 2026.</p>
        <ol class="jt-agenda">${['Dónde estamos', 'Lo que escuchamos', 'El plan', 'Cuándo se paga', 'Qué cambiar', 'Cómo se mide'].map((t, i) => `<li class="rv"><span>${i + 1}</span>${t}</li>`).join('')}</ol>
      </div>
      <div class="jt-pv"><div class="ph"><img src="../img/mesa_completa.webp" alt=""></div></div>`);
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      gsap.fromTo($('.jt-pv .ph', p), { clipPath: 'inset(0 0 100% 0 round 22px)' }, { clipPath: 'inset(0 0 0% 0 round 22px)', duration: 1.6, delay: .3, ease: 'power3.inOut' });
      gsap.fromTo($('.jt-pv .ph img', p), { scale: 1.15 }, { scale: 1, duration: 2.6, delay: .3, ease: 'power2.out' });
    } };
  },
};

/* ============ 2. recap en una lámina ============ */
const DIAS = { sj: [30, 43, 51, 53, 75, 100, 106], sa: [28, 35, 39, 46, 70, 126, 128] }; // 8_Historia, abril a octubre
const j2 = {
  ch: CH.a, mode: '2d', title: 'Lo que vimos la última vez', data: ['8_Historia', 'A52:F64'],
  src: 'Excel v16, 8_Historia: personas por día de abril a octubre de 2026 (punto de venta) y regreso de clientes nuevos (SevenRooms). Encuesta en mesa: 167 respuestas al 31-oct.',
  steps: [{ note: 'Una lámina para recordar. La meta es 99 personas por día en cada sucursal. El fin de semana ya llega; de lunes a jueves no. Y de cada 100 clientes nuevos regresan 5 en San Jerónimo y 7 en Satélite. La mitad nos conoce al pasar por enfrente.' }],
  build() {
    const bar = (v, c) => `<i style="--h:${v / 130 * 100}%;--c:${c}"><em>${v}</em></i>`;
    const p = tpl(page('jt jt-recap'), `<h1 class="rv">Lo que vimos la última vez</h1>
      <div class="jt-rc">
        <div class="jt-rc-w rv"><div class="jt-days">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<div><div class="b">${bar(DIAS.sj[i], C.az)}${bar(DIAS.sa[i], C.cb)}</div><span>${d}</span></div>`).join('')}<u style="bottom:${99 / 130 * 100}%"><b>meta 99</b></u></div>
          <p><b>Entre semana no llegamos.</b> De lunes a jueves faltan de 45 a 71 personas por día.</p></div>
        <div class="jt-rc-s">
          <div class="rv"><b class="big2">5 <small>y</small> 7</b><p>de cada 100 clientes nuevos regresan</p></div>
          <div class="rv"><b class="big2">33</b><p>personas por día le faltan a cada sucursal para la meta</p></div>
          <div class="rv"><b class="big2">53%</b><p>nos conoció al pasar por enfrente</p></div>
        </div>
      </div>
      <p class="rv jt-legend"><span class="sj">San Jerónimo</span><span class="sa">Satélite</span></p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.jt-days i', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: 1.1, delay: .5, stagger: .04, ease: 'expo.out' }); } };
  },
};

/* ============ 3 y 4. resultados cualitativos: espacios listos para los hallazgos ============ */
const slot = (what, how) => `<div class="jt-slot rv"><span class="jt-slot-k">Aquí irá</span><b>${what}</b><p>${how}</p></div>`;
const j3 = {
  ch: CH.b, mode: '2d', title: 'Lo que dijeron los clientes',
  src: 'Focus group del 16 y 17 de diciembre por videollamada: grupo Miguel (oficina entre semana), grupo Enrique (familia en fin de semana) y clientes fidelizados (dos o más visitas). Grupos chicos: se cuenta «cuántos de cuántos», no porcentajes.',
  steps: [{ note: 'Lo que dijeron los tres grupos, en sus palabras. Ojo: son grupos chicos; leemos señales, no estadística, y nada se decide solo con esto. Se cruza con las visitas a la competencia y con la supervisión.' }],
  build() {
    const g = (n, who, c) => `<div class="jt-fg rv" style="--c:${c}"><div class="hd"><b>${n}</b><small>${who}</small></div>
      <div class="q ghost">«Cita corta, con sus palabras»</div><div class="q ghost">«Otra cita que se repite»</div>
      <div class="cnt ghost"><span>4 de 6</span> lo dijeron</div></div>`;
    const p = tpl(page('jt jt-fgp'), `<h1 class="rv">Lo que dijeron los clientes</h1>
      <div class="jt-fgg">${g('Miguel', 'Come cerca de la oficina entre semana', C.az)}${g('Enrique', 'Sale en familia el fin de semana', C.cb)}${g('Fidelizados', 'Ya vinieron dos o más veces', '#4E8F5A')}</div>
      ${slot('Tres o cuatro hallazgos por grupo', 'Cada uno con una cita corta y cuántas personas lo dijeron («4 de 6»). Abajo, qué confirma o contradice: opción entre semana y regreso por experiencia.')}
      <div class="jt-sig rv"><span class="tag">Primeras señales</span><span>${ic('music')}Música más baja</span><span>${ic('clock')}Sobremesa más larga</span><small>Seis participantes: es una señal, no una decisión.</small></div>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};
const PLACES = [['El Camarón Guasaveño', 'SJ, comida'], ['Chili\u2019s', 'SJ, comida'], ['Los Arcos', 'SJ, afterwork'], ['Fisher\u2019s House', 'Altavista, afterwork'], ['El Corazón del Mar', 'Nápoles'], ['Barrita de Mar', 'Satélite, fin de semana']];
const j4 = {
  ch: CH.b, mode: '2d', title: 'Lo que vimos en la competencia',
  src: 'Visitas de observación del 15 al 20 de diciembre: seis lugares, cuestionario de 56 preguntas en 7 bloques. Precios de Asadito con IVA, carta de noviembre de 2026.',
  steps: [{ note: 'Seis visitas a la competencia. Asadito contra cada lugar en tiempo, porción, precio, servicio y ambiente. Al final, qué conviene copiar y qué evitar.' }],
  build() {
    const cols = ['Tiempo a la mesa', 'Porción', 'Precio', 'Servicio', 'Ambiente'];
    const p = tpl(page('jt jt-ms'), `<h1 class="rv">Lo que vimos en la competencia</h1>
      <div class="jt-mt rv"><div class="r h"><span></span>${cols.map(c => `<span>${c}</span>`).join('')}</div>
        <div class="r me"><span><b>Asadito</b><small>la referencia</small></span>${cols.map(() => '<i class="dot ghost"></i>').join('')}</div>
        ${PLACES.map(([n, w]) => `<div class="r"><span><b>${n}</b><small>${w}</small></span>${cols.map(() => '<i class="dot ghost"></i>').join('')}</div>`).join('')}</div>
      ${slot('Mejor, igual o peor que Asadito en cada tema', 'Un punto por tema, con el dato del cuestionario (minutos, gramos, pesos). Abajo, dos columnas: qué copiar y qué evitar.')}`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 5. presupuesto reajustado ============ */
const j5 = {
  ch: CH.c, mode: '2d', title: 'El presupuesto reajustado', data: ['Matriz_Acciones'],
  src: 'Presupuesto «Plan a la vista» reajustado: $400,000 con IVA, del 1 de febrero al 30 de abril de 2027. Comensales adicionales en escenario base y rango de planeación del equipo de Marketing. Sin IVA = con IVA ÷ 1.16. La reserva se decide en el día 45.',
  steps: [{ note: 'Así quedan los 400 mil pesos. El espectacular sale y su dinero pasa a pósters y a oficinas. Cada medio está ahí por algo que ya vimos en el diagnóstico. Toquen cualquier barra para ver cuánta gente trae y cuánto cuesta cada persona. La reserva de 30 mil no se gasta hasta el día 45, y solo en lo que funcione.' }],
  build() {
    let iva = 0, sel = 1;
    const max = Math.max(...B.map(b => b.v));
    const p = tpl(page('jt jt-bud'), `<div class="jt-hd"><h1 class="rv">El presupuesto reajustado</h1>
        <div class="jt-chips rv" role="group" aria-label="IVA"><button class="on" data-v="0">Sin IVA</button><button data-v="1">Con IVA</button></div></div>
      <div class="jt-bud-g">
        <div class="jt-bars">${B.map((b, i) => `<button class="jt-bar rv ${b.k === 'res' ? 'res' : ''}" data-i="${i}"><span class="n">${ic(b.ic)}${b.n}</span><span class="t"><i style="--w:${b.v / max * 100}%"></i></span><b data-v></b></button>`).join('')}
          <div class="jt-tot rv"><span>Total</span><b data-tot></b><small>${fmt(PERS)} comensales extra en el escenario base, sin contar la reserva</small></div></div>
        <aside class="jt-det rv" aria-live="polite"></aside>
      </div>`);
    const det = $('.jt-det', p);
    const draw = () => {
      const f = iva ? 1 : 1 / IVA;
      $$('.jt-bar', p).forEach(e => { const b = B[+e.dataset.i]; $('[data-v]', e).textContent = money(b.v * f); e.classList.toggle('on', +e.dataset.i === sel); });
      $('[data-tot]', p).textContent = money(TOTAL * f);
      $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.v === iva));
      const b = B[sel], cpp = b.p ? b.v * f / b.p : 0, sucs = { sj: 'San Jerónimo (Ruta Godín)', dos: 'Las dos sucursales' }[b.suc] || 'San Jerónimo';
      det.innerHTML = `<div class="ico">${ic(b.ic)}</div><b class="nm">${b.n}</b><small>${b.d}. ${sucs}.</small>
        ${b.p ? `<div class="kp"><div><em>${fmt(b.p)}</em><span>comensales extra<br>rango ${b.lo} a ${b.hi}</span></div><div><em>${money(cpp)}</em><span>cuesta cada comensal<br>${iva ? 'con IVA' : 'sin IVA'}</span></div></div>
          <div class="cmp ${cpp <= CT.dos ? 'ok' : ''}"><span>Cada persona deja ${money(CT.dos)} sin IVA</span><i style="--w:${Math.min(100, CT.dos / Math.max(cpp, CT.dos) * 100)}%"></i><i class="c" style="--w:${Math.min(100, cpp / Math.max(cpp, CT.dos) * 100)}%"></i><small>${cpp <= CT.dos ? 'Se paga desde la primera visita' : 'Se paga cuando vuelven'}</small></div>`
        : b.k === 'res' ? `<div class="kp"><div><em>+${b.lo} a ${b.hi}</em><span>comensales si se libera</span></div></div><p class="why">Se libera en el día 45 para el medio que mejor funcione.</p>` : '<p class="why">No trae comensales por sí solo: sostiene a los demás medios.</p>'}
        ${b.ev ? `<p class="why"><span class="tag">Por qué está</span>${b.ev}</p>` : ''}`;
      if (!REDUCE) show($$('.jt-det > *', p), { y: 8, dur: .6, stagger: .04 });
    };
    $$('.jt-bar', p).forEach(e => e.onclick = () => { sel = +e.dataset.i; draw(); });
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { iva = +b.dataset.v; draw(); });
    return { el: p, enter() { iva = 0; sel = 1; draw(); reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.jt-bar .t i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: .5, stagger: .06, ease: 'expo.out' }); } };
  },
};

/* ============ 6. funnel rediseñado ============ */
/* tasas de planeación del equipo de Marketing: de cada X personas que ven o reciben la acción, 1 se sienta */
const RATE = [['Pósters', 'Acciones de calle', 1000, 120], ['Meta y remarketing', 'Meta', 1450, 130], ['Promociones piloto', 'Promociones', 41, 205], ['CRM y segunda visita', 'Lealtad', 14, 100]];
const FUN = [
  ['eye', 'Visibilidad', 'Nos ven', 'Alcance de pósters, Meta y búsquedas en Google'],
  ['search', 'Interés', 'Les da curiosidad', 'Clics, escaneos de QR, rutas y llamadas desde Maps'],
  ['id', 'Leads', 'Dejan su dato', 'Registro en la landing, código descargado o mensaje por WhatsApp'],
  ['door', 'Conversión', 'Se sientan', 'Código capturado en caja y origen anotado en SevenRooms'],
  ['heart', 'Fidelización', 'Vuelven', 'Sellos en Luyoa y segunda visita en SevenRooms'],
];
const j6 = {
  ch: CH.c, mode: '2d', title: 'De que nos vean a que se sienten',
  src: 'Tasas de conversión por canal: estimaciones de planeación del equipo de Marketing. Comensales por medio: presupuesto reajustado, escenario base. Regreso: cohortes de clientes nuevos de enero a abril de 2026 en OpenTable (Excel v16, Regreso_Mes_a_Mes).',
  steps: [
    { note: 'Cinco pasos: nos ven, les da curiosidad, dejan su dato, se sientan y vuelven. En cada paso hay algo que contar y una herramienta que lo cuenta.' },
    { note: 'Y cuánto hay que mover arriba para que llegue alguien abajo. Para 120 comensales de pósters, 120 mil personas tienen que verlos. Para 130 de Meta, unas 190 mil. Con promociones basta con 41 por cada comensal, y con lealtad, 14. Por eso lo que está cerca de la mesa rinde más.' },
  ],
  build() {
    const p = tpl(page('jt jt-fun'), `<h1 class="rv">De que nos vean a que se sienten</h1>
      <div class="jt-fn">${FUN.map(([k, t, q, m], i) => `<div class="st rv" style="--i:${i}"><div class="w"><span class="ico">${ic(k)}</span><b>${t}</b><em>${q}</em></div><small>${m}</small></div>`).join('')}</div>
      <div class="jt-rate" data-later="1"><p class="tag">De cada 50 personas que ven la acción, cuántas se sientan</p>${RATE.map(([n, c, r, pp]) => `<div class="rt"><b>${n}</b><div class="dots" data-r="${r}"></div><span><em>1</em> de cada <em>${fmt(r)}</em></span><small>${fmt(pp)} comensales piden que la vean ${fmt(pp * r)} personas</small></div>`).join('')}</div>`);
    // 50 puntos = 50 personas que ven la acción; en azul, las que se sientan. Si es menos de 1 en 50, ninguno se pinta.
    const dots = () => $$('.dots', p).forEach(d => { const r = +d.dataset.r, n = 50, on = Math.round(n / r); d.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join(''); d.classList.toggle('none', on === 0); });
    const set = k => { const rt = $('.jt-rate', p); rt.classList.toggle('on', k >= 1); p.classList.toggle('two', k >= 1); if (k >= 1 && !REDUCE) { dots(); show($$('.rt', p), { y: 14, stagger: .12 }); } };
    return { el: p, enter(k) { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.jt-fn .w', p), { scaleX: .6, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1, delay: i => .3 + i * .18, ease: 'expo.out' }); dots(); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 7. margen de contribución y punto de equilibrio, por sucursal ============ */
const j7 = {
  ch: CH.d, mode: '2d', title: 'Cuánto deja cada persona y cuántas hacen falta', data: ['Matriz_Supuestos'],
  src: 'Ticket sin IVA de abril a octubre de 2026 (8_Historia). Margen de contribución de trabajo: 35% (minuta del 15-dic: alimentos y bebidas 32%, operación 33%); falta validarlo con los estados financieros. Costo de alimentos de referencia en noviembre: San Jerónimo 24.15%, Satélite 36.14%. Reparto por sucursal: pósters, convenios y saldo de calle a San Jerónimo; lo demás mitad y mitad.',
  steps: [{ note: 'De cada 100 pesos sin IVA, unos 32 se van en alimentos y bebidas y 33 en operación. Quedan 35. Eso deja 207 pesos por persona en San Jerónimo y 190 en Satélite. Con eso, San Jerónimo necesita 1,284 personas extra para pagar lo que le toca del plan y Satélite 420. En 90 días el plan trae 733 y 333: el resto se paga después, cuando la gente vuelve.' }],
  build() {
    const row = s => { const { cost, pers } = SUC(s), need = Math.ceil(cost / IVA / CT[s]), pct = pers / need; const vta = pers * TK[s], inv = cost / IVA;
      return `<div class="jt-be rv ${s}"><div class="hd"><b>${s === 'sj' ? 'San Jerónimo' : 'Satélite'}</b><small>${money(inv)} del plan, sin IVA</small></div>
        <div class="ct"><em>${money(CT[s])}</em><span>deja cada persona<br>(ticket ${money(TK[s])} por 35%)</span></div>
        <div class="tr"><i style="--w:${Math.min(100, pct * 100)}%"></i><u></u></div>
        <div class="nums"><span><em>${fmt(Math.round(pers))}</em> trae el plan en 90 días</span><span><em>${fmt(need)}</em> hacen falta para pagarlo</span></div>
        <p>Por cada peso del plan regresan <b>$${(vta / inv).toFixed(2)}</b> de venta en los 90 días.</p></div>`; };
    const p = tpl(page('jt jt-mg'), `<div class="jt-hd"><h1 class="rv">Cuánto deja cada persona y cuántas hacen falta</h1>${SIN}</div>
      <div class="jt-mg-g">
        <div class="jt-100 rv"><div class="col"><i class="a" style="--h:32%"><span>32 alimentos y bebidas</span></i><i class="b" style="--h:33%"><span>33 operación</span></i><i class="c" style="--h:35%"><span>35 queda</span></i></div><small>De cada $100 sin IVA</small>${SUP('Supuesto de trabajo, por validar con finanzas')}</div>
        <div class="jt-be-g">${row('sj')}${row('sa')}</div>
      </div>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) { gsap.fromTo($$('.jt-100 i', p), { scaleY: 0 }, { scaleY: 1, transformOrigin: 'bottom', duration: .9, delay: i => .4 + i * .3, ease: 'expo.out' }); gsap.fromTo($$('.jt-be .tr i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.6, delay: .9, stagger: .2, ease: 'expo.out' }); } } };
  },
};

/* ============ 8. la curva de recuperación, animada lentamente ============ */
const j8 = {
  ch: CH.d, mode: '2d', title: '¿Cuándo se paga el plan?', data: ['Regreso_Mes_a_Mes'],
  src: 'Contribución acumulada sin IVA: comensales extra por ticket sin IVA por 35%. Baja: rango bajo del presupuesto (800) y el efecto se apaga el 30 de abril. Base: 1,065 y después del día 90 la mitad del efecto se pierde cada mes. Alta: rango alto más la reserva (1,580), el efecto baja 30% al mes y con lealtad regresan 1.5 veces más. Regreso de 2026: cohortes de OpenTable. El mantenimiento después del día 90 sale del presupuesto anual de la marca y su gente no se cuenta aquí. Proyección, no fechas garantizadas.',
  steps: [
    { note: 'La pregunta no es si se paga en 90 días: no se paga. La pregunta es cuándo. La línea punteada es lo que cuesta el plan sin IVA: 344,828 pesos. La curva es lo que va dejando la gente extra, mes a mes, incluida la que vuelve.' },
    { note: 'En el escenario base el plan se paga hacia octubre de 2027. En el alto, con lealtad funcionando y la reserva bien usada, en abril. En el bajo, si todo se apaga el 30 de abril, no se paga: por eso importan el regreso y el mantenimiento. Por sucursal, Satélite se paga mucho antes porque le toca menos inversión.' },
  ],
  build() {
    let s = 'dos';
    const p = tpl(page('jt jt-cv'), `<div class="jt-hd"><h1 class="rv">¿Cuándo se paga el plan?</h1>
        <div class="jt-chips rv" role="group" aria-label="Sucursal"><button class="on" data-s="dos">Las dos</button><button data-s="sj">San Jerónimo</button><button data-s="sa">Satélite</button></div></div>
      ${SIN}<div class="jt-cv-w rv"><svg class="jt-cvs"></svg><div class="jt-cv-lab"></div></div>
      <div class="jt-cv-k">${['baja', 'base', 'alta'].map(k => `<div class="kk ${k}" data-k="${k}"><i></i><b>${{ baja: 'Baja', base: 'Base', alta: 'Alta' }[k]}</b><span data-pay></span></div>`).join('')}</div>`);
    const S = $('.jt-cvs', p), L = $('.jt-cv-lab', p), pl = 70, pr = 20, pt = 20, pb = 44, n = 18;
    let W = 1000, H = 440;
    let tl = null;
    const draw = (animate, slow) => {
      tl && tl.kill(); S.innerHTML = ''; L.innerHTML = '';
      W = S.clientWidth || 1000; H = S.clientHeight || 440; S.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const { cost } = SUC(s), inv = cost / IVA, cs = { baja: curve(s, 'baja'), base: curve(s, 'base'), alta: curve(s, 'alta') };
      const raw = Math.max(inv * 1.35, ...cs.alta) * 1.05, stp = [20e3, 25e3, 50e3, 100e3, 200e3, 250e3].find(x => raw / 4 <= x) || 250e3, ymax = stp * 4, X = i => pl + (W - pl - pr) * i / (n - 1), Y = v => pt + (H - pt - pb) * (1 - v / ymax);
      for (let g = 0; g <= 4; g++) { const v = ymax * g / 4; svg('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'gl' }, S); const t = svg('text', { x: pl - 10, y: Y(v) + 4, 'text-anchor': 'end', class: 'yl' }, S); t.textContent = '$' + fmt(Math.round(v / 1000)) + ' mil'; }
      MES.forEach((m, i) => { const t = svg('text', { x: X(i), y: H - 16, 'text-anchor': 'middle', class: 'xl' + (i === 0 || i === 11 ? ' yr' : '') }, S); t.textContent = i === 0 ? 'feb 27' : i === 11 ? 'ene 28' : m; });
      svg('rect', { x: X(0) - 14, y: pt, width: X(2) - X(0) + 28, height: H - pt - pb, class: 'pil' }, S);
      const pt0 = svg('text', { x: (X(0) + X(2)) / 2, y: pt + 16, 'text-anchor': 'middle', class: 'pilt' }, S); pt0.textContent = 'los 90 días';
      const il = svg('line', { x1: pl, x2: W - pr, y1: Y(inv), y2: Y(inv), class: 'inv' }, S);
      const it = svg('text', { x: X(2) + 24, y: Y(inv) - 10, 'text-anchor': 'start', class: 'invt' }, S); it.textContent = `Lo que cuesta: ${money(inv)}`;
      const paths = {}, pays = {};
      ['baja', 'base', 'alta'].forEach(k => {
        const c = cs[k], d = c.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
        paths[k] = svg('path', { d, class: 'cv ' + k }, S);
        const m = c.findIndex(v => v >= inv); pays[k] = m;
        if (m >= 0) { const prev = m ? c[m - 1] : 0, fr = m ? (inv - prev) / (c[m] - prev) : 1, x = m ? X(m - 1) + (X(m) - X(m - 1)) * fr : X(0);
          const dot = svg('circle', { cx: x, cy: Y(inv), r: 9, class: 'pd ' + k }, S); dot.style.opacity = 0; paths[k]._dot = dot; paths[k]._fr = (m - 1 + fr) / (n - 1); }
        const pay = $(`.kk[data-k="${k}"] [data-pay]`, p); pay.textContent = m >= 0 ? `se paga en ${MESL[m]}` : `en 18 meses llega a ${money(c[n - 1])}`;
      });
      Object.values(paths).forEach(e => { const len = e.getTotalLength(); e.style.strokeDasharray = len; e.style.strokeDashoffset = animate && !REDUCE ? len : 0; if (!animate || REDUCE) e._dot && (e._dot.style.opacity = 1); });
      $$('.kk', p).forEach(e => e.classList.toggle('on', !animate || REDUCE));
      if (!animate || REDUCE) return;
      const dur = slow ? 9 : 3;
      tl = gsap.timeline({ delay: slow ? .8 : .2 });
      tl.fromTo(il, { opacity: 0 }, { opacity: 1, duration: .8 }, 0).fromTo(it, { opacity: 0 }, { opacity: 1, duration: .8 }, .3);
      ['baja', 'base', 'alta'].forEach((k, i) => {
        const e = paths[k]; tl.to(e, { strokeDashoffset: 0, duration: dur, ease: 'none' }, .8 + i * (slow ? .6 : .2));
        if (e._dot) tl.fromTo(e._dot, { opacity: 0, scale: 0, transformOrigin: 'center' }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(2.5)' }, .8 + i * (slow ? .6 : .2) + dur * e._fr);
        tl.add(() => $(`.kk[data-k="${k}"]`, p).classList.add('on'), .8 + i * (slow ? .6 : .2) + dur * (e._fr || 1));
      });
    };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { s = b.dataset.s; $$('.jt-chips button', p).forEach(x => x.classList.toggle('on', x === b)); draw(true, false); });
    let done = false;
    const set = k => { p.classList.toggle('reveal', k >= 1); if (k >= 1 && !done) { done = true; draw(true, true); } };
    return { el: p, enter(k) { s = 'dos'; done = false; reveal(p, .1); draw(false); $$('.cv,.pd', p).forEach(e => e.style.opacity = 0); $$('.kk', p).forEach(e => e.classList.remove('on')); set(k); }, step(k) { set(k); }, leave() { tl && tl.kill(); } };
  },
};

/* ============ 9. recomendaciones operativas ============ */
const REC = [
  ['plate', 'Comida completa de $245 en las dos', 'Oferta', 'Hoy solo existe en Satélite. De lunes a jueves, 30 de cada 100 personas en San Jerónimo y 34 en Satélite ya piden el Menú Ejecutivo.', 'Cocina y finanzas'],
  ['sun', 'Un pretexto para el lunes', 'Oferta', 'Es el día más flojo: 30 personas en San Jerónimo y 28 en Satélite. Lunes de taquiza, con precio por definir.', 'Cocina y operación'],
  ['clock', 'Comer en una hora', 'Horario', 'De lunes a jueves una mesa de dos se queda 107 minutos en San Jerónimo y 85 en Satélite. La oficina tiene una hora.', 'Operación y cocina'],
  ['moon', 'Jueves después de la oficina', 'Horario', 'Desde las 5:30 llegan unas 5 personas en San Jerónimo y 7 en Satélite. Los Arcos, a 236 m, cierra a las 9.', 'Operación y barra'],
  ['coin', 'Porción contra precio', 'Precio', 'Las opiniones bajas hablan de sabor, porción y servicio. Se compara gramaje y precio con la competencia.', 'Cocina'],
  ['music', 'Música baja y sobremesa', 'Ambiente', 'Primera señal del focus group: seis participantes. Se confirma antes de cambiar.', 'Operación'],
];
const j9 = {
  ch: CH.e, mode: '2d', title: 'Lo que proponemos cambiar en la operación',
  src: 'Excel v16: 8_Historia (personas por día y Menú Ejecutivo, abril a octubre de 2026), SevenRooms (estancia de mesas de dos, 28-ago a 31-oct), Noche_Desde_1730 (personas que llegan desde las 5:30 los jueves), Resenas_Temas. Horarios de Los Arcos en Google Maps. Propuestas para discutir con cada área.',
  steps: [{ note: 'La campaña trae a la gente; lo que la hace volver pasa adentro. Seis propuestas para discutir con cada área: oferta, horarios, precio y ambiente. Ninguna se decide hoy; cada una tiene su dato y el área que la revisa.' }],
  build() {
    const p = tpl(page('jt jt-rec'), `<h1 class="rv">Lo que proponemos cambiar en la operación</h1>
      <div class="jt-rec-g">${REC.map(([k, t, ty, d, a]) => `<div class="rc rv"><div class="top"><span class="ico">${ic(k)}</span><span class="ty">${ty}</span></div><b>${t}</b><p>${d}</p><small>${ic('team')}${a}</small></div>`).join('')}</div>
      <div class="jt-slot thin rv"><span class="jt-slot-k">Aquí irá</span><b>Lo que confirman o cambian el focus group y las visitas</b><p>Una marca en cada tarjeta: se confirma, se ajusta o se descarta.</p></div>`);
    return { el: p, enter() { reveal(p, .1); } };
  },
};

/* ============ 10. cómo se mide todo ============ */
/* preguntas que el plan necesita responder; cada una con su herramienta, su estado y los medios a los que sirve */
const ST = { ya: 'Ya lo tenemos', cfg: 'Se configura antes del 1 de febrero', con: 'Falta conectar sistemas' };
const QS = [
  ['eye', '¿Nos vieron?', 'Google Business Profile: vistas en Maps y en búsqueda. Meta: alcance. QR distinto en cada póster.', 'ya', ['poster', 'meta', 'google']],
  ['search', '¿Nos buscaron antes de venir?', 'Google Business Profile: palabras que buscaron, rutas pedidas y llamadas por día y hora.', 'ya', ['google', 'poster']],
  ['door', '¿Qué medio los trajo?', 'Código en caja (Simphony y ElCheff), código por empresa y origen de cada mesa en SevenRooms.', 'cfg', ['conv', 'promo', 'meta', 'poster']],
  ['coin', '¿Cuánto gastó?', 'La caja ya da el ticket. Para ligarlo a cada cliente, SevenRooms conectado a Simphony.', 'con', ['conv', 'promo', 'crm']],
  ['plate', '¿Qué pidió?', 'SevenRooms conectado a la caja guarda lo que pide cada cliente. En Satélite, por confirmar con ElCheff.', 'con', ['promo', 'crm']],
  ['loop', '¿Cada cuánto vuelve?', 'Etiquetas automáticas de SevenRooms por frecuencia y sellos de Luyoa en el Wallet.', 'cfg', ['crm', 'conv']],
  ['chat', '¿Qué no le gustó?', 'Encuesta de SevenRooms después de cada visita, ligada al perfil del cliente.', 'cfg', ['crm']],
  ['heart', '¿Quién dejó de venir?', 'Etiqueta automática de SevenRooms para quien no ha vuelto; recibe la segunda visita.', 'cfg', ['crm']],
];
const MED = [['poster', 'Pósters'], ['conv', 'Convenios'], ['google', 'Google local'], ['meta', 'Meta'], ['promo', 'Promociones'], ['crm', 'CRM']];
const j10 = {
  ch: CH.f, mode: '2d', title: 'Qué nos dice cada herramienta',
  src: 'Herramientas de Asadito: Google Business Profile, Meta Business Suite, SevenRooms, Simphony (San Jerónimo), ElCheff (Satélite) y encuesta en mesa. En contratación: Luyoa. SevenRooms puede conectarse con Simphony para guardar el consumo de cada cliente; con ElCheff falta confirmarlo.',
  steps: [
    { note: 'Para saber si el plan se paga necesitamos ocho respuestas, de que nos vean a que vuelvan. Cada una tiene su herramienta, y casi todas ya las tenemos. Toquen un medio para ver qué preguntas lo miden.' },
    { note: 'Con esas respuestas sabemos cuánta gente trajo cada medio, cuánto deja, cada cuánto vuelve y en qué mes se recupera la inversión. Se revisa cada dos semanas y en el día 45 se decide la reserva.' },
  ],
  build() {
    let med = null;
    const p = tpl(page('jt jt-me'), `<div class="jt-hd"><h1 class="rv">Qué nos dice cada herramienta</h1>
        <div class="jt-chips rv" role="group" aria-label="Medio"><button class="on" data-m="">Todos</button>${MED.map(([k, n]) => `<button data-m="${k}">${n}</button>`).join('')}</div></div>
      <div class="jt-qg">${QS.map(([k, q, t, st, ms], i) => `<div class="qq rv ${st}" data-ms="${ms.join(' ')}"><span class="ico">${ic(k)}</span><b>${q}</b><p>${t}</p><span class="qs">${ST[st]}</span></div>`).join('')}</div>
      <div class="jt-know" data-later="1"><span class="tag">Con estas respuestas sabemos</span>${['Cuánta gente trajo cada medio', 'Cuánto deja cada persona', 'Cada cuánto vuelve', 'En qué mes se paga el plan'].map(t => `<b>${t}</b>`).join('')}</div>
      <div class="jt-cad rv"><div><b>Cada 2 semanas</b><span>revisión del tablero</span></div><div><b>Día 45</b><span>se decide la reserva de $30,000</span></div><div><b>Día 90</b><span>corte para Dirección</span></div></div>`);
    const draw = () => { $$('.jt-chips button', p).forEach(b => b.classList.toggle('on', b.dataset.m === (med || ''))); $$('.qq', p).forEach(e => e.classList.toggle('dim', !!med && !e.dataset.ms.split(' ').includes(med))); };
    $$('.jt-chips button', p).forEach(b => b.onclick = () => { med = b.dataset.m || null; draw(); });
    const set = k => { const kn = $('.jt-know', p), was = kn.classList.contains('on'); kn.classList.toggle('on', k >= 1); if (k >= 1 && !was && !REDUCE) show($$('.jt-know > *', p), { y: 12, stagger: .12 }); };
    return { el: p, enter(k) { med = null; draw(); reveal(p, .1); set(k); }, step(k) { set(k); } };
  },
};

/* ============ 11. quién aporta qué ============ */
const AREAS = [
  ['pen', 'Diseño', 'Pósters, flyers, cartas y piezas de promoción', 'Cada pieza con su QR y su código', 'Escaneos y canjes por pieza'],
  ['chat', 'Community Manager', 'Contenido, pauta y respuesta a mensajes', 'Etiqueta de origen en WhatsApp y UTM en cada liga', 'Mensajes que terminan en visita'],
  ['hand', 'PR y B2B', 'Convenios con oficinas, correspondencia y sampling', 'Código por empresa y lista de convenios', 'Canjes por empresa'],
  ['flag', 'Dirección de Marketing', 'Prioridades, aprobaciones y reserva', 'Decisión cada 2 semanas y en el día 45', 'Avance contra el plan'],
  ['store', 'Gerencia y piso', 'Recibir, sentar y cobrar', 'Cliente y origen de la mesa en SevenRooms, código en caja, invitación a Luyoa', 'Mesas con origen anotado'],
  ['pot', 'Cocina', 'Menús, porción y tiempos', 'Costo de cada receta y tiempo al primer plato', 'Minutos y costo por platillo'],
  ['gear', 'Sistemas', 'Descuentos, etiquetas y conectar SevenRooms con la caja', 'Todo creado antes del 1 de febrero', 'Configuración lista'],
  ['coin', 'Finanzas', 'Margen y costos reales', 'Validar el 35% con los estados financieros', 'Margen confirmado'],
  ['chart', 'Datos', 'Juntar todo en un tablero', 'Tablero cada 2 semanas', 'Reporte a tiempo'],
];
const j11 = {
  ch: CH.f, mode: '2d', title: 'Qué le toca a cada área',
  src: 'Propuesta para acordar en la junta. Sin estos registros no hay forma de saber qué medio trajo a quién.',
  steps: [{ note: 'Esto es lo más importante de la junta. Medir no lo hace una persona: cada área deja un registro. Diseño pone el código en cada pieza, el piso lo anota en caja y en SevenRooms, sistemas lo deja listo antes del 1 de febrero. Si una de estas piezas falla, no sabremos qué funcionó.' }],
  build() {
    const p = tpl(page('jt jt-ar scroll'), `<h1 class="rv">Qué le toca a cada área</h1>
      <div class="jt-ar-h rv"><span></span><span>Hace</span><span>Deja registrado</span><span>Se mide con</span></div>
      <div class="jt-ar-g">${AREAS.map(([k, a, h, r, m]) => `<div class="ar rv"><span class="who"><span class="ico">${ic(k)}</span><b>${a}</b></span><span>${h}</span><span class="rg">${r}</span><span class="m">${m}</span></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p, .1, '.rv'); } };
  },
};

/* ============ 12. la decisión ============ */
const j12 = {
  ch: CH.g, mode: '2d', title: 'Lo que pedimos decidir hoy',
  steps: [{ note: 'Cuatro cosas para salir de aquí con fecha y responsable: aprobar el presupuesto, quién hace cada registro, cuándo revisamos y qué propuestas de operación se platican con cada área.' }],
  build() {
    const p = tpl(page('jt jt-dec'), `<h1 class="rv">Lo que pedimos decidir hoy</h1>
      <ol class="jt-dl">${[['Aprobar los $400,000', 'con la reserva de $30,000 que se decide en el día 45'], ['Un responsable por registro', 'código, QR, origen en SevenRooms y Luyoa, listos antes del 1 de febrero'], ['Revisión cada 2 semanas', 'con el tablero; corte para Dirección en el día 90'], ['Qué se platica con cada área', 'oferta, horarios, precio y ambiente']].map(([a, b], i) => `<li class="rv"><span>${i + 1}</span><b>${a}</b><small>${b}</small></li>`).join('')}</ol>
      <p class="rv jt-conv">Conversemos.</p>
      <nav class="jt-quiet rv"><a href="?anexo#m1">Anexo</a><button class="jt-lockb" aria-label="Respaldo">${ic('lock')}</button></nav>`);
    $('.jt-lockb', p).onclick = e => { e.stopPropagation(); window.__respaldo && window.__respaldo(); };
    return { el: p, enter() { reveal(p, .1); } };
  },
};

export const JUNTA = [j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12];
JUNTA.forEach((s, i) => { s.n = i + 1; s.part = s.ch; });
export const JUNTA_PARTS = [...new Set(JUNTA.map(s => s.ch))];
