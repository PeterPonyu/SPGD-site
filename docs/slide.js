/* The page: the lens on the tissue, the flow from genes to cell types, the spot sizes, and the sum to be undone by hand. */
(() => {
'use strict';
const { W: WIDE, TYPES, SIZES, cells, lay, section, path, oval } = Tissue, { min, max, abs, round, hypot, atan2, sin, cos } = Math;
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], pc = (v) => round(v * 100) + ' %';
// twelve genes commonly used to tell these cells apart; the levels are made up and add up to 1 for every type
const LEVEL = [[30, 36, 3, 14, 0, 0, 4, 0, 5, 0, 8, 0], [23, 3, 36, 30, 0, 0, 0, 0, 5, 0, 3, 0], [0, 0, 0, 0, 36, 34, 3, 6, 21, 0, 0, 0], [0, 0, 0, 0, 14, 0, 36, 35, 11, 4, 0, 0], [0, 0, 0, 0, 0, 0, 4, 0, 34, 36, 18, 8], [0, 0, 0, 0, 0, 0, 0, 0, 16, 12, 36, 36]].map((r) => r.map((v) => v / 100)), TOP = .36;
const sumOf = (share) => LEVEL[0].map((_, i) => share.reduce((t, q, k) => t + q * LEVEL[k][i], 0));
const box = $('.slide'), back = $('.slide-section'), front = $('.slide-lens'), flow = $('.flow canvas'), pad = document.createElement('canvas'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let S = lay(SIZES[1]), spot, pick = -1, s = 1, X0 = 0, Y0 = 0, w = 0, h = 0, D = 1, R = 130, INK, GLASS, COL, now = null, aim = null, raf = 0;
const px = (x) => (x - X0) * s, py = (y) => (y - Y0) * s;
const fit = (c, a, b) => { c.width = round(a * D); c.height = round(b * D); const g = c.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); return g; };

/* ---------- the tissue and the lens ---------- */
function layout() {
  const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim(), small = innerWidth < 640, wide = innerWidth >= 1080;
  INK = v('--ink'); GLASS = v('--glass'); COL = TYPES.map((_, i) => v('--t' + i)); D = min(3, devicePixelRatio || 1); w = box.clientWidth;
  s = wide ? min(1.45, max(.5, ($('.read').getBoundingClientRect().left - 22) / 1046)) : small ? .92 : w / 1050; X0 = small ? 436 : 0; Y0 = small ? 60 : 16; h = round((small ? 500 : 562) * s); R = small ? 98 : round(min(196, max(112, 143 * s))); box.style.height = h + 'px';
  $('.scale i').style.width = 100 * s + 'px';
  const g = fit(back, w, h); g.setTransform(D * s, 0, 0, D * s, -X0 * s * D, -Y0 * s * D); section(g, X0, Y0, X0 + w / s, Y0 + h / s);
  if (v('--dark')) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,6,32,.24)'; g.fillRect(0, 0, back.width, back.height); }
  fit(front, w, h); fit(flow, flow.clientWidth, flow.clientHeight); if (spot) go(spot, true); three();
}
const outline = (g, x, y, k) => { const r = S.d / 2 * k; g.beginPath(); S.sq ? g.rect(x - r, y - r, 2 * r, 2 * r) : g.arc(x, y, r, 0, 7); };
function drawLens() {
  const g = front.getContext('2d'), k = S.d / 2 * s, x = px(now.x), y = py(now.y), { cx, cy } = now, m = S.mag * R / 132, e = R / m; g.clearRect(0, 0, w, h);
  if (pick >= 0) { g.save(); g.scale(s, s); g.translate(-X0, -Y0); g.fillStyle = COL[pick]; for (const c of cells) if (c.k === pick) { path(g, c.P, c.k > 1); g.fill(); } g.restore(); }
  g.lineWidth = S.sq ? .6 : 1.4; g.strokeStyle = INK; g.globalAlpha = S.d < 10 ? .32 : S.sq ? .5 : .8; g.beginPath();
  for (const q of S.spots) { const u = px(q.x), v = py(q.y); if (u < -60 || u > w + 60) continue; if (S.sq) g.rect(u - k, v - k, 2 * k, 2 * k); else { g.moveTo(u + k, v); g.arc(u, v, k, 0, 7); } } g.stroke(); g.globalAlpha = 1;
  // two lines from the chosen spot to its enlargement
  const a = atan2(cy - y, cx - x), b = Math.acos(min(1, max(-1, (k - R) / hypot(cx - x, cy - y)))); g.lineWidth = 1.5;
  for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x + k * cos(a + q * b), y + k * sin(a + q * b)); g.lineTo(cx + R * cos(a + q * b), cy + R * sin(a + q * b)); g.stroke(); }
  outline(g, x, y, s); g.lineWidth = 3.4; g.stroke();
  // pale: what lies around the spot; in colour: the cells inside it, by type
  const z = Math.ceil(2 * R * D), o = (pad.width = pad.height = z, pad.getContext('2d')); o.setTransform(D * m, 0, 0, D * m, D * (R - now.x * m), D * (R - now.y * m)); section(o, now.x - e, now.y - e, now.x + e, now.y + e);
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = GLASS; g.fill(); g.clip(); g.globalAlpha = .4; g.drawImage(pad, cx - R, cy - R, z / D, z / D); g.globalAlpha = 1;
  g.translate(cx, cy); g.scale(m, m); g.translate(-now.x, -now.y); g.save(); outline(g, now.x, now.y, 1); g.fillStyle = GLASS; g.fill(); g.clip();
  for (const c of cells) if (abs(c.x - now.x) < e + 26 && abs(c.y - now.y) < e + 26) { path(g, c.P, c.k > 1); g.globalAlpha = pick < 0 || pick === c.k ? 1 : .16; g.fillStyle = COL[c.k]; g.fill(); g.lineWidth = .8; g.strokeStyle = GLASS; g.stroke(); oval(g, ...c.n, c.a, 'rgba(18,4,32,.45)'); }
  g.restore(); outline(g, now.x, now.y, 1); g.lineWidth = 3 / m; g.strokeStyle = INK; g.stroke(); g.restore();
  g.beginPath(); g.arc(cx, cy, R + 1, 0, 7); g.lineWidth = 8; g.strokeStyle = GLASS; g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
}
function drawFlow() { // left what the spot reports for each gene, right the types it comes from
  const g = flow.getContext('2d'), W = flow.width / D, H = flow.height / D, a = H / 12, b = H / 6, n = 12; g.clearRect(0, 0, W, H);
  const sum = sumOf(now.share), left = sum.map((v, i) => a * (i + .5) - v / TOP * (a - 7) / 2), right = now.share.map((v, k) => b * (k + .5) - v * (b - 8) / 2);
  now.share.forEach((q, k) => { g.fillStyle = COL[k]; g.globalAlpha = pick < 0 || pick === k ? .84 : .1; LEVEL[k].forEach((v, i) => { const t = q * v / TOP * (a - 7), u = q * v * (b - 8), y0 = left[i], y1 = right[k], m = W / 2; if (t < .12) return; left[i] += t; right[k] += u; g.beginPath(); g.moveTo(n, y0); g.bezierCurveTo(m, y0, m, y1, W - n, y1); g.lineTo(W - n, y1 + u); g.bezierCurveTo(m, y1 + u, m, y0 + t, n, y0 + t); g.fill(); }); });
  g.globalAlpha = 1; g.fillStyle = INK; sum.forEach((v, i) => { const t = max(1, v / TOP * (a - 7)); g.fillRect(0, a * (i + .5) - t / 2, n, t); }); now.share.forEach((q, k) => { const t = max(1, q * (b - 8)); g.fillStyle = COL[k]; g.fillRect(W - n, b * (k + .5) - t / 2, n, t); });
}
const step = () => { raf = 0; let far = 0; for (const k of ['x', 'y', 'cx', 'cy']) { const d = aim[k] - now[k]; now[k] += d * .24; far = max(far, abs(d)); } now.share = now.share.map((v, i) => { const d = aim.share[i] - v; far = max(far, abs(d) * 60); return v + d * .24; }); if (far < .3) now = { ...aim }; drawLens(); drawFlow(); if (far >= .3) raf = requestAnimationFrame(step); };
const say = () => { $('.said').textContent = `${S.d} µm spot, ${spot.cells} cells: ${spot.share.map((v, k) => [v, TYPES[k].toLowerCase()]).filter((v) => v[0] >= .005).sort((a, b) => b[0] - a[0]).map(([v, t]) => `${t} ${pc(v)}`).join(', ')}.`; };
function go(q, still) {
  spot = q; const x = px(q.x), y = py(q.y), far = R + S.d / 2 * s + (innerWidth < 640 ? 24 : 44);
  // the lens takes the place around the spot that needs the least pushing to stay on the slide
  const c = [-.75, -2.4, .75, 2.4, -1.57, 0, 3.14, 1.57].map((t, i) => { const u = x + far * cos(t), v = y + far * sin(t), a = min(w - R - 8, max(R + 8, u)), b = min(h - R - 6, max(R + 6, v)); return { cx: a, cy: b, bad: hypot(a - u, b - v) * 3 + i * 4 + (now ? hypot(a - now.cx, b - now.cy) * .5 : 0) }; }).sort((a, b) => a.bad - b.bad)[0];
  aim = { x: q.x, y: q.y, cx: c.cx, cy: c.cy, share: q.share }; if (!now || still || calm.matches) { now = { ...aim }; drawLens(); drawFlow(); } else if (!raf) raf = requestAnimationFrame(step);
  $('.told').textContent = `${q.cells} ${q.cells === 1 ? 'cell lies' : 'cells lie'} on this ${S.d} µm spot.`; $$('.types button').forEach((r, k) => { r.firstElementChild.textContent = pc(q.share[k]); r.classList.toggle('none', q.share[k] < .005); }); target();
}
const nearest = (x, y, ok) => { let best = 1e9, n = null; for (const q of S.spots) { const d = hypot(q.x - x, q.y - y); if (d < best && ok(q)) { best = d; n = q; } } return n; };
const seen = (q) => px(q.x) > S.d / 2 * s && px(q.x) < w - 4 && py(q.y) > 0 && py(q.y) < h;
const point = (e) => { const r = front.getBoundingClientRect(), q = nearest((e.clientX - r.left) / s + X0, (e.clientY - r.top) / s + Y0, seen); if (q && q !== spot) go(q); };
front.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) point(e); }); front.addEventListener('pointerdown', point); front.addEventListener('pointerup', say);
front.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const p = S.hex && d[1] ? S.pitch * .87 : S.pitch, q = nearest(spot.x + d[0] * p, spot.y + d[1] * p, (n) => n !== spot && seen(n) && (n.x - spot.x) * d[0] + (n.y - spot.y) * d[1] > p * .4); if (q) go(q); say(); });
$$('.types button').forEach((r, k) => r.addEventListener('click', () => { pick = pick === k ? -1 : k; $$('.types button').forEach((t, i) => t.setAttribute('aria-pressed', String(i === pick))); drawLens(); drawFlow(); }));

/* ---------- the spot sizes ---------- */
$$('.sizes label').forEach((r, i) => { const Z = SIZES[i];
  setTimeout(() => { const m = lay(Z).mix; r.querySelectorAll('u').forEach((u, n) => { u.style.flexGrow = m[n]; u.hidden = m[n] < .004; }); r.querySelector('small').textContent = `Of these spots ${pc(m[0])} hold one type, ${pc(m[1])} two, ${pc(m[2])} three, ${pc(m[3])} four or more.`; }, 60 + 40 * i);
  r.querySelector('input').addEventListener('change', () => { const { x, y } = spot; S = lay(Z); go(nearest(x, y, seen), true); say(); }); });

/* ---------- the sum, undone by hand ---------- */
const knobs = $$('.knobs input'), rows = $$('.against li'); let want = [], long = 250, turn = 0;
rows.forEach((r) => { for (let k = 0; k < 6; k++) r.lastElementChild.append(document.createElement('u')); });
function weigh() {
  const p = knobs.map((k) => k.value / 100), y = sumOf(p); let off = 0;
  rows.forEach((r, i) => { off += abs(y[i] - want[i]); [...r.lastElementChild.children].forEach((u, k) => { if (k) u.style.width = p[k - 1] * LEVEL[k - 1][i] * long + '%'; }); });
  knobs.forEach((k, i) => { k.nextElementSibling.textContent = pc(p[i]); k.style.setProperty('--v', k.value + '%'); }); $('.off').textContent = pc(off / want.reduce((a, b) => a + b, 0));
}
function target() { want = sumOf(spot.share); long = 74 / max(...want); rows.forEach((r, i) => { r.lastElementChild.firstElementChild.style.width = want[i] * long + '%'; }); weigh(); }
const turnTo = (p) => { cancelAnimationFrame(turn); const from = knobs.map((k) => +k.value), t0 = performance.now(), f = (t) => { const u = calm.matches ? 1 : min(1, (t - t0) / 700), e = 1 - (1 - u) ** 3; knobs.forEach((k, i) => { k.value = from[i] + (p[i] * 100 - from[i]) * e; }); weigh(); if (u < 1) turn = requestAnimationFrame(f); }; turn = requestAnimationFrame(f); };
knobs.forEach((k) => k.addEventListener('input', () => { cancelAnimationFrame(turn); weigh(); }));
$('.solve').addEventListener('click', () => { // least squares without negative shares, by repeated scaling
  let p = [1, 1, 1, 1, 1, 1].map((v) => v / 6); const dot = (y) => LEVEL.map((r) => r.reduce((t, v, i) => t + v * y[i], 0)), a = dot(want);
  for (let n = 0; n < 4000; n++) { const b = dot(sumOf(p)); p = p.map((v, k) => v * a[k] / b[k]); } turnTo(p); });
$('.again').addEventListener('click', () => turnTo([1, 1, 1, 1, 1, 1].map((v) => v / 6)));

/* ---------- the same cells as three technologies see them ---------- */
function three() { $$('.seen canvas').forEach((c, n) => {
  const W = c.clientWidth, H = c.clientHeight; if (!W) return; const g = fit(c, W, H), m = 5.4, x0 = 384, y0 = 296, here = cells.filter((q) => q.x > x0 - 20 && q.x < x0 + W / m + 20 && q.y > y0 - 20 && q.y < y0 + H / m + 20); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  g.fillStyle = GLASS; g.fillRect(0, 0, W, H); g.scale(m, m); g.translate(-x0, -y0);
  if (n) for (const q of here) { path(g, q.P, q.k > 1); g.lineWidth = .35; g.strokeStyle = INK; g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; oval(g, ...q.n, q.a, n > 1 ? 'rgba(120,100,150,.16)' : 'rgba(120,100,150,.26)'); }
  if (!n) { const t = document.createElement('canvas'), q = (t.width = Math.ceil(W / m * 2), t.height = Math.ceil(H / m * 2), t.getContext('2d', { willReadFrequently: true })); q.scale(2, 2); q.translate(-x0, -y0); here.forEach((c, i) => { q.fillStyle = `rgb(${c.k * 40 + 20},255,0)`; path(q, c.P, c.k > 1); q.fill(); }); const d = q.getImageData(0, 0, t.width, t.height).data;
    for (let y = 0, j = 0; y < H / m; y += .78, j++) for (let x = j % 2 * .45; x < W / m; x += .9) { const p = ((y * 2 | 0) * t.width + (x * 2 | 0)) * 4, on = d[p + 3] > 200 && rnd() < .8; g.beginPath(); g.arc(x0 + x, y0 + y, .33, 0, 7); g.fillStyle = on ? COL[min(5, round((d[p] - 20) / 40))] : INK; g.globalAlpha = on ? 1 : .16; g.fill(); } g.globalAlpha = 1; return; }
  for (const q of here) for (let i = 0; i < (n > 1 ? 15 : 46); i++) { let u = rnd(), k = 0; const gene = LEVEL[q.k].findIndex((v) => (u -= v) < 0), a = q.P[rnd() * q.P.length | 0], b = q.P[rnd() * q.P.length | 0], t = rnd(), z = .1 + rnd() * .8; LEVEL.forEach((l, j) => { if (l[gene] > LEVEL[k][gene]) k = j; }); oval(g, q.x + (a[0] + (b[0] - a[0]) * t - q.x) * z, q.y + (a[1] + (b[1] - a[1]) * t - q.y) * z, n > 1 ? .62 : .26, n > 1 ? .62 : .26, 0, COL[k], n > 1 && GLASS, .16); }
}); }

/* ---------- start ---------- */
let last = innerWidth; layout();
go(nearest(498, 330, (q) => seen(q) && q.types > 3), true);
addEventListener('resize', () => { if (innerWidth !== last) { last = innerWidth; layout(); } }); addEventListener('zf-theme', layout); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', layout);
const copy = $('.copy'); copy?.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#cite').textContent.trim()); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#cite')); copy.textContent = 'Selected'; } setTimeout(() => { copy.textContent = 'Copy'; }, 2000); });
})();
