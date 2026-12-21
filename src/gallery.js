// The "other topics" cards: each drawing builds up step by step and loops while it is on screen.
import { board } from './board.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEP = 3.8;
const cards = [...document.querySelectorAll('[data-ex]')].map((f) => {
  const kind = f.dataset.ex, cv = f.querySelector('canvas'), cap = f.querySelector('figcaption span');
  return { kind, cv, cap, says: board[kind + 'Says'], seen: false, last: -1 };
});
const io = new IntersectionObserver((es) => es.forEach((e) => { const c = cards.find((k) => k.cv === e.target); if (c) c.seen = e.isIntersecting; }));
cards.forEach((c) => io.observe(c.cv));
function paint(c, s, t) {
  const r = c.cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (!W) return; if (c.cv.width !== W) { c.cv.width = W; c.cv.height = H; }
  const x = c.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); board[c.kind](x, W, H, s, t);
  const n = Math.min(c.says.length - 1, Math.floor(s)); if (n !== c.last) { c.last = n; c.cap.textContent = c.says[n]; }
}
const t0 = performance.now();
function loop(ms) {
  requestAnimationFrame(loop);
  const t = (ms - t0) / 1000;
  for (const c of cards) {
    const N = c.says.length;
    if (still || window.__snap) { paint(c, N - .01, 1.2); continue; }
    if (!c.seen) continue;
    const k = (t / STEP) % N, s = Math.floor(k) + Math.min(.999, (k % 1) * 1.5);
    paint(c, s, t);
  }
}
document.fonts.load('16px "Patrick Hand"').finally(() => requestAnimationFrame(loop));
