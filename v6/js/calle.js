/* La calle de Asadito: un solo mundo dibujado en canvas detrás de toda la junta.
   Cada lámina es un lugar de la misma calle; la cámara avanza, se aleja o se acerca, y el día pasa de la mañana a la noche.
   Unidades: 1 = 1 px de la lámina de 1600 de ancho. El piso está en y = 0 y hacia arriba es negativo. */
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AZ = '#394DA5', CI = '#D3E2FB', AR = '#CAB5A0', HU = '#F4F3F1', CB = '#B57C3A', TI = '#1D2340', VE = '#5B8F69';
const PASO = 1500;                                   // distancia entre láminas
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(v)).join(',')},${a})`;

/* cielos: arriba, abajo, cuánto de noche (0 a 1) y el color de la silueta del fondo */
export const CIELO = {
  manana: ['#C9DAFA', '#F9F3EA', 0, '#B4C2EC'],
  dia: ['#D3E2FB', '#F4F7FD', 0, '#B9C8EF'],
  hueso: ['#F4F3F1', '#EEF2FB', 0, '#C9D2EE'],
  azul: ['#33469B', '#4A60BF', .22, '#2C3C88'],
  tarde: ['#F1E6D8', '#FBF6EE', 0, '#DDCDB9'],
  oro: ['#F6EBDC', '#F9F4EC', .05, '#E1CDB2'],
  noche: ['#121838', '#2C3A80', 1, '#1B2454'],
};
for (const k in CIELO) { const c = CIELO[k]; c[0] = rgb(c[0]); c[1] = rgb(c[1]); c[3] = rgb(c[3]); }

/* números al azar que siempre salen iguales */
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];

/* ---------- piezas ---------- */
const PER = new Path2D('M10 1a5.2 5.2 0 1 0 .001 0zM3.2 15.5c0-2.4 1.9-4.2 4.2-4.2h5.2c2.3 0 4.2 1.8 4.2 4.2v9.8c0 1.2-.9 2-2 2h-.7l-.7 10.2c-.1 1.1-1 1.9-2.1 1.9h-.6c-1.1 0-2-.8-2.1-1.9l-.7-10.2h-.7c-1.1 0-2-.8-2-2z');
const CAR = new Path2D('M10 34c0-6 3-9 9-10l14-12c3-2.5 6-3.5 10-3.5h30c4 0 7 1.5 10 4l12 11.5c9 1 15 4 15 10v6c0 2-1.5 3.5-3.5 3.5H13.5C11.5 43.5 10 42 10 40z');
const VID = new Path2D('M36 22l9-8c1.5-1.3 3-1.8 5-1.8h10v9.8zM66 12.2h7c2 0 3.6.6 5 1.8l9 8.2H66z');
let g = null, N = 0;                                  // contexto y noche del cuadro actual
const R = (x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); };
const luz = [];                                       // lo que se prende de noche se pinta al final
const L = (x, y, w, h, r = 0, a = 1, c = '255,214,138') => { if (N > .04) luz.push([x, y, w, h, r, a, c, g.getTransform()]); };
/* lo que va encima de la luz: la gente que cena adentro y el letrero encendido */
const LF = f => { if (N > .04) { const m = g.getTransform(); luz.push(() => { g.setTransform(m); f(); }); } };
const persona = (x, y, h, c) => { g.save(); g.translate(x, y - h); g.scale(h / 40, h / 40); g.fillStyle = c; g.fill(PER); g.restore(); };
const GENTE = [AZ, CB, '#6474BE', TI, '#8C6A4A', '#7E8CC9', VE];

function ventanas(x, y, w, h, cw, ch, gx, gy, c, k) {
  const nx = Math.max(1, Math.floor((w + gx) / (cw + gx))), ny = Math.max(1, Math.floor((h + gy) / (ch + gy)));
  const ox = x + (w - (nx * (cw + gx) - gx)) / 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const X = ox + i * (cw + gx), Y = y + j * (ch + gy); R(X, Y, cw, ch, c, 1.5);
    if (N > .04 && ((i * 7 + j * 13 + k * 5) % 10) < 6) L(X, Y, cw, ch, 1.5, .55 + ((i * 3 + j * 5 + k) % 5) * .1);
  }
}
const oficina = (x, w, h, c, c2, k, letrero) => {
  R(x, -h, w, h, c, 5); R(x, -h, w, 14, c2, 4);
  ventanas(x + 16, -h + 32, w - 32, h - 92, 13, 18, 11, 13, 'rgba(255,255,255,.72)', k);
  R(x + w / 2 - 17, -44, 34, 44, c2, 3); L(x + w / 2 - 14, -40, 28, 38, 2, .8);
  if (letrero) { R(x + w / 2 - 62, -72, 124, 22, c2, 3); texto(letrero, x + w / 2, -56.5, 13, '#fff', 600); }
};
const texto = (t, x, y, s, c, w = 600, f = 'Instrument Sans', al = 'center') => { g.fillStyle = c; g.font = `${w} ${s}px "${f}", sans-serif`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); };
const casa = (x, w, h, c, techo, k) => {
  R(x, -h, w, h, c, 3); g.fillStyle = techo; g.beginPath(); g.moveTo(x - 10, -h); g.lineTo(x + w / 2, -h - w * .3); g.lineTo(x + w + 10, -h); g.closePath(); g.fill();
  R(x + w * .16, -h * .7, w * .22, h * .28, 'rgba(255,255,255,.8)', 2); L(x + w * .16, -h * .7, w * .22, h * .28, 2, .8);
  R(x + w * .6, -h * .58, w * .22, h * .58, techo, 2);
};
const arbol = (x, h, c) => { R(x - 3, -h * .5, 6, h * .5, '#8C6A4A'); g.fillStyle = c; g.beginPath(); g.arc(x, -h * .66, h * .3, 0, 7); g.arc(x - h * .19, -h * .52, h * .2, 0, 7); g.arc(x + h * .2, -h * .54, h * .21, 0, 7); g.fill(); };
const palma = (x, h, t) => {
  const s = Math.sin(t * .8 + x) * 3; g.strokeStyle = '#A9763F'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x - 6, -h * .5, x + 8 + s, -h); g.stroke();
  g.fillStyle = VE; for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, l = 54 + (i % 2) * 10; g.save(); g.translate(x + 8 + s, -h); g.rotate(a + Math.sin(t + i) * .03); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -16, l, 10); g.quadraticCurveTo(l * .5, 2, 0, 0); g.fill(); g.restore(); }
};
const farol = x => { R(x - 1.5, -118, 3, 118, TI); g.strokeStyle = TI; g.lineWidth = 3; g.beginPath(); g.arc(x + 12, -118, 13.5, Math.PI, 0); g.stroke(); R(x + 19, -120, 13, 9, TI, 3); L(x + 20, -112, 11, 5, 2, 1); LF(() => { const h = g.createRadialGradient(x + 25, -106, 4, x + 25, -70, 90); h.addColorStop(0, `rgba(255,220,150,${.42 * N})`); h.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = h; g.fillRect(x - 70, -150, 190, 156); }); };
const mesa = (x, k, llena) => {                       // sombrilla, mesa y gente
  g.fillStyle = k % 2 ? CB : AZ; g.beginPath(); g.moveTo(x, -96); g.lineTo(x - 42, -68); g.lineTo(x + 42, -68); g.closePath(); g.fill();
  R(x - 1.5, -70, 3, 70, TI); R(x - 24, -31, 48, 5, TI, 2);
  if (llena > 0) persona(x - 38, 0, 42, GENTE[k % 7]); if (llena > 1) persona(x + 18, 0, 42, GENTE[(k + 3) % 7]);
};
/* un local cualquiera: letrero, toldo, ventanas con mesas y puerta */
function local(x, o, llena) {
  const { w = 420, h = 214, n = '', c = '#fff', s = AZ, t = AZ, t2 = CI, fs = 25, serif = 0 } = o;
  R(x, -h, w, h, c, 6); R(x, -h, w, 50, s, 6); const rot = () => texto(n, x + w / 2, -h + 34, fs, '#fff', serif ? 400 : 600, serif ? 'Instrument Serif' : 'Instrument Sans'); rot();
  if (o === ASA) L(x, -h, w, 50, 6, .5, '78,104,214'); LF(() => { g.globalAlpha = .3 + .7 * N; rot(); g.globalAlpha = 1; });
  const ty = -h + 50, th = 34, nt = Math.round(w / 34), tw = (w + 24) / nt;
  for (let i = 0; i < nt; i++) { const X = x - 12 + i * tw; g.fillStyle = i % 2 ? t2 : t; g.beginPath(); g.moveTo(X, ty); g.lineTo(X + tw, ty); g.lineTo(X + tw, ty + th - 8); g.arc(X + tw / 2, ty + th - 8, tw / 2, 0, Math.PI); g.closePath(); g.fill(); }
  const vy = ty + th + 14, vh = -vy - 18, vw = (w - 120) / 2, pw = 52;
  [[x + 18, 0], [x + w - 18 - vw, 5]].forEach(([X, off]) => {
    R(X, vy, vw, vh, '#E4ECFB', 4); L(X, vy, vw, vh, 4, .72);
    const nm = Math.max(1, Math.floor(vw / 62)); for (let i = 0; i < nm; i++) { const cx = X + vw * (i + .5) / nm; R(cx - 17, vy + vh - 17, 34, 4, CB, 2); const q = (i + off + 1) / 8 < llena ? 2 : (i + off) / 8 < llena ? 1 : 0; pend.push([cx, vy + vh - 2, q, i + off, vh]); }
  });
  R(x + w / 2 - pw / 2, vy - 4, pw, -vy + 4, AR, 3); R(x + w / 2 - pw / 2 + 7, vy + 6, pw - 14, 46, '#EFE4D6', 2); L(x + w / 2 - pw / 2 + 7, vy + 6, pw - 14, 46, 2, .9); g.fillStyle = TI; g.beginPath(); g.arc(x + w / 2 + 17, vy + 66, 2.6, 0, 7); g.fill();
  pend.splice(0).forEach(([cx, y, q, i, vh2]) => { const hh = Math.min(40, vh2 * .74); const ge = () => { R(cx - 17, y - 15, 34, 4, CB, 2); if (q > 0) persona(cx - 20, y, hh, GENTE[(i * 2) % 7]); if (q > 1) persona(cx + 1, y, hh, GENTE[(i * 2 + 1) % 7]); }; ge(); LF(ge); });
}
const pend = [];
const espectacular = (x, l1, l2) => { R(x + 60, -200, 9, 200, TI); R(x + 210, -200, 9, 200, TI); R(x, -330, 280, 136, TI, 4); R(x + 8, -322, 264, 120, CI, 2); texto(l1, x + 140, -266, 30, AZ, 400, 'Instrument Serif'); texto(l2, x + 140, -234, 17, TI, 500); L(x + 8, -322, 264, 120, 2, .18, '255,250,235'); };
const banco = (x) => { R(x, -180, 330, 180, '#EFE6DA', 3); g.fillStyle = AR; g.beginPath(); g.moveTo(x - 14, -180); g.lineTo(x + 165, -250); g.lineTo(x + 344, -180); g.closePath(); g.fill(); for (let i = 0; i < 6; i++) { R(x + 22 + i * 53, -156, 22, 150, '#fff', 3); } R(x - 8, -10, 346, 10, AR); g.fillStyle = AZ; g.beginPath(); g.arc(x + 165, -208, 17, 0, 7); g.fill(); texto('$', x + 165, -200, 24, '#fff', 600); [0, 1, 2, 3, 4].forEach(i => L(x + 47 + i * 53, -150, 25, 138, 2, .5)); };
const parada = x => { R(x, -98, 4, 98, TI); R(x + 130, -98, 4, 98, TI); R(x - 10, -104, 154, 9, AZ, 3); R(x + 12, -24, 90, 5, CB, 2); R(x + 12, -90, 90, 60, 'rgba(255,255,255,.5)', 2); persona(x + 24, 0, 44, CB); persona(x + 54, 0, 44, AZ); };
const kiosco = x => { R(x, -110, 120, 110, '#fff', 4); R(x - 8, -122, 136, 16, CB, 4); R(x + 14, -84, 92, 38, CI, 2); L(x + 14, -84, 92, 38, 2, .8); persona(x + 46, -44, 34, AZ); };

/* ---------- la calle ---------- */
const COMP = { cam: { n: 'El Camarón Guasaveño', c: '#FBF6EE', s: '#8C6A4A', t: '#A9835B', t2: '#F1E4D3', w: 470, fs: 24 }, cor: { n: 'El Corazón de Mar', c: '#fff', s: '#5E6C9F', t: '#7E8CC9', t2: '#EEF1FB', w: 400, fs: 23 }, chi: { n: "Chili's", c: '#F7F4EF', s: '#49543F', t: '#6D7B60', t2: '#E9EDE3', w: 390, h: 200 }, arc: { n: 'Los Arcos', c: '#fff', s: '#2C3A6E', t: '#4F5E99', t2: '#E4E9F8', w: 440, h: 238, fs: 28, serif: 1 }, bar: { n: 'Barrita de Mar', c: '#FCF8F2', s: '#7C8CB8', t: '#9AA8CE', t2: '#F0F3FA', w: 390, h: 196, fs: 23 }, fis: { n: "Fisher's House", c: '#F4F3F1', s: '#3E4A63', t: '#6A7690', t2: '#E6EAF2', w: 430, fs: 25 } };
const ASA = { n: 'Asadito de Mar', c: '#fff', s: AZ, t: AZ, t2: CI, w: 560, h: 288, fs: 44, serif: 1 };
const S = i => i * PASO, ITEMS = [], OCUP = [];
const pon = (x, w, f, z = 0) => { ITEMS.push({ x, w, f, z }); OCUP.push([x - 30, x + w + 30]); };
const asadito = (x, k = 1) => { pon(x, 560, () => local(x, ASA, W.llena)); pon(x + 600, 230, () => { mesa(x + 650, 1, W.llena * 3); mesa(x + 760, 2, W.llena * 2.4); }); };
(() => {
  // 1. portada: oficinas, Asadito al centro derecha
  asadito(20); pon(-40, 1, t => palma(-24, 196, t)); pon(600, 10, t => palma(606, 230, t));
  pon(650, 190, () => oficina(650, 190, 420, '#B4C1EB', AZ, 1, 'OFICINAS'), -1); pon(852, 170, () => oficina(852, 170, 318, '#9AA6D6', '#5D6DB8', 2), -1);
  // 2. parque; 3. oficinas y parada
  pon(S(1) - 380, 134, () => parada(S(1) - 380)); [-160, -60, 60, 180, 300].forEach((d, i) => pon(S(1) + d, 10, () => arbol(S(1) + d, 150 + (i % 3) * 26, i % 2 ? VE : '#79A884')));
  pon(S(1) + 400, 120, () => kiosco(S(1) + 400));
  pon(S(2) - 420, 220, () => oficina(S(2) - 420, 220, 390, '#C3CDEF', AZ, 3, 'OFICINAS')); pon(S(2) - 150, 170, () => oficina(S(2) - 150, 170, 300, '#A9B5E2', '#5D6DB8', 5)); pon(S(2) + 80, 200, () => oficina(S(2) + 80, 200, 440, '#B9C3EC', '#46589F', 6));
  // 4 a 6. la competencia
  let x = S(3) - 700; ['cor', 'chi', 'arc', 'cam', 'bar', 'fis'].forEach((k, i) => { const X = x, c = COMP[k]; pon(X, c.w, () => local(X, c, .62)); pon(X + c.w + 42, 10, t => i % 2 ? palma(X + c.w + 46, 170, t) : arbol(X + c.w + 46, 160, VE)); x += c.w + 110; });
  // 7. Los Arcos, Asadito y El Camarón Guasaveño, frente a frente
  pon(S(6) - 1000, 440, () => local(S(6) - 1000, COMP.arc, .9)); pon(S(6) - 280, 560, () => local(S(6) - 280, ASA, .45)); pon(S(6) + 545, 470, () => local(S(6) + 545, COMP.cam, .9));
  pon(S(6) - 420, 10, t => palma(S(6) - 410, 200, t)); pon(S(6) + 392, 10, t => palma(S(6) + 402, 200, t));
  // 8 y 9. plaza con mesas
  [-420, -290, -160, -30, 100, 230, 360].forEach((d, i) => pon(S(7) + d - 45, 90, () => mesa(S(7) + d, i, 2))); pon(S(7) + 470, 10, () => arbol(S(7) + 480, 190, VE)); pon(S(7) - 540, 10, () => arbol(S(7) - 530, 180, '#79A884'));
  // 10. la fila para entrar
  asadito(S(9) - 100);
  // 11. el espectacular y las oficinas con convenio
  pon(S(10) - 460, 280, () => espectacular(S(10) - 460, 'Espectacular', '1 de cada 1,000')); pon(S(10) + 40, 220, () => oficina(S(10) + 40, 220, 330, '#D8C7B3', CB, 7, 'OFICINAS')); pon(S(10) + 300, 180, () => oficina(S(10) + 300, 180, 260, '#C9D3F1', AZ, 8, 'CONVENIO'));
  // 12 y 13. el dinero
  pon(S(11) - 170, 330, () => banco(S(11) - 170)); pon(S(12) - 100, 330, () => banco(S(12) - 100));
  // 14 y 15. la ciudad alta
  [[-640, 190, 420], [-420, 160, 520], [-230, 210, 380], [20, 170, 560], [230, 200, 460], [470, 180, 340]].forEach(([d, w, h], i) => pon(S(14) + d, w, () => oficina(S(14) + d, w, h, ['#A9B5E2', '#C3CDEF', '#8E9CD0'][i % 3], ['#46589F', AZ, '#5D6DB8'][i % 3], i + 2)));
  // 16, 17 y 19. Asadito lleno
  asadito(S(15) - 900); asadito(S(15) + 120); asadito(S(16) - 300); asadito(S(18) - 460); pon(S(18) + 460, 200, () => oficina(S(18) + 460, 200, 420, '#B4C1EB', AZ, 9, 'OFICINAS'));
  pon(S(17) - 200, 200, () => oficina(S(17) - 200, 200, 360, '#C3CDEF', '#5D6DB8', 3)); pon(S(17) + 60, 120, () => kiosco(S(17) + 60));
  // lo que hay entre lugar y lugar
  const libre = (a, b) => !OCUP.some(([p, q]) => a < q && b > p);
  for (let p = -3600; p < S(18) + 3800;) {
    const bajo = p > -900 && p < 20, tp = bajo ? .4 + rnd() * .45 : rnd(), k = Math.floor(rnd() * 99), X = p; let w = 0, f = null;
    if (tp < .34) { w = 130 + rnd() * 90; const h = 170 + rnd() * 210, c = pick(['#C3CDEF', '#D9CBB9', '#B9C3EC', '#E6DACB', '#CFD8F3']), c2 = pick([AZ, '#7E8CC9', CB, '#5D6DB8']); f = () => oficina(X, w, h, c, c2, k); }
    else if (tp < .62) { w = 120 + rnd() * 70; const h = 92 + rnd() * 46, c = pick(['#fff', '#F3E9DC', '#E4ECFB', '#EFE1CF']), t = pick([CB, '#7E8CC9', '#8C6A4A', AZ]); f = () => casa(X, w, h, c, t, k); }
    else if (tp < .86) { w = 60; const h = (bajo ? 84 : 120) + rnd() * (bajo ? 34 : 80), c = pick([VE, '#79A884']); f = () => arbol(X + 30, h, c); }
    else { w = 40; const h = 150 + rnd() * 60; f = t => palma(X + 20, h, t); }
    if (libre(X, X + w)) ITEMS.push({ x: X, w, f, z: -1 });
    p += w + 26 + rnd() * 40;
  }
  for (let p = -3500; p < S(18) + 3600; p += 520) ITEMS.push({ x: p, w: 40, f: () => farol(p), z: 1 });
  ITEMS.sort((a, b) => a.z - b.z || a.x - b.x);
})();
const LEJOS = Array.from({ length: 150 }, (_, i) => [-3400 + i * 150 + rnd() * 60, 90 + rnd() * 90, 170 + rnd() * 330]);
const NUBES = Array.from({ length: 9 }, (_, i) => [i / 9 + rnd() * .06, .06 + rnd() * .2, .7 + rnd() * .8, .002 + rnd() * .003]);
const PASEO = Array.from({ length: 230 }, () => ({ x: -3400 + rnd() * (S(18) + 7000), v: (16 + rnd() * 26) * (rnd() < .5 ? -1 : 1), h: 50 + rnd() * 12, c: pick(GENTE), f: rnd() * 6 }));
const COCHES = Array.from({ length: 44 }, () => ({ x: -3400 + rnd() * (S(18) + 7000), v: (120 + rnd() * 130) * (rnd() < .5 ? -1 : 1), c: pick([CB, CI, '#fff', '#7E8CC9', AR, AZ]) }));
const ESTREL = Array.from({ length: 90 }, () => [rnd(), rnd() * .62, .5 + rnd() * 1.2, rnd() * 6]);

/* ---------- cámara ---------- */
export const W = { x: 0, z: 1, road: 110, llena: .3, sol: .2, a: CIELO.manana, b: CIELO.manana, m: 1 };
let cv, vw = 0, vh = 0, dpr = 1, K = 1, t0 = 0, last = 0, tw = null, movil = 0;
export const mezcla = () => { const f = i => mix(W.a[i], W.b[i], W.m); return { arriba: f(0), abajo: f(1), n: W.a[2] + (W.b[2] - W.a[2]) * W.m, fondo: f(3) }; };
export function medir(k) { K = k; vw = innerWidth; vh = innerHeight; dpr = Math.min(1.75, devicePixelRatio || 1); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; pinta(performance.now()); }
export function ir(p, dur = 1.25, ease = 'power3.inOut') {
  const to = { x: p.x, z: p.z ?? .34, road: p.road ?? 58, llena: p.llena ?? .4, sol: p.sol ?? .4 }, c = CIELO[p.cielo || 'dia'];
  if (tw) tw.kill(); const act = mezcla(); W.a = [act.arriba, act.abajo, act.n, act.fondo]; W.b = c; W.m = 0;
  if (!dur || REDUCE) { Object.assign(W, to, { m: 1 }); pinta(performance.now()); return; }
  movil = performance.now() + dur * 1000 + 100; tw = gsap.to(W, { ...to, m: 1, duration: dur, ease });
}
export const lugar = i => S(i);

function pinta(now) {
  if (!cv) return; const t = now / 1000, dt = Math.min(.05, Math.max(0, t - t0)); t0 = t;
  g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const q = mezcla(); N = q.n; luz.length = 0;
  const piso = vh - W.road * K, cl = g.createLinearGradient(0, 0, 0, piso); cl.addColorStop(0, css(q.arriba)); cl.addColorStop(1, css(q.abajo)); g.fillStyle = cl; g.fillRect(0, 0, vw, vh);
  // estrellas, sol y luna: el sol cruza la pantalla conforme avanza la junta
  if (N > .5) { ESTREL.forEach(([x, y, r, f]) => { g.fillStyle = `rgba(255,255,255,${(N - .5) * (.7 + .3 * Math.sin(t * 1.4 + f))})`; g.beginPath(); g.arc(x * vw, y * piso, r * K, 0, 7); g.fill(); }); }
  const sx = vw * (.08 + W.sol * .86), sy = piso * (.62 - Math.sin(W.sol * Math.PI) * .5), sr = 46 * K * (.9 + W.z * .35), av = Math.max(0, Math.min(1, (W.z - .36) / .3)), an0 = .3 + .7 * av;  // el sol y las nubes se apagan cuando hay datos encima
  if (N < .2) { g.fillStyle = `rgba(255,226,178,${.5 * (1 - N) * av})`; g.beginPath(); g.arc(sx, sy, sr * 1.7, 0, 7); g.fill(); g.fillStyle = `rgba(250,206,140,${.75 * (1 - N) * av})`; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }
  if (N < .8) NUBES.forEach(([x, y, s, v]) => { const X = ((x + t * v) % 1.2 - .1) * vw, Y = y * piso; g.fillStyle = `rgba(255,255,255,${.6 * Math.max(0, 1 - N * 4.6) * an0})`; g.beginPath(); g.ellipse(X, Y, 74 * s * K, 15 * s * K, 0, 0, 7); g.ellipse(X + 30 * s * K, Y - 13 * s * K, 40 * s * K, 17 * s * K, 0, 0, 7); g.fill(); });
  // silueta del fondo
  g.save(); const zf = (W.z * .5 + .13) * K; g.translate(vw / 2, piso); g.scale(zf, zf); g.translate(-W.x * .3, 0); g.fillStyle = css(q.fondo, .62); const mf = vw / 2 / zf;
  LEJOS.forEach(([x, w, h]) => { if (x + w > W.x * .3 - mf && x < W.x * .3 + mf) g.fillRect(x, -h, w, h + 4); }); g.restore();
  // banqueta y calle
  R(0, piso - 2, vw, vh - piso + 2, '#E7DCCD'); const bq = (5 + 15 * W.z) * K; R(0, piso + bq, vw, vh - piso - bq, TI);
  const z = W.z * K, med = vw / 2 / z, de = W.x - med, a = W.x + med;
  g.save(); g.translate(vw / 2, piso); g.scale(z, z); g.translate(-W.x, 0);
  ITEMS.forEach(o => { if (o.x + o.w + 120 > de && o.x - 120 < a) o.f(t); });
  if (!REDUCE) { const an = S(18) + 7000; PASEO.forEach(p => { p.x += p.v * dt; if (p.x > an - 3400) p.x -= an; if (p.x < -3400) p.x += an; }); COCHES.forEach(p => { p.x += p.v * dt; if (p.x > an - 3400) p.x -= an; if (p.x < -3400) p.x += an; }); }
  PASEO.forEach(p => { if (p.x > de - 40 && p.x < a + 40) persona(p.x, 9 - Math.abs(Math.sin(t * 5 + p.f)) * 3, p.h, p.c); });
  g.restore();
  if (N > .02) { g.globalCompositeOperation = 'multiply'; const mg = g.createLinearGradient(0, piso - 760 * z, 0, piso), nc = css(mix([255, 255, 255], [74, 84, 142], N)); mg.addColorStop(0, '#fff'); mg.addColorStop(.42, nc); mg.addColorStop(1, nc); g.fillStyle = mg; g.fillRect(0, piso - 760 * z, vw, 760 * z + bq); g.globalCompositeOperation = 'source-over'; }
  if (N > .04) { luz.forEach(l => { if (typeof l === 'function') return l(); const [x, y, w, h, r, al, c, m] = l; g.setTransform(m); g.fillStyle = `rgba(${c},${al * N})`; if (r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); }); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  // coches: por el carril de arriba, para no tapar las fuentes
  g.save(); g.translate(vw / 2, piso + bq); const zc = Math.min(Math.max(z, .3 * K), W.road > 80 ? 9 : .34 * K); g.scale(zc, zc); g.translate(-W.x * z / zc, 0); const mc = vw / 2 / zc, cx = W.x * z / zc;
  COCHES.forEach(p => { const X = p.x * z / zc; if (X < cx - mc - 130 || X > cx + mc + 130) return; g.save(); g.translate(X, -26 + (p.v > 0 ? 10 : 0)); if (p.v < 0) { g.scale(-1, 1); g.translate(-120, 0); } g.fillStyle = p.c; g.fill(CAR); g.fillStyle = N > .5 ? 'rgba(255,240,200,.8)' : 'rgba(255,255,255,.8)'; g.fill(VID); [34, 92].forEach(w => { g.fillStyle = '#0F1430'; g.beginPath(); g.arc(w, 43, 8.5, 0, 7); g.fill(); g.fillStyle = AR; g.beginPath(); g.arc(w, 43, 3.2, 0, 7); g.fill(); }); if (N > .3) { g.fillStyle = `rgba(255,236,180,${.35 * N})`; g.beginPath(); g.moveTo(110, 32); g.lineTo(190, 24); g.lineTo(190, 46); g.closePath(); g.fill(); } g.restore(); });
  g.restore();
}
export function iniciar(canvas, k) {
  cv = canvas; medir(k);
  const loop = now => { requestAnimationFrame(loop); if (document.hidden) return; if (now > movil && now - last < 32) return; last = now; pinta(now); };
  if (REDUCE) { gsap.ticker.add(() => {}); } else requestAnimationFrame(loop);
}
