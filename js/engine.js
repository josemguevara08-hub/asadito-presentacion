/* Motor de escenas: scroll continuo, momentos (beats), langosta guía, presentador. */
(() => {
'use strict';
gsap.registerPlugin(ScrollTrigger);
const SHEET = 'https://docs.google.com/spreadsheets/d/1SoKKxSgsQmyd_q5CxB9qWIRYJURUxfkpM55Pv0qW7u8';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRESENTER = new URLSearchParams(location.search).has('presenter');
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('asadito-historia') : null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SC = window.SC = {};
window.ENG = { get scenes() { return scenes; }, get cur() { return curG; } };               // registro de escenas
window.scene = (id, def) => { SC[id] = def; };
let VH = innerHeight, B = VH * .85;      // largo de scroll por momento
const isM = () => innerWidth <= 820;

/* ---------- utilidades públicas ---------- */
const U = window.U = {
  fmt(v, dec = 0) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); },
  pct(v, dec = 0) { return (v * 100).toFixed(dec) + '%'; },
  count(el, opts = {}) {
    const fin = el.dataset.fin || (el.dataset.fin = el.textContent);
    const m = fin.match(/^(\D*?)(-?[\d,]+(?:\.\d+)?)(.*)$/s); if (!m) return;
    const [, pre, num, suf] = m, target = parseFloat(num.replace(/,/g, '')), dec = (num.split('.')[1] || '').length, comma = num.includes(',');
    const o = { v: 0 };
    gsap.killTweensOf(o);
    gsap.to(o, { v: target, duration: REDUCE ? 0 : (opts.dur || 1.4), delay: opts.delay || 0, ease: 'expo.out',
      onUpdate: () => { let t = Math.abs(o.v).toFixed(dec); if (comma) t = U.fmt(+t, dec); el.textContent = pre + (o.v < 0 ? '-' : '') + t + suf; },
      onComplete: () => el.textContent = fin });
  },
  svg(tag, attrs = {}, parent) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; },
  el(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; },
  link(sheet, range) { return `${SHEET}/gviz/tq?tqx=out:html&sheet=${encodeURIComponent(sheet)}${range ? '&range=' + range : ''}`; },
  REDUCE, isM,
};

/* ---------- capas que entran y salen por momento ---------- */
function inRange(spec, k) {
  if (k < 0) return false;
  return spec.split(',').some(p => {
    p = p.trim(); if (p.endsWith('-')) return k >= +p.slice(0, -1);
    if (p.includes('-')) { const [a, b] = p.split('-').map(Number); return k >= a && k <= b; }
    return k === +p;
  });
}
const FX = { up: { y: 40 }, down: { y: -40 }, left: { x: -60 }, right: { x: 60 }, scale: { scale: .9 }, fade: {}, blur: { filter: 'blur(14px)', scale: 1.04 } };
function showLayer(el, delay = 0) {
  if (el._vis) return; el._vis = true;
  const fx = FX[el.dataset.fx || 'up'] || FX.up;
  gsap.killTweensOf(el);
  gsap.fromTo(el, { autoAlpha: 0, x: 0, y: 0, scale: 1, filter: 'blur(0px)', ...fx }, { autoAlpha: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)', duration: REDUCE ? .01 : 1.05, delay, ease: 'expo.out', clearProps: 'filter' });
  const kids = $$('.st', el).filter(k => k.closest('[data-on]') === el);
  if (kids.length) gsap.fromTo(kids, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: REDUCE ? .01 : .9, delay: delay + .12, stagger: +(el.dataset.stagger || .08), ease: 'expo.out' });
  $$('[data-count]', el).forEach((c, i) => { if (c.closest('[data-on]') === el) U.count(c, { delay: delay + .15 + i * .06 }); });
}
function hideLayer(el, instant) {
  if (!el._vis && !instant) return; el._vis = false;
  gsap.killTweensOf(el);
  if (instant) gsap.set(el, { autoAlpha: 0 }); else gsap.to(el, { autoAlpha: 0, y: -24, duration: .45, ease: 'power2.in' });
}

/* ---------- langosta guía ---------- */
const Lob = window.Lob = {
  el: null, last: null, cur: null, goal: null,
  init() {
    this.el = $('#lob');
    this.cur = { x: innerWidth / 2 - 60, y: innerHeight / 2 - 40, w: 120, r: 0, a: 0 };
    gsap.ticker.add((t, dt) => this.step(dt));
  },
  calc() {
    const L = this.last; if (!L) return null;
    const s = isM() ? .62 : 1;
    if (L.target) {
      const r = L.target.getBoundingClientRect();
      if (r.width || r.height) {
        const o = L.o, w = o.w === 'fit' ? r.width : (o.w || 120) * s, h = w * 326 / 450;
        return { x: r.left + r.width / 2 - w / 2 + (o.dx || 0) * s, y: r.top + r.height / 2 - h / 2 + (o.dy || 0) * s, w, r: o.rot || 0, a: o.hide ? 0 : 1 };
      }
    }
    const dot = $('#rail a.on i');
    if (dot && !isM()) { const r = dot.getBoundingClientRect(); return { x: r.left - 62, y: r.top + r.height / 2 - 17, w: 46, r: -90, a: 1 }; }
    return { x: innerWidth - 54, y: 12, w: 40, r: 0, a: 1 };
  },
  step(dt) {
    const g = this.calc(); if (!g) return;
    const c = this.cur, f = REDUCE ? 1 : 1 - Math.pow(1 - .06, (dt || 16) * 60 / 1000);
    const dx = g.x - c.x, dy = g.y - c.y, dist = Math.hypot(dx, dy);
    c.vx = dx * f; c.vy = dy * f; c.x += dx * f; c.y += dy * f; c.w += (g.w - c.w) * f; c.a += (g.a - c.a) * f * 1.5;
    // nada hacia donde va: la cabeza apunta a la izquierda en el dibujo
    let want = dist > 60 ? Math.atan2(dy, dx) * 180 / Math.PI - 180 : g.r;
    let dr = ((want - c.r) % 360 + 540) % 360 - 180;
    c.r += dr * f * (dist > 60 ? .9 : 1.2);
    gsap.set(this.el, { x: c.x, y: c.y, width: c.w, rotation: c.r, opacity: Math.max(0, Math.min(1, c.a)) });
  },
  to(target, o = {}) { this.last = { target, o }; if (o.instant) this.snap(); },
  dock(o = {}) { this.last = { target: null, o }; if (o.instant) this.snap(); },
  snap() { const g = this.calc(); if (g) Object.assign(this.cur, g); },
  refresh() { this.snap(); },
  tone(dark) { this.el.style.color = dark ? '#fff' : 'var(--azul)'; },
};

/* ---------- estructura ---------- */
let scenes = [], beats = [], curG = -1, lenis;
const TONE = { dark: '#394DA5', deep: '#1D2340', sky: '#D3E2FB', paper: '#FBFAF8' };
const toneOf = st => { for (const k in TONE) if (st.classList.contains(k)) return TONE[k]; return '#F4F3F1'; };
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
let T = 0;
function layout() {
  VH = innerHeight; B = VH * (isM() ? .9 : .85); T = VH * .7;
  scenes.forEach((s, i) => {
    const n = s.def.beats.length, last = i === scenes.length - 1;
    s.el.style.height = ((n - 1) * B + (last ? VH + T : VH * .5 + T)) + 'px';
    s.el.style.marginTop = '0'; s.stage.style.zIndex = i + 2;
    s.rgb = hexRgb(toneOf(s.stage)); s.dark = s.stage.classList.contains('dark') || s.stage.classList.contains('deep');
  });
  scenes.forEach((s, i) => { s.top = i ? s.el.getBoundingClientRect().top + scrollY + T : 0; });
  beats = [];
  scenes.forEach((s, si) => s.def.beats.forEach((b, k) => beats.push({ si, k, pos: Math.round(s.top + k * B), b })));
  beats.forEach((b, i) => b.gi = i);
}
function stateAt(s, y) {
  // el momento 0 arranca cuando la hoja ya cubre buena parte de la pantalla
  if (y < s.top - T * .55) return -1;
  return Math.max(0, Math.min(s.def.beats.length - 1, Math.floor((y - s.top + VH * .02) / B)));
}
function apply(s, k, instant) {
  if (s.k === k) return;
  const prev = s.k; s.k = k;
  $$('[data-on]', s.el).forEach(el => inRange(el.dataset.on, k) ? showLayer(el, instant ? 0 : +(el.dataset.delay || 0)) : hideLayer(el, instant || k < 0));
  try { s.def.go && s.def.go(k, prev, s.el); } catch (e) { console.error(s.id, e); }
}
function current() {
  let cs = 0, best = -1;
  scenes.forEach((s, i) => { if (s.op >= best - 1e-6) { best = s.op; cs = i; } });
  return cs;
}
function onScroll() {
  const y = scrollY;
  scenes.forEach(s => apply(s, stateAt(s, y)));
  // una sola pantalla: cada escena aparece y se desvanece en su lugar, el fondo se mezcla
  let acc = [0, 0, 0], sum = 0;
  scenes.forEach((s, i) => {
    const nx = scenes[i + 1];
    const fin = i === 0 ? 1 : gsap.utils.clamp(0, 1, (y - (s.top - T)) / T);
    const fout = nx ? 1 - gsap.utils.clamp(0, 1, (y - (nx.top - T)) / T) : 1;
    const op = Math.min(fin, fout); s.op = op;
    const e = x => x * x * (3 - 2 * x);
    // una escena se va antes de que llegue la otra: no se enciman los textos
    const v = e(gsap.utils.clamp(0, 1, (op - .42) / .58)); s.vop = v;
    s.stage.style.opacity = v.toFixed(3);
    s.stage.style.visibility = v > 0.002 ? 'visible' : 'hidden';
    s.stage.style.pointerEvents = v > .5 ? 'auto' : 'none';
    s.stage.style.transform = v < 1 ? `translateY(${((1 - fin) * 28 - (1 - fout) * 28).toFixed(1)}px) scale(${(1 - (1 - v) * .015).toFixed(4)})` : '';
    s.stage.style.filter = v < .98 ? `blur(${((1 - v) * 6).toFixed(1)}px)` : '';
    if (op > 0) { s.rgb.forEach((c, j) => acc[j] += c * op); sum += op; }
  });
  if (sum) $('#bg').style.background = `rgb(${acc.map(c => Math.round(c / sum)).join(',')})`;
  const ci = current(), s = scenes[ci], k = Math.max(0, s.k);
  const p = gsap.utils.clamp(0, 1, (y - s.top) / Math.max(1, (s.def.beats.length) * B));
  $$('.photo img', s.stage).forEach(im => gsap.set(im, { yPercent: (p - .5) * -7 }));
  const g = beats.findIndex(b => b.si === ci && b.k === k);
  if (g !== curG) { curG = g; onBeat(); }
  $('#bar').style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - VH)})`;
}
function onBeat() {
  const b = beats[curG]; if (!b) return;
  const s = scenes[b.si], d = b.b;
  document.body.classList.toggle('tone-dark', s.stage.classList.contains('dark') || s.stage.classList.contains('deep'));
  Lob.tone(s.stage.classList.contains('dark') || s.stage.classList.contains('deep'));
  // riel
  $$('#rail a').forEach(a => { a.classList.toggle('on', a.dataset.ch === s.ch); a.classList.toggle('done', +a.dataset.i < CH_I[s.ch]); });
  // langosta
  const anchor = $$('[data-lob]', s.el).find(a => inRange(a.dataset.lob, b.k));
  setTimeout(() => {
    if (anchor) Lob.to(anchor, { w: anchor.dataset.lobW === 'fit' ? 'fit' : +(anchor.dataset.lobW || 120), rot: +(anchor.dataset.lobRot || 0), dx: +(anchor.dataset.lobDx || 0), dy: +(anchor.dataset.lobDy || 0), hide: anchor.dataset.lobHide === '1' });
    else Lob.dock();
  }, 60);
  // fuente y datos
  const src = $('#src');
  src.classList.toggle('on-dark', document.body.classList.contains('tone-dark'));
  gsap.to(src, { autoAlpha: 0, duration: .2, onComplete: () => {
    $('.t', src).textContent = d.src || '';
    const a = $('a', src);
    if (d.data) { a.href = U.link(d.data[0], d.data[1]); a.hidden = false; } else a.hidden = true;
    gsap.to(src, { autoAlpha: 1, duration: .4 });
  } });
  $('#hud .lbl').textContent = d.t || '';
  if (history.replaceState) history.replaceState(null, '', '#m' + (curG + 1));
  broadcast();
}

/* ---------- navegación ---------- */
function idxAt(y) { let i = 0; beats.forEach((b, j) => { if (b.pos <= y + 4) i = j; }); return i; }
function goTo(i, instant) {
  i = Math.max(0, Math.min(beats.length - 1, i));
  const target = beats[i].pos + 2, dist = Math.abs(target - scrollY);
  lenis.scrollTo(target, { duration: instant ? 0 : Math.min(2.2, .9 + dist / VH * .32), easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, immediate: !!instant, force: true, lock: true });
}
function next() { const y = scrollY, i = idxAt(y); goTo(beats[i].pos + 4 < y - 10 ? i + 1 : i + 1); }
function prev() { const y = scrollY, i = idxAt(y); goTo(y > beats[i].pos + 30 ? i : i - 1); }

/* ---------- presentador ---------- */
function broadcast() {
  if (!bc || PRESENTER || curG < 0) return;
  const b = beats[curG], n = beats[curG + 1];
  bc.postMessage({ t: 'state', i: curG, total: beats.length, title: b.b.t, note: b.b.note || '', ch: scenes[b.si].chName, next: n ? n.b.t : 'Fin' });
}
function presenter() {
  document.body.classList.add('presenter');
  const t0 = { v: Date.now() };
  $('#pTimer').onclick = () => t0.v = Date.now();
  setInterval(() => {
    const s = Math.floor((Date.now() - t0.v) / 1000);
    $('#pTimer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    $('#pClock').textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }, 500);
  bc.onmessage = ({ data }) => {
    if (data.t !== 'state') return;
    $('#pCh').textContent = data.ch; $('#pNow').textContent = data.title; $('#pNotes').textContent = data.note;
    $('#pNext').innerHTML = `<span class="plab">Sigue</span><b>${data.next}</b>`;
    $('#pCount').textContent = `${data.i + 1} de ${data.total}`;
    $('#pProg i').style.width = ((data.i + 1) / data.total * 100) + '%';
  };
  const send = c => bc.postMessage({ t: 'cmd', c });
  $('#pPrev').onclick = () => send('prev'); $('#pNextB').onclick = () => send('next');
  addEventListener('keydown', e => { if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); send('next'); } if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); send('prev'); } });
  bc.postMessage({ t: 'hello' });
  $('#veil').classList.add('out');
}

/* ---------- arranque ---------- */
const CH_I = {};
function boot() {
  if (PRESENTER) return presenter();
  Lob.init();
  // escenas registradas en el orden del documento
  scenes = $$('.scene').map(el => ({ el, id: el.dataset.scene, def: (d => d && d.perEl ? d.perEl(el) : d)(SC[el.dataset.scene]) || { beats: [{}] }, stage: $('.stage', el), ch: el.dataset.ch, chName: '', k: undefined }));
  // capítulos para el riel
  const rail = $('#rail'); const chs = [];
  scenes.forEach(s => { if (!chs.find(c => c.id === s.ch)) chs.push({ id: s.ch, name: s.el.dataset.chName || s.ch, first: s }); });
  chs.forEach((c, i) => { CH_I[c.id] = i; const a = U.el('a', '', `<span>${c.name}</span><i></i>`, rail); a.href = '#'; a.dataset.ch = c.id; a.dataset.i = i; a.onclick = e => { e.preventDefault(); goTo(beats.findIndex(b => scenes[b.si] === c.first)); }; });
  scenes.forEach(s => s.chName = (chs.find(c => c.id === s.ch) || {}).name || '');
  scenes.forEach(s => { $$('[data-on]', s.el).forEach(el => gsap.set(el, { autoAlpha: 0 })); try { s.def.init && s.def.init(s.el); } catch (e) { console.error(s.id, e); } });
  layout();
  lenis = window.__lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.4 });
  lenis.on('scroll', () => { ScrollTrigger.update(); onScroll(); });
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  // teclado y clicker
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); goTo(0); }
    else if (k === 'End') { e.preventDefault(); goTo(beats.length - 1); }
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'p' || k === 'P') openPresenter();
  });
  $('#hNext').onclick = next; $('#hPrev').onclick = prev; $('#hPres').onclick = openPresenter; $('#hFull').onclick = fullscreen;
  let idle; addEventListener('mousemove', () => { document.body.classList.add('show-hud'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.remove('show-hud'), 2400); });
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') data.c === 'next' ? next() : prev(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const h = location.hash.match(/^#m(\d+)$/); if (h && +h[1] - 1 !== curG) goTo(+h[1] - 1); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); scenes.forEach(s => { const k = s.k; s.k = undefined; apply(s, k, true); }); s_refresh(); Lob.refresh(); }, 180); });
  const s_refresh = () => scenes.forEach(s => { try { s.def.resize && s.def.resize(s.el, s.k == null ? -1 : s.k); } catch (e) { console.error(s.id, e); } });
  // posición inicial
  const m = location.hash.match(/^#m(\d+)$/);
  document.fonts.ready.then(() => {
    layout();
    s_refresh();
    if (m) goTo(+m[1] - 1, true); else window.scrollTo(0, 0);
    onScroll();
    setTimeout(() => $('#veil').classList.add('out'), 150);
  });
}
function fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
function openPresenter() { window.open(location.pathname + '?presenter', 'asadito-presentador', 'width=1200,height=780'); }
window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(boot));
})();
