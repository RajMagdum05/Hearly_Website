// Hearly's explanation drawings, redrawn in code from three recordings of its animation engine.
// Each one is drawn on a 410 x 232 board and builds up over `s` steps (fractional steps animate the stroke).
export const HAND = '"Patrick Hand", "Segoe Print", cursive';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

function len(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function at(p, u) {
  let d = u * len(p);
  for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l || i === p.length - 1) { const k = l ? clamp(d / l) : 0; return [mix(p[i - 1][0], p[i][0], k), mix(p[i - 1][1], p[i][1], k)]; } d -= l; }
  return p[p.length - 1];
}
function line(c, p, f, col, w = 2) {
  if (f <= 0) return; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  let d = f * len(p); c.beginPath(); c.moveTo(...p[0]);
  for (let i = 1; i < p.length && d > 0; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), k = clamp(d / l); c.lineTo(mix(p[i - 1][0], p[i][0], k), mix(p[i - 1][1], p[i][1], k)); d -= l; }
  c.stroke();
}
function dots(c, p, t, col, n = 3, r = 2.6) { c.fillStyle = col; for (let i = 0; i < n; i++) { const [x, y] = at(p, (t * .5 + i / n) % 1); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function shape(c, x, y, w, h, r, fill, stroke, a = 1) { if (a <= 0) return; c.globalAlpha = a; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); c.strokeStyle = stroke; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = 1; }
function text(c, s, x, y, size, col = '#2c2a26', al = 'center', a = 1) { if (a <= 0) return; c.globalAlpha = a; c.font = `${size}px ${HAND}`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); c.globalAlpha = 1; }
function paper(c, W, H, title) {
  const k = W / 410; c.save(); c.scale(k, k);
  c.fillStyle = '#f4efe3'; c.fillRect(0, 0, 410, 232); text(c, title, 205, 24, 15);
  return () => c.restore();
}
const step = (s, n) => clamp(s - n);

export const board = {
  heartSays: [
    'Your heart is a double pump. The right side sends blood to the lungs, the left side sends it out to the whole body.',
    'Blood that has delivered its oxygen comes back through the vena cava into the right atrium.',
    'It squeezes through the tricuspid valve, and the right ventricle sends it up the pulmonary artery to the lungs.',
    'In the lungs it picks up fresh oxygen, turns bright red, and returns to the left atrium through the pulmonary veins.',
    'The left ventricle, the strongest chamber, pumps it out along the aorta to the whole body.',
    'Then the cycle starts again, about seventy times every minute.',
  ],
  heart(c, W, H, s, t) {
    const end = paper(c, W, H, 'How blood flows through the heart');
    const BLUE = '#5d85ad', RED = '#cf5a45';
    const vena = [[140, 208], [92, 208], [92, 84], [118, 84]], tri = [[147, 104], [147, 112]], pulm = [[176, 128], [205, 128], [205, 56]];
    const veins = [[240, 45], [263, 45], [263, 64]], mit = [[263, 104], [263, 112]], aorta = [[292, 150], [318, 150], [318, 208], [270, 208]];
    const a0 = clamp(s * 1.6), f1 = step(s, 1), f2 = step(s, 2), f3 = step(s, 3), f4 = step(s, 4), all = step(s, 5);
    shape(c, 170, 34, 70, 22, 11, '#eaa093', '#b05a4c', clamp(f2 * 3)); text(c, 'Lungs', 205, 49, 10, '#5a2a22', 'center', clamp(f2 * 3));
    shape(c, 140, 198, 130, 20, 6, '#efe6d4', '#8a7d66', clamp(f1 * 3)); text(c, 'Body (organs and muscles)', 205, 212, 9.5, '#4a4236', 'center', clamp(f1 * 3));
    shape(c, 118, 64, 58, 40, 9, '#9dbbd8', '#557a9e', a0); shape(c, 118, 112, 58, 58, [8, 8, 24, 24], '#9dbbd8', '#557a9e', a0);
    shape(c, 234, 64, 58, 40, 9, '#ee8a6c', '#b04a2e', a0); shape(c, 234, 112, 58, 58, [8, 8, 24, 24], '#ee8a6c', '#b04a2e', a0);
    text(c, 'Right atrium', 147, 76, 9, '#24384c', 'center', a0); text(c, 'Right', 147, 146, 9, '#24384c', 'center', a0); text(c, 'ventricle', 147, 156, 9, '#24384c', 'center', a0);
    text(c, 'Left atrium', 263, 76, 9, '#5a1e10', 'center', a0); text(c, 'Left', 263, 146, 9, '#5a1e10', 'center', a0); text(c, 'ventricle', 263, 156, 9, '#5a1e10', 'center', a0);
    const now = Math.floor(s);
    line(c, vena, clamp(f1 * 1.3), BLUE, now === 1 ? 3 : 2); text(c, 'Vena cava', 86, 150, 9, BLUE, 'right', clamp(f1 * 2 - .6));
    line(c, tri, clamp(f2 * 4), BLUE, 2.4); line(c, pulm, clamp(f2 * 1.4 - .2), BLUE, now === 2 ? 3 : 2);
    text(c, 'Pulmonary', 205, 152, 8.5, BLUE, 'center', clamp(f2 * 2 - .8)); text(c, 'artery', 205, 162, 8.5, BLUE, 'center', clamp(f2 * 2 - .8));
    line(c, veins, clamp(f3 * 1.3), RED, now === 3 ? 3 : 2); line(c, mit, clamp(f3 * 3 - 1.5), RED, 2.4); text(c, 'Pulmonary veins', 268, 41, 8.5, RED, 'left', clamp(f3 * 2 - .6));
    line(c, aorta, clamp(f4 * 1.3), RED, now === 4 ? 3 : 2); text(c, 'Aorta', 323, 182, 9, RED, 'left', clamp(f4 * 2 - .6));
    // blood moving along every path that is drawn
    if (f1 >= .77) dots(c, vena, t, BLUE); if (f2 >= .86) dots(c, pulm, t + .3, BLUE);
    if (f3 >= .77) dots(c, veins, t + .6, RED); if (f4 >= .77) dots(c, aorta, t + .1, RED);
    if (all > 0) { const p = .5 + .5 * Math.sin(t * 7.3); c.globalAlpha = all * .25 * p; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(118, 112, 58, 58, [8, 8, 24, 24]); c.roundRect(234, 112, 58, 58, [8, 8, 24, 24]); c.fill(); c.globalAlpha = 1; }
    end();
  },

  neuralSays: [
    'A neural network is a stack of layers. This small one has three inputs, two hidden layers of four neurons, and two outputs.',
    'Suppose we show it a photo. The first layer simply receives three numbers that describe the picture.',
    'Each input sends its value along connections to every neuron in the next layer. Every connection has its own weight.',
    'A neuron adds up everything it receives, each value times its weight, and decides how strongly to fire.',
    'This happens in all four neurons at once. Their results become the inputs of the next layer, and so on to the last one.',
    'Finally the two output neurons give the answer. Here the network is ninety-two percent sure the photo shows a cat.',
  ],
  neural(c, W, H, s, t) {
    const end = paper(c, W, H, 'What happens inside a neural network?');
    const X = [80, 170, 260, 350], L = [[96, 126, 156], [81, 111, 141, 171], [81, 111, 141, 171], [111, 141]], name = ['Input', 'Hidden 1', 'Hidden 2', 'Output'];
    const a0 = clamp(s * 1.6), f1 = step(s, 1), f2 = step(s, 2), f3 = step(s, 3), f4 = step(s, 4), f5 = step(s, 5);
    c.globalAlpha = a0 * .55; c.strokeStyle = '#8b8a84'; c.lineWidth = .7;
    for (let l = 0; l < 3; l++) for (const y0 of L[l]) for (const y1 of L[l + 1]) { c.beginPath(); c.moveTo(X[l], y0); c.lineTo(X[l + 1], y1); c.stroke(); }
    c.globalAlpha = 1;
    line(c, [[X[0], 96], [X[1], 81]], clamp(f2 * 2), '#3e5fa8', 2.6);
    name.forEach((n, l) => text(c, n, X[l], 56, 9, '#6b6a64', 'center', a0));
    const fill = (l, j) => {
      if (l === 0) return f1 > j * .25 ? '#f1d36b' : '#f4efe3';
      if (l === 1) return f4 > j * .12 ? '#a7d4a1' : '#f4efe3';
      if (l === 2) return f4 > .5 + j * .12 ? '#a7d4a1' : '#f4efe3';
      return f5 > .3 ? (j ? '#e8968e' : '#8fcd8c') : '#f4efe3';
    };
    L.forEach((ys, l) => ys.forEach((y, j) => { c.globalAlpha = a0; c.beginPath(); c.arc(X[l], y, 8, 0, 7); c.fillStyle = fill(l, j); c.fill(); c.strokeStyle = '#4b4a45'; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 1; }));
    ['0.8', '0.1', '0.6'].forEach((v, j) => text(c, v, X[0] - 14, L[0][j] + 3, 9, '#4b4a45', 'right', clamp(f1 * 3 - j * .6)));
    text(c, 'cat 0.92', X[3] + 14, 114, 10, '#3d8a3b', 'left', clamp(f5 * 3 - .6)); text(c, 'dog 0.08', X[3] + 14, 144, 10, '#c0453a', 'left', clamp(f5 * 3 - .9));
    if (f3 > 0) { c.globalAlpha = clamp(f3 * 3) * .85; c.fillStyle = '#f3e27a'; c.fillRect(95, 194, 220 * clamp(f3 * 2), 18); c.globalAlpha = 1; text(c, 'output = activation( w1·x1 + w2·x2 + w3·x3 )', 205, 207, 10, '#4b4a45', 'center', clamp(f3 * 3 - 1)); }
    end();
  },

  webSays: [
    'When you open a website, your laptop talks to a server far away. In between sits a router that passes messages along.',
    'First your laptop sends a request. It is chopped into small packets, and each packet is sent separately.',
    'The router reads where each packet is going and forwards it on the best route towards the server.',
    'The server puts the request back together and sends the page back, again as packets, along the return route.',
    'Request out, page back. The whole round trip usually takes less than a second.',
  ],
  web(c, W, H, s, t) {
    const end = paper(c, W, H, 'How does a web page reach you?');
    const a0 = clamp(s * 1.6), f1 = step(s, 1), f2 = step(s, 2), f3 = step(s, 3), f4 = step(s, 4);
    line(c, [[116, 114], [172, 114]], a0, '#6f6e68', 1.6); line(c, [[234, 114], [292, 114]], a0, '#6f6e68', 1.6);
    shape(c, 40, 96, 76, 36, 6, '#b8c6d3', '#5b6f82', a0); text(c, 'Client', 78, 118, 11, '#2c3a47', 'center', a0); text(c, 'Client (your laptop)', 78, 148, 9, '#55534d', 'center', a0);
    shape(c, 172, 102, 62, 24, 5, '#b9d6a9', '#5f8a4c', a0); text(c, 'Router', 203, 118, 10, '#2f4a24', 'center', a0); text(c, 'Router', 203, 142, 9, '#55534d', 'center', a0);
    shape(c, 292, 92, 78, 44, 6, '#e2b3c2', '#9a5b70', a0); text(c, 'Server', 331, 118, 11, '#4a2533', 'center', a0); text(c, 'Server', 331, 152, 9, '#55534d', 'center', a0);
    if (f1 > 0 && s < 4) { shape(c, 66, 58, 118, 26, 4, '#fbf8f0', '#8b8a84', clamp(f1 * 3)); text(c, 'Each packet carries', 125, 69, 8.5, '#4b4a45', 'center', clamp(f1 * 3)); text(c, 'a piece of the request', 125, 79, 8.5, '#4b4a45', 'center', clamp(f1 * 3)); }
    if (f1 > .2 && s < 4) dots(c, [[118, 114], [170, 114]], t, '#2c2a26', 3, 2.2);
    if (f2 > .2 && s < 4) dots(c, [[236, 114], [290, 114]], t, '#2c2a26', 3, 2.2);
    if (f3 > .2) { c.globalAlpha = clamp(f3 * 3); line(c, [[292, 124], [116, 124]], 1, '#d9a24a', 1); c.globalAlpha = 1; dots(c, [[290, 124], [118, 124]], t, '#c7801e', 4, 2.4); }
    if (f4 > 0) { c.globalAlpha = clamp(f4 * 3) * .8; c.fillStyle = '#f3e27a'; c.fillRect(105, 176, 200, 18); c.globalAlpha = 1; text(c, 'Request out, page back, in under a second', 205, 189, 10, '#4b4a45', 'center', clamp(f4 * 3 - .6)); }
    end();
  },
};

// ---- On-screen explanation: what Hearly draws straight over whatever is on screen, in screen pixels (1536 x 960).
// A dashed box, a label, a circle and an arrow on the exact spot, then a notepad that sketches the idea.
const r01 = (v, a, b) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export function notes(c, S, A, p, t) {
  const INK = '#3f6fe8', RED = '#e0525a';
  c.save(); c.lineCap = c.lineJoin = 'round';
  // dashed box around the part of the screen that matters
  const b1 = r01(p, 0, .12), [bx, by, bw, bh] = S.box;
  if (b1 > 0) {
    c.globalAlpha = A * b1; c.fillStyle = 'rgba(63,111,232,.07)'; c.strokeStyle = INK; c.lineWidth = 4; c.setLineDash([16, 10]); c.lineDashOffset = -t * 30;
    c.beginPath(); c.roundRect(bx, by, bw, bh, 22); c.fill(); c.stroke(); c.setLineDash([]);
  }
  // label
  const b2 = r01(p, .12, .24);
  if (b2 > 0) {
    c.globalAlpha = A * b2; const x = S.label[0] + (1 - b2) * -30, y = S.label[1], msg = 'The blood your heart pumps each minute';
    c.font = '500 21px Geist, sans-serif'; const w = c.measureText(msg).width + 40;
    c.fillStyle = '#e4ecff'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x, y, w, 48, 24); c.fill(); c.stroke();
    c.fillStyle = '#1d3a8a'; c.textAlign = 'center'; c.fillText(msg, x + w / 2, y + 31); c.textAlign = 'left';
  }
  // a hand-drawn circle round the number, then an arrow into it
  const b3 = r01(p, .24, .4), [cx, cy, rx, ry] = S.ring;
  if (b3 > 0) {
    c.globalAlpha = A; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath();
    const N = 90, turn = 2.15 * Math.PI * b3;
    for (let i = 0; i <= N; i++) { const a = -2.6 + turn * i / N, w = 1 + .05 * Math.sin(a * 3 + 1); const x = cx + Math.cos(a) * rx * w, y = cy + Math.sin(a) * ry * w; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
  const b4 = r01(p, .4, .5), [[a0, a1], [m0, m1], [e0, e1]] = S.arrow;
  if (b4 > 0) {
    c.globalAlpha = A; c.strokeStyle = INK; c.lineWidth = 5;
    const P = (u) => [mix(mix(a0, m0, u), mix(m0, e0, u), u), mix(mix(a1, m1, u), mix(m1, e1, u), u)];
    c.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = P(b4 * i / 30); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    if (b4 > .95) { const [x, y] = P(1), [x0, y0] = P(.9), a = Math.atan2(y - y0, x - x0); c.beginPath(); c.moveTo(x - 22 * Math.cos(a - .5), y - 22 * Math.sin(a - .5)); c.lineTo(x, y); c.lineTo(x - 22 * Math.cos(a + .5), y - 22 * Math.sin(a + .5)); c.stroke(); }
  }
  // the notepad, floating beside what you were looking at
  const b5 = r01(p, .5, .6);
  if (b5 > 0) {
    const x = 1092, y = 132, w = 410, h = 330, s = .9 + .1 * b5;
    c.globalAlpha = A * b5; c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-w / 2, -h / 2);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 50; c.shadowOffsetY = 16; c.fillStyle = '#f6f7f9'; c.beginPath(); c.roundRect(0, 0, w, h, 12); c.fill(); c.shadowColor = 'transparent';
    c.save(); c.beginPath(); c.roundRect(0, 0, w, h, 12); c.clip();
    c.strokeStyle = 'rgba(30,40,60,.06)'; c.lineWidth = 1; for (let gx = 0; gx < w; gx += 22) { c.beginPath(); c.moveTo(gx, 32); c.lineTo(gx, h); c.stroke(); } for (let gy = 32; gy < h; gy += 22) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }
    c.fillStyle = '#e6e8ec'; c.fillRect(0, 0, w, 32); c.fillStyle = '#7b818c'; c.font = '400 15px Geist, sans-serif'; c.textAlign = 'center'; c.fillText('hearly notepad', w / 2, 21); c.restore();
    text(c, 'Where the blood goes', 26, 86, 32, '#1f2126', 'left', A * b5);
    const gy = 182, L = r01(p, .6, .68), B = r01(p, .78, .84);
    c.globalAlpha = A * b5 * L; c.fillStyle = RED;
    c.beginPath(); c.ellipse(58, gy, 11, 19, -.15, 0, 7); c.ellipse(84, gy, 11, 19, .15, 0, 7); c.fill();
    const hx = 205; c.beginPath(); c.moveTo(hx, gy + 22); c.bezierCurveTo(hx - 34, gy, hx - 26, gy - 26, hx, gy - 12); c.bezierCurveTo(hx + 26, gy - 26, hx + 34, gy, hx, gy + 22); c.fill();
    text(c, 'Lungs', 71, gy + 58, 21, '#1f2126', 'center', A * b5 * L); text(c, 'Left heart', hx, gy + 58, 21, '#1f2126', 'center', A * b5 * L);
    c.globalAlpha = A * b5 * B; c.fillStyle = '#6f7480'; c.beginPath(); c.arc(340, gy - 13, 9, 0, 7); c.fill(); c.beginPath(); c.roundRect(327, gy, 26, 24, 5); c.fill();
    text(c, 'Body', 340, gy + 58, 21, '#1f2126', 'center', A * b5 * B);
    const arrow = (x0, x1, f) => { if (f <= 0) return; c.globalAlpha = A * b5; c.strokeStyle = RED; c.lineWidth = 2.5; const xe = mix(x0, x1, f); c.beginPath(); c.moveTo(x0, gy); c.lineTo(xe, gy); c.stroke(); if (f > .9) { c.beginPath(); c.moveTo(xe - 12, gy - 7); c.lineTo(xe, gy); c.lineTo(xe - 12, gy + 7); c.stroke(); } if (f >= 1) { c.fillStyle = '#4a7bf7'; c.beginPath(); c.arc(mix(x0, x1, (t * .6) % 1), gy, 5, 0, 7); c.fill(); } };
    arrow(104, 166, r01(p, .68, .8)); arrow(240, 316, r01(p, .84, .96));
    c.restore();
  }
  c.restore(); c.globalAlpha = 1;
}
