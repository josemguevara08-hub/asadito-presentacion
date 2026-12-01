/* Mundo 3D: cada escena vive en un lugar del espacio y la cámara vuela entre ellos.
   Texto y gráficas son HTML real (CSS3D); barras, puntos, partículas y la langosta son WebGL. */
import * as T from './vendor/three-bundle.min.js';

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isM = () => innerWidth <= 820;
const FOV = 30, DEG = Math.PI / 180;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = x => x * x * (3 - 2 * x);

let W = innerWidth, H = innerHeight, D = 1;
const cam = new T.PerspectiveCamera(FOV, W / H, 10, 1e6);
const cssScene = new T.Scene(), fgScene = new T.Scene(), bgScene = new T.Scene();
const css = new T.CSS3DRenderer(); css.domElement.id = 'css3d';
document.getElementById('world').appendChild(css.domElement);

let gl = null, bgR = null;
try {
  const fg = document.getElementById('gl'), bg = document.getElementById('glbg');
  if (!fg.getContext('webgl2')) throw new Error('sin webgl2');
  gl = new T.WebGLRenderer({ canvas: fg, antialias: true, alpha: true, powerPreference: 'high-performance' });
  bgR = new T.WebGLRenderer({ canvas: bg, antialias: false, alpha: false });
  [gl, bgR].forEach(r => { r.setPixelRatio(Math.min(devicePixelRatio || 1, isM() ? 1.5 : 2)); r.outputColorSpace = T.SRGBColorSpace; });
  gl.toneMapping = T.NeutralToneMapping; gl.setClearColor(0, 0);
  const pm = new T.PMREMGenerator(gl); fgScene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
  document.documentElement.classList.add('gl');
} catch (e) { console.warn('3D limitado a CSS', e); }

fgScene.add(new T.HemisphereLight(0xffffff, 0x8a97c9, .9));
const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-.5, 1, .9); fgScene.add(sun);
const rimL = new T.DirectionalLight(0xbfd0ff, .5); rimL.position.set(.7, -.3, .4); fgScene.add(rimL);

/* ---------- estaciones: dónde vive cada escena ---------- */
let S = [];                       // escenas del núcleo
const st = [];                    // {M (Matrix4), q (Quaternion), obj (CSS3DObject)}
const TONE = { dark: 0x394DA5, deep: 0x1D2340, sky: 0xD3E2FB, paper: 0xFBFAF8 };
const toneOf = el => { for (const k in TONE) if (el.classList.contains(k)) return TONE[k]; return 0xF4F3F1; };

function layoutStations() {
  W = innerWidth; H = innerHeight; D = (H / 2) / Math.tan(FOV / 2 * DEG);
  cam.aspect = W / H; cam.near = 10; cam.far = D * 40; cam.updateProjectionMatrix();
  css.setSize(W, H); if (gl) { gl.setSize(W, H, false); bgR.setSize(W, H, false); }
  const M = new T.Matrix4(), tmp = new T.Matrix4();
  let ch = -1, lastCh = null;
  S.forEach((s, i) => {
    if (s.ch !== lastCh) { ch++; lastCh = s.ch; }
    if (i) {
      const prev = S[i - 1], side = ch % 2 ? -1 : 1;
      let type;
      if (s.id === 'op') type = 'dive';
      else if (prev.id === 'op') type = ch % 2 ? 'up' : 'down';
      else type = (i % 3 === 0) ? (side > 0 ? 'down' : 'up') : 'side';
      const mv = new T.Matrix4(), r = new T.Matrix4();
      if (type === 'side') { mv.makeTranslation(side * W * 1.3, (i % 2 ? 1 : -1) * H * .08, -W * .12); r.makeRotationFromEuler(new T.Euler(0, -side * 24 * DEG, side * 1.5 * DEG)); }
      else if (type === 'down') { mv.makeTranslation(W * .1 * side, -H * 1.3, -W * .1); r.makeRotationFromEuler(new T.Euler(13 * DEG, side * 8 * DEG, 0)); }
      else if (type === 'up') { mv.makeTranslation(-W * .1 * side, H * 1.3, -W * .1); r.makeRotationFromEuler(new T.Euler(-13 * DEG, -side * 8 * DEG, 0)); }
      else { mv.makeTranslation(W * .22 * side, H * .1, -D * 1.75); r.makeRotationFromEuler(new T.Euler(4 * DEG, side * 18 * DEG, -side * 3 * DEG)); }
      M.multiply(tmp.multiplyMatrices(mv, r));
    }
    const p = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
    M.decompose(p, q, sc);
    const stn = st[i] || (st[i] = {});
    stn.M = M.clone(); stn.q = q.clone(); stn.p = p.clone();
    s.stage.style.width = W + 'px'; s.stage.style.height = H + 'px';
    if (!stn.obj) { stn.obj = new T.CSS3DObject(s.stage); cssScene.add(stn.obj); stn.group = new T.Group(); }
    stn.obj.position.copy(p); stn.obj.quaternion.copy(q);
    stn.tone = new T.Color(toneOf(s.stage));
  });
}

/* ---------- posición local de un elemento dentro de su escena ---------- */
function offsetOf(el, stage) { let x = 0, y = 0, n = el; while (n && n !== stage) { x += n.offsetLeft || 0; y += n.offsetTop || 0; n = n.offsetParent; } return { x, y }; }
function localRect(el, stage) {
  if (el instanceof SVGElement && el.ownerSVGElement) {
    const svg = el.ownerSVGElement, bb = el.getBBox(), vb = svg.viewBox.baseVal, sw = svg.clientWidth, sh = svg.clientHeight;
    let s = 1, ox = 0, oy = 0;
    if (vb && vb.width) { s = Math.min(sw / vb.width, sh / vb.height); ox = (sw - vb.width * s) / 2 - vb.x * s; oy = (sh - vb.height * s) / 2 - vb.y * s; }
    const p = offsetOf(svg.parentNode, stage);
    return { x: p.x + ox + bb.x * s, y: p.y + oy + bb.y * s, w: bb.width * s, h: bb.height * s };
  }
  const p = offsetOf(el, stage); let w = el.offsetWidth, h = el.offsetHeight, x = p.x, y = p.y;
  const sx = +gsap.getProperty(el, 'scaleX'), sy = +gsap.getProperty(el, 'scaleY');
  if (sx !== 1 || sy !== 1) { const o = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat); x += o[0] * (1 - sx); y += o[1] * (1 - sy); w *= sx; h *= sy; }
  return { x, y, w, h };
}
const toLocal = (x, y, z = 0) => new T.Vector3(x - W / 2, H / 2 - y, z);

/* ---------- cámara ---------- */
const rest = { p: new T.Vector3(), q: new T.Quaternion(), f: new T.Vector3() };   // pose en reposo y foco
let flight = null, curSi = -1, curK = 0, fromSi = -1;
function poseFor(si, k) {
  const s = S[si], stn = st[si], b = (s.def.beats[k] || {}), c = b.cam || {};
  let fx = 0, fy = 0;
  if (c.sel) { const el = s.stage.querySelector(c.sel); if (el) { const r = localRect(el, s.stage); fx = r.x + r.w / 2 - W / 2; fy = H / 2 - (r.y + r.h / 2); } }
  const z = c.z || (c.sel ? .9 : 1), yaw = (c.yaw != null ? c.yaw * .65 : (k % 2 ? 1.6 : -1.6)) * DEG, pitch = (c.pitch || 0) * .7 * DEG;
  const e = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'));
  const focusL = new T.Vector3(fx * (c.sel ? .12 : 0), fy * (c.sel ? .12 : 0), 0);
  const off = new T.Vector3(0, 0, D / z).applyQuaternion(e);
  const pL = focusL.clone().add(off);
  return { p: pL.applyMatrix4(stn.M), q: stn.q.clone().multiply(e), f: focusL.applyMatrix4(stn.M) };
}
function setRest(pose, dur) {
  if (!dur) { rest.p.copy(pose.p); rest.q.copy(pose.q); rest.f.copy(pose.f); return; }
  const a = { p: rest.p.clone(), q: rest.q.clone(), f: rest.f.clone() }, o = { t: 0 };
  gsap.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => { rest.p.lerpVectors(a.p, pose.p, o.t); rest.q.slerpQuaternions(a.q, pose.q, o.t); rest.f.lerpVectors(a.f, pose.f, o.t); } });
}
function flyTo(si, k, o = {}) {
  const pose = poseFor(si, k);
  fromSi = curSi; curSi = si; curK = k;
  if (o.instant || REDUCE || fromSi < 0) {
    setRest(pose); flight = null;
    o.arrive && o.arrive(); o.done && o.done(); return;
  }
  const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), p1 = pose.p, q1 = pose.q;
  const dist = p0.distanceTo(p1);
  // arco: se aleja y se eleva a la mitad del viaje para ver el espacio
  const back = new T.Vector3(0, 0, 1).applyQuaternion(q0).add(new T.Vector3(0, 0, 1).applyQuaternion(q1)).normalize();
  const ctrl = p0.clone().add(p1).multiplyScalar(.5).add(back.multiplyScalar(dist * .42)).add(new T.Vector3(0, 1, 0).applyQuaternion(q0).multiplyScalar(dist * .08));
  const curve = new T.QuadraticBezierCurve3(p0, ctrl, p1);
  const side = new T.Vector3().subVectors(p1, p0).dot(new T.Vector3(1, 0, 0).applyQuaternion(q0)) > 0 ? -1 : 1;
  const dur = clamp(1.5 + dist / D * .32, 1.6, 2.6);
  let arrived = false;
  flight = { t: 0, curve, q0, q1, side, fromSi, toSi: si };
  gsap.to(flight, { t: 1, duration: dur, ease: 'none', onUpdate: () => { if (!arrived && flight.t > .55) { arrived = true; o.arrive && o.arrive(); } },
    onComplete: () => { setRest(pose); flight = null; fromSi = -1; o.done && o.done(); } });
}
function beat(si, k) { curK = k; setRest(poseFor(si, k), 1.4); }

/* ---------- ambiente: polvo de mar alrededor de la cámara ---------- */
const NP = isM() ? 700 : 1800, R = 4200;
const pp = new Float32Array(NP * 3);
for (let i = 0; i < NP; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(Math.random() * R); pp.set([v.x, v.y, v.z], i * 3); }
const pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
const dotC = document.createElement('canvas'); dotC.width = dotC.height = 64;
{ const g = dotC.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
const pmat = new T.PointsMaterial({ size: 9, map: new T.CanvasTexture(dotC), transparent: true, depthWrite: false, opacity: .5, color: 0x6f82c9 });
const dust = new T.Points(pgeo, pmat); bgScene.add(dust);
const bgCol = new T.Color(0xF4F3F1);

/* ---------- langosta en relieve ---------- */
const lob = new T.Group(); fgScene.add(lob);
const lobMat = new T.MeshPhysicalMaterial({ color: 0x394da5, metalness: .1, roughness: .36, clearcoat: .8, clearcoatRoughness: .2, envMapIntensity: .6, side: T.DoubleSide, transparent: true });
try {
  const data = new T.SVGLoader().parse(window.D.LOB);
  const shapes = []; data.paths.forEach(p => p.toShapes(true).forEach(s => shapes.push(s)));
  const geo = new T.ExtrudeGeometry(shapes, { depth: 16, bevelEnabled: true, bevelThickness: 3, bevelSize: 1.2, bevelSegments: 2, curveSegments: 5 });
  geo.computeBoundingBox(); const bb = geo.boundingBox;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.scale(1 / 450, 1 / 450, 1 / 450); geo.rotateX(Math.PI);
  lob.add(new T.Mesh(geo, lobMat));
} catch (e) { console.warn('langosta 3D', e); }
const lobS = { p: new T.Vector3(), q: new T.Quaternion(), s: 120, a: 0, v: new T.Vector3() };

/* ---------- espejos 3D de barras, puntos y partículas ---------- */
const mk = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, new T.Color()); m.instanceColor.setUsage(T.DynamicDrawUsage); fgScene.add(m); return m; };
const boxes = mk(new T.RoundedBoxGeometry(1, 1, 1, 3, .06), new T.MeshStandardMaterial({ roughness: .38, metalness: .06 }), 900);
const sphs = mk(new T.SphereGeometry(1, 24, 16), new T.MeshStandardMaterial({ roughness: .28, metalness: .08 }), 1400);
const fld = mk(new T.SphereGeometry(1, 12, 9), new T.MeshStandardMaterial({ roughness: .3, metalness: .05 }), 3400);
const rings = mk(new T.TorusGeometry(1, .22, 10, 28), new T.MeshStandardMaterial({ roughness: .3, metalness: .2 }), 60);
const waterMat = new T.MeshPhysicalMaterial({ color: 0x9fb7f0, transparent: true, opacity: .3, roughness: .15, side: T.DoubleSide, depthWrite: false });
const waters = Array.from({ length: 8 }, () => { const w = new T.Mesh(new T.PlaneGeometry(1, 1), waterMat); w.visible = false; w.matrixAutoUpdate = false; fgScene.add(w); return w; });

const rgbRe = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/;
const parseCol = s => { const m = rgbRe.exec(s || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
function colorOf(el) {
  if (el.dataset && el.dataset.glCol) return parseCol(el.dataset.glCol);
  const key = (el.getAttribute('fill') || '') + '|' + (el.style.fill || '') + '|' + (el.style.background || el.style.backgroundColor || '');
  if (el._glk === key) return el._glc;
  const cs = getComputedStyle(el);
  let c = el instanceof SVGElement ? parseCol(cs.fill) : parseCol(cs.backgroundColor);
  const tr = /rgba\([^)]*,\s*0\)/.test(el instanceof SVGElement ? cs.fill : cs.backgroundColor);
  if (!c || tr) c = parseCol(cs.borderTopColor) || [57, 77, 165];
  el._glk = key; el._glc = c; return c;
}
function alphaOf(el, stage) {
  let a = 1, n = el;
  while (n && n !== stage) {
    const s = n.style;
    if (s) { if (s.visibility === 'hidden') return 0; if (s.opacity !== '') a *= parseFloat(s.opacity); }
    if (n.getAttribute && n.getAttribute('opacity') != null) a *= parseFloat(n.getAttribute('opacity'));
    n = n.parentNode;
  }
  return a;
}
const col = new T.Color(), loc = new T.Object3D(), mw = new T.Matrix4();
const setC = (m, i, c) => { col.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace); m.setColorAt(i, col); };
function put(mesh, i, M) { mw.multiplyMatrices(M, loc.matrix); mesh.setMatrixAt(i, mw); }

/* ---------- visibilidad de cada escena ---------- */
function panelOpacity(i) {
  if (flight) {
    const t = flight.t;
    if (i === flight.toSi) return smooth(clamp((t - .42) / .45));
    if (i === flight.fromSi) return 1 - smooth(clamp((t - .08) / .4)) * .88;
    const near = Math.min(Math.abs(i - flight.toSi), Math.abs(i - flight.fromSi));
    return near <= 2 ? .12 * Math.sin(Math.PI * t) : 0;
  }
  return i === curSi ? 1 : 0;
}

/* ---------- cuadro por cuadro ---------- */
let mx = 0, my = 0, pmx = 0, pmy = 0, tPrev = performance.now(), t0 = performance.now();
addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
const v3 = new T.Vector3(), q3 = new T.Quaternion();
function frame(now) {
  const dt = Math.min(64, now - tPrev); tPrev = now; const t = (now - t0) / 1000;
  if (!S.length) return requestAnimationFrame(frame);
  // cámara
  if (flight) {
    const e = easeIO(flight.t);
    cam.position.copy(flight.curve.getPoint(e));
    cam.quaternion.slerpQuaternions(flight.q0, flight.q1, e);
    cam.quaternion.multiply(q3.setFromEuler(new T.Euler(0, 0, flight.side * Math.sin(Math.PI * e) * 5 * DEG)));
  } else {
    pmx += (mx - pmx) * .05; pmy += (my - pmy) * .05;
    const e = new T.Quaternion().setFromEuler(new T.Euler(-pmy * 2.4 * DEG, -pmx * 3.6 * DEG, 0, 'YXZ'));
    const worldRot = rest.q.clone().multiply(e).multiply(rest.q.clone().invert());
    cam.position.copy(rest.f).add(v3.subVectors(rest.p, rest.f).applyQuaternion(worldRot));
    cam.quaternion.copy(worldRot.multiply(rest.q));
  }
  // paneles
  S.forEach((s, i) => {
    const o = panelOpacity(i), el = s.stage;
    s.vop = o;
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o > .003 ? 'visible' : 'hidden';
    el.style.pointerEvents = o > .6 ? 'auto' : 'none';
  });
  // fondo
  const tgt = flight ? new T.Color().lerpColors(st[flight.fromSi < 0 ? flight.toSi : flight.fromSi].tone, st[flight.toSi].tone, smooth(clamp((flight.t - .2) / .6))) : st[curSi].tone;
  bgCol.lerp(tgt, flight ? 1 : .08);
  const dark = bgCol.r * .3 + bgCol.g * .59 + bgCol.b * .11 < .5;
  if (bgR) {
    bgR.setClearColor(bgCol, 1);
    const a = pgeo.attributes.position.array, cp = cam.position, fw = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    for (let i = 0; i < NP; i++) {
      const dx = a[i * 3] - cp.x, dy = a[i * 3 + 1] - cp.y, dz = a[i * 3 + 2] - cp.z;
      if (dx * dx + dy * dy + dz * dz > R * R) { const v = new T.Vector3().randomDirection().multiplyScalar(R * (.3 + Math.random() * .65)).add(fw.clone().multiplyScalar(R * .45)).add(cp); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; }
      a[i * 3 + 1] += Math.sin(t * .4 + i) * .15;
    }
    pgeo.attributes.position.needsUpdate = true;
    pmat.color.lerp(new T.Color(dark ? 0xdbe5ff : 0x6f82c9), .06); pmat.opacity = dark ? .55 : .4;
    bgR.render(bgScene, cam);
  } else document.body.style.background = '#' + bgCol.getHexString();

  if (gl) {
    // langosta: nada delante de la cámara en los vuelos, se posa en su ancla al llegar
    const s = S[curSi], stn = st[curSi], k = curK;
    let tp, tq = new T.Quaternion(), ts = 64 * (isM() ? .62 : 1), ta = 1;
    if (flight && flight.t < .8) {
      const fw = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), rt = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
      tp = cam.position.clone().add(fw.multiplyScalar(D * .55)).add(rt.multiplyScalar(W * .1 * .55)).add(up.multiplyScalar(-H * .06 * .55));
      tq.copy(cam.quaternion); ts = 90 * .55 * (isM() ? .62 : 1);
    } else {
      const anchor = $$('[data-lob]', s.stage).find(a => window.inRange(a.dataset.lob, k));
      let lx, ly, w, rot = 0;
      if (anchor) { const r = localRect(anchor, s.stage); lx = r.x + r.w / 2; ly = r.y + r.h / 2; w = anchor.dataset.lobW === 'fit' ? r.w : +(anchor.dataset.lobW || 120) * (isM() ? .62 : 1); rot = +(anchor.dataset.lobRot || 0); lx += +(anchor.dataset.lobDx || 0); ly += +(anchor.dataset.lobDy || 0); }
      else { w = 64 * (isM() ? .62 : 1); lx = W - (isM() ? 46 : 120); ly = isM() ? 34 : 70; rot = -12; }
      tp = toLocal(lx, ly, 30).applyMatrix4(stn.M); tq.copy(stn.q).multiply(q3.setFromEuler(new T.Euler(0, 0, -rot * DEG))); ts = w;
    }
    const f = 1 - Math.pow(1 - .085, dt / 16.7);
    const before = lobS.p.clone();
    if (lobS.a === 0) lobS.p.copy(tp);
    lobS.p.lerp(tp, f); lobS.v.subVectors(lobS.p, before);
    lobS.q.slerp(tq, f * .9); lobS.s += (ts - lobS.s) * f; lobS.a += (ta - lobS.a) * f;
    lob.position.copy(lobS.p); lob.quaternion.copy(lobS.q);
    const sp = clamp(lobS.v.length() / 30);
    lob.quaternion.multiply(q3.setFromEuler(new T.Euler(Math.sin(t * 1.2) * .2 + sp * .5, Math.sin(t * .8) * .3 + sp * .4, Math.sin(t * 1.6) * .05)));
    lob.scale.setScalar(lobS.s); lobMat.opacity = lobS.a;
    lobMat.color.lerp(new T.Color(dark ? 0xf4f6ff : 0x394da5), .06);

    // espejos de la escena activa y de la que se va
    let nb = 0, ns = 0, nf = 0, nr = 0, nw = 0;
    const list = flight ? [flight.fromSi, flight.toSi] : [curSi];
    list.forEach(si => {
      if (si < 0) return;
      const sc = S[si], el = sc.stage, M = st[si].M, so = clamp(sc.vop * 1.1);
      if (so < .02) return;
      el.querySelectorAll('.m3').forEach(e => {
        if (nb >= 900) return;
        const a = so * alphaOf(e, el); if (a < .02) return;
        const r = localRect(e, el); if (r.w < .5 || r.h < .5) return;
        const d = Math.min(r.w * .85, 60);
        loc.position.copy(toLocal(r.x + r.w / 2, r.y + r.h / 2, d / 2)); loc.quaternion.identity(); loc.scale.set(r.w * Math.min(1, a * 1.3), r.h, d * a); loc.updateMatrix();
        put(boxes, nb, M); setC(boxes, nb, colorOf(e)); nb++;
      });
      el.querySelectorAll('.m3s, .m3k').forEach((e, i) => {
        if (ns >= 1400) return;
        const a = so * alphaOf(e, el); if (a < .02) return;
        const r = localRect(e, el); if (r.w < .5) return;
        const c = colorOf(e), rad = Math.min(r.w, r.h) / 2;
        const grey = Math.abs(c[0] - 222) < 14 && Math.abs(c[1] - 219) < 14 && Math.abs(c[2] - 212) < 14;
        const pop = grey || e.dataset.glFlat ? rad : rad * (2.1 + Math.sin(t * 2 + i) * .3);
        loc.position.copy(toLocal(r.x + r.w / 2, r.y + r.h / 2, pop)); loc.quaternion.identity(); loc.scale.setScalar(rad * Math.min(1, a * 1.2)); loc.updateMatrix();
        put(sphs, ns, M); setC(sphs, ns, c); ns++;
      });
      el.querySelectorAll('.m3w').forEach(e => {
        if (nw >= waters.length) return;
        const a = so * alphaOf(e, el); if (a < .05) return;
        const r = localRect(e, el); if (r.w < 2) return;
        loc.position.copy(toLocal(r.x + r.w / 2, r.y + r.h / 2, 45)); loc.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)); loc.scale.set(r.w, 90, 1); loc.updateMatrix();
        const w = waters[nw++]; w.visible = true; w.matrix.multiplyMatrices(M, loc.matrix);
      });
      (window.FIELDS || []).forEach(F => {
        if (F.c.closest('.stage') !== el || !F.P.length) return;
        const o = offsetOf(F.c, el);
        F.P.forEach((p, i) => {
          if (p.a < .02 || p.r < .2) return;
          loc.position.copy(toLocal(o.x + p.x, o.y + p.y, p.r * 1.2 + Math.sin(t * 1.3 + i * .7) * p.r * 1.4)); loc.quaternion.identity();
          if (p.ring) { if (nr >= 60) return; loc.scale.setScalar(p.r * .78 * so); loc.updateMatrix(); put(rings, nr, M); setC(rings, nr, p.c); nr++; }
          else { if (nf >= 3400) return; loc.scale.setScalar(p.r * Math.min(1, p.a) * so); loc.updateMatrix(); put(fld, nf, M); setC(fld, nf, p.c); nf++; }
        });
      });
    });
    for (let i = nw; i < waters.length; i++) waters[i].visible = false;
    boxes.count = nb; sphs.count = ns; fld.count = nf; rings.count = nr;
    [boxes, sphs, fld, rings].forEach(m => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
    gl.render(fgScene, cam);
  }
  css.render(cssScene, cam);
  requestAnimationFrame(frame);
}

window.WORLD = {
  setup(scenes) { S = scenes; layoutStations(); requestAnimationFrame(frame); },
  resize() { layoutStations(); if (curSi >= 0) setRest(poseFor(curSi, curK)); },
  flyTo, beat,
};
dispatchEvent(new Event('world-ready'));
