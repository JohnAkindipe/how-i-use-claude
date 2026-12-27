/* Usage limits: a receipt printer. The strip is this 5-hour window, the roll is the week. */
(() => {
const { Spring, cl, lerp, calm } = Kit, { sin, cos, PI, min, max, abs, sqrt, exp, round, ceil, hypot, sign } = Math;
/* n is a sketch of what each job uses: 16 fills a 5-hour window, 80 a week. Max is Claude's own "4x or more" */
const JOBS = [['Editing a document', 1], ['Browsing the web', 2], ['Designing a UI', 3], ['Making a 3D model', 4]], MAX = 4, FIVE = 16, WEEK = 80;
const W = 150, U = 12.5, HEAD = 30, TAIL = 4, G = 2300, FLOOR = 1.5;         /* strip width, one unit of paper, the printed times, blank paper after the last line, gravity, the blade */
const STARTS = [[9, 0], [14, 20], [8, 40], [15, 5], [10, 30], [9, 15], [13, 45]], clock = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

/* What each job prints: small one-colour drawings. c is the copy number, so that repeats are almost the same */
const bar = (x, y, w, h = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`;
const cube = yaw => {
  const s = 14.5, p = .5, P = (x, y, z) => { const a = yaw * PI / 180, X = x * cos(a) + z * sin(a), Z = -x * sin(a) + z * cos(a); return [75 + X * s, 24 - y * s * cos(p) + Z * s * sin(p)]; };
  const at = a => a.map(v => v.toFixed(1)).join(' '), face = q => 'M' + q.map(v => at(P(...v))).join('L') + 'Z';
  const grid = [-2, -1, 0, 1, 2].map(i => `M${at(P(i * 1.35, -1, -2.7))}L${at(P(i * 1.35, -1, 2.7))}M${at(P(-2.7, -1, i * 1.35))}L${at(P(2.7, -1, i * 1.35))}`).join('');
  const dots = [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]].map(v => { const [x, y] = P(...v); return `<rect class="w l" x="${(x - 1.8).toFixed(1)}" y="${(y - 1.8).toFixed(1)}" width="3.6" height="3.6"/>`; }).join('');
  return `<path class="t" d="${grid}"/><path class="w l" d="${face([[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]])}"/><path class="w l" d="${face([[-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]])}"/><path class="l" style="fill:url(#rc-hatch)" d="${face([[1, 1, 1], [1, 1, -1], [1, -1, -1], [1, -1, 1]])}"/>${dots}`;
};
const ART = [
  c => bar(15, 4.5, 24) + bar(44, 4.5, 15) + bar(64, 4.5, 14 + c) + `<path class="l" d="M${86 + c} 1.8h5m-2.5 0v9.4m-2.5 0h5"/>` + bar(97 + c, 4.5, 17) + bar(119 + c, 4.5, 15),
  c => { const a = `M${108 + c * 2} 11.5l8.8 8.3-4.2.3 2.3 4.3-2.1 1.1-2.3-4.5-2.5 2.7z`; return `<rect class="l" x="14" y="3" width="122" height="20" rx="3"/><path class="l" d="M14 9.5h122"/><circle cx="19" cy="6.3" r="1.2"/><circle cx="23.2" cy="6.3" r="1.2"/><circle cx="27.4" cy="6.3" r="1.2"/>${bar(36, 4.9, 66, 2.8)}<rect x="19" y="13" width="28" height="6.5" style="fill:url(#rc-hatch)"/>${bar(53, 13, 30, 2.5)}${bar(53, 17, 20, 2.5)}<path class="w l" style="stroke-width:3" d="${a}"/><path d="${a}"/>`; },
  c => `<rect class="l" x="20" y="4" width="110" height="31"/>${bar(26, 8, 18, 3)}${bar(94, 8, 9, 2.5)}${bar(107, 8, 9, 2.5)}<rect class="l" x="26" y="14.5" width="${42 + c}" height="15.5"/><path class="l" d="M26 14.5l${42 + c} 15.5m0-15.5l-${42 + c} 15.5"/>${bar(76, 15, 44, 3)}${bar(76, 20.5, 33, 2.5)}<rect x="76" y="25.5" width="20" height="5.5" rx="2.7"/><rect class="l" x="${100 + c}" y="25.5" width="19" height="5.5" rx="2.7"/>${[[20, 4], [130, 4], [20, 35], [130, 35]].map(([x, y]) => `<rect class="w l" x="${x - 2}" y="${y - 2}" width="4" height="4"/>`).join('')}`,
  c => cube(-34 - c * 4),
];

/* ---- a strip of paper that leans, bends and rips. All sizes are before scaling, measured up from the blade ---- */
const node = name => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', name); return g; }, f1 = v => v.toFixed(1);
class Strip {
  constructor(host) {
    this.g = node('strip'); this.g.innerHTML = '<path class="shade" transform="translate(6 3)"/><path class="paper"/><g></g>'; host.append(this.g); [this.shade, this.paper, this.ink] = this.g.children;
    this.segs = []; this.len = this.to = this.speed = this.v = this.tug = 0; this.held = false;
    this.lean = new Spring(0, .62, .25, .0014); this.bend = new Spring(0, .95, .24, .000012); this.rip = new Spring(0, .17, 1, .003);
  }
  add(h, art, low) { const s = node('seg'); s.innerHTML = `${low ? `<path class="low" d="M3.5-.8V${h + .8}M${W - 3.5}-.8V${h + .8}"/>` : ''}<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${art}</svg>`; this.ink.append(s); this.segs.push({ s, h, o: this.to }); this.to += h; }
  angle(s) { return this.lean.v + this.bend.v * s; }
  at(s) { const a = this.lean.v + this.bend.v * s / 2; return [s * sin(a), -s * cos(a)]; }
  /* it turns about the point the rip has reached: from the stretched corner at 0 to the far one at 1 */
  shift() { const p = (this.lean.v < 0 ? -1 : 1) * (this.rip.v - .5) * W; return [p * (1 - cos(this.lean.v)), -p * sin(this.lean.v)]; }
  get tail() { return TAIL * min(1, this.len / 12); }
  top() { const [x, y] = this.at(this.len + this.tail), [a, b] = this.shift(); return [x + a, -y - b]; }
  step(dt) {
    const gap = this.to - this.len, was = this.len; this.speed += ((gap > 0 ? 165 : 0) - this.speed) * (1 - exp(-dt * 26)); this.len = min(this.to, was + this.speed * dt); this.v = (this.len - was) / dt;
    const landed = gap > 0 && this.len === this.to; if (landed) { this.speed = 0; this.bend.s += .0016 * min(1, this.len / 120); }
    this.bend.to = .00058 * min(1, this.len / 170); this.bend.step(dt); if (!this.held) { this.lean.to = this.tug; this.lean.step(dt); } this.rip.step(dt);
    if (landed) this.done?.(); return this.len < this.to || !this.lean.still || !this.bend.still || !this.rip.still;
  }
  draw(loose) {
    const all = this.len + this.tail, n = max(1, ceil(all / 13)), L = [], R = [], edge = s => { const a = this.angle(s), [x, y] = this.at(s), c = cos(a), q = sin(a); return Array.from({ length: 31 }, (_, i) => { const k = (i / 30 - .5) * W, up = i % 2 ? 4 : 0; return `${f1(x + c * k + q * up)} ${f1(y + q * k - c * up)}`; }); };
    for (let i = 1; i < n; i++) { const s = all * i / n, a = this.angle(s), [x, y] = this.at(s), c = cos(a) * W / 2, q = sin(a) * W / 2; L.push(`${f1(x - c)} ${f1(y - q)}`); R.push(`${f1(x + c)} ${f1(y + q)}`); }
    const d = this.len > .5 ? 'M' + [...edge(all), ...R.reverse(), ...edge(loose ? 0 : lerp(-9, 0, cl(this.rip.v * 7))).reverse(), ...L].join('L') + 'Z' : ''; this.paper.setAttribute('d', d); this.shade.setAttribute('d', d);
    for (const g of this.segs) { const m = all - g.o - g.h / 2, on = m + g.h / 2 > 0, [x, y] = this.at(m); g.s.style.display = on ? '' : 'none'; if (on) g.s.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${(this.angle(m) * 180 / PI).toFixed(2)}) translate(${-W / 2} ${-g.h / 2})`); }
    if (!loose) { const [x, y] = this.shift(); this.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); }
  }
}

/* ---- the printer ---- */
const box = document.getElementById('receipt'), $ = s => box.querySelector(s), win = $('.rc-win'), svg = $('.rc-svg'), feed = $('.feed'), old = $('.loose'), who = $('.who'), blade = $('.rc-bar');
const jobs = [...box.querySelectorAll('.rc-jobs button')], cut = $('.tear'), used = $('.rc-cap .n'), left = $('.rc-read b'), spin = $('.spin'), disc = $('.disc'), rings = $('.rings'), tail = $('.tail'), caret = Kit.caret(who);
let strip = new Strip(feed), falling = [], five = 0, week = 0, windows = 0, big = false, turn = 0, drawn = 0, S = 1, bw = 0, y0 = 0, roof = 0, size = .5, h = FLOOR, vh = 0, look = 0, on = false, touched = false, knows = false, hints = 0, timer = 0;
const roll = new Spring(1, .5, .7, .001), drop = new Spring(0, .5, .55, .05), sq = new Spring(0, .3, .34, .002), loop = Kit.loop(frame), later = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
const say = Kit.say($('.say'), {
  start: 'Pick a task. The longer the strip, the more it used.',
  job: 'Editing a document at max used 25% of this 5-hour window.',
  max: 'At max effort, the same job takes 4x the paper or more.',
  medium: 'Back to medium effort.',
  cut: 'It stopped partway, at the 5-hour limit. Tear it off.',
  full: 'The 5-hour limit is used up. Tear it off to skip five hours.',
  torn: 'Five hours later: a fresh strip, but a thinner roll.',
  none: 'There’s nothing to tear off yet. Pick a task first.',
  out: 'The week is used up. A new roll comes when it resets.',
  week: 'A new week, and a full roll.',
});
/* each task's button is shaped like the thing it makes: a page, a browser window, a selected frame, a solid block */
const INK = 'stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"', LOOK = [
  (w, h) => `<path ${INK} fill="#fff" d="M5 1H${w - 14}L${w - 1} 14V${h - 5}a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4Z"/><path ${INK} fill="var(--sky)" d="M${w - 14} 1V10a4 4 0 0 0 4 4H${w - 1}Z"/><path stroke="var(--mark)" stroke-width="2.500" stroke-linecap="round" d="M10 ${h - 15}H${w - 14}M10 ${h - 9}H${w * .6}"/>`,
  (w, h) => `<rect ${INK} fill="var(--lime)" x="1" y="1" width="${w - 2}" height="${h - 2}" rx="9"/><path fill="var(--ink)" d="M1 15V10a9 9 0 0 1 9-9H${w - 10}a9 9 0 0 1 9 9V15Z"/><g fill="#fff"><circle cx="11" cy="8" r="2.300"/><circle cx="19" cy="8" r="2.300"/><circle cx="27" cy="8" r="2.300"/><rect x="35" y="5.700" width="${w - 47}" height="4.600" rx="2.300" opacity=".45"/></g>`,
  (w, h) => `<rect ${INK} fill="var(--pink)" x="5" y="5" width="${w - 10}" height="${h - 10}"/>${[[5, 5], [w / 2, 5], [w - 5, 5], [5, h - 5], [w / 2, h - 5], [w - 5, h - 5], [5, h / 2], [w - 5, h / 2]].map(([x, y]) => `<rect ${INK} fill="#fff" x="${x - 4}" y="${y - 4}" width="8" height="8"/>`).join('')}`,
  (w, h) => `<path ${INK} fill="#7A96FA" d="M1 11L11 1H${w - 1}L${w - 11} 11Z"/><path ${INK} fill="var(--deep,#2140B4)" d="M${w - 11} 11L${w - 1} 1V${h - 11}L${w - 11} ${h - 1}Z"/><path ${INK} fill="var(--cobalt)" d="M1 11H${w - 11}V${h - 1}H1Z"/>`,
];
const shape = () => jobs.forEach((b, i) => { const w = b.clientWidth, h = b.clientHeight, k = w + 'x' + h; if (b.k === k || !w) return; b.k = k; b.firstElementChild.setAttribute('viewBox', `0 0 ${w} ${h}`); b.firstElementChild.innerHTML = LOOK[i](w, h); });
SoftHardware.Switch($('.rc-max'), { onchange(v) { big = v; say(v ? 'max' : 'medium'); } });

function print(i, quiet) {
  const [name, n] = JOBS[i], want = n * (big ? MAX : 1), room = FIVE - five, rest = WEEK - week, got = min(want, room, rest);
  if (rest <= 0) return say('out'); if (room <= 0) return say('full'); clearTimeout(timer); strip.tug = 0; strip.rip.to = 0;
  if (!strip.segs.length) { const [a, b] = STARTS[windows++ % STARTS.length]; strip.add(HEAD, `<text x="75" y="21.5">${clock(a, b)}–${clock(a + 5, b)}</text><path class="l" stroke-dasharray="3 4" d="M10 28.5H140"/>`, rest / WEEK < .2); strip.done = hint; }
  for (let c = 0; c * n < got; c++) { const m = min(n, got - c * n); strip.add(m * U, ART[i](c), (rest - c * n) / WEEK < .2); }
  five += got; week += got; look = .5;
  if (!quiet) { if (week >= WEEK) say('out'); else if (got < want) say('cut'); else if (five >= FIVE) say('full'); else say('job', `${name}${big ? ' at max' : ''} used ${round(want / FIVE * 100)}% of this 5-hour window.`); }
  read(); go();
}
function read() {
  used.textContent = `${round(five / FIVE * 100)}%`; left.textContent = `${round((1 - week / WEEK) * 100)}% left`; roll.to = 1 - week / WEEK;
  const none = !strip.segs.length; jobs.forEach(b => b.setAttribute('aria-disabled', five >= FIVE || week >= WEEK)); cut.setAttribute('aria-disabled', none); blade.classList.toggle('none', none);
}
/* The strip comes away and drops behind the printer. The next one can start printing at once.
   Tearing by hand presses the "5 hours later" key too, because they are the same thing. */
function tear(by) {
  const s = strip; if (!s.segs.length) return say('none'); clearTimeout(timer);
  const [x, y] = by === 'hand' ? s.shift() : [0, 0], f = { s, x, y, r: 0, vx: 0, vy: 0, vr: 0, by }; s.to = s.len; s.done = null; s.held = by === 'hand'; s.g.setAttribute('class', 'strip off'); s.g.removeAttribute('transform'); old.append(s.g); falling.push(f);
  if (by !== 'hand') { s.tug = min(.3, 20 / max(1, s.len)); s.rip.to = 1.08; }
  if (by !== 'key') { knows = true; cut.classList.add('hit'); setTimeout(() => cut.classList.remove('hit'), 260); }
  strip = new Strip(feed); five = 0; vh = max(vh, 90); read(); say(week < WEEK ? 'torn' : 'out');
  if (calm()) { old.replaceChildren(); falling = []; } go(); return f;
}
function fresh() { if (strip.segs.length) tear('key'); week = 0; read(); say('week'); if (!calm()) drop.s = -900; go(); }

/* a small tug that opens a rip at the corner, until someone has torn a strip by hand */
function hint() { if (knows || hints > 2 || !on) return; later(620, () => { const s = strip; if (s.held || s.len < s.to || !s.segs.length) return; hints++; s.tug = min(.2, 13 / s.len); s.rip.to = .46; go(); timer = setTimeout(() => { s.tug = 0; s.rip.to = 0; go(); }, 300); }); }

/* pull it sideways and it leans with you, ripping along the blade as it goes. A tap tears it off too. A swipe up or down still scrolls the page */
let p = null;
const RIP = 46, onStrip = e => e.target.closest('.strip:not(.off)');
svg.addEventListener('pointerdown', e => {
  if (p || e.button || !onStrip(e)) return; const b = win.getBoundingClientRect(); svg.setPointerCapture(e.pointerId); clearTimeout(timer); strip.tug = 0;
  p = { id: e.pointerId, x: e.clientX, y: e.clientY, reach: max(46, (y0 - (e.clientY - b.top)) / S), a: strip.lean.v, t: performance.now(), track: [[performance.now(), e.clientX, e.clientY]] };
  if (!calm()) { strip.held = true; svg.classList.add('held'); go(); }
});
svg.addEventListener('pointermove', e => {
  if (!p || e.pointerId !== p.id) return; const dx = (e.clientX - p.x) / S, dy = (e.clientY - p.y) / S; p.far = max(p.far || 0, hypot(dx, dy) * S); p.track.push([performance.now(), e.clientX, e.clientY]); if (p.track.length > 6) p.track.shift(); if (calm()) return;
  if (p.off) { p.off.x = p.ox + dx; p.off.y = p.oy + dy; }
  else { strip.lean.jump(cl(p.a + dx / p.reach, -.5, .5)); strip.rip.jump(cl((abs(dx) - 5) / (RIP - 5))); if (abs(dx) >= RIP || dy < -RIP) { const f = p.off = tear('hand'); p.ox = f.x - dx; p.oy = f.y - dy; } }
  go();
});
const end = e => {
  if (!p || e.pointerId !== p.id) return; const q = p; p = null; svg.classList.remove('held'); strip.held = false;
  const [t0, x0, y1] = q.track[0], [t1, x2, y2] = q.track.at(-1), t = max(.016, (t1 - t0) / 1000), vx = cl((x2 - x0) / t, -900, 900), vy = cl((y2 - y1) / t, -900, 900);
  if (q.off) Object.assign(q.off, { by: '', vx, vy, vr: cl(vx / 300, -2.4, 2.4) });
  else if (e.type === 'pointerup' && ((q.far || 0) < 6 || strip.rip.v > .55 || (abs(vx) > 420 && strip.rip.v > .08))) { const s = strip, back = s.lean.v < 0; tear('tap'); if (back) s.tug *= -1; }
  else strip.rip.to = 0;
  go();
};
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) svg.addEventListener(k, end);
/* with a mouse, the paper gives a little when you touch it */
svg.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !p && onStrip(e) && !e.relatedTarget?.closest?.('.strip') && strip.len >= strip.to && !calm()) { const b = win.getBoundingClientRect(); strip.lean.s += min(.9, 55 / strip.len) * (e.clientX - b.left > bw / 2 ? -1 : 1); go(); } });
blade.addEventListener('click', () => tear('tap'));

jobs.forEach((b, i) => b.addEventListener('click', () => { touched = true; if (!on) enter(); print(i); })); cut.addEventListener('click', () => tear('key')); $('.new').addEventListener('click', fresh);

function go() {
  if (!calm()) return loop.wake();
  strip.len = strip.to; strip.lean.jump(0); strip.rip.jump(0); strip.bend.jump(.00058 * min(1, strip.len / 170)); [roll, drop, sq].forEach(s => s.jump(s.to)); h = max(FLOOR, strip.top()[1] * S); vh = 0; draw();
}
function frame(dt) {
  let more = strip.step(dt); const top = max(FLOOR, strip.top()[1] * S), run = strip.v * S, tall = 96 * size; turn += strip.v * dt / sqrt(121 + 1560 * roll.v) * .5;
  /* Caret rides the end of the strip. When the paper stops it carries on for a moment, and when the paper goes it falls */
  if (on) { vh -= G * dt; h += vh * dt; if (h <= top) { const hit = run - vh; if (hit > 130) sq.s += min(11, hit * .011); h = top; vh = run; } const lid = roof - tall * .42; if (h > lid && on !== 'in') { h = lid; vh = min(0, vh); } if (h < lid) on = true; }
  [sq, roll, drop].forEach(s => s.step(dt)); look = max(0, look - dt);
  falling = falling.filter(f => {
    const s = f.s; if (f.by === 'hand') { s.bend.step(dt); return true; }
    if (f.by) { s.step(dt); [f.x, f.y] = s.shift(); if (s.rip.v >= 1) { f.by = ''; f.vx = 260 * sign(s.lean.v || 1); f.vy = -210; f.vr = 1.5 * sign(s.lean.v || 1); } return true; }
    s.bend.step(dt); f.vy += G * dt / S; f.x += f.vx * dt / S; f.y += f.vy * dt / S; f.r += f.vr * dt; if (f.y > s.len + 90) { s.g.remove(); return false; } return true;
  });
  draw(); return more || falling.length > 0 || look > 0 || [sq, roll, drop].some(s => !s.still) || (on && (h > top + .5 || abs(vh - run) > 1));
}
function draw() {
  strip.draw(); const [x, up] = strip.top(), tall = 96 * size, air = h > max(FLOOR, up * S) + 1.5, q = cl(sq.v, -.25, .5), room = roof - h, sy = on === 'in' ? 1.12 : min(1 - q, max(.4, room / tall)), tight = on === 'in' ? 0 : cl((1 - room / tall) / .5), printing = strip.v > 1;
  caret.put(bw / 2 + x * S * (air ? .6 : 1), y0 - h, size, strip.angle(strip.len) * 180 / PI * .8);
  caret.pose({ sy, sx: 1 + (1 - sy) * .62, up: max(tight * 1.5, air ? 1.2 : 0, printing ? .7 : 0), ly: air && vh < 0 ? .9 : printing || tight > .1 ? -.9 : 0, lid: tight > .85 ? .5 : printing || air ? 1.2 : 1 });
  for (const { s, x, y, r } of falling) { s.draw(true); s.g.setAttribute('transform', `translate(${f1(bw / 2 + x * S)} ${f1(y0 + y * S)}) scale(${S}) rotate(${(r * 180 / PI).toFixed(2)} 0 ${f1(-s.len / 2)})`); }
  const R = sqrt(121 + 1560 * cl(roll.v)), y = 50 + drop.v * .05; spin.setAttribute('transform', `translate(46 ${f1(y)}) rotate(${(turn * 180 / PI % 360).toFixed(1)})`); disc.setAttribute('r', f1(R));
  tail.setAttribute('d', roll.v > .003 ? `M${f1(46 + R - 1.5)} ${f1(y)}V-4` : '');
  if (abs(R - drawn) > .04) { drawn = R; rings.innerHTML = R > 13 ? [1, 2, 3, 4, 5].map(i => `<circle class="ring" r="${f1(lerp(11, R, i / 6))}"${i === 1 ? ' style="stroke:var(--pink);stroke-width:2.5"' : ''}/>`).join('') + `<path class="ring" d="M${f1(R - 7)} 0H${f1(R - .5)}"/>` : ''; }
}
function fit() {
  shape();
  const st = getComputedStyle(box), px = k => parseFloat(st.getPropertyValue(k)); S = px('--S'); bw = win.clientWidth; const bh = win.clientHeight; y0 = bh - px('--bar') - 4; roof = y0 - px('--cap'); size = S > .8 ? .54 : .5;
  svg.setAttribute('viewBox', `0 0 ${bw} ${bh}`); feed.setAttribute('transform', `translate(${bw / 2} ${y0}) scale(${S})`); go();
}
/* Caret drops in when the printer comes into view, and the first strip prints by itself */
function enter() { on = calm() ? true : 'in'; who.style.opacity = 1; h = roof + 96 * size; vh = 0; go(); if (!touched) later(calm() ? 0 : 560, () => { if (!touched) print(2, true); }); }
say('start', '', true); read(); fit(); new ResizeObserver(fit).observe(win); document.fonts.ready.then(fit);
if (calm()) enter(); else { who.style.opacity = 0; const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); if (!on) enter(); } }, { threshold: .6 }); eye.observe(win); }
})();
