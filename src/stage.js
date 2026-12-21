// Hearly site. One 3D object, modelled at the app's own sizes (1 unit = 1 app pixel), driven by native scroll.
import * as THREE from 'three';
import { board, HAND, notes } from './board.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const canvas = $('#stage'), dockEl = $('#dock');
const scenes = [...document.querySelectorAll('[data-scene]')];
const words = [...document.querySelectorAll('#heard .w')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const LIME = '#c5f04a';
const QUESTION = 'How does blood actually flow through the heart?';

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch { canvas.hidden = true; }
if (renderer) start();

function start() {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 12000);

  // ---- Studio light: a grey room with soft boxes, so the matte graphite has an edge to catch.
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.SphereGeometry(50), new THREE.MeshBasicMaterial({ color: '#6d716b', side: THREE.BackSide })));
  const box = (x, y, z, w, h, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * .97), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  box(-14, 26, 14, 30, 14, 7); box(30, 6, 10, 8, 30, 4); box(-32, -4, 6, 6, 30, 2.2); box(0, -30, 10, 40, 10, .8);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, .03).texture;
  const key = new THREE.DirectionalLight('#fff6ea', 2.2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0006;
  scene.add(key, key.target);

  // ---- Nine-slice geometry: corners keep their radius while width and height change.
  function slab(w, h, rTop, r, depth, bevel) {
    const s = new THREE.Shape(), x = w / 2 - bevel, t = -bevel, b = -h + bevel;
    const R = Math.max(.01, r - bevel), T = Math.max(.01, rTop - bevel);
    s.moveTo(-x + T, t); s.lineTo(x - T, t); s.absarc(x - T, t - T, T, Math.PI / 2, 0, true);
    s.lineTo(x, b + R); s.absarc(x - R, b + R, R, 0, -Math.PI / 2, true);
    s.lineTo(-x + R, b); s.absarc(-x + R, b + R, R, -Math.PI / 2, -Math.PI, true);
    s.lineTo(-x, t - T); s.absarc(-x + T, t - T, T, Math.PI, Math.PI / 2, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 });
    g.translate(0, 0, bevel);
    g.userData = { base: g.attributes.position.array.slice(), w, h, mid: -h / 2 };
    return g;
  }
  function resize9(g, w, h) {
    const { base, w: w0, h: h0, mid } = g.userData, a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i] = base[i] + Math.sign(base[i]) * (w - w0) / 2;
      a[i + 1] = base[i + 1] - (base[i + 1] < mid + .01 ? h - h0 : 0);
    }
    g.attributes.position.needsUpdate = true;
  }

  // ---- The toggle, website version: a full oval, 62 x 22, five lime bars.
  const DEPTH = 10, GAP = 10; // it floats 10 px below the top edge instead of hanging from it
  const toggle = new THREE.Group(); scene.add(toggle);
  const bodyGeo = slab(62, 22, 11, 11, DEPTH, 1.1);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshPhysicalMaterial({ color: '#191e19', roughness: .5, metalness: .15, clearcoat: .35, clearcoatRoughness: .42 }));
  body.castShadow = true; body.receiveShadow = true; body.frustumCulled = false; toggle.add(body);
  const BAR = [[-8.8, 2.4, 6.1, 12], [-4.4, 2.6, 17.5, 21], [0, 2.4, 8, 15], [4.4, 2.6, 17.5, 21], [8.8, 2.4, 6.1, 12]];
  const WEIGHT = [.75, 1, .9, 1, .75];
  const bars = BAR.map(([x, w, h], i) => {
    const g = slab(w, h, w / 2, w / 2, 1.8, .45);
    const dim = i === 0 || i === 4;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: dim ? '#8fae3a' : LIME, emissive: dim ? '#5f7a1c' : '#9fd018', emissiveIntensity: .5, roughness: .38 }));
    m.frustumCulled = false; toggle.add(m); return { m, g, h };
  });
  // Oval at any height up to 28: grow the whole shape so the ends stay round, then stretch the middle.
  const shapeBody = (w, h) => { const k = clamp(h, 22, 28) / 22; resize9(bodyGeo, w / k, h / k); body.scale.set(k, k, 1); return 11 * k; };

  // Glow: one lime halo that follows the surface's shape. It only appears when Hearly is awake.
  const glowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { s: { value: new THREE.Vector2(62, 22) }, k: { value: 0 }, c: { value: new THREE.Color(LIME) }, sp: { value: 14 }, r: { value: 11 } },
    vertexShader: 'varying vec2 p;uniform vec2 s;void main(){p=position.xy*(s+vec2(260.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p-vec2(0.,s.y*.5),0.,1.);}',
    fragmentShader: 'varying vec2 p;uniform vec2 s;uniform float k,sp,r;uniform vec3 c;void main(){vec2 q=abs(p)-s*.5+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;float e=1.-smoothstep(60.,125.,d);gl_FragColor=vec4(pow(c,vec3(.4545)),k*e*(.75*exp(-max(d,0.)/sp)+.16*exp(-max(d,0.)/(sp*3.4))));}',
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat); glow.position.z = -.1; glow.frustumCulled = false; toggle.add(glow);

  // ---- The screen: an everyday health app, the kind of thing anyone glances at and half understands.
  const SW = 1536, SH = 960;
  const mon = new THREE.Group(); scene.add(mon);
  const slabM = new THREE.Mesh(slab(SW + 20, SH + 20, 24, 24, 16, 3), new THREE.MeshStandardMaterial({ color: '#23282a', roughness: .5, metalness: .3 }));
  slabM.position.set(0, 10, -17); slabM.castShadow = true; mon.add(slabM);
  const sc = document.createElement('canvas'); const SS = innerWidth < 760 ? 1.2 : 1.8; sc.width = SW * SS; sc.height = SH * SS;
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8;
  const CLIP = { x: 1040, y: 250, w: 400, h: 250 }; // the small video that is playing, where the sound comes from
  const SPOT = { box: [315, 598, 474, 176], label: [330, 800], ring: [440, 712, 118, 36], arrow: [[326, 828], [244, 772], [350, 742]] };
  function drawScreen() {
    const c = sc.getContext('2d'); c.setTransform(SS, 0, 0, SS, 0, 0);
    const F = (w, s) => `${w} ${s}px Geist, sans-serif`, card = (x, y, w, h, f = '#f4f6f2') => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); };
    c.fillStyle = '#e4e7e2'; c.fillRect(0, 0, SW, SH);
    c.fillStyle = '#161917'; c.font = F(500, 60); c.fillText('Heart', 96, 172);
    c.fillStyle = '#5b625c'; c.font = F(400, 23); c.fillText('Today, 22 December', 98, 212);
    // heart rate through the day
    card(96, 250, 900, 330); c.fillStyle = '#5b625c'; c.font = F(400, 22); c.fillText('Heart rate', 130, 296);
    c.fillStyle = '#161917'; c.font = F(500, 54); c.fillText('72', 130, 362); c.font = F(400, 24); c.fillStyle = '#5b625c'; c.fillText('BPM', 202, 362);
    c.strokeStyle = 'rgba(22,25,23,.08)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(130, 400 + i * 45); c.lineTo(962, 400 + i * 45); c.stroke(); }
    c.strokeStyle = '#e0525a'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= 96; i++) { const x = 130 + i * 8.66, y = 500 - 38 * Math.sin(i * .21) * Math.sin(i * .047 + 1) - 22 * Math.max(0, Math.sin(i * .5 - 20)) - 10 * Math.sin(i * 1.7); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = '#7d847e'; c.font = F(400, 18); ['6 AM', '12 PM', '6 PM'].forEach((l, i) => c.fillText(l, 130 + i * 300, 566));
    // the numbers people don't quite get
    [['Resting rate', '62', 'bpm'], ['Cardiac output', '5.1', 'L/min'], ['Stroke volume', '70', 'ml'], ['Blood oxygen', '98', '%']].forEach(([l, v, u], i) => {
      const x = 96 + i * 231; card(x, 610, 207, 150); c.fillStyle = '#5b625c'; c.font = F(400, 20); c.fillText(l, x + 24, 650);
      c.fillStyle = '#161917'; c.font = F(500, 42); c.fillText(v, x + 24, 718); const w = c.measureText(v).width; c.font = F(400, 20); c.fillStyle = '#5b625c'; c.fillText(u, x + 32 + w, 718);
    });
    // a short clip playing on the right
    c.fillStyle = '#0f1211'; c.beginPath(); c.roundRect(CLIP.x, CLIP.y, CLIP.w, CLIP.h, 18); c.fill();
    c.fillStyle = '#f2f4f1'; c.font = F(500, 24); c.fillText('What your heart', CLIP.x + 28, CLIP.y + 56); c.fillText('numbers mean', CLIP.x + 28, CLIP.y + 88);
    c.fillStyle = '#c5f04a'; for (let i = 0; i < 22; i++) { const h = 8 + 26 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * .4)); c.fillRect(CLIP.x + 30 + i * 12, CLIP.y + 150 - h / 2, 6, h); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(CLIP.x + 28, CLIP.y + CLIP.h - 34, CLIP.w - 56, 4); c.fillStyle = '#f2f4f1'; c.fillRect(CLIP.x + 28, CLIP.y + CLIP.h - 34, (CLIP.w - 56) * .34, 4);
    c.font = F(400, 17); c.fillStyle = '#c9cfca'; c.fillText('2:14 / 6:40', CLIP.x + 28, CLIP.y + CLIP.h - 50);
    [['Sleep', '7 h 12 min'], ['Activity', '6,240 steps']].forEach(([l, v], i) => { const y = 530 + i * 120; card(1040, y, 400, 100); c.fillStyle = '#5b625c'; c.font = F(400, 20); c.fillText(l, 1068, y + 40); c.fillStyle = '#161917'; c.font = F(500, 28); c.fillText(v, 1068, y + 78); });
    st.needsUpdate = true;
  }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: st, toneMapped: false }));
  face.position.set(0, -SH / 2, 0); mon.add(face);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.ShadowMaterial({ opacity: .3 }));
  catcher.position.set(0, -SH / 2, .3); catcher.receiveShadow = true; mon.add(catcher);

  // Over the screen while Hearly takes it in: corner marks for what it sees, a sweep, and the clip's sound flowing up into the toggle.
  const OW = 1152, OH = 720, oc = document.createElement('canvas'); oc.width = OW; oc.height = OH;
  const ot = new THREE.CanvasTexture(oc); ot.colorSpace = THREE.SRGBColorSpace;
  const over = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: ot, transparent: true, toneMapped: false, depthWrite: false }));
  over.position.set(0, -SH / 2, .6); mon.add(over);
  function drawOver(t, k, an, p) {
    const c = oc.getContext('2d'), q = OW / SW; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, SW, SH);
    if (an > .01) notes(c, SPOT, an, p, t);
    if (k > .01) {
    c.globalAlpha = k; c.strokeStyle = LIME; c.lineWidth = 6; c.lineCap = 'round';
    const m = 40, L = 90;
    [[m, m, 1, 1], [SW - m, m, -1, 1], [m, SH - m, 1, -1], [SW - m, SH - m, -1, -1]].forEach(([x, y, a, b]) => { c.beginPath(); c.moveTo(x, y + b * L); c.lineTo(x, y); c.lineTo(x + a * L, y); c.stroke(); });
    const sy = m + ((t * .32) % 1) * (SH - 2 * m), g = c.createLinearGradient(0, sy - 120, 0, sy);
    g.addColorStop(0, 'rgba(197,240,74,0)'); g.addColorStop(1, 'rgba(197,240,74,.28)'); c.fillStyle = g; c.fillRect(m, sy - 120, SW - 2 * m, 120);
    c.fillStyle = LIME; c.fillRect(m, sy - 2, SW - 2 * m, 3);
    // sound: dots travelling from the video's speaker up to the toggle
    const ax = CLIP.x + CLIP.w / 2, ay = CLIP.y + CLIP.h / 2, bx = SW / 2, by = 36;
    for (let n = 0; n < 14; n++) {
      const u = (t * .45 + n / 14) % 1, x = mix(mix(ax, ax - 160, u), mix(ax - 160, bx, u), u), y = mix(mix(ay, by + 40, u), mix(by + 40, by, u), u);
      c.globalAlpha = k * Math.sin(u * Math.PI); c.beginPath(); c.arc(x, y, 7 + 3 * Math.sin(t * 6 + n), 0, 7); c.fill();
    }
    [1, 2, 3].forEach((r) => { const p = (t * .8 + r / 3) % 1; c.globalAlpha = k * (1 - p) * .8; c.lineWidth = 4; c.beginPath(); c.arc(ax, ay, 40 + p * 180, -Math.PI * .85, -Math.PI * .15); c.stroke(); });
    }
    c.globalAlpha = 1; ot.needsUpdate = true;
  }

  // ---- The open panel, drawn from the app's own chat layout (490 wide), with the drawing Hearly builds as it talks.
  const PW = 490, PH = 548, PS = 2.6;
  const pc = document.createElement('canvas'); pc.width = PW * PS; pc.height = PH * PS;
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8;
  const page = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: pt, transparent: true, toneMapped: false }));
  page.position.set(0, -PH / 2, DEPTH + .15); toggle.add(page);
  const APP = '"Segoe UI Variable Text","Segoe UI",Geist,system-ui,sans-serif';
  function drawPage(steps, t) {
    const c = pc.getContext('2d'); c.setTransform(PS, 0, 0, PS, 0, 0); c.clearRect(0, 0, PW, PH);
    const rr = (x, y, w, h, r, fill, stroke) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
    const tx = (s, x, y, size, col, al = 'left', w = 400) => { c.font = `${w} ${size}px ${APP}`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); };
    tx('Chat', 30, 38, 12.5, '#aba49a'); tx('Transcript history', PW - 30, 38, 12.5, '#aba49a', 'right');
    rr(PW / 2 - 15, 19, 30, 30, 9, '#0b0c0b', 'rgba(255,241,222,.14)');
    BAR.forEach(([x, w, h], i) => rr(PW / 2 + x * .55 - w * .3, 34 - h * .3, w * .6, h * .6, 1, i % 4 ? LIME : '#8fae3a'));
    c.font = `400 13.2px ${APP}`; const qw = c.measureText(QUESTION).width + 34;
    rr(PW - 28 - qw, 68, qw, 38, [16, 16, 4, 16], '#2a2723', 'rgba(255,241,222,.12)');
    tx(QUESTION, PW - 28 - qw / 2, 92, 13.2, '#f5f0e8', 'center');
    rr(28, 120, 434, 364, [16, 16, 16, 4], '#151918', 'rgba(255,255,255,.1)');
    rr(40, 132, 410, 58, 10, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.12)');
    c.save(); c.beginPath(); c.roundRect(48, 139, 70, 44, 5); c.clip(); c.drawImage(sc, 48, 139, 70, 44); c.restore();
    tx('From your screen', 132, 157, 12.5, '#e9ece8'); tx('Health: Heart, today', 132, 176, 11.5, '#9aa29c');
    c.save(); c.translate(40, 200); c.beginPath(); c.roundRect(0, 0, 410, 232, 10); c.clip();
    board.heart(c, 410, 232, steps, t); c.restore();
    const cap = board.heartSays[Math.min(5, Math.floor(steps))];
    c.font = `600 12.5px ${APP}`; c.fillStyle = LIME; c.textAlign = 'left'; c.fillText('Hearly says', 42, 452); const hw = c.measureText('Hearly says ').width;
    c.font = `400 12.5px ${APP}`; c.fillStyle = '#e9ece8';
    let line = '', y = 452, x0 = 42 + hw; for (const w of cap.split(' ')) { if (c.measureText(line + w).width > 408 - (y === 452 ? hw : 0)) { c.fillText(line, y === 452 ? x0 : 42, y); line = ''; y += 18; } line += w + ' '; } c.fillText(line, y === 452 ? x0 : 42, y);
    rr(28, 496, 386, 38, 16, '#1b1916', 'rgba(255,241,222,.15)'); tx('Ask about what’s on screen…', 44, 520, 13.5, '#8b857d');
    rr(424, 496, 38, 38, 19, '#24211d'); rr(439.5, 505, 7, 12, 3.5, LIME);
    c.strokeStyle = LIME; c.lineWidth = 1.4; c.beginPath(); c.arc(443, 513, 6.2, 0, Math.PI); c.moveTo(443, 519.4); c.lineTo(443, 523); c.stroke();
    pt.needsUpdate = true;
  }

  // ---- Alt and X, as real keycaps.
  function keycap(label, w) {
    const g = new THREE.Group(), D = 54, H = 26, geo = slab(w, D, 9, 9, H, 3);
    geo.translate(0, D / 2, 0); geo.rotateX(-Math.PI / 2);
    const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { const k = 1 - .15 * clamp(a[i + 1] / H); a[i] *= k; a[i + 2] *= k; }
    geo.computeVertexNormals();
    const cap = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#262b28', roughness: .55, clearcoat: .2, clearcoatRoughness: .5 })); cap.castShadow = true; g.add(cap);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.font = `500 ${label.length > 1 ? 104 : 128}px Geist, "Segoe UI", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(label, 128, 134);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    const leg = new THREE.Mesh(new THREE.PlaneGeometry(38, 38), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: '#f2f4f1', toneMapped: false }));
    leg.rotation.x = -Math.PI / 2; leg.position.y = H + .15; g.add(leg);
    const u = document.createElement('canvas'); u.width = u.height = 128; const q = u.getContext('2d'), gr = q.createRadialGradient(64, 64, 14, 64, 64, 64); gr.addColorStop(0, 'rgba(197,240,74,1)'); gr.addColorStop(1, 'rgba(197,240,74,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    const ut = new THREE.CanvasTexture(u); ut.colorSpace = THREE.SRGBColorSpace;
    const under = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.1, D * 2.1), new THREE.MeshBasicMaterial({ map: ut, transparent: true, depthWrite: false, toneMapped: false })); under.rotation.x = -Math.PI / 2; under.position.y = -3; g.add(under);
    g.userData = { cap, leg, under }; return g;
  }
  const keys = new THREE.Group(); let kA, kX;
  keys.rotation.set(.82, 0, 0); scene.add(keys);

  // Backdrop wall that only catches the toggle's shadow in the bright scenes.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: .2 })); wall.position.z = -16; wall.receiveShadow = true; scene.add(wall);

  // ---- The shot list. W/H = how much of the world must fit; ox/oy = where the subject sits on the page.
  // 0 meet  1 on your screen  2 Alt+X  3 listening  4 hears and sees  5 draws on your screen  6 explains  7 other topics  8 download  9 docked
  const wide = () => innerWidth / innerHeight > .95 && innerWidth > 760;
  const Y = -GAP - 11;
  function shots() {
    const d = wide(), vh = innerHeight, base = { x: 0, z: 5, yaw: 0, pit: 0, ox: 0, rx: 0, ry: 0, rz: 0, w: 62, h: 22, mon: 0, dark: 1, scr: 0, amp: 0, open: 0, wall: 0 };
    const s = (o) => ({ ...base, ...o });
    return [
      s({ y: 0, W: d ? 122 : 84, H: d ? 74 : 92, ox: d ? .1 : 0, oy: d ? -.17 : -.2, rx: .3, ry: -.52, rz: .1, mon: 1500, dark: 0, wall: 1, sh: 90 }),
      s({ y: -480, z: 0, W: d ? 1900 : 1680, H: d ? 1650 : 1900, yaw: d ? -.26 : -.12, pit: .07, oy: d ? -.2 : -.18, dark: 0, scr: 1, sh: 1300 }),
      s({ y: Y - 55, z: 30, W: d ? 420 : 215, H: d ? 205 : 330, yaw: d ? -.2 : -.1, pit: .1, ox: d ? .19 : 0, oy: d ? 0 : -.16, dark: 0, scr: 1, sh: 260 }),
      s({ y: Y - 3, W: d ? 200 : 118, H: d ? 118 : 180, yaw: .3, pit: -.12, oy: d ? -.17 : -.18, w: 64, h: 28, amp: 1, sh: 160 }),
      s({ y: -480, z: 0, W: d ? 1900 : 1680, H: d ? 1650 : 1900, yaw: d ? .24 : .1, pit: .05, oy: d ? -.2 : -.18, w: 64, h: 28, scr: 1, amp: .6, sh: 1300 }),
      s({ y: -440, z: 0, W: d ? 1750 : 1680, H: d ? 1500 : 1900, yaw: d ? -.12 : -.05, pit: .04, oy: d ? -.21 : -.18, w: 64, h: 28, scr: 1, amp: .35, sh: 1300 }),
      s({ y: -GAP - PH / 2, W: d ? 1200 : 560, H: d ? 640 : 960, yaw: d ? -.2 : 0, pit: .03, ox: d ? .15 : 0, oy: d ? 0 : -.12, w: PW, h: PH, open: 1, sh: 760 }),
      s({ y: Y, W: d ? 1500 : 700, H: d ? 780 : 1500, oy: -.4, mon: 2200, sh: 90 }),
      s({ y: 0, W: d ? 175 : 92, H: d ? 80 : 130, oy: d ? -.22 : -.2, rx: .16, ry: .38, rz: -.05, mon: 1500, dark: 0, wall: 1, sh: 90 }),
      s({ y: -vh / 2, z: DEPTH, W: 1, H: vh, oy: 0, mon: 3500, dark: 0, sh: 90 }),
    ];
  }

  // Scroll position -> which shot (u) and how far through a held scene.
  let marks = [];
  const measure = () => {
    const vh = innerHeight, e = .12 * vh;
    marks = scenes.map((s) => { const top = s.getBoundingClientRect().top + scrollY; return [top + (top ? e : 0), top + s.offsetHeight - vh - e, top, s.offsetHeight - vh]; });
    const t = $('#topup').getBoundingClientRect().top + scrollY; marks.push([t - vh * .12, 1e9, t, 1]);
  };
  const read = () => {
    const y = scrollY; let u = 0;
    for (let i = 0; i < marks.length; i++) {
      if (y >= marks[i][0]) u = i;
      if (marks[i + 1] && y > marks[i][1] && y < marks[i + 1][0]) { u = i + (y - marks[i][1]) / (marks[i + 1][0] - marks[i][1]); break; }
    }
    const L = (i) => clamp((y - marks[i][2]) / marks[i][3]);
    return { u, press: L(2), heard: L(3), ann: L(5), ans: L(6) };
  };

  const size = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); measure(); };
  let cur = null, poke = 0, prevT = 0, lastDraw = -1;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 }, hist = BAR.map((b) => b[2] * .583);
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('keydown', (e) => { if (e.altKey && e.code === 'KeyX') { e.preventDefault(); poke = 1; } });
  addEventListener('resize', size);
  addEventListener('hearly:view', size);

  const cPaper = new THREE.Color('#e6e9e4'), cNight = new THREE.Color('#0b0d0c'), cInk = new THREE.Color('#161917'), cSnow = new THREE.Color('#f2f4f1'), cI2 = new THREE.Color('#4d544e'), cS2 = new THREE.Color('#a6ada8'), tmp = new THREE.Color();
  const cssMix = (a, b, t) => '#' + tmp.copy(a).lerp(b, t).getHexString();
  const LOG = new Set(['W', 'H', 'sh']);
  const lerpState = (a, b, t) => {
    const o = {}; for (const k in a) o[k] = LOG.has(k) ? Math.exp(mix(Math.log(a[k]), Math.log(b[k]), t)) : mix(a[k], b[k], t);
    // the focus point travels with the zoom, so the subject never leaves the frame mid-move
    const wz = Math.abs(b.H - a.H) > 1 ? (o.H - a.H) / (b.H - a.H) : t;
    for (const k of ['x', 'y', 'z', 'ox', 'oy']) o[k] = mix(a[k], b[k], wz);
    return o;
  };

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(.05, (ms - prevT) / 1000 || .016); prevT = ms; const t = ms / 1000, snap = still || window.__snap;
    const want = read(); if (still) want.u = Math.round(want.u);
    if (!cur) cur = { ...want }; const f = snap ? 1 : 1 - Math.exp(-dt * 8);
    for (const k in cur) cur[k] = mix(cur[k], want[k], f);
    if (Math.abs(cur.u - want.u) < .0004) cur.u = want.u;

    const S = shots(), i = Math.min(S.length - 1, Math.floor(cur.u)), fr = cur.u - i;
    const v = S[i + 1] ? lerpState(S[i], S[i + 1], ramp(fr, .04, .96)) : { ...S[i] };
    // some channels have their own timing inside a move
    if (i === 0) v.mon = mix(1500, 0, ramp(fr, .1, .82));
    if (i === 5) { v.w = mix(64, PW, ramp(fr, .25, .85)); v.h = mix(28, PH, ramp(fr, .3, .95)); v.open = ramp(fr, .5, .85); v.amp = .35 * (1 - ramp(fr, 0, .3)); v.scr = 1 - ramp(fr, .2, .7); }
    if (i === 6) { v.mon = mix(0, 2200, ramp(fr, .3, 1)); v.w = mix(PW, 62, ramp(fr, 0, .5)); v.h = mix(PH, 22, ramp(fr, 0, .5)); v.open = 1 - ramp(fr, 0, .16); }

    // the key press, tied to scroll; the room goes dark with it
    poke = Math.max(0, poke - dt * 1.6);
    const down = Math.max(ramp(cur.press, .2, .34) - ramp(cur.press, .62, .76), ramp(poke, .5, .8));
    const pressDark = cur.u >= 2.5 ? 1 : ramp(cur.press, .24, .5);
    const lights = i === 1 || i === 2 ? pressDark : v.dark;
    const scr = i === 1 || i === 2 ? 1 - pressDark : v.scr;
    const awake = (cur.u >= 2 ? ramp(cur.press, .3, .5) : 0) * (1 - ramp(cur.u, 6.05, 6.4));

    root.style.setProperty('--bg', cssMix(cPaper, cNight, lights));
    const tl = ramp(lights, .42, .58);
    root.style.setProperty('--fg', cssMix(cInk, cSnow, tl)); root.style.setProperty('--fg2', cssMix(cI2, cS2, tl));
    scenes.forEach((s, n) => s.style.setProperty('--o', (1 - ramp(Math.abs(cur.u - n), .12, .46)).toFixed(3)));
    // what you say, written down word by word
    const said = still ? words.length : cur.heard * 1.35 * words.length - 1;
    words.forEach((w, n) => w.style.opacity = (.16 + .84 * clamp(said - n + 1)).toFixed(2));
    const docked = cur.u > 9.985; dockEl.classList.toggle('on', docked); canvas.style.visibility = docked ? 'hidden' : 'visible';
    if (docked) return;

    // toggle
    const live = still ? 0 : 1, k = v.wall;
    ptr.sx = mix(ptr.sx, ptr.x, 1 - Math.exp(-dt * 4)); ptr.sy = mix(ptr.sy, ptr.y, 1 - Math.exp(-dt * 4));
    toggle.rotation.set(v.rx + k * live * (ptr.sy * .09 + Math.sin(t * .7) * .025), v.ry + k * live * (ptr.sx * .14 + Math.sin(t * .5) * .04), v.rz);
    toggle.position.set(0, mix(-GAP, 11, k), .6); // floats just under the top edge; pivots nearer its middle in the studio
    const rad = shapeBody(v.w, v.h);
    const big = clamp((v.h - 28) / (PH - 28));
    const breathe = live * (1 - v.amp) * Math.max(0, Math.sin(t * 1.15)) ** 8;
    BAR.forEach(([x, bw, h, peak], n) => {
      const sx = mix(mix(.917, 1, clamp(v.amp)), .62, big), rest = h * mix(mix(.583, .72, clamp(v.amp)), .62, big);
      const sway = .14 * (.5 + .5 * Math.sin(t * 5 + n * 1.1)), voice = (.55 + .45 * Math.sin(t * 2.1) * Math.sin(t * 3.3)) * WEIGHT[n] * (.6 + .4 * Math.sin(t * 13 + n * 1.7));
      const e = Math.max(v.amp * Math.max(sway, voice), poke * Math.abs(Math.sin(t * 12 + n * .95))) * (still ? .6 : 1);
      const target = Math.min(v.h - 8, rest + e * Math.max(0, peak * .98 - rest) + breathe * h * .1);
      hist[n] = snap ? target : mix(hist[n], target, target > hist[n] ? .45 : .18);
      const b = bars[n]; resize9(b.g, bw, hist[n]);
      b.m.scale.x = sx; b.m.position.set(x * sx, -mix(v.h / 2, 34, big) + hist[n] / 2, DEPTH - .5 + .8 * big);
      b.m.material.emissiveIntensity = .45 + .5 * awake * (1 - big);
    });
    glowMat.uniforms.s.value.set(v.w, v.h); glowMat.uniforms.r.value = rad; glowMat.uniforms.k.value = Math.max(awake * mix(1, .5, big), poke) * (.86 + .14 * Math.sin(t * 2.4) * live); glowMat.uniforms.sp.value = mix(12, 26, big);
    page.material.opacity = v.open; page.visible = v.open > .01;
    const steps = still ? 5.99 : clamp((cur.ans - .06) / .82) * 6;
    if (page.visible && (snap || ms - lastDraw > 33)) { lastDraw = ms; drawPage(steps, snap ? 1.2 : t); }

    // screen, keys, light
    mon.position.y = -v.mon; mon.visible = v.mon < 1450;
    face.material.color.setScalar(mix(.015, 1, scr)); face.visible = scr > .02; slabM.material.color.set('#23282a').multiplyScalar(mix(1, .5, lights)); catcher.material.opacity = .3 * (1 - lights * .5);
    const hs = 1 - ramp(Math.abs(cur.u - 4), .3, .62);
    const an = 1 - ramp(Math.abs(cur.u - 5), .35, .7), annP = still ? 1 : clamp((cur.ann - .04) / .8);
    over.visible = (hs > .01 || an > .01) && mon.visible; if (over.visible) drawOver(snap ? .55 : t, hs, an, annP);
    const kv = i === 1 ? ramp(fr, .35, 1) : i === 2 ? 1 - ramp(fr, 0, .55) : 0;
    keys.visible = kv > .01; keys.position.set(0, Y - 88 - (1 - kv) * 190, 74 + (1 - kv) * 60);
    for (const g of [kA, kX]) { const dn = g === kX ? ramp(down, .25, 1) : ramp(down, 0, .7); g.userData.cap.position.y = -9 * dn; g.userData.leg.position.y = 26.15 - 9 * dn; g.userData.under.material.opacity = dn; }
    wall.material.opacity = .22 * v.wall; wall.visible = v.wall > .01;
    scene.environmentIntensity = mix(.85, .3, lights); key.intensity = mix(2.2, 1.15, lights);
    const R = v.sh; key.target.position.set(v.x, v.y, 0); key.position.set(v.x - R * .55, v.y + R * .95, R * 1.25);
    const cam = key.shadow.camera; cam.left = cam.bottom = -R; cam.right = cam.top = R; cam.near = 1; cam.far = R * 5; cam.updateProjectionMatrix();

    const W = innerWidth, H = innerHeight; camera.aspect = W / H;
    const dist = Math.max(v.H, v.W / camera.aspect) / (2 * Math.tan(Math.PI / 12));
    camera.position.set(v.x + dist * Math.sin(v.yaw) * Math.cos(v.pit), v.y + dist * Math.sin(v.pit), v.z + dist * Math.cos(v.yaw) * Math.cos(v.pit)); camera.lookAt(v.x, v.y, v.z);
    camera.near = Math.max(2, dist * .05); camera.far = dist * 6 + 3000;
    camera.setViewOffset(W, H, -v.ox * W, -v.oy * H, W, H);
    renderer.render(scene, camera);
    canvas.dataset.ready = '1';
  }
  size();
  Promise.all(['500 46px Geist', '400 22px Geist', `16px ${HAND}`].map((x) => document.fonts.load(x))).catch(() => {}).finally(() => {
    kA = keycap('Alt', 72); kX = keycap('X', 54); kA.position.x = -37; kX.position.x = 36; keys.add(kA, kX);
    drawScreen(); drawPage(0, 0); measure(); requestAnimationFrame(frame);
  });
}
