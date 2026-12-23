/* A made-up piece of colon wall, the capture spots laid over it, and how both are drawn. Nothing in it is data:
   everything is computed here, always from the same random numbers. Lengths are micrometres. */
window.Tissue = (() => {
'use strict';
const { sin, cos, PI, hypot, abs, min, max, round, floor, sqrt, atan2 } = Math, TAU = 2 * PI;
let seed = 11;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const nrm = () => sqrt(-2 * Math.log(rnd() + 1e-9)) * cos(TAU * rnd());

/* ---------- 1. the tissue ---------- */
const TYPES = ['Absorptive cells', 'Goblet cells', 'Lymphocytes', 'Plasma cells', 'Fibroblasts', 'Smooth muscle'];
const W = 1080, H = 600, cells = [], crypts = [], fibres = [], red = [], free = [];
const top = (x) => 34 + 13 * sin(x / 150 + 1) + 7 * sin(x / 57) + 3 * sin(x / 23), layer = (x) => 388 + 17 * sin(x / 230 + 2.2) + 6 * sin(x / 83);
const bottom = (x) => 566 + 9 * sin(x / 140 + 4) + 5 * sin(x / 47), edge = (y) => 1010 + 26 * sin(y / 120 + .6) + 9 * sin(y / 37);
const node = { x: 742, y: 330, a: 150, b: 118 }, inNode = (x, y, m = 0) => hypot((x - node.x) / (node.a + m), (y - node.y) / (node.b + m)) < 1;
const inside = (x, y, m = 0) => y > top(x) + m && y < bottom(x) - m && x < edge(y) - m;
const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cut = (P, nx, ny, c) => { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], p = nx * a[0] + ny * a[1] - c, q = nx * b[0] + ny * b[1] - c; if (p <= 0) Q.push(a); if (p < 0 !== q < 0) Q.push(between(a, b, p / (p - q))); } return Q; };

// crypts: glands cut across, a ring of tall cells around an opening
for (let i = 0; i < 14000; i++) {
  const x = -60 + rnd() * 1130, y = 60 + rnd() * 330, R = 48 - 21 * min(1, i / 8000) + rnd() * 3;
  if (y - R < top(x) + 31 || y + R > layer(x) - 20 || x > edge(y) - R - 12 || inNode(x, y, R + 5) || crypts.some((c) => hypot(c.x - x, c.y - y) < c.R + R + 9)) continue;
  crypts.push({ x, y, R, q: .82 + rnd() * .18, a: rnd() * PI, l: .2 + rnd() * .17 });
}
const ring = (c, t, f) => { const w = 1 + .03 * sin(3 * t + c.x) + .025 * sin(5 * t + c.y), u = c.R * f * w * cos(t), v = c.R * f * w * c.q * sin(t); return [c.x + u * cos(c.a) - v * sin(c.a), c.y + u * sin(c.a) + v * cos(c.a)]; };
const inCrypt = (x, y, m) => crypts.some((c) => { if (abs(c.x - x) > 70 || abs(c.y - y) > 70) return false; const dx = x - c.x, dy = y - c.y; return hypot(dx * cos(c.a) + dy * sin(c.a), (dy * cos(c.a) - dx * sin(c.a)) / c.q) < c.R * 1.03 + m; });
const tall = (p0, p1, q1, q0, goblet) => { // a cell of a lining: p on the outer side, q on the open side
  const b = between(p0, p1, .5), t = between(q0, q1, .5), L = hypot(t[0] - b[0], t[1] - b[1]), n = between(b, t, .17 + rnd() * (goblet ? .02 : .15)), v = between(b, t, .64);
  cells.push({ k: goblet ? 1 : 0, x: (b[0] + t[0]) / 2, y: (b[1] + t[1]) / 2, P: [p0, p1, q1, q0], v: rnd(), a: atan2(t[1] - b[1], t[0] - b[0]), n: [n[0], n[1], goblet ? 2.3 : min(5.2, L * .23), goblet ? 3.4 : 2.55 + rnd() * .5], g: goblet ? [v[0], v[1], L * .29, hypot(p1[0] - p0[0], p1[1] - p0[1]) * .43] : 0 });
};
for (const c of crypts) { const n = round(PI * c.R * (1 + c.q) / 7.6), t0 = rnd(); for (let i = 0; i < n; i++) { const a = t0 + i / n * TAU, b = t0 + (i + 1) / n * TAU; tall(ring(c, a, 1), ring(c, b, 1), ring(c, b, c.l), ring(c, a, c.l), rnd() < .42); } }
for (let x = -12; ;) { const w = 6.6 + rnd() * 2; if (x + w > edge(top(x)) - 5) break; tall([x, top(x) + 25], [x + w, top(x + w) + 25], [x + w, top(x + w)], [x, top(x)], rnd() < .2); x += w; }
// a band of smooth muscle
for (let r = -4; r < 5; r++) for (let x = -40 + rnd() * 40; ;) {
  const L = 34 + rnd() * 26, d = r * 5.4, y0 = layer(x) + d, y1 = layer(x + L) + d, y = layer(x + L / 2) + d, m = (u, s) => [x + L * u, (u < .5 ? y0 : y1) + (y - (u < .5 ? y0 : y1)) * .6 + s];
  if (x + L > edge(y) - 6) break; if (!inNode(x + L / 2, y, 3)) cells.push({ k: 5, x: x + L / 2, y, P: [[x - 5, y0], m(.3, -3.1), m(.7, -3.1), [x + L + 5, y1], m(.7, 3), m(.3, 3)], v: rnd(), a: atan2(y1 - y0, L), n: [x + L * (.35 + rnd() * .3), y, 7.5, 1.55] }); x += L * .97;
}
// small vessels with red blood cells
const vessels = [{ x: 258, y: 486, a: 44, b: 25, t: .12 }, { x: 498, y: 506, a: 25, b: 19, t: -.3 }, { x: 930, y: 480, a: 30, b: 17, t: .5 }];
const inVessel = (x, y, m) => vessels.some((v) => { const dx = x - v.x, dy = y - v.y; return hypot((dx * cos(v.t) + dy * sin(v.t)) / (v.a + m), (dy * cos(v.t) - dx * sin(v.t)) / (v.b + m)) < 1; });
for (const v of vessels) for (let i = 0; i < 400; i++) { const t = rnd() * TAU, r = sqrt(rnd()) * .84, u = v.a * r * cos(t), w = v.b * r * sin(t), x = v.x + u * cos(v.t) - w * sin(v.t), y = v.y + u * sin(v.t) + w * cos(v.t); if (red.every((q) => hypot(q[0] - x, q[1] - y) > 5.6)) red.push([x, y, 2.7 + rnd() * .5, rnd()]); }
// all cells between them: points that keep their distance, then every cell is cut off half-way to its neighbours
const bins = new Map(), near = (x, y, f) => { const i = floor(x / 12) + 50, j = floor(y / 12) + 50; for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const c of bins.get(a * 1e3 + b) || []) if (f(c)) return true; return false; };
for (let i = 0; i < 90000; i++) {
  const x = -20 + rnd() * 1060, y = rnd() * H, F = inNode(x, y), deep = y > layer(x) + 26 && !F;
  if (!inside(x, y, 3) || (abs(y - layer(x)) < 29 && !F) || y < top(x) + 29 || inCrypt(x, y, 3.2) || inVessel(x, y, 5)) continue;
  const pale = F && hypot((x - node.x + 10) / node.a, (y - node.y - 4) / node.b) < .5, patch = sin(x / 61 + 1) * sin(y / 47 + x / 90), u = rnd();
  if (deep && rnd() > .24 + .2 * patch) continue;
  const k = F ? 2 : deep ? (u < .74 ? 4 : u < .9 ? 2 : 3) : u < .3 + .22 * patch ? 2 : u < .66 ? 3 : 4, r = F ? (pale ? 4.7 : 3.55) : [0, 0, 3.8, 5, 5.4][k];
  if (near(x, y, (c) => hypot(c.x - x, c.y - y) < (c.r + r) * (deep ? 1.2 : .98))) continue;
  const c = { k, x, y, r, pale, v: rnd(), a: rnd() * PI }, q = (floor(x / 12) + 50) * 1e3 + floor(y / 12) + 50; free.push(c); (bins.get(q) || bins.set(q, []).get(q)).push(c);
}
const round3 = crypts.concat(vessels.map((v) => ({ x: v.x, y: v.y, R: v.a })), { x: node.x, y: node.y, R: node.a });
const along = (x, y) => { let best = 26, a = atan2(layer(x + 5) - layer(x - 5), 10) + .35 * sin(x / 40 + y / 25); for (const c of round3) { const d = hypot(x - c.x, y - c.y) - c.R; if (d < best) { best = d; a = atan2(y - c.y, x - c.x) + PI / 2; } } return a; };
for (const c of free) {
  const thin = c.k === 4, e = sqrt(thin ? 2.4 : c.k === 3 ? 1.25 : 1), R = c.r * (c.k === 2 ? 1.28 : thin ? 1.5 : 1.36), o = c.k === 3 ? 1.5 : 0; if (thin) c.a = along(c.x, c.y) + nrm() * .16;
  let P = []; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, u = R * e * cos(t), v = R * sin(t) / e * (thin ? .62 : 1); P.push([c.x + u * cos(c.a) - v * sin(c.a), c.y + u * sin(c.a) + v * cos(c.a)]); }
  near(c.x, c.y, (n) => { const dx = n.x - c.x, dy = n.y - c.y, d = hypot(dx, dy); if (d) P = cut(P, dx / d, dy / d, (dx * c.x + dy * c.y) / d + d * c.r / (c.r + n.r) - .25); });
  c.P = P; c.n = [c.x + o * cos(c.a), c.y + o * sin(c.a), thin ? 5.4 : c.k === 3 ? 2.7 : c.pale ? 3.7 : 3, thin ? 1.35 : c.k === 3 ? 2.6 : c.pale ? 3.4 : 2.9]; if (P.length > 2) cells.push(c);
}
for (let i = 0; i < 5600; i++) { const x = rnd() * 1040, y = rnd() * H, deep = y > layer(x) + 20; if (inside(x, y, 6) && !inCrypt(x, y, 1) && !inNode(x, y, -14) && !inVessel(x, y, 1) && y > top(x) + 26 && (deep || rnd() < .55)) fibres.push([x, y, along(x, y) + nrm() * .12, 9 + rnd() * (deep ? 26 : 12), nrm() * 3, rnd()]); }

// which cell covers which square micrometre
const map = new Int16Array(W * H).fill(-1), area = new Float32Array(cells.length);
cells.forEach((c, id) => { let lo = 1e9, hi = -1e9; for (const p of c.P) { lo = min(lo, p[1]); hi = max(hi, p[1]); } for (let y = max(0, Math.ceil(lo - .5)); y <= min(H - 1, hi - .5); y++) { let a = 1e9, b = -1e9; const Y = y + .5; c.P.forEach((p, i) => { const q = c.P[(i + 1) % c.P.length]; if (p[1] <= Y !== q[1] <= Y) { const X = p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); a = min(a, X); b = max(b, X); } }); for (let x = max(0, Math.ceil(a - .5)); x <= min(W - 1, b - .5); x++) { map[y * W + x] = id; } } });
for (const id of map) if (id >= 0) area[id]++;
const up = Float32Array.from({ length: W }, (_, x) => top(x)), low = up.map((_, x) => bottom(x)), here = new Uint8Array(W * H); // here: 1 where there is tissue
for (let y = 0; y < H; y++) for (let x = 0, e = min(W, edge(y)); x < e; x++) here[y * W + x] = y > up[x] && y < low[x];

/* ---------- 2. the spots ---------- */
const SIZES = [{ d: 100, pitch: 200, mag: 2.1 }, { d: 55, pitch: 100, hex: 1, mag: 3.7 }, { d: 16, pitch: 16, sq: 1, mag: 8.6 }, { d: 8, pitch: 8, sq: 1, mag: 15 }];
const lay = (S) => { // finds the spots that lie on tissue and adds up the cells under each
  if (S.spots) return S;
  S.spots = []; const dy = S.hex ? S.pitch * sqrt(3) / 2 : S.pitch, r = S.d / 2; let row = 0;
  for (let y = S.sq ? r : 58; y < H; y += dy, row++) for (let x = S.sq ? r : S.hex && row % 2 ? 8 : 58; x < W; x += S.pitch) {
    const w = [0, 0, 0, 0, 0, 0], ids = new Set(); let on = 0, all = 0;
    for (let v = floor(y - r); v < y + r; v++) for (let u = floor(x - r); u < x + r; u++) { if (!S.sq && hypot(u + .5 - x, v + .5 - y) > r) continue; all++; if (u < 0 || v < 0 || u >= W || v >= H) continue; const at = v * W + u, id = map[at]; on += here[at]; if (id >= 0) { w[cells[id].k] += 1 / area[id]; ids.add(id); } }
    const sum = w.reduce((a, b) => a + b, 0); if (on < all * .6 || !sum) continue;
    const share = w.map((q) => q / sum); S.spots.push({ x, y, share, cells: ids.size, types: share.filter((q) => q >= .05).length });
  }
  S.mix = [1, 2, 3, 4].map((n) => S.spots.filter((s) => n < 4 ? s.types === n : s.types > 3).length / S.spots.length); return S;
};

/* ---------- 3. how a cell looks ---------- */
const mix = (a, b, t) => a.map((v, i) => round(v + (b[i] - v) * t)), css = (c, a = 1) => `rgba(${c},${a})`;
const path = (g, P, soft) => { const n = P.length; g.beginPath(); P.forEach((a, i) => { const b = P[(i + 1) % n]; if (!soft) return i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); if (!i) { const z = P[n - 1]; g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }); g.closePath(); };
const oval = (g, x, y, a, b, t, fill, line, w) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = w; g.strokeStyle = line; g.stroke(); } };
const PLASM = [[[222, 150, 192], [204, 128, 184]], [[222, 158, 198], [206, 136, 190]], [[176, 134, 196], [160, 112, 184]], [[202, 120, 184], [184, 104, 178]], [[232, 142, 178], [222, 124, 166]], [[228, 104, 146], [212, 84, 132]]];
function stained(g, c) { // after haematoxylin (violet nuclei) and eosin (pink)
  path(g, c.P, c.k > 1); g.fillStyle = css(mix(...(c.pale ? [[206, 170, 214], [190, 150, 206]] : PLASM[c.k]), c.v), c.k === 4 ? .8 : 1); g.fill();
  if (c.k === 5 || !c.k) { g.lineWidth = .4; g.strokeStyle = c.k ? 'rgba(255,220,232,.55)' : 'rgba(150,70,140,.38)'; g.stroke(); }
  if (c.g) oval(g, c.g[0], c.g[1], c.g[2], c.g[3], c.a, css(mix([240, 233, 246], [222, 216, 240], c.v)), 'rgba(150,110,180,.5)', .35);
  const [x, y, a, b] = c.n, col = mix(mix([48, 22, 104], [150, 110, 190], (c.pale ? .42 : c.k === 2 || c.k > 3 ? .11 : .2) + c.v * .22), [120, 40, 120], c.v * .12), dark = css(mix(col, [24, 4, 60], .7), .75);
  oval(g, x, y, a, b, c.a, css(col, .95), dark, .4); g.fillStyle = dark; let s = c.v * 97;
  for (let i = 0; i < 4; i++) { s = (s * 7.31 + 1.7) % TAU; const r = .3 + (s * 13 % 1) * .4, u = a * r * cos(s), v = b * r * sin(s); g.beginPath(); g.arc(x + u * cos(c.a) - v * sin(c.a), y + u * sin(c.a) + v * cos(c.a), .5 + (s * 5 % 1) * .45, 0, TAU); g.fill(); }
}
const hollow = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); }; // an opening is empty glass: the page shows through
function section(g, x0, y0, x1, y1) {
  const hit = (x, y, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
  g.save(); g.beginPath(); for (let x = -40; x < 1050; x += 3) if (x < edge(top(x))) g.lineTo(x, top(x)); for (let y = top(1010) + 4; y < bottom(1000); y += 3) g.lineTo(edge(y), y); for (let x = 1050; x > -41; x -= 3) if (x < edge(bottom(x))) g.lineTo(x, bottom(x)); g.closePath(); g.fillStyle = 'rgb(244,190,210)'; g.fill(); g.clip();
  g.fillStyle = 'rgba(255,238,244,.62)'; g.beginPath(); for (let x = -40; x < 1060; x += 5) g.lineTo(x, layer(x) + 24); g.lineTo(1060, H); g.lineTo(-40, H); g.fill();
  oval(g, node.x, node.y, node.a, node.b, 0, 'rgba(170,110,190,.55)'); g.lineCap = 'round';
  for (const [x, y, a, L, b, v] of fibres) if (hit(x, y, 20)) { const u = L / 2 * cos(a), w = L / 2 * sin(a); g.beginPath(); g.moveTo(x - u, y - w); g.quadraticCurveTo(x - b * sin(a), y + b * cos(a), x + u, y + w); g.strokeStyle = css(mix([240, 150, 182], [222, 84, 138], v), .5); g.lineWidth = .7 + v * 1.1; g.stroke(); }
  g.restore();
  for (const v of vessels) if (hit(v.x, v.y, 50)) { oval(g, v.x, v.y, v.a + 3, v.b + 3, v.t, 'rgb(226,120,160)'); hollow(g, () => oval(g, v.x, v.y, v.a, v.b, v.t, '#000')); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + v.x, u = (v.a + 1.4) * cos(t), w = (v.b + 1.4) * sin(t); oval(g, v.x + u * cos(v.t) - w * sin(v.t), v.y + u * sin(v.t) + w * cos(v.t), 4.2, 1.1, atan2(v.b * cos(t), -v.a * sin(t)) + v.t, 'rgb(74,40,128)'); } }
  for (const [x, y, r, v] of red) if (hit(x, y, 4)) oval(g, x, y, r, r, 0, css(mix([228, 44, 76], [200, 24, 66], v)));
  for (const c of cells) if (hit(c.x, c.y, 26)) stained(g, c);
  for (const c of crypts) if (hit(c.x, c.y, 30)) { const P = []; for (let i = 0; i < 36; i++) P.push(ring(c, i / 36 * TAU, c.l)); hollow(g, () => { path(g, P); g.fill(); }); path(g, P); g.lineWidth = 1; g.strokeStyle = 'rgba(196,80,140,.8)'; g.stroke(); }
}

return { W, H, TYPES, SIZES, cells, lay, section, path, oval };
})();
