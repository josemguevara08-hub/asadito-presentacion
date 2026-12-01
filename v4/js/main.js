/* Asadito de Mar, la maqueta. Primer avance: apertura, La meta y Cómo vendemos. */
import * as T from './vendor/three4.min.js';

const D = window.D, SJ = 'San Jerónimo', SA = 'Satélite';
const $ = s => document.querySelector(s);
const isM = () => innerWidth <= 820;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRESENTER = new URLSearchParams(location.search).has('presenter');
const SHEET = 'https://docs.google.com/spreadsheets/d/1SoKKxSgsQmyd_q5CxB9qWIRYJURUxfkpM55Pv0qW7u8';
const link = (s, r) => `${SHEET}/gviz/tq?tqx=out:html&sheet=${encodeURIComponent(s)}${r ? '&range=' + r : ''}`;
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('asadito-maqueta') : null;
const fmt = v => Number(v).toLocaleString('en-US');

/* ---------- color y materiales: arcilla mate ---------- */
const COL = { clay: 0xEEEAE3, clay2: 0xE4DED4, arena: 0xCAB5A0, cielo: 0xD3E2FB, azul: 0x394DA5, cobre: 0xB57C3A, tinta: 0x1D2340, hueso: 0xF4F3F1 };
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .93, metalness: 0, ...o });
const M = { clay: mat(COL.clay), clay2: mat(COL.clay2), arena: mat(COL.arena), azul: mat(COL.azul, { roughness: .85 }), cobre: mat(COL.cobre, { roughness: .85 }), tinta: mat(COL.tinta), cielo: mat(COL.cielo), loza: mat(0xFFFFFF, { roughness: .55 }), glass: mat(COL.cielo, { transparent: true, opacity: .5, roughness: .4 }) };

/* ---------- escena ---------- */
let renderer, composer, labelR, cam, scene, ao;
function setup() {
  renderer = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isM() ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .95;
  scene = new T.Scene();
  // cielo: degradado suave de cielo a hueso
  const g = document.createElement('canvas'); g.width = 4; g.height = 256;
  const x = g.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#C9D9F6'); gr.addColorStop(.55, '#E9EDF3'); gr.addColorStop(1, '#F4F3F1');
  x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const bgT = new T.CanvasTexture(g); bgT.colorSpace = T.SRGBColorSpace; scene.background = bgT;
  scene.fog = new T.Fog(0xEEF0F4, 120, 320);
  cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, .5, 900);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const hemi = new T.HemisphereLight(0xFFFFFF, 0xD8CCBC, 1.0); scene.add(hemi);
  const sun = new T.DirectionalLight(0xFFF4E6, 2.2); sun.position.set(-40, 70, 45); sun.castShadow = true;
  sun.shadow.mapSize.set(isM() ? 1024 : 4096, isM() ? 1024 : 4096); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 110, bottom: -110, near: 1, far: 260 });
  scene.add(sun); scene.add(sun.target); sun.target.position.set(40, 0, 0); sun.position.set(0, 70, 55);
  const fill = new T.DirectionalLight(0xD9E4FF, .45); fill.position.set(60, 30, -50); scene.add(fill);
  composer = new T.EffectComposer(renderer);
  composer.addPass(new T.RenderPass(scene, cam));
  if (!isM()) { ao = new T.GTAOPass(scene, cam, innerWidth, innerHeight); ao.updateGtaoMaterial({ radius: 1.2, distanceExponent: 1.4, thickness: 1.2, scale: 1.1 }); ao.blendIntensity = .85; composer.addPass(ao); }
  composer.addPass(new T.OutputPass());
  labelR = new T.CSS2DRenderer({ element: $('#labels') });
  resize(); addEventListener('resize', resize);
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); labelR.setSize(w, h); cam.aspect = w / h; cam.fov = w / h < .8 ? 50 : 32;
  // el tema queda arriba a la derecha y el texto abajo a la izquierda
  measureUI(); FIT.clear(); if (cur >= 0) { const f = fitPos(BEATS[cur]); camT.p.copy(f.pos); camT.t.copy(BEATS[cur].cam[1]); OFF.x = f.off.x; OFF.y = f.off.y; } }

/* ---------- espacio libre: el texto nunca se encima con nada ---------- */
const FIT = new Map(), STATIC = [], OFF = { x: 0, y: 0 }, _v = new T.Vector3(), _b = new T.Box3();
let UI = { cap: null, where: null, foot: null };
const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
function measureUI() {
  const capEls = ['#capKicker', '#capNum', '#capTxt', '#capSub'].map($).filter(e => e.textContent.trim());
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  capEls.forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
  // el ancho real del texto, no el de la caja
  capEls.forEach(e => { const rg = document.createRange(); rg.selectNodeContents(e); [...rg.getClientRects()].forEach(r => { x1 = Math.max(x1, r.right); }); });
  UI.cap = x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  UI.where = rectOf($('#where')); UI.foot = rectOf($('#foot'));
  shade($('#shadeCap'), UI.cap, 70); shade($('#shadeWhere'), UI.where, 26); shade($('#shadeFoot'), UI.foot, 40);
}
function shade(el, r, pad) {
  if (!r) { el.style.opacity = 0; return; }
  Object.assign(el.style, { left: r.x - pad + 'px', top: r.y - pad + 'px', width: r.w + pad * 2 + 'px', height: r.h + pad * 2 + 'px', opacity: 1, '--pad': pad + 'px' });
}
// zonas candidatas para el tema: a la derecha del texto o encima de él
function regions() {
  const W = innerWidth, H = innerHeight, m = Math.max(24, Math.min(W, H) * .035), out = [], c = UI.cap, wh = UI.where, ft = UI.foot;
  const top = wh.y + wh.h + m * .6;
  if (c) {
    out.push({ x0: c.x + c.w + m, x1: W - m, y0: m, y1: ft.y - m });            // a la derecha del texto
    out.push({ x0: m, x1: W - m, y0: top, y1: c.y - m });                       // encima del texto
  } else out.push({ x0: m, x1: W - m, y0: top, y1: ft.y - m });
  return out.filter(r => r.x1 - r.x0 > 140 && r.y1 - r.y0 > 140);
}
function subjectBox(b) {
  const [a, z] = b.cam[2], box = new T.Box3(new T.Vector3(...a), new T.Vector3(...z));
  if (b.lob) { const [x, zz, , sc] = b.lob; box.union(new T.Box3(new T.Vector3(x - 1.7 * sc, 0, zz - 1.7 * sc), new T.Vector3(x + 1.7 * sc, .9 * sc, zz + 1.7 * sc))); }
  return box;
}
// aleja la cámara lo justo para que el tema quepa completo en la zona libre más grande
function fitPos(b) {
  if (FIT.has(b)) return FIT.get(b);
  const [p0, t] = b.cam, p = innerWidth / innerHeight < .8 && b.mcam || p0, W = innerWidth, H = innerHeight;
  const dir = p.clone().sub(t).normalize(), box = subjectBox(b), corners = [];
  for (let i = 0; i < 8; i++) corners.push(new T.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  let best = null;
  for (const r of regions()) {
    const off = { x: -((r.x0 + r.x1) / 2 - W / 2), y: H / 2 - (r.y0 + r.y1) / 2 }, tmp = cam.clone();
    tmp.setViewOffset(W, H, off.x, off.y, W, H); tmp.updateProjectionMatrix();
    let lo = 1, hi = 900;
    for (let k = 0; k < 34; k++) {
      const D = (lo + hi) / 2; tmp.position.copy(t).addScaledVector(dir, D); tmp.lookAt(t); tmp.updateMatrixWorld(); tmp.matrixWorldInverse.copy(tmp.matrixWorld).invert();
      const ok = corners.every(c => { _v.copy(c).applyMatrix4(tmp.matrixWorldInverse); if (_v.z > -.5) return false; _v.applyMatrix4(tmp.projectionMatrix);
        const sx = (_v.x + 1) / 2 * W, sy = (1 - _v.y) / 2 * H; return sx >= r.x0 && sx <= r.x1 && sy >= r.y0 && sy <= r.y1; });
      ok ? hi = D : lo = D;
    }
    if (!best || hi < best.D) best = { D: hi, off, pos: t.clone().addScaledVector(dir, hi) };
  }
  if (!best) best = { D: 0, off: { x: 0, y: 0 }, pos: p.clone() };
  FIT.set(b, best); return best;
}

/* obstáculos: todo lo que se dibuja, en rectángulos de pantalla */
function screenRect(box, out) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    _v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse);
    if (_v.z > -.1) return null; _v.applyMatrix4(cam.projectionMatrix);
    const sx = (_v.x + 1) / 2 * innerWidth, sy = (1 - _v.y) / 2 * innerHeight;
    x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
  }
  if (x1 < 0 || y1 < 0 || x0 > innerWidth || y0 > innerHeight) return null;
  out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); return out;
}
let STATIC_BOX = null;
function obstacleRects() {
  const out = [];
  if (!STATIC_BOX) STATIC_BOX = STATIC.map(g => new T.Box3().setFromObject(g));
  STATIC_BOX.forEach(b => screenRect(b, out));
  if (P.stacks) P.stacks.forEach(s => { if (s.plates[0].scale.x > .05) { _b.set(s.min, _v.set(s.max.x, .2 + s.plates.length * .11 * s.plates[0].scale.x / .62 + .12, s.max.z)); screenRect(_b.clone(), out); } });
  if (P.cols) P.cols.forEach(m => { if (m.visible && m.scale.y > .02) { _b.setFromObject(m); screenRect(_b, out); } });
  if (P.menu) P.menu.forEach(g => { if (g.scale.x > .05) { _b.setFromObject(g); screenRect(_b, out); } });
  if (P.stand) P.stand.forEach(g => { if (g.scale.x > .05) { _b.setFromObject(g); screenRect(_b, out); } });
  if (P.heatRows) P.heatRows.forEach(r => { const s = r.cells[0].scale.y; if (s > .02) { let h = 0; r.cells.forEach(c => h = Math.max(h, c.scale.y)); _b.set(r.min, _v.set(r.max.x, .2 + h, r.max.z)); screenRect(_b.clone(), out); } });
  if (P.water && P.water.material.opacity > .05) { _b.setFromObject(P.water); screenRect(_b, out); }
  [P.crowd, P.ghost].forEach(c => { if (!c) return; let any = false; _b.makeEmpty(); c.cur.forEach(p => { if (p.s > .05) { any = true; _b.expandByPoint(_v.set(p.x - .25, p.y, p.z - .25)); _b.expandByPoint(_v.set(p.x + .25, p.y + 1.2 * p.s, p.z + .25)); } }); if (any) screenRect(_b.clone(), out); });
  if (LOB) { _b.setFromObject(LOB); screenRect(_b, out); }
  return out;
}
const hit = (a, b, pad = 6) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
const CANDS = (() => { const c = [[0, 0]]; for (let k = 1; k <= 16; k++) c.push([0, -k * 12]); for (let k = 1; k <= 10; k++) c.push([0, k * 12]);
  for (const f of [.6, 1, 1.4]) for (const s of [-1, 1]) for (const dy of [0, -24, 24, -48]) c.push([s * f, dy]); return c; })();
// coloca cada etiqueta en el lugar más cercano donde no toca nada; si no cabe, se oculta
function declutter() {
  if (!labels.length) return;
  const fixed = [UI.cap, UI.where, UI.foot].filter(Boolean), obs = obstacleRects(), placed = [], W = innerWidth, H = innerHeight;
  const list = labels.filter(o => o.element.classList.contains('on')).sort((a, b) => (a.element.classList.contains('ground') ? 1 : 0) - (b.element.classList.contains('ground') ? 1 : 0));
  for (const o of list) {
    const d = o.element; _v.copy(o.position).applyMatrix4(cam.matrixWorldInverse); if (_v.z > -.1) continue; _v.applyMatrix4(cam.projectionMatrix);
    const ax = (_v.x + 1) / 2 * W, ay = (1 - _v.y) / 2 * H, w = d._in.offsetWidth, h = d._in.offsetHeight;
    const own = d._own;     // el objeto al que la etiqueta pertenece no la estorba
    const free = ([dx, dy]) => { const r = { x: ax - w / 2 + dx, y: ay - h / 2 + dy, w, h };
      if (r.x < 8 || r.y < 8 || r.x + w > W - 8 || r.y + h > H - 8) return null;
      if (fixed.some(f => hit(r, f, 14)) || placed.some(f => hit(r, f, 8)) || obs.some(f => hit(r, f, 4))) return null; return r; };
    // las etiquetas de eje (meses, días, horas) no se mueven: o caben en su lugar o se ocultan
    const cand = d.classList.contains('ground') ? [[0, 0], [0, 7], [0, -7], [0, 14], [-10, 0], [10, 0], [0, 22], [-10, 10], [10, 10]] : [d._off, ...CANDS.map(([fx, dy]) => [Math.abs(fx) > 0 && Math.abs(fx) < 2 ? fx * (w / 2 + 40) : fx, dy])];
    let r = null, off = null; for (const c of cand) { r = free(c); if (r) { off = c; break; } }
    if (r) { placed.push(r); d._off = off; d._in.style.opacity = 1; } else d._in.style.opacity = 0;
    d._cur[0] += (d._off[0] - d._cur[0]) * .2; d._cur[1] += (d._off[1] - d._cur[1]) * .2;
    d._in.style.transform = `translate(${d._cur[0].toFixed(1)}px,${d._cur[1].toFixed(1)}px)`;
  }
}

/* ---------- piezas de la maqueta ---------- */
const rbox = (w, h, d, r = .12, s = 4) => new T.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2));
function mesh(geo, m, x = 0, y = 0, z = 0, parent = scene) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function texFrom(src, cb) { const t = new T.TextureLoader().load(src, cb); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

function figureGeo() {
  const body = new T.CapsuleGeometry(.2, .46, 10, 24); body.translate(0, .43, 0);
  const head = new T.SphereGeometry(.17, 28, 20); head.translate(0, .98, 0);
  const g = T.BufferGeometryUtils.mergeGeometries([body, head]); g.computeVertexNormals(); return g;
}
const FIG = figureGeo();

function stripes() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 16; const x = c.getContext('2d');
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#F4F3F1' : '#394DA5'; x.fillRect(i * 16, 0, 16, 16); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const STRIPES = stripes();
const logoTex = texFrom('../img/logo_azul.webp');
function restaurant(x, z, rot = 0, accent = M.azul) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); STATIC.push(g);
  mesh(rbox(8.4, .35, 6.4, .14), M.clay2, 0, .18, 0, g);                 // banqueta
  mesh(rbox(7, 4.3, 5, .1), M.clay, 0, 2.5, -.2, g);                       // cuerpo
  mesh(rbox(7.3, .5, 5.3, .16), accent, 0, 4.85, -.2, g);                  // remate
  mesh(rbox(6.4, .2, 4.4, .08), M.clay2, 0, 5.15, -.2, g);                 // azotea
  const sign = new T.Mesh(new T.PlaneGeometry(3.3, 1.565), new T.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: .95 })); sign.position.set(.35, 3.75, 2.32); g.add(sign);
  mesh(rbox(1.3, 2.1, .2, .08), M.tinta, -2.4, 1.4, 2.32, g);              // puerta
  [.6, 2.35].forEach(px => mesh(rbox(1.3, 1.2, .14, .06), M.glass, px, 1.6, 2.33, g));
  const aw = new T.Mesh(new T.CylinderGeometry(.6, .6, 7.2, 40, 1, true, 0, Math.PI), new T.MeshStandardMaterial({ map: STRIPES, roughness: .9, side: T.DoubleSide }));
  aw.rotation.z = Math.PI / 2; aw.rotation.x = Math.PI; aw.position.set(0, 2.45, 2.5); aw.scale.set(1, 1, .7); aw.castShadow = true; g.add(aw);
  for (let i = 0; i < 3; i++) { const t = mesh(rbox(1.1, .7, 1.1, .2), M.clay2, 3 + (i % 2) * .2, .55, 3.2 + i * .1, g); t.scale.setScalar(.6); }
  g.door = new T.Vector3(-2.4, 0, 2.8).applyEuler(new T.Euler(0, rot, 0)).add(g.position);
  return g;
}
function tree(x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); STATIC.push(g);
  mesh(new T.CylinderGeometry(.09, .13, 1.4, 16), M.arena, 0, .7, 0, g);
  const c = mesh(new T.IcosahedronGeometry(.95, 4), M.clay2, 0, 2, 0, g); c.scale.set(1, 1.25, 1);
  return g;
}
function ground() {
  mesh(rbox(330, 2, 190, 1.2, 6), M.clay, 70, -1, 0);
  // caminos que unen los lugares
  const path = new T.CatmullRomCurve3([new T.Vector3(-30, 0, 18), new T.Vector3(0, 0, 14), new T.Vector3(30, 0, 8), new T.Vector3(55, 0, 18), new T.Vector3(90, 0, 26), new T.Vector3(130, 0, 12), new T.Vector3(170, 0, 20)]);
  const pts = path.getSpacedPoints(400);
  pts.forEach((p, i) => { if (i % 2) return; const m = mesh(rbox(1.6, .06, .9, .03, 2), M.clay2, p.x, .03, p.z); m.rotation.y = Math.random() * .3; m.castShadow = false; });
  [[-26, -8], [-20, 10], [22, -9], [26, 9], [34, -24], [62, -24], [78, -28], [112, -22], [150, -20], [-6, -20], [6, 22], [40, 26], [70, 34], [104, 34], [140, 36]].forEach(([x, z], i) => tree(x, z, .9 + (i % 3) * .2));
}

/* ---------- etiquetas pegadas al mundo ---------- */
let labels = [];
function label(html, pos, cls = '') { const d = document.createElement('div'); d.className = 'lab ' + cls; d.innerHTML = `<div class="in">${html}</div>`; d._in = d.firstChild; d._off = [0, 0]; d._cur = [0, 0]; const o = new T.CSS2DObject(d); o.position.set(...pos); scene.add(o); labels.push(o); requestAnimationFrame(() => setTimeout(() => d.classList.add('on'), 30 + labels.length * 90)); return o; }
function clearLabels() { labels.forEach(o => { o.element.classList.remove('on'); setTimeout(() => { scene.remove(o); o.element.remove(); }, 500); }); labels = []; }

/* ---------- multitudes: personas como figuras ---------- */
class Crowd {
  constructor(n, material) {
    this.n = n; this.mesh = new T.InstancedMesh(FIG, material, n); this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(this.mesh);
    this.cur = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, s: 0, r: 0 })); this.from = null; this.to = null; this.d = new Float32Array(n); this.t = { v: 1 };
    this.o = new T.Object3D(); this.write();
  }
  morph(fn, dur = 1.6, spread = .6, delay = null) {
    this.from = this.cur.map(c => ({ ...c })); this.to = this.cur.map((c, i) => ({ ...c, ...fn(i) }));
    for (let i = 0; i < this.n; i++) this.d[i] = delay ? delay(i) : Math.random() * spread;
    this.t.v = 0; gsap.killTweensOf(this.t);
    gsap.to(this.t, { v: 1 + spread, duration: REDUCE ? .01 : dur * (1 + spread), ease: 'none' });
  }
  step(time) {
    if (this.from && this.t.v <= 1 + 1.5) {
      for (let i = 0; i < this.n; i++) {
        const l = Math.max(0, Math.min(1, this.t.v - this.d[i])), k = l < .5 ? 4 * l * l * l : 1 - Math.pow(-2 * l + 2, 3) / 2, f = this.from[i], t = this.to[i], c = this.cur[i];
        c.x = f.x + (t.x - f.x) * k; c.z = f.z + (t.z - f.z) * k; c.s = f.s + (t.s - f.s) * k; c.r = f.r + (t.r - f.r) * k;
        c.y = f.y + (t.y - f.y) * k + Math.sin(Math.PI * k) * (t.hop || 0);
      }
    }
    this.write(time);
  }
  write(time = 0) {
    const o = this.o;
    for (let i = 0; i < this.n; i++) { const c = this.cur[i]; o.position.set(c.x, c.y, c.z); o.rotation.set(0, c.r + Math.sin(time * 1.3 + i) * .04, 0); o.scale.setScalar(Math.max(c.s, 1e-4)); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- lugares ---------- */
const P = {}, MS = 2.6;   // MS: separación entre meses   // referencias por lugar
function buildIntro() {
  P.sj = restaurant(-11, 0, .18, M.azul);
  P.sa = restaurant(11, 0, -.18, M.cobre);
  // plazas
  mesh(rbox(20, .25, 15, .3), M.clay2, -11, .12, -1.5).receiveShadow = true;
  mesh(rbox(20, .25, 15, .3), M.clay2, 11, .12, -1.5).receiveShadow = true;
}
function buildMeta() {
  const c = new T.Vector3(48, 0, -2); P.metaC = c;
  P.door = restaurant(48, -16, 0, M.azul);
  mesh(rbox(46, .2, 26, .4), M.clay2, c.x, .1, c.z + 2);
  P.crowd = new Crowd(3000, M.azul);
  P.ghost = new Crowd(33, new T.MeshStandardMaterial({ color: COL.arena, roughness: .9, transparent: true, opacity: .35, depthWrite: false }));
  const cols = 75, rows = 40, sp = .56;
  P.gridPos = i => ({ x: c.x - (cols - 1) * sp / 2 + (i % cols) * sp, z: c.z - 8 + Math.floor(i / cols) * sp });
  P.linePos = i => ({ x: c.x - 5 * .9 + (i % 11) * .9, z: c.z - 11 + Math.floor(i / 11) * .95 });
  P.crowd.cur.forEach((p, i) => Object.assign(p, P.gridPos(i), { y: 0, s: 0 }));
  P.ghost.cur.forEach((p, i) => Object.assign(p, P.linePos(66 + i), { y: 0, s: 0 }));
}
function lathePlate() {
  const pts = [[0, 0], [.62, 0], [.7, .03], [.86, .08], [.95, .13], [.97, .15], [.92, .15], [.82, .1], [.6, .06], [0, .06]].map(([x, y]) => new T.Vector2(x, y));
  const g = new T.LatheGeometry(pts, 64); g.computeVertexNormals(); return g;
}
const PLATE = lathePlate();
function buildVentas() {
  const c = new T.Vector3(100, 0, 6); P.vC = c;
  mesh(rbox(48, .2, 30, .4), M.clay2, c.x, .1, c.z);
  // platos: un plato = $100 mil de venta al mes
  P.plates = []; P.stacks = [];
  [SJ, SA].forEach((suc, k) => D.venta_mes[suc].forEach((v, i) => {
    if (v == null) return;
    const n = Math.round(v * 10), x = c.x - 14.3 + i * MS + (k ? .65 : -.65), z = c.z;
    const st = { min: new T.Vector3(x - .62, 0, z - .62), max: new T.Vector3(x + .62, 0, z + .62), plates: [] }; P.stacks.push(st);
    for (let j = 0; j < n; j++) { const p = new T.Mesh(PLATE, k ? M.cobre : M.azul); p.castShadow = p.receiveShadow = true; p.position.set(x, .2 + j * .11, z); p.scale.setScalar(0); scene.add(p); P.plates.push({ p, j, i, k }); st.plates.push(p); }
  }));
  // columnas de comensales con el nivel de la meta
  P.cols = [];
  [SJ, SA].forEach((suc, k) => D.comensales_mes[suc].forEach((v, i) => {
    if (v == null) return;
    const h = v / 1000 * 3, x = c.x - 14.3 + i * MS + (k ? .6 : -.6), z = c.z;
    const m = mesh(rbox(1.08, 1, 1.08, .2), k ? M.cobre : M.azul, x, 0, z); m.scale.y = .001; m.position.y = .2; m.visible = false; m.userData = { h, v, i, k };
    P.cols.push(m);
  }));
  P.water = new T.Mesh(new T.BoxGeometry(32, .14, 6), new T.MeshStandardMaterial({ color: COL.cielo, roughness: .25, transparent: true, opacity: 0 })); P.water.position.set(c.x, .2 + 9, c.z); scene.add(P.water);
  // el plato del Menú Ejecutivo
  P.menu = [393, 300].map((v, k) => { const g = new T.Group(); g.position.set(c.x - 4.2 + k * 8.4, .25, c.z + 18); scene.add(g);
    const r = 2.1 * Math.sqrt(v / 393);   // el área del plato es la venta
    const pl = mesh(PLATE, M.loza, 0, 0, 0, g); pl.scale.setScalar(r * 1.15);
    const rim = mesh(new T.TorusGeometry(.97, .028, 12, 96), k ? M.cobre : M.azul, 0, .155, 0, pl); rim.rotation.x = Math.PI / 2;
    g.scale.setScalar(0); g.userData = { v, k, r }; return g; });
  // mapa de calor: un terreno de días y horas
  P.heat = []; P.heatRows = [];
  [SJ, SA].forEach((suc, k) => {
    const rows = D.heat[suc], mx = Math.max(...rows.flat()), base = new T.Color(COL.clay2), top = new T.Color(k ? COL.cobre : COL.azul);
    rows.forEach((r, d) => { const row = { cells: [], min: new T.Vector3(c.x + 2 + k * 12 - .45, 0, c.z + 26 + d - .45), max: new T.Vector3(c.x + 2 + k * 12 + (r.length - 1) + .45, 0, c.z + 26 + d + .45) }; P.heatRows.push(row); r.forEach((v, h) => {
      const q = Math.pow(v / mx, .9), m = mesh(rbox(.9, 1, .9, .16, 3), new T.MeshStandardMaterial({ color: base.clone().lerp(top, q), roughness: .9 }), c.x + 2 + k * 12 + h * 1, .2, c.z + 26 + d * 1);
      m.scale.y = .001; m.visible = false; m.userData = { h: .15 + q * 5 }; P.heat.push(m); row.cells.push(m);
    }); });
  });
  // fotos como recortes parados
  P.stand = [];
  const tops = { [SJ]: [['Pescado a la talla', 224, 'pescado_talla'], ['Tostada de atún', 204, 'tostada_atun'], ['Coctel Acapulco', 173, 'coctel_acapulco']], [SA]: [['Terrina de lechón', 276, null], ['Pescado zarandeado', 225, 'pescado_zarandeado'], ['Pescado a la talla', 210, 'pescado_talla']] };
  [SJ, SA].forEach((suc, k) => tops[suc].forEach(([name, v, img], i) => {
    const g = new T.Group(); g.position.set(c.x - 11.5 + i * 4.6 + k * 13.8, 0, c.z + 11); g.rotation.y = (k ? -1 : 1) * .06 * (1 - i); scene.add(g);
    const face = new T.MeshStandardMaterial({ map: img ? texFrom(`../img/${img}.webp`) : noPhoto(name), roughness: .95 });
    const card = new T.Mesh(rbox(3.6, 2.7, .08, .05, 2), [M.clay, M.clay, M.clay, M.clay, face, M.clay]); card.position.y = 1.75; card.rotation.x = -.08; card.castShadow = true; g.add(card);
    mesh(rbox(1.2, .3, .6, .1), M.clay2, 0, .15, -.1, g);
    g.scale.setScalar(0); g.userData = { name, v, k, i }; P.stand.push(g);
  }));
}

function hideHeat() { P.heat.forEach(m => { if (!m.visible) return; gsap.killTweensOf([m.scale, m.position]); gsap.to(m.scale, { y: .001, duration: .4 }); gsap.to(m.position, { y: .2, duration: .4, onComplete: () => m.visible = false }); }); }
function hideCols() { P.cols.forEach(m => { gsap.to(m.scale, { y: .001, duration: .4 }); gsap.to(m.position, { y: .2, duration: .4, onComplete: () => m.visible = false }); }); gsap.to(P.water.material, { opacity: 0, duration: .3 }); }

function noPhoto(name) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 540; const x = c.getContext('2d');
  x.fillStyle = '#EDE6DC'; x.fillRect(0, 0, 720, 540); x.fillStyle = '#B57C3A'; x.textAlign = 'center';
  x.font = '74px "Instrument Serif"'; x.fillText(name, 360, 280); x.font = '28px "Instrument Sans"'; x.fillStyle = '#6A6E80'; x.fillText('sin foto en la biblioteca', 360, 340);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/* ---------- la langosta: hilo conductor que acompaña a la cámara ---------- */
let LOB = null; const lobS = { x: 0, z: 8.5, r: -Math.PI / 2.3, s: 4.2, hop: 0 };
new T.GLTFLoader().load('models/langosta.glb', g => {
  LOB = g.scene; LOB.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.roughness = Math.max(.78, o.material.roughness); o.material.metalness = 0; } });
  scene.add(LOB); if (cur >= 0) moveLob(BEATS[cur], true);
});
function moveLob(b, instant) {
  const L = b.lob; if (!L) return;
  const [x, z, r, sc] = L, d = Math.hypot(x - lobS.x, z - lobS.z);
  if (instant || REDUCE) { Object.assign(lobS, { x, z, r, s: sc, hop: 0 }); return; }
  // gira por el camino más corto y salta hacia su nuevo lugar
  let dr = r - lobS.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  gsap.to(lobS, { x, z, r: lobS.r + dr, s: sc, duration: Math.min(2.4, 1 + d / 40), ease: 'power2.inOut' });
  gsap.fromTo(lobS, { hop: 0 }, { hop: 1, duration: Math.min(2.4, 1 + d / 40), ease: 'none' });
}
function lobLoop(t) {
  if (!LOB) return;
  const lift = Math.sin(Math.PI * lobS.hop) * Math.min(6, 1 + lobS.s);
  LOB.scale.setScalar(lobS.s); LOB.position.set(lobS.x, .317 * lobS.s + lift + Math.sin(t * 1.6) * .03 * lobS.s, lobS.z);
  LOB.rotation.set(Math.sin(t * .9) * .02, lobS.r + Math.sin(t * .7) * .05, Math.sin(Math.PI * lobS.hop) * .25);
}

/* ---------- momentos ---------- */
const NOTE = {
  intro: 'Todo lo que vamos a ver termina el 31 de octubre de 2026: lo que pasó después no está en este análisis. Es un diagnóstico de demanda: entender por qué no llega gente suficiente. Costos y estado de resultados quedaron fuera de alcance.',
};
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const BEATS = [
  { lob: [0, 8.5, -Math.PI / 2.3, 4.2], ch: 'Apertura', mcam: V3(16, 26, 40), cam: [V3(-4, 24, 42), V3(0, 2, 1), [[-16, 0, -9], [16, 7, 13]]], kicker: 'Diagnóstico de demanda para Dirección, con datos al 31 de octubre de 2026', txt: '¿Qué está sucediendo con Asadito de Mar?', sub: 'Grupo Zeru, Marketing. 2 de diciembre de 2026.', note: NOTE.intro, src: 'Corte de datos: 31 de octubre de 2026.',
    enter() { label('San Jerónimo', [-11, 6.2, 0], 'ground'); label('Satélite', [11, 6.2, 0], 'ground'); } },
  { lob: [0, 7.5, -Math.PI / 2.6, 2], ch: 'Apertura', mcam: V3(20, 14, 30), cam: [V3(-1, 13, 34), V3(0, 3, 1), [[-16, 0, -6], [16, 9.5, 10]]], txt: 'Dos sucursales con la misma propuesta: una marisquería Casual Dining.', note: 'Las dos sucursales, solo con lo esencial: cuándo abrieron, su horario y dónde están. De lunes a miércoles y en domingo cierran a las 7; de jueves a sábado, a las 9.', data: ['Horarios_Google', 'A1:J12'], src: 'Fuente: Google Maps (horarios y ubicación); primera venta en el punto de venta.',
    enter() {
      label('<b>7 nov 2025</b>San Jerónimo<small>Plaza Escenaria, Av. San Jerónimo 263, CDMX. Lunes a miércoles y domingo de 12 a 7 pm; jueves a sábado de 12 a 9 pm.</small>', [-11, 7.4, 1], 'sj pin');
      label('<b>26 dic 2025</b>Satélite<small>Plaza Samara, Naucalpan. Lunes a miércoles y domingo de 1 a 7 pm; jueves a sábado de 1 a 9 pm.</small>', [11, 7.4, 1], 'sa pin');
    } },
  { lob: [53, -10, Math.PI * .7, 1.5], ch: 'La meta', chapter: true, cam: [V3(38, 9, 2), V3(48, 3, -16), [[43, 0, -20], [53, 5.5, -12]]], kicker: 'Por qué existe este proyecto', txt: 'Para entender por qué Asadito de Mar no ha llegado a su punto de equilibrio.', sub: '¿Es un problema de concepto, de alcance, de precio, de a quién le hablamos, o de que quien viene no regresa?', note: 'Por qué existe el proyecto: ninguna sucursal ha llegado a su punto de equilibrio. Antes de decidir, nos preguntamos de qué tipo de problema se trata.', data: ['8_Historia', 'A5:H8'], src: 'Fuente: documento interno del equipo de Marketing (meta y punto de equilibrio).' },
  { lob: [64, 12, -Math.PI * .7, 2.6], ch: 'La meta', cam: [V3(32, 46, 50), V3(48, 0, -3), [[27, 0, -20], [69, 1.2, 13]]], num: '3,000', txt: 'comensales al mes es la meta de cada sucursal.', sub: 'Cada figura es una persona.', note: 'La meta son 3,000 comensales al mes en cada sucursal. Cada figura es una persona.', data: ['8_Historia', 'A5:H8'], src: 'Fuente: documento interno del equipo de Marketing.',
    enter() { const c = P.metaC; P.crowd.morph(i => ({ ...P.gridPos(i), y: 0, s: .95, r: 0 }), 1.2, 1.4, i => (Math.floor(i / 75) / 40) * 1.2 + Math.random() * .2); P.ghost.morph(() => ({ s: 0 }), .4, 0); } },
  { lob: [55, -5, Math.PI * .75, 1.3], ch: 'La meta', cam: [V3(56, 12, 8), V3(48, 1.5, -12), [[43, 0, -20], [53, 5.5, -4]]], num: '99', txt: 'personas por día, todos los días, de lunes a domingo.', sub: '3,000 entre los 30.4 días del mes da 98.7.', note: 'Repartido en el mes, son unas 99 personas al día, todos los días: 3,000 entre 30.4 días.', data: ['8_Historia', 'A5:H8'], src: '3,000 / 30.4 días = 98.7 personas por día.',
    enter() { P.crowd.morph(i => i < 99 ? { ...P.linePos(i), s: 1.15, r: Math.PI, hop: .9 } : { y: -1.2, s: 0, hop: 0 }, 1.6, .9); P.ghost.morph(() => ({ s: 0 }), .4, 0); } },
  { lob: [55, -5, Math.PI * .75, 1.3], ch: 'La meta', cam: [V3(56, 12, 8), V3(48, 1.5, -12), [[43, 0, -20], [53, 5.5, -4]]], num: 'unas 33', txt: 'personas al día faltaban, según estimaba el equipo de Marketing.', sub: 'Es lo que faltaba en promedio en cada sucursal para llegar a 99.', note: 'El equipo de Marketing estimaba que, en promedio, faltaban unas 33 personas diarias en cada sucursal. Ahora vamos a ver de dónde sale esa diferencia.', data: ['8_Historia', 'A5:H8'], src: 'Fuente: documento interno del equipo de Marketing.',
    enter() { P.crowd.morph(i => i < 99 ? (i >= 66 ? { ...P.linePos(i), s: 0, r: Math.PI } : { ...P.linePos(i), s: 1.15, r: Math.PI }) : { s: 0, y: -1.2 }, .9, .4); P.ghost.cur.forEach((p, i) => Object.assign(p, P.linePos(66 + i), { r: Math.PI })); P.ghost.morph(() => ({ s: 1.15 }), .8, .6); } },
  { lob: [77, 17, -Math.PI * .3, 2], ch: 'Cómo vendemos', chapter: true, mcam: V3(128, 16, 26), cam: [V3(80, 15, 42), V3(100, 1.6, 6), [[84, 0, 4], [116, 5, 9.6]]], num: '$1.1 M', txt: 'vende al mes cada sucursal, en promedio.', sub: 'San Jerónimo $1.11 M con ticket de $590 y 1,887 comensales; Satélite $1.09 M con ticket de $543 y 2,013. Abril a octubre, sin IVA ni ventas internas a CEDIS. Cada plato es $100 mil.', note: 'Radiografía comercial. Promedio de abril a octubre: San Jerónimo $1.11 millones al mes con ticket de $590; Satélite $1.09 millones con ticket de $543. Todo sin IVA y sin las ventas internas a CEDIS. Satélite sí vendió en junio: $1.26 millones sin IVA según ElCheff.', data: ['8_Historia', 'A33:H49'], src: 'Fuente: documento interno del equipo de Marketing (dic-sep), Simphony (SJ octubre), ElCheff entre 1.16 (Satélite).',
    enter() {
      P.plates.forEach(({ p, j, i }) => gsap.to(p.scale, { x: .62, y: .62, z: .62, duration: .5, delay: .3 + i * .08 + j * .05, ease: 'back.out(2)' }));
      hideCols();
      D.meses.forEach((m, i) => label(m, [P.vC.x - 14.3 + i * MS, .3, P.vC.z + 3.2], 'ground'));
      label('<b>$1.11 M</b>San Jerónimo', [P.vC.x - 6, 4.6, P.vC.z], 'sj'); label('<b>$1.09 M</b>Satélite', [P.vC.x + 6, 4.6, P.vC.z], 'sa');
    } },
  { lob: [80, 10, -Math.PI * .3, 2], ch: 'Cómo vendemos', mcam: V3(110, 16, 48), cam: [V3(88, 9, 46), V3(100, 4.6, 6), [[84, 0, 3], [122, 9.8, 10]]], txt: 'Ningún mes ha llegado a 3,000 comensales.', sub: 'El nivel del agua es la meta. El mejor mes fue mayo en San Jerónimo, con 2,481, y julio en Satélite, con 2,339.', note: 'El año mes por mes. San Jerónimo tuvo su mejor mes en mayo (2,481) y Satélite en julio (2,339). Ningún mes llegó a 3,000. Satélite abrió el 26 de diciembre: ese mes es parcial.', data: ['8_Historia', 'A11:H23'], src: 'Fuente: documento interno del equipo de Marketing (dic-sep), punto de venta (octubre), OpenTable (SJ noviembre).',
    enter() {
      P.plates.forEach(({ p }) => gsap.to(p.scale, { x: 0, y: 0, z: 0, duration: .35, ease: 'power2.in' }));
      P.cols.forEach(m => { const { h, i } = m.userData; gsap.killTweensOf([m.scale, m.position]); m.visible = true; gsap.to(m.scale, { y: h, duration: 1.2, delay: .5 + i * .06, ease: 'expo.out' }); gsap.to(m.position, { y: .2 + h / 2, duration: 1.2, delay: .5 + i * .06, ease: 'expo.out' }); });
      gsap.to(P.water.material, { opacity: .55, duration: 1, delay: 1.4 });
      D.meses.forEach((m, i) => label(m, [P.vC.x - 14.3 + i * MS, .3, P.vC.z + 3.6], 'ground'));
      label('<b>2,481</b>mayo', [P.vC.x - 14.3 + 6 * MS - .6, 2481 / 1000 * 3 + 1.4, P.vC.z], 'sj'); label('<b>2,339</b>julio', [P.vC.x - 14.3 + 8 * MS + .6, 2339 / 1000 * 3 + 1.4, P.vC.z], 'sa');
      label('meta 3,000', [P.vC.x + 20, 9.2, P.vC.z], 'ground');
    } },
  { lob: [100, 28.5, -Math.PI / 2, 1.1], ch: 'Cómo vendemos', cam: [V3(100, 12, 36), V3(100, .5, 24), [[93, 0, 20.5], [108, 1.6, 27]]], num: '30% y 34%', txt: 'de las personas lo pide de lunes a jueves. El Menú Ejecutivo es lo más vendido en las dos sucursales.', sub: 'De abril a septiembre vendió $393 mil en San Jerónimo y $300 mil en Satélite, con IVA.', note: 'Lo primero: el Menú Ejecutivo es lo más vendido en las dos sucursales. Lo pide 30% de las personas en San Jerónimo y 34% en Satélite de lunes a jueves.', data: ['Productos', 'A1:J40'], src: 'Fuente: ElCheff, pestaña Productos (venta con IVA, abril a septiembre).',
    enter() { hideCols(); P.menu.forEach((g, k) => { gsap.fromTo(g.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 1.4, delay: .4 + k * .2, ease: 'elastic.out(1,.6)' }); gsap.fromTo(g.rotation, { y: -1.2 }, { y: 0, duration: 2, delay: .4, ease: 'expo.out' });
      const { r } = g.userData; label(k ? '<b>$300k</b>Satélite' : '<b>$393k</b>San Jerónimo', [g.position.x, 1.2, g.position.z - r * 1.1], k ? 'sa' : 'sj'); }); } },
  { lob: [85, 19.5, -Math.PI * .4, 1.5], ch: 'Cómo vendemos', mcam: V3(102, 8, 40), cam: [V3(92, 7, 38), V3(100, 2, 17), [[86.5, 0, 16], [113.5, 4.3, 18]]], txt: 'Después del Menú Ejecutivo, San Jerónimo es casi todo mar; en Satélite manda la terrina de lechón.', sub: 'Top 3 de cada sucursal, venta con IVA de abril a septiembre. La terrina no tiene foto en la biblioteca.', note: 'Después, San Jerónimo es casi todo mar: pescado a la talla, tostada de atún y coctel Acapulco. En Satélite, el primer lugar después del Menú Ejecutivo es la terrina de lechón.', data: ['Productos', 'A1:J40'], src: 'Fuente: ElCheff, pestaña Productos (venta con IVA, abril a septiembre).',
    enter() { hideHeat(); P.menu.forEach(g => gsap.to(g.scale, { x: 0, y: 0, z: 0, duration: .4 })); P.stand.forEach((g, n) => { gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: 1, delay: .4 + n * .14, ease: 'back.out(1.6)' }); const { name, v, k, i } = g.userData; label(`<b>$${v}k</b><small>${i + 1}. ${name}</small>`, [g.position.x, 3.65, g.position.z + .2], (k ? 'sa' : 'sj') + ' card'); }); } },
  { lob: [127, 34, Math.PI * .75, 1.8], ch: 'Cómo vendemos', mcam: V3(136, 24, 44), cam: [V3(102, 24, 52), V3(112.5, 1, 29.5), [[98.5, 0, 31], [124, 7, 41]]], txt: 'La gente llega a comer, y sobre todo el fin de semana.', sub: 'Cada columna es un día y una hora; más alta, más venta. De cada 100 personas de la semana, 61 en San Jerónimo y 69 en Satélite llegan de viernes a domingo. De lunes a jueves, $12 y $18 de cada $100 entran después de las 6 pm.', note: 'Cuándo llega la gente. El pico es la comida, de 2 a 5, sobre todo sábado y domingo. De cada 100 personas de la semana, 61 llegan de viernes a domingo en San Jerónimo y 69 en Satélite. De lunes a jueves, de cada 100 pesos, 12 entran después de las 6 en San Jerónimo y 18 en Satélite.', data: ['Hora_x_Dia', 'A4:S18'], src: 'Fuente: ElCheff por hora (apertura a octubre); 8_Historia filas 63 y 118.',
    enter() { P.stand.forEach(g => gsap.to(g.scale, { x: 0, y: 0, z: 0, duration: .4 })); P.heat.forEach((m, n) => { const h = m.userData.h; gsap.killTweensOf([m.scale, m.position]); m.visible = true; gsap.to(m.scale, { y: h, duration: 1.2, delay: .5 + (n % 70) * .012, ease: 'expo.out' }); gsap.to(m.position, { y: .2 + h / 2, duration: 1.2, delay: .5 + (n % 70) * .012, ease: 'expo.out' }); });
      label('<b>61</b>de cada 100 llegan de viernes a domingo en San Jerónimo', [P.vC.x + 6.5, 6.4, P.vC.z + 25], 'sj'); label('<b>69</b>de cada 100 en Satélite', [P.vC.x + 18.5, 6.4, P.vC.z + 25], 'sa');
      D.dias.forEach((d, i) => { if (i % 2 === 0) label(d, [P.vC.x - .7, .3, P.vC.z + 26 + i], 'ground'); }); label('12 del día', [P.vC.x + 2, .3, P.vC.z + 34.6], 'ground'); label('9 pm', [P.vC.x + 11, .3, P.vC.z + 34.6], 'ground'); } },
];

/* ---------- cámara y navegación ---------- */
let cur = -1, flying = null;
const camT = { p: new T.Vector3(0, 60, 90), t: new T.Vector3(0, 0, 0) };
function go(i, instant) {
  i = Math.max(0, Math.min(BEATS.length - 1, i)); if (i === cur) return;
  const b = BEATS[i], prevB = BEATS[cur]; cur = i;
  clearLabels(); caption(b); measureUI();
  const f = fitPos(b), p1 = f.pos, t1 = b.cam[1], p0 = cam.position.clone(), t0 = camT.t.clone();
  gsap.to(OFF, { x: f.off.x, y: f.off.y, duration: instant || REDUCE ? 0 : 1.6, ease: 'power2.inOut' });
  if (instant || REDUCE) { camT.p.copy(p1); camT.t.copy(t1); b.enter && b.enter(); }
  else {
    const dist = p0.distanceTo(p1), lift = Math.min(28, 4 + dist * .22);
    const ctrl = p0.clone().add(p1).multiplyScalar(.5).add(new T.Vector3(0, lift, 0)).add(new T.Vector3().subVectors(p0, t0).setY(0).normalize().multiplyScalar(dist * .15));
    const curve = new T.QuadraticBezierCurve3(p0, ctrl, p1), o = { t: 0 }, dur = Math.min(3, 1.5 + dist / 60);
    flying = { curve, t0, t1, o };
    gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onComplete: () => { flying = null; camT.p.copy(p1); camT.t.copy(t1); } });
    setTimeout(() => b.enter && b.enter(), dur * 450);
    if (b.chapter) chapterCard(b.ch, dur);
  }
  moveLob(b, instant); ui(b); broadcast();
}
function chapterCard(name, dur) {
  const c = $('#chapterCard'); c.querySelector('span').textContent = name;
  gsap.timeline().fromTo(c, { opacity: 0 }, { opacity: 1, duration: .5, delay: .15 }).fromTo(c.querySelector('img'), { y: 30, rotate: -8 }, { y: 0, rotate: 0, duration: 1, ease: 'expo.out' }, '<').to(c, { opacity: 0, duration: .6 }, dur * .7);
}
function caption(b) {
  const els = ['#capKicker', '#capNum', '#capTxt', '#capSub'].map($); gsap.killTweensOf(els); gsap.killTweensOf('#capTxt .w');
  $('#capKicker').textContent = b.kicker || ''; $('#capNum').textContent = b.num || ''; $('#capSub').textContent = b.sub || '';
  $('#capTxt').innerHTML = (b.txt || '').split(' ').map(w => `<span class="w">${w} </span>`).join('');
  gsap.set(els, { opacity: 1, y: 0 });
  gsap.fromTo([$('#capKicker'), $('#capNum')], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, delay: .35, stagger: .08, ease: 'expo.out' });
  gsap.fromTo('#capTxt .w', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, delay: .5, stagger: .035, ease: 'expo.out' });
  gsap.fromTo('#capSub', { opacity: 0 }, { opacity: 1, duration: .8, delay: 1 });
}
const CHS = [...new Set(BEATS.map(b => b.ch))];
function ui(b) {
  $('#chName').textContent = b.ch;
  $('#chTrack').innerHTML = CHS.map(c => `<i class="${c === b.ch ? 'on' : CHS.indexOf(c) < CHS.indexOf(b.ch) ? 'done' : ''}"></i>`).join('');
  $('#pos').textContent = `${cur + 1} de ${BEATS.length}`;
  const a = $('#data'); if (b.data) { a.href = link(...b.data); a.hidden = false; } else a.hidden = true;
  history.replaceState && history.replaceState(null, '', '#m' + (cur + 1));
}
function broadcast() { if (!bc || PRESENTER) return; const b = BEATS[cur], n = BEATS[cur + 1]; bc.postMessage({ t: 'state', i: cur, total: BEATS.length, title: (b.num ? b.num + ' ' : '') + b.txt, note: b.note || '', ch: b.ch, next: n ? n.txt : 'Fin' }); }

let mx = 0, my = 0;
addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
function loop(now) {
  const t = now / 1000;
  if (flying) { const k = flying.o.t; cam.position.copy(flying.curve.getPoint(k)); camT.t.lerpVectors(flying.t0, flying.t1, k); }
  else {
    // la cámara respira: una órbita lenta y el mouse inclinan la maqueta
    const off = new T.Vector3().subVectors(camT.p, camT.t), r = off.length(), sway = Math.sin(t * .18) * .035 - mx * .09, tilt = Math.sin(t * .23) * .015 + my * .05;
    off.applyAxisAngle(new T.Vector3(0, 1, 0), sway); off.y += tilt * r;
    cam.position.lerp(camT.t.clone().add(off), .06);
  }
  cam.setViewOffset(innerWidth, innerHeight, OFF.x, OFF.y, innerWidth, innerHeight); cam.updateProjectionMatrix();
  cam.lookAt(camT.t); cam.updateMatrixWorld();
  lobLoop(t); P.crowd && P.crowd.step(t); P.ghost && P.ghost.step(t);
  composer.render(); labelR.render(scene, cam); declutter();
  requestAnimationFrame(loop);
}

/* ---------- presentador ---------- */
function presenter() {
  document.body.classList.add('presenter'); $('#veil').classList.add('out');
  const t0 = { v: Date.now() }; $('#pTimer').onclick = () => t0.v = Date.now();
  setInterval(() => { const s = Math.floor((Date.now() - t0.v) / 1000); $('#pTimer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); $('#pClock').textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); }, 500);
  bc.onmessage = ({ data }) => { if (data.t !== 'state') return; $('#pCh').textContent = data.ch; $('#pNow').textContent = data.title; $('#pNotes').textContent = data.note; $('#pNext').innerHTML = `<span class="plab">Sigue</span><b>${data.next}</b>`; $('#pCount').textContent = `${data.i + 1} de ${data.total}`; };
  const send = c => bc.postMessage({ t: 'cmd', c }); $('#pPrev').onclick = () => send('prev'); $('#pNextB').onclick = () => send('next');
  addEventListener('keydown', e => { if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) send('next'); if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) send('prev'); });
  bc.postMessage({ t: 'hello' });
}

/* ---------- arranque ---------- */
gsap.ticker.lagSmoothing(0);
if (PRESENTER) presenter();
else {
  setup(); ground(); buildIntro(); buildMeta(); buildVentas();
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
    else if (e.key === 'p' || e.key === 'P') window.open(location.pathname + '?presenter', 'maqueta-presentador', 'width=1200,height=780');
  });
  let acc = 0, lock = 0;
  addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n < lock) return; acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(acc) > 70) { acc > 0 ? next() : prev(); acc = 0; lock = n + 1000; } }, { passive: false });
  let t0 = null;
  addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) > 40) ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? next : prev)(); });
  $('#c').addEventListener('click', e => (e.clientX < innerWidth * .15 ? prev : next)());
  $('#next').onclick = next; $('#prev').onclick = prev;
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') (data.c === 'next' ? next : prev)(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const h = location.hash.match(/^#m(\d+)$/); if (h && +h[1] - 1 !== cur) go(+h[1] - 1); });
  const h = location.hash.match(/^#m(\d+)$/);
  cam.position.set(0, 70, 110); camT.t.set(0, 0, 0);
  document.fonts.ready.then(() => { go(h ? +h[1] - 1 : 0, !!h); requestAnimationFrame(loop); setTimeout(() => $('#veil').classList.add('out'), 400); });
}
