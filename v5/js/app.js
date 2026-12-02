/* El recorrido completo: papel (2D) y maqueta (3D) en una sola historia. */
import * as W from './world.js';
import { $, REDUCE } from './paper.js';
import { SLIDES } from './slides.js';

const PRESENTER = new URLSearchParams(location.search).has('presenter');
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('asadito-hibrido') : null;
const SHEET = 'https://docs.google.com/spreadsheets/d/1SoKKxSgsQmyd_q5CxB9qWIRYJURUxfkpM55Pv0qW7u8';
const link = (s, r) => `${SHEET}/gviz/tq?tqx=out:html&sheet=${encodeURIComponent(s)}${r ? '&range=' + r : ''}`;

/* cada diapositiva puede tener varios pasos; cada paso es un momento */
const BEATS = [];
SLIDES.forEach((s, si) => (s.steps || [{}]).forEach((st, k) => BEATS.push({ slide: s, si, k, zone: s.zone, ...st })));
const PARTS = ['Apertura', 'Parte I', 'Parte II', 'Parte III', 'Parte IV'];

let cur = -1, mounted = null, busy = Promise.resolve(), mode = '2d';
const paper = $('#paper');

function chrome(b) {
  $('#chName').textContent = b.slide.ch;
  const pi = PARTS.indexOf(b.slide.part); $('#chTrack').innerHTML = PARTS.map((c, i) => `<i title="${c}" class="${i === pi ? 'on' : i < pi ? 'done' : ''}"></i>`).join('');
  $('#pos').textContent = `${b.si + 1} de ${SLIDES.length}`;
  const d = b.data || b.slide.data, a = $('#data');
  if (d) { a.href = link(...[].concat(d)); a.hidden = false; } else a.hidden = true;
  const src = $('#src'), txt = b.src ?? b.slide.src ?? '';
  if (src.textContent !== txt) { gsap.to(src, { opacity: 0, duration: .2, onComplete: () => { src.textContent = txt; gsap.to(src, { opacity: 1, duration: .5 }); } }); }
  history.replaceState && history.replaceState(null, '', '#m' + (cur + 1));
}
function caption3d(b) {
  const els = ['#capKicker', '#capNum', '#capTxt', '#capSub'].map(s => $(s)); gsap.killTweensOf(els); gsap.killTweensOf('#capTxt .w');
  $('#capKicker').textContent = b.kicker || ''; $('#capNum').textContent = b.num || ''; $('#capSub').textContent = b.sub || '';
  $('#capTxt').innerHTML = (b.txt || '').split(' ').map(w => `<span class="w">${w} </span>`).join('');
  gsap.set(els, { opacity: 1, y: 0 });
  if (REDUCE) return;
  gsap.fromTo([$('#capKicker'), $('#capNum')], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, delay: .45, stagger: .08, ease: 'expo.out' });
  gsap.fromTo('#capTxt .w', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, delay: .6, stagger: .035, ease: 'expo.out' });
  gsap.fromTo('#capSub', { opacity: 0 }, { opacity: 1, duration: .8, delay: 1.1 });
}

async function mount2d(b, dir, fromMode) {
  const s = b.slide;
  if (mounted && mounted.slide === s) { mounted.api.step && mounted.api.step(b.k, dir); return; }
  const old = mounted;
  const api = s.build(b);           // { el, enter(k), step(k, dir), leave() }
  api.el.style.opacity = 0; paper.appendChild(api.el);
  mounted = { slide: s, api };
  if (old) {
    old.api.leave && old.api.leave();
    const o = old.api.el;
    if (fromMode === '3d') o.remove();
    else gsap.to(o, { opacity: 0, y: dir > 0 ? -18 : 18, duration: REDUCE ? 0 : .38, ease: 'power2.in', onComplete: () => o.remove() });
  }
  await new Promise(r => setTimeout(r, old && fromMode !== '3d' && !REDUCE ? 260 : 0));
  gsap.set(api.el, { opacity: 1, y: 0 });
  api.enter && api.enter(b.k, dir);
}

function go(i, instant) {
  i = Math.max(0, Math.min(BEATS.length - 1, i)); if (i === cur) return;
  const prev = BEATS[cur], b = BEATS[i], dir = i > cur ? 1 : -1; cur = i;
  chrome(b); broadcast();
  busy = busy.then(async () => {
    if (BEATS[cur] !== b) return;
    const to = b.slide.mode, from = mode;
    if (to === '3d') {
      caption3d(b);
      if (from === '2d') {
        // la hoja se vuelve maqueta: la cámara baja desde arriba mientras el papel se desvanece
        document.body.classList.add('mode3d'); mode = '3d';
        W.show(b, { fromPaper: true, instant });
        gsap.fromTo(paper, { opacity: 1 }, { opacity: 0, duration: instant || REDUCE ? 0 : 1.1, delay: instant ? 0 : .15, ease: 'power1.inOut', onComplete: () => { if (mounted) { mounted.api.leave && mounted.api.leave(); mounted.api.el.remove(); mounted = null; } } });
      } else W.show(b, { instant });
    } else {
      if (from === '3d') {
        // de regreso al papel: la cámara sube y la hoja vuelve a quedar plana
        await W.toPaper(instant || REDUCE ? 0 : 1.2);
        await mount2d(b, dir, '3d');
        gsap.fromTo(paper, { opacity: 0 }, { opacity: 1, duration: instant || REDUCE ? 0 : .7, ease: 'power1.out', onComplete: () => document.body.classList.remove('mode3d') });
        mode = '2d';
      } else { gsap.set(paper, { opacity: 1 }); await mount2d(b, dir, '2d'); }
    }
  });
}

function broadcast() {
  if (!bc || PRESENTER) return;
  const b = BEATS[cur], n = BEATS[cur + 1];
  bc.postMessage({ t: 'state', i: cur, total: BEATS.length, ref: b.ref || b.slide.n, pos: `${b.si + 1} de ${SLIDES.length}`, title: b.title || b.slide.title, note: b.note || '', ch: b.slide.ch, next: n ? (n.title || n.slide.title) : 'Fin' });
}

/* ---------- presentador ---------- */
function presenter() {
  document.body.classList.add('presenter'); $('#veil').classList.add('out');
  const t0 = { v: Date.now() }; $('#pTimer').onclick = () => t0.v = Date.now();
  setInterval(() => { const s = Math.floor((Date.now() - t0.v) / 1000); $('#pTimer').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); $('#pClock').textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); }, 500);
  bc.onmessage = ({ data }) => { if (data.t !== 'state') return; $('#pCh').textContent = data.ch; $('#pNow').textContent = data.title; $('#pNotes').textContent = data.note; $('#pNext').innerHTML = `<span class="plab">Sigue</span><b>${data.next}</b>`; $('#pCount').textContent = `${data.pos} (diapositiva ${data.ref} del artefacto)`; };
  const send = c => bc.postMessage({ t: 'cmd', c }); $('#pPrev').onclick = () => send('prev'); $('#pNextB').onclick = () => send('next');
  addEventListener('keydown', e => { if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) send('next'); if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) send('prev'); });
  bc.postMessage({ t: 'hello' });
}

/* ---------- arranque ---------- */
gsap.ticker.lagSmoothing(0);
if (PRESENTER) presenter();
else {
  W.init();
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
    else if (e.key === 'p' || e.key === 'P') window.open(location.pathname + '?presenter', 'hibrido-presentador', 'width=1200,height=780');
  });
  let acc = 0, lock = 0;
  addEventListener('wheel', e => {
    const pg = e.target.closest && e.target.closest('.page.scroll'); if (pg && pg.scrollHeight > pg.clientHeight + 4) return;
    e.preventDefault(); const n = performance.now(); if (n < lock) return; acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) > 70) { acc > 0 ? next() : prev(); acc = 0; lock = n + 1000; }
  }, { passive: false });
  let t0 = null;
  addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)(); });
  $('#next').onclick = next; $('#prev').onclick = prev;
  $('#c').addEventListener('click', e => (e.clientX < innerWidth * .15 ? prev : next)());
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') (data.c === 'next' ? next : prev)(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const m = location.hash.match(/^#m(\d+)$/); if (m && +m[1] - 1 !== cur) go(+m[1] - 1); });
  const m = location.hash.match(/^#m(\d+)$/);
  document.fonts.ready.then(() => { go(m ? +m[1] - 1 : 0, !!m); setTimeout(() => $('#veil').classList.add('out'), 300); });
  window.__go = go; window.__W = W;
}
