/* El recorrido completo: papel (2D) y maqueta (3D) en una sola historia. */
import * as W from './world.js';
import { $, REDUCE } from './paper.js';
import { SLIDES, PARTS, ANEXO } from './slides.js';
import './respaldo.js';
import * as CA from './calle.js';

const PRESENTER = new URLSearchParams(location.search).has('presenter');
/* la junta vive en una sola calle (calle.js); el anexo conserva la maqueta de siempre */
const CALLE = !ANEXO && !PRESENTER; let K1 = 1;
function escena() {
  const w = innerWidth, h = innerHeight, k = Math.min(w / 1600, h / 880), sh = Math.min(h / k, 1060), r = document.documentElement.style;
  K1 = k; r.setProperty('--k', k); r.setProperty('--sw', (w / k).toFixed(2) + 'px'); r.setProperty('--sh', sh.toFixed(2) + 'px'); r.setProperty('--dy', (h - sh * k).toFixed(2) + 'px'); return k;
}
if (CALLE) { document.body.classList.add('calle'); escena(); }
const bc = 'BroadcastChannel' in window ? new BroadcastChannel('asadito-hibrido') : null;
const SHEET = 'https://docs.google.com/spreadsheets/d/1SoKKxSgsQmyd_q5CxB9qWIRYJURUxfkpM55Pv0qW7u8';
// abre el Excel v14 en Google Sheets, directo en la pestaña de donde salen los datos
const GID = {"Léeme": "160850940", "Panel": "247042378", "1_Meta_y_Brecha": "1422714511", "2_Dias_de_la_Semana": "1376722908", "3_Regreso": "326769913", "4_Entre_Semana": "1426351821", "5_Fin_de_Semana": "1784861030", "6_Voz_del_Cliente": "58199862", "7_Propuesta": "1978249326", "8_Historia": "1581101232", "Las_Piezas": "603486721", "Lo_que_creiamos": "1097896860", "Decisiones": "121941796", "Inventario_Fuentes": "406755792", "Resumen_Mensual": "1634402735", "Ventas_Diario": "1093898331", "Ventas_Mensual": "1021780811", "Ventas_Semanal": "1248705713", "Hora_x_Dia": "693556375", "Productos": "1208778459", "Categorias": "1183565663", "SevenRooms_Registros": "236350580", "Lealtad_Registro": "748423125", "Horarios_Google": "901777724", "Carta_Precios": "367897121", "Encuestas_Agencia": "1098598095", "Encuestas_Resumen": "802150448", "Google_Business": "165699401", "Simphony_Oct_SJ": "1705887256", "Resenas_Temas": "797249101", "Resenas_Nombres": "2111770034", "Clientes_SevenRooms": "356687420"};
const link = (s, r) => `${SHEET}/edit#gid=${GID[s] || GID['Léeme']}${r ? '&range=' + r : ''}`;

/* cada diapositiva puede tener varios pasos; cada paso es un momento */
const BEATS = []; window.__beats = () => BEATS.map((b, i) => `m${i + 1} s${b.si + 1} ${b.slide.title}`).join('\n'); window.__dump = () => JSON.stringify(BEATS.map((b, i) => ({ m: i + 1, s: b.si + 1, ch: b.slide.ch, title: b.slide.title, src: b.slide.src, data: b.slide.data, k: b.kicker, q: b.q, num: b.num, txt: b.txt, sub: b.sub, st: b.title, note: b.note })));
SLIDES.forEach((s, si) => (s.steps || [{}]).forEach((st, k) => BEATS.push({ slide: s, si, k, zone: s.zone, ...st })));

let cur = -1, mounted = null, busy = Promise.resolve(), mode = '2d';
const paper = $('#paper');

/* escenario con costo de operación (junta.js): textos propios solo cuando está encendido */
const opTxt = (b, q) => CALLE && window.__op ? window.__op.txt(b.slide, b.k, q) : undefined;
function chrome(b) {
  $('#chName').textContent = b.slide.ch;
  const pi = PARTS.indexOf(b.slide.part); $('#chTrack').innerHTML = PARTS.map((c, i) => `<i title="${c}" class="${i === pi ? 'on' : i < pi ? 'done' : ''}"></i>`).join('');
  $('#pos').textContent = `${b.si + 1} de ${SLIDES.length}${ANEXO ? ' (anexo)' : ''}`;
  const d = b.data || b.slide.data, a = $('#data');
  if (d) { a.href = link(...[].concat(d)); a.hidden = false; } else a.hidden = true;
  const ob = $('#opB'); if (ob) { ob.hidden = !(CALLE && window.__op && window.__op.puede(b.slide)); ob.classList.toggle('on', !!(window.__op && window.__op.on())); }
  if (CALLE && window.__op) window.__op.lamina(b.slide);
  const src = $('#src'), txt = opTxt(b, 'src') ?? b.src ?? b.slide.src ?? '';
  if (src.textContent !== txt) { gsap.to(src, { opacity: 0, duration: .2, onComplete: () => { src.textContent = txt; gsap.to(src, { opacity: 1, duration: .5 }); } }); }
  history.replaceState && history.replaceState(null, '', location.search + '#m' + (cur + 1));
}
function caption3d(b) {
  const els = ['#capKicker', '#capQ', '#capNum', '#capTxt', '#capSub', '#capLeg'].map(s => $(s)); gsap.killTweensOf(els); gsap.killTweensOf('#capTxt .w');
  $('#capKicker').textContent = b.kicker || ''; $('#capQ').textContent = b.q || ''; $('#capNum').textContent = b.num || ''; $('#capSub').textContent = b.sub || ''; $('#capLeg').innerHTML = b.legend || '';
  $('#capTxt').innerHTML = (b.txt || '').split(' ').map(w => `<span class="w">${w} </span>`).join('');
  gsap.set(els, { opacity: 1, y: 0 });
  if (REDUCE) return;
  gsap.fromTo([$('#capKicker'), $('#capQ'), $('#capNum')], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, delay: .45, stagger: .08, ease: 'expo.out' });
  gsap.fromTo('#capTxt .w', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, delay: .6, stagger: .035, ease: 'expo.out' });
  gsap.fromTo(['#capSub', '#capLeg'], { opacity: 0 }, { opacity: 1, duration: .8, delay: 1.1 });
}

/* las láminas de la junta se agrandan solas hasta llenar el espacio disponible (pantalla completa incluida) */
function wrapFit(el) {
  if (!el.classList.contains('jt') || el.classList.contains('jx-port') || el.querySelector(':scope > .jx-fit')) return;
  const w = document.createElement('div'); w.className = 'jx-fit'; while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); fit(el);
}
function fit(el) {
  const w = el && el.querySelector(':scope > .jx-fit'); if (!w) return;
  if (innerWidth <= 820) { w.style.zoom = 1; return; }
  const cs = getComputedStyle(el), H = (el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) * .97;
  let z = 1; w.style.zoom = 1;
  for (let i = 0; i < 6; i++) { const h = w.getBoundingClientRect().height || H; const nz = Math.max(.6, Math.min(1.55, z * H / h)); if (Math.abs(nz - z) < .005) break; z = (z + nz) / 2 + (i > 3 ? 0 : (nz - z) / 2); w.style.zoom = z; }
  while (w.getBoundingClientRect().height > H && z > .6) { z -= .02; w.style.zoom = z; }
}
window.__fit = fit;
addEventListener('resize', () => { if (CALLE) { CA.medir(escena()); } if (mounted) fit(mounted.api.el); });

/* cambio de lámina en la calle: la cámara avanza y el contenido entra desde el lado hacia donde se camina */
function mountCalle(b, dir, instant) {
  const s = b.slide; window.__inst = instant || REDUCE || !mounted;
  if (mounted && mounted.slide === s) { mounted.api.step && mounted.api.step(b.k, dir); return; }
  const old = mounted, api = s.build(b); paper.appendChild(api.el); mounted = { slide: s, api };
  document.body.classList.toggle('osc', !!s.osc); document.body.classList.toggle('port', b.si === 0);
  const dur = window.__inst ? 0 : 1.15; CA.ir(s.w, dur * 1.1);
  if (old) { old.api.leave && old.api.leave(); const o = old.api.el; o.style.pointerEvents = 'none'; if (!dur) { gsap.killTweensOf(o); o.remove(); } else gsap.to(o, { x: -dir * innerWidth * 1.05, duration: dur, ease: 'power3.inOut', onComplete: () => o.remove() }); }
  if (dur) gsap.fromTo(api.el, { x: dir * innerWidth * 1.05 }, { x: 0, duration: dur, ease: 'power3.inOut', clearProps: 'transform' });
  api.enter && api.enter(b.k, dir);
}

window.__remount = () => { const b = BEATS[cur], o = mounted; if (!CALLE || !o) return; o.api.leave && o.api.leave(); gsap.killTweensOf(o.api.el); o.api.el.remove(); mounted = null; chrome(b); broadcast(); mountCalle(b, 1, true); };

async function mount2d(b, dir, fromMode) {
  const s = b.slide;
  if (mounted && mounted.slide === s) { mounted.api.step && mounted.api.step(b.k, dir); requestAnimationFrame(() => fit(mounted.api.el)); return; }
  const old = mounted;
  const api = s.build(b);           // { el, enter(k), step(k, dir), leave() }
  api.el.style.opacity = 0; paper.appendChild(api.el); wrapFit(api.el);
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
  requestAnimationFrame(() => fit(api.el));
}

function go(i, instant) {
  i = Math.max(0, Math.min(BEATS.length - 1, i)); if (i === cur) return;
  const prev = BEATS[cur], b = BEATS[i], dir = i > cur ? 1 : -1; cur = i; window.__dir = dir;
  chrome(b); broadcast();
  if (CALLE) { mountCalle(b, dir, instant); return; }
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
      if (from === '3d' && prev && prev.slide.flashOut && dir > 0) {
        // el impacto: todo a blanco y del blanco sale la hoja
        const fl = $('#flash'); await new Promise(r => gsap.to(fl, { opacity: 1, duration: .35, ease: 'power2.in', onComplete: r }));
        await W.toPaper(0); W.HOOKS.conv && W.HOOKS.conv.off(); await mount2d(b, dir, '3d'); gsap.set(paper, { opacity: 1 }); document.body.classList.remove('mode3d'); mode = '2d';
        gsap.to(fl, { opacity: 0, duration: 1.8, delay: .25, ease: 'power2.out' });
      } else if (from === '3d') {
        // de regreso al papel: la cámara sube y la hoja vuelve a quedar plana
        await W.toPaper(instant || REDUCE ? 0 : 1.2);
        await mount2d(b, dir, '3d');
        gsap.fromTo(paper, { opacity: 0 }, { opacity: 1, duration: instant || REDUCE ? 0 : .7, ease: 'power1.out', onComplete: () => document.body.classList.remove('mode3d') });
        mode = '2d';
      } else { gsap.set(paper, { opacity: 1 }); await mount2d(b, dir, '2d'); }
    }
  });
}

/* ---------- control remoto: el celular manda adelante y atrás por una sala en el servidor ---------- */
let rws = null, rcode = sessionStorage.getItem('asadito-sala'), rwait = 500;
function roomCode() { if (!rcode) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; rcode = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => A[b % A.length]).join(''); sessionStorage.setItem('asadito-sala', rcode); } return rcode; }
function remoteConnect() {
  if (rws && rws.readyState <= 1) return;
  rws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/sala/' + roomCode());
  rws.onopen = () => { rwait = 500; broadcast(); };
  rws.onclose = () => setTimeout(remoteConnect, rwait = Math.min(rwait * 2, 6000));
  rws.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (d.t === 'hello') { broadcast(); const st = $('#rmSt'); if (st) { st.textContent = 'Celular conectado. Ya puedes cerrar esta ventana.'; st.classList.add('ok'); } }
    if (d.t === 'cmd') (d.c === 'next' ? window.__next : window.__prev)(); };
}
function remoteOpen() {
  remoteConnect();
  const url = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}remote.html?s=${roomCode()}`;
  const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  $('#rmUrl').textContent = url.replace(/^https?:\/\//, ''); $('#remoteM').hidden = false;
}
function broadcast() {
  if (PRESENTER) return;
  const b = BEATS[cur], n = BEATS[cur + 1]; if (!b) return;
  const msg = { t: 'state', i: cur, total: BEATS.length, ref: b.ref || b.slide.n, pos: `${b.si + 1} de ${SLIDES.length}`, title: b.title || b.slide.title, note: opTxt(b, 'note') ?? b.note ?? '', ch: b.slide.ch, next: n ? (n.title || n.slide.title) : 'Fin' };
  if (rws && rws.readyState === 1) rws.send(JSON.stringify(msg));
  if (!bc) return;
  bc.postMessage(msg);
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
  if (CALLE) CA.iniciar($('#calle'), K1); else W.init();
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('#paper input, #paper button, #paper select')) return; // los controles de la calculadora usan sus propias teclas
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if ((e.key === 'o' || e.key === 'O') && window.__op && window.__op.puede(BEATS[cur].slide)) window.__op.cambia();
    else if (e.key === 'f' || e.key === 'F') $('#fsB').click();
    else if (e.key === 'p' || e.key === 'P') window.open(location.pathname + '?presenter', 'hibrido-presentador', 'width=1200,height=780');
  });
  let acc = 0, lock = 0;
  addEventListener('wheel', e => {
    const pg = e.target.closest && e.target.closest('.page.scroll'); if (pg && pg.scrollHeight > pg.clientHeight + 4) return;
    e.preventDefault(); const n = performance.now(); if (n < lock) return; acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) > 70) { acc > 0 ? next() : prev(); acc = 0; lock = n + 1000; }
  }, { passive: false });
  let t0 = null;
  addEventListener('touchstart', e => { t0 = e.target.closest && e.target.closest('#paper input') ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)(); });
  $('#next').onclick = next; $('#prev').onclick = prev; window.__next = next; window.__prev = prev; window.__flashNext = () => go(cur + 1);
  // pantalla completa: solo la visual; se sigue avanzando con teclado, clicker o el celular
  const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  $('#fsB').onclick = fs; if ($('#opB')) $('#opB').onclick = () => { window.__op.cambia(); $('#opB').blur(); };
  document.addEventListener('fullscreenchange', () => { document.body.classList.toggle('fs', !!document.fullscreenElement); dispatchEvent(new Event('resize')); });
  $('#remoteB').onclick = remoteOpen; $('.rm-x').onclick = () => $('#remoteM').hidden = true; $('#remoteM').onclick = e => { if (e.target.id === 'remoteM') $('#remoteM').hidden = true; };
  if (rcode) remoteConnect();
  $('#c').addEventListener('click', e => (e.clientX < innerWidth * .15 ? prev : next)());
  if (bc) bc.onmessage = ({ data }) => { if (data.t === 'cmd') (data.c === 'next' ? next : prev)(); if (data.t === 'hello') broadcast(); };
  addEventListener('hashchange', () => { const m = location.hash.match(/^#m(\d+)$/); if (m && +m[1] - 1 !== cur) go(+m[1] - 1); });
  const m = location.hash.match(/^#m(\d+)$/);
  document.fonts.ready.then(() => { go(m ? +m[1] - 1 : 0, !!m); setTimeout(() => $('#veil').classList.add('out'), 300); if (CALLE) CA.medir(K1); });
  window.__go = go; window.__W = W; window.__calle = CA; window.__n = () => BEATS.length;
}
