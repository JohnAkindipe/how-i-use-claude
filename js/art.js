/* Shared drawing: rounded four-cornered pieces, a chair in 3D, Caret from the side, and a sharp canvas. */
window.Art = (() => {
const { sin, cos, PI, min, max, hypot, abs } = Math;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const C = { ink: hex('#23292E'), white: hex('#FFFFFF'), page: hex('#F8FAFB'), shell: hex('#E4EAEE'), track: hex('#C9D0D6'), mark: hex('#6F7A83'), lime: hex('#DDF26B'), cobalt: hex('#2F55E8'), deep: hex('#2645C6'), green: hex('#0C5B4C'), sky: hex('#A8D4F4'), yellow: hex('#FFD94F'), pink: hex('#F6B9D0'), hill: hex('#6FB3A4'), dusk: hex('#FFBE85'), slate: hex('#39424A') };
const R = (x, y, w, h, r, c) => ({ p: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, c });
const Q = (p, c, r = 0) => ({ p, r, c });
const css = c => `rgb(${c.map(v => v | 0)})`;
function quad(g, { p, r, c }) {
  g.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[3], p[0]); g.moveTo(...s);
  for (let i = 0; i < 4; i++) { const a = p[(i + 3) % 4], b = p[i], n = p[(i + 1) % 4], k = min(r, hypot(b[0] - a[0], b[1] - a[1]) / 2, hypot(n[0] - b[0], n[1] - b[1]) / 2); if (k > .2) g.arcTo(...b, ...m(b, n), k); else g.lineTo(...b); }
  g.closePath(); g.fillStyle = css(c); g.fill();
}
/* a chair from six boxes. Each box always shows a top and two sides, so it is 18 pieces from any angle */
const BOX = [[-1, -.76, -1.25, 0, -1, -.76], [.76, 1, -1.25, 0, -1, -.76], [-1, -.76, -1.25, 0, .76, 1], [.76, 1, -1.25, 0, .76, 1], [-1.04, 1.04, 0, .24, -1.04, 1.04], [-1.04, 1.04, .24, 1.75, -1.04, -.8]];
function chair(yaw, cx, cy, s, tint = [[122, 150, 250], [47, 85, 232], [33, 63, 184]]) {
  const ca = cos(yaw), sa = sin(yaw), pc = cos(.42), ps = sin(.42), P = (x, y, z) => { const X = x * ca + z * sa, Z = -x * sa + z * ca; return [cx + X * s, cy - y * s * pc + Z * s * ps]; };
  const q = [], near = []; BOX.forEach(([a, b, c, d, e, f]) => {
    const x = -sa > 0 ? b : a, z = ca > 0 ? f : e; near.push(-(a + b) / 2 * sa + (e + f) / 2 * ca);
    q.push(Q([P(a, d, e), P(b, d, e), P(b, d, f), P(a, d, f)], tint[0], 1), Q([P(x, d, e), P(x, d, f), P(x, c, f), P(x, c, e)], tint[abs(sa) > abs(ca) ? 1 : 2], 1), Q([P(a, d, z), P(b, d, z), P(b, c, z), P(a, c, z)], tint[abs(sa) > abs(ca) ? 2 : 1], 1));
  });
  const order = [0, 1, 2, 3].sort((a, b) => near[a] - near[b]).concat(4, 5).flatMap(i => [i * 3, i * 3 + 1, i * 3 + 2]); return { q, order };
}

/* Caret from the side. x,y is where its foot stands, s its size, face the x of the thing it pushes.
   t: 0 facing you, 1 turned to push. bend: how hard it leans in. cheer: arms up. h1,h2: height of each hand. */
function pusher(g, x, y, s, { face = x + 60 * s, t = 0, bend = 0, cheer = 0, lid = 1, lx = 0, h1 = 62, h2 = 42, face2 = face, hop = 0, sq = 0 }) {
  const mixn = (a, b, p) => a + (b - a) * p, lean = bend * 27, tall = 85 * (1 - bend * .1 - sq), F = [(face - x) / s, (face2 - x) / s], P = k => [lean * k ** 1.5, -5.5 - tall * k], w = mixn(13, 11.5, t);
  g.save(); g.translate(x, y - hop); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const arm = (k, side) => { const a = P(.47), from = [a[0] + (side < 0 && t < .5 ? -w : w) * (t < .5 ? 1 : .9), a[1] + (k ? 6 : 0)], rest = [side * 27, -30], up = [side * 31, -78], wall = [F[k], -(k ? h2 : h1)]; let to = [mixn(mixn(rest[0], wall[0], t), up[0], cheer), mixn(mixn(rest[1], wall[1], t), up[1], cheer)], mid = [(from[0] + to[0]) / 2 + mixn(side * 5, 0, t), (from[1] + to[1]) / 2 + mixn(mixn(-3, 9, t), 8, cheer)];
    g.beginPath(); g.moveTo(...from); g.quadraticCurveTo(...mid, ...to); g.strokeStyle = css(C.ink); g.lineWidth = 3.4; g.stroke(); if (t > .55 && !cheer) { g.beginPath(); g.moveTo(to[0] - 1.6, to[1] - 5); g.lineTo(to[0] - 1.6, to[1] + 4); g.lineWidth = 5; g.stroke(); } };
  arm(0, 1); arm(1, t < .5 ? -1 : 1);
  g.fillStyle = css(C.green); const L = [], Rr = [], n = 12; for (let i = 0; i <= n; i++) { const k = i / n, a = P(k), b = P(min(1, k + .02)), c = P(max(0, k - .02)), d = hypot(b[0] - c[0], b[1] - c[1]) || 1, nx = -(b[1] - c[1]) / d, ny = (b[0] - c[0]) / d, ww = w + 4 * max(0, 1 - min(k, 1 - k) / .12) ** 2; L.push([a[0] - nx * ww, a[1] - ny * ww]); Rr.push([a[0] + nx * ww, a[1] + ny * ww]); }
  g.beginPath(); L.concat(Rr.reverse()).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill();
  const bar = (cx, cy, r, ww) => { g.save(); g.translate(cx, cy); g.rotate(r); g.beginPath(); g.moveTo(-ww + 5.5, 0); g.lineTo(ww - 5.5, 0); g.strokeStyle = css(C.green); g.lineWidth = 11; g.stroke(); g.restore(); };
  const h = P(1), hb = P(.92), rot = Math.atan2(h[0] - hb[0], -(h[1] - hb[1])); bar(0, -5.5, 0, mixn(25, 22, t)); bar(h[0], h[1], rot * .8, mixn(25, 22, t));
  const e = P(.66), q = t * 5.2; g.save(); g.translate(e[0], e[1]); g.rotate(rot * .5); g.scale(1, max(.06, lid)); [[-5.7 + q, 5], [5.7 + q * .55, mixn(5, 3.4, t)]].forEach(([ex, r]) => { g.beginPath(); g.ellipse(ex, 0, r, 5, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.ellipse(ex + mixn(lx * 2, 1.7, t), .5 - cheer, r * .5, 2.5, 0, 0, 7); g.fillStyle = css(C.ink); g.fill(); }); g.restore(); g.restore();
}
/* the foot stays planted while the body stretches after the wall, then shuffles forward: driven by distance, so it follows your finger exactly */
function pushing(g, face, y, s, dist, t, o = {}) { const f = ((dist / (21 * s)) % 1 + 1) % 1, back = f < .62 ? f / .62 : 1 - (f - .62) / .38, lift = f < .62 ? 0 : sin((f - .62) / .38 * PI) * 3.5 * s; pusher(g, face - (30 + 11 * t + back * 11 * t) * s, y, s, { face, t, bend: t * (.62 + back * .38), lid: 1 - t * .45, hop: lift * t, ...o }); }
function sharp(cv) { const d = min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0)) cv.width = w * d; if (cv.height !== (h * d | 0)) cv.height = h * d; const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
return { C, R, Q, quad, chair, sharp, css, pusher, pushing };
})();
