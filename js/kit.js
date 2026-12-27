/* Shared by the set pieces: springs, a frame loop that sleeps, Caret on a spot, and a message line. */
window.Kit = (() => {
const { PI, min, max, abs, ceil } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, p) => a + (b - a) * p;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* A spring set by response (seconds) and damping (1 = no overshoot). It always starts from where it is now. */
class Spring {
  constructor(v, response = .35, damping = 1, eps = .05) { this.v = this.to = v; this.s = 0; this.eps = eps; this.k = (2 * PI / response) ** 2; this.c = 4 * PI * damping / response; }
  step(dt) {
    for (let n = max(1, ceil(dt / .006)), h = dt / n; n--;) { this.s += ((this.to - this.v) * this.k - this.s * this.c) * h; this.v += this.s * h; }
    if (abs(this.to - this.v) < this.eps && abs(this.s) < this.eps * 12) { this.v = this.to; this.s = 0; }
    return this.v;
  }
  jump(v) { this.v = this.to = v; this.s = 0; }
  get still() { return this.v === this.to && !this.s; }
}

/* fn(dt) runs every frame until it returns false, then the loop sleeps until wake() */
const loop = fn => {
  let id = 0, last = 0;
  const f = n => { const dt = min(.032, max(.001, (n - last) / 1000)); last = n; id = fn(dt) === false ? 0 : requestAnimationFrame(f); };
  return { wake() { if (!id) { last = performance.now(); id = requestAnimationFrame(f); } }, stop() { cancelAnimationFrame(id); id = 0; } };
};

/* a set piece as an element: it builds itself, refits when its size changes, and tidies up when removed */
class Piece extends HTMLElement {
  connectedCallback() {
    this.gone = new AbortController(); this.loop = loop(dt => this.frame(dt));
    this.build(); this.fit();
    this.watch = new ResizeObserver(() => this.fit()); this.watch.observe(this);
    document.fonts.ready.then(() => this.isConnected && this.fit());
  }
  disconnectedCallback() { this.gone.abort(); this.loop.stop(); this.watch.disconnect(); clearTimeout(this.timer); }
  $(s) { return this.querySelector(s); }
  on(el, type, fn, opts) { el.addEventListener(type, fn, { ...opts, signal: this.gone.signal }); }
  later(ms, fn) { clearTimeout(this.timer); this.timer = setTimeout(fn, ms); }
  fit() {} frame() { return false; }
}

/* Caret, placed by the feet: x and y in the host's parent, a size and a lean in degrees */
const caret = host => { const c = SoftHardware.Caret(host.appendChild(document.createElement('div'))); return { pose: c.pose, put(x, y, s, r = 0) { host.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s}) translate(-40px,-96px)`; } }; };

/* A message that never moves the page: list holds the longest form of each one, and they all share one cell */
const say = (host, list) => {
  const html = t => t.replace(/5-hour/g, '<span class="nb">5-hour</span>'), live = host.nextElementSibling;
  host.innerHTML = Object.entries(list).map(([k, t]) => `<span data-k="${k}">${html(t)}</span>`).join('');
  return (k, text, quiet) => { for (const s of host.children) { const on = s.dataset.k === k; s.classList.toggle('on', on); if (on) { if (text) s.innerHTML = html(text); if (!quiet) live.textContent = s.textContent; } } };
};
/* start again: a plain icon, shown only once there is something to undo */
const again = fn => { const b = document.createElement('button'); b.className = 'again'; b.type = 'button'; b.setAttribute('aria-label', 'Start again'); b.title = 'Start again'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.200 12a7.800 7.800 0 1 0 2.500-5.700L4.200 8.600M4.200 4v4.600h4.600"/></svg>'; b.onclick = () => { if (!calm()) b.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-360deg)' }], { duration: 480, easing: 'cubic-bezier(.23,1,.32,1)' }); const here = document.activeElement === b; fn(); if (here) b.closest('[role=group]').querySelector('[role=slider]')?.focus({ preventScroll: true }); }; b.show = v => { b.classList.toggle('on', v); b.tabIndex = v ? 0 : -1; b.setAttribute('aria-hidden', !v); }; b.show(false); return b; };
return { cl, lerp, calm, Spring, loop, Piece, caret, say, again };
})();
