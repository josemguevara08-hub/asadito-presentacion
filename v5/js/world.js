/* La maqueta: el mundo 3D al que bajamos desde el papel. */
import * as T from '../../v4/js/vendor/three4.min.js';
export { T };

const $ = s => document.querySelector(s);
const isM = () => innerWidth <= 820;
export const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- color y materiales: arcilla mate ---------- */
export const COL = { clay: 0xEEEAE3, clay2: 0xE4DED4, arena: 0xCAB5A0, cielo: 0xD3E2FB, azul: 0x394DA5, cobre: 0xB57C3A, tinta: 0x1D2340, hueso: 0xF4F3F1, gris: 0x6A6E80 };
export const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .93, metalness: 0, ...o });
export const M = { clay: mat(COL.clay), clay2: mat(COL.clay2), arena: mat(COL.arena), azul: mat(COL.azul, { roughness: .85 }), cobre: mat(COL.cobre, { roughness: .85 }), tinta: mat(COL.tinta), cielo: mat(COL.cielo), gris: mat(COL.gris), loza: mat(0xFFFFFF, { roughness: .55 }), glass: mat(COL.cielo, { transparent: true, opacity: .5, roughness: .4 }) };

/* ---------- escena ---------- */
export let renderer, composer, labelR, cam, scene;
let ao;
function setup() {
  renderer = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isM() ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = .95;
  scene = new T.Scene();
  const g = document.createElement('canvas'); g.width = 4; g.height = 256;
  const x = g.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#C9D9F6'); gr.addColorStop(.55, '#E9EDF3'); gr.addColorStop(1, '#F4F3F1');
  x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const bgT = new T.CanvasTexture(g); bgT.colorSpace = T.SRGBColorSpace; scene.background = bgT;
  scene.fog = new T.Fog(0xEEF0F4, 140, 360);
  cam = new T.PerspectiveCamera(32, innerWidth / innerHeight, .3, 900);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  scene.add(new T.HemisphereLight(0xFFFFFF, 0xD8CCBC, 1.0));
  const sun = new T.DirectionalLight(0xFFF4E6, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(isM() ? 1024 : 4096, isM() ? 1024 : 4096); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 130, bottom: -130, near: 1, far: 300 });
  scene.add(sun); scene.add(sun.target); sun.target.position.set(40, 0, 0); sun.position.set(0, 80, 60);
  const fill = new T.DirectionalLight(0xD9E4FF, .45); fill.position.set(60, 30, -50); scene.add(fill);
  composer = new T.EffectComposer(renderer);
  composer.addPass(new T.RenderPass(scene, cam));
  if (!isM()) { ao = new T.GTAOPass(scene, cam, innerWidth, innerHeight); ao.updateGtaoMaterial({ radius: 1.2, distanceExponent: 1.4, thickness: 1.2, scale: 1.1 }); ao.blendIntensity = .85; composer.addPass(ao); }
  composer.addPass(new T.OutputPass());
  labelR = new T.CSS2DRenderer({ element: $('#labels') });
  resize(); addEventListener('resize', resize);
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); labelR.setSize(w, h);
  cam.aspect = w / h; cam.fov = w / h < .8 ? 50 : 32; cam.updateProjectionMatrix();
  FIT.clear(); if (curBeat) { measureUI(); const fr = curBeat._frame || curBeat, f = fitPos(fr); camT.p.copy(f.pos); camT.t.copy(fr.cam[1]); OFF.x = f.off.x; OFF.y = f.off.y; }
}

/* ---------- piezas de la maqueta ---------- */
export const rbox = (w, h, d, r = .12, s = 4) => new T.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2));
export function mesh(geo, m, x = 0, y = 0, z = 0, parent = scene) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
export function texFrom(src, cb) { const t = new T.TextureLoader().load(src, cb); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export const V3 = (x, y, z) => new T.Vector3(x, y, z);

function figureGeo() {
  const body = new T.CapsuleGeometry(.2, .46, 10, 24); body.translate(0, .43, 0);
  const head = new T.SphereGeometry(.17, 28, 20); head.translate(0, .98, 0);
  const g = T.BufferGeometryUtils.mergeGeometries([body, head]); g.computeVertexNormals(); return g;
}
export let FIG;
function stripes() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 16; const x = c.getContext('2d');
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#F4F3F1' : '#394DA5'; x.fillRect(i * 16, 0, 16, 16); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
let STRIPES, logoTex;
export const STATIC = [];
export function restaurant(x, z, rot = 0, accent = M.azul) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); STATIC.push(g);
  mesh(rbox(8.4, .35, 6.4, .14), M.clay2, 0, .18, 0, g);
  mesh(rbox(7, 4.3, 5, .1), M.clay, 0, 2.5, -.2, g);
  mesh(rbox(7.3, .5, 5.3, .16), accent, 0, 4.85, -.2, g);
  mesh(rbox(6.4, .2, 4.4, .08), M.clay2, 0, 5.15, -.2, g);
  const sign = new T.Mesh(new T.PlaneGeometry(3.3, 1.565), new T.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: .95 })); sign.position.set(.35, 3.75, 2.32); g.add(sign);
  mesh(rbox(1.3, 2.1, .2, .08), M.tinta, -2.4, 1.4, 2.32, g);
  [.6, 2.35].forEach(px => mesh(rbox(1.3, 1.2, .14, .06), M.glass, px, 1.6, 2.33, g));
  const aw = new T.Mesh(new T.CylinderGeometry(.6, .6, 7.2, 40, 1, true, 0, Math.PI), new T.MeshStandardMaterial({ map: STRIPES, roughness: .9, side: T.DoubleSide }));
  aw.rotation.z = Math.PI / 2; aw.rotation.x = Math.PI; aw.position.set(0, 2.45, 2.5); aw.scale.set(1, 1, .7); aw.castShadow = true; g.add(aw);
  g.door = new T.Vector3(-2.4, 0, 2.8).applyEuler(new T.Euler(0, rot, 0)).add(g.position);
  return g;
}
export function tree(x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); STATIC.push(g);
  mesh(new T.CylinderGeometry(.09, .13, 1.4, 16), M.arena, 0, .7, 0, g);
  const c = mesh(new T.IcosahedronGeometry(.95, 4), M.clay2, 0, 2, 0, g); c.scale.set(1, 1.25, 1);
  return g;
}
export function lathePlate() {
  const pts = [[0, 0], [.62, 0], [.7, .03], [.86, .08], [.95, .13], [.97, .15], [.92, .15], [.82, .1], [.6, .06], [0, .06]].map(([x, y]) => new T.Vector2(x, y));
  const g = new T.LatheGeometry(pts, 64); g.computeVertexNormals(); return g;
}
function ground() {
  mesh(rbox(420, 2, 260, 1.2, 6), M.clay, 60, -1, 0);
  const path = new T.CatmullRomCurve3([V3(-90, 0, 30), V3(-50, 0, 22), V3(-30, 0, 18), V3(0, 0, 14), V3(30, 0, 8), V3(55, 0, 18), V3(90, 0, 26), V3(130, 0, 12), V3(170, 0, 20), V3(220, 0, 10)]);
  path.getSpacedPoints(560).forEach((p, i) => { if (i % 2) return; const m = mesh(rbox(1.6, .06, .9, .03, 2), M.clay2, p.x, .03, p.z); m.rotation.y = Math.random() * .3; m.castShadow = false; });
  [[-26, -8], [-20, 10], [22, -9], [26, 9], [34, -24], [-6, -20], [6, 22], [40, 26], [-44, -12], [-80, -10], [-84, 52]].forEach(([x, z], i) => tree(x, z, .9 + (i % 3) * .2));
}

/* ---------- etiquetas pegadas al mundo ---------- */
export let labels = [];
export function label(html, pos, cls = '') {
  const d = document.createElement('div'); d.className = 'lab ' + cls; d.innerHTML = `<div class="in">${html}</div>`; d._in = d.firstChild; d._off = [0, 0]; d._cur = [0, 0];
  const o = new T.CSS2DObject(d); o.position.set(...pos); scene.add(o); labels.push(o);
  requestAnimationFrame(() => setTimeout(() => d.classList.add('on'), 30 + labels.length * 90)); return o;
}
export function clearLabels() { labels.forEach(o => { o.element.classList.remove('on'); setTimeout(() => { scene.remove(o); o.element.remove(); }, 500); }); labels = []; clearCallouts(); }

/* ---------- llamadas con flecha: texto en columna, línea al detalle del objeto ---------- */
let callouts = [];
export function callout(html, anchor, side = 1, cls = '') {
  const d = document.createElement('div'); d.className = 'callout ' + cls; d.innerHTML = html; $('#labels').appendChild(d);
  const c = { d, anchor, side, on: false, y: null }; callouts.push(c); return c;
}
export function showCallout(c, on = true) { c.on = on; c.d.classList.toggle('on', on); }
function clearCallouts() { callouts.forEach(c => { c.d.classList.remove('on'); setTimeout(() => c.d.remove(), 500); }); callouts = []; $('#leaders').innerHTML = ''; }
let calloutCenter = null;   // punto del mundo alrededor del cual se acomodan las columnas
export function setCalloutCenter(v) { calloutCenter = v; }
function project(v) { _v.copy(v).project(cam); return { x: (_v.x + 1) / 2 * innerWidth, y: (1 - _v.y) / 2 * innerHeight, z: _v.z }; }
function drawCallouts() {
  const svg = $('#leaders'); if (!callouts.length) { if (svg.firstChild) svg.innerHTML = ''; return; }
  const ctr = calloutCenter ? project(calloutCenter) : { x: innerWidth * .6 };
  const gap = Math.min(300, innerWidth * .2), out = [];
  [1, -1].forEach(side => {
    const col = callouts.filter(c => c.side === side).map(c => { const p = project(typeof c.anchor === 'function' ? c.anchor() : c.anchor); return { c, p }; }).sort((a, b) => a.p.y - b.p.y);
    // primera pasada: cada nota a la altura de su punto, sin encimarse
    const port = innerWidth / innerHeight < .8, rows = []; let lastBottom = -1e9;
    // en vertical, si el momento lo pide, las notas van en dos columnas debajo de la gráfica
    const band = port && curBeat && curBeat.bandP ? Math.max(...callouts.map(cc => project(typeof cc.anchor === 'function' ? cc.anchor() : cc.anchor).y)) + 44 : 0;
    // la columna queda por fuera de los puntos que señala, nunca encima
    const edge = col.length ? (side > 0 ? Math.max(...col.map(o => o.p.x)) + 46 : Math.min(...col.map(o => o.p.x)) - 46) : ctr.x;
    col.forEach(({ c, p }) => {
      const h = c.d.offsetHeight || 40, w = c.d.offsetWidth || 200;
      const x = band ? (side > 0 ? innerWidth / 2 + 6 : 12) : port ? (side > 0 ? innerWidth - w - 12 : 12) : side > 0 ? Math.min(Math.max(ctr.x + gap, edge), innerWidth - w - 24) : Math.max(Math.min(ctr.x - gap - w, edge - w), 24);
      // si la columna cae sobre el texto de abajo, termina antes de él
      const capTop = UI.cap && x < UI.cap.x + UI.cap.w + 20 && x + w > UI.cap.x - 20 ? UI.cap.y - 16 : innerHeight - 90;
      const y = band ? Math.max(band, lastBottom + 8) : Math.max(p.y - h / 2, lastBottom + 10, 80); rows.push({ c, p, h, w, x, y, lim: capTop }); lastBottom = y + h;
    });
    // segunda pasada, de abajo hacia arriba: si la columna se pasa del límite, sube
    for (let k = rows.length - 1, next = 1e9; k >= 0; k--) { const r = rows[k]; r.y = Math.min(r.y, r.lim - r.h, next - 10 - r.h); next = r.y; }
    // y si ya no cabe hacia arriba, se aprieta parejo
    if (rows.length && rows[0].y < 70) { const top = 70, bot = rows[rows.length - 1].lim, tot = rows.reduce((a, r) => a + r.h, 0), sp = Math.max(2, (bot - top - tot) / Math.max(1, rows.length - 1)); let y = top; rows.forEach(r => { r.y = y; y += r.h + sp; }); }
    rows.forEach(({ c, p, h, w, x, y }) => {
      c.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if (c.on && !band) {
        const ex = side > 0 ? x - 8 : x + w + 8, ey = y + Math.min(h / 2, 18);
        out.push(`<path d="M${ex.toFixed(1)} ${ey.toFixed(1)} H${((ex + p.x) / 2).toFixed(1)} L${p.x.toFixed(1)} ${p.y.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5"/>`);
      }
    });
  });
  svg.innerHTML = out.join('');
}

/* ---------- multitudes: personas como figuras ---------- */
export class Crowd {
  constructor(n, material) {
    this.n = n; this.mesh = new T.InstancedMesh(FIG, material, n); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(this.mesh);
    this.cur = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, s: 0, r: 0 })); this.from = null; this.to = null; this.d = new Float32Array(n); this.t = { v: 1 };
    this.o = new T.Object3D(); this.write(); CROWDS.push(this);
  }
  morph(fn, dur = 1.6, spread = .6, delay = null) {
    this.from = this.cur.map(c => ({ ...c })); this.to = this.cur.map((c, i) => ({ ...c, ...fn(i) }));
    let md = 0; for (let i = 0; i < this.n; i++) { this.d[i] = delay ? delay(i) : Math.random() * spread; md = Math.max(md, this.d[i]); }
    // la animación dura lo necesario para que la última figura termine
    this.t.v = 0; this.end = 1 + md; gsap.killTweensOf(this.t);
    gsap.to(this.t, { v: this.end + .01, duration: REDUCE ? .01 : dur * (1 + md), ease: 'none' });
  }
  // todos fuera de vista, al instante: así cada momento vuelve a animar desde cero
  reset() { gsap.killTweensOf(this.t); this.from = null; this.cur.forEach(c => { c.s = 0; c.y = 0; }); this.write(); }
  step(time) {
    if (this.from && this.t.v <= (this.end || 2.5) + .05) {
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
const CROWDS = [];

/* ---------- espacio libre: el texto nunca se encima con nada ---------- */
const FIT = new Map(), OFF = { x: 0, y: 0 }, _v = new T.Vector3(), _b = new T.Box3();
let UI = { cap: null, where: null, foot: null };
const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
function measureUI() {
  const capEls = ['#capKicker', '#capQ', '#capNum', '#capTxt', '#capSub', '#capLeg'].map($).filter(e => e.textContent.trim());
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  capEls.forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
  capEls.forEach(e => { const rg = document.createRange(); rg.selectNodeContents(e); [...rg.getClientRects()].forEach(r => { x1 = Math.max(x1, r.right); }); });
  UI.cap = x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  UI.where = rectOf($('#where')); UI.foot = rectOf($('#foot'));
  shade($('#shadeCap'), UI.cap, 70); shade($('#shadeWhere'), UI.where, 26); shade($('#shadeFoot'), UI.foot, 40);
}
function shade(el, r, pad) {
  if (!r) { el.style.opacity = 0; return; }
  Object.assign(el.style, { left: r.x - pad + 'px', top: r.y - pad + 'px', width: r.w + pad * 2 + 'px', height: r.h + pad * 2 + 'px', opacity: 1, '--pad': pad + 'px' });
}
function regions(extra, only, band = 0) {
  const W = innerWidth, H = innerHeight, m = Math.max(24, Math.min(W, H) * .035), out = [], c = UI.cap, wh = UI.where, ft = UI.foot;
  // espacio para las notas: en los dos lados, o solo en uno (only = -1 izquierda, 1 derecha)
  const top = wh.y + wh.h + m * .6, sL = only > 0 ? 0 : (only < 0 ? extra * 1.6 : extra) || 0, sR = only < 0 ? 0 : (only > 0 ? extra * 1.6 : extra) || 0;
  if (c) {
    out.push({ x0: Math.max(c.x + c.w + m, m + sL), x1: W - m - sR, y0: m, y1: ft.y - m });
    out.push({ x0: m + sL, x1: W - m - sR, y0: top, y1: c.y - m - band });
  } else out.push({ x0: m + sL, x1: W - m - sR, y0: top, y1: ft.y - m - band });
  return out.filter(r => r.x1 - r.x0 > 140 && r.y1 - r.y0 > 140);
}
function subjectBox(b) {
  const [a, z] = b.cam[2], box = new T.Box3(new T.Vector3(...a), new T.Vector3(...z));
  if (b.lob) { const [x, zz, , sc] = b.lob; box.union(new T.Box3(new T.Vector3(x - 1.7 * sc, 0, zz - 1.7 * sc), new T.Vector3(x + 1.7 * sc, .9 * sc, zz + 1.7 * sc))); }
  return box;
}
function fitPos(b) {
  if (FIT.has(b)) return FIT.get(b);
  const [p0, t] = b.cam, p = innerWidth / innerHeight < .8 && b.mcam || p0, W = innerWidth, H = innerHeight;
  const dir = p.clone().sub(t).normalize(), box = subjectBox(b), corners = [];
  for (let i = 0; i < 8; i++) corners.push(new T.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  let best = null;
  const portB = innerWidth / innerHeight < .8 && b.bandP ? b.bandP : 0;
  for (const r of regions(portB ? 0 : b.sideRoom ? Math.min(b.sideRoom, innerWidth * (innerWidth / innerHeight >= .8 ? .22 : .24)) : 0, b.roomSide, portB)) {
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

/* obstáculos: lo que se dibuja, en rectángulos de pantalla */
export const OBST = [];      // funciones que devuelven una Box3 o null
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
  if (!STATIC_BOX || STATIC_BOX.length !== STATIC.length) STATIC_BOX = STATIC.map(g => new T.Box3().setFromObject(g));
  STATIC_BOX.forEach(b => screenRect(b, out));
  OBST.forEach(f => { const b = f(); if (b) screenRect(b, out); });
  CROWDS.forEach(c => { let any = false; _b.makeEmpty(); c.cur.forEach(p => { if (p.s > .05) { any = true; _b.expandByPoint(_v.set(p.x - .25, p.y, p.z - .25)); _b.expandByPoint(_v.set(p.x + .25, p.y + 1.2 * p.s, p.z + .25)); } }); if (any) screenRect(_b.clone(), out); });
  if (LOB && LOB.visible) { _b.setFromObject(LOB); screenRect(_b, out); }
  return out;
}
const hit = (a, b, pad = 6) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
const CANDS = (() => { const c = [[0, 0]]; for (let k = 1; k <= 16; k++) c.push([0, -k * 12]); for (let k = 1; k <= 10; k++) c.push([0, k * 12]);
  for (const f of [.6, 1, 1.4]) for (const s of [-1, 1]) for (const dy of [0, -24, 24, -48]) c.push([s * f, dy]); return c; })();
function declutter() {
  if (!labels.length) return;
  const fixed = [UI.cap, UI.where, UI.foot].filter(Boolean), obs = obstacleRects(), placed = [], W = innerWidth, H = innerHeight;
  callouts.forEach(c => { if (c.on) { const r = c.d.getBoundingClientRect(); placed.push({ x: r.left, y: r.top, w: r.width, h: r.height }); } });
  const list = labels.filter(o => o.element.classList.contains('on')).sort((a, b) => (a.element.classList.contains('ground') ? 1 : 0) - (b.element.classList.contains('ground') ? 1 : 0));
  for (const o of list) {
    const d = o.element; _v.copy(o.position).applyMatrix4(cam.matrixWorldInverse); if (_v.z > -.1) continue; _v.applyMatrix4(cam.projectionMatrix);
    const ax = (_v.x + 1) / 2 * W, ay = (1 - _v.y) / 2 * H, w = d._in.offsetWidth, h = d._in.offsetHeight;
    const free = ([dx, dy]) => { const r = { x: ax - w / 2 + dx, y: ay - h / 2 + dy, w, h };
      if (r.x < 8 || r.y < 8 || r.x + w > W - 8 || r.y + h > H - 8) return null;
      if (fixed.some(f => hit(r, f, 14)) || placed.some(f => hit(r, f, 8)) || (!d.classList.contains('axis') && obs.some(f => hit(r, f, 4)))) return null; return r; };
    const cand = d.classList.contains('ground') ? [[0, 0], [0, 7], [0, -7], [0, 14], [-10, 0], [10, 0], [0, 22], [-10, 10], [10, 10]] : [d._off, ...CANDS.map(([fx, dy]) => [Math.abs(fx) > 0 && Math.abs(fx) < 2 ? fx * (w / 2 + 40) : fx, dy])];
    let r = null, off = null; for (const c of cand) { r = free(c); if (r) { off = c; break; } }
    if (r) { placed.push(r); d._off = off; d._in.style.opacity = 1; } else d._in.style.opacity = 0;
    d._cur[0] += (d._off[0] - d._cur[0]) * .2; d._cur[1] += (d._off[1] - d._cur[1]) * .2;
    d._in.style.transform = `translate(${d._cur[0].toFixed(1)}px,${d._cur[1].toFixed(1)}px)`;
  }
}

/* ---------- la langosta del modelo 3D ---------- */
let LOB = null; const lobS = { x: 0, z: 8.5, r: -Math.PI / 2.3, s: 4.2, hop: 0, dance: 0 };
function moveLob(b, instant) {
  const L = b.lob; if (!L || !LOB) return;
  const [x, z, r, sc] = L, d = Math.hypot(x - lobS.x, z - lobS.z);
  if (instant || REDUCE) { Object.assign(lobS, { x, z, r, s: sc, hop: 0 }); return; }
  let dr = r - lobS.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  gsap.to(lobS, { x, z, r: lobS.r + dr, s: sc, duration: Math.min(2.4, 1 + d / 40), ease: 'power2.inOut' });
  gsap.fromTo(lobS, { hop: 0 }, { hop: 1, duration: Math.min(2.4, 1 + d / 40), ease: 'none' });
}
export function lobster() { return { obj: LOB, state: lobS }; }
function lobLoop(t) {
  if (!LOB) return;
  const lift = Math.sin(Math.PI * lobS.hop) * Math.min(6, 1 + lobS.s), dn = lobS.dance;
  const bounce = dn ? Math.abs(Math.sin(t * 6.2)) * .35 * lobS.s * dn : 0;
  LOB.scale.setScalar(lobS.s); LOB.position.set(lobS.x + (dn ? Math.sin(t * 3.1) * .25 * lobS.s * dn : 0), .317 * lobS.s + lift + bounce + Math.sin(t * 1.6) * .03 * lobS.s, lobS.z);
  LOB.rotation.set(Math.sin(t * .9) * .02 + (dn ? Math.sin(t * 6.2) * .12 * dn : 0), lobS.r + Math.sin(t * .7) * .05 + (dn ? Math.sin(t * 3.1) * .5 * dn : 0), Math.sin(Math.PI * lobS.hop) * .25 + (dn ? Math.sin(t * 6.2 + 1) * .18 * dn : 0));
}

/* ---------- modelos ---------- */
const loader = () => new T.GLTFLoader();
const models = {};
export function model(name) {
  if (!models[name]) models[name] = new Promise(res => loader().load(`models/${name}.glb`, g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; m.roughness = Math.max(.75, m.roughness); m.metalness = 0; } });
    res(g.scene);
  }, undefined, () => res(null)));
  return models[name];
}

/* ---------- zonas: cada parte de la maqueta se construye la primera vez que se visita ---------- */
const ZONES = {}, BUILT = {};
export function zone(name, build) { ZONES[name] = build; }
async function ensure(name) { if (Array.isArray(name)) return Promise.all(name.map(ensure)); if (!name || BUILT[name]) return BUILT[name]; BUILT[name] = (async () => ZONES[name] && ZONES[name]())(); return BUILT[name]; }

/* ---------- cámara: vuelos, órbita y el paso desde el papel ---------- */
let curBeat = null, flying = null, orbit = null, running = false, wantRun = false;
const camT = { p: new T.Vector3(0, 60, 90), t: new T.Vector3(0, 0, 0) };
export const state = { mx: 0, my: 0 };
addEventListener('mousemove', e => { state.mx = e.clientX / innerWidth - .5; state.my = e.clientY / innerHeight - .5; });

// vista desde arriba del tema: así se ve la hoja antes de convertirse en maqueta
function overhead(t, h = 70) { return t.clone().add(new T.Vector3(0, h, .02)); }

export async function show(b, { fromPaper = false, instant = false } = {}) {
  Object.values(HOOKS).forEach(h => h && h.onShow && h.onShow(b));
  await ensure(b.zone);
  const first = !curBeat; clearLater(); curBeat = b; b._frame = null; clearLabels(); measureUI();
  const f = fitPos(b), p1 = f.pos, t1 = b.cam[1];
  if (fromPaper || first) { cam.position.copy(overhead(t1)); camT.t.copy(t1); OFF.x = f.off.x * .0; OFF.y = 0; }
  const p0 = cam.position.clone(), t0 = camT.t.clone();
  gsap.to(OFF, { x: f.off.x, y: f.off.y, duration: instant || REDUCE ? 0 : 1.8, ease: 'power2.inOut' });
  orbit = null; if (!b.dance && lobS.dance) gsap.to(lobS, { dance: 0, duration: .4 });
  start();
  if (instant || REDUCE) { camT.p.copy(p1); camT.t.copy(t1); cam.position.copy(p1); b.enter && b.enter(api); moveLob(b, true); return; }
  const dist = p0.distanceTo(p1), lift = fromPaper ? 0 : Math.min(28, 4 + dist * .22);
  const ctrl = p0.clone().add(p1).multiplyScalar(.5).add(new T.Vector3(0, lift, 0));
  if (!fromPaper) ctrl.add(new T.Vector3().subVectors(p0, t0).setY(0).normalize().multiplyScalar(dist * .15));
  const curve = new T.QuadraticBezierCurve3(p0, ctrl, p1), o = { t: 0 }, dur = fromPaper ? 2.2 : Math.min(3, 1.5 + dist / 60);
  flying = { curve, t0, t1, o };
  gsap.to(o, { t: 1, duration: dur, ease: fromPaper ? 'power3.inOut' : 'power2.inOut', onComplete: () => { flying = null; camT.p.copy(p1); camT.t.copy(t1); b.orbit && startOrbit(b.orbit); } });
  setTimeout(() => b.enter && curBeat === b && b.enter(api), dur * (fromPaper ? 600 : 450));
  moveLob(b, false);
}
// sube a la vista de arriba; la hoja aparece encima y la maqueta deja de dibujarse
export function toPaper(dur = 1.3) {
  return new Promise(res => {
    if (!curBeat || REDUCE) { curBeat = null; stopSoon(); res(); return; }
    const p0 = cam.position.clone(), t = camT.t.clone(), p1 = overhead(t), o = { t: 0 };
    orbit = null; clearLater(); clearLabels();
    flying = { curve: new T.QuadraticBezierCurve3(p0, p0.clone().lerp(p1, .5).add(new T.Vector3(0, 8, 0)), p1), t0: t, t1: t, o };
    gsap.to(OFF, { x: 0, y: 0, duration: dur, ease: 'power2.inOut' });
    gsap.to(o, { t: 1, duration: dur, ease: 'power2.in', onComplete: () => { flying = null; curBeat = null; res(); stopSoon(); } });
  });
}
// cambia el encuadre sin cambiar de momento (por ejemplo, de la sucursal al radio de 3 km)
let LATER = [];
function later(fn, ms) { LATER.push(setTimeout(fn, ms)); }
function clearLater() { LATER.forEach(clearTimeout); LATER = []; }
export function reframe(spec, dur = 2.6) {
  if (!curBeat) return; measureUI();
  const f = fitPos(spec), p0 = cam.position.clone(), t0 = camT.t.clone(), p1 = f.pos, t1 = spec.cam[1], o = { t: 0 };
  orbit = null; curBeat._frame = spec; if (flying) gsap.killTweensOf(flying.o);  // el vuelo de llegada ya no manda
  if (REDUCE) { camT.p.copy(p1); camT.t.copy(t1); OFF.x = f.off.x; OFF.y = f.off.y; return; }
  gsap.to(OFF, { x: f.off.x, y: f.off.y, duration: dur, ease: 'power2.inOut' });
  flying = { curve: new T.QuadraticBezierCurve3(p0, p0.clone().lerp(p1, .5).add(new T.Vector3(0, p0.distanceTo(p1) * .12, 0)), p1), t0, t1, o };
  gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onComplete: () => { flying = null; camT.p.copy(p1); camT.t.copy(t1); } });
}
function startOrbit(o) { orbit = { a0: 0, a: 0, speed: o.speed || .35, dur: o.dur || 12, t0: performance.now() / 1000, done: o.done }; }
function stopSoon() { wantRun = false; }
function start() { wantRun = true; if (!running) { running = true; requestAnimationFrame(loop); } }

const tmpV = new T.Vector3(), up = new T.Vector3(0, 1, 0);
function loop(now) {
  if (!wantRun) { running = false; return; }
  const t = now / 1000;
  if (flying) { const k = flying.o.t; cam.position.copy(flying.curve.getPoint(k)); camT.t.lerpVectors(flying.t0, flying.t1, k); }
  else if (orbit) {
    // escaneo: la cámara da la vuelta completa alrededor del tema
    const e = Math.min(1, (t - orbit.t0) / orbit.dur), k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    const off = tmpV.subVectors(camT.p, camT.t).applyAxisAngle(up, k * Math.PI * 2);
    cam.position.lerp(camT.t.clone().add(off), .2);
    if (e >= 1) { const d = orbit.done; orbit = null; d && d(); }
  } else {
    const off = new T.Vector3().subVectors(camT.p, camT.t), r = off.length(), sway = Math.sin(t * .18) * .035 - state.mx * .09, tilt = Math.sin(t * .23) * .015 + state.my * .05;
    off.applyAxisAngle(up, sway); off.y += tilt * r;
    cam.position.lerp(camT.t.clone().add(off), .06);
  }
  cam.setViewOffset(innerWidth, innerHeight, OFF.x, OFF.y, innerWidth, innerHeight); cam.updateProjectionMatrix();
  cam.lookAt(camT.t); cam.updateMatrixWorld();
  // la niebla se aleja con la cámara: de lejos la maqueta se sigue viendo clara
  const dd = cam.position.distanceTo(camT.t); scene.fog.near = dd + 70; scene.fog.far = dd + 300;
  lobLoop(t); CROWDS.forEach(c => c.step(t)); TICKS.forEach(f => f(t));
  composer.render(); labelR.render(scene, cam); declutter(); drawCallouts();
  requestAnimationFrame(loop);
}
export const TICKS = [];
export const HOOKS = {};
export const dbg = () => ({ cam: cam.position.toArray().map(v => +v.toFixed(1)), t: camT.t.toArray().map(v => +v.toFixed(1)), flying: !!flying, k: flying && flying.o.t, cur: curBeat && curBeat.slide.n, running, wantRun });
export const api = { later, reframe, label, callout, showCallout, setCalloutCenter, model, mesh, rbox, M, T, V3, scene: () => scene, cam: () => cam, lobster };

/* ---------- arranque ---------- */
export function init() {
  setup();
  FIG = figureGeo(); STRIPES = stripes(); logoTex = texFrom('../img/logo_azul.webp');
  ground();
  restaurant(-11, 0, .18, M.azul); restaurant(11, 0, -.18, M.cobre);
  mesh(rbox(20, .25, 15, .3), M.clay2, -11, .12, -1.5); mesh(rbox(20, .25, 15, .3), M.clay2, 11, .12, -1.5);
  model('langosta').then(g => { if (!g) return; LOB = g; scene.add(LOB); });
  return api;
}
