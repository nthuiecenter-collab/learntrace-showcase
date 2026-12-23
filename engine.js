/* 展演引擎：畫面上的一切都由時間 t（故事時間）算出來。自動播放推 t、捲動推 t、章節設 t，走的是同一個 render(t)。 */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, p) => a + (b - a) * p;
  const ease = p => (p = clamp(p), p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2), out = p => 1 - Math.pow(1 - clamp(p), 3);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const LEN = 102, PX = 115, TOTAL = 120; // 故事長 102 格，用兩分鐘播完：重點畫面多停幾秒（STORY.holds），其餘平均分
  /** 自動播放往前走一格；走到重點畫面就停在那裡，停完再走 */
  let stay = { t: -1, left: 0 };
  const step = dt => {
    const H = window.STORY.holds, rate = LEN / (TOTAL - H.reduce((n, h) => n + h[1], 0));
    if (stay.t === A.t && stay.left > 0) { stay.left -= dt; if (stay.left > 0) return; dt = -stay.left; stay.left = 0; }
    const to = Math.min(LEN, A.t + dt * rate), h = H.find(x => x[0] > A.t && x[0] <= to);
    if (h) stay = { t: h[0], left: h[1] - (to - h[0]) / rate };
    A.t = h ? h[0] : to;
  };
  const HTML = {}, wait = {};
  window.SNAP = (n, h, sy) => { HTML[n] = { h, sy }; wait[n]?.forEach(f => f()); delete wait[n]; };
  let uiCss = ''; window.UICSS = t => { uiCss = t; };
  const need = n => HTML[n] ? Promise.resolve() : new Promise((ok, bad) => { if (wait[n]) return wait[n].push(ok); wait[n] = [ok]; const s = document.createElement('script'); s.src = `data/${n}.js`; s.onerror = () => { delete wait[n]; s.remove(); bad(new Error(n)); }; document.head.append(s); });

  /** 找畫面裡的元件：'css' 或 'css::文字'（文字前面加 = 是完全相同） */
  function find(root, spec, all) {
    if (typeof spec === 'function') return spec(root);
    const [css, txt] = spec.split('::'), exact = txt?.startsWith('='), want = exact ? txt.slice(1) : txt;
    const hit = $$(css, root).filter(e => { if (want) { const t = e.textContent.replace(/\s+/g, ' ').trim(); if (exact ? t !== want : !t.includes(want)) return false; } return e.getClientRects().length > 0; });
    return all ? hit : hit[0] || null;
  }

  /** 浮在上面的面板原本靠毛玻璃遮住後面的字；這裡沒有毛玻璃，改成不透明 */
  function solid(d, root) { for (const e of $$('*', root)) { const c = d.fr.contentWindow.getComputedStyle(e); if (c.position !== 'fixed') continue; const m = c.backgroundColor.match(/[\d.]+/g)?.map(Number); if (m?.length === 4 && m[3] > .5) e.style.backgroundColor = /^rgba/.test(c.backgroundColor) ? `rgb(${m.slice(0, 3)})` : '#fbfcfe'; } }

  class Dev {
    constructor(id, w, h, kind) {
      Object.assign(this, { id, w, h, lay: new Map(), seq: 0, over: null, cam: { x: 0, y: 0, s: .1, o: 0, r: 0 }, z: { k: 1, x: 0, y: 0 } });
      this.el = document.createElement('div'); this.el.className = 'dev' + (kind ? ' ' + kind : ''); this.el.style.cssText = `width:${w}px;height:${h}px;opacity:0`;
      this.el.innerHTML = `<div class="clip"></div><button class="big" type="button">放大操作</button>`;
      this.fr = document.createElement('iframe'); this.fr.style.cssText = `width:${w}px;height:${h}px`; this.fr.tabIndex = -1; this.fr.title = { T: '老師的畫面', P: '學生的手機', S: '學校的畫面', R: '研究團隊的畫面', G: '學生的 AI 眼鏡（示意）', B: '學生的平板（示意）' }[id];
      $('.clip', this.el).append(this.fr); $('#devs').append(this.el);
      $('.big', this.el).onclick = e => { e.stopPropagation(); A.expand = A.expand === this ? null : this; this.active = !!A.expand; draw(); };
    }
    open() {
      return new Promise(ok => { this.fr.onload = () => { this.doc = this.fr.contentDocument; this.bind(); ok(); };
        this.fr.srcdoc = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><link rel="stylesheet" href="fonts.css"><style>${uiCss}</style><style>
html,body{height:100%;overflow:hidden;background:#ebf0f6}*{scrollbar-width:none}::-webkit-scrollbar{display:none}
*,*::before,*::after{animation:none!important;transition:none!important}
.lay{position:absolute;inset:0;transform:translateZ(0);overflow:hidden;background:var(--bg-page,#ebf0f6)}.scr{position:absolute;inset:0;overflow:auto}
.lay.off{content-visibility:hidden;visibility:hidden;pointer-events:none}
[data-live]{cursor:pointer!important;outline:3px solid #c1914a!important;outline-offset:3px;border-radius:12px}
[data-live=many]{outline-width:2px!important;outline-offset:1px}[data-live]:hover{outline-width:5px!important}
</style></head><body></body></html>`; });
    }
    async layer(n) {
      let L = this.lay.get(n);
      if (!L) { L = { n, used: 0 }; this.lay.set(n, L); L.ready = need(n).then(() => {
        const d = this.doc.createElement('div'); d.className = 'lay off'; d.innerHTML = '<div class="scr"></div>'; const s = d.firstChild; s.innerHTML = HTML[n].h; this.doc.body.append(d);
        Object.assign(L, { el: d, scr: s, top: HTML[n].sy }); s.scrollTop = L.top; $$('[data-st]', s).forEach(e => { e.scrollTop = +e.dataset.st; });
        solid(this, s); window.STORY.onLayer?.(this, L); L.ok = true; }).catch(() => { this.lay.delete(n); }); }
      await L.ready; return this.lay.get(n);
    }
    get(n) { const L = this.lay.get(n); if (!L?.ok) { if (n) this.layer(n).then(() => dirty()); return null; } L.used = ++this.seq; return L; }
    /** 目前該顯示哪一個，跟前一個的淡入比例 */
    show(n, prev, mix) {
      const a = this.get(n), b = prev && mix < 1 ? this.get(prev) : null;
      if (!a) return this.cur ?? null;
      for (const L of this.lay.values()) if (L.ok) { const on = L === a || L === b; if (L.on !== on) { L.el.classList.toggle('off', !on); L.on = on; } }
      a.el.style.zIndex = 2; if (b) { b.el.style.zIndex = 1; b.o = this.id === 'G' ? 1 - mix : 1; b.el.style.opacity = b.o; } const o = b ? mix : 1; if (a.o !== o) { a.el.style.opacity = o; a.o = o; }
      if (this.cur !== a) { this.cur = a; this.trim(); if (A.mode === 'explore') light(); }
      return a;
    }
    trim() { const free = [...this.lay.values()].filter(L => L.ok && !L.on && !A.keep.has(this.id + L.n)).sort((x, y) => x.used - y.used); while (free.length > 6) { const L = free.shift(); L.el.remove(); this.lay.delete(L.n); } }
    /** 元件在舞台上的位置 */
    point(L, spec, ax = .5, ay = .5) {
      const e = L && find(L.scr, spec); if (!e) return null; const r = e.getBoundingClientRect(), c = this.cam, z = this.z;
      return { x: c.x + ((r.left + r.width * ax) * z.k + z.x - this.w / 2) * c.s, y: c.y + ((r.top + r.height * ay) * z.k + z.y - this.h / 2) * c.s, w: r.width * z.k * c.s, h: r.height * z.k * c.s, e };
    }
    bind() {
      const d = this.doc;
      const forward = dy => { if (!this.active) { scrollBy(0, dy); return true; } };
      d.addEventListener('wheel', e => { if (forward(e.deltaY)) e.preventDefault(); }, { passive: false });
      let y0 = 0, y1 = 0; d.addEventListener('touchstart', e => { y0 = y1 = e.touches[0].screenY; }, { passive: true });
      d.addEventListener('touchmove', e => { const y = e.touches[0].screenY; if (forward((y1 - y) * 1.6)) e.preventDefault(); y1 = y; }, { passive: false });
      d.addEventListener('submit', e => e.preventDefault()); d.addEventListener('dragstart', e => e.preventDefault());
      const act = (e, change) => {
        const L = this.cur; if (!L || !L.el.contains(e.target)) return;
        const was = A.mode; explore(); this.active = true; A.awake();
        const w = wires(this, L).find(w => w.e === e.target || w.e.contains(e.target));
        if (w && (change ? w.e.tagName === 'SELECT' : w.e.tagName !== 'SELECT')) { e.preventDefault(); w.go(this, w.e, L); draw(); return; }
        if (change || e.target.closest('input,textarea,select,summary')) return;
        if (was === 'explore') tip(wires(this, L).length ? '金色框的地方可以按' : '這個畫面可以上下捲動看');
      };
      d.addEventListener('click', e => act(e)); d.addEventListener('change', e => { if (e.target.tagName === 'SELECT') act(e, true); });
      d.addEventListener('keydown', e => { if (e.key === 'Escape') { A.expand = null; draw(); } else if (!e.target.closest('input,textarea')) keys(e); });
      d.addEventListener('pointermove', () => A.awake());
    }
  }
  const wires = (dev, L) => (window.STORY.wires || []).filter(w => w[0] === dev.id && w[1].test(L.n)).flatMap(([, , spec, go]) => { const es = find(L.scr, spec, true); return (Array.isArray(es) ? es : es ? [es] : []).filter(e => !e.disabled).map(e => ({ e, go: typeof go === 'string' ? d => { d.over = go; } : go, many: es.length > 4 })); });
  function light() { for (const d of A.devs) { if (!d.doc) continue; $$('[data-live]', d.doc).forEach(e => e.removeAttribute('data-live')); if (A.mode === 'explore' && d.cur && d.cam.o > .5) wires(d, d.cur).forEach(w => w.e.setAttribute('data-live', w.many ? 'many' : '1')); } }

  const A = window.APP = { t: 0, mode: 'explore', devs: [], keep: new Set(), expand: null, LEN, find, $, $$, clamp, lerp, ease, out };
  let last = 0, need1 = true, idle = 0, target = null;
  const dirty = () => { need1 = true; };
  A.dirty = dirty;
  A.awake = () => { idle = performance.now(); document.body.classList.remove('idle'); };
  A.dev = id => A.devs.find(d => d.id === id);
  const at = (tr, t) => { let i = -1; while (i + 1 < tr.length && tr[i + 1][0] <= t + 1e-6) i++; return i; };

  /* 一段一段接的動畫：[開始秒, 目標值, 花幾秒] */
  function glide(tr, t) {
    let v = { ...tr[0][1] };
    for (const [t0, to, d = 1] of tr) { if (t0 > t) break; const p = d ? ease((t - t0) / d) : 1; for (const k in to) v[k] = lerp(v[k], to[k], p); }
    return v;
  }
  function draw() { frame(A.t); }
  function frame(t) {
    const S = window.STORY, tall = A.tall, W = A.sw, H = A.sh;
    for (const d of A.devs) {
      const tr = S.states[d.id], i = at(tr, t), cur = tr[Math.max(i, 0)], prev = i > 0 ? tr[i - 1] : null;
      let c = glide(S.cams(tall)[d.id], t);
      const big = A.expand === d;
      if (big) { const s = Math.min((W - 30) / d.w, (H - 100) / d.h); c = { x: W / 2, y: (H - 76) / 2, s, o: 1, r: 0 }; } else if (A.expand) c.o = 0;
      const seen = c.o > .01; d.cam = c;
      d.el.style.visibility = seen ? 'visible' : 'hidden'; d.el.toggleAttribute('data-on', c.o > .6); d.el.toggleAttribute('data-big', big); $('.big', d.el).textContent = big ? '縮回去' : '放大操作';
      if (!seen) continue;
      const mix = d.over ? 1 : clamp((t - cur[0]) / (cur[2] ?? .35));
      const L = d.show(d.over || cur[1], d.over ? null : prev?.[1], mix);
      /* 局部放大：以元件為中心，四邊不露白 */
      let z = { k: 1, x: 0, y: 0 };
      if (!d.over && !big && L) {
        const F = S.focus.filter(f => f[1] === d.id), lim = q => { q.x = clamp(q.x, d.w * (1 - q.k), 0); q.y = clamp(q.y, d.h * (1 - q.k), 0); return q; };
        for (const f of F) { if (f[0] > t) break; let to = { k: 1, x: 0, y: 0 };
          if (f[2]) { f.memo ??= {}; const LL = d.lay.get(f[4] || S.states[d.id][Math.max(0, at(S.states[d.id], f[0] + .4))][1]); if (!f.memo.r && LL?.ok) { applyScroll(d, LL, f[0] + (f[5] ?? .9)); const e = find(LL.scr, f[2]); if (e) { const r = e.getBoundingClientRect(); f.memo.r = { x: f[6] === 'L' ? r.left + d.w * .5 / f[3] - 34 : r.left + r.width / 2, y: r.top + r.height / 2 }; } } const r = f.memo.r || { x: d.w / 2, y: d.h / 2 }; to = lim({ k: f[3], x: d.w / 2 - r.x * f[3], y: d.h / 2 - r.y * f[3] }); }
          const p = ease((t - f[0]) / (f[5] ?? .9)); z = { k: lerp(z.k, to.k, p), x: lerp(z.x, to.x, p), y: lerp(z.y, to.y, p) }; }
      }
      d.z = z;
      const el = d.el.style; el.opacity = c.o; el.transform = `translate(${c.x - d.w / 2 * c.s}px,${c.y - d.h / 2 * c.s}px) scale(${c.s})${c.r ? ` rotate(${c.r}deg)` : ''}`; el.zIndex = big ? 7 : Math.round(c.zi ?? (d.id === 'P' || d.id === 'B' ? 4 : d.id === 'G' ? 3 : 2));
      d.fr.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.k})`;
      if (L && !d.over && !(A.mode === 'explore' && d.active)) { applyScroll(d, L, t); for (const e of S.effects) if (e[2] === d.id && e[3] === L.n) e[4](L.scr, clamp((t - e[0]) / (e[1] - e[0])), t); }
    }
    captions(S, t); cursor(S, t); fly(S, t); S.scenes(t, A);
    const dark = S.dark(t); $('#night').style.opacity = dark; document.body.classList.toggle('dark', dark > .5);
    $('#road .done').style.strokeDasharray = `${t / LEN} 1`; const ch = at(S.chapters, t); if (A.ch !== ch) { A.ch = ch; $$('#chaps button').forEach((b, i) => b.setAttribute('aria-current', i === ch)); }
  }
  function applyScroll(d, L, t) {
    if (A.mode === 'explore' && d.active) return;
    let y = L.top; for (const [t0, id, n, to, dur = 1] of window.STORY.scrolls) { if (id !== d.id || n !== L.n || t0 > t) continue; const g = typeof to === 'number' ? to : (() => { const e = find(L.scr, to); return e ? Math.max(0, e.getBoundingClientRect().top - d.h * .3 + L.scr.scrollTop) : y; })(); y = lerp(y, g, ease((t - t0) / dur)); }
    if (Math.abs(L.scr.scrollTop - y) > .5) L.scr.scrollTop = y;
  }
  function captions(S, t) {
    S.captions.forEach((c, i) => { let el = c.el; if (!el) { el = c.el = document.createElement('p'); el.className = 'cap'; el.style.margin = 0; el.textContent = c[2]; if (c[3]) el.dataset.night = ''; $('#caps').append(el); }
      const a = out((t - c[0]) / .7), b = clamp((t - c[1] + .3) / .3), o = A.expand ? 0 : a * (1 - b); if (el.o === o && el.tall === A.tall) return; el.o = o; el.tall = A.tall;
      const p = S.capAt(A.tall); el.style.cssText = `margin:0;left:${p.x}px;top:${p.y}px;opacity:${o};transform:translateY(${(1 - a) * 34 - b * 12}px);visibility:${o ? 'visible' : 'hidden'}`; });
  }
  /* 游標：每一筆是「幾秒到達、哪一個裝置、哪個元件、要不要按」 */
  function cursor(S, t) {
    const el = $('#cursor'), C = S.cursor; let i = at(C, t); const hide = () => { el.style.opacity = 0; };
    if (A.mode === 'explore' && !A.scrub) return hide();
    const nx = C[i + 1], pv = C[i]; const go = nx && nx[0] - t < (nx[4] ?? .8) ? nx : null; if (!go && !(pv && t - pv[0] < .75)) return hide();
    const spot = c => { const d = A.dev(c[1]); const n = window.STORY.states[c[1]][Math.max(0, at(S.states[c[1]], c[0] - .02))][1]; const L = d.lay.get(n); return L?.ok ? d.point(L, c[2], c[5] ?? .5, .55) : null; };
    let p, op = 1; if (go) { const b = spot(go); if (!b) return hide(); const q = clamp(1 - (nx[0] - t) / (nx[4] ?? .8)); const near = pv && go[0] - pv[0] < 2.6 && pv[1] === go[1]; const a = near && pv.pos ? pv.pos : { x: b.x + 170, y: b.y + 190 }; if (!near) op = clamp(q * 4); p = { x: lerp(a.x, b.x, ease(q)), y: lerp(a.y, b.y, ease(q)) }; go.pos = b; }
    else { p = pv.pos || spot(pv); if (!p) return hide(); const nextSoon = nx && nx[0] - pv[0] < 2.6 && nx[1] === pv[1]; if (!nextSoon) op = clamp((.75 - (t - pv[0])) / .3); }
    const k = pv && pv[3] !== 0 ? (t - pv[0]) / .5 : 9, r = $('i', el); r.style.opacity = k >= 0 && k < 1 ? 1 - k : 0; r.style.transform = `scale(${.3 + out(k) * .9})`;
    el.className = (go || pv)[1] > '' && 'PB'.includes((go || pv)[1]) ? 'touch' : ''; el.style.opacity = op; el.style.transform = `translate(${p.x}px,${p.y}px) scale(${k >= 0 && k < .3 ? .88 : 1})`;
  }
  function fly(S, t) {
    const el = $('#fly'); const live = A.toss; let f = live ? [live.t, live.t + 1, live.dev || 'P', live.from, 'T', live.to, live.a, live.b, live.img] : S.fly.find(f => t >= f[0] && t < f[1]); const now = live ? performance.now() / 1000 : t;
    if (!f || (live && now > f[1])) { A.toss = null; el.style.opacity = 0; return; }
    const a = A.dev(f[2]).point(A.dev(f[2]).lay.get(f[6]), f[3]), b = A.dev(f[4]).point(A.dev(f[4]).lay.get(f[7]), f[5]); if (!a || !b) { el.style.opacity = 0; return; }
    const im = $('img', el), src = f[8] || 'img/pl/p1.jpg'; if (im.getAttribute('src') !== src) im.src = src;
    const p = clamp((now - f[0]) / (f[1] - f[0])), e = ease(p), k = lerp(.5, b.w / 190, e); el.style.opacity = Math.min(1, p * 8, (1 - p) * 8);
    el.style.transform = `translate(${lerp(a.x, b.x, e) - 95 * k}px,${lerp(a.y, b.y, e) - Math.sin(Math.PI * p) * 120 - 75 * k}px) scale(${k}) rotate(${Math.sin(Math.PI * p) * -9}deg)`; if (live) dirty();
  }

  /* ── 兩種模式 ── */
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>', STOP = '<svg viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
  function paint() { document.body.classList.toggle('playing', A.mode === 'play'); document.body.classList.toggle('explore', A.mode === 'explore'); $('#play').innerHTML = A.mode === 'play' ? STOP + '暫停' : PLAY + (A.t >= LEN - .1 ? '再看一次' : '播放'); }
  function clear() { A.expand = null; A.toss = null; for (const d of A.devs) { d.over = null; d.active = false; } window.STORY.reset?.(); }
  function play() { if (A.t >= LEN - .1) { A.t = 0; scrollTo(0, 0); } clear(); target = null; A.scrub = false; A.mode = 'play'; paint(); light(); A.awake(); draw(); }
  function explore() { if (A.mode === 'explore') return; A.mode = 'explore'; A.scrub = false; target = null; paint(); draw(); light(); }
  function seek(t, keep) { clear(); A.t = clamp(t, 0, LEN); target = null; scrollTo(0, A.t * PX); draw(); if (!keep) light(); }
  Object.assign(A, { play, explore, seek, draw, light });
  let tipT; const tip = A.tip = s => { const e = $('#tip'); e.textContent = s; e.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => e.classList.remove('on'), 2200); };
  const keys = e => {
    if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
    const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (e.key === ' ') { e.preventDefault(); A.mode === 'play' ? explore() : play(); } else if (step) { e.preventDefault(); const C = window.STORY.chapters; const i = clamp((A.ch ?? 0) + step, 0, C.length - 1); seek(step < 0 && A.t - C[A.ch][0] > 2 ? C[A.ch][0] : C[i][0]); }
    else if (e.key === 'Home') seek(0); else if (e.key === 'f') full(); else if (e.key === 'Escape') { A.expand = null; draw(); }
  };
  const full = () => { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const f = d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen; f ? f.call(d.documentElement) : tip('這個瀏覽器不支援全螢幕'); } };
  function size() {
    const w = innerWidth, h = $('#view').clientHeight; A.tall = h / w > 1.1; A.sw = A.tall ? 900 : 1600; A.sh = A.tall ? 1200 : 900; const s = Math.min(w / A.sw, h / A.sh);
    const st = $('#stage').style; st.width = A.sw + 'px'; st.height = A.sh + 'px'; st.transform = `scale(${s}) translate(-50%,-50%)`; document.body.classList.toggle('tall', A.tall); A.scale = s; draw();
  }
  function loop(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (A.mode === 'play') { step(dt); draw(); const y = Math.round(A.t * PX); if (Math.abs(scrollY - y) > 1) { A.ours = y; scrollTo(0, y); } if (A.t >= LEN) { A.mode = 'explore'; paint(); } if (now - idle > 2600) document.body.classList.add('idle'); }
    else if (target !== null) { const d = target - A.t; A.t = Math.abs(d) < .01 ? target : A.t + d * (calm.matches ? 1 : 1 - Math.pow(.0012, dt)); draw(); if (A.t === target) { target = null; A.scrub = false; light(); draw(); paint(); } }
    else if (need1 || A.toss) { need1 = false; draw(); light(); }
    requestAnimationFrame(loop);
  }
  window.BOOT = async () => {
    const S = window.STORY; $('#track').style.height = `calc(${LEN * PX}px + 100vh)`; history.scrollRestoration = 'manual'; scrollTo(0, 0);
    A.devs = [new Dev('T', 1440, 900), new Dev('P', 390, 844, 'phone'), new Dev('S', 1440, 900), new Dev('R', 1440, 900), new Dev('G', 1300, 760, 'glass'), new Dev('B', 600, 820, 'pad')];
    S.chapters.forEach(([t, name]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.style.left = `calc(${t / LEN * 100}% - 12px)`; b.onclick = () => { const go = A.mode === 'play'; seek(t); if (go) play(); A.awake(); }; $('#chaps').append(b); });
    size(); paint(); addEventListener('resize', size);
    await Promise.all(A.devs.map(d => d.open()));
    const jobs = A.devs.flatMap(d => [...new Set(S.states[d.id].map(x => x[1]))].map(n => [d, n])); let n = 0;
    for (const [d, s] of jobs) { A.keep.add(d.id + s); await d.layer(s); n++; $('#loadRing').style.strokeDashoffset = 1 - n / jobs.length; if (n % 3 === 0) await new Promise(r => setTimeout(r)); }
    await Promise.all(['pl/n1', 'pl/t1', 'pl/p1', 'real1', 'real2', 'real3'].map(n => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/${n}.jpg`; })));
    await document.fonts.load('600 60px "Noto Serif TC"', S.captions.map(c => c[2]).join('')); await Promise.all(A.devs.map(d => d.doc.fonts.ready));
    /* 每個畫面先排一次版，播放時切換才不會頓 */
    for (const [d, s] of jobs) { const L = d.lay.get(s); L.el.classList.remove('off'); L.scr.getBoundingClientRect(); L.scr.offsetHeight; await Promise.race([new Promise(r => requestAnimationFrame(r)), new Promise(r => setTimeout(r, 60))]); L.el.classList.add('off'); }
    A.loaded = true; draw(); $('#load p').textContent = '約 2 分鐘，隨時可以停下來自己操作'; $('#go').hidden = $('#look').hidden = false; $('#go').focus();
    const start = f => () => { $('#load').classList.add('off'); f(); };
    $('#go').onclick = start(play); $('#look').onclick = start(() => { seek(S.chapters[1][0] + 4.6); tip('金色框的地方可以按，往下捲看下一段'); });
    $('#play').onclick = () => (A.mode === 'play' ? explore() : play()); $('#full').onclick = full;
    addEventListener('scroll', () => { const y = scrollY; if (A.mode === 'play') { if (Math.abs(y - A.t * PX) > 6) { explore(); } else return; } if (Math.abs(y - A.t * PX) < 2) return; for (const d of A.devs) if (d.over || d.active || A.expand) { clear(); break; } A.scrub = true; target = clamp(y / PX, 0, LEN); }, { passive: true });
    addEventListener('wheel', () => { if (A.mode === 'play') explore(); A.awake(); }, { passive: true }); addEventListener('touchmove', () => { if (A.mode === 'play') explore(); }, { passive: true });
    $('#view').addEventListener('click', e => { if (!e.target.closest('button') && !e.target.closest('#load')) { if (A.mode === 'play') explore(); else { for (const d of A.devs) d.active = false; if (A.expand) { A.expand = null; draw(); } } } });
    addEventListener('keydown', keys); addEventListener('pointermove', () => A.awake()); document.addEventListener('visibilitychange', () => { last = performance.now(); });
    requestAnimationFrame(x => { last = x; loop(x); });
    /* 其餘畫面在背景先載好，之後斷網也不影響 */
    for (const n of window.ALL) { await need(n).catch(() => {}); await new Promise(r => setTimeout(r, 15)); } A.offline = window.ALL.every(n => HTML[n]);
  };
})();
