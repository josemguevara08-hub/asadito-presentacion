/* Parte V: cómo medimos el plan de medios en los primeros 90 días y cuánto regresa (diapositivas 64 a 83).
   Primero las herramientas, paso por paso (ver, interesarse, dejar su dato, llegar y consumir); después las cuentas.
   Las cifras salen del Excel v16 (v16.js) y de los datos de la app; los ejemplos hipotéticos llevan su etiqueta.
   Todas las cuentas en pesos van sin IVA, con el aviso a la vista; el costo del plan se muestra también con IVA. */
import { D, SJ, SA, C, $, $$, page, reveal, show, fmt, REDUCE } from './paper.js';
import { X } from './v16.js';
const tpl = (p, html) => { p.innerHTML = html; return p; };

/* ---------- datos ---------- */
const BV = D.base_venta;
const TKX = X.ticket.dos;                                                          // $565.68 sin IVA, las dos sucursales, abril a octubre
const TKP = Math.round(TKX);                                                       // 566, para mostrarlo
const M0 = .40;                                                                    // margen base; escenarios de 30 y 50%
const IVA = 1.16;
const PLAN = [['Cartelera y pósters', 'billboard'], ['MUPIs', 'mupi'], ['Meta Ads', 'phone'], ['Contenido y creadores', 'camera'], ['Cartas y photospot', 'menu'], ['BTL, pilotos y CRM', 'mail'], ['Contingencia', 'umbrella']]
  .map(([n, k], i) => [n, X.partidas[i].con, k, X.partidas[i].sin]);               // nombre, con IVA, ícono, sin IVA
const TOTAL = X.plan.con, TOTAL_SIN = X.plan.sin;                                  // $402,000 y $346,552
const be = (cost, tk, m) => Math.ceil(cost / (tk * m));                            // punto de equilibrio en personas
const money = v => (v < 0 ? '−$' : '$') + fmt(Math.abs(Math.round(v)));
const sMoney = v => (v > 0 ? '+' : '') + money(v);
// prende o apaga un elemento que aparece por pasos; al apagarlo se borra lo que dejó la animación
const tog = (e, on) => { const was = e.classList.contains('on'); e.classList.toggle('on', on); if (on && !was && !REDUCE) show(e, { y: 12, dur: .7 }); if (!on) gsap.set(e, { clearProps: 'opacity,transform' }); };
// avisos a la vista: cifras sin IVA, con IVA y ejemplo hipotético
const SIN = '<span class="p5-iva sin">Cifras sin IVA</span>';
const CON = '<span class="p5-iva con">Con IVA</span>';
const HIP = '<span class="p5-hip">Ejemplo hipotético</span>';
const tags = (...t) => `<div class="p5-tags rv">${t.join('')}</div>`;

/* ---------- íconos de trazo, 24 x 24 ---------- */
const I = {
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.8.9 2.8 2.1-1.2 2-2.8 2c-1.2 0-2.2-.5-2.7-1.3M12 6.3v11.4"/>',
  fish: '<path d="M2.5 12c3.2-4.6 9.4-6 14.2-2L21 7v10l-4.3-3c-4.8 4-11 2.6-14.2-2z"/><circle cx="7.3" cy="11" r=".9" fill="currentColor" stroke="none"/>',
  person: '<circle cx="12" cy="7" r="3.6"/><path d="M4.8 21c0-4.2 3.2-7.2 7.2-7.2s7.2 3 7.2 7.2"/>',
  billboard: '<rect x="2.5" y="3.5" width="19" height="10.5" rx="1"/><path d="M8.5 14v7M15.5 14v7M6.5 21h11"/>',
  mupi: '<rect x="7" y="2.5" width="10" height="15.5" rx="1"/><path d="M9.5 6.5h5M9.5 9.5h5M12 18v3M9 21h6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  camera: '<path d="M3.5 8h3.4l2-2.7h6.2l2 2.7h3.4v11.5h-17z"/><circle cx="12" cy="13.3" r="3.6"/>',
  menu: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M9 7.5h6M9 11.5h6M9 15.5h4"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3.2 6l8.8 7.2L20.8 6"/>',
  umbrella: '<path d="M2.5 12a9.5 9.5 0 0 1 19 0z"/><path d="M12 12v7a2 2 0 0 1-4 0M12 2.5v1"/>',
  eye: '<path d="M1.8 12S5.6 5 12 5s10.2 7 10.2 7-3.8 7-10.2 7S1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3.1"/>',
  bulb: '<path d="M9 18h6M10 21h4M7.8 14.2a6.2 6.2 0 1 1 8.4 0c-1 1-1.6 2-1.6 3.3H9.4c0-1.3-.6-2.3-1.6-3.3z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="M15.6 15.6L21.5 21.5"/>',
  door: '<path d="M5.5 21V3h11v18M3 21h18"/><circle cx="13.5" cy="12" r="1" fill="currentColor" stroke="none"/>',
  plate: '<circle cx="12.5" cy="13" r="7.5"/><circle cx="12.5" cy="13" r="3.8"/><path d="M2 4.5v5.5M2 7.2h1.6M22.2 4.5v9"/>',
  loop: '<path d="M4 12a8 8 0 0 1 13.8-5.5M20 12a8 8 0 0 1-13.8 5.5"/><path d="M18.3 2.8v4.1h-4.1M5.7 21.2v-4.1h4.1"/>',
  star: '<path d="M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L3 9.4l6.2-.9z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx=".6"/><rect x="14" y="3" width="7" height="7" rx=".6"/><rect x="3" y="14" width="7" height="7" rx=".6"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20.5h2M20.5 14h.5"/>',
  tag: '<path d="M3 12.2V3h9.2l8.8 8.8-9.2 9.2z"/><circle cx="7.6" cy="7.6" r="1.6"/>',
  foot: '<path d="M8 2.8c2 0 3.1 2.5 3.1 5.6S10 14 8 14 4.9 11.5 4.9 8.4 6 2.8 8 2.8zM7.2 16.2c1.3 0 2.1.9 2.1 2.3s-.9 2.7-2.1 2.7-2.1-1.2-2.1-2.7.8-2.3 2.1-2.3zM16 6.8c2 0 3.1 2.5 3.1 5.6S18 18 16 18s-3.1-2.5-3.1-5.6S14 6.8 16 6.8z"/>',
  money: '<path d="M8.2 6.2h7.6L14.4 3H9.6zM6.7 9.4C4.2 11.9 3.1 15 4.1 18c.6 1.9 2.5 3 4.4 3h7c1.9 0 3.8-1.1 4.4-3 1-3-.1-6.1-2.6-8.6z"/><path d="M14 13.2c-.5-.6-1.2-.9-2-.9-1.1 0-2 .6-2 1.5s.9 1.3 2 1.5 2 .7 2 1.6-.9 1.5-2 1.5c-.9 0-1.6-.4-2-1M12 11.3v7.4"/>',
  heart: '<path d="M12 20.2s-7.6-4.6-9.1-9.3C1.9 7.6 4.1 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 2.9 0 5.1 2.6 4.1 5.9-1.5 4.7-9.1 9.3-9.1 9.3z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.6"/>',
  team: '<circle cx="9" cy="7.8" r="3.1"/><circle cx="17.2" cy="9" r="2.5"/><path d="M2.8 20c0-3.6 2.7-6.2 6.2-6.2s6.2 2.6 6.2 6.2M15.4 14.4c3.1 0 5.8 2.2 5.8 5.6"/>',
  taco: '<path d="M2.5 16.5a9.5 9.5 0 0 1 19 0z"/><path d="M5.5 13.2c1-1 2-.1 3-1s2-.1 3-1 2-.1 3-1 2-.1 3.2.2"/>',
  cake: '<path d="M4 21h16v-8.5H4zM4 16.3c2 1.2 4 1.2 6 0s4-1.2 6 0 3 1 4 0M12 12.5V9M12 6.6c.8 0 1.3-.7 1.3-1.4C13.3 4 12 3 12 3s-1.3 1-1.3 2.2c0 .7.5 1.4 1.3 1.4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
  badge: '<rect x="5" y="6" width="14" height="15.5" rx="2"/><path d="M10 2.5h4v4.5h-4zM9 18h6"/><circle cx="12" cy="12.6" r="2.1"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.2 11a6.8 6.8 0 0 0 13.6 0M12 17.8v3.4M8.8 21.2h6.4"/>',
  bowl: '<path d="M2.8 11.5h18.4a9.2 9.2 0 0 1-18.4 0z"/><path d="M8.5 8.2c-.6-.9.6-1.7 0-2.7M12 8.2c-.6-.9.6-1.7 0-2.7M15.5 8.2c-.6-.9.6-1.7 0-2.7M8 21h8"/>',
  table: '<path d="M2.5 9.5h19M5 9.5V21M19 9.5V21M8 9.5V6.5h8v3"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  chat: '<path d="M3.5 4.5h17v11.5h-11l-6 4.5z"/>',
  plant: '<path d="M12 21v-9.5M12 11.5c0-4-3-6.3-7.3-6.3 0 4.1 3 6.3 7.3 6.3zM12 15c0-3.2 2.6-5.3 6.4-5.3 0 3.2-2.6 5.3-6.4 5.3z"/><path d="M7.5 21h9"/>',
  leaf: '<path d="M12 22c0-5.2-3.6-8.4-8.8-8.4 0 5.2 3.6 8.4 8.8 8.4zM12 22c0-6.2 3.2-10.4 8.8-10.4 0 6.2-3.2 10.4-8.8 10.4z"/>',
  drop: '<path d="M12 3s6.2 6.6 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 9.6 12 3 12 3z"/>',
  scale: '<path d="M12 3.5v16.5M6.5 20h11M4 7.5h16M4 7.5l-2.2 6.2h4.4zM20 7.5l-2.2 6.2h4.4z"/>',
};
// ficha de fórmula: nombre, la fórmula y para qué se usa en proyectos como este
const fn = (name, f, use, attr = '') => { const m = name.match(/^(.*?)\s*\((.+)\)$/); return `<div class="p5-fn" ${attr}><b>${m ? `${m[1]} <em>${m[2]}</em>` : name}</b><span class="f">${f}</span><small>${use}</small></div>`; };
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* ---------- tarjetas de herramienta: qué mide, cómo se calcula, dónde se ve y qué decisión permite ---------- */
const EST = { ya: 'Ya existe', act: 'Por activar', conf: 'Por confirmar', luy: 'Entra con Luyoa' };
const tc = ([name, sigla, est, mide, calc, donde, decide, hoy]) => `<div class="p5-tc rv"><div class="hd"><b>${name}</b>${sigla ? `<em>${sigla}</em>` : ''}<span class="est ${est}">${EST[est]}</span></div>
  <dl><dt>Qué mide</dt><dd>${mide}</dd><dt>Cómo se calcula</dt><dd class="f">${calc}</dd><dt>Dónde se ve</dt><dd>${donde}</dd><dt>Para decidir</dt><dd>${decide}</dd></dl>${hoy ? `<div class="hoy">${hoy}</div>` : ''}</div>`;
const push = list => `<div class="p5-push rv"><span class="tag">Partidas del plan que empujan este paso</span><div>${list.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}</div></div>`;
const toolSlide = ({ title, step, icon, lede, cards, aviso, partidas, note, src, data }) => ({
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title, src, data, steps: [{ note }],
  build() {
    const p = tpl(page('p5 p5-tool scroll'), `<div class="p5-th rv"><div class="ico">${ic(icon)}</div><div><span class="tag">${step}</span><h1>${title}</h1></div></div>
      <p class="rv lede">${lede}</p>
      <div class="p5-tcs">${cards.map(tc).join('')}</div>
      ${aviso ? `<p class="p5-aviso rv">${aviso}</p>` : ''}${push(partidas)}`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($('.p5-th .ico', p), { scale: .4, rotate: -10 }, { scale: 1, rotate: 0, duration: .8, delay: .2, ease: 'back.out(2)' }); } };
  },
});

/* ============ 64: portada de la quinta parte ============ */
const s64 = {
  n: 64, ch: 'Cómo medir cada paso', mode: '2d', title: 'Parte V. Cómo medimos el plan de medios y cuánto regresa',
  steps: [{ note: 'Quinta parte, para el equipo de Marketing. El plan de medios se mide en sus primeros 90 días, del 1 de febrero al 1 de mayo de 2027, y se juzga por lo que regresa. Primero las herramientas: cómo seguimos a una persona desde que nos ve hasta que se sienta a la mesa, paso por paso, con la herramienta de cada paso. Después las cuentas, con los costos reales de receta de ElCheff y las cifras sin IVA.' }],
  build() {
    const p = tpl(page('part p5-part'), `<div class="rv num">V</div><h1 class="rv">Cómo medimos el plan de medios y cuánto regresa</h1>
      <p class="rv lede">Los primeros 90 días, del 1 de febrero al 1 de mayo de 2027. Primero las herramientas: cómo pasamos de que nos vean a que se sienten a la mesa. Después las cuentas, con costos reales de receta y cifras sin IVA.</p>
      <div class="p5-chain" aria-hidden="true"><span>${ic('eye')}<small>nos ven</small></span><i></i><span>${ic('search')}<small>se interesan</small></span><i></i><span>${ic('mail')}<small>dejan su dato</small></span><i></i><span>${ic('door')}<small>llegan</small></span><i></i><span>${ic('plate')}<small>consumen</small></span></div>${tags(SIN)}`);
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      gsap.fromTo($$('.p5-chain span', p), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .9, delay: i => .8 + i * .3, ease: 'back.out(1.8)' });
      gsap.fromTo($$('.p5-chain i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .5, delay: i => 1.05 + i * .3, ease: 'power2.out' });
    } };
  },
};

/* ============ 65: del anuncio a la mesa, cinco pasos ============ */
const PASOS = [
  ['eye', 'Ver', '¿Nos vieron?', 'Impresiones y personas alcanzadas', ['Meta Ads Manager', 'Reporte del proveedor de cartelera', 'Reporte de los creadores'], 'CPM: costo por mil impresiones'],
  ['search', 'Interesarse', '¿Les dio curiosidad?', 'Clics, escaneos de QR y toques en «cómo llegar»', ['Google Analytics 4 con UTM', 'Google Business Profile', 'Un QR distinto por cartel'], 'CPC: costo por clic'],
  ['mail', 'Dejar su dato', '¿Pidieron su código?', 'Registros, códigos guardados y mensajes de WhatsApp', ['Landing con formulario', 'WhatsApp Business', 'Luyoa, cuando entre'], 'CPL: costo por registro'],
  ['door', 'Llegar', '¿Se sentaron por la campaña?', 'Mesas con código, con sello o con respuesta en la mesa', ['Simphony y ElCheff', 'SevenRooms y Luyoa', 'Cuestionario corto en mesa'], 'Costo por visita'],
  ['plate', 'Consumir', '¿Cuánto dejaron?', 'Cuentas pagadas, sin IVA', ['Punto de venta', 'Excel: contribución por persona'], 'CPA y ROAS'],
];
const s65 = {
  n: 65, ch: 'Cómo medir cada paso', mode: '2d', title: 'Del anuncio a la mesa: cinco pasos, cada uno con su medida',
  src: 'Herramientas: Meta Ads, Google Analytics 4, Google Business Profile, SevenRooms, punto de venta (Simphony y ElCheff) y Luyoa, que está en pasos finales de contratación. Flujo del Excel v16, hoja Matriz_Medicion, sección B.',
  steps: [
    { title: 'Los cinco pasos', note: 'Del anuncio a la mesa hay cinco pasos. Que nos vean, que se interesen, que dejen su dato para recibir un código, que lleguen y que consuman. Asadito es más de llegar sin reservar que de reservar, así que el tercer paso no es una reservación: es pedir un código. Y la visita se cuenta cuando la mesa se sienta, no cuando se reserva.' },
    { title: 'Con qué se mide cada paso', note: 'Cada paso tiene su herramienta. Ver: el alcance de Meta, los impactos del proveedor de cartelera y las vistas de los creadores. Interesarse: Google Analytics 4 con UTM, la ficha de Google y un QR distinto por cartel. Dejar el dato: la landing con formulario, WhatsApp y Luyoa cuando entre. Llegar: el código capturado en caja en Simphony y ElCheff, el sello de Luyoa y un cuestionario corto. Consumir: el punto de venta, sin IVA.' },
    { title: 'Cuánto cuesta cada paso', note: 'Y cada paso tiene su costo: el costo por mil impresiones, por clic, por registro, por visita y por canje. En cada paso se queda gente, así que cada uno cuesta más que el anterior. Con eso sabemos en qué paso se pierde la gente y a qué medio le toca empujarlo.' },
  ],
  build() {
    const p = tpl(page('p5 p5-path p5-c5 scroll'), `<h1 class="rv">Del anuncio a la mesa: cinco pasos, cada uno con su medida</h1>${tags(SIN)}
      <div class="p5-pg">${PASOS.map(([k, t, q, c, tools, cost], i) => `<div class="p5-st" style="--i:${i}"><div class="ico">${ic(k)}</div><b>${t}</b><span class="fq">${q}</span><span class="cnt" data-s="1"><small>Contamos</small>${c}</span><ul class="tl">${tools.map(x => `<li>${x}</li>`).join('')}</ul><span class="cost" data-s="2">${cost}</span></div>`).join('')}</div>
      <p class="rv p5-rule">Asadito es más de llegar sin reservar: el tercer paso es pedir un código, no una reservación, y la visita se cuenta cuando se sienta la mesa.</p>
      <div class="p5-fns one p5-q" data-q="2">${fn('Embudo de conversión y su tasa (Conversion funnel, CVR)', 'tasa de cada paso = los que pasan al siguiente ÷ los que llegaron a ese paso', 'Para ver en qué paso se pierde la gente y a qué medio le toca empujarlo.')}</div>`);
    const set = (k, anim) => {
      const tl = $$('.tl', p), was = tl[0].classList.contains('on'); tl.forEach(e => e.classList.toggle('on', k >= 1));
      $$('.cnt', p).forEach(e => e.classList.toggle('on', k >= 1)); $$('.cost', p).forEach(e => e.classList.toggle('on', k >= 2));
      $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q));
      if (anim && k >= 1 && !was && !REDUCE) gsap.fromTo($$('.tl li, .cnt', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, stagger: .035, ease: 'expo.out' });
    };
    return { el: p, enter(k) {
      reveal(p); set(k, true); if (REDUCE) return;
      gsap.fromTo($$('.p5-st', p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, delay: i => .4 + i * .16, ease: 'expo.out' });
      gsap.fromTo($$('.p5-st .ico', p), { scale: .3 }, { scale: 1, duration: .8, delay: i => .45 + i * .16, ease: 'back.out(2)' });
    }, step(k) { set(k, true); } };
  },
};

/* ============ 66 a 70: una lámina por paso ============ */
const sVER = toolSlide({
  title: 'Paso 1, ver: ¿cuánta gente nos vio?', step: 'Primer paso', icon: 'eye',
  lede: 'Medimos si el anuncio llegó, cuánto costó que llegara y si la gente nos recuerda. Es el paso más barato de medir y el que menos prueba ventas.',
  cards: [
    ['Alcance, impresiones y frecuencia', 'Reach, Impressions, Frequency', 'ya', 'A cuántas personas distintas llegó un anuncio y cuántas veces lo vio cada una.', 'impresiones ÷ alcance = frecuencia', 'Meta Ads Manager. El proveedor de cartelera reporta impactos.', 'Si la pauta nos muestra a mucha gente o solo cansa a la misma.'],
    ['Costo por mil impresiones', 'CPM, Cost Per Mille', 'ya', 'Lo que cuesta que nos vean mil veces.', 'gasto ÷ impresiones × 1,000', 'Meta Ads Manager. En cartelera, la cotización del proveedor.', 'A qué medio mover dinero para que vernos cueste menos.', 'Referencia de California Pizza Kitchen, 2023: Meta $25 y Metrobús $4.30 por mil. El dato propio sale de la primera semana.'],
    ['Búsquedas con el nombre de la marca', 'Branded search', 'ya', 'Cuántas personas nos buscan por nombre en Google.', 'búsquedas con el nombre ÷ búsquedas totales del perfil', 'Google Business Profile.', 'Si la cartelera y los creadores hacen que nos busquen.', 'Hoy: 13 de cada 100 búsquedas en San Jerónimo, de junio a noviembre de 2026.'],
    ['Pregunta «¿cómo nos conociste?»', 'How did you hear about us', 'act', 'Por dónde dice la gente que nos conoció, aunque no use un código.', 'respuestas de un medio ÷ respuestas totales', 'SevenRooms, al sentar la mesa, o el cuestionario corto.', 'Qué medio recuerda la gente.', 'Hoy: de 167 encuestados, 53 dicen que al pasar y 4 por un anuncio.'],
  ],
  aviso: 'Ver no es venir. Impresiones, vistas y likes sirven para saber si nos ven, nunca para decir que la campaña funcionó. Esos números se llaman métricas de vanidad.',
  partidas: [['billboard', 'Cartelera y pósters'], ['mupi', 'MUPIs'], ['phone', 'Meta Ads'], ['camera', 'Contenido y creadores']],
  note: 'Primer paso: que nos vean. Se mide con cuatro herramientas. El alcance, las impresiones y la frecuencia, que reporta Meta y el proveedor de cartelera. El costo por mil, para comparar medios con la misma regla; la referencia de 25 pesos en Meta y 4.30 en Metrobús es del plan de California Pizza Kitchen de 2023, así que nuestro dato propio sale de la primera semana. Las búsquedas con el nombre de la marca en Google: hoy 13 de cada 100 en San Jerónimo. Y la pregunta en mesa, que hoy no se registra: de 167 encuestados, 53 dicen que nos vieron al pasar y solo 4 por un anuncio. Ojo: ver no es venir; estos números no prueban ventas.',
  src: 'Encuesta en mesa de la agencia, 167 respuestas del 24 de septiembre al 31 de octubre de 2026. Google Business Profile de San Jerónimo, junio a noviembre de 2026. CPM de referencia: plan de California Pizza Kitchen (2023), en anexos de la Fase 3. Qué partida empuja cada paso: Excel v16, Matriz_Medicion.',
  data: ['6_Voz_del_Cliente'],
});

const sINT = toolSlide({
  title: 'Paso 2, interesarse: ¿les dio curiosidad?', step: 'Segundo paso', icon: 'search',
  lede: 'Aquí la persona hace algo: toca el anuncio, escanea un QR o pide cómo llegar. Es la primera señal real de interés y la primera que se puede ligar a una partida.',
  cards: [
    ['Tasa de clics', 'CTR, Click-Through Rate', 'ya', 'Cuántos de los que vieron el anuncio lo tocaron.', 'clics ÷ impresiones', 'Meta Ads Manager.', 'Qué imagen o texto cambiar primero.'],
    ['Costo por clic', 'CPC, Cost Per Click', 'ya', 'Lo que cuesta cada persona que toca el anuncio.', 'gasto ÷ clics', 'Meta Ads Manager.', 'Si traer curiosos sale caro o barato, y en qué anuncio.'],
    ['Escaneos de QR por cartel, MUPI o carta', 'QR scans', 'act', 'Cuántas personas escanearon el QR de cada cartel.', 'escaneos de un QR ÷ todos los escaneos', 'Generador de QR con UTM y Google Analytics 4.', 'Qué ubicación de cartelera sí detiene a alguien y cuál no vale renovar.', 'Hoy no hay QR en ninguna pieza: arranca en cero.'],
    ['Acciones en la ficha de Google', 'Business Profile actions', 'ya', 'Llamadas, «cómo llegar» y toques al menú desde la ficha de Google.', 'acciones del mes − acciones del mes anterior', 'Google Business Profile.', 'Si quien nos ve ya busca llegar.'],
  ],
  partidas: [['phone', 'Meta Ads'], ['billboard', 'Cartelera y MUPIs, con su QR'], ['camera', 'Creadores, con su enlace'], ['menu', 'Cartas y photospot, con su QR']],
  note: 'Segundo paso: que se interesen. Meta nos da la tasa de clics y el costo por clic, y con eso sabemos qué anuncio cambiar. Los carteles, los MUPIs y las cartas llevan cada uno su QR con UTM, así sabemos cuál detiene a alguien; hoy no hay ningún QR, arranca en cero. Y la ficha de Google nos dice cuántos llaman, piden cómo llegar o abren el menú.',
  src: 'Herramientas: Meta Ads Manager, generador de QR con UTM, Google Analytics 4 y Google Business Profile. Excel v16, Matriz_Medicion, sección B (clic).',
});

const sDAT = toolSlide({
  title: 'Paso 3, dejar su dato: el lead de un restaurante sin reservación', step: 'Tercer paso', icon: 'mail',
  lede: 'En Asadito casi todos llegan sin reservar, así que un lead no es una reserva: es una persona que pide su código. Tres maneras de pedirlo, y las tres cuentan.',
  cards: [
    ['Registro en la landing', 'Lead form', 'act', 'Personas que dejan nombre y contacto para recibir su código.', 'registros ÷ visitas a la landing = tasa de registro', 'Landing con formulario y Google Analytics 4.', 'Si la oferta convence a quien ya llegó a la página.', 'La landing está por construir.'],
    ['Costo por registro', 'CPL, Cost Per Lead', 'act', 'Lo que cuesta cada persona que deja su dato.', 'gasto ÷ registros', 'Meta Ads Manager y la landing.', 'Qué canal consigue contactos más baratos.'],
    ['Código descargado o guardado', 'Coupon saved', 'luy', 'Personas que guardaron su código en el celular o en la Wallet.', 'códigos guardados ÷ registros', 'La landing y, cuando entre, el panel de Luyoa.', 'Si el código es fácil de guardar o se queda en el olvido.', 'Luyoa está en pasos finales de contratación.'],
    ['Mensajes de WhatsApp', 'Conversations started', 'act', 'Personas que escriben para pedir la promoción.', 'conversaciones nuevas con la etiqueta de cada canal', 'WhatsApp Business, con etiqueta de origen.', 'Si hay que contestar más rápido o poner el botón más a la vista.'],
  ],
  aviso: 'Un registro todavía no es una visita: es una persona que quiere venir. Por eso se cuenta aparte.',
  partidas: [['phone', 'Meta Ads'], ['camera', 'Contenido y creadores, con su código'], ['mail', 'BTL, pilotos y CRM, por empresa']],
  note: 'Tercer paso: dejar su dato. Aquí cambia algo importante: Asadito es más de llegar sin reservar, así que un lead no es una reservación. Son tres maneras de pedir el código: registrarse en la landing, guardar el código en el celular o escribir por WhatsApp. De cada una sale su cifra: la tasa de registro, el costo por registro y cuántos códigos se guardan. Luyoa está en pasos finales de contratación, y la landing está por construir.',
  src: 'Definición de lead: decisión de Jose, 15 de diciembre de 2026 (landing, código guardado y WhatsApp). Excel v16, Matriz_Medicion, sección B (registro). Luyoa: propuesta de Grupo Zeru y Luyoa.',
});

const sLLE = toolSlide({
  title: 'Paso 4, llegar: ¿se sentó por la campaña?', step: 'Cuarto paso', icon: 'door',
  lede: 'La visita se cuenta cuando se sienta la mesa, no cuando reserva. Hay cuatro maneras de saber que vino por la campaña, y se usan juntas porque ninguna sola alcanza.',
  cards: [
    ['Código capturado en caja', 'Redemption', 'conf', 'Mesas en las que el mesero captura el código como descuento con referencia.', 'mesas con código ÷ mesas totales del día', 'Simphony en San Jerónimo y ElCheff en Satélite.', 'Cuántas mesas trajo cada canal, hasta por creador o por empresa.', 'Falta confirmar que se pueden crear descuentos en el EMC de Simphony y en ElCheff.'],
    ['Sello Luyoa', 'Loyalty stamp', 'luy', 'La primera visita queda registrada al escanear el sello en la mesa.', 'sellos de primera visita ÷ códigos guardados', 'Panel de Luyoa por sucursal.', 'Quién llegó de verdad y quién regresa.', 'Luyoa propone premios en la visita 1, 3 y 6, pendientes de aprobar.'],
    ['Cuestionario corto en la mesa', 'Intercept survey', 'act', 'Tres preguntas al pagar: cómo nos conociste, qué te hizo venir hoy y cuántos vinieron.', 'respuestas por canal ÷ cuestionarios contestados', 'SevenRooms, o un formulario con QR en la cuenta.', 'Cubre a quien llegó sin código.', 'Hoy ninguna mesa registra su origen.'],
    ['Personas por día contra días sin acción', 'DiD, Difference-in-Differences', 'ya', 'Cuántas personas llegan de más de las que habrían llegado sin la acción.', '(después − antes, con acción) − (después − antes, sin acción)', 'ElCheff y Simphony, por la hora en que se abre la mesa.', 'Si cartelera, MUPIs y cartas movieron gente aunque no dejen código.', 'Hoy: jueves desde las 5:30, 4.7 personas por día en San Jerónimo y 7.3 en Satélite.'],
  ],
  aviso: 'Una mesa cuenta como visita cuando se sienta. La reserva en SevenRooms es solo una de las maneras de llegar.',
  partidas: [['phone', 'Meta Ads'], ['camera', 'Creadores'], ['mail', 'BTL, pilotos y CRM'], ['billboard', 'Cartelera, MUPIs y cartas, por diferencias']],
  note: 'Cuarto paso: llegar, el más importante. Para saber que una mesa vino por la campaña hay cuatro maneras. El código capturado en caja: el mesero lo registra como descuento con referencia en Simphony o ElCheff; falta confirmar que se pueden crear ahí. El sello de Luyoa, que registra la primera visita. Un cuestionario corto al pagar, para quien llegó sin código. Y las personas por día contra los días sin acción, que sirve cuando no hay huella, como en la cartelera. Hoy ninguna mesa registra su origen.',
  src: 'Códigos en Simphony: se crean en la configuración de descuentos del EMC; por confirmar. SevenRooms: la integración con Simphony sigue pendiente, sin fecha. Luyoa: en pasos finales de contratación. Personas desde las 5:30 los jueves: Noche_Desde_1730 del Excel. Excel v16, Matriz_Medicion.',
});

const sCON = toolSlide({
  title: 'Paso 5, consumir: ¿cuánto dejaron y vuelven?', step: 'Quinto paso', icon: 'plate',
  lede: 'Aquí se juzga el plan: lo que pagó cada mesa, lo que le queda al restaurante después de servirla y si la persona regresa. Todo se cuenta sin IVA.',
  cards: [
    ['Cuenta de la mesa con código', 'Ticket', 'ya', 'Lo que pagó esa mesa, sin IVA.', 'venta sin IVA ÷ personas', 'Punto de venta: Simphony y ElCheff.', 'Cuánto dejan los que llegan por campaña contra los demás.', `Hoy: $${fmt(X.ticket.sj)} en San Jerónimo y $${fmt(X.ticket.sa)} en Satélite, por persona y sin IVA.`],
    ['Contribución por persona', 'Contribution per cover', 'ya', 'Lo que queda de cada cuenta después de lo que cuesta servirla.', `ticket sin IVA × margen = $${TKP} × 40% = $${Math.round(TKX * M0)}`, 'Excel v16 y costo de receta de ElCheff.', 'Si cada persona extra deja más de lo que costó traerla.', 'El margen real queda entre 40% y 69%; se usa 40% como base.'],
    ['Regreso de clientes nuevos', 'Retention, cohortes', 'ya', 'De cada 100 clientes nuevos, cuántos vuelven.', 'clientes nuevos que volvieron ÷ clientes nuevos', 'SevenRooms y, cuando entre, Luyoa.', 'Si la primera visita convence.', 'Hoy: 5 y 7 de cada 100. Meta al día 90: 10 y 14. Se lee desde el 31 de marzo.'],
    ['Calificación y reseñas', 'Rating, NPS', 'ya', 'Cómo salió la gente y si lo cuenta.', 'promedio de estrellas; reseñas nuevas por mes', 'Google Business Profile y una pregunta del 0 al 10 en el cuestionario.', 'Si quien llega con la campaña sale contento.', `Hoy: ${D.google[SJ].calif} y ${D.google[SA].calif} en Google.`],
  ],
  aviso: 'El valor de vida del cliente (CLV) no se mide en 90 días: es una proyección y va al final de esta parte.',
  partidas: [['phone', 'Meta Ads'], ['camera', 'Creadores'], ['mail', 'BTL, pilotos y CRM'], ['menu', 'Cartas y photospot, por reseñas']],
  note: 'Quinto paso: consumir. Aquí se juzga el plan. La cuenta de la mesa con código, sin IVA. La contribución por persona: ticket sin IVA por margen; con 40%, unos 226 pesos. El regreso de los clientes nuevos: hoy 5 y 7 de cada 100, la meta al día 90 es 10 y 14, y se empieza a leer el 31 de marzo. Y la calificación y las reseñas de Google. El valor de vida del cliente no se mide en 90 días, es una proyección, y va al final.',
  src: 'Ticket: 8_Historia, abril a octubre de 2026, sin IVA. Regreso: 8_Historia y SevenRooms. Calificaciones: Google Business Profile. Margen: Matriz_Supuestos del Excel v16.',
  data: ['3_Regreso'],
});

/* ============ 71: el costo de cada paso, con Meta Ads de ejemplo ============ */
const MET = { gasto: PLAN[2][3], cpm: 25, need: X.partidas[2].p40s, needCon: X.partidas[2].p40,
  esc: [['Bajo', .007, .04, .25], ['Base', .010, .05, .30], ['Alto', .014, .06, .35]] };    // clic, registro y canje: supuestos de trabajo
const sMETA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'El costo de cada paso, con Meta Ads de ejemplo',
  src: `Gasto de Meta Ads sin IVA: $${fmt(MET.gasto)} (Excel v16, Matriz_Acciones). CPM de $25: referencia del plan de California Pizza Kitchen (2023). Las tasas de clic, registro y canje son supuestos de trabajo, sin dato de Asadito; se reemplazan con las reales en cuanto el piloto tenga datos. Personas para pagar Meta: Matriz_Acciones, margen de 40%.`,
  steps: [{ note: `Un ejemplo para ver cuánto cuesta cada paso con Meta Ads. Es hipotético: las tasas no son de Asadito, son supuestos de trabajo para practicar la cuenta, y se reemplazan con las reales cuando el piloto tenga datos. Con los 43 mil pesos de Meta sin IVA: 1.7 millones de impresiones a 25 pesos el millar; si 1 de cada 100 da clic, 17 mil clics; si 5 de cada 100 dejan su dato, 862 registros; y si 30 de cada 100 canjean, 259 canjes a 167 pesos cada uno. Para pagarse, Meta necesita ${MET.need} personas extra con margen de 40%. Cambien el escenario: con tasas bajas no se paga; con las base y las altas sí.` }],
  build() {
    const ct = TKX * M0;
    const calc = ([n, ctr, rg, cj]) => { const imp = MET.gasto / MET.cpm * 1000, cl = imp * ctr, re = cl * rg, ca = re * cj;
      return { imp, cl, re, ca, rows: [
        ['eye', 'Lo ven', imp, 'impresiones', MET.gasto / imp * 1000, 'Costo por mil (CPM, Cost Per Mille)', 'gasto ÷ impresiones × 1,000'],
        ['search', 'Le dan clic', cl, `clics, ${(ctr * 100).toFixed(1).replace(/\.0$/, '')} de cada 100`, MET.gasto / cl, 'Costo por clic (CPC, Cost Per Click)', 'gasto ÷ clics'],
        ['mail', 'Dejan su dato', re, `registros, ${rg * 100} de cada 100 clics`, MET.gasto / re, 'Costo por registro (CPL, Cost Per Lead)', 'gasto ÷ registros'],
        ['table', 'Canjean su código', ca, `canjes, ${cj * 100} de cada 100 registros`, MET.gasto / ca, 'Costo por canje (CPA, Cost Per Acquisition)', 'gasto ÷ canjes en la mesa'],
      ] }; };
    const p = tpl(page('p5 p5-fun scroll'), `<div class="p5-hd"><h1 class="rv">El costo de cada paso, con Meta Ads de ejemplo</h1>
        <div class="p5-chips rv" role="group" aria-label="Escenario de tasas"><span>Tasas</span>${MET.esc.map(([n], i) => `<button class="${n === 'Base' ? 'on' : ''}" data-i="${i}">${n}</button>`).join('')}</div></div>${tags(HIP, SIN)}
      <p class="rv lede p5-rule">Los <b>$${fmt(MET.gasto)}</b> de Meta Ads sin IVA, paso por paso. Las tasas son supuestos de trabajo: se reemplazan con las reales en cuanto el piloto tenga datos.</p>
      <div class="p5-fl"></div>
      <div class="p5-vsr rv"><span class="vs"></span></div>`);
    const fl = $('.p5-fl', p), vs = $('.vs', p);
    const draw = (i, anim) => {
      const r = calc(MET.esc[i]), mx = r.rows[0][2];
      fl.innerHTML = r.rows.map(([k, t, n, u, c, nm, f]) => `<div class="p5-fr"><div class="ico">${ic(k)}</div><div class="bw"><i style="--w:${Math.max(3, Math.pow(n / mx, .32) * 100).toFixed(1)}%"></i><span><b>${fmt(n)}</b> ${u}</span></div><div class="c"><b>$${c < 10 ? c.toFixed(2) : fmt(Math.round(c))}</b><span>cada uno</span></div>${fn(nm, f, '')}</div>`).join('');
      const g = r.ca * ct - MET.gasto, ok = r.ca >= MET.need;
      vs.innerHTML = `Cada canje cuesta <b class="neg">${money(MET.gasto / r.ca)}</b> y deja <b class="pos">${money(ct)}</b>. Para pagarse, Meta necesita <b>${fmt(MET.need)}</b> canjes de personas extra (${fmt(MET.needCon)} si el IVA no se acredita). Con estas tasas salen <b class="${ok ? 'pos' : 'neg'}">${fmt(Math.round(r.ca))}</b>: ${ok ? 'se paga' : 'no se paga'}, ${sMoney(g)}. Si algunos de esos canjes habrían venido de todos modos, hacen falta más.`;
      $$('.p5-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
      if (anim && !REDUCE) gsap.fromTo($$('.p5-fr .bw i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .8, delay: j => .1 + j * .12, ease: 'expo.out' });
    };
    $$('.p5-chips button', p).forEach(b => b.onclick = () => draw(+b.dataset.i, true));
    return { el: p, enter() { draw(1, false); reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-fr .bw i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1, delay: j => .5 + j * .2, ease: 'expo.out' }); } };
  },
};

/* ============ 72: huellas por partida ============ */
const TRACE = [
  [['billboard', 'mupi'], 'Cartelera, pósters y MUPIs', [['qr', 'Un QR distinto en cada pieza'], ['chat', 'Pregunta en mesa: ¿cómo nos conociste?']]],
  [['phone'], 'Meta Ads', [['tag', 'UTM en cada anuncio'], ['loop', 'Landing con registro y código que se canjea en la mesa']]],
  [['camera'], 'Creadores', [['tag', 'Un código propio por creador, capturado en caja']]],
  [['menu'], 'Cartas y photospot', [['camera', 'Fotos etiquetadas y menciones'], ['qr', 'Un QR en la carta']]],
  [['mail'], 'Correspondencia a oficinas', [['qr', 'Un QR por empresa'], ['badge', 'Precio de gafete con código']]],
  [['chat'], 'CRM: WhatsApp y correo', [['team', 'Un grupo de 10 a 20% que no recibe el mensaje']]],
];
const sHUE = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Atribución por canal: cada partida deja una huella',
  src: 'Grupo sin mensaje: práctica de medición de incrementalidad (Olo, Meta y Google). API de conversiones de Meta: desde mayo de 2025 incluye las ventas en tienda. Excel v16, Matriz_Medicion, columna «huella».',
  steps: [{ note: 'Para saber de dónde viene cada persona, cada partida tiene que dejar una huella. La cartelera, los pósters y los MUPIs, un QR distinto en cada pieza y la pregunta en mesa. Meta, UTM en cada anuncio, la landing y el código que se canjea en la mesa. Cada creador, su código propio capturado en caja. Las cartas y el photospot, fotos etiquetadas y un QR en la carta. La correspondencia a oficinas, un QR por empresa y el código del precio de gafete. Y el CRM, un grupo de 10 a 20% que no recibe el mensaje: así sabemos cuántos habrían venido de todos modos. Las huellas dicen quién usó el canal; no dicen quién habría venido sin él. Eso es lo que sigue.' }],
  build() {
    const p = tpl(page('p5 p5-tr scroll'), `<h1 class="rv">Atribución por canal: cada partida deja una huella</h1>
      <div class="p5-tg">${TRACE.map(([ks, n, hs]) => `<div class="p5-t rv"><div class="c">${ks.map(k => ic(k)).join('')}<b>${n}</b></div><div class="f">${ic('foot')}${ic('foot')}${ic('foot')}</div><div class="h">${hs.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}</div></div>`).join('')}</div>
      <div class="p5-fns rv">${fn('Atribución por canal (Channel attribution)', 'visitas con la huella del canal ÷ todas las visitas con huella', 'Para saber qué canal usó cada persona. No dice quién habría venido de todos modos.')}${fn('Etiquetas UTM (UTM, Urchin Tracking Module)', 'utm_source, utm_medium y utm_campaign en cada liga y cada QR', 'Para que Google Analytics 4 sepa de qué anuncio vino cada visita.')}${fn('Prueba con grupo de control (Holdout test)', 'visitas del grupo con mensaje − visitas del grupo sin mensaje', 'Para saber cuántas visitas trajo de verdad el mensaje.')}</div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-t .f svg', p), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .35, delay: i => .7 + i * .1, ease: 'power2.out' }); } };
  },
};

/* ============ 73: cruce de las siete partidas con los cinco pasos ============ */
const CRUZ = [
  ['Impactos del proveedor', 'QR distinto por cartel', 'Landing del QR', 'Pregunta en mesa y diferencias', 'Diferencias, sin ROAS'],
  ['Impactos del proveedor', 'QR distinto por MUPI', 'Landing del QR', 'Pregunta en mesa y diferencias', 'Diferencias, sin ROAS'],
  ['Alcance y CPM', 'Clics, CTR y UTM', 'Registro en la landing (CPL)', 'Código capturado en caja', 'ROAS con canjes'],
  ['Vistas del reporte', 'Clics al enlace del creador', 'Código propio por creador', 'Código capturado en caja', 'CPA por creador'],
  ['Fotos etiquetadas', 'QR en la carta', 'No aplica', 'Cuestionario en mesa', 'Reseñas nuevas y fotos de clientes'],
  ['Correspondencia entregada', 'QR por empresa', 'Registro por empresa o grupo de CRM', 'Código por empresa y sello Luyoa', 'Canjes, regreso y grupo de control'],
];
const sCRUZ = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Las siete partidas contra los cinco pasos: qué mide cada una y dónde',
  src: 'Costos: plan de medios «Plan a la vista 2027», sin IVA si el IVA se acredita; con IVA suman $402,000. Riesgo y huella: Excel v16, Matriz_Acciones, sección B. Herramientas: Matriz_Medicion.',
  steps: [{ note: 'La hoja que junta todo: las siete partidas del plan contra los cinco pasos. En cada cruce, la herramienta que mide ese paso para esa partida. Las que tienen huella directa, Meta, creadores y las oficinas, se pueden medir hasta el ROAS. La cartelera, los MUPIs y las cartas no dejan huella directa: se miden contra los días sin acción y llevan riesgo alto. Y la contingencia es reserva: no se le pide retorno.' }],
  build() {
    const row = (i) => { const [n, , k, sin] = PLAN[i], P = X.partidas[i];
      if (i === 6) return `<div class="r"><span class="pn">${ic(k)}<b>${n}</b><small>${money(sin)}</small></span><span class="res">Reserva: no se le pide retorno.</span></div>`;
      return `<div class="r"><span class="pn">${ic(k)}<b>${n}</b><small>${money(sin)}</small></span>${CRUZ[i].map(c => `<span class="c">${c}</span>`).join('')}<span class="ri ${P.riesgo.toLowerCase()}"><b>${P.atrib}</b>riesgo ${P.riesgo.toLowerCase()}</span></div>`; };
    const p = tpl(page('p5 p5-cz scroll'), `<h1 class="rv">Las siete partidas contra los cinco pasos</h1>${tags(SIN)}
      <div class="p5-czg rv"><div class="r hd"><span></span>${PASOS.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}<span>Qué tanto se rastrea</span></div>${PLAN.map((_, i) => row(i)).join('')}</div>
      <p class="rv p5-rule">Huella directa: se puede llegar hasta el ROAS. Huella indirecta: se mide contra los días sin acción.</p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-czg .r:not(.hd)', p), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .6, delay: i => .5 + i * .1, ease: 'expo.out' }); } };
  },
};

/* ============ 74: cuánto trajo de verdad ============ */
const sDID = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Diferencias en diferencias: ¿cuánto trajo de verdad la campaña?',
  src: 'Método: diferencias en diferencias, contra los días de la semana sin acción y el periodo previo. Las dos plantas son un ejemplo hipotético. Cuaresma 2027: del 10 de febrero al 28 de marzo. Revisiones: línea de tiempo de la Fase 3.',
  steps: [
    { title: 'Las dos plantas', note: 'La pregunta final: cuánto trajo de verdad la campaña. Piensen en dos plantas iguales, en un ejemplo hipotético. A una la regamos: son los días con la acción. A la otra no: los días sin acción. Las dos crecen un poco solas, por ejemplo por la Cuaresma, que en un restaurante de mariscos sí mueve. La que regamos pasa de 10 a 16; la otra, de 10 a 12. Lo que hizo el riego no son 6, son 4: lo que creció una menos lo que creció la otra. Eso se llama diferencias en diferencias.' },
    { title: 'Cuándo lo revisamos', note: 'Y lo revisamos en fechas fijas: arranque el 1 de febrero, revisiones el 2 y el 31 de marzo y cierre el 1 de mayo. La Cuaresma va del 10 de febrero al 28 de marzo y Semana Santa del 21 al 28: esas semanas se comparan siempre contra los días sin acción de la misma semana, nunca solas, porque las dos sucursales arrancan a la vez.' },
  ],
  build() {
    const pl = (cls, h0, h1, lab, water) => `<div class="p5-pl ${cls}"><div class="pot">${water ? `<span class="dr">${ic('drop')}${ic('drop')}</span>` : ''}<div class="stem" style="--h0:${h0};--h1:${h1}">${ic('leaf')}</div></div><b>${lab}</b><span class="nums">10 <i>→</i> <em>${h1}</em></span></div>`;
    const days = [['1 feb', 'Arranca', 0], ['2 mar', 'Revisión', 29], ['31 mar', 'Revisión', 58], ['1 may', 'Cierre', 89]];
    const L = d => (d / 89 * 100).toFixed(2);
    const p = tpl(page('p5 p5-did scroll'), `<h1 class="rv">Diferencias en diferencias: ¿cuánto trajo de verdad la campaña?</h1>${tags(HIP)}
      <div class="p5-dg"><div class="p5-plants rv">${pl('w', 10, 16, 'Con la acción', true)}${pl('n', 10, 12, 'Sin la acción', false)}</div>
        <div class="p5-dx rv"><p class="fx"><b>(16 − 10)</b> − <b>(12 − 10)</b></p><b class="big">4</b><p class="u">es lo que trajo la acción. Lo demás habría pasado igual.</p>${fn('Diferencias en diferencias (DiD, Difference-in-Differences)', '(después − antes, con acción) − (después − antes, sin acción)', 'Para separar lo que hizo una acción de lo que habría pasado igual, como la Cuaresma.')}</div></div>
      <div class="p5-cal p5-q" data-q="1"><div class="tr"><i class="cu" style="left:${L(9)}%;width:${(L(55) - L(9)).toFixed(2)}%"><span>Cuaresma</span></i><i class="ss" style="left:${L(48)}%;width:${(L(55) - L(48)).toFixed(2)}%"><span>Semana Santa</span></i>
        ${days.map(([d, t, x]) => `<u style="left:${L(x)}%"><b>${d}</b><span>${t}</span></u>`).join('')}</div></div>`);
    const grow = () => { if (REDUCE) return; $$('.stem', p).forEach((s, i) => gsap.fromTo(s, { '--g': 0 }, { '--g': 1, duration: 1.8, delay: .6 + i * .2, ease: 'expo.out' })); gsap.fromTo($$('.dr svg', p), { y: -18, opacity: 0 }, { y: 4, opacity: 1, duration: .7, delay: .3, stagger: .25, repeat: 1, ease: 'power1.in' }); };
    const set = k => $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q));
    return { el: p, enter(k) { reveal(p); set(k); grow(); }, step(k) { set(k); } };
  },
};

/* ============ 75: el tablero de 90 días (balanced scorecard) ============ */
const nm = D.regreso;
const BSC = [
  ['money', 'Dinero', '¿La campaña se paga?', [['Personas por semana', 'Punto de venta, cada semana', `hoy ${X.bsc[0][2]} y ${X.bsc[0][3]}; meta ${X.bsc[0][4]} y ${X.bsc[0][5]}`], ['Personas extra para pagar el plan', 'Punto de venta, cada semana', `${fmt(X.plan.p40s)} en 90 días, sin IVA`], ['Peso del plan en la venta', 'Excel v16', `hoy ${(X.plan.peso_s * 100).toFixed(1)}% sin IVA; tope del mercado, 6%`]]],
  ['heart', 'Clientes', '¿Nos eligen y vuelven?', [['Regresan de cada 100 nuevos', 'SevenRooms y Luyoa', `hoy ${X.bsc[2][2]} y ${X.bsc[2][3]}; meta ${X.bsc[2][4]} y ${X.bsc[2][5]}`], ['Calificación en Google', 'Google Business Profile', `hoy ${X.bsc[3][2]} y ${X.bsc[3][3]}; sostenerla`], ['Clientes nuevos al mes', 'SevenRooms', `hoy ${nm[SJ].nuevos_mes.prom} y ${nm[SA].nuevos_mes.prom}`]]],
  ['gear', 'Cómo lo hacemos', '¿Sale el plan como se diseñó?', [['Mesas con origen registrado', 'Código en caja y cuestionario', 'hoy ninguna'], ['Personas por día desde las 5:30, jueves', 'ElCheff y Simphony', `hoy ${X.bsc[4][2].toFixed(1)} y ${X.bsc[4][3].toFixed(1)}`], ['Códigos y QR que funcionan', 'Punto de venta y GA4', 'cada canal con el suyo']]],
  ['team', 'Equipo', '¿El equipo sabe y registra?', [['Meseros que conocen las promociones', 'Visita sorpresa', 'cada 2 semanas'], ['Códigos capturados al sentar la mesa', 'Punto de venta, por turno', 'todas las mesas con código']]],
];
const sBSC = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Balanced Scorecard: el tablero de los 90 días', data: ['8_Historia', 'A52:H120'],
  src: 'Marco: balanced scorecard, Kaplan y Norton (Harvard Business Review, 1992). Base y metas: Excel v16, Matriz_Medicion, sección C; ahí las metas de personas por semana suman las 225 del plan a la base de cada sucursal. Se lee en las revisiones del 2 de marzo, el 31 de marzo y el 1 de mayo.',
  steps: [{ note: 'Para decidir en las revisiones del 2 de marzo, el 31 de marzo y el 1 de mayo, un solo tablero: un balanced scorecard, cuatro ventanas que se miran juntas, como los relojes de un avión. Se lee de abajo hacia arriba. Si el equipo sabe las promociones y captura el código, el plan sale como se diseñó; si sale bien, los clientes nos eligen y vuelven; y si vuelven, llega el dinero. Cada indicador tiene su semáforo: verde, llegamos a la meta; amarillo, ojo; rojo, hay que cambiar algo. Se decide con la tendencia de cuatro semanas, no con una semana roja.' }],
  build() {
    const p = tpl(page('p5 p5-bsc scroll'), `<div class="p5-hd"><h1 class="rv">Balanced Scorecard: el tablero de los 90 días</h1>
        <div class="p5-sem rv"><span><i class="g"></i>llegamos</span><span><i class="y"></i>ojo</span><span><i class="r"></i>hay que cambiar algo</span></div></div>${tags(SIN)}
      <div class="p5-fns one rv">${fn('Balanced Scorecard (BSC, cuadro de mando integral)', 'cuatro vistas: dinero, clientes, cómo lo hacemos y equipo', 'Para seguir una estrategia con pocos indicadores y no ver solo las ventas. Se lee de abajo hacia arriba: si el equipo sabe, el plan sale bien; si sale bien, los clientes vuelven; si vuelven, llega el dinero.')}</div>
      <div class="p5-map">${BSC.map(([k, t, q, kp], i) => `<div class="p5-w" data-i="${i}"><div class="h">${ic(k)}<b>${t}</b><span>${q}</span></div>
        <div class="k">${kp.map(([a, s, v]) => `<div><i class="p5-dot"></i><b>${a}</b><span>${v}</span><small>${s}</small></div>`).join('')}</div></div>`).join('<div class="p5-up" aria-hidden="true"><i></i></div>')}</div>`);
    return { el: p, enter() {
      reveal(p, .1); const w = $$('.p5-w', p).reverse(), u = $$('.p5-up', p).reverse();
      if (REDUCE) return;
      gsap.fromTo(w, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, delay: i => .5 + i * .5, ease: 'expo.out' });
      gsap.fromTo(u, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, transformOrigin: 'bottom', duration: .5, delay: i => .9 + i * .5 });
      gsap.fromTo($$('.p5-dot', p), { backgroundColor: '#fff' }, { backgroundColor: (i) => ['#4E8F5A', '#D9A93B', '#C0563F'][i % 3], duration: .4, delay: i => 2.6 + i * .06, yoyo: true, repeat: 1, repeatDelay: .7 });
    } };
  },
};

/* ============ 76: de cada $100, cuánto queda (con el costo real de receta) ============ */
// $100 con IVA: 13.79 de IVA; de los 86.21 sin IVA, 31.2% son ingredientes (ElCheff) y 40% queda; el resto son otros costos
const ING = X.receta.pct_dos;                                                          // 31.2% de la venta sin IVA
const COINS = [['iva', 14], ['ing', 27], ['otr', 25], ['que', 34]];
const SUB = [...Array(26).fill('fij'), ...Array(4).fill('mkt'), ...Array(4).fill('uti')];  // las 34 de cerca: marketing 3 a 5, utilidad 3 a 4 (Toast)
const MENU = X.receta;                                                                 // Menú Ejecutivo: $115 de receta sobre $250 sin IVA
const sMARGEN = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Margen de contribución: de cada $100, ¿cuánto nos queda?', data: ['8_Historia', 'A52:H81'],
  src: `Costo de receta: ElCheff, costo teórico, de mayo a noviembre de 2026 (Excel v16, Costos_Receta): ${(ING * 100).toFixed(1)}% de la venta sin IVA. Menú Ejecutivo de 4 tiempos en San Jerónimo: $${MENU.menu_costo.toFixed(2)} de receta sobre $250 sin IVA. Los otros costos son un supuesto que cabe en el margen base de 40%. Marketing de 3 a 6% y utilidad neta de 3 a 5% de la venta: Toast (EE. UU.). Ticket sin IVA: 8_Historia, abril a octubre.`,
  steps: [
    { title: 'Lo que paga la mesa', note: 'Empecemos con algo muy simple: cada vez que una mesa paga 100 pesos. Cada moneda es un peso.' },
    { title: 'El IVA', note: 'De esos 100, 14 son IVA. No son nuestros: van al SAT. Por eso todas las cuentas se hacen sin IVA.' },
    { title: 'Los ingredientes', note: `Luego, los ingredientes. Con el costo de receta de ElCheff, de mayo a noviembre, los ingredientes cuestan 31 de cada 100 pesos de la venta sin IVA: aquí, unos 27 de los 100 que paga la mesa. Es casi igual a la mediana de 32% de restaurantes de servicio completo. Un ejemplo real: el Menú Ejecutivo de cuatro tiempos en San Jerónimo cuesta 115 pesos de receta sobre 250 sin IVA: 46%.` },
    { title: 'Lo que queda', note: `Hay otros costos que suben con cada persona: personal extra, comisiones de tarjeta, desechables. Todavía no los tenemos medidos; con un margen base de 40% son unos 25 pesos, y es un supuesto. Lo que queda, 34 de cada 100, es el margen: 40% del precio sin IVA. No es utilidad todavía: con eso se pagan la renta, los sueldos fijos, el marketing y, al final, la utilidad. A eso se le llama margen de contribución. Así, cada persona deja ${TKP} pesos sin IVA por 40%: ${Math.round(TKX * M0)} pesos, la contribución por persona. Si solo restáramos ingredientes, quedaría 69%: es el techo, no la cuenta.` },
    { title: 'Las 34, de cerca', note: 'Y de esas 34 monedas, ¿cuántas se van a marketing en la vida real? En restaurantes, lo típico es de 3 a 6 pesos de cada 100 de venta: entre 3 y 5 de nuestras monedas. La utilidad del dueño suele ser de 3 a 5 de cada 100: otras 3 o 4 monedas. Lo demás, de 25 a 28, paga renta, sueldos fijos y servicios. El plan de Asadito equivale a 5.4% de la venta sin IVA: unas 5 monedas, en la orilla alta. Ojo: para saber si una campaña se paga sí se usan las 34 monedas de cada persona extra, porque una persona extra no sube la renta ni los sueldos fijos.' },
    { title: 'Por qué se mide con las 34', note: `Por qué la campaña se mide con las 34 completas: la renta y los sueldos fijos cuestan lo mismo si vienen 3,000 o 3,100 personas, y eso ya lo pagan los clientes que llegan solos. Así que las 34 monedas de cada persona extra, unos ${Math.round(TKX * M0)} pesos, son dinero nuevo. La campaña se paga si cada persona extra deja más de lo que costó traerla.` },
  ],
  build() {
    const order = COINS.flatMap(([k, n]) => Array(n).fill(k));
    const row = (k, v, t, s = '') => `<div class="p5-lg" data-k="${k}"><i class="${k}"></i><b>$${v}</b><span>${t}${s ? `<small>${s}</small>` : ''}</span></div>`;
    const q = MENU.menu_precio - MENU.menu_costo;
    const p = tpl(page('p5 p5-100'), `<h1 class="rv">Margen de contribución: de cada $100, ¿cuánto nos queda?</h1>${tags(SIN, '<span class="p5-iva real">Costo real de receta, ElCheff</span>')}
      <div class="p5-100g"><div class="p5-coins rv" aria-hidden="true">${order.map((k, i) => `<i data-k="${k}" data-i="${i}"></i>`).join('')}</div>
        <div class="p5-side">
          <div class="p5-lg" data-k="all"><i class="all"></i><b>$100</b><span>lo que paga la mesa</span></div>
          ${row('iva', 14, 'IVA, para el SAT')}${row('ing', 27, 'ingredientes', `real: ${Math.round(ING * 100)} de cada 100 sin IVA, según ElCheff`)}${row('otr', 25, 'otros costos que suben con cada persona', 'supuesto: es lo que cabe en un margen de 40%')}${row('que', 34, 'queda para renta, sueldos fijos, marketing y utilidad', 'margen de 40%. Solo restando ingredientes, quedaría 69%')}
          <div class="p5-fish" data-step="2" data-until="3">${ic('bowl')}<span><b>$250</b> el Menú Ejecutivo sin IVA</span><em>−</em><span><b>$${Math.round(MENU.menu_costo)}</b> de receta</span><em>=</em><span class="r"><b>$${Math.round(q)}</b> quedan, ${Math.round(q / MENU.menu_precio * 100)}%</span></div>
          <div class="p5-near" data-step="4" data-until="4" data-collapse><span class="tag">Las 34 monedas, de cerca</span>
            <div><i class="fij"></i><b>$25 a $28</b><span>renta, sueldos fijos y servicios</span></div>
            <div><i class="mkt"></i><b>$3 a $5</b><span>marketing: lo típico es 3 a 6% de la venta. El plan de Asadito es 5.4% sin IVA, unas $5</span></div>
            <div><i class="uti"></i><b>$3 a $4</b><span>utilidad: lo típico es 3 a 5% de la venta</span></div></div>
          <div class="p5-why" data-step="5" data-collapse><span class="tag">¿Por qué la campaña se mide con las 34 completas?</span>
            <div class="w2"><div><span class="pp">${ic('person')}${ic('person')}${ic('person')}</span><b>Los que ya venían</b><span>sus 34 ya pagan renta, sueldos fijos y utilidad</span></div>
              <div class="x"><span class="pp">${ic('person')}</span><b>Cada persona extra</b><span>la renta y los sueldos no suben: sus 34, unos $${Math.round(TKX * M0)}, son dinero nuevo</span></div></div>
            <p>La campaña se paga si cada persona extra deja más de lo que costó traerla.</p></div>
        </div></div>
      <div class="p5-fns">${fn('Costo del platillo, costeo de receta (Food cost)', 'suma del costo de cada ingrediente de la receta', 'Para fijar precios y vigilar cuánto cuesta servir cada plato. En Asadito sale de ElCheff.', 'data-step="2" data-until="3"')}
        ${fn('Utilidad neta (Net profit margin)', 'lo que queda después de todo ÷ venta', 'Lo que de verdad le queda al dueño. En restaurantes suele ser de 3 a 5 de cada 100.', 'data-step="4" data-until="4" data-collapse')}
        ${fn('Margen de contribución (CM, Contribution Margin)', '(precio sin IVA − costos que suben con cada persona) ÷ precio sin IVA', 'Para saber qué parte de cada venta queda para pagar todo lo demás.', 'data-step="3" data-until="4"')}
        ${fn('Contribución por persona (Contribution per cover)', `ticket sin IVA × margen = $${TKP} × 40% = $${Math.round(TKX * M0)}`, 'Lo que deja cada cliente para pagar lo fijo, el marketing y la utilidad. Una persona extra no sube la renta: por eso su contribución completa se compara con lo que costó traerla.', 'data-step="3" data-until="4"')}</div>`);
    const coins = $$('.p5-coins i', p), lgs = $$('.p5-lg', p);
    let k0 = -1;
    const set = (k, dir) => {
      const keys = ['all', 'iva', 'ing', 'que'], vis = keys.slice(1, k + 1).concat(k >= 3 ? ['otr'] : []);
      coins.forEach(c => c.className = vis.includes(c.dataset.k) ? (k >= 4 && c.dataset.k === 'que' ? SUB[+c.dataset.i - 66] : c.dataset.k) : '');
      lgs.forEach(l => tog(l, l.dataset.k === 'all' || vis.includes(l.dataset.k)));
      $$('[data-step]', p).forEach(e => { const gone = (e.dataset.until && k > +e.dataset.until) || (e.hasAttribute('data-collapse') && k < +e.dataset.step); e.style.display = gone ? 'none' : ''; tog(e, !gone && k >= +e.dataset.step); });
      if (!REDUCE && k > k0) {
        const ch = coins.filter(c => vis.includes(c.dataset.k) && (k === 4 ? c.dataset.k === 'que' : k === 3 ? ['otr', 'que'].includes(c.dataset.k) : c.dataset.k === keys[k]));
        gsap.fromTo(ch, { scale: .2 }, { scale: 1, duration: .5, stagger: .012, ease: 'back.out(2.2)' });
      }
      k0 = k;
    };
    return { el: p, enter(k) { reveal(p); set(k); if (!REDUCE && k === 0) gsap.fromTo(coins, { scale: 0 }, { scale: 1, duration: .5, delay: .3, stagger: { each: .008, from: 'start' }, ease: 'back.out(2)' }); }, step(k, dir) { set(k, dir); } };
  },
};

/* ============ 77: cuántas personas extra paga cada partida ============ */
const MS = [[.30, '30%'], [.40, '40%'], [.50, '50%']];
const sBEP = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Punto de equilibrio por partida', data: ['8_Historia', 'A52:H81'],
  src: `Presupuesto: plan de medios «Plan a la vista 2027», $${fmt(TOTAL)} con IVA; sin IVA, si el IVA se acredita, $${fmt(TOTAL_SIN)}. Ticket sin IVA de las dos sucursales, abril a octubre: $${TKP} (8_Historia). Márgenes de 30, 40 y 50%: escenarios; el techo, solo restando ingredientes, es 69%. Meta del plan: +225 por semana por sucursal, equipo de Marketing. Excel v16, Matriz_Acciones.`,
  steps: [{ note: `El punto de equilibrio de cada partida: cuántas personas extra tienen que llegar para que lo que dejan pague lo que cuesta. Es el costo entre la contribución por persona. Cada punto son 20 personas. Con un margen de 40% y el costo sin IVA, la cartelera necesita ${be(PLAN[0][3], TKX, M0)} personas extra y todo el plan ${fmt(X.plan.p40s)} en 90 días: unas 60 por semana en cada sucursal. El plan del equipo de Marketing busca 225 por semana, así que basta con alrededor de una cuarta parte de la meta. Si el IVA no se acredita, el costo es de 402 mil y hacen falta ${fmt(X.plan.p40c)}. Cambien el margen y el IVA con los botones.` }],
  build() {
    let m0 = M0, iva = 0;
    const p = tpl(page('p5 p5-be scroll'), `<div class="p5-hd"><h1 class="rv">Punto de equilibrio por partida</h1>
        <div class="p5-chips-w rv"><div class="p5-chips" role="group" aria-label="Margen"><span>Margen</span>${MS.map(([m, l]) => `<button class="${m === M0 ? 'on' : ''}" data-m="${m}">${l}</button>`).join('')}</div>
          <div class="p5-chips" role="group" aria-label="IVA del costo"><span>Costo</span><button class="on" data-v="0">Sin IVA</button><button data-v="1">Con IVA</button></div></div></div>${tags('<span class="p5-iva sin" data-ivatag>Cifras sin IVA</span>')}
      <div class="p5-fns one rv">${fn('Punto de equilibrio en personas (BEP, Break-Even Point)', 'costo de la partida ÷ contribución por persona', 'Para saber cuántos clientes extra necesita una inversión para pagarse, antes de aprobarla. Cada punto son 20 personas.')}</div>
      <div class="p5-rows">${PLAN.map(([n, c, k, s]) => `<div class="p5-r rv">${ic(k)}<span class="n">${n}<small data-cost data-c="${c}" data-s="${s}"></small></span><div class="p5-dots" data-c="${c}" data-s="${s}"></div><b class="v" data-c="${c}" data-s="${s}"></b></div>`).join('')}</div>
      <div class="p5-tot rv"><div><span>Todo el plan</span><b class="big-n" data-tot></b><small data-totl>personas extra en 90 días</small></div>
        <div class="p5-vs"><div><i data-w="wk"></i><span><b data-wk></b> por semana en cada sucursal para pagarse</span></div><div><i class="goal" style="--w:100%"></i><span><b>225</b> por semana busca el plan del equipo de Marketing</span></div></div></div>`);
    const cost = e => iva ? +e.dataset.c : +e.dataset.s;
    const draw = (m, anim) => {
      m0 = m;
      $$('.p5-dots', p).forEach(d => { const n = be(cost(d), TKX, m), full = Math.floor(n / 20), part = n % 20;
        d.innerHTML = Array.from({ length: full + (part ? 1 : 0) }, (_, i) => `<i${i === full ? ` style="opacity:${(.25 + .75 * part / 20).toFixed(2)}"` : ''}></i>`).join('');
        if (anim && !REDUCE) gsap.fromTo($$('i', d), { scale: 0 }, { scale: 1, duration: .35, stagger: .012, ease: 'back.out(2)' }); });
      $$('.v', p).forEach(v => v.textContent = fmt(be(cost(v), TKX, m)));
      $$('[data-cost]', p).forEach(e => e.textContent = `$${fmt(cost(e))} ${iva ? 'con IVA' : 'sin IVA'}`);
      const tot = be(iva ? TOTAL : TOTAL_SIN, TKX, m), wk = Math.round(tot / 2 / X.semanas);
      $('[data-tot]', p).textContent = fmt(tot); $('[data-wk]', p).textContent = wk;
      $('[data-totl]', p).textContent = `personas extra en 90 días, con un costo de $${fmt(iva ? TOTAL : TOTAL_SIN)} ${iva ? 'con IVA' : 'sin IVA'}`;
      const tag = $('[data-ivatag]', p); tag.textContent = iva ? 'Costo con IVA' : 'Cifras sin IVA'; tag.className = 'p5-iva ' + (iva ? 'con' : 'sin');
      const bar = $('[data-w="wk"]', p); bar.style.setProperty('--w', (wk / 225 * 100).toFixed(1) + '%');
      if (anim && !REDUCE) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .9, ease: 'expo.out' });
      $$('.p5-chips button[data-m]', p).forEach(b => b.classList.toggle('on', +b.dataset.m === m));
      $$('.p5-chips button[data-v]', p).forEach(b => b.classList.toggle('on', +b.dataset.v === iva));
    };
    $$('.p5-chips button[data-m]', p).forEach(b => b.onclick = () => draw(+b.dataset.m, true));
    $$('.p5-chips button[data-v]', p).forEach(b => b.onclick = () => { iva = +b.dataset.v; draw(m0, true); });
    return { el: p, enter() { iva = 0; draw(M0, false); reveal(p); if (!REDUCE) { gsap.fromTo($$('.p5-dots i', p), { scale: 0 }, { scale: 1, duration: .4, delay: .7, stagger: .006, ease: 'back.out(2)' }); gsap.fromTo($('[data-w="wk"]', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: 1.2, ease: 'expo.out' }); } } };
  },
};

/* ============ 78: cada acción tiene su propia cuenta ============ */
const PR = X.promos;                                                                // 0 comida SJ, 1 comida SA, 2 after SJ, 3 after SA, 4 gafete, 5 festejo, 6 taquiza, 7 open mic
const pp = (sin, d, m, inv = 10000) => Math.ceil(inv / (sin * (m - d)));
const sMODS = [[.30, '30%'], [.40, '40%'], [.50, '50%']];
const sACC = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Punto de equilibrio por acción', data: ['8_Historia', 'A52:H120'],
  src: 'Tickets sin IVA: 8_Historia y extracción de ElCheff del 3 de diciembre (mesas desde las 5:30, lunes a jueves; con IVA son $546 y $530). Menú Ejecutivo $290 y comida completa $245, con IVA, de la carta de noviembre de 2026. Descuento de gafete de 10%: el que ya se probó con empresas cercanas. Mesa de 8: supuesto. Excel v16, Matriz_Acciones, sección C.',
  steps: [{ note: `Cada acción del plan tiene su propia cuenta, porque cambia el ticket. La pregunta es la misma para todas: cuántas personas necesitamos para pagar 10 mil pesos, con margen de 40% y todo sin IVA. La comida completa de 245 con IVA, 211 sin IVA, deja poco por persona: 119 personas en cada sucursal, y en San Jerónimo cubrir lo que gasta menos quien ya pedía el Menú Ejecutivo cuesta 316 personas más. El after office, con el ticket sin IVA de las mesas que abren desde las 5:30: 54 en San Jerónimo y 55 en Satélite. Ojo: los 546 y 530 que se veían antes eran con IVA. El precio de gafete, con 10% de descuento, sube la exigencia de 100 a 134 personas, porque el descuento también lo usa quien ya venía. El festejo godín se cuenta por mesas: seis de ocho personas. La taquiza y el open mic todavía no tienen precio.` }],
  build() {
    const A = m => [
      ['bowl', 'Comida completa', `<span class="sj">$245</span> con IVA, <b>$${Math.round(PR[0].sin)}</b> sin IVA, en las dos sucursales`, `<span class="sj">${pp(PR[0].sin, 0, m)}</span><span class="sa">${pp(PR[1].sin, 0, m)}</span>`, 'personas', `En San Jerónimo es nueva: quien ya pide el Menú Ejecutivo de $290 gastaría menos. Cubrirlo cuesta ${Math.ceil(PR[0].costo_ya / (PR[0].sin * m))} personas extra más.`],
      ['clock', 'After office', `<span class="sj">$${Math.round(PR[2].sin)}</span> y <span class="sa">$${Math.round(PR[3].sin)}</span> por persona sin IVA, mesas desde las 5:30`, `<span class="sj">${pp(PR[2].sin, 0, m)}</span><span class="sa">${pp(PR[3].sin, 0, m)}</span>`, 'personas', 'Se mide con mesas abiertas desde las 5:30, no con venta después de las 6. Con IVA eran $546 y $530.'],
      ['badge', 'Precio de gafete', `10% de descuento sobre el Menú Ejecutivo de <b>$${Math.round(PR[4].sin)}</b> sin IVA`, `<span class="was">${pp(PR[4].sin, 0, m)}</span>${pp(PR[4].sin, PR[4].desc, m)}`, 'personas', `El descuento también lo usa quien ya venía: cuesta $${fmt(PR[4].costo_ya)} en el piloto, y cubrirlo pide ${Math.ceil(PR[4].costo_ya / (PR[4].sin * (m - PR[4].desc)))} personas extra más.`],
      ['cake', 'Festejo godín', `Mesa de 8, <b>$${fmt(PR[5].sin)}</b> sin IVA`, `${Math.ceil(10000 / (PR[5].sin * m))}`, 'mesas', 'Paquete por definir.'],
      ['taco', 'Lunes de taquiza', 'Precio por definir', '?', 'personas', 'Primero probar formato y ticket.'],
      ['mic', 'Open mic', 'El productor vende boletos; Asadito cobra el consumo', '?', 'asistentes', 'Sin renta de sala. Solo cuenta lo que consumen.'],
    ];
    const cards = m => A(m).map(([k, t, tk, n, u, w]) => `<div class="p5-a">${ic(k)}<b class="t">${t}</b><span class="tkt">${tk}</span><div class="n">${n}</div><span class="u">${u} para pagar $10,000</span><p class="w">${w}</p></div>`).join('');
    const p = tpl(page('p5 p5-acc scroll'), `<div class="p5-hd"><h1 class="rv">Punto de equilibrio por acción</h1>
        <div class="p5-chips rv" role="group" aria-label="Margen"><span>Margen</span>${sMODS.map(([m, l]) => `<button class="${m === M0 ? 'on' : ''}" data-m="${m}">${l}</button>`).join('')}</div></div>${tags(SIN)}
      <p class="rv lede p5-rule">¿Cuántas personas pagan <b>$10,000</b>? Todo sin IVA. <b class="sj">San Jerónimo</b> y <b class="sa">Satélite</b>.</p>
      <div class="p5-fns rv">${fn('Punto de equilibrio por acción (BEP, Break-Even Point)', '$10,000 ÷ (ticket sin IVA de esa acción × margen)', 'Para comparar acciones que dejan distinto por persona.')}${fn('Contribución con descuento (Discounted contribution)', 'precio sin IVA × (margen − descuento)', 'Para ver cuánto se come una promoción de lo que deja cada cliente.')}</div>
      <div class="p5-ag">${cards(M0)}</div>`);
    const draw = (m, anim) => { $('.p5-ag', p).innerHTML = cards(m); $$('.p5-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.m === m)); if (anim && !REDUCE) gsap.fromTo($$('.p5-a', p), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, stagger: .05, ease: 'expo.out' }); };
    $$('.p5-chips button', p).forEach(b => b.onclick = () => draw(+b.dataset.m, true));
    return { el: p, enter() { draw(M0, false); reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-a .ic', p), { rotate: -12, scale: .5 }, { rotate: 0, scale: 1, duration: .8, delay: .5, stagger: .08, ease: 'back.out(2)' }); } };
  },
};

/* ============ 79: ROAS y ganancia ============ */
const EX = { cost: 10000, pp: 60 };
const exSale = EX.pp * TKX, exCt = TKX * M0, exGain = EX.pp * exCt - EX.cost, exRoas = exSale / EX.cost;
const sROAS = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'ROAS y ROI: dos preguntas distintas',
  src: `Fórmulas estándar: ROAS = venta ÷ gasto; ROAS de equilibrio = 1 ÷ margen. El gasto de $10,000 y las 60 personas son un ejemplo hipotético. Ticket sin IVA: $${TKP} (8_Historia).`,
  steps: [
    { title: 'El ROAS', note: `Dos preguntas distintas, con un ejemplo hipotético. La primera es el ROAS: cuánto vendimos por cada peso que gastamos. Gastamos 10 mil pesos y llegan 60 personas extra. Venden 60 por ${TKP} sin IVA: ${fmt(exSale)} pesos. ROAS de ${exRoas.toFixed(1)}: por cada peso, ${exRoas.toFixed(2)} de venta.` },
    { title: 'La ganancia', note: `La segunda es la ganancia: si nos quedó algo. De esa venta, cada persona deja ${Math.round(exCt)} pesos. 60 por ${Math.round(exCt)} son ${fmt(Math.round(EX.pp * exCt))}; menos los 10 mil de la campaña, quedan ${fmt(Math.round(exGain))} pesos de ganancia.` },
    { title: 'La línea de 2.5', note: 'La regla: con un margen de 40%, el ROAS tiene que pasar de 2.5, que es 1 entre 40%. Se llama ROAS de equilibrio. Abajo de la línea vendimos, pero perdimos. Si el margen fuera 30%, la línea sube a 3.3; con 50%, baja a 2. Por eso no basta el ROAS: hay que saber el margen.' },
  ],
  build() {
    const ppl = Array.from({ length: EX.pp }, () => `<i>${ic('person')}</i>`).join('');
    const ticks = [0, 1, 2, 3, 4, 5, 6];
    const p = tpl(page('p5 p5-roas'), `<h1 class="rv">ROAS y ROI: dos preguntas distintas</h1>${tags(HIP, SIN)}
      <div class="p5-rg">
        <div class="p5-col rv"><span class="tag">Gastamos</span><b class="mid">$${fmt(EX.cost)}</b><span class="tag">y llegan</span><div class="p5-ppl">${ppl}</div><b class="sm">${EX.pp} personas extra</b></div>
        <div class="p5-col p5-q" data-q="1"><span class="tag">¿Cuánto vendimos por cada peso?</span><b class="big">${exRoas.toFixed(1)}</b><span class="lbl">ROAS</span><p class="fx">${EX.pp} × $${TKP} = $${fmt(Math.round(exSale))}<br>$${fmt(Math.round(exSale))} ÷ $${fmt(EX.cost)} = ${exRoas.toFixed(1)}</p>${fn('Retorno sobre la inversión en publicidad (ROAS, Return On Ad Spend)', 'venta ÷ gasto en medios', 'Para comparar canales y anuncios entre sí. Es el número que reportan Meta y Google.')}</div>
        <div class="p5-col p5-q" data-q="2"><span class="tag">¿Nos quedó algo?</span><b class="big g">${sMoney(exGain)}</b><span class="lbl">ganancia</span><p class="fx">${EX.pp} × $${Math.round(exCt)} = $${fmt(Math.round(EX.pp * exCt))}<br>$${fmt(Math.round(EX.pp * exCt))} − $${fmt(EX.cost)} = ${sMoney(exGain)}</p>${fn('Ganancia de la campaña y retorno de la inversión (ROI, Return On Investment)', 'personas extra × contribución por persona − gasto', 'Para saber si la campaña dejó dinero, no solo ventas. Dividida entre el gasto da el ROI.')}</div>
      </div>
      <div class="p5-line p5-q" data-q="3"><div class="p5-ruler"><div class="lose" style="width:${2.5 / 6 * 100}%"><span>vendimos, pero perdimos</span></div><div class="win"><span>ganamos</span></div>
        ${ticks.map(t => `<u style="left:${t / 6 * 100}%">${t}</u>`).join('')}
        <em class="m" style="left:${(1 / .30) / 6 * 100}%">30%</em><em class="m main" style="left:${2.5 / 6 * 100}%">2.5</em><em class="m" style="left:${(1 / .50) / 6 * 100}%">50%</em>
        <span class="ptr" style="left:${exRoas / 6 * 100}%">${exRoas.toFixed(1)}</span></div>
        <div class="p5-fns one">${fn('ROAS de equilibrio (BE ROAS, Break-Even ROAS)', '1 ÷ margen. Con 40%, 2.5; con 30%, 3.3; con 50%, 2', 'La línea mínima que tiene que pasar cada canal para no perder dinero.')}</div></div>`);
    const set = k => $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q - 1));
    return { el: p, enter(k) { reveal(p); set(k); if (!REDUCE) gsap.fromTo($$('.p5-ppl i', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, delay: .6, stagger: .015 }); }, step(k) { set(k); } };
  },
};

/* ============ 80: pronóstico con el historial ============ */
const HIST = [
  ['Le va bien', X.hist.si, X.hist.f_si, '2 de 9 acciones movieron gente', ['10% a empresas cercanas', 'Menú Ejecutivo de $290']],
  ['A medias', X.hist.parcial, X.hist.f_parcial, '3 de 9 movieron algo', ['Opening parties', 'Tarjeta Asadito Crew', 'Pauta con la agencia']],
  ['No se mueve', X.hist.no, X.hist.f_no, '4 de 9 no movieron a nadie', ['Tarjetas en 11 agencias', 'Talentos de El Heraldo', 'Revista Moi', 'Ruleta en la Anáhuac']],
];
const sPRON = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Pronóstico: ¿se paga el plan?',
  src: 'Historial de nueve acciones de Asadito (presentación v5, lámina 38). Nueve casos no alcanzan para una probabilidad formal: es un punto de partida. Que cada resultado logre 100, 50 o 0% de la meta es un supuesto. Meta del plan: 5,721 personas extra en el piloto (225 por semana por sucursal). Contribución: ticket sin IVA $566 por 40%. Excel v16, Matriz_Acciones, filas 6 a 18.',
  steps: [{ note: `El pronóstico del plan completo, con costos reales y lo que ya probamos en Asadito. De las nueve acciones anteriores, dos movieron gente, tres movieron algo y cuatro no movieron a nadie. Si al plan le pasa lo mismo, hay tres resultados posibles. Le va bien, con probabilidad de 22%: logra la meta de 5,721 personas extra y deja unos 948 mil pesos sin IVA. A medias, 33%: logra la mitad y deja unos 301 mil. No se mueve, 44%: pierde los 347 mil. Ponderando las tres, la ganancia esperada es de unos 157 mil pesos sin IVA, y la probabilidad de no pagarse es de 44%. Son nueve casos: sirven como punto de partida, no como probabilidad formal.` }],
  build() {
    let iva = 0;
    const ct = TKX * M0, meta = X.meta_personas;
    const p = tpl(page('p5 p5-pron scroll'), `<div class="p5-hd"><h1 class="rv">Pronóstico: ¿se paga el plan?</h1>
        <div class="p5-chips rv" role="group" aria-label="IVA del costo"><span>Costo del plan</span><button class="on" data-v="0">Sin IVA</button><button data-v="1">Con IVA</button></div></div>${tags('<span class="p5-iva sin" data-ivatag>Cifras sin IVA</span>')}
      <p class="rv lede p5-rule">De nueve acciones anteriores: <b>2</b> movieron gente, <b>3</b> algo y <b>4</b> nada. Tres resultados posibles, con margen de 40%.</p>
      <div class="p5-prg">${HIST.map(([t, pr, f, d, ls], i) => `<div class="p5-pc rv" data-i="${i}"><span class="tag">${t}</span><b class="pb">${Math.round(pr * 100)}%</b><small>${d}</small>
        <ul>${ls.map(l => `<li>${l}</li>`).join('')}</ul>
        <dl><dt>Logra de la meta</dt><dd>${Math.round(f * 100)}%</dd><dt>Personas extra</dt><dd data-pers></dd><dt>Dejan</dt><dd data-ct></dd><dt>Costo del plan</dt><dd data-cost></dd></dl>
        <div class="gn"><span>Ganancia</span><b data-gain></b></div></div>`).join('')}</div>
      <div class="p5-pe rv"><div><span class="tag">Ganancia esperada</span><b class="mid" data-ev></b><small>cada resultado por su probabilidad</small></div>
        <div><span class="tag">Probabilidad de no pagarse</span><b class="mid neg">${Math.round(X.plan.no_paga * 100)}%</b><small>los 4 de 9 que no movieron a nadie</small></div>
        <div><span class="tag">Para pagarse basta con</span><b class="mid" data-min></b><small data-minl></small></div></div>
      <div class="p5-fns rv">${fn('Valor esperado (EV, Expected Value)', 'probabilidad de cada resultado × su ganancia, sumados', 'Para resumir varios resultados posibles en un número.')}${fn('Riesgo (Downside risk)', 'lo que se pierde si sale el peor resultado', 'Para saber cuánto podemos perder antes de aprobar el plan.')}</div>`);
    const draw = () => {
      const cost = iva ? TOTAL : TOTAL_SIN; let ev = 0;
      $$('.p5-pc', p).forEach(c => { const [, pr, f] = HIST[+c.dataset.i], pers = meta * f, ct$ = pers * ct, g = ct$ - cost; ev += pr * g;
        $('[data-pers]', c).textContent = fmt(Math.round(pers)); $('[data-ct]', c).textContent = money(ct$); $('[data-cost]', c).textContent = money(cost);
        const gb = $('[data-gain]', c); gb.textContent = sMoney(g); gb.className = g >= 0 ? 'pos' : 'neg'; });
      const e = $('[data-ev]', p); e.textContent = sMoney(ev); e.className = 'mid ' + (ev >= 0 ? 'pos' : 'neg');
      const need = be(cost, TKX, M0); $('[data-min]', p).textContent = Math.round(need / meta * 100) + '% de la meta';
      $('[data-minl]', p).textContent = `${fmt(need)} personas extra, unas ${Math.round(need / 2 / X.semanas)} por semana en cada sucursal contra 225`;
      const tag = $('[data-ivatag]', p); tag.textContent = iva ? 'Costo con IVA' : 'Cifras sin IVA'; tag.className = 'p5-iva ' + (iva ? 'con' : 'sin');
      $$('.p5-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.v === iva));
    };
    $$('.p5-chips button', p).forEach(b => b.onclick = () => { iva = +b.dataset.v; draw(); if (!REDUCE) gsap.fromTo($$('.p5-pc .gn b, [data-ev]', p), { opacity: .2 }, { opacity: 1, duration: .5 }); });
    return { el: p, enter() { iva = 0; draw(); reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-pc', p), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .8, delay: i => .5 + i * .25, ease: 'expo.out' }); } };
  },
};

/* ============ 81: la calculadora ============ */
const sCALC = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Análisis de escenarios: muévele y mira qué pasa',
  src: 'Calculadora con valores de partida hipotéticos (personas que llegan, las que ya venían). Costos por partida: Excel v16, sin IVA o con IVA. Escenarios: la mitad, lo esperado y 1.5 veces, con probabilidades de 25%, 50% y 25% (supuesto). No guarda nada: al salir, vuelve a empezar.',
  steps: [{ note: 'La calculadora. Elegimos qué pagamos y si el costo va con o sin IVA, cuántas personas extra creemos que llegan, cuántas de ellas habrían venido de todos modos, el ticket y el margen. Abajo salen el ROAS, la ganancia y el punto de equilibrio, y los tres escenarios: si llega la mitad, lo esperado o una vez y media. El valor esperado pondera los tres; el riesgo es lo que perdemos si sale el bajo. Los valores de partida son hipotéticos y no guarda nada: es para pensar juntos.' }],
  build() {
    const OPTS = [...PLAN.map(r => [r[0], r[1], r[3]]), ['Todo el plan', TOTAL, TOTAL_SIN]];
    const p = tpl(page('p5 p5-calc scroll'), `<div class="p5-hd"><h1 class="rv">Análisis de escenarios: muévele y mira qué pasa</h1><div class="p5-chips rv" data-ivas role="group" aria-label="IVA del costo"><span>Costo</span><button class="on" data-v="0">Sin IVA</button><button data-v="1">Con IVA</button></div></div>${tags(HIP, '<span class="p5-iva sin" data-ivatag>Cifras sin IVA</span>')}
      <div class="p5-cg">
        <div class="p5-in rv">
          <span class="p5-l">¿Qué pagamos?</span><div class="p5-chips w" data-opts>${OPTS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div>
          <label><span class="p5-l">Personas extra que llegan<b data-o="pers"></b></span><input type="range" data-k="pers" min="0" step="10"></label>
          <label><span class="p5-l">De esas, ya habrían venido<b data-o="ya"></b></span><input type="range" data-k="ya" min="0" max="60" step="5"></label>
          <label><span class="p5-l">Ticket sin IVA por persona<b data-o="tk"></b></span><input type="range" data-k="tk" min="200" max="800" step="1"><small class="mk"><span>Comida completa $${Math.round(PR[0].sin)}</span><span>Satélite $${Math.round(X.ticket.sa)}</span><span>San Jerónimo $${Math.round(X.ticket.sj)}</span></small></label>
          <label><span class="p5-l">Margen<b data-o="m"></b></span><input type="range" data-k="m" min="20" max="75" step="1"><small class="mk"><span>base 40%</span><span>solo ingredientes 69%</span></small></label>
          
        <div class="p5-fns mini">${fn('Personas incrementales (Incremental lift)', 'llegan × (1 − % que ya venían)', 'Contar solo a quien trajo la campaña.')}${fn('ROAS incremental (iROAS, incremental ROAS)', 'venta de las personas incrementales ÷ gasto', 'El ROAS que sí se puede creer.')}${fn('Valor esperado (EV, Expected Value)', '25% × bajo + 50% × esperado + 25% × alto', 'Resumir tres escenarios en un número.')}${fn('Riesgo (Downside risk)', 'lo que se pierde si sale el bajo', 'Saber cuánto podemos perder antes de aprobar.')}</div>
        </div>
        <div class="p5-out rv">
          <div class="o1"><span class="p5-l">La campaña trajo</span><b class="mid" data-o="inc"></b><span class="p5-l">personas que no habrían venido</span>
            <div class="p5-bar"><i data-o="incbar"></i><u data-o="bebar"><span data-o="be"></span></u></div></div>
          <div class="o2"><div><span class="p5-l">ROAS</span><b class="mid" data-o="roas"></b><small data-o="roasbe"></small></div><div><span class="p5-l">Ganancia</span><b class="mid" data-o="gain"></b><small>después de pagar la campaña</small></div></div>
          <div class="o3"><span class="p5-l">Tres escenarios</span><div class="p5-sc">${['Bajo', 'Esperado', 'Alto'].map((n, i) => `<div data-s="${i}"><div class="bx"><i></i></div><b></b><span>${n}, ${[25, 50, 25][i]}%</span></div>`).join('')}</div>
            <p class="p5-ev" data-o="ev"></p></div>
          
        </div>
      </div>`);
    const st = { iva: 0 }, inp = k => $(`input[data-k="${k}"]`, p), out = k => $(`[data-o="${k}"]`, p);
    const choose = (i, anim) => {
      st.sel = i; st.inv = OPTS[i][st.iva ? 1 : 2];
      const b0 = be(st.inv, TKX, M0), mx = Math.max(100, Math.ceil(b0 * 3 / 100) * 100);
      inp('pers').max = mx; st.pers = Math.round(b0 * 1.6 / 10) * 10;
      $$('[data-opts] button', p).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
      $$('[data-ivas] button', p).forEach(b => b.classList.toggle('on', +b.dataset.v === st.iva));
      const tag = $('[data-ivatag]', p); tag.textContent = st.iva ? 'Costo con IVA' : 'Cifras sin IVA'; tag.className = 'p5-iva ' + (st.iva ? 'con' : 'sin');
      sync(); calc(anim);
    };
    const sync = () => ['pers', 'ya', 'tk', 'm'].forEach(k => inp(k).value = st[k]);
    const calc = anim => {
      const m = st.m / 100, inc = Math.round(st.pers * (1 - st.ya / 100)), ct = st.tk * m, gain = inc * ct - st.inv, roas = inc * st.tk / st.inv, b = be(st.inv, st.tk, m), rb = 1 / m;
      out('pers').textContent = fmt(st.pers); out('ya').textContent = st.ya + '%'; out('tk').textContent = '$' + st.tk; out('m').textContent = st.m + '%';
      out('inc').textContent = fmt(inc); out('be').textContent = `equilibrio: ${fmt(b)}`;
      const scale = Math.max(inc, b) * 1.15 || 1; out('incbar').style.width = (inc / scale * 100).toFixed(1) + '%'; out('bebar').style.left = (b / scale * 100).toFixed(1) + '%';
      out('incbar').classList.toggle('ok', inc >= b);
      out('roas').textContent = roas.toFixed(1); out('roas').className = 'mid ' + (roas >= rb ? 'pos' : 'neg'); out('roasbe').textContent = `la línea es ${rb.toFixed(1)}`;
      out('gain').textContent = sMoney(gain); out('gain').className = 'mid ' + (gain >= 0 ? 'pos' : 'neg');
      const sc = [.5, 1, 1.5].map(f => Math.round(st.pers * f * (1 - st.ya / 100)) * ct - st.inv), ev = .25 * sc[0] + .5 * sc[1] + .25 * sc[2];
      const mxa = Math.max(...sc.map(Math.abs)) || 1;
      $$('.p5-sc > div', p).forEach((d, i) => { const v = sc[i], bar = $('i', d); $('b', d).textContent = sMoney(v); $('b', d).className = v >= 0 ? 'pos' : 'neg';
        bar.className = v >= 0 ? 'pos' : 'neg'; bar.style.height = (Math.abs(v) / mxa * 50).toFixed(1) + '%'; });
      out('ev').innerHTML = `Valor esperado: <b class="${ev >= 0 ? 'pos' : 'neg'}">${sMoney(ev)}</b>. ` + (sc[0] < 0 ? `Si sale el bajo, perdemos <b class="neg">${money(-sc[0])}</b>.` : 'Aun en el bajo, ganamos.');
      if (anim && !REDUCE) gsap.fromTo(out('incbar'), { scaleX: .6 }, { scaleX: 1, transformOrigin: 'left', duration: .5, ease: 'expo.out' });
    };
    $$('[data-opts] button', p).forEach(b => b.onclick = () => choose(+b.dataset.i, true));
    $$('[data-ivas] button', p).forEach(b => b.onclick = () => { st.iva = +b.dataset.v; choose(st.sel, true); });
    $$('input', p).forEach(i => i.oninput = () => { st[i.dataset.k] = +i.value; calc(false); });
    const reset = () => { Object.assign(st, { iva: 0, ya: 20, tk: TKP, m: M0 * 100 }); choose(OPTS.length - 1, false); };
    return { el: p, enter() { reset(); reveal(p); }, leave() { reset(); } };
  },
};

/* ============ 82: cuánto cuesta un cliente nuevo y cuánto vale (proyección, al final) ============ */
const CL = X.clv;
const PROY = '<span class="p5-hip">Proyección, no es un resultado de los 90 días</span>';
const sCLV = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'CAC y CLV: ¿cuánto vale un cliente nuevo?', data: ['3_Regreso'],
  src: 'Excel v16, Matriz_Medicion, sección D. Regreso hoy: 5 y 7 de cada 100 clientes nuevos (8_Historia); meta al día 90: 10 y 14. Contribución por visita con margen de 40%. Si volviera 4 veces al año: ejemplo hipotético. La regla de 3 a 1 viene de empresas de software; no hay una regla publicada para restaurantes.',
  steps: [{ note: `Lo último, y al final a propósito: cuánto vale un cliente nuevo. Es una proyección, no un resultado de los 90 días. Con margen de 40%, una primera visita deja ${Math.round(CL.contrib_sj)} pesos en San Jerónimo y ${Math.round(CL.contrib_sa)} en Satélite: ese es lo más que podemos pagar por un cliente nuevo para que su primera visita se pague sola. Con el regreso de hoy, un cliente nuevo vale unos ${Math.round(CL.clv_sj)} y ${Math.round(CL.clv_sa)} pesos; si se cumple la meta de regreso, ${Math.round(CL.clvm_sj)} y ${Math.round(CL.clvm_sa)}. El costo real de adquisición se mide en el piloto: el costo de la acción entre los clientes nuevos que llegaron con su código.` }],
  build() {
    const pig = (v, k, t) => `<div class="p5-pig"><div class="cn">${Array.from({ length: k }, () => ic('coin')).join('')}</div><b>$${fmt(Math.round(v))}</b><span>${t}</span></div>`;
    const v4 = TKX * M0 * 4;
    const p = tpl(page('p5 p5-cac scroll'), `<h1 class="rv">CAC y CLV: ¿cuánto vale un cliente nuevo?</h1>${tags(PROY, SIN)}
      <div class="p5-cg3">
        <div class="rv"><span class="tag">Lo más que podemos pagar por un cliente nuevo</span><div class="p5-two"><div><b class="mid sj">$${Math.round(CL.cac_sj)}</b><span>${SJ}</span></div><div><b class="mid sa">$${Math.round(CL.cac_sa)}</b><span>${SA}</span></div></div>
          ${fn('Costo de adquisición de cliente (CAC, Customer Acquisition Cost)', 'gasto de marketing ÷ clientes nuevos', 'Para saber cuánto pagamos por cada cliente que llega por primera vez. El real se mide en el piloto, con los clientes nuevos que llegaron con su código.')}</div>
        <div class="rv"><span class="tag">Lo que deja mientras siga viniendo</span><div class="p5-pigs">${pig(CL.clv_sj, 1, 'hoy en San Jerónimo: regresan 5 de cada 100')}${pig(CL.clvm_sj, 1, 'con la meta de regreso: 10 de cada 100')}</div>
          <p class="p5-sm">En Satélite: <b>$${Math.round(CL.clv_sa)}</b> hoy, con regreso de 7 de cada 100, y <b>$${Math.round(CL.clvm_sa)}</b> con la meta de 14.</p>
          ${fn('Valor de vida del cliente (CLV o LTV, Customer Lifetime Value)', 'contribución por visita × visitas que hará', 'Para saber cuánto podemos pagar por traer a alguien. Aquí es una proyección simple con el regreso de hoy.')}</div>
        <div class="rv"><span class="tag">Y si viniera 4 veces al año</span>${HIP}<div class="p5-pigs">${pig(v4, 4, 'cuatro visitas con margen de 40%')}</div>
          ${fn('Periodo de recuperación (Payback period)', `CAC ÷ contribución por visita; con la primera visita de $${Math.round(CL.contrib_sj)}, alcanza con 1`, 'Cuántas visitas tarda un cliente en pagar lo que costó traerlo.')}
          ${fn('Relación valor y costo (LTV:CAC)', 'CLV ÷ CAC', 'Para decidir si conviene seguir pagando por clientes nuevos. La regla de 3 a 1 viene del software, no de restaurantes.')}</div>
      </div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-pig .ic', p), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: i => .7 + i * .2, ease: 'bounce.out' }); } };
  },
};

/* ============ 83: todo en una hoja, por paso ============ */
const MAPA = [
  ['eye', 'Ver', [['Reach y Frequency', 'alcance y frecuencia'], ['CPM', 'costo por mil'], ['GRP', 'puntos de rating'], ['Brand tracking', 'seguimiento de marca'], ['Meta Ads Manager', 'alcance y CPM'], ['Google Business Profile', 'búsquedas de marca']]],
  ['search', 'Interesarse', [['CTR', 'tasa de clics'], ['CPC', 'costo por clic'], ['UTM', 'etiquetas de ligas y QR'], ['GA4', 'Google Analytics 4'], ['QR', 'uno por cartel']]],
  ['mail', 'Dejar su dato', [['CPL', 'costo por registro'], ['Lead form', 'registro en la landing'], ['Redemption rate', 'tasa de redención'], ['WhatsApp Business', 'etiqueta de origen'], ['Luyoa', 'cuando entre']]],
  ['door', 'Llegar', [['Costo por visita', 'gasto ÷ mesas con código'], ['Código en caja', 'Simphony y ElCheff'], ['Sello Luyoa', 'primera visita'], ['Intercept survey', 'cuestionario en mesa'], ['DiD', 'diferencias en diferencias'], ['Holdout', 'grupo de control']]],
  ['plate', 'Consumir', [['Food cost', 'costo del platillo'], ['CM', 'margen de contribución'], ['ROAS', 'venta por peso'], ['ROI y ROMI', 'ganancia por peso'], ['MER', 'toda la venta por peso'], ['CPA', 'costo por canje']]],
  ['scale', 'Decidir', [['BEP', 'punto de equilibrio'], ['BE ROAS', 'la línea de no perder'], ['EV', 'valor esperado'], ['Riesgo', 'pérdida en el bajo'], ['BSC', 'Balanced Scorecard'], ['Escenarios', 'Scenario analysis']]],
  ['loop', 'Después del día 90', [['Retention y Churn', 'regreso y pérdida'], ['Cohortes', 'Cohort analysis'], ['CLV y CAC', 'valor y costo del cliente'], ['LTV:CAC', 'valor contra costo'], ['NPS y CSAT', 'recomendación y satisfacción']]],
];
const sMAPA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Todas las herramientas y fórmulas en una hoja, por paso',
  src: 'Resumen de la propuesta: para cada paso del recorrido, sus fórmulas, sus herramientas y el software de donde salen los datos, con la sigla en inglés como aparece en Meta, Google y los reportes de agencia.',
  steps: [{ note: 'Toda la propuesta en una hoja, ordenada por los cinco pasos del recorrido: ver, interesarse, dejar su dato, llegar y consumir; más lo que se usa para decidir y lo que se mira después del día 90. Cada caja trae la fórmula o la herramienta y el software de donde sale. La sigla es la que van a ver en Meta, en Google y en los reportes de la agencia. Si solo se quedan con tres: la contribución por persona, el punto de equilibrio y las personas incrementales.' }],
  build() {
    const p = tpl(page('p5 p5-mapa scroll'), `<h1 class="rv">Todas las herramientas y fórmulas en una hoja, por paso</h1>
      <div class="p5-mg">${MAPA.map(([k, t, xs]) => `<div class="p5-mf rv"><div class="h">${ic(k)}<b>${t}</b></div><div class="ps">${xs.map(([a, d]) => `<span><em>${a}</em>${d}</span>`).join('')}</div></div>`).join('')}</div>
      <p class="rv p5-rule">Si solo se quedan con tres: <b>contribución por persona</b>, <b>punto de equilibrio</b> y <b>personas incrementales</b>.</p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-mf .ps span', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, delay: .5, stagger: .02 }); } };
  },
};

export const PART5 = [s64, s65, sVER, sINT, sDAT, sLLE, sCON, sMETA, sHUE, sCRUZ, sDID, sBSC, sMARGEN, sBEP, sACC, sROAS, sPRON, sCALC, sCLV, sMAPA];
PART5.forEach((s, i) => s.n = 64 + i);
