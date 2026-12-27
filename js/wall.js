/* Push the wall: more room, a bigger project. The far end breaks out of the page column. */
(() => {
const { Spring, loop, say, again, cl, lerp, calm } = Kit, { C, quad, chair, sharp, css, R, pusher, pushing } = Art, { min, max, abs, round, exp, log, PI, cos, sin } = Math;
const ASKS = ['“Make this button bigger.”', '“Design the page it sits on.”', '“Redesign the website.”', '“Automate the orders, emails and stock.”', '“Email customers across ten cities about the launch.”'];
const VIEW = [[0, 0, 200, 150], [0, -106, 340, 612], [0, -104, 1330, 850], [0, 20, 2860, 1800], [0, -60, 9400, 5300]];   /* centre and size of what the room shows at each step */
const TALL = [60, -140, 5900, 5200], TALLCITY = [[-1350, -1900], [0, -2200], [1350, -1900], [-2110, -680], [2110, -680], [-2110, 540], [2110, 540], [-1350, 1760], [0, 2060], [1350, 1760]];
const CITY = [[-2900, -1500], [-1150, -1900], [900, -1850], [2750, -1450], [-3150, 250], [3200, 350], [-2500, 1750], [-700, 1950], [1250, 1900], [2900, 1800]].map(([x, y]) => [x * 1.17, y]);
const box = (g, x, y, w, h, r, c) => quad(g, R(x, y, w, h, r, c));
function shop(g, z) {
  box(g, -620, -480, 1240, 750, 46, C.hill);
  [[-560, C.yellow], [-366, C.pink], [200, C.sky], [394, C.lime]].forEach(([x, c], i) => { box(g, x, -400, 166, 590, 18, C.white); if (z < .05) return; box(g, x + 14, -384, 138, 150, 12, c); for (let k = 0; k < 6; k++) { box(g, x + 14, -214 + k * 62, i % 2 ? 138 : 64, 44, 8, k % 3 === i % 3 ? c : C.shell); if (!(i % 2)) box(g, x + 88, -214 + k * 62, 64, 44, 8, C.shell); } });
}
function page(g) {
  box(g, -150, -400, 300, 590, 20, C.white); box(g, -130, -380, 260, 208, 14, C.sky); const s = chair(-.6, 0, -268, 62); s.order.forEach(i => quad(g, s.q[i]));
  box(g, -130, -150, 170, 18, 8, C.ink); box(g, -130, -120, 230, 9, 4, C.track); box(g, -130, -103, 190, 9, 4, C.track); box(g, -130, -76, 66, 20, 8, C.ink); box(g, -130, 62, 124, 96, 12, C.shell); box(g, 6, 62, 124, 96, 12, C.shell);
}
function works(g) {
  box(g, -1370, -830, 2740, 1700, 90, C.yellow); g.strokeStyle = css(C.ink); g.lineWidth = 12; g.lineCap = 'round'; g.setLineDash([4, 34]); g.beginPath(); g.moveTo(-640, -300); g.lineTo(-800, -300); g.moveTo(-640, 120); g.lineTo(-800, 260); g.moveTo(640, -300); g.lineTo(800, -300); g.moveTo(640, 120); g.lineTo(800, 260); g.moveTo(0, 290); g.lineTo(0, 440); g.stroke(); g.setLineDash([]);
  box(g, -1230, -480, 400, 270, 26, C.white); g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-1200, -450); g.lineTo(-1030, -320); g.lineTo(-860, -450); g.stroke();                  /* emails */
  box(g, -1230, 110, 400, 330, 26, C.ink); [90, 140, 110, 190, 230].forEach((h, i) => box(g, -1185 + i * 66, 400 - h, 44, h, 8, C.lime));                                                              /* sales */
  [[850, -250, C.pink], [1040, -250, C.sky], [945, -430, C.white]].forEach(([x, y, c]) => { box(g, x, y, 170, 165, 14, c); box(g, x + 66, y, 38, 70, 0, C.ink); });                                      /* stock */
  box(g, 840, 130, 400, 300, 26, C.white); for (let i = 0; i < 4; i++) { box(g, 876, 170 + i * 60, 34, 34, 10, C.green); box(g, 936, 178 + i * 60, 150 + (i * 53) % 110, 18, 8, C.track); }               /* orders */
  box(g, -210, 480, 270, 210, 24, C.cobalt); box(g, 70, 540, 130, 150, 34, C.cobalt); box(g, 100, 562, 74, 56, 14, C.sky); box(g, -160, 640, 96, 96, 48, C.ink); box(g, 70, 640, 96, 96, 48, C.ink);        /* delivery */
}
function world(g, CITY) {
  g.strokeStyle = '#fff'; g.lineWidth = 40; g.setLineDash([6, 90]); g.lineCap = 'round'; g.beginPath(); CITY.forEach(([x, y]) => { g.moveTo(0, 20); g.lineTo(x, y); }); g.stroke(); g.setLineDash([]);
  CITY.forEach(([x, y], i) => { box(g, x - 620, y - 330, 1240, 700, 180, C.hill); [[-430, 330, C.white], [-210, 470, C.pink], [30, 260, C.yellow], [240, 400, C.green]].forEach(([dx, h, c], k) => { h = 200 + (h + i * 90 + k * 40) % 330; box(g, x + dx, y + 230 - h, 180, h, 26, c); for (let n = 0; n < 2; n++) box(g, x + dx + 36 + n * 66, y + 270 - h, 42, 60, 8, k === 3 ? C.lime : C.ink); }); });
  /* the email has arrived in every city */
  g.lineWidth = 40; g.lineJoin = 'round'; g.strokeStyle = css(C.ink); CITY.forEach(([x, y]) => { const a = x + 330, b = y - 520; box(g, a - 26, b - 26, 512, 352, 66, C.pink); box(g, a, b, 460, 300, 44, C.white); g.beginPath(); g.moveTo(a + 60, b + 70); g.lineTo(a + 230, b + 185); g.lineTo(a + 400, b + 70); g.stroke(); });
}
customElements.define('push-wall', class extends HTMLElement {
  connectedCallback() { if (this.box) return; this.loop = loop(dt => this.frame(dt)); this.build(); this.fit(); new ResizeObserver(() => this.fit()).observe(this); document.fonts.ready.then(() => this.fit()); }
  $(s) { return this.querySelector(s); }
  on(el, type, fn) { el.addEventListener(type, fn); }
  build() {
    this.innerHTML = `<div class="sh-console cw-shell" role="group" aria-label="Push the wall to take on more"><div class="cw"><canvas aria-hidden="true"></canvas><span class="hintme" aria-hidden="true">Push me</span><div class="cw-wall" role="slider" tabindex="0" aria-label="Size of the project" aria-valuemin="1" aria-valuemax="5"><i></i></div></div><div class="cw-foot"><p class="say ask" aria-hidden="true"></p><p class="sr" aria-live="polite"></p></div></div>`;
    const $ = s => this.$(s); this.box = $('.cw'); this.cv = $('canvas'); this.wall = $('.cw-wall'); this.hint = $('.hintme'); this.shell = $('.cw-shell'); this.key = again(() => { this.out.to = this.fall.to = 0; this.p.to = 0; this.mark(); this.go(); }); $('.cw-foot').append(this.key);
    this.p = new Spring(0, .55, 1, .0006); this.out = new Spring(0, .5, .62, .002); this.fall = new Spring(0, .5, 1, .003); this.push = new Spring(0, .26, 1, .01); this.hop = 0; this.vh = 0; this.now = -1; this.used = false;
    this.say = say($('.ask'), Object.fromEntries(ASKS.map((a, i) => [i, a]))); let d = null;
    this.on(this.wall, 'pointerdown', e => { if (d || e.button || this.out.to) return; this.wall.setPointerCapture(e.pointerId); d = { id: e.pointerId, x: e.clientX, p: this.p.v }; this.p.jump(this.p.v); this.held = true; this.push.to = 1; this.go(); });
    this.on(this.wall, 'pointermove', e => { if (!d || e.pointerId !== d.id || this.out.to) return; const v = cl(d.p + (e.clientX - d.x) / this.span); if (v !== this.p.v) this.used = true; this.push.to = v > this.p.v ? 1 : v < this.p.v ? 0 : this.push.to; this.p.jump(v); this.mark(); this.go(); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) this.on(this.wall, k, e => { if (!d || e.pointerId !== d.id) return; d = null; this.held = false; this.push.to = 0; this.go(); });
    this.on(this.wall, 'keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -9, End: 9 }[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); this.used = true; if (this.out.to && k < 0) { this.out.to = 0; this.fall.to = 0; } this.p.to = cl(round(this.p.to * 4) + k, 0, 4) / 4; this.mark(); this.go(); });
  }
  /* past the end, the wall gives way */
  mark() {
    const v = this.p.to; if (v > .975 && !this.out.to) { this.out.to = this.fall.to = 1; this.p.to = 1; this.held = false; this.push.to = 0; this.vh = 520; }
    const i = round(v * 4); this.key.show(v > .02); this.wall.style.pointerEvents = this.out.to ? 'none' : ''; if (i === this.now) return; this.now = i; this.say(String(i), null, !this.used); this.wall.setAttribute('aria-valuenow', i + 1); this.wall.setAttribute('aria-valuetext', ASKS[i]);
  }
  fit() {
    /* at the end the room fills its own panel, never more: the page margin around it stays */
    const b = this.box.getBoundingClientRect(), c = this.shell.getBoundingClientRect(), wide = document.documentElement.clientWidth >= 700; this.W = b.width; this.H = b.height; this.bleed = { l: b.left - c.left, r: c.right - b.right, t: b.top - c.top, b: c.bottom - b.bottom };
    const m = this.bleed; Object.assign(this.cv.style, { left: -m.l + 'px', top: -m.t + 'px', width: c.width + 'px', height: c.height + 'px' }); this.min = wide ? 250 : 132; this.span = this.W - this.min; this.size = wide ? .74 : .52; this.mark(); this.go();
  }
  go() { if (calm()) { for (const s of [this.p, this.out, this.fall, this.push]) s.jump(s.to); this.hop = this.vh = 0; this.draw(); } else this.loop.wake(); }
  frame(dt) { const s = [this.p, this.out, this.fall, this.push]; s.forEach(k => k.step(dt)); if (!this.held) this.push.to = !this.p.still && this.p.to > this.p.v ? 1 : 0; if (this.hop || this.vh) { this.vh -= 1900 * dt; this.hop += this.vh * dt; if (this.hop <= 0) { this.hop = 0; this.vh = 0; } } this.draw(); return s.some(k => !k.still) || this.hop > 0; }
  draw() {
    const { g, w, h } = sharp(this.cv), m = this.bleed, p = this.p.v, o = this.out.v, edge = this.min + this.span * p, x0 = m.l * (1 - o), y0 = m.t * (1 - o), x1 = m.l + edge + m.r * o, y1 = m.t + this.H + m.b * o, rw = x1 - x0, rh = y1 - y0, vh = rh - m.b * o;
    g.beginPath(); g.roundRect ? g.roundRect(x0, y0, rw, rh, lerp(14, 26, cl(o))) : g.rect(x0, y0, rw, rh); g.fillStyle = css(C.pink); g.fill(); g.save(); g.clip();
    const k = p * 4, a = min(3, Math.floor(k)), f = k - a, e = f * f * (3 - 2 * f), V = i => i === 4 && this.W < 500 ? TALL : VIEW[i], A = V(a), B = V(a + 1), z = i => log(min(rw / V(i)[2], vh / V(i)[3])), s = exp(lerp(z(a), z(a + 1), e)), r = B[2] / A[2], c = (r ** e - 1) / (r - 1);
    g.translate(x0 + rw / 2, y0 + vh / 2); g.scale(s, s); g.translate(-lerp(A[0], B[0], c), -lerp(A[1], B[1], c));
    if (k > 2.6) world(g, this.W < 500 ? TALLCITY : CITY); if (k > 1.5) works(g); if (k > .5) shop(g, s); if (k > .02) page(g);
    if (s > .04) { const s1 = min((this.min + this.span * .25) / VIEW[1][2], this.H / VIEW[1][3]), bs = k < 1 ? lerp(.55, 1, cl(k)) * 1.3 * s1 / s : 1.3; g.scale(bs, bs); box(g, -76, -26, 152, 56, 16, C.deep); box(g, -76, -30, 152, 54, 16, C.cobalt); g.fillStyle = '#fff'; g.font = '600 25px "Instrument Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Buy now', 0, -2); }
    g.restore(); const t = cl(this.push.v), fx = m.l + edge - 7, fy = m.t + this.H - 1;
    if (o > .02) pusher(g, fx - 34 * this.size - (this.W < 500 ? 0 : 6), fy, this.size, { cheer: cl(o * 1.4), hop: this.hop, lx: -.4, lid: 1.1 }); else pushing(g, fx, fy, this.size, edge, t, { lx: 1 - t });
    this.wall.style.transform = `translateX(${edge.toFixed(1)}px) skewX(${(-this.fall.v * 9).toFixed(1)}deg) scaleY(${max(0, 1 - this.fall.v).toFixed(3)})`; this.wall.style.opacity = cl((1 - this.fall.v) * 12);
    this.hint.style.cssText = `left:${edge + 18}px;top:${this.H / 2 - 11}px;opacity:${this.used ? 0 : 1}`;
  }
});
})();
