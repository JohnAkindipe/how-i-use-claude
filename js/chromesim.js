/* Claude in Chrome: send a prompt, watch the work happen in a browser, then open the answers and check it yourself.
   Two windows sit on one desktop. Only one thing moves at a time, and the reader can pause, skip ahead or switch window. */
(() => {
const { Piece, cl, lerp, calm } = Kit, { dusk, room, phones, blender, shoe } = ChromeArt, { min, max, round } = Math;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, N = v => '₦' + v.toLocaleString('en');
const I = {
  up: '<path d="M12 20V5M5.500 11L12 4.500 18.500 11"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', go: '<path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500"/>', tick: '<path d="M4.500 12.500l5 5L19.500 7"/>',
  chat: '<path d="M4 6.500a2.500 2.500 0 0 1 2.500-2.500h11A2.500 2.500 0 0 1 20 6.500v8a2.500 2.500 0 0 1-2.500 2.500H11l-5 4v-4a2 2 0 0 1-2-2z"/>', web: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
  back: '<path d="M4.200 12a7.800 7.800 0 1 0 2.500-5.700L4.200 8.600M4.200 4v4.600h4.600"/>', stop: '<path d="M8.500 6v12M15.500 6v12"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', skip: '<path d="M5 6v12l8.500-6zM18 6v12"/>', down: '<path d="M6 9.500l6 6 6-6"/>', find: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',
  cart: '<path d="M3 4.500h2.500l2.200 11h10l2-7.500H6.500"/><circle cx="9.500" cy="19.500" r="1.300"/><circle cx="16.500" cy="19.500" r="1.300"/>', fork: '<path d="M7 3.500v6a2.500 2.500 0 0 0 5 0v-6M9.500 12v8.500M16.500 20.500v-17c-3 2-3 8 0 9.500"/>', bin: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>', plus: '<path d="M12 6v12M6 12h12"/>', less: '<path d="M6 12h12"/>',
};
const ASK = 'Book a table for two this Friday evening. Somewhere good for grilled food, under ₦20,000 each. Then find me good deals on headphones, a blender and running shoes, and put them in my cart. I’ll check out myself.';
const REST = [['ember', 'Ember House', 4.9, 45000], ['social', 'Suya Social', 4.8, 18000], ['kofo', 'Mama Kofo’s', 4.7, 15000], ['yard', 'Grill Yard', 3.9, 9000]];
const TIMES = { social: [['6:00'], ['6:45'], ['7:30'], ['8:15']], kofo: [['6:00'], ['6:45', 1], ['7:30', 1], ['8:15', 1]] };
const FIND = {
  headphones: [['Hush One', 39000, 4.7, phones('#7C93B2')], ['Boomer Lite', 12500, 2.3, phones('#C98467')], ['Studio Nine', 58000, 4.8, phones('#3A413D')], ['Echo Band', 34000, 3.4, phones('#D6BE8F')]],
  blender: [['Mini Mix', 11000, 2.9, blender('#A9B3AE', '#E8B878')], ['ProBlend', 64000, 4.8, blender('#3A413D', '#A9BF86')], ['Swirl 600', 28000, 4.6, blender('#C47F73', '#E9B3BD')], ['Whirl 400', 27000, 3.2, blender('#7C93B2', '#B9A9D6')]],
  'running shoes': [['Dash', 19000, 2.6, shoe('#A9B3AE')], ['Stride 4', 52000, 4.7, shoe('#C98467')], ['Cloudline', 78000, 4.8, shoe('#3A413D')], ['Pacer', 49000, 3.3, shoe('#D6BE8F')]],
};
const PICK = [
  { q: 'headphones', at: 0, bad: 1, name: 'Hush One', what: 'Headphones', was: 39000, now: 31500, art: phones('#7C93B2'), why: 'Same pair, cheaper seller' },
  { q: 'blender', at: 2, bad: 0, name: 'Swirl 600', what: 'Blender', was: 28000, now: 23500, art: blender('#C47F73', '#E9B3BD'), why: '₦4,500 coupon' },
  { q: 'running shoes', at: 1, bad: 0, name: 'Stride 4', what: 'Running shoes', was: 52000, now: 36400, art: shoe('#8FA893'), why: '30% off in sage' },
];
const HUES = [['Clay', '#C98467', 52000], ['Slate', '#5E6F82', 52000], ['Sage', '#8FA893', 36400]];
const HOW = {
  table: ['Ember House has the best rating, but it’s ₦45,000 each.', 'Suya Social has nothing free on Friday evening.', 'Mama Kofo’s has the next best rating, it’s ₦15,000 each, and 7:30 was free.'],
  cart: ['Hush One headphones: another seller has the same pair for ₦7,500 less.', 'Swirl 600 blender: there was a ₦4,500 coupon on the page.', 'Stride 4 shoes: the sage pair is 30% off, and it’s the same shoe.', 'I skipped the cheapest ones, because their ratings were poor.'],
};
const STAR = '<svg class="k-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/></svg>';
const SHOE = shoe('#C98467'), hello = h => h < 5 || h >= 22 ? 'Hello, night owl' : h < 9 ? 'Bright and early' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';

/* the pages of the two sites. Each one is written out in full for the moment it shows */
const on = (c, x) => c ? x : '';
const T = {
  list: ({ no = [], look } = {}) => `<div class="t-top"><b>Tabletop</b><span>${svg(I.find)}Grills, Friday, 2 people</span></div><div class="t-list">${REST.map(([k, name, r, p]) => `<div class="t-card ${on(no.includes(k), 'no')}" data-k="${k}">${room(k)}<div><b>${name}</b><p><span data-r class="${on(look === k + 'r', 'look')}">${STAR}${r}</span></p><p><span data-p class="${on(look === k + 'p', 'look')}">${N(p)} each</span></p></div></div>`).join('')}</div>`,
  place: (k, { pick, look } = {}) => { const [, name, r, p] = REST.find(x => x[0] === k), free = TIMES[k].some(t => t[1]); return `<div class="t-page"><div class="t-hero">${room(k)}</div><div class="t-body"><h5>${name}</h5><p class="t-meta"><span>${STAR}${r}</span><span>${N(p)} each</span></p><p class="t-day">Friday, for two</p><div class="t-times ${on(look, 'look')}">${TIMES[k].map(([t, ok]) => `<span data-t="${t}" class="${on(!ok, 'full')} ${on(pick === t, 'on')}">${t}</span>`).join('')}</div><div class="k-cta ${on(!free, 'off')}" data-k="reserve">${free ? 'Reserve' : 'Fully booked'}</div></div></div>`; },
  ticket: () => `<div class="t-done"><div class="t-ticket">${room('kofo')}<div class="t-in"><p class="t-ok">${svg(I.tick)}Table booked</p><h5>Mama Kofo’s</h5><dl><div><dt>Day</dt><dd>Friday</dd></div><div><dt>Time</dt><dd>7:30 pm</dd></div><div><dt>Table</dt><dd>For two</dd></div></dl><p class="t-ref">Booking MK0730. Free to cancel until Thursday.</p></div></div></div>`,
};
const M = {
  top: (q, c, typing) => `<div class="m-top"><b>Marketday</b><span class="m-q ${on(typing, 'typing')}">${svg(I.find)}<i>${q}</i></span><span class="m-cart" data-k="cart">${svg(I.cart)}<em class="${on(c, 'on')}">${c}</em></span></div>`,
  home: () => `<div class="m-home"><h5>Good things,<br>marked down.</h5><div>${PICK.map(p => p.art).join('')}</div></div>`,
  list: (q, { no, look } = {}) => `<div class="m-list">${FIND[q].map(([name, p, r, art], i) => `<div class="m-card ${on(no === i, 'no')}" data-i="${i}"><div class="m-pic">${art}</div><b>${name}</b><p><span data-p>${N(p)}</span><span data-r class="${on(look === i, 'look')}">${STAR}${r}</span></p></div>`).join('')}</div>`,
  item: (i, { o = 0, added } = {}) => { const p = PICK[i], now = i === 2 ? HUES[o][2] : o ? p.now : p.was, extra = [`<p class="m-lab">Sold by</p><div class="m-opts"><span class="${on(!o, 'on')}" data-o="0"><b>Marketday</b><i>${N(39000)}</i></span><span class="${on(o, 'on')}" data-o="1"><b>SoundHut</b><i>${N(31500)}</i></span></div>`, `<div class="m-coupon ${on(o, 'on')}" data-o="1"><u>${svg(I.tick)}</u><span>Use the ₦4,500 coupon</span></div>`, `<p class="m-lab">Colour: <span class="m-hue">${HUES[o][0]}</span></p><div class="m-hues">${HUES.map(([, h], j) => `<span data-o="${j}" class="${on(j === o, 'on')}" style="--h:${h}"></span>`).join('')}</div>`][i];
    return `<div class="m-item"><div class="m-big">${i === 2 ? SHOE.replace(/data-c fill="[^"]*"/, `data-c style="fill:${HUES[o][1]}"`) : p.art}</div><div class="m-buy"><h5>${p.name}</h5><p class="m-price ${on(now < p.was, 'cut')}"><b>${N(now)}</b><s>${now < p.was ? N(p.was) : ''}</s></p>${extra}<div class="k-cta ${on(added, 'was')}" data-k="add">${added ? 'Added' : 'Add to cart'}</div></div></div>`; },
};
const bag = C => {
  const now = C.reduce((s, i) => s + i.now * i.n, 0), was = C.reduce((s, i) => s + i.was * i.n, 0), k = C.reduce((s, i) => s + i.n, 0);
  return M.top('', k).replace('m-q', 'm-q bare') + `<div class="b"><h5>Your cart</h5>${C.length ? `<ul>${C.map((i, j) => `<li><div class="m-pic">${i.art}</div><div class="b-t"><b>${i.name}</b><span>${i.why}</span></div><p><b>${N(i.now * i.n)}</b><s>${N(i.was * i.n)}</s></p><div class="b-n"><button type="button" data-d="-1" data-j="${j}" aria-label="${i.n > 1 ? 'One fewer' : 'Remove'} ${i.name}">${svg(i.n > 1 ? I.less : I.bin)}</button><span>${i.n}</span><button type="button" data-d="1" data-j="${j}" aria-label="One more ${i.name}">${svg(I.plus)}</button></div></li>`).join('')}</ul><div class="b-sum"><p><span>Total</span><b>${N(now)}</b></p><p class="b-save"><span>You save</span><b>${N(was - now)}</b></p><button type="button" class="k-cta" data-pay>Check out</button><p class="b-end" role="status"></p></div>` : '<p class="b-none">Nothing in your cart.</p>'}</div>`;
};

/* The whole run, written once as a timeline: what is on screen from each moment (keys), where the pointer goes (moves),
   when it presses, what flies to the cart, and the chapters on the progress bar. Any moment can be drawn from these alone */
const FILM = (() => {
  const keys = [], moves = [], taps = [], flies = [], parts = []; let t = 0, n = 0, S = { front: 'chat', open: false, tab: 'food', tabs: 1, food: { id: 0, html: '' }, shop: { id: 0, html: '' }, url: { food: 'tabletop.example', shop: 'marketday.example' }, load: false, head: 'Opening Chrome', think: [[], []] };
  const set = p => { S = { ...S, ...p }; keys.push({ t, S }); }, wait = d => { t += d; }, part = name => parts.push({ t, name });
  const show = html => set({ [S.tab]: { id: S[S.tab].id, html } }), load = (url, html) => { set({ load: true }); wait(170); set({ load: false, url: { ...S.url, [S.tab]: url }, [S.tab]: { id: ++n, html } }); wait(240); };
  const go = (sel, fx = .6, fy = .6, d = 500) => { moves.push({ t, d, sel, fx, fy, tab: S.tab, page: S[S.tab] }); wait(d + 60); }, tap = () => { taps.push({ t, d: 170, sel: moves.at(-1).sel }); wait(210); };
  const note = (i, x) => set({ think: S.think.map((l, j) => j === i ? [...l, x] : l) });

  part('The prompt'); set({}); wait(1900);
  part('Finding a table'); set({ front: 'web', open: true, head: 'Working in Chrome' }); wait(560); load('tabletop.example/grills', T.list());
  go('[data-k=ember] [data-r]', .6, .6, 620); show(T.list({ look: 'emberr' })); wait(440); show(T.list()); go('[data-k=ember] [data-p]', .6, .6, 380); show(T.list({ look: 'emberp' })); wait(520); show(T.list({ no: ['ember'] })); wait(120); note(0, HOW.table[0]);
  go('[data-k=social]', .4, .5); tap(); load('tabletop.example/suya-social', T.place('social')); go('.t-times', .12, .6); show(T.place('social', { look: 1 })); go('.t-times', .88, .6, 620); show(T.place('social')); wait(160); note(0, HOW.table[1]);
  const two = { no: ['ember', 'social'] }; load('tabletop.example/grills', T.list(two)); go('[data-k=kofo]', .4, .5); tap(); load('tabletop.example/mama-kofos', T.place('kofo')); go('[data-t="7:30"]'); tap(); show(T.place('kofo', { pick: '7:30' })); wait(240);
  go('[data-k=reserve]', .66); tap(); load('tabletop.example/booked', T.ticket()); note(0, HOW.table[2]); wait(1300);
  set({ tab: 'shop', tabs: 2 }); let q = '', body = M.home(), c = 0; wait(180); load('marketday.example', M.top(q, c) + body); wait(350);
  PICK.forEach((it, i) => {
    part(it.what); const bar = (x, y) => show(M.top(x, c, y) + body); go('.m-q', .3); tap(); for (let k = 0; k <= it.q.length; k++) { bar(it.q.slice(0, k), true); wait(26); } wait(90); q = it.q;
    const list = o => { body = M.list(q, o); return M.top(q, c) + body; }, item = o => { body = M.item(i, o); return M.top(q, c) + body; };
    load('marketday.example/search', list()); go(`[data-i="${it.bad}"] [data-r]`); show(list({ look: it.bad })); wait(460); show(list({ no: it.bad })); wait(100); go(`[data-i="${it.at}"]`, .5, .4); tap(); load('marketday.example/' + it.name.toLowerCase().replace(/ /g, '-'), item());
    let o = 0; for (const j of i === 2 ? [1, 2] : [1]) { go(`[data-o="${j}"]`, i === 1 ? .5 : .6); tap(); o = j; show(item({ o })); wait(340); }
    wait(320); go('[data-k=add]', .68); tap(); show(item({ o, added: 1 })); flies.push({ t, d: 540, i }); wait(520); c++; show(item({ o, added: 1 })); note(1, HOW.cart[i]); wait(260);
  });
  part('The cart'); note(1, HOW.cart[3]); go('.m-cart', .5); tap(); load('marketday.example/cart', bag(PICK.map(p => ({ ...p, n: 1 })))); go('.b-save', .8, .8, 620); wait(1300);
  return { keys, moves, taps, flies, parts, end: t };
})();
const last = (list, t) => { let r = -1; for (let i = 0; i < list.length && list[i].t <= t; i++) r = i; return r; }, ease = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
/* change only what differs, so colours fade and nothing flickers */
const same = (a, b) => a.nodeName === b.nodeName && a.childNodes.length === b.childNodes.length && [...a.childNodes].every((x, i) => x.nodeName === b.childNodes[i].nodeName && (x.nodeType !== 1 || same(x, b.childNodes[i])));
const patch = (a, b) => { if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; } for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value); b.childNodes.forEach((x, i) => patch(a.childNodes[i], x)); };

customElements.define('chrome-sim', class extends Piece {
  build() {
    this.innerHTML = `<p class="note k-note">Press <i class="k-key">${svg(I.up)}</i><span class="k-sr">the send button</span> to send this prompt and watch Claude work in a browser. When it’s finished, open its answers to check the work yourself.</p>
    <div class="k-intro">${dusk('a')}<p class="k-greet">${hello(new Date().getHours())}</p><div class="k-cmp"><p>${ASK}</p><div><span class="k-chip">${svg(I.web)}Chrome</span><button class="k-send" type="button" aria-label="Send the prompt and open the simulation">${svg(I.up)}</button></div></div></div>
    <dialog class="k-sim" aria-label="Simulation: Claude working in a browser"><div class="k-fr">${dusk('b')}
      <header><b>Simulation</b><button class="k-x" type="button" aria-label="Close the simulation">${svg(I.x)}</button></header>
      <div class="k-desk">
        <section class="k-win k-chat" aria-label="Chat with Claude"><h4>Claude</h4><div class="k-log" tabindex="-1"><p class="k-me">${ASK}</p>
          <div class="k-work"><button type="button" class="k-how" aria-expanded="false"><span></span>${svg(I.down)}</button><div class="k-steps"></div></div>
          <div class="k-ans" aria-live="polite"></div></div></section>
        <section class="k-win k-web" aria-label="Browser"><div class="k-tabs" role="tablist"></div><div class="k-url" aria-hidden="true"></div><div class="k-load"><i></i></div><div class="k-pages"></div>
          <div class="k-ptr" aria-hidden="true"><svg viewBox="0 0 30 36"><path d="M4 3v25l6.700-6 4.600 10 5.200-2.300-4.600-9.900 9.100-.8z"/></svg><span>Claude</span></div></section>
      </div>
      <footer role="group" aria-label="Windows and playback"><button class="k-ic" type="button" data-w="chat" aria-label="Chat window" title="Chat">${svg(I.chat)}</button><button class="k-ic" type="button" data-w="web" aria-label="Browser window" title="Browser">${svg(I.web)}</button>
        <div class="k-bar" role="slider" tabindex="0" aria-label="Progress" aria-valuemin="0" aria-valuemax="${round(FILM.end / 1000)}"><div class="k-rail"><i></i>${FILM.parts.slice(1).map(p => `<u style="left:${(p.t / FILM.end * 100).toFixed(2)}%"></u>`).join('')}</div><span class="k-knob"></span><span class="k-lab" aria-hidden="true"></span></div>
        <button class="k-ic k-pp" type="button"></button><button class="k-ic k-sk" type="button" aria-label="Skip to the end" title="Skip to the end">${svg(I.skip)}</button></footer>
    </div></dialog>`;
    const $ = s => this.$(s), on = (s, f) => this.on($(s), 'click', f);
    this.dlg = $('dialog'); this.fr = $('.k-fr'); this.web = $('.k-web'); this.log = $('.k-log'); this.ptr = $('.k-ptr'); this.tabs = $('.k-tabs'); this.pages = $('.k-pages'); this.ans = $('.k-ans'); this.steps = $('.k-steps'); this.how = $('.k-how'); this.pp = $('.k-pp'); this.bar = $('.k-bar'); this.fillbar = $('.k-rail i'); this.knob = $('.k-knob'); this.lab = $('.k-lab');
    this.pages.innerHTML = '<div class="k-page food" data-t="food" role="tabpanel" aria-label="Tabletop"></div><div class="k-page shop" data-t="shop" role="tabpanel" aria-label="Marketday"></div><div class="k-page k-measure" aria-hidden="true"></div>'; this.pg = { food: $('.k-page.food'), shop: $('.k-page.shop') }; this.gauge = $('.k-measure'); this.t = 0;
    on('.k-send', () => this.open()); on('.k-x', () => this.dlg.close()); on('.k-pp', () => this.over ? this.start() : this.hold(!this.held)); on('.k-sk', () => this.over || this.seek(FILM.end));
    this.on(this.dlg, 'close', () => { this.loop.stop(); document.documentElement.classList.remove('k-open'); $('.k-send').focus({ preventScroll: true }); });
    for (const b of this.querySelectorAll('[data-w]')) this.on(b, 'click', () => b.getAttribute('aria-disabled') !== 'true' && this.peekat(b.dataset.w));
    /* the window behind can't take clicks itself, so a click that lands on it brings it forward */
    this.on($('.k-desk'), 'click', e => { const inside = k => { const r = $('.k-' + k).getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }, back = this.at_ === 'web' ? 'chat' : 'web'; if (this.fr.classList.contains('k-wide') && this.fr.classList.contains('opened') && !inside(this.at_) && inside(back)) this.peekat(back); });
    this.on(this.how, 'click', () => this.unfold(this.how.getAttribute('aria-expanded') !== 'true'));
    this.on(this.tabs, 'click', e => { const t = e.target.closest('[data-t]'); if (t && this.over) this.tab(t.dataset.t); });
    this.on(this.tabs, 'keydown', e => { if (this.over && /^Arrow(Left|Right)$/.test(e.key)) { this.tab(this.now === 'food' ? 'shop' : 'food'); this.tabs.querySelector('[aria-selected=true]').focus(); } });
    this.on(this.pages, 'click', e => this.over && this.shopping(e));
    this.on(this.ans, 'click', e => { const c = e.target.closest('[data-go]'); if (c) { c.classList.add('seen'); this.tab(c.dataset.go); this.pg[c.dataset.go].scrollTop = 0; this.peekat('web'); this.tabs.querySelector('[aria-selected=true]').focus({ preventScroll: true }); } });
    /* the progress bar: drag it, tap anywhere on it, or use the arrow keys */
    const at = e => { const r = $('.k-rail').getBoundingClientRect(); this.seek(cl((e.clientX - r.left) / r.width) * FILM.end); }, end = e => { if (e.pointerId !== this.drag) return; this.drag = null; this.bar.classList.remove('held'); if (!this.held && !this.over) this.loop.wake(); };
    this.on(this.bar, 'pointerdown', e => { if (this.drag != null || e.button) return; this.drag = e.pointerId; this.bar.setPointerCapture(e.pointerId); this.bar.classList.add('held'); at(e); }); this.on(this.bar, 'pointermove', e => { if (e.pointerId === this.drag) at(e); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) this.on(this.bar, k, end);
    this.on(this.bar, 'keydown', e => { const d = { ArrowRight: 2e3, ArrowUp: 2e3, ArrowLeft: -2e3, ArrowDown: -2e3, PageUp: 8e3, PageDown: -8e3 }[e.key], v = e.key === 'Home' ? 0 : e.key === 'End' ? FILM.end : d ? cl(this.t + d, 0, FILM.end) : null; if (v === null) return; e.preventDefault(); this.seek(v); });
    this.size = new ResizeObserver(() => this.dlg.open && this.lay()); this.size.observe(this.fr);
  }
  disconnectedCallback() { super.disconnectedCallback(); this.size.disconnect(); }
  lay() { const w = this.fr.clientWidth, h = this.fr.clientHeight; this.fr.classList.toggle('k-wide', w >= 860 && h >= 420); this.fr.classList.toggle('k-squat', h < 480); this.measure(); this.paint(); }

  /* work out, for this screen, where every stop of the pointer is and how far the page has to scroll for it */
  measure() {
    const g = this.gauge, H = this.pages.clientHeight, W = this.pages.clientWidth; if (!H) return; const top = this.pages.offsetTop, z = this.pages.getBoundingClientRect().width / this.pages.offsetWidth || 1; let id = -1, s = 0;
    const box = (el, tall) => { const a = g.getBoundingClientRect(), b = el.getBoundingClientRect(), stuck = el.closest('.m-top'); return { x: (b.left - a.left) / z, y: (b.top - a.top) / z, w: b.width / z, h: b.height / z, stuck }; };
    FILM.moves.forEach((m, i) => { g.className = 'k-page k-measure go ' + m.tab; g.innerHTML = m.page.html; g.scrollTop = 0; if (m.page.id !== id) { id = m.page.id; s = 0; } const b = box(g.querySelector(m.sel)), head = g.querySelector('.m-top')?.offsetHeight || 0; m.s0 = s;
      if (!b.stuck) { if (b.y + b.h - s > H - 14) s = b.y + b.h - H + 24; else if (b.y - s < head + 8) s = b.y - head - 14; s = cl(s, 0, max(0, g.scrollHeight - H)); } m.s1 = s; m.x = b.x + b.w * m.fx; m.y = top + b.y + b.h * m.fy - (b.stuck ? 0 : s); });
    for (const f of FILM.flies) { const m = FILM.moves[last(FILM.moves, f.t)]; g.className = 'k-page k-measure go shop'; g.innerHTML = m.page.html; g.scrollTop = 0; const a = box(g.querySelector('.m-big svg')), c = box(g.querySelector('.m-cart')); Object.assign(f, { x: a.x, y: top + a.y - m.s1, w: a.w, h: a.h, dx: c.x + c.w / 2 - a.x - a.w / 2, dy: c.y + c.h / 2 - a.y + m.s1 - a.h / 2 }); }
    g.classList.remove('go'); g.innerHTML = ''; this.mid = { x: W * .5, y: top + H * .55 };
  }

  open() {
    const from = this.$('.k-intro'), r = from.getBoundingClientRect(), W = innerWidth, H = innerHeight; from.classList.add('seen'); document.documentElement.classList.add('k-open'); this.dlg.showModal(); this.start(); this.lay();
    if (!calm()) this.dlg.animate([{ clipPath: `inset(${max(0, r.top)}px ${W - r.right}px ${max(0, H - r.bottom)}px ${r.left}px round 26px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)' });
    this.log.focus({ preventScroll: true });
  }
  start() { this.hold(false); this.drag = null; this.log.scrollTop = 0; for (const e of this.querySelectorAll('.k-me,.k-work')) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } this.seek(0); }
  hold(v) { this.held = v; this.face(); if (!v) this.loop.wake(); }
  face() { const [i, l] = this.over ? [I.back, 'Start again'] : this.held ? [I.play, 'Play'] : [I.stop, 'Pause']; if (this.pp.title === l) return; this.pp.innerHTML = svg(i); this.pp.setAttribute('aria-label', l); this.pp.title = l; }
  unfold(v) { this.how.setAttribute('aria-expanded', v); this.steps.classList.toggle('on', v); }
  seek(t) { this.peek = null; if (this.over && t < FILM.end) this.held = false; this.t = cl(t, 0, FILM.end); this.paint(); if (!this.over && !this.held && this.drag == null) this.loop.wake(); }
  frame(dt) { if (this.held || this.over || this.drag != null || !this.dlg.open) return false; this.t = min(FILM.end, this.t + dt * 1000); this.paint(); return !this.over; }

  peekat(k) { this.peek = k; this.front(k); }
  front(k) { const run = !this.over; if (this.at_ === k && this.ran === run) return; this.at_ = k; this.ran = run; this.fr.classList.toggle('on-web', k === 'web'); this.fr.classList.toggle('on-chat', k === 'chat'); for (const b of this.querySelectorAll('[data-w]')) b.setAttribute('aria-pressed', b.dataset.w === k); this.web.inert = run || k !== 'web'; this.$('.k-chat').inert = k !== 'chat'; }
  tab(t) { this.now = t; for (const e of this.tabs.children) { const on = e.dataset.t === t; e.setAttribute('aria-selected', on); e.tabIndex = on ? 0 : -1; } for (const k in this.pg) this.pg[k].classList.toggle('on', k === t); this.$('.k-url').textContent = this.url[t]; }
  put(el, page) { if (el.html === page.html) return; const box = document.createElement('div'); box.innerHTML = page.html; if (el.page === page.id && el.childNodes.length === box.childNodes.length && [...el.childNodes].every((x, i) => same(x, box.childNodes[i]))) el.childNodes.forEach((x, i) => patch(x, box.childNodes[i])); else el.replaceChildren(...box.childNodes); el.page = page.id; el.html = page.html; }

  /* draw the moment t */
  paint() {
    const t = this.t, over = t >= FILM.end, S = FILM.keys[max(0, last(FILM.keys, t))].S, C = this.fr.classList;
    this.bar.setAttribute('aria-valuenow', round(t / 1000)); const name = over ? 'The answer' : FILM.parts[max(0, last(FILM.parts, t))].name, f = t / FILM.end; if (this.lab.textContent !== name) { this.lab.textContent = name; this.bar.setAttribute('aria-valuetext', name); } this.fillbar.style.transform = `scaleX(${f.toFixed(4)})`; this.knob.style.left = this.lab.style.left = `${(f * 100).toFixed(2)}%`; this.lab.style.translate = `${(-f * 100).toFixed(1)}% 0`;
    if (over) { if (!this.over) this.finish(S); return; }
    if (this.over || this.S !== S) {
      const fresh = this.over !== false; this.over = false; if (this.S?.front !== S.front) this.peek = null; this.S = S; this.url = S.url; C.remove('fin'); C.toggle('opened', S.open); if (this.ans.innerHTML) this.ans.innerHTML = ''; this.$('[data-w=web]').setAttribute('aria-disabled', !S.open);
      if (this.tabs.childElementCount !== S.tabs || fresh) this.tabs.innerHTML = this.tabhtml(['Tabletop', 'Marketday'].slice(0, S.tabs));
      this.put(this.pg.food, S.food); this.put(this.pg.shop, S.shop); this.tab(S.tab); this.$('.k-load').classList.toggle('go', S.load); this.front(this.peek || S.front); this.face();
      this.how.classList.add('busy'); if (this.how.firstChild.textContent !== S.head) this.how.firstChild.textContent = S.head; this.think(S.think); if (fresh) this.unfold(true);
    }
    const i = last(FILM.moves, t), m = FILM.moves[i], p = m ? calm() ? 1 : ease(cl((t - m.t) / m.d)) : 0, a = FILM.moves[i - 1] || this.mid; let { x, y } = this.mid || { x: 0, y: 0 }; if (m) { x = lerp(a.x, m.x, p); y = lerp(a.y, m.y, p); }
    const page = this.pg[S.tab], s = m && m.tab === S.tab && m.page.id === S[S.tab].id ? lerp(m.s0, m.s1, p) : 0; if (Math.abs(page.scrollTop - s) > .5) page.scrollTop = s;
    this.ptr.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; this.ptr.classList.toggle('left', x > this.web.offsetWidth - 100); this.ptr.classList.toggle('over', y > this.web.offsetHeight - 58);
    const k = FILM.taps[last(FILM.taps, t)], dn = !!k && t < k.t + k.d; if (dn !== this.dn) { this.dn = dn; this.ptr.classList.toggle('dn', dn); this.hit?.classList.remove('hit'); this.hit = dn ? page.querySelector(k.sel) : null; this.hit?.classList.add('hit'); }
    const v = FILM.flies[last(FILM.flies, t)], up = v && t < v.t + v.d && !calm() ? v : null; if (up !== this.up) { this.up = up; this.bird?.remove(); this.bird = null; if (up) { this.bird = document.createElement('div'); this.bird.className = 'k-fly'; this.bird.innerHTML = PICK[up.i].art; this.bird.style.cssText = `left:${up.x}px;top:${up.y}px;width:${up.w}px;height:${up.h}px`; this.web.append(this.bird); } } if (up) { const e = ease((t - up.t) / up.d); this.bird.style.transform = `translate(${(up.dx * e).toFixed(1)}px,${(up.dy * e).toFixed(1)}px) scale(${(1 - .9 * e).toFixed(3)})`; }
  }
  tabhtml(n) { return n.map((x, i) => `<button type="button" role="tab" data-t="${['food', 'shop'][i]}">${svg([I.fork, I.cart][i])}<b>${x}</b></button>`).join(''); }
  think(L) { const h = L.map((l, i) => l.length ? `<h5>${['The table', 'The cart'][i]}</h5><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>` : '').join(''); if (this.th !== h) { this.th = h; this.steps.innerHTML = h; } }

  /* the cart: the reader can change it once Claude has finished */
  shopping(e) {
    const b = e.target.closest('button'); if (!b) return; const pg = this.pg.shop;
    if ('pay' in b.dataset) { pg.querySelector('.b-end').textContent = 'The simulation ends here. Be careful to maintain oversight over financial transactions and other riskier decisions.'; return; }
    const { j, d } = b.dataset; this.cart[j].n = min(9, this.cart[j].n + +d); if (!this.cart[j].n) this.cart.splice(j, 1); const y = pg.scrollTop; pg.innerHTML = bag(this.cart); pg.html = ''; pg.scrollTop = y; (pg.querySelector(`[data-j="${j}"][data-d="${d}"]`) || pg.querySelector('button') || this.tabs.querySelector('[aria-selected=true]')).focus({ preventScroll: true });
  }
  finish(S) {
    this.over = true; this.S = null; this.url = S.url; this.held = false; this.cart = PICK.map(p => ({ ...p, n: 1 })); this.fr.classList.add('fin', 'opened'); this.dn = false; this.ptr.classList.remove('dn'); this.hit = null; this.bird?.remove(); this.bird = this.up = null; this.$('[data-w=web]').removeAttribute('aria-disabled'); this.$('.k-load').classList.remove('go');
    this.put(this.pg.food, S.food); this.pg.shop.html = ''; this.put(this.pg.shop, S.shop); this.tabs.innerHTML = this.tabhtml(['Booking', 'Cart']); this.tab('shop'); this.think(S.think); this.unfold(false); this.how.classList.remove('busy'); this.how.firstChild.textContent = 'Compared 4 restaurants and 12 products'; this.face();
    this.ans.innerHTML = `<p>I booked you a table for two at <b>Mama Kofo’s</b> this Friday at 7:30&nbsp;pm. It’s ₦15,000 each.</p>
      <button type="button" class="k-card" data-go="food"><span class="k-th">${room('kofo')}</span><span><b>Mama Kofo’s</b><i>Friday, 7:30&nbsp;pm, for&nbsp;two</i></span><em>${svg(I.go)}${svg(I.tick)}</em></button>
      <p>I also found deals on all three things you wanted. They come to ₦91,400 instead of ₦119,000, <b>saving you ₦27,600</b>.</p>
      <button type="button" class="k-card" data-go="shop"><span class="k-th k-3">${PICK.map(p => p.art).join('')}</span><span><b>3 things in your cart</b><i>₦91,400, ready to check out</i></span><em>${svg(I.go)}${svg(I.tick)}</em></button>
      <p>I haven’t paid for anything. Open either one to check it.</p>`;
    this.peek = null; this.front('chat'); this.log.scrollTo({ top: 0, behavior: 'instant' }); requestAnimationFrame(() => { const g = this.log, y = this.$('.k-work').offsetTop - g.offsetTop - 10; if (g.scrollHeight > g.clientHeight + 4) g.scrollTo({ top: y, behavior: calm() ? 'instant' : 'smooth' }); }); if (document.activeElement !== this.bar) this.log.focus({ preventScroll: true });
  }
});
})();
