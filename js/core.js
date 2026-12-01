/* Núcleo: momentos (beats), capas que entran y salen, navegación, presentador.
   La cámara y el mundo 3D viven en world.js. */
(() => {
'use strict';
const SHEET = 'https://docs.google.com/spreadsheets/d/1SoKKxSgsQmyd_q5CxB9qWIRYJURUxfkpM55Pv0qW7u8';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRESENTER = new URLSearchParams(location.search).has('presenter');
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('asadito-historia') : null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SC = window.SC = {};
window.scene = (id, def) => { SC[id] = def; };
const isM = () => innerWidth <= 820;

const U = window.U = {
  fmt(v, dec = 0) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); },
  pct(v, dec = 0) { return (v * 100).toFixed(dec) + '%'; },
  count(el, opts = {}) {
    const fin = el.dataset.fin || (el.dataset.fin = el.textContent);
    const m = fin.match(/^(\D*?)(-?[\d,]+(?:\.\d+)?)(.*)$/s); if (!m) return;
    const [, pre, num, suf] = m, target = parseFloat(num.replace(/,/g, '')), dec = (num.split('.')[1] || '').length, comma = num.includes(',');
    const o = { v: 0 };
    gsap.to(o, { v: target, duration: REDUCE ? 0 : (opts.dur || 1.4), delay: opts.delay || 0, ease: 'expo.out',
      onUpdate: () => { let t = Math.abs(o.v).toFixed(dec); if (comma) t = U.fmt(+t, dec); el.textContent = pre + (o.v < 0 ? '-' : '') + t + suf; },
      onComplete: () => el.textContent = fin });
  },
  svg(tag, attrs = {}, parent) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; },
  el(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; },
  link(sheet, range) { return `${SHEET}/gviz/tq?tqx=out:html&sheet=${encodeURIComponent(sheet)}${range ? '&range=' + range : ''}`; },
  REDUCE, isM,
};

/* ---------- capas ---------- */
function inRange(spec, k) {
  if (k < 0) return false;
  return spec.split(',').some(p => {
    p = p.trim(); if (p.endsWith('-')) return k >= +p.slice(0, -1);
    if (p.includes('-')) { const [a, b] = p.split('-').map(Number); return k >= a && k <= b; }
    return k === +p;
  });
}
window.inRange = inRange;
const FX = { up: { y: 40 }, down: { y: -40 }, left: { x: -60 }, right: { x: 60 }, scale: { scale: .9 }, fade: {}, blur: { filter: 'blur(14px)', scale: 1.04 } };
function showLayer(el, delay = 0, instant) {
  if (el._vis) return; el._vis = true;
  gsap.killTweensOf(el);
  if (instant) { gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 1, filter: 'none' }); $$('.st', el).forEach(k => gsap.set(k, { autoAlpha: 1, y: 0 })); return; }
  const fx = FX[el.dataset.fx || 'up'] || FX.up;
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

/* ---------- estado ---------- */
let scenes = [], beats = [], curG = -1, busy = false;
const ENG = window.ENG = { get scenes() { return scenes; }, get beats() { return beats; }, get cur() { return curG; } };
function apply(s, k, instant) {
  if (s.k === k && !instant) return;
  const prev = s.k; s.k = k;
  $$('[data-on]', s.el).forEach(el => inRange(el.dataset.on, k) ? showLayer(el, instant ? 0 : +(el.dataset.delay || 0), instant) : hideLayer(el, instant || k < 0));
  try { s.def.go && s.def.go(k, prev, s.el, instant); } catch (e) { console.error(s.id, e); }
}
ENG.apply = apply;

function onBeat() {
  const b = beats[curG]; if (!b) return;
  const s = scenes[b.si], d = b.b;
  const dark = s.stage.classList.contains('dark') || s.stage.classList.contains('deep');
  document.body.classList.toggle('tone-dark', dark);
  $$('#rail a').forEach(a => { a.classList.toggle('on', a.dataset.ch === s.ch); a.classList.toggle('done', +a.dataset.i < CH_I[s.ch]); });
  const src = $('#src');
  src.classList.toggle('on-dark', dark);
  gsap.to(src, { autoAlpha: 0, duration: .2, onComplete: () => {
    $('.t', src).textContent = d.src || '';
    const a = $('a', src);
    if (d.data) { a.href = U.link(d.data[0], d.data[1]); a.hidden = false; } else a.hidden = true;
    gsap.to(src, { autoAlpha: 1, duration: .4 });
  } });
  $('#hud .lbl').textContent = d.t || '';
  $('#count').textContent = `${curG + 1} / ${beats.length}`;
  if (history.replaceState) history.replaceState(null, '', '#m' + (curG + 1));
  broadcast();
}

/* ---------- navegación ---------- */
function goTo(i, opts = {}) {
  i = Math.max(0, Math.min(beats.length - 1, i));
  if (i === curG && !opts.force) return;
  const from = beats[curG], to = beats[i];
  curG = i;
  const s = scenes[to.si];
  if (!from || from.si !== to.si || opts.force) {
    // vuelo a otro lugar del mundo: la escena se arma al llegar
    busy = true;
    if (!opts.instant) apply(s, -1, true);
    window.WORLD.flyTo(to.si, to.k, {
      instant: opts.instant,
      arrive: () => { apply(s, to.k, !!opts.instant); },
      done: () => { busy = false; },
    });
  } else {
    apply(s, to.k);
    window.WORLD.beat(to.si, to.k);
  }
  onBeat();
}
function next() { goTo(curG + 1); }
function prev() { goTo(curG - 1); }
ENG.goTo = goTo; ENG.next = next; ENG.prev = prev;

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
  scenes = $$('.scene').map(sec => {
    const stage = $('.stage', sec);
    if (sec.id) { stage.id = sec.id; sec.removeAttribute('id'); }
    return { sec, el: stage, id: sec.dataset.scene, def: (d => d && d.perEl ? d.perEl(sec) : d)(SC[sec.dataset.scene]) || { beats: [{}] }, stage, ch: sec.dataset.ch, chName: '', k: undefined };
  });
  const rail = $('#rail'); const chs = [];
  scenes.forEach(s => { if (!chs.find(c => c.id === s.ch)) chs.push({ id: s.ch, name: s.sec.dataset.chName || s.ch, first: s }); });
  chs.forEach((c, i) => { CH_I[c.id] = i; const a = U.el('a', '', `<span>${c.name}</span><i></i>`, rail); a.href = '#'; a.dataset.ch = c.id; a.dataset.i = i; a.onclick = e => { e.preventDefault(); goTo(beats.findIndex(b => scenes[b.si] === c.first)); }; });
  scenes.forEach(s => s.chName = (chs.find(c => c.id === s.ch) || {}).name || '');
  scenes.forEach(s => { $$('[data-on]', s.el).forEach(el => gsap.set(el, { autoAlpha: 0 })); try { s.def.init && s.def.init(s.el); } catch (e) { console.error(s.id, e); } });
  beats = [];
  scenes.forEach((s, si) => s.def.beats.forEach((b, k) => beats.push({ si, k, b })));

  // entradas: teclado, clicker, rueda, toque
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
  let acc = 0, wheelLock = 0;
  addEventListener('wheel', e => {
    e.preventDefault();
    const now = performance.now(); if (now < wheelLock) return;
    acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) > 70) { acc > 0 ? next() : prev(); acc = 0; wheelLock = now + 900; }
  }, { passive: false });
  let t0 = null;
  addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  addEventListener('touchend', e => {
    if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 40) (Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? next() : prev();
  });
  $('#world').addEventListener('click', e => { if (e.target.closest('a,button')) return; if (e.clientX < innerWidth * .15) prev(); else next(); });
  $('#hNext').onclick = next; $('#hPrev').onclick = prev; $('#hPres').onclick = openPresenter; $('#hFull').onclick = fullscreen;
  let idle; addEventListener('mousemove', () => { document.body.classList.add('show-hud'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.remove('show-hud'), 2400); });
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') data.c === 'next' ? next() : prev(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const h = location.hash.match(/^#m(\d+)$/); if (h && +h[1] - 1 !== curG) goTo(+h[1] - 1); });

  const start = () => {
    window.WORLD.setup(scenes);
    scenes.forEach(s => { try { s.def.resize && s.def.resize(s.el, -1); } catch (e) { console.error(s.id, e); } });
    // cada lugar del mundo se ve armado desde lejos
    scenes.forEach(s => apply(s, 0, true));
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { window.WORLD.resize(); scenes.forEach(s => { try { s.def.resize && s.def.resize(s.el, s.k == null ? -1 : s.k); } catch (e) { console.error(s.id, e); } }); }, 200); });
    const m = location.hash.match(/^#m(\d+)$/);
    goTo(m ? +m[1] - 1 : 0, { instant: true, force: true });
    setTimeout(() => $('#veil').classList.add('out'), 200);
  };
  document.fonts.ready.then(() => window.WORLD ? start() : addEventListener('world-ready', start, { once: true }));
}
function fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
function openPresenter() { window.open(location.pathname + '?presenter', 'asadito-presentador', 'width=1200,height=780'); }
window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(boot));
})();
