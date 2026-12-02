/* Parte III: el problema a profundidad (diapositivas 41 a 55), recorrido conectado por la maqueta. */
import { D, SJ, SA, C, $, $$, page, reveal, REDUCE } from './paper.js';
import * as W from './world.js';
const V3 = W.V3;
const tpl = (p, html) => { p.innerHTML = html; return p; };
const CH = 'Parte III. El problema a profundidad', Q = n => `Pregunta ${n} de 12`;

/* lugares de la maqueta que ya conocemos */
const Z = { personas: V3(-62, 0, 34), semana: V3(128, 0, -48), sj: V3(-58, 0, -78), sa: V3(-4, 0, -78), regreso: V3(70, 0, 52), salon: V3(8, 0, 64), platos: V3(-28, 0, 66), estrellas: V3(150, 0, 14), casa: V3(0, 0, 0) };

/* ---------- salón: mesas de entre semana y de fin de semana ---------- */
const SL = {};
W.zone('salon', () => {
  const { mesh, rbox, M, T } = W.api, c = Z.salon;
  mesh(rbox(34, .25, 20, .5), M.clay2, c.x, .12, c.z);
  const fig = new W.Crowd(60, M.azul), fig2 = new W.Crowd(60, M.cobre);
  const tables = [], seats = [];
  const table = (x, z, n, side) => { const t = mesh(new T.CylinderGeometry(.9, .9, .12, 40), M.loza, x, 1.05, z); mesh(new T.CylinderGeometry(.12, .2, .95, 16), M.arena, x, .5, z); tables.push(t);
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; seats.push({ side, x: x + Math.cos(a) * 1.35, z: z + Math.sin(a) * 1.35, r: -a - Math.PI / 2 }); } };
  // lunes a jueves: mesas de 1 o 2
  [[1, -1], [2, -1], [1, -1], [2, -1], [2, -1], [1, -1], [2, -1], [1, -1]].forEach(([n], i) => table(c.x - 13 + (i % 4) * 3.2, c.z - 4 + Math.floor(i / 4) * 5, n, 0));
  // sábado y domingo: grupos de 3 a 6
  [3, 4, 5, 6, 4, 3].forEach((n, i) => table(c.x + 4 + (i % 3) * 4.2, c.z - 4 + Math.floor(i / 3) * 5, n, 1));
  const a = seats.filter(s => !s.side), b = seats.filter(s => s.side);
  fig.cur.forEach((p, i) => Object.assign(p, a[i] || { x: c.x, z: c.z }, { s: 0, y: 0 })); fig2.cur.forEach((p, i) => Object.assign(p, b[i] || { x: c.x, z: c.z }, { s: 0, y: 0 }));
  Object.assign(SL, { fig, fig2, na: a.length, nb: b.length });
});
const seatUp = () => { SL.fig.reset(); SL.fig2.reset(); SL.fig.morph(i => ({ s: i < SL.na ? 1 : 0, hop: .5 }), .9, .8); SL.fig2.morph(i => ({ s: i < SL.nb ? 1 : 0, hop: .5 }), .9, .8, i => .4 + Math.random() * .8); };

/* ---------- platos: lo que se vende y lo que no ---------- */
const PL = {};
W.zone('platos', () => {
  const { mesh, rbox, M, T } = W.api, c = Z.platos, plate = W.lathePlate();
  mesh(rbox(30, .25, 18, .5), M.clay2, c.x, .12, c.z);
  PL.row = Array.from({ length: 10 }, (_, i) => { const p = mesh(plate, i < 3 ? M.azul : M.loza, c.x - 9 + i * 2, .3, c.z - 4); p.scale.setScalar(0); return p; });
  const stack = (x, z, n, m) => Array.from({ length: n }, (_, j) => { const p = mesh(plate, m, x, .3 + j * .16, z); p.scale.setScalar(0); return p; });
  // en pesos (abril a septiembre): una pieza de la pila son $20 mil
  PL.stacks = [['Menú Ejecutivo', 393, -10.5, M.azul], ['Pescado a la talla', 224, -3.5, M.azul], ['Cazuela de camarones endiablados', 13, 3.5, M.clay], ['Ceviche guerrerense', 11, 10.5, M.clay]].map(([n, v, dx, m]) => ({ n, v, x: c.x + dx, z: c.z + 4, ps: stack(c.x + dx, c.z + 4, Math.max(1, Math.round(v / 20)), m) }));
  // sin foto de calidad: la tarjeta lleva el nombre y la leyenda escritos
  const noFoto = name => { const cv = document.createElement('canvas'); cv.width = 800; cv.height = 600; const x = cv.getContext('2d');
    x.fillStyle = '#EADBC8'; x.fillRect(0, 0, 800, 600); x.strokeStyle = '#CAB5A0'; x.lineWidth = 6; x.setLineDash([18, 14]); x.strokeRect(28, 28, 744, 544);
    x.fillStyle = '#1D2340'; x.textAlign = 'center'; x.font = '400 104px "Instrument Serif", serif';
    const ws = name.split(' '), half = Math.ceil(ws.length / 2), l1 = ws.length > 2 ? ws.slice(0, half).join(' ') : name, l2 = ws.length > 2 ? ws.slice(half).join(' ') : '';
    if (l2) { x.fillText(l1, 400, 230); x.fillText(l2, 400, 330); } else x.fillText(l1, 400, 290);
    x.fillStyle = '#394DA5'; x.font = '500 58px "Instrument Sans", sans-serif'; x.fillText('No se encontró foto', 400, l2 ? 440 : 390);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  const card = (img, x, z, name) => { const g = new T.Group(); g.position.set(x, 0, z); W.api.scene().add(g);
    const face = new T.MeshStandardMaterial({ map: img ? W.texFrom(`../img/${img}.webp`) : noFoto(name), color: 0xffffff, roughness: .95 });
    const cd = new T.Mesh(rbox(3, 2.25, .08, .05, 2), [M.clay, M.clay, M.clay, M.clay, face, M.clay]); cd.position.y = 1.5; cd.castShadow = true; g.add(cd); g.scale.setScalar(0); return g; };
  PL.cards = [[null, -10, 'Pescado a la talla'], ['tostada_atun', -6.5], ['coctel_acapulco_v5', -3], [null, 3.5, 'Terrina de lechón'], [null, 7, 'Pescado zarandeado'], [null, 10.5, 'Pescado a la talla']].map(([img, dx, n]) => card(img, c.x + dx, c.z - 1, n));
  // la foto del ceviche guerrerense acompaña su pila en la pregunta 7
  PL.cev = card('ceviche_guerrerense', c.x + 10.5, c.z + .6);
});
const hidePl = () => { [PL.row, ...(PL.stacks || []).map(s => s.ps), PL.cards, PL.cev ? [PL.cev] : null].forEach(a => a && a.forEach(o => gsap.killTweensOf(o.scale))); return hidePl0(); };
const hidePl0 = () => { PL.row && PL.row.forEach(p => gsap.to(p.scale, { x: 0, y: 0, z: 0, duration: .3 })); PL.stacks && PL.stacks.forEach(s => s.ps.forEach(p => gsap.to(p.scale, { x: 0, y: 0, z: 0, duration: .3 }))); PL.cards && PL.cards.forEach(g => gsap.to(g.scale, { x: 0, y: 0, z: 0, duration: .3 })); PL.cev && gsap.to(PL.cev.scale, { x: 0, y: 0, z: 0, duration: .3 }); };

/* ---------- estrellas de Google ---------- */
const ST = {};
W.zone('estrellas', () => {
  const { mesh, rbox, M, T } = W.api, c = Z.estrellas;
  mesh(rbox(30, .25, 16, .5), M.clay2, c.x, .12, c.z);
  const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .45 : 1, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new T.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 4, curveSegments: 4 }); geo.center();
  ST.rows = [[SJ, D.google[SJ].calif, M.azul, -3], [SA, D.google[SA].calif, M.cobre, 3]].map(([n, v, m, dz]) => Array.from({ length: 5 }, (_, i) => {
    const s = mesh(geo, i + 1 <= Math.floor(v) ? m : M.clay, c.x - 8 + i * 2.6, 1.6, c.z + dz); s.rotation.y = 0; s.scale.setScalar(0);
    if (i === 4) { const frac = v - 4; s.material = M.clay; const s2 = mesh(geo, m, s.position.x, 1.6, s.position.z + .02); s2.scale.set(0, 0, 0); s2.userData.frac = frac; s.userData.part = s2; }
    return s; }));
  ST.words = ['Sabor', 'Porción', 'Servicio'];
});

/* ---------- 30, 60 y 90 días: tres meses de calendario después de la primera visita ---------- */
const DY = {};
const MES = [['Días 1 a 30', 'regresa 4% y 6%', 'sj'], ['Días 31 a 60', '7% y 6%, muestra chica', 'sj'], ['Días 61 a 90', 'todavía no se mide', '']];
W.zone('dias', () => {
  const { mesh, rbox, M, T } = W.api, c = V3(Z.regreso.x, 0, Z.regreso.z + 24), G = 1.7, BW = 6 * G, GAP = 3.2;
  mesh(rbox(3 * BW + 2 * GAP + 3, .25, 5 * G + 5, .5), M.clay2, c.x, .12, c.z + .6);
  const tile = rbox(1.45, .3, 1.45, .12, 2);
  // cada mes es una hoja de 6 columnas por 5 filas; el día 1 arriba a la izquierda
  DY.tiles = Array.from({ length: 90 }, (_, d) => { const m = Math.floor(d / 30), k = d % 30, x0 = c.x - (3 * BW + 2 * GAP) / 2 + m * (BW + GAP) + G / 2;
    const t = mesh(tile, M.clay, x0 + (k % 6) * G, .42, c.z - 2 * G + Math.floor(k / 6) * G); t.material = new T.MeshStandardMaterial({ color: 0xE9DCCB, roughness: .95 }); t.scale.setScalar(0); return t; });
  DY.mid = [0, 1, 2].map(m => V3(c.x - (3 * BW + 2 * GAP) / 2 + m * (BW + GAP) + BW / 2, 0, c.z));
  DY.c = c; DY.G = G;
  // el calendario solo se ve en su pregunta
  W.HOOKS.dias = { onShow(b) { if (b.zone !== 'dias') DY.tiles.forEach(t => { gsap.killTweensOf([t.scale, t.material.color]); t.scale.setScalar(0); }); } };
});
const calendar = api => {
  const T = W.api.T, col = [new T.Color(0x394DA5), new T.Color(0x8F9AD0), new T.Color(0xE9DCCB)], mute = new T.Color(0xE9DCCB);
  W.HOOKS.regreso && W.HOOKS.regreso.hideAll();
  DY.tiles.forEach((t, d) => { gsap.killTweensOf([t.scale, t.material.color]); t.scale.setScalar(0); t.material.color.copy(mute);
    const at = REDUCE ? 0 : .4 + d * .03, to = col[Math.floor(d / 30)];
    gsap.to(t.scale, { x: 1, y: 1, z: 1, duration: .45, delay: at, ease: 'back.out(2)' });
    gsap.to(t.material.color, { r: to.r, g: to.g, b: to.b, duration: .4, delay: at + .15 });
  });
  DY.mid.forEach((m, i) => api.later(() => api.label(`<b>${MES[i][0]}</b>${MES[i][1]}`, [m.x, .6, m.z - 2 * DY.G - 3.2], MES[i][2] + ' mes'), REDUCE ? 0 : (.4 + (i * 30 + 15) * .03) * 1000));
  const t0 = DY.tiles[0]; api.label('Primera visita', [t0.position.x, .5, t0.position.z + 5 * DY.G - .3], 'ground');
};

/* ---------- utilidades de esta parte ---------- */
const cam3 = (zone, off, tgt, box, extra = {}) => ({ cam: [Z[zone].clone().add(off), Z[zone].clone().add(tgt), box.map(b => [Z[zone].x + b[0], b[1], Z[zone].z + b[2]])], ...extra });
const ME = W.api;

/* ============ 41: portada de la Parte III, sobre la maqueta completa ============ */
const s41 = {
  n: 41, ch: CH, mode: '3d', zone: ['personas', 'semana', 'mapas', 'regreso', 'salon', 'platos', 'estrellas', 'dias', 'conv'], title: 'Parte III. El problema a profundidad',
  steps: [{ ...cam3('casa', V3(-20, 110, 150), V3(30, 0, -10), [[-90, 0, -95], [170, 6, 75]]), lob: [6, 18, -Math.PI / 2, 3.4],
    kicker: 'Parte III', txt: 'El problema a profundidad.', sub: 'Ya vimos de dónde viene. Ahora lo exploramos a fondo, recorriendo la misma maqueta.',
    note: 'Tercera parte: el problema a profundidad. Ya vimos de dónde viene; ahora lo recorremos en la misma maqueta, conectando cada pieza con las doce preguntas del equipo de Marketing.' }],
};

/* ============ 40: las seis piezas convergen y revelan el problema ============ */
const PIECE_AT = [['La meta y el flujo de la semana', Z.semana, 'azul'], ['La competencia', Z.sj, 'cobre'], ['El cliente real', Z.personas, 'azul'], ['El regreso', Z.regreso, 'cobre'], ['La voz del cliente', Z.estrellas, 'azul'], ['El alcance y las ocasiones', Z.sa, 'cobre']];
const CP = V3(30, 24, -8);
const CV = {};
W.zone('conv', () => {
  const { mesh, rbox, M, T } = W.api;
  CV.tok = PIECE_AT.map(([, z, m]) => { const t = mesh(rbox(4, 4, .8, .4, 3), M[m], z.x, 2, z.z); t.scale.setScalar(0); return t; });
  CV.core = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, toneMapped: false }));
  CV.core.position.copy(CP); CV.core.scale.setScalar(.01); W.api.scene().add(CV.core);
  // fuera de su momento, el destello y las piezas desaparecen de la maqueta
  const off = () => { gsap.killTweensOf([CV.core.scale, CV.core.material]); CV.core.material.opacity = 0; CV.core.scale.setScalar(.01); CV.core.visible = false; CV.tok.forEach(t => { gsap.killTweensOf([t.position, t.scale, t.rotation]); t.visible = false; }); };
  W.HOOKS.conv = { off, onShow(b) { if (b.slide.n !== 42) off(); } };
});
const converge = api => {
  const home = (i) => { const a = i / 6 * Math.PI * 2; return V3(CP.x + Math.cos(a) * 16, CP.y + Math.sin(a) * 8, CP.z + Math.sin(a) * 2); };
  gsap.killTweensOf(CV.core.scale); gsap.killTweensOf(CV.core.material); CV.core.scale.setScalar(.01); CV.core.material.opacity = 0; CV.core.visible = true;
  const labs = [];
  CV.tok.forEach((t, i) => { const z = PIECE_AT[i][1], h = home(i); gsap.killTweensOf([t.position, t.scale, t.rotation]);
    t.position.set(z.x, 1, z.z); t.scale.setScalar(0); t.rotation.set(0, 0, 0); t.visible = true;
    let lb = null;
    const tl = gsap.timeline({ delay: REDUCE ? 0 : .3 + i * .12 });
    tl.to(t.scale, { x: 1, y: 1, z: 1, duration: .7, ease: 'back.out(2)' }, 0).to(t.position, { y: 7, duration: .9, ease: 'power2.out' }, 0)
      .to(t.position, { x: h.x, y: h.y, z: h.z, duration: 1.6, ease: 'power2.inOut' }, 1.3).to(t.rotation, { y: Math.PI * 2, duration: 2.4, ease: 'power1.inOut' }, 1.2)
      // el nombre aparece cuando la pieza ya está en el anillo, sin encimarse con las demás
      .add(() => { const o = h.clone().add(V3(0, i === 1 || i === 2 ? 5 : -5, 0)); lb = api.label(`<b>${i + 1}</b>${PIECE_AT[i][0]}`, [o.x, o.y, o.z], PIECE_AT[i][2] === 'azul' ? 'sj' : 'sa'); }, 2.9)
      .to(t.position, { x: CP.x, y: CP.y, z: CP.z, duration: 1, ease: 'power3.in' }, 4.4 - i * .1).to(t.scale, { x: .2, y: .2, z: .2, duration: 1, ease: 'power3.in' }, 4.4 - i * .1)
      .add(() => lb && lb.element.classList.remove('on'), 4.4 - i * .1)
      .add(() => { t.visible = false; }, 5.4 - i * .1);
    if (REDUCE) tl.progress(1);
  });
  api.later(() => api.reframe({ cam: [V3(CP.x, CP.y + 8, CP.z + 46), CP.clone(), [[CP.x - 23, CP.y - 14, CP.z - 3], [CP.x + 23, CP.y + 14, CP.z + 3]]] }, 2.8), REDUCE ? 0 : 1300);
  // el impacto: un destello que crece desde el centro
  gsap.to(CV.core.material, { opacity: 1, duration: .25, delay: REDUCE ? 0 : 5.45 });
  gsap.to(CV.core.scale, { x: 40, y: 40, z: 40, duration: 1.1, delay: REDUCE ? 0 : 5.5, ease: 'expo.in' });
  gsap.to(CV.core.material, { opacity: 0, duration: .8, delay: REDUCE ? 0 : 6.8, onComplete: () => { CV.core.visible = false; } });
  if (window.__dir > 0 && !REDUCE) api.later(() => window.__flashNext && window.__flashNext(), 5750);
};
const s42 = {
  n: 42, ch: CH, mode: '3d', zone: ['personas', 'semana', 'mapas', 'regreso', 'salon', 'platos', 'estrellas', 'dias', 'conv'], title: 'Las seis piezas juntas', data: ['Las_Piezas'], flashOut: true,
  src: 'Teorías construidas solo con las seis piezas; sin teorías nuevas. Detalle en Las_Piezas.',
  steps: [{ ...cam3('casa', V3(10, 120, 140), V3(30, 0, -12), [[-90, 0, -95], [170, 8, 75]]), lob: [6, 18, -Math.PI / 2, 3.4],
    kicker: 'Las seis piezas', txt: 'Juntas, cuentan una sola historia.', sub: 'Cada pieza salió de un lugar distinto de la maqueta. Al juntarlas aparece el problema.',
    note: 'Ya recorrimos las seis piezas: la meta y el flujo de la semana, la competencia, el cliente real, el regreso, la voz del cliente y el alcance. Cada una salió de un lugar distinto. Cuando las juntamos, aparece el problema.',
    enter(api) { converge(api); } }],
};

/* ============ 43 a 54: las doce preguntas, cada una en su lugar de la maqueta ============ */
const qs = (n, ref, zone, cam, txt, sub, note, enter, extra = {}) => ({ n: ref, ch: CH, mode: '3d', zone, title: `${n}. ${txt}`, data: ['Las_Piezas'], src: 'Detalle de cada respuesta y su fuente: Las_Piezas (cifras abril a octubre en 8_Historia).', ...extra,
  steps: [{ ...cam, kicker: Q(n), q: extra.q, txt, sub, note, enter }] });

const s43 = qs(1, 43, 'salon', cam3('salon', V3(-4, 18, 26), V3(0, 1, 0), [[-15, 0, -6], [15, 3, 7]], { lob: [Z.salon.x + 17, Z.salon.z + 8, -Math.PI * .7, 1.4] }),
  'Entre semana, mesas de 1 o 2 sin reserva; el fin de semana, grupos.', 'De lunes a jueves, 69% y 67% de las mesas son de 1 o 2 personas, y 96% y 98% llegan sin reservar. El sábado y el domingo, 55% y 51% son de 3 o más.',
  'Primera pregunta: quién es el cliente real. Entre semana, mesas de 1 o 2 personas que llegan sin reserva: 69% y 67% de las mesas, y 96% y 98% sin reservar. El fin de semana, grupos: 55% y 51% de las mesas son de 3 o más. A la izquierda, lunes a jueves; a la derecha, sábado y domingo.',
  api => { seatUp(); api.label('Lunes a jueves', [Z.salon.x - 8.2, .3, Z.salon.z + 7], 'ground'); api.label('Sábado y domingo', [Z.salon.x + 8.2, .3, Z.salon.z + 7], 'ground'); }, { q: '¿Quién es el cliente real?' });

const s44 = qs(2, 44, 'personas', cam3('personas', V3(0, 6, 17), V3(0, 2.8, 0), [[-3.4, 0, -1.2], [3.4, 6, 1.2]], { lob: [Z.personas.x + 5.5, Z.personas.z + 4, -Math.PI * .8, 1] }),
  'Sí en el patrón. No sabemos la edad ni el oficio de quien come.', 'Miguel se parece a las mesas de 1 o 2 entre semana; Enrique, a los grupos del fin de semana. Los datos describen mesas y días, no personas.',
  'Segunda: si se parece a Miguel y a Enrique. Sí en el patrón: Miguel se parece a las mesas de 1 o 2 entre semana y Enrique a los grupos del fin de semana. Pero no sabemos la edad ni el oficio de quien come: los datos describen mesas y días, no personas.',
  api => { W.HOOKS.personas && W.HOOKS.personas.both(); api.label('<b>Sí</b>en el patrón', [Z.personas.x - 1.6, 6.8, Z.personas.z], 'sj'); api.label('<b>Sí</b>en el patrón', [Z.personas.x + 1.6, 6.8, Z.personas.z], 'sa'); }, { q: '¿Se parece a Miguel y a Enrique?' });

const s45 = qs(3, 45, 'regreso', cam3('regreso', V3(0, 20, 32), V3(0, 1.5, -4), [[-24, 0, -14], [24, 5, 8]], { lob: [Z.regreso.x + 27, Z.regreso.z + 4, -Math.PI * .7, 1.4] }),
  'No hay domicilio registrado. 53% entró al pasar.', 'La encuesta en mesa dice que más de la mitad nos encontró caminando. En San Jerónimo hay 7 empleadores de más de 250 personas a menos de 600 m.',
  'Tercera: de qué zona viene. No hay domicilio registrado de los clientes. Lo que sí sabemos: 53% de la encuesta entró al pasar, y en San Jerónimo hay 7 empleadores de más de 250 personas a menos de 600 metros. En la maqueta, de cada 100 que pasan frente a la puerta, 53 entran.',
  api => { const R = W.HOOKS.regreso; R && R.passBy(53); api.label('<b>53%</b>entró al pasar', [Z.regreso.x - 10, 4, Z.regreso.z - 9], 'sj'); }, { q: '¿De qué zona viene?' });

const s46 = qs(4, 46, 'semana', cam3('semana', V3(-6, 14, 36), V3(0, 4.5, 0), [[-18, 0, -1.5], [18, 13, 3]], { sideRoom: 250, bandP: 150, mcam: V3(Z.semana.x - 4, 14, Z.semana.z + 36), lob: [Z.semana.x + 21, Z.semana.z + 6, -Math.PI * .7, 1.4],
    legend: `<span><i style="background:#394DA5"></i>San Jerónimo</span><span><i style="background:#B57C3A"></i>Satélite</span><span><i style="background:var(--gris)"></i>Mercado (Womply, EE. UU.)</span>` }),
  'Sábado y domingo, de 2 a 5 de la tarde. Es comida, no cena.', 'Cada columna es la parte de la venta de la semana que entra ese día. De 2 a 5 de la tarde entra 70% de la venta de la semana en San Jerónimo y 63% en Satélite; solo sábado y domingo en ese horario ya son un tercio de la semana (33% y 34%).',
  'Cuarta: qué días y horas se llenan. Cada columna es qué parte de la venta de la semana entra ese día: azul San Jerónimo, cobre Satélite, gris el mercado. El fin de semana pesa más que en el mercado: en San Jerónimo el domingo se lleva 24 de cada 100 pesos; en Satélite, el sábado 28. El día más vacío es el lunes en San Jerónimo, con 6, y el martes en Satélite, con 5. Y la hora: de 2 a 5 de la tarde entra 70% de la venta de la semana en San Jerónimo y 63% en Satélite. Solo sábado y domingo de 2 a 5 ya son un tercio de la semana. Es comida, no cena.',
  api => { W.HOOKS.semana && W.HOOKS.semana.show(api, 'q4'); }, { q: '¿Qué días y horas se llenan?', data: ['Hora_x_Dia'] });

const s47 = qs(5, 47, 'salon', cam3('salon', V3(10, 12, 20), V3(4, 1, 0), [[-15, 0, -6], [15, 3, 7]], { lob: [Z.salon.x - 17, Z.salon.z + 8, -Math.PI * .3, 1.4] }),
  '1 o 2 personas entre semana; 3 o más el fin de semana.', 'Mesas de 5 o más en fin de semana: 18% en San Jerónimo y 16% en Satélite.',
  'Quinta: de qué tamaño son las mesas. De 1 o 2 personas entre semana; de 3 o más el fin de semana. Las mesas de 5 o más en fin de semana son 18% en San Jerónimo y 16% en Satélite.',
  api => { seatUp(); api.label('<b>69%</b>de 1 o 2', [Z.salon.x - 8.2, 3.6, Z.salon.z - 2], 'sj'); api.label('<b>55%</b>de 3 o más', [Z.salon.x + 8.2, 3.6, Z.salon.z - 2], 'sj'); }, { q: '¿De qué tamaño son las mesas?' });

const s48 = qs(6, 48, 'platos', cam3('platos', V3(0, 12, 20), V3(0, .5, -4), [[-11, 0, -6], [11, 2, -2]], { lob: [Z.platos.x + 13, Z.platos.z - 1, -Math.PI * .7, 1.2] }),
  'Menú Ejecutivo: 3 de cada 10 personas entre semana. Descuentos: 3 a 5% de la venta.', 'Es la comida de Miguel. En pesos pesa poco en la venta total, pero lo pide cerca de 3 de cada 10 personas de lunes a jueves.',
  'Sexta: qué parte viene del Menú Ejecutivo, de promociones o de la carta. El Menú Ejecutivo lo pide cerca de 3 de cada 10 personas de lunes a jueves. Los descuentos son de 3 a 5% de la venta.',
  api => { hidePl(); PL.row.forEach((p, i) => gsap.to(p.scale, { x: .9, y: .9, z: .9, duration: .6, delay: .3 + i * .08, ease: 'back.out(2)' })); api.label('<b>3 de cada 10</b>piden el Menú Ejecutivo', [Z.platos.x - 7, 2.2, Z.platos.z - 4], 'sj'); }, { q: '¿Menú Ejecutivo, promociones o carta?' });

const s49 = qs(7, 49, 'platos', cam3('platos', V3(0, 10, 22), V3(0, 2, 4), [[-11, 0, 3], [11, 4, 5]], { sideRoom: 240, lob: [Z.platos.x + 12, Z.platos.z + 8, -Math.PI * .7, 1.2] }),
  'Se vende el Menú Ejecutivo y el pescado a la talla; lo que menos sale es el ceviche guerrerense y la cazuela de camarones endiablados.', 'San Jerónimo, abril a septiembre, venta en pesos del punto de venta. Cada plato de la pila son $20 mil. En Satélite pasa lo mismo: arriba el Menú Ejecutivo y la terrina; abajo el ceviche guerrerense ($11 mil) y la cazuela de camarones endiablados ($17 mil).',
  'Séptima, con el nombre nuevo: qué se vende y qué no se vende. Lo sacamos directo del punto de venta, ElCheff, de abril a septiembre. En San Jerónimo lo que más se vende es el Menú Ejecutivo, 393 mil pesos, y el pescado a la talla, 224 mil. Lo que menos sale, entre los platillos que se vendieron todos los meses, es el ceviche guerrerense, 11 mil pesos, y la cazuela de camarones endiablados, 13 mil. En Satélite, arriba el Menú Ejecutivo y la terrina de lechón; abajo el ceviche guerrerense, 11 mil, y la cazuela de camarones endiablados, 17 mil. Para que la comparación sea justa dejamos fuera bebidas, guarniciones, menú para niños y lo que no se vendió todos los meses. El margen necesitaría el costo por platillo, que hoy no tenemos.',
  api => { hidePl(); gsap.to(PL.cev.scale, { x: 1, y: 1, z: 1, duration: .8, delay: REDUCE ? 0 : 1.4, ease: 'back.out(1.6)' }); PL.stacks.forEach(({ n, v, x, z, ps }, k) => { ps.forEach((p, j) => gsap.to(p.scale, { x: .9, y: .9, z: .9, duration: .5, delay: .3 + k * .2 + j * .04, ease: 'back.out(2)' })); const co = api.callout(`<b>$${v} mil</b><span>${n}</span>`, V3(x, .3 + ps.length * .16 * .9, z), k < 2 ? -1 : 1, k < 2 ? 'csj keep' : 'cpl keep'); api.later(() => api.showCallout(co, true), REDUCE ? 0 : 900 + k * 250); }); api.setCalloutCenter(V3(Z.platos.x, 1, Z.platos.z + 4)); }, { q: '¿Qué se vende y qué no se vende?', data: ['Productos'], src: 'Fuente: ElCheff, pestaña Productos (venta con IVA, abril a septiembre). Sin bebidas, guarniciones, menú para niños ni platillos que no se vendieron todos los meses.' });

const s50 = qs(8, 50, 'platos', cam3('platos', V3(0, 6, 18), V3(0, 1.6, -1), [[-12, 0, -1.5], [12, 3.2, -.5]], { lob: [Z.platos.x, Z.platos.z + 6, -Math.PI / 2, 1.2] }),
  'San Jerónimo es casi todo mar; en Satélite pesa más la terrina de lechón.', 'En San Jerónimo, solo 2.4% de los alimentos no es de mar; en Satélite, 11.4%, y su platillo más vendido después del Menú Ejecutivo es la terrina.',
  'Octava: mariscos o no. San Jerónimo es casi todo mar: solo 2.4% de lo que vende en alimentos no es de mar. En Satélite pesa 11.4%, y el primer lugar después del Menú Ejecutivo es la terrina de lechón, de la que no se encontró foto.',
  api => { hidePl(); PL.cards.forEach((g, i) => gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: .9, delay: .3 + i * .1, ease: 'back.out(1.6)' })); api.label('San Jerónimo: casi todo mar', [Z.platos.x - 6.5, 3.6, Z.platos.z - 1], 'sj'); api.label('Satélite: pesa la terrina', [Z.platos.x + 7, 3.6, Z.platos.z - 1], 'sa'); }, { q: '¿Mariscos o no?', data: ['Categorias'] });

const s51 = qs(9, 51, 'dias', { cam: [V3(Z.regreso.x, 26, Z.regreso.z + 46), V3(Z.regreso.x, 0, Z.regreso.z + 24), [[Z.regreso.x - 19, 0, Z.regreso.z + 17], [Z.regreso.x + 19, 3, Z.regreso.z + 30]]], lob: [Z.regreso.x + 23, Z.regreso.z + 31, -Math.PI * .7, 1.2] },
  'A 30 días regresa 4% en San Jerónimo y 6% en Satélite. A 90 días todavía no se puede medir.', 'Cada cuadro es un día después de la primera visita; cada bloque, un mes. A 60 días, 7% y 6%, con una muestra chica. SevenRooms se usa desde el 13 de agosto y el corte es el 31 de octubre: la ventana de 90 días se podrá leer más adelante.',
  'Novena: cuánto vuelve a 30, 60 y 90 días. Cada cuadro es un día después de la primera visita. A 30 días regresa 4% en San Jerónimo y 6% en Satélite. A 60 días, 7% y 6%, pero con una muestra chica, solo quienes llegaron del 28 de agosto al 1 de septiembre. A 90 días todavía no se puede medir, porque SevenRooms se usa desde el 13 de agosto y el corte es el 31 de octubre.',
  api => calendar(api), { q: '¿Cuánto vuelve en 30, 60 y 90 días?', data: ['Clientes_SevenRooms'] });

const s52 = qs(10, 52, 'regreso', cam3('regreso', V3(0, 20, 32), V3(0, 1.5, -2), [[-24, 0, -10], [24, 5, 8]], { lob: [Z.regreso.x + 27, Z.regreso.z + 4, -Math.PI * .7, 1.4] }),
  'Por canal casi no hay diferencia, y el modelo no encontró un tipo de cliente que regrese más.', 'En San Jerónimo regresa 5% de quien llega sin reservar y 6% de quien reserva por OpenTable. Por motivo de visita no hay registro.',
  'Décima: quién regresa más. Por canal casi no hay diferencia: en San Jerónimo regresa 5% de quien llega sin reservar y 6% de quien reserva por OpenTable. Y el modelo no encontró un tipo de cliente que regrese más. Por motivo de visita no hay registro.',
  api => { const R = W.HOOKS.regreso; R && R.channels(); api.label('<b>5%</b>sin reservar', [Z.regreso.x - 12, 4, Z.regreso.z - 6], 'sj'); api.label('<b>6%</b>OpenTable', [Z.regreso.x + 12, 4, Z.regreso.z - 6], 'sj'); }, { q: '¿Quién regresa más?', data: ['Clientes_SevenRooms'] });

const s53 = qs(11, 53, 'estrellas', cam3('estrellas', V3(0, 13, 22), V3(0, 1.6, 0), [[-10, 0, -5], [12, 3, 5]], { sideRoom: 260, roomSide: -1, lob: [Z.estrellas.x + 15, Z.estrellas.z + 5, -Math.PI * .7, 1.3] }),
  '4.8 y 4.7. Las opiniones bajas repiten sabor, porción y servicio.', 'A la gente le gusta Asadito; quien se queja casi siempre habla de lo mismo.',
  'Pregunta once: qué dicen las reseñas. 4.8 en San Jerónimo y 4.7 en Satélite. Las opiniones bajas repiten sabor, porción y servicio.',
  api => { ST.rows.forEach((row, r) => row.forEach((s, i) => { gsap.to(s.scale, { x: 1, y: 1, z: 1, duration: .7, delay: .3 + r * .3 + i * .1, ease: 'back.out(2)' }); gsap.fromTo(s.rotation, { y: -Math.PI }, { y: 0, duration: 1.2, delay: .3 + r * .3 + i * .1, ease: 'expo.out' }); const pt = s.userData.part; if (pt) gsap.to(pt.scale, { x: pt.userData.frac, y: 1, z: 1, duration: .8, delay: 1.2 + r * .3 }); }));
    api.setCalloutCenter(V3(Z.estrellas.x - 2, 1.6, Z.estrellas.z)); [[`<b>4.8</b><span>San Jerónimo, en Google</span>`, -3], [`<b>4.7</b><span>Satélite, en Google</span>`, 3]].forEach(([h, dz], r) => { const co = api.callout(h, V3(Z.estrellas.x - 8, 1.6, Z.estrellas.z + dz), -1, r ? 'csa keep' : 'csj keep'); api.later(() => api.showCallout(co, true), REDUCE ? 0 : 900 + r * 300); });
    ['Sabor', 'Porción', 'Servicio'].forEach((w, i) => api.label(w, [Z.estrellas.x + 10, 1.4, Z.estrellas.z - 5 + i * 5], 'big')); }, { q: '¿Qué dicen las reseñas?', data: ['Resenas_Temas'] });

const s54 = qs(12, 54, null, cam3('casa', V3(0, 13, 36), V3(0, 3, 0), [[-17, 0, -6], [17, 6, 6]], { lob: [0, 9, -Math.PI / 2, 3] }),
  'Las dos, con ajuste y no con un concepto nuevo.', 'El concepto gusta. Lo que falta es una razón para venir un martes y una razón para volver.',
  'La última: qué sucursal tiene futuro. Las dos, con ajuste y no con un concepto nuevo. El concepto gusta; lo que falta es una razón para venir entre semana y una razón para volver.',
  api => { api.label('con ajuste', [-11, 7, 1], 'sj'); api.label('con ajuste', [11, 7, 1], 'sa'); }, { q: '¿Qué sucursal tiene futuro?' });

/* ============ 55: el problema, en una frase ============ */
const s55 = {
  n: 42.5, ch: 'El problema', mode: '2d', title: 'El problema',
  steps: [{ note: 'Una sola frase: el problema. Si la junta se acaba aquí, todos salen sabiendo qué está pasando. Entre semana Asadito no es la opción de todos los días, y quien viene una vez casi no vuelve. Por eso la venta depende de gente nueva cada mes y cualquier baja se siente completa. El concepto gusta: lo que falta es una razón para venir un martes y una razón para volver. Ahora vamos a las doce preguntas del equipo de Marketing, una por una.' }],
  build() {
    const p = tpl(page('problema'), `<p class="tag rv">El problema</p><h1 class="rv pb-h">Entre semana, Asadito no es la opción de todos los días, y quien viene una vez casi no vuelve.</h1>
      <p class="rv pb-l">Por eso la venta depende de gente nueva cada mes, y cualquier baja se siente completa. El concepto gusta: lo que falta es <b>una razón para venir un martes</b> y <b>una razón para volver</b>.</p>
      <p class="rv lede">Ahora, las doce preguntas del equipo de Marketing, una por una.</p>`);
    return { el: p, enter() { reveal(p, .2); } };
  },
};

export const PART3 = [s41, s42, s55, s43, s44, s45, s46, s47, s48, s49, s50, s51, s52, s53, s54];
