/* Parte V: cuánto regresa cada peso del plan de medios y cómo se mide cada paso (diapositivas 64 a 73).
   Todo es 2D. Los márgenes y las personas son ejemplos para explicar; los tickets salen del Excel. */
import { D, SJ, SA, C, $, $$, page, reveal, show, fmt, REDUCE } from './paper.js';
const tpl = (p, html) => { p.innerHTML = html; return p; };

/* ---------- datos ---------- */
const BV = D.base_venta, BM = D.base_mes;
const TK = { [SJ]: BV[SJ].ticket, [SA]: BV[SA].ticket };                          // 590 y 543, sin IVA
const TKP = Math.round((BV[SJ].venta_mes + BV[SA].venta_mes) / (BM[SJ].comensales + BM[SA].comensales)); // 566, las dos sucursales
const M0 = .40;                                                                    // margen de ejemplo
const PLAN = [['Cartelera y pósters', 120000, 'billboard'], ['MUPIs', 20000, 'mupi'], ['Meta Ads', 50000, 'phone'], ['Contenido y creadores', 90000, 'camera'],
  ['Cartas y photospot', 52000, 'menu'], ['BTL, pilotos y CRM', 43000, 'mail'], ['Contingencia', 27000, 'umbrella']];
const TOTAL = PLAN.reduce((a, r) => a + r[1], 0);                                  // 402,000
const be = (cost, tk, m) => Math.ceil(cost / (tk * m));                            // punto de equilibrio en personas
const money = v => (v < 0 ? '−$' : '$') + fmt(Math.abs(Math.round(v)));
const sMoney = v => (v > 0 ? '+' : '') + money(v);
// prende o apaga un elemento que aparece por pasos; al apagarlo se borra lo que dejó la animación
const tog = (e, on) => { const was = e.classList.contains('on'); e.classList.toggle('on', on); if (on && !was && !REDUCE) show(e, { y: 12, dur: .7 }); if (!on) gsap.set(e, { clearProps: 'opacity,transform' }); };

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

/* ============ 64: portada de la quinta parte ============ */
const s64 = {
  n: 64, ch: 'Cuánto regresa', mode: '2d', title: 'Parte V. Cuánto regresa cada peso y cómo se mide',
  steps: [{ note: 'Quinta parte, para el equipo de Marketing: cuánto regresa cada peso del plan de medios y cómo vamos a medir cada paso, desde que alguien ve un anuncio hasta que se sienta a la mesa y vuelve. Todo lo que verán son ejemplos para entender las cuentas: los tickets salen del Excel, pero los costos de cada platillo todavía no llegan.' }],
  build() {
    const p = tpl(page('part p5-part'), `<div class="rv num">V</div><h1 class="rv">Cuánto regresa cada peso y cómo se mide</h1>
      <p class="rv lede">Propuesta de herramientas de medición y fórmulas para el plan de medios, con su nombre en el mundo analítico. Los números son ejemplos; los costos reales de cada platillo llegan después.</p>
      <div class="p5-chain" aria-hidden="true"><span>${ic('coin')}<small>un peso</small></span><i></i><span>${ic('eye')}<small>lo ven</small></span><i></i><span>${ic('table')}<small>se sientan</small></span><i></i><span>${ic('loop')}<small>vuelven</small></span></div>`);
    return { el: p, enter() {
      reveal(p, .1); if (REDUCE) return;
      gsap.fromTo($$('.p5-chain span', p), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .9, delay: i => .8 + i * .35, ease: 'back.out(1.8)' });
      gsap.fromTo($$('.p5-chain i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .5, delay: i => 1.05 + i * .35, ease: 'power2.out' });
    } };
  },
};

/* ============ 65: de cada $100, cuánto queda ============ */
// $100 con IVA: 13.79 de IVA; de los 86.21 sin IVA, 32% ingredientes, 40% queda y el resto otros costos
const COINS = [['iva', 14], ['ing', 28], ['otr', 24], ['que', 34]];
const SUB = [...Array(26).fill('fij'), ...Array(4).fill('mkt'), ...Array(4).fill('uti')];  // las 34 de cerca: marketing 3 a 5, utilidad 3 a 4 (Toast)
const s65 = {
  n: 65, ch: 'Cuánto regresa', mode: '2d', title: 'Margen de contribución: de cada $100, ¿cuánto nos queda?', data: ['8_Historia', 'A52:H81'],
  src: 'Ejemplo para explicar. Ingredientes: mediana de 32% en restaurantes de servicio completo (National Restaurant Association, 2024, vía Toast). Marketing de 3 a 6% y utilidad neta de 3 a 5% de la venta: Toast (EE. UU.). Ceviche: carta de Asadito. Ticket sin IVA: 8_Historia, abril a octubre.',
  steps: [
    { title: 'Lo que paga la mesa', note: 'Empecemos con algo muy simple: cada vez que una mesa paga 100 pesos. Cada moneda es un peso.' },
    { title: 'El IVA', note: 'De esos 100, 14 son IVA. No son nuestros: van al SAT. Por eso todas las cuentas se hacen sin IVA.' },
    { title: 'Los ingredientes', note: 'Luego, los ingredientes. Lo típico en restaurantes de servicio completo es que cuesten 32 de cada 100 pesos del precio sin IVA: aquí, unos 28. Un ejemplo de cómo se calcula: si el pescado cuesta 150 pesos el kilo y al limpiarlo se aprovecha la mitad, el kilo útil cuesta 300. Un ceviche lleva 180 gramos: 54 pesos de pescado, 32% de su precio sin IVA. Son números de ejemplo; los reales los da cocina.' },
    { title: 'Lo que queda', note: 'Hay otros costos que suben con cada persona: personal extra, comisiones de tarjeta, desechables. En el ejemplo son 24. Lo que queda, 34 de cada 100, es el margen: 40% del precio sin IVA. No es utilidad todavía: con eso se pagan la renta, los sueldos fijos, el marketing y, al final, la utilidad. A eso se le llama margen de contribución. Así, cada persona deja 566 pesos sin IVA por 40%: 226 pesos, la contribución por persona. Si solo restáramos ingredientes, quedaría 68%.' },
    { title: 'Las 34, de cerca', note: 'Y de esas 34 monedas, ¿cuántas se van a marketing en la vida real? En restaurantes, lo típico es de 3 a 6 pesos de cada 100 de venta: entre 3 y 5 de nuestras monedas. La utilidad del dueño suele ser de 3 a 5 de cada 100: otras 3 o 4 monedas. Lo demás, de 25 a 28, paga renta, sueldos fijos y servicios. El plan de Asadito equivale a 6.1% de la venta: unas 5 monedas, en la orilla alta. Ojo: para saber si una campaña se paga sí se usan las 34 monedas de cada persona extra, porque una persona extra no sube la renta ni los sueldos fijos.' },
    { title: 'Por qué se mide con las 34', note: 'Por qué la campaña se mide con las 34 completas: la renta y los sueldos fijos cuestan lo mismo si vienen 3,000 o 3,100 personas, y eso ya lo pagan los clientes que llegan solos. Así que las 34 monedas de cada persona extra, unos 226 pesos, son dinero nuevo. La campaña se paga si cada persona extra deja más de lo que costó traerla.' },
  ],
  build() {
    const order = COINS.flatMap(([k, n]) => Array(n).fill(k));
    const row = (k, v, t, s = '') => `<div class="p5-lg" data-k="${k}"><i class="${k}"></i><b>$${v}</b><span>${t}${s ? `<small>${s}</small>` : ''}</span></div>`;
    const p = tpl(page('p5 p5-100'), `<h1 class="rv">Margen de contribución: de cada $100, ¿cuánto nos queda?</h1>
      <div class="p5-100g"><div class="p5-coins rv" aria-hidden="true">${order.map((k, i) => `<i data-k="${k}" data-i="${i}"></i>`).join('')}</div>
        <div class="p5-side">
          <div class="p5-lg" data-k="all"><i class="all"></i><b>$100</b><span>lo que paga la mesa</span></div>
          ${row('iva', 14, 'IVA, para el SAT')}${row('ing', 28, 'ingredientes', 'lo típico: 32 de cada 100 sin IVA')}${row('otr', 24, 'otros costos que suben con cada persona', 'ejemplo')}${row('que', 34, 'queda para renta, sueldos fijos, marketing y utilidad', 'margen de 40%. Solo restando ingredientes, quedaría 68%')}
          <div class="p5-fish" data-step="2" data-until="3">${ic('fish')}<span><b>$150</b> el kg</span><em>÷</em><span><b>50%</b> se aprovecha</span><em>×</em><span><b>180 g</b> en un ceviche</span><em>=</em><span class="r"><b>$54</b> de pescado</span></div>
          <div class="p5-near" data-step="4" data-until="4" data-collapse><span class="tag">Las 34 monedas, de cerca</span>
            <div><i class="fij"></i><b>$25 a $28</b><span>renta, sueldos fijos y servicios</span></div>
            <div><i class="mkt"></i><b>$3 a $5</b><span>marketing: lo típico es 3 a 6% de la venta. El plan de Asadito es 6.1%, unas $5</span></div>
            <div><i class="uti"></i><b>$3 a $4</b><span>utilidad: lo típico es 3 a 5% de la venta</span></div></div>
          <div class="p5-why" data-step="5" data-collapse><span class="tag">¿Por qué la campaña se mide con las 34 completas?</span>
            <div class="w2"><div><span class="pp">${ic('person')}${ic('person')}${ic('person')}</span><b>Los que ya venían</b><span>sus 34 ya pagan renta, sueldos fijos y utilidad</span></div>
              <div class="x"><span class="pp">${ic('person')}</span><b>Cada persona extra</b><span>la renta y los sueldos no suben: sus 34, unos $${Math.round(TKP * M0)}, son dinero nuevo</span></div></div>
            <p>La campaña se paga si cada persona extra deja más de lo que costó traerla.</p></div>
        </div></div>
      <div class="p5-fns">${fn('Costo del platillo, costeo de receta (Food cost)', 'precio por kg ÷ aprovechamiento × gramos', 'Para fijar precios y vigilar cuánto cuesta servir cada plato.', 'data-step="2" data-until="3"')}
        ${fn('Utilidad neta (Net profit margin)', 'lo que queda después de todo ÷ venta', 'Lo que de verdad le queda al dueño. En restaurantes suele ser de 3 a 5 de cada 100.', 'data-step="4" data-until="4" data-collapse')}
        ${fn('Margen de contribución (CM, Contribution Margin)', '(precio sin IVA − costos que suben con cada persona) ÷ precio sin IVA', 'Para saber qué parte de cada venta queda para pagar todo lo demás.', 'data-step="3" data-until="4"')}
        ${fn('Contribución por persona (Contribution per cover)', `ticket sin IVA × margen = $${TKP} × 40% = $${Math.round(TKP * M0)}`, 'Lo que deja cada cliente para pagar lo fijo, el marketing y la utilidad. Una persona extra no sube la renta: por eso su contribución completa se compara con lo que costó traerla.', 'data-step="3" data-until="4"')}</div>`);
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

/* ============ 66: cuántas personas extra paga cada partida ============ */
const MS = [[.30, '30%'], [.40, '40%'], [.50, '50%'], [.68, '68%']];
const s66 = {
  n: 66, ch: 'Cuánto regresa', mode: '2d', title: 'Punto de equilibrio: ¿cuántas personas extra necesita cada partida?', data: ['8_Historia', 'A52:H81'],
  src: 'Presupuesto: plan de medios «Plan a la vista 2027», con IVA, $402,000. Ticket sin IVA de las dos sucursales, abril a octubre: $566 (8_Historia). Margen: ejemplo. Plan de +225 por semana: equipo de Marketing.',
  steps: [{ note: 'El punto de equilibrio de cada partida: cuántas personas extra tienen que llegar para que lo que dejan pague lo que cuesta. Es el costo entre la contribución por persona; se usa para saber, antes de aprobar un gasto, cuántos clientes extra necesita. Cada punto son 20 personas. Con un margen de 40%, la cartelera necesita 531 personas extra; todo el plan, 1,776 en 90 días: unas 69 por semana en cada sucursal. El plan del equipo de Marketing busca 225 por semana, así que la meta está muy por arriba del equilibrio. Pueden cambiar el margen con los botones: con 68%, solo restando ingredientes, todo baja casi a la mitad.' }],
  build() {
    const p = tpl(page('p5 p5-be scroll'), `<div class="p5-hd"><h1 class="rv">Punto de equilibrio: ¿cuántas personas extra necesita cada partida?</h1>
        <div class="p5-chips rv" role="group" aria-label="Margen de ejemplo"><span>Margen</span>${MS.map(([m, l]) => `<button class="${m === M0 ? 'on' : ''}" data-m="${m}">${l}</button>`).join('')}</div></div>
      <div class="p5-fns one rv">${fn('Punto de equilibrio en personas (BEP, Break-Even Point)', 'costo de la partida ÷ contribución por persona', 'Para saber cuántos clientes extra necesita una inversión para pagarse, antes de aprobarla. Cada punto son 20 personas.')}</div>
      <div class="p5-rows">${PLAN.map(([n, c, k]) => `<div class="p5-r rv">${ic(k)}<span class="n">${n}<small>$${fmt(c)}</small></span><div class="p5-dots" data-c="${c}"></div><b class="v" data-c="${c}"></b></div>`).join('')}</div>
      <div class="p5-tot rv"><div><span>Todo el plan</span><b class="big-n" data-tot></b><small>personas extra en 90 días</small></div>
        <div class="p5-vs"><div><i data-w="wk"></i><span><b data-wk></b> por semana en cada sucursal para pagarse</span></div><div><i class="goal" style="--w:100%"></i><span><b>225</b> por semana busca el plan del equipo de Marketing</span></div></div></div>`);
    const draw = (m, anim) => {
      const ct = TKP * m;
      $$('.p5-dots', p).forEach(d => { const n = be(+d.dataset.c, TKP, m), full = Math.floor(n / 20), part = n % 20;
        d.innerHTML = Array.from({ length: full + (part ? 1 : 0) }, (_, i) => `<i${i === full ? ` style="opacity:${(.25 + .75 * part / 20).toFixed(2)}"` : ''}></i>`).join('');
        if (anim && !REDUCE) gsap.fromTo($$('i', d), { scale: 0 }, { scale: 1, duration: .35, stagger: .012, ease: 'back.out(2)' }); });
      $$('.v', p).forEach(v => v.textContent = fmt(be(+v.dataset.c, TKP, m)));
      const tot = be(TOTAL, TKP, m), wk = Math.round(tot / 2 / (90 / 7));
      $('[data-tot]', p).textContent = fmt(tot); $('[data-wk]', p).textContent = wk;
      const bar = $('[data-w="wk"]', p); bar.style.setProperty('--w', (wk / 225 * 100).toFixed(1) + '%');
      if (anim && !REDUCE) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .9, ease: 'expo.out' });
      $$('.p5-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.m === m));
    };
    $$('.p5-chips button', p).forEach(b => b.onclick = () => draw(+b.dataset.m, true));
    return { el: p, enter() { draw(M0, false); reveal(p); if (!REDUCE) { gsap.fromTo($$('.p5-dots i', p), { scale: 0 }, { scale: 1, duration: .4, delay: .7, stagger: .006, ease: 'back.out(2)' }); gsap.fromTo($('[data-w="wk"]', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1.2, delay: 1.2, ease: 'expo.out' }); } } };
  },
};

/* ============ 67: ROAS y ganancia ============ */
const EX = { cost: 10000, pp: 60 };
const s67 = {
  n: 67, ch: 'Cuánto regresa', mode: '2d', title: 'ROAS y ROI: dos preguntas distintas',
  src: 'Fórmulas estándar: ROAS = venta ÷ gasto; ROAS de equilibrio = 1 ÷ margen. Gasto y personas del ejemplo: ilustrativos. Ticket sin IVA: $566 (8_Historia).',
  steps: [
    { title: 'El ROAS', note: 'Dos preguntas distintas. La primera es el ROAS: cuánto vendimos por cada peso que gastamos. Ejemplo: gastamos 10 mil pesos y llegan 60 personas extra. Venden 60 por 566: 33,960 pesos. ROAS de 3.4: por cada peso, 3.40 de venta.' },
    { title: 'La ganancia', note: 'La segunda es la ganancia: si nos quedó algo. De esa venta, cada persona deja 226 pesos. 60 por 226 son 13,584; menos los 10 mil de la campaña, quedan 3,584 pesos de ganancia.' },
    { title: 'La línea de 2.5', note: 'La regla: con un margen de 40%, el ROAS tiene que pasar de 2.5, que es 1 entre 40%. Se llama ROAS de equilibrio. Abajo de la línea vendimos, pero perdimos. Si el margen fuera 30%, la línea sube a 3.3; con 68%, baja a 1.5. Por eso no basta el ROAS: hay que saber el margen.' },
  ],
  build() {
    const sale = EX.pp * TKP, ct = TKP * M0, gain = EX.pp * ct - EX.cost, roas = sale / EX.cost;
    const ppl = Array.from({ length: EX.pp }, () => `<i>${ic('person')}</i>`).join('');
    const ticks = [0, 1, 2, 3, 4, 5, 6];
    const p = tpl(page('p5 p5-roas'), `<h1 class="rv">ROAS y ROI: dos preguntas distintas</h1>
      <div class="p5-rg">
        <div class="p5-col rv"><span class="tag">Gastamos</span><b class="mid">$${fmt(EX.cost)}</b><span class="tag">y llegan</span><div class="p5-ppl">${ppl}</div><b class="sm">${EX.pp} personas extra</b></div>
        <div class="p5-col p5-q" data-q="1"><span class="tag">¿Cuánto vendimos por cada peso?</span><b class="big">${roas.toFixed(1)}</b><span class="lbl">ROAS</span><p class="fx">${EX.pp} × $${TKP} = $${fmt(sale)}<br>$${fmt(sale)} ÷ $${fmt(EX.cost)} = ${roas.toFixed(1)}</p>${fn('Retorno sobre la inversión en publicidad (ROAS, Return On Ad Spend)', 'venta ÷ gasto en medios', 'Para comparar canales y anuncios entre sí. Es el número que reportan Meta y Google.')}</div>
        <div class="p5-col p5-q" data-q="2"><span class="tag">¿Nos quedó algo?</span><b class="big g">${sMoney(gain)}</b><span class="lbl">ganancia</span><p class="fx">${EX.pp} × $${Math.round(ct)} = $${fmt(Math.round(EX.pp * ct))}<br>$${fmt(Math.round(EX.pp * ct))} − $${fmt(EX.cost)} = ${sMoney(gain)}</p>${fn('Ganancia de la campaña y retorno de la inversión (ROI, Return On Investment)', 'personas extra × contribución por persona − gasto', 'Para saber si la campaña dejó dinero, no solo ventas. Dividida entre el gasto da el ROI.')}</div>
      </div>
      <div class="p5-line p5-q" data-q="3"><div class="p5-ruler"><div class="lose" style="width:${2.5 / 6 * 100}%"><span>vendimos, pero perdimos</span></div><div class="win"><span>ganamos</span></div>
        ${ticks.map(t => `<u style="left:${t / 6 * 100}%">${t}</u>`).join('')}
        <em class="m" style="left:${(1 / .30) / 6 * 100}%">30%</em><em class="m main" style="left:${2.5 / 6 * 100}%">2.5</em><em class="m" style="left:${(1 / .68) / 6 * 100}%">68%</em>
        <span class="ptr" style="left:${roas / 6 * 100}%">${roas.toFixed(1)}</span></div>
        <div class="p5-fns one">${fn('ROAS de equilibrio (BE ROAS, Break-Even ROAS)', '1 ÷ margen. Con 40%, 2.5; con 30%, 3.3; con 68%, 1.5', 'La línea mínima que tiene que pasar cada canal para no perder dinero.')}</div></div>`);
    const set = k => $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q - 1));
    return { el: p, enter(k) { reveal(p); set(k); if (!REDUCE) gsap.fromTo($$('.p5-ppl i', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, delay: .6, stagger: .015 }); }, step(k) { set(k); } };
  },
};

/* ============ 68: cada acción tiene su propia cuenta ============ */
const pp10 = (tk, m = M0) => Math.ceil(10000 / (tk * m));
const ACC = [
  ['bowl', 'Comida completa', '<span class="sj">$250</span> y <span class="sa">$211</span> sin IVA', `<span class="sj">${pp10(250)}</span><span class="sa">${pp10(211)}</span>`, 'personas', 'Si quien ya venía cambia a la comida completa, gasta menos.'],
  ['clock', 'After office', '<span class="sj">$546</span> y <span class="sa">$530</span> por persona, mesas desde las 5:30', `<span class="sj">${pp10(546)}</span><span class="sa">${pp10(530)}</span>`, 'personas', 'Se mide con mesas abiertas desde las 5:30, no con venta después de las 6.'],
  ['badge', 'Precio de gafete', `15% de descuento (ejemplo) sobre $${TKP}`, `<span class="was">${pp10(TKP)}</span>${Math.ceil(10000 / (TKP * (.85 - (1 - M0))))}`, 'personas', 'El descuento también lo usa quien ya venía.'],
  ['cake', 'Festejo godín', 'Mesa de 8 (ejemplo)', `${Math.ceil(10000 / (8 * TKP * M0))}`, 'mesas', 'Paquete por definir.'],
  ['taco', 'Lunes de taquiza', 'Precio por definir', '?', 'personas', 'Primero probar formato y ticket.'],
  ['mic', 'Open mic', 'El productor vende boletos; Asadito cobra el consumo', '?', 'asistentes', 'Sin renta de sala. Solo cuenta lo que consumen.'],
];
const s68 = {
  n: 68, ch: 'Cuánto regresa', mode: '2d', title: 'Punto de equilibrio por acción: cada una tiene su propia cuenta', data: ['8_Historia', 'A52:H120'],
  src: 'Tickets sin IVA: 8_Historia y extracción de ElCheff del 3 de diciembre (mesas desde las 5:30, lunes a jueves). Menú Ejecutivo: $290 y $245 con IVA. Descuento de 15% y mesa de 8: ejemplos. Margen de 40%: ejemplo.',
  steps: [{ note: 'Cada acción del plan tiene su propia cuenta, porque cambia el ticket. La pregunta es la misma para todas: cuántas personas necesitamos para pagar 10 mil pesos. La comida completa deja menos por persona: 100 personas en San Jerónimo y 119 en Satélite. El after office, con el ticket de las mesas que abren desde las 5:30: 46 y 48. El precio de gafete: un descuento de 15% sube la exigencia de 45 a 71 personas, porque el descuento también lo usa quien ya venía. El festejo godín se cuenta por mesas: con mesas de 8, 6 mesas. La taquiza y el open mic todavía no tienen precio: la cuenta es la misma en cuanto lo tengan.' }],
  build() {
    const p = tpl(page('p5 p5-acc scroll'), `<h1 class="rv">Punto de equilibrio por acción: cada una tiene su propia cuenta</h1>
      <p class="rv lede p5-rule">¿Cuántas personas pagan <b>$10,000</b>? Margen de 40% (ejemplo). <b class="sj">San Jerónimo</b> y <b class="sa">Satélite</b>.</p>
      <div class="p5-fns rv">${fn('Punto de equilibrio por acción (BEP, Break-Even Point)', '$10,000 ÷ (ticket de esa acción × margen)', 'Para comparar acciones que dejan distinto por persona.')}${fn('Contribución con descuento (Discounted contribution)', 'precio × (1 − descuento) − costo', 'Para ver cuánto se come una promoción de lo que deja cada cliente.')}</div>
      <div class="p5-ag">${ACC.map(([k, t, tk, n, u, w]) => `<div class="p5-a rv">${ic(k)}<b class="t">${t}</b><span class="tkt">${tk}</span><div class="n">${n}</div><span class="u">${u} para pagar $10,000</span><p class="w">${w}</p></div>`).join('')}</div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-a .ic', p), { rotate: -12, scale: .5 }, { rotate: 0, scale: 1, duration: .8, delay: .5, stagger: .08, ease: 'back.out(2)' }); } };
  },
};

/* ============ 69: la calculadora ============ */
const s69 = {
  n: 69, ch: 'Cuánto regresa', mode: '2d', title: 'Análisis de escenarios: muévele y mira qué pasa',
  src: 'Calculadora con ejemplos. Escenarios: la mitad, lo esperado y 1.5 veces, con probabilidades de 25%, 50% y 25% (ejemplo). No guarda nada: al salir, vuelve a empezar.',
  steps: [{ note: 'La calculadora. Elegimos qué pagamos, cuántas personas extra creemos que llegan, cuántas de ellas habrían venido de todos modos, el ticket y el margen. Abajo salen el ROAS, la ganancia y el punto de equilibrio, y los tres escenarios: si llega la mitad, lo esperado o una vez y media. El valor esperado pondera los tres; el riesgo es lo que perdemos si sale el bajo. No guarda nada: es para pensar juntos.' }],
  build() {
    const OPTS = [...PLAN.map(r => [r[0], r[1]]), ['Todo el plan', TOTAL]];
    const p = tpl(page('p5 p5-calc scroll'), `<h1 class="rv">Análisis de escenarios: muévele y mira qué pasa</h1>
      <div class="p5-cg">
        <div class="p5-in rv">
          <span class="p5-l">¿Qué pagamos?</span><div class="p5-chips w">${OPTS.map(([n, c], i) => `<button data-i="${i}">${n}</button>`).join('')}</div>
          <label><span class="p5-l">Personas extra que llegan<b data-o="pers"></b></span><input type="range" data-k="pers" min="0" step="10"></label>
          <label><span class="p5-l">De esas, ya habrían venido<b data-o="ya"></b></span><input type="range" data-k="ya" min="0" max="60" step="5"></label>
          <label><span class="p5-l">Ticket sin IVA por persona<b data-o="tk"></b></span><input type="range" data-k="tk" min="200" max="800" step="1"><small class="mk"><span>Comida completa $250</span><span>Satélite $543</span><span>San Jerónimo $590</span></small></label>
          <label><span class="p5-l">Margen<b data-o="m"></b></span><input type="range" data-k="m" min="20" max="75" step="1"><small class="mk"><span>ejemplo 40%</span><span>solo ingredientes 68%</span></small></label>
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
    const st = {}, inp = k => $(`input[data-k="${k}"]`, p), out = k => $(`[data-o="${k}"]`, p);
    const choose = (i, anim) => {
      st.sel = i; st.inv = OPTS[i][1];
      const b0 = be(st.inv, TKP, M0), mx = Math.max(100, Math.ceil(b0 * 3 / 100) * 100);
      inp('pers').max = mx; st.pers = Math.round(b0 * 1.6 / 10) * 10;
      $$('.p5-chips button', p).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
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
    $$('.p5-chips button', p).forEach(b => b.onclick = () => choose(+b.dataset.i, true));
    $$('input', p).forEach(i => i.oninput = () => { st[i.dataset.k] = +i.value; calc(false); });
    const reset = () => { Object.assign(st, { ya: 20, tk: TKP, m: M0 * 100 }); choose(OPTS.length - 1, false); };
    return { el: p, enter() { reset(); reveal(p); }, leave() { reset(); } };
  },
};

/* ============ 70: el tablero de cuatro ventanas (balanced scorecard) ============ */
const BSC = [
  ['money', 'Dinero', '¿La campaña se paga?', [['Personas extra contra el equilibrio', 'Punto de venta, cada semana', '1,776 en 90 días'], ['ROAS de las personas extra', 'Punto de venta y plan de medios', 'arriba de 2.5'], ['Venta por semana', 'Punto de venta', 'hoy $259,857 y $254,906']]],
  ['heart', 'Clientes', '¿Nos eligen y vuelven?', [['Clientes nuevos al mes', 'SevenRooms', `hoy ${D.regreso[SJ].nuevos_mes.prom} y ${D.regreso[SA].nuevos_mes.prom}`], ['Regresan de cada 100', 'SevenRooms', `hoy ${D.regreso[SJ].de_100} y ${D.regreso[SA].de_100}; meta 10 y 14`], ['Calificación en Google', 'Google Business Profile', `hoy ${D.google[SJ].calif} y ${D.google[SA].calif}`]]],
  ['gear', 'Cómo lo hacemos', '¿Sale el plan como se diseñó?', [['Piezas del plan a tiempo', 'Calendario de medios', 'cartelera, MUPIs, pauta'], ['Mesas con «¿dónde nos viste?»', 'SevenRooms', 'hoy ninguna'], ['Códigos y QR que funcionan', 'Punto de venta y GA4', 'cada canal con el suyo']]],
  ['team', 'Equipo', '¿El equipo sabe y registra?', [['Meseros que conocen las promociones', 'Visita sorpresa', 'cada 2 semanas'], ['Datos completos en SevenRooms', 'SevenRooms, por turno', 'nombre, teléfono y motivo']]],
];
const s70 = {
  n: 70, ch: 'Cómo medir cada paso', mode: '2d', title: 'Balanced Scorecard: un tablero con cuatro ventanas', data: ['8_Historia', 'A52:H120'],
  src: 'Marco: balanced scorecard, Kaplan y Norton (Harvard Business Review, 1992). Punto de partida al 31 de octubre: 8_Historia, SevenRooms y Google. Venta por semana: venta sin IVA del mes × 7 ÷ 30.4.',
  steps: [{ note: 'Antes de medir cada paso, el tablero completo: un balanced scorecard, cuatro ventanas que se miran juntas, como los relojes de un avión. Se lee de abajo hacia arriba. Si el equipo sabe las promociones y registra bien, el plan sale como se diseñó; si el plan sale bien, los clientes nos eligen y vuelven; y si vuelven, llega el dinero. Cada ventana tiene dos o tres indicadores con su semáforo: verde, llegamos a la meta; amarillo, ojo; rojo, hay que cambiar algo. Se decide con la tendencia de cuatro semanas, no con una semana roja. Las metas de cada indicador se ponen al diseñar las pruebas.' }],
  build() {
    const wk = s => Math.round(BV[s].venta_mes * 7 / 30.4);
    BSC[0][3][2][2] = `hoy $${fmt(wk(SJ))} y $${fmt(wk(SA))}`;
    const p = tpl(page('p5 p5-bsc scroll'), `<div class="p5-hd"><h1 class="rv">Balanced Scorecard: un tablero con cuatro ventanas</h1>
        <div class="p5-sem rv"><span><i class="g"></i>llegamos</span><span><i class="y"></i>ojo</span><span><i class="r"></i>hay que cambiar algo</span></div></div>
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

/* ============ 71: del anuncio a la mesa ============ */
const PATH = [
  ['eye', 'Lo ve', ['Meta Ads Manager: alcance', 'Reporte de creadores: vistas', 'Reporte del proveedor de cartelera: impactos']],
  ['bulb', 'Lo recuerda', ['Encuesta en mesa: ¿dónde nos viste?', 'Google Trends: búsquedas de «Asadito de Mar»']],
  ['search', 'Nos busca', ['Google Business Profile: llamadas, cómo llegar, menú', 'Google Analytics 4 (GA4) con UTM', 'QR con UTM', 'Google Ads, pronto']],
  ['door', 'Llega', ['SevenRooms: reservas y de dónde vienen', 'Punto de venta (Simphony y ElCheff): personas']],
  ['plate', 'Pide', ['Punto de venta: ticket', 'Código de la promoción']],
  ['loop', 'Vuelve', ['SevenRooms: visitas por cliente', 'CRM por WhatsApp y correo']],
  ['star', 'Nos recomienda', ['Google Business Profile: reseñas', 'Encuesta NPS', 'Menciones y fotos (UGC)']],
];
const s71 = {
  n: 71, ch: 'Cómo medir cada paso', mode: '2d', title: 'Embudo de conversión: del anuncio a la mesa',
  src: 'Herramientas: Meta Ads, Google Business Profile, GA4, SevenRooms, punto de venta (Simphony y ElCheff) y encuesta en mesa. Google Ads entra después.',
  steps: [
    { title: 'Los siete pasos', note: 'Del anuncio a la mesa hay siete pasos: lo ve, lo recuerda, nos busca, llega, pide, vuelve y nos recomienda. El plan de medios trabaja sobre todos, pero cada medio empuja un paso distinto.' },
    { title: 'Con qué se mide cada paso', note: 'Y cada paso tiene con qué medirse. Que nos vea: el alcance de Meta, las vistas de los creadores y los impactos que reporta el proveedor de cartelera. Que nos recuerde: la pregunta en mesa y las búsquedas de la marca. Que nos busque: Google Business Profile, con llamadas, cómo llegar y clics al menú; GA4 con UTM y los QR. Que llegue y pida: SevenRooms y el punto de venta. Que vuelva: SevenRooms. Que nos recomiende: reseñas, fotos y menciones. Google Ads se suma pronto.' },
  ],
  build() {
    const p = tpl(page('p5 p5-path scroll'), `<h1 class="rv">Embudo de conversión: del anuncio a la mesa</h1>
      <div class="p5-pg">${PATH.map(([k, t, tools], i) => `<div class="p5-st" style="--i:${i}"><div class="ico">${ic(k)}</div><b>${t}</b><ul class="tl">${tools.map(x => `<li${/pronto/.test(x) ? ' class="soon"' : ''}>${x}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="p5-fns one p5-q">${fn('Embudo de conversión y su tasa (Conversion funnel, CVR)', 'tasa de cada paso = los que pasan al siguiente ÷ los que llegaron a ese paso', 'Para ver en qué paso se pierde la gente y a qué medio le toca empujarlo.')}</div>`);
    const set = (k, anim) => { $$('.p5-q', p).forEach(e => tog(e, k >= 1)); const tl = $$('.tl', p), was = tl[0].classList.contains('on'); tl.forEach(e => e.classList.toggle('on', k >= 1)); if (anim && k >= 1 && !was && !REDUCE) gsap.fromTo($$('.tl li', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: 'expo.out' }); };
    return { el: p, enter(k) {
      reveal(p); set(k, true); if (REDUCE) return;
      gsap.fromTo($$('.p5-st', p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, delay: i => .4 + i * .16, ease: 'expo.out' });
      gsap.fromTo($$('.p5-st .ico', p), { scale: .3 }, { scale: 1, duration: .8, delay: i => .45 + i * .16, ease: 'back.out(2)' });
    }, step(k) { set(k, true); } };
  },
};

/* ============ 72: cada anuncio deja una huella ============ */
const TRACE = [
  [['billboard', 'mupi'], 'Cartelera, pósters y MUPIs', [['qr', 'Un QR distinto en cada cartel'], ['chat', 'Pregunta en mesa: ¿dónde nos viste?']]],
  [['phone'], 'Meta Ads', [['tag', 'UTM en cada anuncio'], ['loop', 'Las ventas regresan a Meta (API de conversiones)']]],
  [['camera'], 'Creadores', [['tag', 'Un código propio por creador']]],
  [['menu'], 'Cartas y photospot', [['camera', 'Fotos etiquetadas y menciones']]],
  [['mail'], 'Correspondencia a oficinas', [['qr', 'Un QR por empresa'], ['badge', 'Precio de gafete con código']]],
  [['chat'], 'CRM: WhatsApp y correo', [['team', 'Un grupo de 10 a 20% que no recibe el mensaje']]],
];
const s72 = {
  n: 72, ch: 'Cómo medir cada paso', mode: '2d', title: 'Atribución por canal: cada anuncio deja una huella',
  src: 'Grupo sin mensaje: práctica de medición de incrementalidad (Olo, Meta y Google). API de conversiones de Meta: desde mayo de 2025 incluye las ventas en tienda.',
  steps: [{ note: 'Para saber de dónde viene cada persona, cada anuncio tiene que dejar una huella. La cartelera, un QR distinto en cada cartel y la pregunta en mesa. Meta, UTM en cada anuncio, y podemos regresarle las ventas con la API de conversiones. Cada creador, su código. Las cartas y el photospot, fotos y menciones. La correspondencia a oficinas, un QR por empresa y el código del precio de gafete. Y el CRM, un grupo de 10 a 20% que no recibe el mensaje: así sabemos cuántos habrían venido de todos modos. Las huellas dicen quién usó el canal; no dicen quién habría venido sin él. Eso es lo que sigue.' }],
  build() {
    const p = tpl(page('p5 p5-tr scroll'), `<h1 class="rv">Atribución por canal: cada anuncio deja una huella</h1>
      <div class="p5-tg">${TRACE.map(([ks, n, hs]) => `<div class="p5-t rv"><div class="c">${ks.map(k => ic(k)).join('')}<b>${n}</b></div><div class="f">${ic('foot')}${ic('foot')}${ic('foot')}</div><div class="h">${hs.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}</div></div>`).join('')}</div>
      <div class="p5-fns rv">${fn('Atribución por canal (Channel attribution)', 'visitas con la huella del canal ÷ todas las visitas con huella', 'Para saber qué canal usó cada persona. No dice quién habría venido de todos modos.')}${fn('Etiquetas UTM (UTM, Urchin Tracking Module)', 'utm_source, utm_medium y utm_campaign en cada liga y cada QR', 'Para que Google Analytics 4 sepa de qué anuncio vino cada visita.')}${fn('Prueba con grupo de control (Holdout test)', 'visitas del grupo con mensaje − visitas del grupo sin mensaje', 'Para saber cuántas visitas trajo de verdad el mensaje.')}</div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-t .f svg', p), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .35, delay: i => .7 + i * .1, ease: 'power2.out' }); } };
  },
};

/* ============ 73: cuánto trajo de verdad ============ */
const s73 = {
  n: 73, ch: 'Cómo medir cada paso', mode: '2d', title: 'Diferencias en diferencias: ¿cuánto trajo de verdad la campaña?',
  src: 'Método: diferencias en diferencias, contra los días de la semana sin acción y el periodo previo. Ejemplo ilustrativo. Cuaresma 2027: del 10 de febrero al 28 de marzo. Revisiones: línea de tiempo de la Fase 3.',
  steps: [
    { title: 'Las dos plantas', note: 'La pregunta final: cuánto trajo de verdad la campaña. Piensen en dos plantas iguales. A una la regamos: son los días con la acción. A la otra no: los días sin acción. Las dos crecen un poco solas, por ejemplo por la Cuaresma, que en un restaurante de mariscos sí mueve. La que regamos pasa de 10 a 16; la otra, de 10 a 12. Lo que hizo el riego no son 6, son 4: lo que creció una menos lo que creció la otra. Eso se llama diferencias en diferencias.' },
    { title: 'Cuándo lo revisamos', note: 'Y lo revisamos en fechas fijas: arranque el 1 de febrero, revisiones el 2 y el 31 de marzo y cierre el 1 de mayo. La Cuaresma va del 10 de febrero al 28 de marzo y Semana Santa del 21 al 28: esas semanas se comparan siempre contra los días sin acción de la misma semana, nunca solas, porque las dos sucursales arrancan a la vez.' },
  ],
  build() {
    const pl = (cls, h0, h1, lab, water) => `<div class="p5-pl ${cls}"><div class="pot">${water ? `<span class="dr">${ic('drop')}${ic('drop')}</span>` : ''}<div class="stem" style="--h0:${h0};--h1:${h1}">${ic('leaf')}</div></div><b>${lab}</b><span class="nums">10 <i>→</i> <em>${h1}</em></span></div>`;
    const days = [['1 feb', 'Arranca', 0], ['2 mar', 'Revisión', 29], ['31 mar', 'Revisión', 58], ['1 may', 'Cierre', 89]];
    const L = d => (d / 89 * 100).toFixed(2);
    const p = tpl(page('p5 p5-did scroll'), `<h1 class="rv">Diferencias en diferencias: ¿cuánto trajo de verdad la campaña?</h1>
      <div class="p5-dg"><div class="p5-plants rv">${pl('w', 10, 16, 'Con la acción', true)}${pl('n', 10, 12, 'Sin la acción', false)}</div>
        <div class="p5-dx rv"><p class="fx"><b>(16 − 10)</b> − <b>(12 − 10)</b></p><b class="big">4</b><p class="u">es lo que trajo la acción. Lo demás habría pasado igual.</p>${fn('Diferencias en diferencias (DiD, Difference-in-Differences)', '(después − antes, con acción) − (después − antes, sin acción)', 'Para separar lo que hizo una acción de lo que habría pasado igual, como la Cuaresma.')}</div></div>
      <div class="p5-cal p5-q" data-q="1"><div class="tr"><i class="cu" style="left:${L(9)}%;width:${(L(55) - L(9)).toFixed(2)}%"><span>Cuaresma</span></i><i class="ss" style="left:${L(48)}%;width:${(L(55) - L(48)).toFixed(2)}%"><span>Semana Santa</span></i>
        ${days.map(([d, t, x]) => `<u style="left:${L(x)}%"><b>${d}</b><span>${t}</span></u>`).join('')}</div></div>`);
    const grow = () => { if (REDUCE) return; $$('.stem', p).forEach((s, i) => gsap.fromTo(s, { '--g': 0 }, { '--g': 1, duration: 1.8, delay: .6 + i * .2, ease: 'expo.out' })); gsap.fromTo($$('.dr svg', p), { y: -18, opacity: 0 }, { y: 4, opacity: 1, duration: .7, delay: .3, stagger: .25, repeat: 1, ease: 'power1.in' }); };
    const set = k => $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q));
    return { el: p, enter(k) { reveal(p); set(k); grow(); }, step(k) { set(k); } };
  },
};

/* ============ nuevas: todo junto, alcance, costo por paso, cliente, marca, regreso, vanidad y mapa ============ */
const VM = BV[SJ].venta_mes + BV[SA].venta_mes;                 // venta sin IVA de un mes, las dos sucursales
const MER3 = VM * 3 / TOTAL, PCT = TOTAL / 3 / VM;              // 16.5 y 6.1%
const ROMI_P = 2500, ROMI = (ROMI_P * TKP * M0 - TOTAL) / TOTAL;  // ejemplo

/* todo el plan junto: MER, % de ventas y ROMI */
const sMER = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'MER y ROMI: tres maneras de ver todo el plan', data: ['8_Historia', 'A52:H81'],
  src: 'Venta sin IVA de las dos sucursales, abril a octubre (8_Historia): $' + fmt(VM) + ' al mes. Plan de medios: $402,000 con IVA en 3 meses. Referencia de gasto en marketing: Toast (EE. UU.), de 3 a 6% de la venta. ROMI con 2,500 personas extra y margen de 40%: ejemplo.',
  steps: [{ note: 'Tres maneras de ver todo el plan junto. La primera, el MER: toda la venta entre todo el gasto de marketing. En 3 meses Asadito vende unos 6.6 millones sin IVA; entre 402 mil da 16.5. Ojo: incluye lo que se vendería sin campaña, por eso sirve para vigilar la mezcla, no para decir si la campaña funcionó. La segunda, cuánto de la venta se va en marketing: 134 mil al mes contra 2.2 millones de venta, 6.1%, apenas arriba del 3 a 6% que sugiere Toast en Estados Unidos. La tercera, el ROMI: la ganancia de las personas extra contra lo que costó. Si llegaran 2,500 personas extra con margen de 40%, dejarían 566 mil; menos 402 mil, quedan 164 mil: un ROMI de 41%.' }],
  build() {
    const bar = Array.from({ length: 100 }, (_, i) => `<i class="${i < Math.round(PCT * 100) ? 'on' : ''}"></i>`).join('');
    const p = tpl(page('p5 p5-mer scroll'), `<h1 class="rv">MER y ROMI: tres maneras de ver todo el plan</h1>
      <div class="p5-rg">
        <div class="p5-col rv"><span class="tag">Toda la venta por cada peso de marketing</span><b class="big">${MER3.toFixed(1)}</b><p class="fx">$${fmt(VM * 3)} en 3 meses ÷ $${fmt(TOTAL)}</p>
          ${fn('Eficiencia de marketing (MER, Marketing Efficiency Ratio)', 'venta total ÷ gasto total de marketing', 'Para vigilar todo el gasto junto. Incluye lo que se vendería sin campaña.')}</div>
        <div class="p5-col rv"><span class="tag">De cada $100 que vendemos, a marketing</span><b class="big">${(PCT * 100).toFixed(1)}%</b><div class="p5-pct">${bar}</div>
          ${fn('Inversión en marketing sobre ventas (Marketing spend as % of sales)', 'gasto de marketing ÷ venta', 'Para saber si el presupuesto es del tamaño del negocio. Toast, en EE. UU., sugiere de 3 a 6%.')}</div>
        <div class="p5-col rv"><span class="tag">Ganancia por cada peso, si llegan ${fmt(ROMI_P)} extra</span><b class="big g">${Math.round(ROMI * 100)}%</b><p class="fx">${fmt(ROMI_P)} × $${Math.round(TKP * M0)} = $${fmt(Math.round(ROMI_P * TKP * M0))}<br>($${fmt(Math.round(ROMI_P * TKP * M0))} − $${fmt(TOTAL)}) ÷ $${fmt(TOTAL)}</p>
          ${fn('Retorno de la inversión en marketing (ROMI, Return On Marketing Investment)', '(contribución de las personas extra − gasto) ÷ gasto', 'Para decir si el plan completo dejó dinero. Es el ROI aplicado al marketing.')}</div>
      </div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-pct i.on', p), { scale: 0 }, { scale: 1, duration: .4, delay: .8, stagger: .08, ease: 'back.out(2)' }); } };
  },
};

/* cuánto cuesta que nos vean: impresiones, alcance, frecuencia, CPM */
const CPMREF = [['Facebook, Instagram, Waze o Maps', 25, 'phone'], ['Stopper de Metrobús', 4.30, 'mupi']];  // plan de CPK, 2023, en pesos
const sCPM = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'CPM, alcance y frecuencia: ¿cuánto cuesta que nos vean?',
  src: 'CPM de referencia: plan de California Pizza Kitchen (2023), en anexos de la Fase 3. Impresiones, alcance y frecuencia de Meta Ads: ejemplo.',
  steps: [
    { title: 'Impresiones y alcance', note: 'Primero, que nos vean. Las impresiones son las veces que se ve un anuncio; el alcance son las personas distintas que lo vieron; y la frecuencia es cuántas veces lo vio cada una. Ejemplo con Meta: 50 mil pesos con un CPM de 25 pesos, la referencia del plan de California Pizza Kitchen, compran 2 millones de impresiones. Si las vieron 400 mil personas, cada una lo vio 5 veces.' },
    { title: 'El costo por mil', note: 'El CPM es lo que cuesta que nos vean mil veces. Sirve para comparar medios distintos con la misma regla. En la referencia de CPK, Metrobús costaba 4.30 por mil y Facebook 25. Pero ver no es venir: el CPM no dice nada de cuántos llegan a la mesa.' },
  ],
  build() {
    const imp = 50000 / 25 * 1000, reach = 400000, fr = imp / reach;
    const mx = Math.max(...CPMREF.map(r => r[1]));
    const p = tpl(page('p5 p5-cpm scroll'), `<h1 class="rv">CPM, alcance y frecuencia: ¿cuánto cuesta que nos vean?</h1>
      <div class="p5-cg2">
        <div class="rv"><div class="p5-eyes" aria-hidden="true">${Array.from({ length: 5 }, () => `<span>${ic('person')}<i>${Array.from({ length: 5 }, () => ic('eye')).join('')}</i></span>`).join('')}</div>
          <p class="p5-cap">Cada persona vio el anuncio <b>${fr}</b> veces</p>
          <div class="p5-fns">${fn('Impresiones (Impressions)', `$50,000 ÷ $25 × 1,000 = ${fmt(imp)}`, 'Cuántas veces se vio un anuncio. Lo reporta cada medio.')}${fn('Alcance (Reach)', `${fmt(reach)} personas distintas (ejemplo)`, 'A cuántas personas distintas llegamos.')}${fn('Frecuencia (Frequency)', `impresiones ÷ alcance = ${fr}`, 'Cuántas veces vio el anuncio cada persona. Muy poca no se recuerda; demasiada cansa.')}${fn('Puntos de rating (GRP, Gross Rating Points)', 'alcance en % de la gente de la zona × frecuencia', 'Para medir cartelera y MUPIs con la misma regla que la tele.')}</div></div>
        <div class="p5-st2 p5-q" data-q="1"><span class="tag">Costo por mil impresiones, referencias</span>
          <div class="p5-hb">${CPMREF.map(([n, v, k]) => `<div><span>${ic(k)}${n}</span><i style="--w:${(v / mx * 100).toFixed(1)}%"></i><b>$${v.toFixed(2)}</b></div>`).join('')}</div>
          ${fn('Costo por mil (CPM, Cost Per Mille)', 'gasto ÷ impresiones × 1,000', 'Para comparar medios distintos con la misma regla. Ver no es venir: no dice cuántos llegan.')}</div>
      </div>`);
    const set = k => $$('.p5-q', p).forEach(e => tog(e, k >= +e.dataset.q));
    return { el: p, enter(k) { reveal(p); set(k); if (!REDUCE) gsap.fromTo($$('.p5-eyes .ic', p), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .35, delay: .5, stagger: .025, ease: 'back.out(2)' }); }, step(k) { set(k); } };
  },
};

/* cada paso del embudo cuesta más */
const FUN = (() => { const g = 50000, imp = 2000000, cl = imp * .01, rs = cl * .02, vi = rs * .8; return { g, rows: [
  ['eye', 'Lo ven', imp, 'impresiones', g / imp * 1000, 'Costo por mil (CPM, Cost Per Mille)', 'gasto ÷ impresiones × 1,000'],
  ['search', 'Le dan clic', cl, 'clics, 1 de cada 100', g / cl, 'Costo por clic (CPC, Cost Per Click) y tasa de clics (CTR, Click-Through Rate)', 'gasto ÷ clics; clics ÷ impresiones'],
  ['cal', 'Reservan o llaman', rs, 'reservas, 2 de cada 100 clics', g / rs, 'Costo por contacto (CPL, Cost Per Lead)', 'gasto ÷ reservas, llamadas o mensajes'],
  ['table', 'Se sientan', vi, 'visitas, 8 de cada 10 reservas', g / vi, 'Costo por visita o por cliente (CPA, Cost Per Acquisition)', 'gasto ÷ personas que llegaron'],
] }; })();
const sFUN = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'Costo por etapa del embudo: cada paso cuesta más',
  src: 'Ejemplo ilustrativo con Meta Ads ($50,000). CPM de $25: referencia del plan de California Pizza Kitchen (2023). Tasas de clic, reserva y llegada: ejemplo. Contribución por persona: $566 × 40% (ejemplo).',
  steps: [{ note: 'Cada paso del embudo cuesta más, porque en cada uno se queda gente. Con los mismos 50 mil pesos de Meta: 2 millones de impresiones a 25 pesos el millar; si 1 de cada 100 da clic, son 20 mil clics a 2.50; si 2 de cada 100 clics reservan o llaman, 400 reservas a 125 pesos; y si llegan 8 de cada 10, 320 visitas a 156 pesos cada una. La pregunta final: ¿cuesta menos traer a una persona que lo que deja? Aquí cada visita deja 226 y cuesta 156: sí paga, pero solo si esas personas no habrían venido de todos modos.' }],
  build() {
    const mx = FUN.rows[0][2], ct = TKP * M0;
    const p = tpl(page('p5 p5-fun scroll'), `<h1 class="rv">Costo por etapa del embudo: cada paso cuesta más</h1>
      <p class="rv lede p5-rule">Los mismos <b>$50,000</b> de Meta Ads, paso por paso (ejemplo).</p>
      <div class="p5-fl">${FUN.rows.map(([k, t, n, u, c, nm, f], i) => `<div class="p5-fr rv"><div class="ico">${ic(k)}</div><div class="bw"><i style="--w:${Math.max(3, Math.pow(n / mx, .32) * 100).toFixed(1)}%"></i><span><b>${fmt(n)}</b> ${u}</span></div><div class="c"><b>$${c < 10 ? c.toFixed(2) : fmt(Math.round(c))}</b><span>cada uno</span></div>${fn(nm, f, '')}</div>`).join('')}</div>
      <div class="p5-vsr rv"><span>Cada visita cuesta <b class="neg">$${Math.round(FUN.rows[3][4])}</b> y deja <b class="pos">$${Math.round(ct)}</b></span>
        ${fn('Tasa de redención (Redemption rate)', 'códigos o cupones usados ÷ entregados', 'Para medir promociones, QR y correspondencia: cuántos de los que recibieron la oferta la usaron.')}</div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-fr .bw i', p), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: 1, delay: i => .5 + i * .2, ease: 'expo.out' }); } };
  },
};

/* cuánto cuesta un cliente nuevo y cuánto vale */
const CAC_EX = 200, RET = .06;
const sCAC = {
  n: 0, ch: 'Cuánto regresa', mode: '2d', title: 'CAC y CLV: ¿cuánto cuesta un cliente nuevo y cuánto vale?', data: ['3_Regreso'],
  src: 'Regreso: 5 y 7 de cada 100 clientes nuevos (8_Historia); se usa 6 para el ejemplo. Costo por cliente nuevo de $200 y 4 visitas al año: ejemplos. La regla de 3 a 1 viene de empresas de software; no hay una regla publicada para restaurantes.',
  steps: [{ note: 'Cuánto cuesta un cliente nuevo y cuánto vale. El costo de adquisición, CAC, es lo que gastamos entre los clientes nuevos que llegaron: por ejemplo, 200 pesos. El valor de vida, CLV, es todo lo que deja ese cliente mientras siga viniendo. Hoy regresan entre 5 y 7 de cada 100, así que un cliente nuevo deja poco más de una visita: unos 240 pesos. Si viniera 4 veces al año, dejaría 906. La relación entre los dos dice si vale la pena: hoy 240 contra 200 apenas alcanza; con 4 visitas, cada peso regresa 4.5. Por eso subir el regreso cambia toda la cuenta.' }],
  build() {
    const ct = TKP * M0, v1 = ct * (1 + RET), v4 = ct * 4;
    const pig = (v, k, t) => `<div class="p5-pig"><div class="cn">${Array.from({ length: k }, () => ic('coin')).join('')}</div><b>$${fmt(Math.round(v))}</b><span>${t}</span></div>`;
    const p = tpl(page('p5 p5-cac scroll'), `<h1 class="rv">CAC y CLV: ¿cuánto cuesta un cliente nuevo y cuánto vale?</h1>
      <div class="p5-cg3">
        <div class="rv"><span class="tag">Cuesta traerlo (ejemplo)</span><b class="big neg">$${CAC_EX}</b>
          ${fn('Costo de adquisición de cliente (CAC, Customer Acquisition Cost)', 'gasto de marketing ÷ clientes nuevos', 'Para saber cuánto pagamos por cada cliente que llega por primera vez.')}</div>
        <div class="rv"><span class="tag">Lo que deja mientras siga viniendo</span><div class="p5-pigs">${pig(v1, 1, 'hoy: regresan 6 de cada 100')}${pig(v4, 4, 'si viniera 4 veces al año')}</div>
          ${fn('Valor de vida del cliente (CLV o LTV, Customer Lifetime Value)', 'contribución por visita × visitas que hará', 'Para saber cuánto podemos pagar por traer a alguien.')}</div>
        <div class="rv"><span class="tag">Cada peso invertido regresa</span><div class="p5-ratio"><span><b>${(v1 / CAC_EX).toFixed(1)}</b> hoy</span><span><b class="pos">${(v4 / CAC_EX).toFixed(1)}</b> con 4 visitas</span></div>
          ${fn('Relación valor y costo (LTV:CAC)', 'CLV ÷ CAC', 'Para decidir si conviene seguir pagando por clientes nuevos. La regla de 3 a 1 viene del software, no de restaurantes.')}
          ${fn('Periodo de recuperación (Payback period)', `CAC ÷ contribución por visita = ${(CAC_EX / ct).toFixed(1)} visitas`, 'Cuántas visitas tarda un cliente en pagar lo que costó traerlo.')}</div>
      </div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.p5-pig .ic', p), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, delay: i => .7 + i * .2, ease: 'bounce.out' }); } };
  },
};

/* nos conocen: marca */
const sMARCA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Brand tracking: ¿nos conocen?', data: ['6_Voz_del_Cliente'],
  src: 'Encuesta en mesa de la agencia, 167 respuestas del 24 de septiembre al 31 de octubre. Google Business Profile de San Jerónimo, junio a noviembre: 13 de cada 100 búsquedas usan el nombre de la marca.',
  steps: [{ note: 'Antes de que alguien venga, tiene que conocernos. Hoy, 53 de cada 100 personas en mesa dicen que nos vieron al pasar y solo 4 por un anuncio. Y en Google, de cada 100 búsquedas que encuentran a San Jerónimo, solo 13 usan nuestro nombre: las demás buscan mariscos o restaurantes cerca. Si la campaña funciona, esos dos números suben: más gente que llega por un anuncio y más gente que nos busca por nombre. Para medirlo usamos la pregunta en mesa, la recordación con y sin ayuda, y la participación de búsquedas frente a la competencia.' }],
  build() {
    const dots = (n, c) => `<div class="dg">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? c : ''}"></i>`).join('')}</div>`;
    const p = tpl(page('p5 p5-marca scroll'), `<h1 class="rv">Brand tracking: ¿nos conocen?</h1>
      <div class="p5-cg3">
        <div class="rv"><span class="tag">De cada 100 en mesa, nos conocieron</span><div class="p5-two"><div><b class="mid">53</b><span>al pasar</span>${dots(53, 'on')}</div><div><b class="mid">4</b><span>por un anuncio</span>${dots(4, 'on')}</div></div>
          ${fn('Origen declarado (How did you hear about us)', 'respuestas de un canal ÷ respuestas totales', 'Para saber por dónde llega la gente, aunque sea lo que la gente recuerda.')}</div>
        <div class="rv"><span class="tag">De cada 100 búsquedas en Google, con nuestro nombre</span><b class="big">13</b>
          ${fn('Búsquedas de marca (Branded search share)', 'búsquedas con el nombre ÷ búsquedas totales del perfil', 'Si la campaña funciona, más gente nos busca por nombre.')}
          ${fn('Participación de búsquedas (SOS, Share of Search)', 'búsquedas de nuestra marca ÷ búsquedas de la marca y sus competidores', 'Una señal temprana de cuánto pesamos en la mente de la gente.')}</div>
        <div class="rv"><span class="tag">Otras formas de medirlo</span>
          ${fn('Recordación de marca (Brand recall)', 'quienes nos mencionan solos ÷ encuestados; con ayuda, quienes nos reconocen en una lista', 'Para saber si la gente nos recuerda sin que se lo digamos.')}
          ${fn('Participación de voz (SOV, Share of Voice)', 'nuestros anuncios o menciones ÷ los de toda la categoría', 'Para ver si hacemos más ruido que la competencia.')}
          ${fn('Estudio de impacto de marca (Brand lift)', 'recordación del grupo que vio el anuncio − la del que no lo vio', 'Lo venden Meta y Google; en México arranca en unos USD 5,000 por pregunta.')}</div>
      </div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) gsap.fromTo($$('.dg i.on', p), { scale: 0 }, { scale: 1, duration: .3, delay: .8, stagger: .01, ease: 'back.out(2)' }); } };
  },
};

/* vuelven y nos recomiendan */
const sRET = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Análisis de cohortes y NPS: ¿vuelven y nos recomiendan?', data: ['3_Regreso'],
  src: 'Regreso: 8_Historia y SevenRooms (5 y 7 de cada 100; meta al día 90, 10 y 14). Calificaciones: Google Business Profile (4.8 y 4.7). NPS: Bain & Company. Regreso sin hacer nada: 7 de cada 100 (Toast, EE. UU.).',
  steps: [{ note: 'Lo último del camino: que vuelvan y nos recomienden. Hoy regresan 5 de cada 100 clientes nuevos en San Jerónimo y 7 en Satélite; la meta al día 90 es 10 y 14. Lo contrario del regreso es la pérdida de clientes. Para la recomendación hay una pregunta estándar, el NPS: del 0 al 10, ¿qué tanto nos recomendarías? Los de 9 y 10 son promotores, los de 0 a 6 detractores; se resta uno al otro. Y en Google seguimos la calificación y cuántas reseñas llegan cada mes.' }],
  build() {
    const dots = (n, g) => `<div class="dg">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? 'on' : i < g ? 'goal' : ''}"></i>`).join('')}</div>`;
    const sc = Array.from({ length: 11 }, (_, i) => `<i class="${i <= 6 ? 'd' : i <= 8 ? 'p' : 'pr'}">${i}</i>`).join('');
    const R = D.regreso;
    const p = tpl(page('p5 p5-ret scroll'), `<h1 class="rv">Análisis de cohortes y NPS: ¿vuelven y nos recomiendan?</h1>
      <div class="p5-cg3">
        <div class="rv"><span class="tag">De cada 100 nuevos regresan, hoy y la meta</span><div class="p5-two"><div><b class="mid sj">${R[SJ].de_100} <small>meta 10</small></b><span>${SJ}</span>${dots(R[SJ].de_100, 10)}</div><div><b class="mid sa">${R[SA].de_100} <small>meta 14</small></b><span>${SA}</span>${dots(R[SA].de_100, 14)}</div></div>
          ${fn('Tasa de regreso (Retention rate)', 'clientes nuevos que volvieron ÷ clientes nuevos', 'Para saber si la primera visita convence. Toast (EE. UU.) da 7 de cada 100 como lo normal sin hacer nada.')}
          ${fn('Pérdida de clientes (Churn rate)', '1 − tasa de regreso', 'La otra cara: cuántos no vuelven.')}</div>
        <div class="rv"><span class="tag">Del 0 al 10, ¿qué tanto nos recomendarías?</span><div class="p5-nps">${sc}</div><div class="p5-npsl"><span>no nos recomiendan</span><span>neutros</span><span>nos recomiendan</span></div>
          ${fn('Índice de recomendación (NPS, Net Promoter Score)', '% que da 9 o 10 − % que da 0 a 6', 'La pregunta estándar para medir recomendación. Se puede hacer en la encuesta de mesa.')}
          ${fn('Satisfacción (CSAT, Customer Satisfaction Score)', 'respuestas de 4 y 5 ÷ respuestas totales', 'Para medir cómo salió una visita en particular.')}</div>
        <div class="rv"><span class="tag">En Google</span><div class="p5-two"><div><b class="mid sj">${D.google[SJ].calif}</b><span>${fmt(D.google[SJ].opiniones)} opiniones</span></div><div><b class="mid sa">${D.google[SA].calif}</b><span>${fmt(D.google[SA].opiniones)} opiniones</span></div></div>
          ${fn('Calificación y velocidad de reseñas (Rating y Review velocity)', 'promedio de estrellas; reseñas nuevas por mes', 'Para ver si la gente que llega con la campaña sale contenta y lo cuenta.')}
          ${fn('Frecuencia de visita (Visit frequency)', 'visitas ÷ clientes distintos', 'Cuántas veces viene cada cliente en un periodo. Sale de SevenRooms.')}</div>
      </div>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) { gsap.fromTo($$('.p5-nps i', p), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, delay: .7, stagger: .05 }); gsap.fromTo($$('.dg i.on', p), { scale: 0 }, { scale: 1, duration: .35, delay: .9, stagger: .05, ease: 'back.out(2)' }); } } };
  },
};

/* las métricas que engañan */
const sVAN = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Métricas de vanidad contra métricas de negocio',
  src: 'Métricas de vanidad: se reportan fácil pero no prueban ventas. Valor de medios ganados (EMV): cifra estimada por cada proveedor, sin una regla única.',
  steps: [{ note: 'Una advertencia antes de cerrar. Hay números que se ven bonitos pero no pagan nada: likes, seguidores, impresiones, vistas o el valor de medios que reportan algunos creadores. Se llaman métricas de vanidad. Sirven para saber si la gente nos ve, pero nunca para decir que la campaña funcionó. Lo que paga está del otro lado: personas extra, lo que dejan, el ROAS incremental y el regreso. Cuando nos presenten un reporte, la pregunta es: ¿y cuántas personas extra se sentaron?' }],
  build() {
    const L = [['eye', 'Impresiones y vistas'], ['heart', 'Likes y seguidores'], ['camera', 'Valor de medios ganados (EMV)'], ['star', 'Interacción (Engagement rate)']];
    const Rr = [['person', 'Personas extra'], ['coin', 'Contribución y ganancia'], ['scale', 'ROAS incremental (iROAS)'], ['loop', 'Regreso (Retention rate)']];
    const p = tpl(page('p5 p5-van scroll'), `<h1 class="rv">Métricas de vanidad contra métricas de negocio</h1>
      <div class="p5-vg"><div class="p5-vb rv"><span class="tag">Se ve bonito</span>${L.map(([k, t]) => `<div class="b">${ic(k)}<b>${t}</b></div>`).join('')}</div>
        <div class="p5-vm rv" aria-hidden="true">${ic('scale')}</div>
        <div class="p5-vb pay rv"><span class="tag">Paga</span>${Rr.map(([k, t]) => `<div class="b">${ic(k)}<b>${t}</b></div>`).join('')}</div></div>
      <div class="p5-fns rv">${fn('Métricas de vanidad (Vanity metrics)', 'cualquier número que sube sin que suban las ventas', 'Sirven para saber si nos ven; nunca para decir que la campaña funcionó.')}${fn('Tasa de interacción (Engagement rate)', '(likes + comentarios + guardados + compartidos) ÷ alcance', 'Para comparar contenidos y creadores entre sí, no para medir ventas.')}${fn('Valor de medios ganados (EMV, Earned Media Value)', 'lo que costaría comprar esa exposición como anuncio', 'Lo reportan agencias de creadores; cada una lo calcula distinto.')}</div>
      <p class="rv p5-rule p5-big">La pregunta de cada reporte: ¿y cuántas personas extra se sentaron?</p>`);
    return { el: p, enter() { reveal(p); if (!REDUCE) { gsap.fromTo($('.p5-vm', p), { rotate: -14 }, { rotate: 14, duration: 1.2, delay: .6, ease: 'sine.inOut', yoyo: true, repeat: 1 }); } } };
  },
};

/* todas las fórmulas en una hoja */
const MAPA = [
  ['coin', 'Cuánto cuesta', [['CPM', 'costo por mil'], ['CPC', 'costo por clic'], ['CTR', 'tasa de clics'], ['CPL', 'costo por contacto'], ['CPA', 'costo por visita'], ['CAC', 'costo de un cliente nuevo'], ['GRP', 'puntos de rating']]],
  ['money', 'Cuánto deja', [['Food cost', 'costo del platillo'], ['CM', 'margen de contribución'], ['BEP', 'punto de equilibrio'], ['ROAS', 'venta por peso'], ['BE ROAS', 'la línea de no perder'], ['ROI y ROMI', 'ganancia por peso'], ['MER', 'toda la venta por peso']]],
  ['heart', 'Clientes', [['CLV o LTV', 'valor de vida'], ['LTV:CAC', 'valor contra costo'], ['Payback', 'visitas para recuperar'], ['Retention', 'tasa de regreso'], ['Churn', 'pérdida'], ['NPS', 'recomendación'], ['CSAT', 'satisfacción']]],
  ['bulb', 'Marca', [['SOS', 'participación de búsquedas'], ['SOV', 'participación de voz'], ['Recall', 'recordación'], ['Brand lift', 'impacto de marca'], ['Reach y frecuencia', 'a cuántos y cuántas veces']]],
  ['search', 'Lo que sí trajo', [['Lift', 'personas incrementales'], ['iROAS', 'ROAS incremental'], ['CVR', 'tasa de conversión']]],
  ['gear', 'Para decidir', [['EV', 'valor esperado'], ['Riesgo', 'pérdida en el bajo'], ['Escenarios', 'Scenario analysis']]],
  ['scale', 'Herramientas de medición', [['BSC', 'Balanced Scorecard'], ['Funnel', 'embudo de conversión'], ['Attribution', 'atribución por canal'], ['UTM', 'etiquetas de ligas y QR'], ['Holdout', 'grupo de control'], ['DiD', 'diferencias en diferencias'], ['Cohortes', 'Cohort analysis'], ['NPS', 'encuesta de recomendación'], ['Brand tracking', 'seguimiento de marca']]],
  ['phone', 'Software', [['GA4', 'Google Analytics 4'], ['Ads Manager', 'Meta Ads'], ['Google Ads', 'pronto'], ['GBP', 'Google Business Profile'], ['SevenRooms', 'reservas y CRM'], ['POS', 'Simphony y ElCheff'], ['Trends', 'Google Trends']]],
];
const sMAPA = {
  n: 0, ch: 'Cómo medir cada paso', mode: '2d', title: 'Todas las herramientas y fórmulas en una hoja',
  src: 'Resumen de la propuesta: fórmulas, herramientas de medición y software, con su sigla en inglés como aparece en Meta, Google y los reportes de agencia.',
  steps: [{ note: 'Toda la propuesta en una hoja: las fórmulas en seis familias, las herramientas de medición con su nombre, como el Balanced Scorecard, el holdout o las diferencias en diferencias, y el software de donde salen los datos. La sigla es la que van a ver en Meta, en Google y en los reportes de la agencia. Si solo se quedan con tres: la contribución por persona, el punto de equilibrio y las personas incrementales.' }],
  build() {
    const p = tpl(page('p5 p5-mapa scroll'), `<h1 class="rv">Todas las herramientas y fórmulas en una hoja</h1>
      <div class="p5-mg">${MAPA.map(([k, t, xs]) => `<div class="p5-mf rv"><div class="h">${ic(k)}<b>${t}</b></div><div class="ps">${xs.map(([a, d]) => `<span><em>${a}</em>${d}</span>`).join('')}</div></div>`).join('')}</div>
      <p class="rv p5-rule">Si solo te quedas con tres: <b>contribución por persona</b>, <b>punto de equilibrio</b> y <b>personas incrementales</b>.</p>`);
    return { el: p, enter() { reveal(p, .1); if (!REDUCE) gsap.fromTo($$('.p5-mf .ps span', p), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, delay: .5, stagger: .02 }); } };
  },
};

export const PART5 = [s64, s65, s66, s67, sMER, s68, sCPM, sFUN, sCAC, s69, s70, s71, sMARCA, sRET, s72, s73, sVAN, sMAPA];
PART5.forEach((s, i) => s.n = 64 + i);
