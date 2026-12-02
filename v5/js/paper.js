/* El papel: utilidades para las partes 2D. Todo se dibuja sobre el mismo fondo; solo cambian los elementos. */
export const D = window.D, SJ = 'San Jerónimo', SA = 'Satélite';
export const C = { az: '#394DA5', cb: '#B57C3A', ci: '#D3E2FB', ar: '#CAB5A0', ti: '#1D2340', gr: '#6A6E80', pa: '#F4F0E9', li: 'rgba(29,35,64,.14)', az2: '#9AA6D6', cb2: '#DDBE9C' };
export const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmt = (v, d = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const isM = () => innerWidth <= 820;

export function h(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
export function svg(tag, attrs = {}, parent) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

/* una página nueva: los elementos con .rv entran en orden de lectura */
export function page(cls = '') { const p = h('section', 'page ' + cls); return p; }
export function reveal(root, delay = .15, sel = '.rv') {
  const els = $$(sel, root).filter(e => !e.dataset.later);
  if (REDUCE) { gsap.set(els, { opacity: 1, y: 0 }); return; }
  gsap.fromTo(els, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .95, delay, stagger: .07, ease: 'expo.out' });
}
export function hideRv(root, sel) { gsap.set($$(sel, root), { opacity: 0 }); }
export function show(els, o = {}) { if (!els) return; gsap.fromTo(els, { opacity: 0, y: o.y ?? 16 }, { opacity: 1, y: 0, duration: o.dur || .9, delay: o.delay || 0, stagger: o.stagger ?? .06, ease: 'expo.out' }); }
export function hide(els, o = {}) { if (!els) return; gsap.to(els, { opacity: 0, y: o.y ?? -10, duration: o.dur || .35, stagger: o.stagger ?? .02, ease: 'power2.in' }); }

/* números que cuentan hasta su valor */
export function count(el, to, o = {}) {
  const d = o.dec || 0, pre = o.pre || '', suf = o.suf || '', obj = { v: o.from || 0 };
  const put = v => el.textContent = pre + fmt(v, d) + suf;
  if (REDUCE) return put(to);
  put(obj.v); gsap.to(obj, { v: to, duration: o.dur || 1.6, delay: o.delay || 0, ease: 'expo.out', onUpdate: () => put(obj.v) });
}
export function countAll(root, delay = .3) {
  $$('[data-count]', root).forEach((el, i) => count(el, +el.dataset.count, { dec: +(el.dataset.dec || 0), pre: el.dataset.pre || '', suf: el.dataset.suf || '', delay: delay + i * .05 }));
}

/* trazos que se dibujan */
export function drawPaths(els, o = {}) {
  els.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 400; p.style.strokeDasharray = L; p.style.strokeDashoffset = REDUCE ? 0 : L; });
  if (!REDUCE) gsap.to(els, { strokeDashoffset: 0, duration: o.dur || 1.2, delay: o.delay || 0, stagger: o.stagger ?? .12, ease: o.ease || 'power2.inOut' });
}

/* campo de personas: cada punto es una persona */
export class Field {
  constructor(canvas) { this.c = canvas; this.x = canvas.getContext('2d'); this.P = []; this.t = { v: 1 }; this.run = false; this.resize(); this._r = () => { this.resize(); this.draw(); }; addEventListener('resize', this._r); }
  resize() { this.dpr = Math.min(2, devicePixelRatio || 1); this.W = Math.max(10, this.c.clientWidth); this.H = Math.max(10, this.c.clientHeight); this.c.width = this.W * this.dpr; this.c.height = this.H * this.dpr; if (this.layout) this.layout(); }
  add(n, f) { for (let i = 0; i < n; i++) { const p = { x: this.W / 2, y: this.H / 2, r: 0, a: 1, c: [57, 77, 165], ring: 0, d: 0 }; Object.assign(p, f ? f(i) : {}); p.f = { ...p }; p.to = { ...p }; this.P.push(p); } }
  morph(fn, o = {}) {
    let md = 0; this.P.forEach((p, i) => { p.f = { x: p.x, y: p.y, r: p.r, a: p.a, c: p.c, ring: p.ring }; p.to = { ...p.f, ...fn(p, i) }; p.d = o.delay ? o.delay(p, i) : Math.random() * (o.spread || 0); md = Math.max(md, p.d); });
    const st = md; this.t.v = 0; gsap.killTweensOf(this.t); this.start();
    gsap.to(this.t, { v: 1 + st, duration: REDUCE ? 0 : (o.dur || 1.6) * (1 + st), ease: 'none', onComplete: () => { this.frame(); this.run = false; } });
  }
  start() { if (this.run) return; this.run = true; const f = () => { if (!this.run) return; this.frame(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  frame() {
    const T = this.t.v;
    this.P.forEach(p => {
      const l = Math.max(0, Math.min(1, T - p.d)), k = l < .5 ? 4 * l * l * l : 1 - Math.pow(-2 * l + 2, 3) / 2, f = p.f, t = p.to;
      p.x = f.x + (t.x - f.x) * k; p.y = f.y + (t.y - f.y) * k; p.r = f.r + (t.r - f.r) * k; p.a = f.a + (t.a - f.a) * k;
      p.c = [0, 1, 2].map(j => f.c[j] + (t.c[j] - f.c[j]) * k); p.ring = k > .5 ? t.ring : f.ring;
    });
    this.draw();
  }
  draw() {
    const x = this.x; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, this.W, this.H);
    this.P.forEach(p => {
      if (p.r < .05 || p.a < .01) return;
      x.globalAlpha = p.a; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7);
      if (p.ring) { x.lineWidth = Math.max(1, p.r * .32); x.strokeStyle = `rgb(${p.c.map(Math.round)})`; x.stroke(); }
      else { x.fillStyle = `rgb(${p.c.map(Math.round)})`; x.fill(); }
    });
    x.globalAlpha = 1;
  }
  kill() { this.run = false; removeEventListener('resize', this._r); }
}
export const rgb = hex => { const s = hex.replace('#', ''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };

/* barras verticales simples en SVG, con su animación */
export function vbars(host, groups, o = {}) {
  host.innerHTML = '';
  const W = Math.max(280, host.clientWidth), H = Math.max(180, host.clientHeight), L = o.left ?? 8, R = 8, Tp = o.top ?? 34, B = o.bottom ?? 30;
  const s = svg('svg', { class: 'ch', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none' }, host);
  const n = groups.length, per = groups[0].v.length, gw = (W - L - R) / n, bw = Math.min(o.barW || 26, gw * .8 / per);
  const max = o.max || Math.max(...groups.flatMap(g => g.v.filter(v => v != null)), o.line || 0) * 1.08;
  const Y = v => Tp + (H - Tp - B) * (1 - v / max);
  const bars = [];
  if (o.line) { const y = Y(o.line); const ln = svg('line', { x1: L, x2: W - R, y1: y, y2: y, stroke: C.ti, 'stroke-width': 1.2, 'stroke-dasharray': '4 5', opacity: .55 }, s); bars.push(ln); svg('text', { x: W - R, y: y - 7, 'text-anchor': 'end' }, s).textContent = o.lineLabel || ''; s._line = ln; }
  groups.forEach((g, i) => {
    const cx = L + gw * (i + .5);
    g.v.forEach((v, j) => {
      if (v == null) return;
      const x = cx - per * bw / 2 + j * bw + 1, y = Y(v), hh = (H - B) - y;
      const r = svg('rect', { x, y, width: Math.max(2, bw - 3), height: Math.max(0, hh), rx: Math.min(4, bw / 3), fill: (g.c || o.colors)[j] || C.az }, s);
      r.dataset.h = hh; r.dataset.y = y; bars.push(r);
      if (g.labels && g.labels[j]) { const t = svg('text', { x: x + (bw - 3) / 2, y: y - 7, 'text-anchor': 'middle', class: 'vl' }, s); t.textContent = g.labels[j]; t.style.opacity = 0; r._t = t; }
    });
    const t = svg('text', { x: cx, y: H - 9, 'text-anchor': 'middle' }, s); t.textContent = g.cat;
  });
  s._bars = bars.filter(b => b.tagName === 'rect');
  return s;
}
export function growBars(s, delay = .2) {
  if (!s) return;
  s._bars.forEach((r, i) => {
    const hh = +r.dataset.h, y = +r.dataset.y, base = y + hh;
    if (REDUCE) { r.setAttribute('y', y); r.setAttribute('height', hh); r._t && (r._t.style.opacity = 1); return; }
    const o = { k: 0 }; r.setAttribute('y', base); r.setAttribute('height', 0);
    gsap.to(o, { k: 1, duration: 1.1, delay: delay + i * .035, ease: 'expo.out', onUpdate: () => { r.setAttribute('y', base - hh * o.k); r.setAttribute('height', hh * o.k); } });
    r._t && gsap.to(r._t, { opacity: 1, duration: .5, delay: delay + .5 + i * .035 });
  });
  if (s._line) drawPaths([s._line], { delay: delay + .4, dur: 1 });
}
