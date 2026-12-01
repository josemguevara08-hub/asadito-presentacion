/* Capa 3D: un solo espacio continuo detrás de la historia.
   Refleja en 3D las barras, puntos y partículas que dibujan las escenas, y da vida a la langosta del logo en relieve. */
import * as T from './vendor/three-bundle.min.js';

const canvas = document.getElementById('gl');
const isM = () => innerWidth <= 820;
let renderer;
try {
  if (!canvas.getContext('webgl2')) throw new Error('sin webgl2');
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { console.warn('3D no disponible', e); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isM() ? 1.5 : 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
  const cam = new T.PerspectiveCamera(30, 1, 10, 30000);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a97c9, .9));
  const sun = new T.DirectionalLight(0xffffff, 1.7); sun.position.set(-500, 900, 900); scene.add(sun);
  const rim = new T.DirectionalLight(0xbfd0ff, .6); rim.position.set(700, -300, 400); scene.add(rim);

  let W = 1, H = 1;
  const resize = () => {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false); if (typeof bgR !== 'undefined') bgR.setSize(W, H, false);
    cam.aspect = W / H; cam.position.set(0, 0, (H / 2) / Math.tan(15 * Math.PI / 180)); cam.near = 10; cam.far = cam.position.z * 6; cam.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  const wx = px => px - W / 2, wy = py => H / 2 - py;
  const col = new T.Color(), m4 = new T.Object3D();
  const rgbRe = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/;
  const parseCol = (s) => { const m = rgbRe.exec(s || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };

  /* ---------- ambiente: partículas en profundidad que avanzan con el scroll ---------- */
  const N = isM() ? 700 : 1600;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 2600; pos[i * 3 + 1] = (Math.random() - .5) * 1700; pos[i * 3 + 2] = -Math.random() * 5000 + 300; seed[i] = Math.random(); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  { const g = dot.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const pmat = new T.PointsMaterial({ size: 7, map: new T.CanvasTexture(dot), transparent: true, depthWrite: false, opacity: .55, color: 0x394da5, sizeAttenuation: true });
  const amb = new T.Points(pg, pmat);
  const bgScene = new T.Scene(); bgScene.add(amb);
  const bgCanvas = document.getElementById('glbg');
  const bgR = new T.WebGLRenderer({ canvas: bgCanvas, antialias: false, alpha: true });
  bgR.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); bgR.setClearColor(0x000000, 0);
  const ambCol = new T.Color(0x394da5), darkCol = new T.Color(0xdbe5ff), lightCol = new T.Color(0x6f82c9);

  resize();
  /* ---------- langosta en relieve ---------- */
  const lob = new T.Group(); scene.add(lob);
  const lobMat = new T.MeshPhysicalMaterial({ color: 0x394da5, metalness: .1, roughness: .38, clearcoat: .8, clearcoatRoughness: .2, envMapIntensity: .55, side: T.DoubleSide, transparent: true });
  try {
    const data = new T.SVGLoader().parse(window.D.LOB);
    const shapes = []; data.paths.forEach(p => p.toShapes(true).forEach(s => shapes.push(s)));
    const geo = new T.ExtrudeGeometry(shapes, { depth: 16, bevelEnabled: true, bevelThickness: 3, bevelSize: 1.2, bevelSegments: 2, curveSegments: 5 });
    geo.computeBoundingBox(); const bb = geo.boundingBox;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
    geo.scale(1 / 450, 1 / 450, 1 / 450); geo.rotateX(Math.PI);
    lob.add(new T.Mesh(geo, lobMat));
  } catch (e) { console.warn('langosta 3D', e); }
  const lobCol = new T.Color(0x394da5), white = new T.Color(0xf4f6ff), azul = new T.Color(0x394da5);

  /* ---------- espejos 3D de barras, puntos y partículas ---------- */
  const boxMat = new T.MeshStandardMaterial({ roughness: .38, metalness: .06 });
  const boxes = new T.InstancedMesh(new T.RoundedBoxGeometry(1, 1, 1, 3, .06), boxMat, 900); boxes.count = 0; boxes.frustumCulled = false; scene.add(boxes);
  const sphMat = new T.MeshStandardMaterial({ roughness: .28, metalness: .08 });
  const sphs = new T.InstancedMesh(new T.SphereGeometry(1, 24, 16), sphMat, 1400); sphs.count = 0; sphs.frustumCulled = false; scene.add(sphs);
  const fMat = new T.MeshStandardMaterial({ roughness: .3, metalness: .05 });
  const fld = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), fMat, 3400); fld.count = 0; fld.frustumCulled = false; scene.add(fld);
  const rings = new T.InstancedMesh(new T.TorusGeometry(1, .22, 10, 28), new T.MeshStandardMaterial({ roughness: .3, metalness: .2 }), 60); rings.count = 0; rings.frustumCulled = false; scene.add(rings);
  const waterMat = new T.MeshPhysicalMaterial({ color: 0x9fb7f0, transparent: true, opacity: .28, roughness: .15, metalness: 0, side: T.DoubleSide, depthWrite: false });
  const waters = [];
  for (let i = 0; i < 8; i++) { const w = new T.Mesh(new T.PlaneGeometry(1, 1), waterMat); w.rotation.x = -Math.PI / 2; w.visible = false; scene.add(w); waters.push(w); }
  [boxes, sphs, fld, rings].forEach(m => { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, col.set(0xffffff)); m.instanceColor.setUsage(T.DynamicDrawUsage); });

  const alphaOf = (el, stage) => {
    let a = 1, n = el;
    while (n && n !== stage) {
      const st = n.style;
      if (st) { if (st.visibility === 'hidden') return 0; if (st.opacity !== '') a *= parseFloat(st.opacity); }
      if (n.getAttribute && n.getAttribute('opacity') != null) a *= parseFloat(n.getAttribute('opacity'));
      n = n.parentNode;
    }
    return a;
  };
  const colorOf = el => {
    if (el.dataset && el.dataset.glCol) return parseCol(el.dataset.glCol) || [57, 77, 165, 1];
    const key = (el.getAttribute('fill') || '') + '|' + (el.style.fill || '') + '|' + (el.style.background || el.style.backgroundColor || '');
    if (el._glk === key) return el._glc;
    const cs = getComputedStyle(el);
    let c = el instanceof SVGElement ? parseCol(cs.fill) : parseCol(cs.backgroundColor);
    if (!c || c[3] === 0) c = parseCol(cs.borderTopColor) || [57, 77, 165, 1];
    el._glk = key; el._glc = c; return c;
  };
  const setC = (mesh, i, c) => { col.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace); mesh.setColorAt(i, col); };

  let t0 = performance.now(), lastY = scrollY, mx = 0, my = 0, ambZ = 0;
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

  function frame(now) {
    const t = (now - t0) / 1000;
    const E = window.ENG; if (!E || !E.scenes || !E.scenes.length) return requestAnimationFrame(frame);
    const dark = document.body.classList.contains('tone-dark');
    // ambiente
    const dy = scrollY - lastY; lastY = scrollY; ambZ += dy * .9 + .25;
    const arr = pg.attributes.position.array;
    for (let i = 0; i < N; i++) {
      let z = arr[i * 3 + 2] + dy * .9 * (0.6 + seed[i]) + .3;
      if (z > 500) z -= 5300; if (z < -4800) z += 5300;
      arr[i * 3 + 2] = z; arr[i * 3 + 1] += Math.sin(t * .3 + seed[i] * 20) * .08;
    }
    pg.attributes.position.needsUpdate = true;
    amb.position.x += (-mx * 40 - amb.position.x) * .04; amb.position.y += (my * 30 - amb.position.y) * .04;
    ambCol.lerp(dark ? darkCol : lightCol, .05); pmat.color.copy(ambCol); pmat.opacity = dark ? .5 : .35;

    // langosta
    const L = window.Lob && window.Lob.cur;
    if (L) {
      const w = L.w, h = w * 326 / 450, z = 40;
      const k = cam.position.z / (cam.position.z - z);
      lob.position.set(wx(L.x + w / 2) / k, wy(L.y + h / 2) / k, z);
      const sp = Math.min(1, Math.hypot(L.vx || 0, L.vy || 0) / 20);
      lob.rotation.set(Math.sin(t * 1.1) * .22 + sp * .4, Math.sin(t * .7) * .32, -(L.r || 0) * Math.PI / 180);
      lob.scale.setScalar(w / k);
      lobCol.lerp(dark ? white : azul, .06); lobMat.color.copy(lobCol); lobMat.opacity = Math.max(0, Math.min(1, L.a));
      lob.visible = L.a > .02;
    }

    // espejos
    let nb = 0, ns = 0, nf = 0, nr = 0, nw = 0;
    E.scenes.forEach(s => {
      const sv = s.vop == null ? s.op : s.vop; if (!(sv > .01)) return;
      const st = s.stage, so = Math.min(1, sv * 1.15);
      st.querySelectorAll('.m3').forEach(el => {
        if (nb >= 900) return;
        const r = el.getBoundingClientRect(); if (r.width < .5 || r.height < .5) return;
        const a = so * alphaOf(el, st); if (a < .02) return;
        const c = colorOf(el), d = Math.min(r.width * .85, 60);
        m4.position.set(wx(r.left + r.width / 2), wy(r.top + r.height / 2), -d / 2);
        m4.rotation.set(0, 0, 0); m4.scale.set(r.width * Math.min(1, a * 1.3), r.height, d * a); m4.updateMatrix();
        boxes.setMatrixAt(nb, m4.matrix); setC(boxes, nb, c); nb++;
      });
      st.querySelectorAll('.m3s, .m3k').forEach((el, i) => {
        if (ns >= 1400) return;
        const r = el.getBoundingClientRect(); if (r.width < .5) return;
        const a = so * alphaOf(el, st); if (a < .02) return;
        const c = colorOf(el), rad = Math.min(r.width, r.height) / 2;
        const grey = Math.abs(c[0] - 222) < 14 && Math.abs(c[1] - 219) < 14 && Math.abs(c[2] - 212) < 14;
        const pop = grey || el.dataset.glFlat ? 0 : rad * (1.1 + Math.sin(t * 2 + i) * .25);
        m4.position.set(wx(r.left + r.width / 2), wy(r.top + r.height / 2), -rad + pop);
        m4.rotation.set(0, 0, 0); m4.scale.setScalar(rad * Math.min(1, a * 1.2)); m4.updateMatrix();
        sphs.setMatrixAt(ns, m4.matrix); setC(sphs, ns, c); ns++;
      });
      st.querySelectorAll('.m3w').forEach(el => {
        if (nw >= waters.length) return;
        const r = el.getBoundingClientRect(); if (r.width < 2) return;
        const a = so * alphaOf(el, st); if (a < .05) return;
        const wtr = waters[nw++]; wtr.visible = true;
        wtr.position.set(wx(r.left + r.width / 2), wy(r.top + r.height / 2), -45); wtr.scale.set(r.width, 90, 1);
      });
    });
    (window.FIELDS || []).forEach(F => {
      const st = F.c.closest('.stage'), sc = E.scenes.find(s => s.stage === st);
      const sv = sc && (sc.vop == null ? sc.op : sc.vop); if (!sc || !(sv > .01) || !F.P.length) return;
      const r = F.c.getBoundingClientRect(), so = Math.min(1, sv * 1.15);
      F.P.forEach((p, i) => {
        if (p.a < .02 || p.r < .2) return;
        const z = Math.sin(t * 1.3 + i * .7) * p.r * .6;
        m4.position.set(wx(r.left + p.x), wy(r.top + p.y), z); m4.rotation.set(0, 0, 0);
        if (p.ring) { if (nr >= 60) return; m4.scale.setScalar(p.r * .78 * so); m4.updateMatrix(); rings.setMatrixAt(nr, m4.matrix); setC(rings, nr, p.c); nr++; }
        else { if (nf >= 3400) return; m4.scale.setScalar(p.r * Math.min(1, p.a) * so); m4.updateMatrix(); fld.setMatrixAt(nf, m4.matrix); setC(fld, nf, p.c); nf++; }
      });
    });
    for (let i = nw; i < waters.length; i++) waters[i].visible = false;
    boxes.count = nb; sphs.count = ns; fld.count = nf; rings.count = nr; 
    [boxes, sphs, fld, rings].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    bgR.render(bgScene, cam);
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  document.documentElement.classList.add('gl'); window.GLON = true;
  requestAnimationFrame(frame);
}
