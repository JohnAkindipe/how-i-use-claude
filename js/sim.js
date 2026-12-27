/* Connectors: a chat box in the article that opens a full-screen simulation.
   Each step is one trip between Claude and an app, and nothing moves until the reader asks for the next one.
   Everything on screen is worked out from two numbers: the step, and the seconds since it began. */
(() => {
const { Piece, again, cl, calm } = Kit, { min, max } = Math;
const APPS = { drive: 'Drive', github: 'GitHub', slack: 'Slack', gmail: 'Gmail' }, K = Object.keys(APPS);
const PROMPT = 'Get me ready for Monday’s launch review. What’s done, what’s blocked, and what is the client waiting for?';
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, logo = k => `<img src="img/${k}.svg" alt="" width="20" height="20">`, plate = k => `<span class="plate">${logo(k)}</span>`;
const UP = svg('<path d="M12 20V5M5.500 11L12 4.500 18.500 11"/>'), LEFT = svg('<path d="M20 12H5M11 5.500L4.500 12 11 18.500"/>'), RIGHT = svg('<path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500"/>'), CROSS = svg('<path d="M6 6l12 12M18 6L6 18"/>');

/* app: who Claude talks to. out and back: the words that travel. rows: what the app turns up. facts: what Claude notes down */
const STEPS = [
  { say: 'To answer this, I need four things', got: 'They’re in four different apps, so I’ll go and look.', plan: 1 },
  { app: 'drive', say: 'Asking Drive for the launch plan', out: 'launch plan?', back: 'Friday 16', got: 'The launch is on Friday 16, with five things to finish.', rows: [['Launch date', 'Fri 16'], ['Things to finish', '5']], facts: ['Launch: Friday 16', 'Five things to finish'] },
  { app: 'github', say: 'Asking GitHub how much is finished', out: 'what’s finished?', back: '4 of 5', got: 'Four of the five are finished. The payment fix is still open.', rows: [['Four items', 'finished'], ['Payment fix', 'open', 'odd']], facts: ['Four are finished', 'Payment fix is open'] },
  { app: 'gmail', say: 'Asking Gmail what the client last said', out: 'last message?', back: 'Wednesday?', got: 'The client wants to launch on Wednesday instead.', rows: [['Client: Launch Wednesday?']], facts: ['Client: Wednesday?'] },
  { app: 'slack', say: 'The payment fix is open. Asking Slack why', out: 'why is it open?', back: 'no test keys', got: 'Tobi can’t finish it without the bank’s test keys.', rows: [['Tobi: Waiting for test keys']], facts: ['Tobi needs the keys'] },
  { app: 'gmail', say: 'Did the keys ever arrive? Back to Gmail', out: 'bank’s keys?', back: 'came at 8:12', got: 'They did, at 8:12 this morning.', rows: [['Bank: Your test keys', '8:12']], facts: ['Keys came at 8:12'] },
  { app: 'github', say: 'Is the fix itself ready? Back to GitHub', out: 'fix ready?', back: 'reviewed', got: 'Yes. It’s been checked and can go in on Monday.', rows: [['Payment fix', 'ready']], facts: ['Payment fix is ready'] },
  { pair: ['drive', 'gmail'], say: 'Two of these disagree', got: 'The plan says Friday, the client says Wednesday. The email is newer, so the plan is out of date.', x: 'Friday', op: '≠', y: 'Wednesday' },
  { pair: ['slack', 'gmail'], say: 'Two of these fit together', got: 'Tobi needs the keys, and Gmail has them. Nothing is really blocked. Tobi just hasn’t been told.', x: 'Needs keys', op: '+', y: 'Keys came' },
  { answer: 1 },
  { send: [['drive', 'Wednesday', 'New launch date'], ['slack', 'message', 'Message to Tobi'], ['gmail', 'draft', 'Draft reply']], say: 'Updating all three at once', got: 'All done. The plan says Wednesday and Tobi knows the keys are here. Your reply to the client is a draft, so you can read it before sending.' },
];
const PLAN = ['The launch plan', 'The work itself', 'The last message', 'The team’s chat'];
const WROTE = { drive: ['Launch date', 'Wed 14'], slack: ['You: The keys came at 8:12', ''], gmail: ['Draft: Yes, Wednesday works', ''] };
const LINES = [
  ['<b>Done:</b> four of the five items are finished.', ['drive', 'github']],
  ['<b>Blocked:</b> only the payment fix. It was waiting for the bank’s keys, but they arrived this morning.', ['slack', 'gmail']],
  ['<b>The client is waiting for:</b> a yes to Wednesday. Your plan still says Friday.', ['gmail', 'drive']],
];
/* one trip: the dot leaves, the app lights and looks, the dot comes back, Claude notes it down */
const SLOW = { OUT: [.45, 1.65], FOUND: 2.55, BACK: [3.35, 4.55], END: 5.3, SEND: [.5, 1.9], SENT: 2.2 };
/* where the app cards are too small to show what they find, there is nothing to watch, so the reply sets off almost at once */
const FAST = { OUT: [.15, .95], FOUND: 1.15, BACK: [1.3, 2.1], END: 2.7, SEND: [.15, 1.1], SENT: 1.3 };
const ANSWER = STEPS.findIndex(s => s.answer), LAST = STEPS.length - 1;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, part = (t, [a, b]) => cl((t - a) / (b - a));
const hello = h => h < 5 || h >= 22 ? 'Hello, night owl' : h < 9 ? 'Bright and early' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';

customElements.define('con-sim', class extends Piece {
  build() {
    this.innerHTML = `<p class="note simnote">Press <i class="ak upk">${UP}</i><span class="sr">the send button</span> to start a simulation showing how Claude <span class="nb">co-ordinates</span> a task across several apps with connectors. Step through it with <span class="nb"><i class="ak">${LEFT}</i><span class="sr">left</span> and <i class="ak">${RIGHT}</i><span class="sr">right</span>.</span></p>
    <div class="intro"><p class="greet">${hello(new Date().getHours())}</p><div class="cmp"><p>${PROMPT}</p><div><span class="plus" aria-hidden="true">+</span><span class="mod">Opus 5.5 <i>Medium</i></span><button class="up" aria-label="Send and open the simulation">${UP}</button></div></div><p class="conn"><i>Connected to</i> ${K.map(plate).join('')}<span class="sr">Drive, GitHub, Slack and Gmail</span></p></div>
    <dialog class="sim" aria-label="Simulation: Claude working across four apps"><div class="fr">
      <header><b>Simulation</b><span class="count"></span><button class="x" aria-label="Close the simulation">${CROSS}</button></header>
      <div class="board"><svg class="wires" aria-hidden="true">${K.map(k => `<path class="wire" data-k="${k}"/>`).join('')}${K.map(k => `<path class="trail" data-k="${k}"/>`).join('')}<path class="wire" data-k="you"/><path class="trail" data-k="you"/>${K.map(k => `<g class="dot" data-k="${k}"><circle r="17" opacity=".18"/><circle r="7.500"/></g>`).join('')}<g class="dot" data-k="you"><circle r="17" opacity=".18"/><circle r="7.500"/></g></svg>
        <div class="hub"><h4></h4><div class="notes"></div></div>
        ${K.map(k => `<section class="app ${k}" aria-label="${APPS[k]}"><h4>${plate(k)}<b>${APPS[k]}</b><em></em></h4><div class="rows"></div></section>`).join('')}
        ${[...K, 'you'].map(k => `<span class="tag" data-k="${k}" aria-hidden="true"></span>`).join('')}</div>
      <div class="chat"><div class="log" aria-live="polite" tabindex="-1"><p class="me">${PROMPT}</p><ol class="think">${STEPS.map((s, i) => s.answer || s.send ? '' : `<li data-i="${i}"><b>${s.say}</b><span>${s.got}</span></li>`).join('')}</ol>
        <div class="ans"><p class="sum">Worked across 4 apps, 6 trips</p><h4>You can launch on Wednesday, if the payment fix goes in on Monday.</h4>${LINES.map((l, i) => `<button class="ln" data-l="${i}" aria-pressed="false">${l[0]}<span class="src">${l[1].map(logo).join('')}</span></button>`).join('')}<p>Shall I update the plan, tell Tobi about the keys and draft a reply to the client?</p><div class="yn"><button class="yes">${svg('<path d="M4.500 12.500l5 5L19.500 7"/>')}Yes, do it</button><button class="no">Not now</button></div></div>
        <p class="me b">Yes, do it</p><p class="me n">Not now</p><p class="nope">No problem. Nothing was changed.</p><ol class="think b"><li data-i="${LAST}"><b>${STEPS[LAST].say}</b><span>${STEPS[LAST].got}</span></li></ol></div></div>
      <footer role="group" aria-label="Steps"><button class="bk" aria-label="Previous step">${LEFT}</button><div class="bar" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</div><button class="fw" aria-label="Next step">${RIGHT}</button></footer>
    </div></dialog>`;
    const $ = s => this.$(s), all = s => [...this.querySelectorAll(s)], by = s => Object.fromEntries(all(s).map(e => [e.dataset.k, e]));
    this.dlg = $('dialog'); this.fr = $('.fr'); this.board = $('.board'); this.hub = $('.hub'); this.log = $('.log'); this.app = Object.fromEntries(K.map(k => [k, $('.app.' + k)])); this.wire = by('.wire'); this.trail = by('.trail'); this.dot = by('.dot'); this.tag = by('.tag'); this.len = {};
    this.items = all('.think li'); this.lines = all('.ln'); this.dots = all('.bar i'); this.fw = $('.fw'); this.key = again(() => { this.said = ''; this.go(0); this.fw.focus(); }); $('footer').append(this.key);
    this.i = 0; this.t = 0; this.said = ''; this.pick = -1;
    this.on($('.up'), 'click', () => this.open()); this.on($('.x'), 'click', () => this.dlg.close()); this.on(this.dlg, 'close', () => { this.loop.stop(); document.documentElement.classList.remove('simopen'); $('.up').focus({ preventScroll: true }); });
    this.on(this.fw, 'click', () => this.next()); this.on($('.bk'), 'click', () => this.back());
    this.on(this.dlg, 'keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); } if (e.key === 'ArrowLeft') { e.preventDefault(); this.back(); } });
    this.on($('.yes'), 'click', () => { this.said = 'yes'; this.go(LAST); this.log.focus({ preventScroll: true }); }); this.on($('.no'), 'click', () => { this.said = 'no'; this.pick = -1; this.paint(); this.end(); this.log.focus({ preventScroll: true }); });
    this.lines.forEach((b, i) => this.on(b, 'click', () => { this.pick = this.pick === i ? -1 : i; this.paint(); }));
    this.on(this.log, 'scroll', () => this.i === ANSWER && this.fw.setAttribute('aria-disabled', !this.more)); this.on(this.log, 'scrollend', () => this.i === ANSWER && this.fw.setAttribute('aria-disabled', !this.more));
    this.size = new ResizeObserver(() => this.dlg.open && this.lay()); this.size.observe(this.fr); this.size.observe(this.hub); this.size.observe(this.board);
  }
  disconnectedCallback() { super.disconnectedCallback(); this.size.disconnect(); }
  open() { this.$('.intro').classList.add('seen'); document.documentElement.classList.add('simopen'); this.dlg.showModal(); this.said = ''; this.lay(); this.go(0); this.fw.focus({ preventScroll: true }); }
  get pace() { return this.fr.classList.contains('rich') ? SLOW : FAST; }
  dur(s) { const p = this.pace; return s.app ? p.END : s.send ? p.SENT + .8 : s.pair ? 1.6 : 1.2; }
  get stop() { return this.i === LAST || this.i === ANSWER; }
  get more() { return this.i === ANSWER && !this.said && this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight > 12; }
  /* on a small screen the answer is longer than the space, so Next first shows the rest of it */
  next() { if (this.more) this.log.scrollTo({ top: this.log.scrollHeight, behavior: calm() ? 'instant' : 'smooth' }); else if (!this.stop) this.go(this.i + 1); }
  back() { if (this.i === ANSWER && this.said === 'no') { this.said = ''; this.paint(); return; } if (this.i > 0) this.go(this.i - 1); }
  go(i) { this.i = i; if (i < LAST) this.said = ''; this.pick = -1; this.t = calm() ? this.dur(STEPS[i]) : 0; this.paint(); this.end(); if (!calm()) this.loop.wake(); }
  frame(dt) { const d = this.dur(STEPS[this.i]); this.t = min(d, this.t + dt); this.paint(); return this.dlg.open && this.t < d; }
  /* keep the newest words of the chat in view */
  end() { requestAnimationFrame(() => { const g = this.log, a = this.i === ANSWER && !this.said ? this.$('.ans') : this.items.find(l => l.classList.contains('now')), y = a ? a.getBoundingClientRect().top - g.getBoundingClientRect().top + g.scrollTop : 0, full = g.scrollHeight <= g.clientHeight + 1; g.scrollTo({ top: full ? 0 : a && (a.offsetHeight + 34 > g.clientHeight || this.fr.classList.contains('stack')) ? y - 8 : g.scrollHeight, behavior: calm() ? 'instant' : 'smooth' }); }); }

  /* the arrangement follows the shape of the screen */
  lay() {
    const w = this.fr.clientWidth, h = this.fr.clientHeight, C = this.fr.classList, cols = w >= 900 || (w > h * 1.15 && w >= 540); C.toggle('cols', cols); C.toggle('stack', !cols);
    const bw = this.board.clientWidth, bh = this.board.clientHeight, side = cols || w >= 620; C.toggle('side', side); C.toggle('top', !side); C.toggle('rich', side && bw >= 560 && (cols ? h : bh) >= 520); C.toggle('squat', h < 480); C.toggle('tall', h >= 700); C.toggle('big', w >= 1500 && h >= 860);
    this.shape(); this.paint();
  }
  shape() {
    const o = this.board.getBoundingClientRect(), z = o.width / this.board.clientWidth || 1, R = e => { const r = e.getBoundingClientRect(); return { x: (r.left - o.left) / z, y: (r.top - o.top) / z, w: r.width / z, h: r.height / z }; }, H = R(this.hub), side = this.fr.classList.contains('side'); if (!o.width) return;
    K.forEach((k, i) => { const A = R(this.app[k]), f = (i + 1) / 5; let d;
      if (side) { const a = [H.x + H.w, H.y + H.h * f], b = [A.x, A.y + A.h / 2], q = (b[0] - a[0]) * .55; d = `M${a} C${a[0] + q} ${a[1]} ${b[0] - q} ${b[1]} ${b}`; }
      else { const a = [H.x + H.w * f, H.y], b = [A.x + A.w / 2, A.y + A.h], q = (a[1] - b[1]) * .55; d = `M${a} C${a[0]} ${a[1] - q} ${b[0]} ${b[1] + q} ${b}`; }
      this.set(k, d); });
    this.gap = H.x > 40 && this.fr.classList.contains('cols'); this.set('you', this.gap ? `M0 ${H.y + H.h / 2} H${H.x}` : 'M0 0');
  }
  set(k, d) { this.wire[k].setAttribute('d', d); this.trail[k].setAttribute('d', d); const L = this.len[k] = this.trail[k].getTotalLength() || 1; this.trail[k].style.strokeDasharray = `${L} ${L}`; }

  /* p: how far along, from Claude's end (from > to runs towards Claude) */
  run(k, p, back, words, ink) {
    const T = this.trail[k], D = this.dot[k], G = this.tag[k], L = this.len[k], on = p > 0 && p < 1 && (k !== 'you' || this.gap), e = ease(cl(p));
    T.style.opacity = ink; T.style.strokeDashoffset = back ? -L * (1 - e) : L * (1 - e); D.style.opacity = on ? 1 : 0; G.classList.toggle('on', on && !!words); if (!on) return;
    const q = T.getPointAtLength(L * (back ? 1 - e : e)); D.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
    if (words) { if (G.textContent !== words) { G.textContent = words; G.w = G.offsetWidth; } const W = this.board.clientWidth; G.style.transform = `translate(${cl(this.fr.classList.contains('side') ? q.x - G.w / 2 : q.x + 16 + G.w > W - 6 ? q.x - 16 - G.w : q.x + 16, 6, W - G.w - 6).toFixed(1)}px,${(this.fr.classList.contains('side') ? q.y - 46 : q.y - 15).toFixed(1)}px)`; }
  }
  html(el, s) { if (el.s_ !== s) { el.s_ = s; el.innerHTML = s; } }
  paint() {
    const { i, t } = this, { OUT, FOUND, BACK, END, SEND, SENT } = this.pace, s = STEPS[i], C = this.fr.classList, P = this.pick >= 0 ? LINES[this.pick] : null, no = this.said === 'no', yes = i === LAST;
    C.toggle('fin', i === ANSWER); C.toggle('yes_', yes); C.toggle('no_', no); C.toggle('done', no || yes && t >= this.dur(s));
    this.html(this.$('.count'), `Step ${i + 1} of ${STEPS.length}`); this.dots.forEach((d, j) => d.className = j < i ? 'past' : j === i ? 'now' : '');
    this.fw.setAttribute('aria-disabled', this.stop && !this.more); this.$('.bk').setAttribute('aria-disabled', i === 0); this.key.show(no || yes);
    /* the thinking: what Claude is doing, then what came of it */
    const heard = s.app ? BACK[1] : s.send ? SENT : .5; this.items.forEach(l => { const j = +l.dataset.i; l.className = j < i ? 'was got' : j === i ? 'now' + (t >= heard ? ' got' : '') : 'off'; });
    this.lines.forEach((b, j) => b.setAttribute('aria-pressed', this.pick === j));
    /* the wires */
    for (const k of K) {
      if (P) { this.run(k, P[1].includes(k) ? 1 : 0, false, '', .8); continue; }
      if (s.app === k) { const a = part(t, OUT), b = part(t, BACK); if (t < BACK[0]) this.run(k, a, false, s.out, 1); else this.run(k, b, true, s.back, b < 1 ? 1 : 1 - .55 * part(t, [BACK[1], END])); }
      else if (s.send && s.send.some(x => x[0] === k)) { const p = part(t, SEND); this.run(k, p, false, C.contains('top') ? '' : s.send.find(x => x[0] === k)[1], p < 1 ? 1 : .45); }
      else if (s.pair?.includes(k)) this.run(k, part(t, [0, 1]) || .001, true, '', .8), this.dot[k].style.opacity = 0;
      else this.run(k, 0, false, '', 0);
    }
    { const p = i === 0 || i === ANSWER ? part(t, [.05, 1]) : 0; this.run('you', p, i === ANSWER, i === 0 ? 'your question' : 'the answer', p ? p < 1 ? 1 : .45 : 0); }
    /* the apps: dark until a request lands, lit until the reply has been read */
    for (const k of K) {
      const el = this.app[k], here = s.app === k, look = here && t >= OUT[1] && t < FOUND, wrote = yes && t >= SEND[1] && s.send.some(x => x[0] === k), lit = P ? P[1].includes(k) : here && t >= OUT[1] - .08 && t < BACK[1] + .45 && !(calm()) || here && calm() || !!s.pair?.includes(k) || wrote;
      el.classList.toggle('lit', !!lit); el.classList.toggle('seek', look); const w = look ? 'Looking' : here && t >= FOUND && t < BACK[1] ? 'Found it' : wrote ? { drive: 'Updated', slack: 'Sent', gmail: 'Saved' }[k] : ''; const em = el.querySelector('em'); if (w && em.textContent !== w) em.textContent = w; em.classList.toggle('on', !!w);
      const R = []; STEPS.forEach((q, j) => { if (q.app === k && (j < i || j === i && t >= FOUND)) q.rows.forEach(r => R.push([...r, j === i || s.pair])); }); if (wrote) { if (k === 'drive') R[0] = [...WROTE.drive, 'put', 1]; else R.push([...WROTE[k], 'put', 1]); } if (k === 'github' && R.length > 2) { R.splice(1, 1); }
      this.html(el.querySelector('.rows'), R.map(r => { const c = r.length === 4 ? r[2] : r.length === 3 && r[2] === 'odd' ? 'odd' : '', hit = r.at(-1) ? 'hit' : ''; return `<p class="${c} ${hit}">${r[0]}${r[1] && r[1] !== true && typeof r[1] === 'string' ? `<span>${r[1]}</span>` : ''}</p>`; }).join('') + (look ? '<u></u>' : ''));
    }
    /* Claude's notes */
    const chip = (k, x, c = '') => `<li class="${c}">${logo(k)}<span>${x}</span></li>`; let head = 'What I know so far', body;
    if (s.plan) { head = 'What I need'; body = '<ul>' + PLAN.map(x => `<li class="todo"><span>${x}</span></li>`).join('') + '</ul>'; }
    else if (s.pair) body = `<ul class="pair ${s.op === '≠' ? 'odd' : 'fit'}">${chip(s.pair[0], s.x)}<b>${s.op}</b>${chip(s.pair[1], s.y)}</ul>`, head = s.op === '≠' ? 'These two disagree' : 'These two fit together';
    else if (s.send) body = '<ul>' + s.send.map(x => chip(x[0], x[2], t >= SEND[1] ? 'ok' : '')).join('') + '</ul>', head = t >= SEND[1] ? 'All three updated' : 'Sending three updates';
    else { const F = []; STEPS.forEach((q, j) => { if (q.app && (j < i || j === i && t >= BACK[1])) q.facts.forEach(f => F.push(chip(q.app, f, j === i ? 'fresh' : ''))); }); const n = C.contains('squat') ? 4 : C.contains('top') ? (this.fr.clientHeight < 700 ? 3 : 4) : this.fr.clientHeight < 560 ? 6 : 9; body = F.length ? '<ul>' + F.slice(-n).join('') + '</ul>' : '<p>Nothing yet</p>'; }
    this.html(this.hub.querySelector('h4'), head); this.html(this.hub.querySelector('.notes'), body);
  }
});
})();
