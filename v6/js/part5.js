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

/* ---------- herramientas: un cuadro por herramienta, con ícono, una frase y el dato de hoy ---------- */
const ESTADO = { plan: ['En el plan', 'plan'], falta: ['Falta en el plan', 'falta'] };
const tile = ([ico, name, dice, est, hoy]) => `<div class="p5-t5 ${est} rv"><div class="ico">${ic(ico)}</div><b>${name}</b><span class="d">${dice}</span>${hoy ? `<div class="h"><em>${hoy[0]}</em><small>${hoy[1]}</small></div>` : '<div class="h"></div>'}<span class="est">${ESTADO[est][0]}</span></div>`;
const pasoSlide = ({ icon, paso, q, tiles, partidas, note }) => ({
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: `${paso}: ${q}`,
  src: 'En el plan: matriz de medios y lámina «Cómo sabremos que sirve» de Plan a la vista 2027. Falta en el plan: lo que propone la Fase 3 y todavía no está en esa matriz. Datos de hoy: encuesta en mesa (167 respuestas), Google Business Profile de San Jerónimo, SevenRooms y OpenTable, ElCheff y Simphony. Excel v16, Matriz_Medicion.',
  steps: [{ note }],
  build() {
    const p = tpl(page('p5 p5-paso'), `<div class="p5-th rv"><div class="ico">${ic(icon)}</div><h1>${paso}: ${q}</h1></div>
      <div class="p5-g5 n${tiles.length}">${tiles.map(tile).join('')}</div>
      <div class="p5-push rv"><span class="tag">Las partidas que lo empujan</span><div>${partidas.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}</div></div>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) { gsap.fromTo($('.p5-th .ico', p), { scale: .4, rotate: -10 }, { scale: 1, rotate: 0, duration: .8, delay: .2, ease: 'back.out(2)' }); gsap.fromTo($$('.p5-t5 .ico', p), { scale: .5 }, { scale: 1, duration: .6, delay: i => .5 + i * .12, ease: 'back.out(2)' }); } } };
  },
});

/* ============ portada ============ */
const s64 = {
  n: 64, ch: 'Cómo medir cada paso', mode: '2d', title: 'Parte V. Cómo medimos el plan de medios',
  steps: [{ note: 'Los primeros 90 días, del 1 de febrero al 1 de mayo de 2027. Primero las herramientas, paso por paso; después las fórmulas que nos dicen si el plan se paga.' }],
  build() {
    const p = tpl(page('part p5-part'), `<div class="rv num">V</div><h1 class="rv">Cómo medimos el plan de medios</h1>
      <p class="rv lede">De que nos vean a que se sienten a la mesa. Los primeros 90 días, del 1 de febrero al 1 de mayo de 2027.</p>
      <div class="p5-chain" aria-hidden="true"><span>${ic('eye')}<small>nos ven</small></span><i></i><span>${ic('search')}<small>se interesan</small></span><i></i><span>${ic('mail')}<small>dejan su dato</small></span><i></i><span>${ic('door')}<small>llegan</small></span><i></i><span>${ic('plate')}<small>consumen</small></span></div>`);
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      gsap.fromTo($$('.p5-chain span', p), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .9, delay: i => .8 + i * .3, ease: 'back.out(1.8)' });
      gsap.fromTo($$('.p5-chain i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .5, delay: i => 1.05 + i * .3, ease: 'power2.out' });
    } };
  },
};

/* ============ el recorrido ============ */
const RUTA = [['eye', 'Ver', '¿Nos vieron?', 'personas alcanzadas'], ['search', 'Interesarse', '¿Les dio curiosidad?', 'clics y escaneos'], ['mail', 'Dejar su dato', '¿Pidieron su código?', 'registros y códigos'], ['door', 'Llegar', '¿Se sentaron?', 'mesas con código'], ['plate', 'Consumir', '¿Cuánto dejaron?', 'pesos por persona']];
const sRUTA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Cinco pasos, cada uno con su medida',
  src: 'Recorrido propuesto en la Fase 3. Excel v16, Matriz_Medicion, sección A. Una persona solo «cuenta» como visita cuando se sienta; la reserva es una forma más de llegar, no la única.',
  steps: [{ note: 'Cada paso tiene una pregunta y una cosa que contamos. Asadito es más de llegar sin reservar: por eso contamos códigos y mesas, no reservaciones.' }],
  build() {
    const p = tpl(page('p5 p5-ruta'), `<h1 class="rv">Cinco pasos, cada uno con su medida</h1>
      <div class="p5-r5">${RUTA.map(([k, t, q, c], i) => `<div class="p5-s5 rv"><div class="ico">${ic(k)}</div><b>${t}</b><span class="q">${q}</span><span class="c">contamos ${c}</span></div>`).join('<i class="ar"></i>')}</div>
      <p class="rv p5-rule">Una persona cuenta como visita cuando se <b>sienta</b>, no cuando reserva.</p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) { gsap.fromTo($$('.p5-s5', p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, delay: i => .5 + i * .25, ease: 'expo.out' }); gsap.fromTo($$('.p5-r5 .ar', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .4, delay: i => .9 + i * .25 }); } } };
  },
};

/* ============ un paso por lámina ============ */
const PV = { bill: ['billboard', 'Cartelera'], mupi: ['mupi', 'MUPIs'], meta: ['phone', 'Meta Ads'], cre: ['camera', 'Creadores'], carta: ['menu', 'Cartas y photospot'], btl: ['mail', 'BTL y CRM'] };
const sVER = pasoSlide({ icon: 'eye', paso: 'Ver', q: '¿nos vieron?', partidas: [PV.bill, PV.mupi, PV.meta, PV.cre],
  tiles: [['eye', 'Alcance', 'cuántas personas distintas lo vieron', 'plan'], ['money', 'Costo por mil', 'lo que cuesta que nos vean mil veces', 'plan'], ['chat', 'Recordación', 'qué medio recuerda la gente', 'plan', ['4', 'de 100 por un anuncio']], ['search', 'Búsquedas del nombre', 'cuánta gente nos busca en Google', 'falta', ['13', 'de cada 100 en San Jerónimo']]],
  note: 'Ver es el paso más barato de medir y el que menos prueba ventas. Hoy, 53 de cada 100 llegan al pasar y 4 por un anuncio.' });
const sINT = pasoSlide({ icon: 'search', paso: 'Interesarse', q: '¿les dio curiosidad?', partidas: [PV.bill, PV.mupi, PV.meta, PV.cre],
  tiles: [['phone', 'Clics', 'quién tocó el anuncio', 'plan'], ['heart', 'Guardados', 'quién guardó la publicación', 'plan'], ['qr', 'QR por pieza', 'cuál cartel hizo que escanearan', 'falta'], ['door', 'Cómo llegar', 'toques en Google Maps y Waze', 'plan']],
  note: 'Aquí la persona hace algo. El QR distinto por pieza es lo que dice qué cartel funcionó.' });
const sDAT = pasoSlide({ icon: 'mail', paso: 'Dejar su dato', q: '¿pidieron su código?', partidas: [PV.meta, PV.cre, PV.btl],
  tiles: [['mail', 'Registro en la landing', 'quién dejó su contacto', 'falta'], ['tag', 'Código guardado', 'quién guardó su cupón', 'plan'], ['chat', 'Mensaje por WhatsApp', 'quién escribió para pedirlo', 'falta'], ['star', 'Luyoa', 'su cupón vive en el celular', 'falta']],
  note: 'Asadito es más walk in que reservación: el dato es un código, no una reserva.' });
const sLLE = pasoSlide({ icon: 'door', paso: 'Llegar', q: '¿se sentaron por la campaña?', partidas: [PV.bill, PV.mupi, PV.meta, PV.cre, PV.btl],
  tiles: [['tag', 'Código en caja', 'el mesero captura el código', 'plan', ['0', 'mesas con origen hoy']], ['star', 'Sello Luyoa', 'primera visita, sellada', 'falta'], ['chat', 'Pregunta en la mesa', 'cómo supieron de nosotros', 'falta'], ['clock', 'Personas por día', 'más gente que los días sin acción', 'falta', ['4.7 y 7.3', 'desde 5:30, los jueves']]],
  note: 'Cuatro formas de saber que se sentaron por la campaña. Ninguna alcanza sola.' });
const sCON = pasoSlide({ icon: 'plate', paso: 'Consumir', q: '¿cuánto dejaron y vuelven?', partidas: [PV.btl, PV.cre, PV.carta],
  tiles: [['plate', 'Cuenta con código', 'lo que pagó la mesa, sin IVA', 'plan', ['$566', 'por persona']], ['coin', 'Contribución', 'lo que deja cada persona', 'plan', ['$226', 'con margen de 40%']], ['loop', 'Regreso', 'quién vuelve a los 30 días', 'plan', ['5 y 7', 'de cada 100 hoy']], ['camera', 'Menciones y fotos', 'quién nos comparte', 'plan']],
  note: 'Consumir juzga el plan: lo que dejan y si vuelven.' });

/* ============ lo que el plan todavía no considera ============ */
const FALTA = [['search', 'Búsquedas del nombre', 'dice si la calle nos hace buscar'], ['qr', 'QR por pieza', 'dice qué cartel funcionó'], ['mail', 'Landing de registro', 'cuenta quién pide el código'], ['chat', 'WhatsApp con etiqueta', 'sabe de qué anuncio vino'], ['star', 'Sello Luyoa', 'prueba la primera visita'], ['chat', 'Pregunta en la mesa', 'cierra el paso de llegar'], ['tag', 'Origen en SevenRooms', 'hoy: 0 mesas con origen'], ['clock', 'Días con y sin acción', 'separa lo que trajo la campaña']];
const sFALTA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Lo que el plan todavía no considera',
  src: 'Comparado con la matriz de medios y la lámina «Cómo sabremos que sirve» de Plan a la vista 2027, que mide alcance, recordación, clics, guardados, redenciones, códigos, menciones y consumo. Excel v16, Matriz_Medicion.',
  steps: [{ note: 'El plan ya mide alcance, clics, redenciones y consumo. Estas ocho herramientas cierran lo que falta entre «lo vieron» y «se sentaron por la campaña».' }],
  build() {
    const p = tpl(page('p5 p5-falta'), `<h1 class="rv">Lo que el plan todavía no considera</h1>
      <div class="p5-g5 n8">${FALTA.map(([k, t, d]) => `<div class="p5-t5 falta rv"><div class="ico">${ic(k)}</div><b>${t}</b><span class="d">${d}</span></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-t5 .ico', p), { scale: .5 }, { scale: 1, duration: .6, delay: i => .4 + i * .1, ease: 'back.out(2)' }); } };
  },
};

/* ============ las fórmulas: medir, entender y decidir ============ */
const FORM = [
  ['medir', 'coin', 'Medir', '¿Qué pasó?', [['Costo por paso', 'gasto ÷ cantidad', 'cuánto cuesta cada vista, clic, registro y visita'], ['Contribución por persona', 'ticket × margen', `$${TKP} × 40% = $${Math.round(TKX * M0)}`], ['Personas extra', 'llegan − las que ya venían', 'solo cuenta a quien trajo la campaña']]],
  ['entender', 'bulb', 'Entender', '¿Por qué pasó?', [['Margen de contribución', 'de cada $100, lo que queda', '34 de cada 100, sin IVA'], ['Atribución', 'QR, código y pregunta en mesa', 'cuál pieza trajo a cada quien'], ['Días con y sin acción', 'antes y después, contra los días sin acción', 'lo que trajo la campaña de verdad']]],
  ['decidir', 'scale', 'Decidir', '¿Seguimos?', [['Punto de equilibrio', 'costo ÷ contribución por persona', `${fmt(X.plan.p40s)} personas para pagar el plan`], ['ROAS de equilibrio', '1 ÷ margen', 'la línea de 2.5 para no perder'], ['Valor esperado', 'cada resultado por su probabilidad', `${sMoney(X.plan.gan_esp_s)} con el historial`]]],
];
const sFORM = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Las fórmulas: medir, entender y decidir',
  src: 'Cifras sin IVA, margen de 40% y ticket de las dos sucursales de abril a octubre (8_Historia). Plan: $346,552 sin IVA ($402,000 con IVA). Excel v16, Matriz_Acciones y Matriz_Medicion.',
  steps: [{ note: 'Tres pasos: medir lo que pasó, entender por qué y decidir si seguimos. Cada fórmula trae su número real.' }],
  build() {
    const p = tpl(page('p5 p5-form'), `<h1 class="rv">Las fórmulas: medir, entender y decidir</h1>${tags(SIN)}
      <div class="p5-f3">${FORM.map(([c, k, t, q, xs]) => `<div class="p5-fc ${c} rv"><div class="hd">${ic(k)}<div><b>${t}</b><span>${q}</span></div></div>${xs.map(([n, f, r]) => `<div class="it"><b>${n}</b><span class="f">${f}</span><span class="r">${r}</span></div>`).join('')}</div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-fc .it', p), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .6, delay: i => .6 + i * .12, ease: 'expo.out' }); } };
  },
};
const rol = (c, t, q) => `<div class="p5-rol rv"><span class="k ${c}">${t}</span><span>${q}</span></div>`;

const sCALC = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Calculadora: muévele y mira qué pasa',
  src: 'Calculadora con valores de partida hipotéticos (personas que llegan, las que ya venían). Costos por partida: Excel v16, sin IVA o con IVA. Escenarios: la mitad, lo esperado y 1.5 veces, con probabilidades de 25%, 50% y 25% (supuesto). No guarda nada: al salir, vuelve a empezar.',
  steps: [{ note: 'Cuatro pasos: elegir qué pagamos, mover cuánta gente llega, ajustar ticket y margen, y leer el resultado en verde o rojo.' }, { note: 'Uno: toca qué partida se paga, o todo el plan.' }, { note: 'Dos: mueve cuántas personas extra llegan y cuántas habrían venido solas.' }, { note: 'Tres: ajusta lo que gasta cada persona y el margen.' }, { note: 'Cuatro: lee el resultado. Verde se paga; rojo todavía no.' }],
  build() {
    const OPTS = [...PLAN.map(r => [r[0], r[1], r[3]]), ['Todo el plan', TOTAL, TOTAL_SIN]];
    const GUIA = [['Elige qué pagamos', 'Toca una partida o todo el plan.'], ['Mueve cuánta gente llega', 'Las personas extra y cuántas habrían venido solas.'], ['Ajusta ticket y margen', 'Cuánto gasta cada una y cuánto nos queda.'], ['Lee el resultado', 'Verde: se paga. Rojo: no se paga.']];
    const bd = n => `<i class="gn">${n}</i>`;
    const p = tpl(page('p5 p5-calc scroll'), `<div class="p5-hd"><h1 class="rv">Calculadora: muévele y mira qué pasa</h1><div class="p5-chips rv" data-ivas role="group" aria-label="IVA del costo"><span>Costo</span><button class="on" data-v="0">Sin IVA</button><button data-v="1">Con IVA</button></div></div>${tags(HIP, '<span class="p5-iva sin" data-ivatag>Cifras sin IVA</span>')}
      <div class="p5-gd rv">${GUIA.map(([t, d], i) => `<div class="g" data-gg="${i + 1}">${bd(i + 1)}<span><b>${t}</b>${d}</span></div>`).join('')}</div>
      <div class="p5-cg">
        <div class="p5-in rv">
          <div class="gr" data-g="1"><span class="p5-l">${bd(1)}¿Qué pagamos?</span><div class="p5-chips w" data-opts>${OPTS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div></div>
          <div class="gr" data-g="2"><label><span class="p5-l">${bd(2)}Personas extra que llegan<b data-o="pers"></b></span><input type="range" data-k="pers" min="0" step="10"></label>
          <label><span class="p5-l">De esas, ya habrían venido solas<b data-o="ya"></b></span><input type="range" data-k="ya" min="0" max="60" step="5"></label></div>
          <div class="gr" data-g="3"><label><span class="p5-l">${bd(3)}Ticket sin IVA por persona<b data-o="tk"></b></span><input type="range" data-k="tk" min="200" max="800" step="1"><small class="mk"><span>Comida completa $${Math.round(PR[0].sin)}</span><span>Satélite $${Math.round(X.ticket.sa)}</span><span>San Jerónimo $${Math.round(X.ticket.sj)}</span></small></label>
          <label><span class="p5-l">Margen: lo que nos queda<b data-o="m"></b></span><input type="range" data-k="m" min="20" max="75" step="1"><small class="mk"><span>base 40%</span><span>solo ingredientes 69%</span></small></label></div>
        </div>
        <div class="p5-out rv" data-g="4">
          <div class="p5-verd" data-o="verd"></div>
          <div class="o1"><span class="p5-l">${bd(4)}La campaña trajo</span><b class="mid" data-o="inc"></b><span class="p5-l">personas que no habrían venido</span>
            <div class="p5-bar"><i data-o="incbar"></i><u data-o="bebar"><span data-o="be"></span></u></div></div>
          <div class="o2"><div><span class="p5-l">ROAS</span><b class="mid" data-o="roas"></b><small data-o="roasbe"></small></div><div><span class="p5-l">Ganancia</span><b class="mid" data-o="gain"></b><small>después de pagar la campaña</small></div></div>
          <div class="o3"><span class="p5-l">Si llega la mitad, lo esperado o una vez y media</span><div class="p5-sc">${['Bajo', 'Esperado', 'Alto'].map((n, i) => `<div data-s="${i}"><div class="bx"><i></i></div><b></b><span>${n}</span></div>`).join('')}</div>
            <p class="p5-ev" data-o="ev"></p></div>
        </div>
      </div>`);
    const focus = k => { $$('[data-g]', p).forEach(e => e.classList.toggle('dim', k > 0 && +e.dataset.g !== k)); $$('[data-gg]', p).forEach(e => e.classList.toggle('now', k > 0 && +e.dataset.gg === k)); };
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
      const vd = out('verd'); vd.textContent = gain >= 0 ? 'Sí se paga' : 'Todavía no se paga'; vd.className = 'p5-verd ' + (gain >= 0 ? 'ok' : 'no');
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
    return { el: p, enter() { reset(); focus(0); reveal(p); }, step(k) { focus(k); }, leave() { reset(); focus(0); } };
  },
};

/* ============ 82: cuánto cuesta un cliente nuevo y cuánto vale (proyección, al final) ============ */

/* ============ la mesa de discusión ============ */
const MESA = [['team', 'Tablero de 90 días', 'cuatro ventanas para leer el piloto'], ['plant', 'Diferencias en diferencias', 'cuánto trajo de verdad la campaña'], ['foot', 'Grupo de control', 'un grupo sin mensaje para comparar'], ['person', 'CAC y CLV', 'cuánto cuesta y cuánto vale un cliente'], ['coin', 'MER y ROMI', 'cuánto deja toda la venta por cada peso'], ['loop', 'Cohortes y NPS', 'quién vuelve y quién nos recomienda'], ['eye', 'CPM, GRP y alcance', 'cuánto cuesta que nos vean'], ['star', 'Encuesta de marca', 'cuánta gente nos recuerda']];
const sMESA = {
  n: 0, ch: 'Mesa de discusión', mode: '2d', title: 'Para la mesa: ¿entran al proyecto?',
  src: 'Fórmulas y herramientas de la junta del 11 de diciembre que esta versión no usa en el cuerpo de la propuesta. Toca cada una para marcarla: sí, no o por revisar.',
  steps: [{ note: 'Estas ocho salieron en la junta pasada. Se discuten una por una: entran, no entran o se revisan.' }],
  build() {
    const lab = ['Por decidir', 'Sí entra', 'No entra', 'Por revisar'];
    const p = tpl(page('p5 p5-mesa'), `<h1 class="rv">Para la mesa: ¿entran al proyecto?</h1>
      <div class="p5-g5 n8">${MESA.map(([k, t, d]) => `<button class="p5-t5 mesa s0 rv"><div class="ico">${ic(k)}</div><b>${t}</b><span class="d">${d}</span><span class="est">Por decidir</span></button>`).join('')}</div>
      <p class="rv p5-rule">Toca una para marcarla.</p>`);
    $$('.p5-t5.mesa', p).forEach(b => b.onclick = () => { const n = ((+b.dataset.s || 0) + 1) % 4; b.dataset.s = n; b.className = `p5-t5 mesa s${n} rv on`; $('.est', b).textContent = lab[n]; });
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-t5 .ico', p), { scale: .5 }, { scale: 1, duration: .6, delay: i => .4 + i * .1, ease: 'back.out(2)' }); } };
  },
};

/* ============ 76: de cada $100, cuánto queda (con el costo real de receta) ============ */
// $100 con IVA: 13.79 de IVA; de los 86.21 sin IVA, 31.2% son ingredientes (ElCheff) y 40% queda; el resto son otros costos
const ING = X.receta.pct_dos;                                                          // 31.2% de la venta sin IVA
const COINS = [['iva', 14], ['ing', 27], ['otr', 25], ['que', 34]];
const SUB = [...Array(26).fill('fij'), ...Array(4).fill('mkt'), ...Array(4).fill('uti')];  // las 34 de cerca: marketing 3 a 5, utilidad 3 a 4 (Toast)
const MENU = X.receta;                                                                 // Menú Ejecutivo: $115 de receta sobre $250 sin IVA
const sMARGEN = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'De cada $100, ¿cuánto nos queda?', data: ['8_Historia', 'A52:H81'],
  src: `Costo de receta: ElCheff, costo teórico, de mayo a noviembre de 2026 (Excel v16, Costos_Receta): ${(ING * 100).toFixed(1)}% de la venta sin IVA. Menú Ejecutivo de 4 tiempos en San Jerónimo: $${MENU.menu_costo.toFixed(2)} de receta sobre $250 sin IVA. Los otros costos son un supuesto que cabe en el margen base de 40%. Marketing de 3 a 6% y utilidad neta de 3 a 5% de la venta: Toast (EE. UU.). Ticket sin IVA: 8_Historia, abril a octubre.`,
  steps: [
    { title: 'Lo que paga la mesa', note: 'Empecemos con algo muy simple: cada vez que una mesa paga 100 pesos. Cada moneda es un peso.' },
    { title: 'El IVA', note: 'De esos 100, 14 son IVA. No son nuestros: van al SAT. Por eso todas las cuentas se hacen sin IVA.' },
    { title: 'Los ingredientes', note: `Luego, los ingredientes. Con el costo de receta de ElCheff, de mayo a noviembre, los ingredientes cuestan 31 de cada 100 pesos de la venta sin IVA: aquí, unos 27 de los 100 que paga la mesa. Es casi igual a la mediana de 32% de restaurantes de servicio completo. Un ejemplo real: el Menú Ejecutivo de cuatro tiempos en San Jerónimo cuesta 115 pesos de receta sobre 250 sin IVA: 46%.` },
    { title: 'Lo que queda', note: `Hay otros costos que suben con cada persona: personal extra, comisiones de tarjeta, desechables. Todavía no los tenemos medidos; con un margen base de 40% son unos 25 pesos, y es un supuesto. Lo que queda, 34 de cada 100, es el margen: 40% del precio sin IVA. No es utilidad todavía: con eso se pagan la renta, los sueldos fijos, el marketing y, al final, la utilidad. A eso se le llama margen de contribución. Así, cada persona deja ${TKP} pesos sin IVA por 40%: ${Math.round(TKX * M0)} pesos, la contribución por persona. Si solo restáramos ingredientes, quedaría 69%: es el techo, no la cuenta.` },
  ],
  build() {
    const order = COINS.flatMap(([k, n]) => Array(n).fill(k));
    const row = (k, v, t, s = '') => `<div class="p5-lg" data-k="${k}"><i class="${k}"></i><b>$${v}</b><span>${t}</span></div>`;
    const q = MENU.menu_precio - MENU.menu_costo;
    const p = tpl(page('p5 p5-100'), `<h1 class="rv">De cada $100, ¿cuánto nos queda?</h1>${tags(SIN, '<span class="p5-iva real">Costo real de receta, ElCheff</span>')}
      <div class="p5-100g"><div class="p5-coins rv" aria-hidden="true">${order.map((k, i) => `<i data-k="${k}" data-i="${i}"></i>`).join('')}</div>
        <div class="p5-side">
          <div class="p5-lg" data-k="all"><i class="all"></i><b>$100</b><span>lo que paga la mesa</span></div>
          ${row('iva', 14, 'IVA, para el SAT')}${row('ing', 27, 'ingredientes, según ElCheff')}${row('otr', 25, 'otros costos por persona')}${row('que', 34, 'queda: el margen de 40%')}
          <div class="p5-fish" data-step="2" data-until="3">${ic('bowl')}<span><b>$250</b> el Menú Ejecutivo sin IVA</span><em>−</em><span><b>$${Math.round(MENU.menu_costo)}</b> de receta</span><em>=</em><span class="r"><b>$${Math.round(q)}</b> quedan, ${Math.round(q / MENU.menu_precio * 100)}%</span></div>
        </div></div>
      ${rol('entender', 'Entender', 'Margen: lo que queda de cada peso para pagar renta, sueldos, marketing y utilidad')}`);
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
      ${rol('decidir', 'Decidir', 'Equilibrio = costo de la partida ÷ lo que deja cada persona. Cada punto son 20 personas')}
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
    const cards = m => A(m).map(([k, t, tk, n, u, w]) => `<div class="p5-a">${ic(k)}<b class="t">${t}</b><span class="tkt">${tk}</span><div class="n">${n}</div><span class="u">${u} para pagar $10,000</span></div>`).join('');
    const p = tpl(page('p5 p5-acc scroll'), `<div class="p5-hd"><h1 class="rv">Punto de equilibrio por acción</h1>
        <div class="p5-chips rv" role="group" aria-label="Margen"><span>Margen</span>${sMODS.map(([m, l]) => `<button class="${m === M0 ? 'on' : ''}" data-m="${m}">${l}</button>`).join('')}</div></div>${tags(SIN)}
      ${rol('decidir', 'Decidir', 'Equilibrio por acción = $10,000 ÷ (ticket sin IVA × margen)')}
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
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'ROAS y ganancia: dos preguntas',
  src: `Fórmulas estándar: ROAS = venta ÷ gasto; ROAS de equilibrio = 1 ÷ margen. El gasto de $10,000 y las 60 personas son un ejemplo hipotético. Ticket sin IVA: $${TKP} (8_Historia).`,
  steps: [
    { title: 'El ROAS', note: `Dos preguntas distintas, con un ejemplo hipotético. La primera es el ROAS: cuánto vendimos por cada peso que gastamos. Gastamos 10 mil pesos y llegan 60 personas extra. Venden 60 por ${TKP} sin IVA: ${fmt(exSale)} pesos. ROAS de ${exRoas.toFixed(1)}: por cada peso, ${exRoas.toFixed(2)} de venta.` },
    { title: 'La ganancia', note: `La segunda es la ganancia: si nos quedó algo. De esa venta, cada persona deja ${Math.round(exCt)} pesos. 60 por ${Math.round(exCt)} son ${fmt(Math.round(EX.pp * exCt))}; menos los 10 mil de la campaña, quedan ${fmt(Math.round(exGain))} pesos de ganancia.` },
    { title: 'La línea de 2.5', note: 'La regla: con un margen de 40%, el ROAS tiene que pasar de 2.5, que es 1 entre 40%. Se llama ROAS de equilibrio. Abajo de la línea vendimos, pero perdimos. Si el margen fuera 30%, la línea sube a 3.3; con 50%, baja a 2. Por eso no basta el ROAS: hay que saber el margen.' },
  ],
  build() {
    const ppl = Array.from({ length: EX.pp }, () => `<i>${ic('person')}</i>`).join('');
    const ticks = [0, 1, 2, 3, 4, 5, 6];
    const p = tpl(page('p5 p5-roas'), `<h1 class="rv">ROAS y ganancia: dos preguntas</h1>${tags(HIP, SIN)}
      <div class="p5-rg">
        <div class="p5-col rv"><span class="tag">Gastamos</span><b class="mid">$${fmt(EX.cost)}</b><span class="tag">y llegan</span><div class="p5-ppl">${ppl}</div><b class="sm">${EX.pp} personas extra</b></div>
        <div class="p5-col p5-q" data-q="1"><span class="tag">¿Cuánto vendimos por cada peso?</span><b class="big">${exRoas.toFixed(1)}</b><span class="lbl">ROAS</span><p class="fx">${EX.pp} × $${TKP} = $${fmt(Math.round(exSale))}<br>$${fmt(Math.round(exSale))} ÷ $${fmt(EX.cost)} = ${exRoas.toFixed(1)}</p></div>
        <div class="p5-col p5-q" data-q="2"><span class="tag">¿Nos quedó algo?</span><b class="big g">${sMoney(exGain)}</b><span class="lbl">ganancia</span><p class="fx">${EX.pp} × $${Math.round(exCt)} = $${fmt(Math.round(EX.pp * exCt))}<br>$${fmt(Math.round(EX.pp * exCt))} − $${fmt(EX.cost)} = ${sMoney(exGain)}</p></div>
      </div>
      <div class="p5-line p5-q" data-q="3"><div class="p5-ruler"><div class="lose" style="width:${2.5 / 6 * 100}%"><span>vendimos, pero perdimos</span></div><div class="win"><span>ganamos</span></div>
        ${ticks.map(t => `<u style="left:${t / 6 * 100}%">${t}</u>`).join('')}
        <em class="m" style="left:${(1 / .30) / 6 * 100}%">30%</em><em class="m main" style="left:${2.5 / 6 * 100}%">2.5</em><em class="m" style="left:${(1 / .50) / 6 * 100}%">50%</em>
        <span class="ptr" style="left:${exRoas / 6 * 100}%">${exRoas.toFixed(1)}</span></div></div>
      ${rol('decidir', 'Decidir', 'ROAS: venta ÷ gasto. Con margen de 40%, pasar de 2.5 es ganar')}`);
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
      <div class="p5-prg">${HIST.map(([t, pr, f, d, ls], i) => `<div class="p5-pc rv" data-i="${i}"><span class="tag">${t}</span><b class="pb">${Math.round(pr * 100)}%</b><small>${d}</small>
        <dl><dt>Logra de la meta</dt><dd>${Math.round(f * 100)}%</dd><dt>Personas extra</dt><dd data-pers></dd><dt>Dejan</dt><dd data-ct></dd><dt>Costo del plan</dt><dd data-cost></dd></dl>
        <div class="gn"><span>Ganancia</span><b data-gain></b></div></div>`).join('')}</div>
      <div class="p5-pe rv"><div><span class="tag">Ganancia esperada</span><b class="mid" data-ev></b><small>cada resultado por su probabilidad</small></div>
        <div><span class="tag">Probabilidad de no pagarse</span><b class="mid neg">${Math.round(X.plan.no_paga * 100)}%</b><small>los 4 de 9 que no movieron a nadie</small></div>
        <div><span class="tag">Para pagarse basta con</span><b class="mid" data-min></b><small data-minl></small></div></div>
      ${rol('decidir', 'Decidir', 'Valor esperado = cada resultado por su probabilidad, sumados')}`);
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
export const PART5 = [s64, sRUTA, sVER, sINT, sDAT, sLLE, sCON, sFALTA, sFORM, sMARGEN, sBEP, sACC, sROAS, sPRON, sCALC, sMESA];
PART5.forEach((s, i) => s.n = 64 + i);
