/* Plugins and skills: slide to turn a generic result into a skilled one.
   The screen is a list of parts. Each has a generic state and a skilled one: the renderer moves its box between the two while its insides change over halfway. All at 300 by 610. */
(() => {
const { Piece, Spring, cl, lerp, calm } = Kit, { cos, sin, PI, abs, round } = Math, px = v => v.toFixed(2) + 'px';
const svg = (d, v = 24, x = '') => `<svg viewBox="0 0 ${v} ${v}" ${x}>${d}</svg>`;
const AI = 'linear-gradient(120deg,#6D5DF6,#B45CF0 55%,#EE6CC0)', CARD = '#fff', none = 'transparent';
const nav = t => ({ c: 'gnav', a: [0, 44, 300, 46, 0], b: [0, -20, 300, 46, 0], ba: '#fff', ca: `<b>${t}</b>${svg('<path d="M4 7h16M4 12h16M4 17h16"/>')}`, t: [0, .4] });
const head = t => ({ c: 'ghead', a: [0, 100, 300, 28, 0], b: [0, 84, 300, 28, 0], ca: `<span>${t}</span>`, t: [0, .45] });
const card = (y, e, n, d, tap) => ({ c: 'gcard' + (tap ? ' tap' : ''), a: [16, y, 268, 64, 14], ba: CARD, ca: `<i>${e}</i><b>${n}</b><span>${d}</span><u>Learn more →</u>` });
const cta = t => ({ c: 'gcta', a: [16, 530, 268, 42, 21], ba: AI, ca: `<mark>${t.split('|')[0]}</mark>${t.split('|')[1]}` });
const into = (o, b, bb, cb, t, c = '') => ({ ...o, c: o.c + ' ' + c, b, bb, cb, t });

/* a fruit stall */
const slice = (rind, pith, flesh, vein, n = 10) => { let d = ''; const g = PI / n * .82; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, P = (r, t) => `${(100 + r * cos(t)).toFixed(1)} ${(100 + r * sin(t)).toFixed(1)}`; d += `<path d="M${P(15, a)}L${P(73, a - g)}A73 73 0 0 1 ${P(73, a + g)}Z"/>`; for (const [r, t] of [[46, -.08], [58, .1], [34, .04]]) d += `<path d="M${P(r, a + t)}L${P(r + 9, a + t * 1.1)}" stroke="${vein}" stroke-width="2.200"/>`; } return `<svg class="art" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="${rind}"/><circle cx="100" cy="100" r="88" fill="${pith}"/><g fill="${flesh}" stroke="${flesh}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${d}</g><circle cx="100" cy="100" r="5" fill="${pith}"/></svg>`; };
const BLOOD = slice('#F0563F', '#FFE9DC', '#C4153F', '#F0708A'), LIME = slice('#4FA83D', '#F1FBDD', '#A6DB57', '#D8F5A6', 9), LEMON = slice('#F5C518', '#FFFBE3', '#FFE05C', '#FFF3B0', 9), GRAPE = slice('#F7A24B', '#FFF0E0', '#FF7D7D', '#FFB9B0', 11);
const citrus = { paper: '#fff', stat: '#5A0A24', home: '#5A0A24', bg: '#FFB8C9', parts: [
  { c: 'fruit', a: [16, 142, 268, 108, 16], b: [28, -34, 388, 388, 194], ba: AI, ca: '<em>🍊</em>', cb: BLOOD, t: [0, .66], early: 1, spin: 40 }, nav('🍊 FreshFruits'), head('Fresh & Juicy! 🍹'),
  { c: 'name', a: [16, 258, 268, 24, 0], b: [20, 308, 262, 104, 0], ca: '<span>Our best sellers</span>', cb: '<b>Blood<br>orange</b>', t: [.12, .75] },
  into(card(292, '🍋', 'Lemon', '₦400 each'), [20, 440, 58, 58, 29], none, LEMON, [.18, .85], 'pick'),
  into(card(364, '🍈', 'Lime', '₦350 each', 1), [88, 440, 58, 58, 29], none, LIME, [.24, .9], 'pick'),
  into(card(436, '🍊', 'Grapefruit', '₦900 each'), [156, 440, 58, 58, 29], none, GRAPE, [.3, .95], 'pick'),
  { c: 'price', a: [300, 440, 70, 58, 0], b: [218, 440, 66, 58, 0], cb: '<b>₦700</b><span>each</span>', t: [.35, .95] },
  into(cta('Shop| Now ✨'), [16, 516, 268, 58, 29], '#8E0F35', 'Add to basket', [.35, .95])] };

class Scene {
  constructor(host, S) {
    this.S = S; host.innerHTML = `<div class="sc gen" aria-hidden="true"><div class="paper"></div>${S.parts.map(p => `<div class="pt ${p.c}"><s class="ba" style="background:${p.ba || none}"></s><s class="bb" style="background:${p.bb || none}"></s><div class="ca">${p.ca || ''}</div><div class="cb">${p.cb || ''}</div></div>`).join('')}<div class="gurl"><span>freshfruits.example</span></div><div class="gstat"><b>9:41</b><i></i></div><div class="isle"></div><div class="home"></div></div>`;
    const $ = s => host.querySelector(s); this.paper = $('.paper'); this.url = $('.gurl'); this.stat = $('.gstat'); this.home = $('.home'); this.paper.style.background = S.bg; this.parts = [...host.querySelectorAll('.pt')].map((e, i) => ({ e, p: S.parts[i], l: [...e.children] }));
  }
  set(v) {
    const S = this.S, sm = p => p * p * (3 - 2 * p), seg = (p, a, b) => cl((p - a) / (b - a)), k = seg(v, .06, .5);
    this.paper.style.opacity = seg(v, .04, .4); this.url.style.transform = `translateY(${px(552 + 70 * sm(seg(v, .1, .6)))})`; this.stat.style.color = k > .45 ? S.stat : '#1D2429'; this.stat.style.backgroundColor = `rgb(255 255 255/${1 - cl(k * 2)})`; this.home.style.backgroundColor = v > .5 ? S.home : '#1D2429';
    for (const { e, p, l } of this.parts) {
      const q = sm(seg(v, .03 + p.t[0] * .94, .03 + p.t[1] * .94)), b = p.b, a = p.a, [x, y, w, h, r] = a.map((n, i) => lerp(n, b[i], q)); e.style.transform = `translate(${px(x)},${px(y)})`; e.style.width = px(w); e.style.height = px(h); e.style.borderRadius = px(r);
      const ea = p.early ? .12 : .45, eb = p.early ? .5 : .75; l[0].style.opacity = 1 - (p.early || (p.bb && p.bb !== none) ? seg(q, .7, .9) : seg(q, .1, .36)); l[1].style.opacity = seg(q, .2, .65); l[2].style.opacity = 1 - seg(q, .08, .38); l[3].style.opacity = seg(q, ea, eb); if (p.spin) l[3].style.transform = `rotate(${((1 - q) * p.spin).toFixed(1)}deg)`; e.style.setProperty('--tap', (1 - seg(q, 0, .3)).toFixed(2));
    }
  }
}

const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500"/></svg>';

customElements.define('skill-shot', class extends Piece {
  build() {
    this.innerHTML = `<div class="ss" role="group" aria-label="The same phone screen from two prompts">
      <div class="ask a"><small>Generic prompt</small><p>Design a landing page for a farm that sells fresh citrus produce.</p></div><div class="ph"><div class="in"></div></div><div class="ask b"><small>With a skill</small><p><b>Use the mobile-native skill.</b> Design a landing page for a farm that sells fresh citrus produce.</p></div>
      <div class="tr" role="slider" tabindex="0" aria-label="Slide from the generic result to the skilled one" aria-valuemin="0" aria-valuemax="100"><i class="fill"></i><em aria-hidden="true">Slide to unlock</em><span>${GO}</span></div></div>`;
    const $ = s => this.$(s); this.box = $('.ss'); this.inn = $('.in'); this.sl = $('.tr'); this.knob = $('.tr span'); this.label = $('.tr em'); this.fill = $('.fill'); this.pic = new Scene(this.inn, citrus);
    this.x = new Spring(0, .3, 1, .0004); this.held = null; const sl = this.sl, at = e => { const r = sl.getBoundingClientRect(); return cl((e.clientX - r.left - this.grab) / (r.width - 56)); };
    this.on(sl, 'pointerdown', e => { if (this.held !== null || e.button) return; const r = sl.getBoundingClientRect(), k = r.left + 28 + this.x.v * (r.width - 56), on = abs(e.clientX - k) < 40; this.held = e.pointerId; sl.setPointerCapture(e.pointerId); this.grab = on ? e.clientX - r.left - this.x.v * (r.width - 56) : 28; this.box.classList.add('held'); if (!on) this.to(at(e)); });
    this.on(sl, 'pointermove', e => { if (e.pointerId === this.held) this.to(at(e), true); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) this.on(sl, k, e => { if (e.pointerId === this.held) { this.held = null; this.box.classList.remove('held'); const v = this.x.to; if (v > .94 || v < .06) this.to(round(v)); } });
    this.on(sl, 'keydown', e => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, PageUp: .25, PageDown: -.25 }[e.key], v = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : d ? cl(this.x.to + d) : null; if (v === null) return; e.preventDefault(); e.stopPropagation(); this.to(v); });
    this.paint();
  }
  to(v, now) { this.box.classList.add('used'); this.x.to = cl(v); if (now || calm()) this.x.jump(cl(v)); if (calm()) this.paint(); else this.loop.wake(); }
  frame(dt) { this.x.step(dt); this.paint(); return !this.x.still; }
  paint() {
    const v = this.x.v, run = this.run || 0; this.pic.set(v); this.knob.style.transform = `translateX(${(v * run).toFixed(1)}px)`; this.fill.style.width = `${(56 + v * run).toFixed(1)}px`; this.label.style.opacity = cl(1 - v * 3.5); this.box.classList.toggle('good_', v > .5);
    const to = round(this.x.to * 100); this.sl.setAttribute('aria-valuenow', to); this.sl.setAttribute('aria-valuetext', to === 0 ? 'Generic prompt' : to === 100 ? 'With a skill' : `${to}% of the way`);
  }
  fit() { const h = this.inn.clientHeight; if (!h) return; this.run = this.sl.clientWidth - 56; this.inn.style.setProperty('--s', (h / 610).toFixed(4)); this.paint(); }
});
})();
