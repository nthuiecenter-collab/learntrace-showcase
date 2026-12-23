(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const ST = ['可使用', '學校開放後可用', '即將推出'], AREA = Object.fromEntries(AREAS.map(a => [a[0], a])), F = FEATS.map(([id, area, name, desc, st, key, rel]) => ({ id, area, name, desc, st, key, rel: rel.split(' ') })), BY = Object.fromEntries(F.map((f, i) => [f.id, Object.assign(f, { i })]));
  const SIZE = { T: [1280, 800], P: [390, 844], G: [1300, 760] }, SAVE = 'lt.map.v1', store = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; } })(); store.seen = store.seen || {};
  const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(store)); } catch { /* 無痕視窗就不記 */ } };

  /* ── 資料：一個功能一個檔，用到才載入，之後在背景全部載完就能斷網使用 ── */
  const DATA = {}, wait = {}, BLOB = {}, PH = []; let css = ''; window.G = (id, L) => { DATA[id] = L; }; window.GCSS = t => { css = t; };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.append(s); });
  const need = id => DATA[id] ? Promise.resolve() : wait[id] || (wait[id] = load(`g/${id}.js`).catch(e => { delete wait[id]; throw e; })), needCss = () => css ? Promise.resolve() : wait.css || (wait.css = load('g/ui.css.js').catch(e => { delete wait.css; throw e; }));
  async function background() { let n = 0; const say = t => { $('#saved').textContent = t; }; try { await needCss(); await Promise.all(Object.values(SIZE).length ? ['T', 'P', 'G'].map(frame) : []); for (const f of F) { await need(f.id); say(`正在準備離線使用，${++n}／${F.length}`); } await Promise.all($$('.tile img').map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })); const ph = [...new Set(Object.values(DATA).flatMap(L => L.flatMap(s => s.h.match(/img\/pl\/\w+\.jpg/g) || [])))]; await Promise.all(ph.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; PH.push(i); }))); await Promise.all(ph.map(u => fetch(u).then(r => r.blob()).then(b => { BLOB[u] = URL.createObjectURL(b); }).catch(() => {}))); await Promise.all([document, ...Object.values(devs).map(D => D.doc)].flatMap(d => [...d.fonts].map(f => f.load().catch(() => {})))); say('全部準備好了，這一頁開著，沒有網路也能用。'); document.body.dataset.ready = '1'; } catch { say('網路不穩，還沒全部載完。看過的功能仍然可以用。'); setTimeout(background, 8000); } }

  /* ── 地圖 ── */
  const X = [7, 19, 31, 43, 56, 68, 80, 92], Y = [120, 66, 120, 66, 120, 66, 120, 66];
  const trail = () => { const W = innerWidth, P = X.map((x, i) => [x / 100 * W, Y[i]]); $('#trail').innerHTML = `<svg aria-hidden="true"><path pathLength="1" d="M${-20} ${Y[0]} L ${P[0]} ${P.slice(1).map((p, i) => { const q = P[i], m = (p[0] - q[0]) / 2; return `C ${q[0] + m} ${q[1]}, ${p[0] - m} ${p[1]}, ${p}`; }).join(' ')} L ${W + 20} ${Y[7]}"/></svg>` + AREAS.map((a, i) => `<a href="#z-${a[0]}" class="${i % 2 ? 'up' : ''}" style="left:${X[i]}%;top:${Y[i]}px">${a[1]}<small>${F.filter(f => f.area === a[0]).length} 個功能</small></a>`).join(''); };
  let sort = -1; const hit = f => { const q = $('#q').value.trim().toLowerCase(); return (sort < 0 || f.st === sort) && (!q || q.split(/\s+/).every(w => (f.name.replace(/\u200b/g, '') + f.desc + f.key + AREA[f.area][1]).toLowerCase().includes(w) || (w.length > 2 && [...f.key.split(' '), f.name].some(k => k.length > 1 && w.includes(k.toLowerCase()))))); };
  function zones() {
    const L = F.filter(hit); $('#zones').innerHTML = L.length ? AREAS.map(a => { const M = L.filter(f => f.area === a[0]); return M.length ? `<section class="zone" id="z-${a[0]}"><div><p class="when">${a[2]}</p><h2>${a[1]}</h2><p>${a[3]}</p></div><div class="grid">${M.map(f => `<button type="button" class="tile${store.seen[f.id] ? ' seen' : ''}" data-f="${f.id}"><span class="pic"><img src="img/map/${f.id}.webp" alt="" loading="lazy" width="480" height="300"></span><b>${f.name}</b><span class="say">${f.desc}</span><span class="st s${f.st}">${ST[f.st]}</span></button>`).join('')}</div></section>` : ''; }).join('') : `<p class="none" role="status">找不到「${$('#q').value.replace(/[<>&]/g, '')}」。換個說法，或<button type="button" id="clear">看全部功能</button></p>`;
    $$('#sorts button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === sort)));
  }
  $('#sorts').innerHTML = `<button type="button" data-s="-1">全部 ${F.length}</button>` + ST.map((t, i) => `<button type="button" data-s="${i}"><span class="s${i}">${t} ${F.filter(f => f.st === i).length}</span></button>`).join('');
  $('#sorts').onclick = e => { const b = e.target.closest('button'); if (b) { sort = +b.dataset.s; zones(); } }; $('#q').oninput = zones; $('#q').onkeydown = e => { if (e.key === 'Enter') { const f = F.find(hit); if (f) go(f.id); } };
  $('#zones').onclick = e => { const t = e.target.closest('[data-f]'); if (t) go(t.dataset.f); else if (e.target.id === 'clear') { $('#q').value = ''; sort = -1; zones(); } };
  $('#trail').onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); if (!$(a.getAttribute('href'))) { $('#q').value = ''; sort = -1; zones(); } $(a.getAttribute('href')).scrollIntoView(); } };

  /* ── 畫面：真實頁面放進一個小框，一次一步 ── */
  const devs = {}; const CUR = '<div class="cur" aria-hidden="true"><i></i><svg viewBox="0 0 24 24"><path d="M5 2.5 19.5 14l-6.6.9L9.6 21z"/></svg></div>';
  function frame(k) {
    if (devs[k]) return devs[k].ok; const [w, h] = SIZE[k], D = devs[k] = { k, w, h, el: el(`<div class="dev ${k}"><div class="zoom" style="width:${w}px;height:${h}px"><iframe tabindex="-1" title="${{ T: '老師的畫面', P: '學生的手機', G: 'AI 眼鏡（示意）' }[k]}"></iframe>${CUR}</div></div>`) }; D.zoom = $('.zoom', D.el); D.cur = $('.cur', D.el); $('#view').append(D.el);
    D.ok = needCss().then(() => new Promise(ok => { const fr = $('iframe', D.el); fr.onload = () => { D.doc = fr.contentDocument; bind(D); ok(D); };
      fr.srcdoc = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><link rel="stylesheet" href="fonts-map.css"><style>${k === 'G' ? '' : css}</style><style>html,body{height:100%;margin:0;overflow:hidden;background:${k === 'G' ? 'transparent!important' : '#ebf0f6'}}*{scrollbar-width:none}::-webkit-scrollbar{display:none}*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent}.lay{position:absolute;inset:0;transform:translateZ(0);overflow:hidden;background:${k === 'G' ? 'transparent' : 'var(--bg-page,#ebf0f6)'};opacity:0;transition:opacity .4s!important}.lay.on{opacity:1}.scr{position:absolute;inset:0;overflow:auto}[data-go],[data-see]{border-radius:12px}.see [data-see]{outline:3px solid #c1914a!important;outline-offset:4px}.glow [data-go]{outline:4px solid #c1914a!important;outline-offset:4px;cursor:pointer!important;animation:gl 1.3s ease-in-out infinite!important;animation-duration:1.3s!important;animation-iteration-count:infinite!important}@keyframes gl{50%{outline-color:#f0c27a;outline-offset:8px}}</style></head><body></body></html>`; })).catch(e => { D.el.remove(); delete devs[k]; throw e; });
    return D.ok;
  }
  function bind(D) {
    const no = e => { if (e.type !== 'pointerdown' || e.pointerType === 'mouse') e.preventDefault(); };
    ['mousedown', 'keydown', 'submit', 'dragstart'].forEach(t => D.doc.addEventListener(t, t === 'keydown' ? e => { e.preventDefault(); keys(e); } : no, true));
    D.doc.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!cur) return; if (A.mode === 'show') { A.play = !A.play; ui(); return; } if (step().a !== 'tap') return after(); if (e.target.closest('[data-go]')) press(); else { const v = D.el; v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake'); $('#cap').textContent = '按發亮的地方'; clearTimeout(A.hint); A.hint = setTimeout(() => { if (cur) $('#cap').textContent = step().c; }, 1500); } }, true);
  }
  const A = { mode: 'show', play: true, tour: false, i: 0, t: 0, len: 5, busy: true }; let cur = null, tok = 0; const step = () => DATA[cur.id][A.i];
  const plan = id => { const L = DATA[id].map(s => (s.a === 'tap' ? 4.3 : 4.6) + Math.max(0, s.c.length - 12) * .1 + (s.t ? 1.4 : 0)), sum = L.reduce((a, b) => a + b, 0), k = Math.min(1.5, Math.max(1, 20 / sum)); return L.map(x => x * k); };
  function fit() { if (!cur) return; const v = $('#view').getBoundingClientRect(); for (const D of Object.values(devs)) { const pad = D.k === 'P' ? 14 : 2; D.k0 = Math.min((v.width - pad) / D.w, (v.height - pad * 2) / D.h); D.el.style.cssText = `width:${D.w * D.k0}px;height:${D.h * D.k0}px;margin:${-D.h * D.k0 / 2}px 0 0 ${-D.w * D.k0 / 2}px`; } aim(true); }
  /** 鏡頭：重點小的時候靠近一點，字才看得清楚 */
  function aim(now) {
    const D = devs[A.dev]; if (!D || !D.lay) return; const t = $('[data-go],[data-see]', D.lay); let z = 1, x = 0, y = 0;
    if (t && D.k !== 'G') { const r = t.getBoundingClientRect(), W = D.w, H = D.h, vw = Math.min(r.right, W) - Math.max(r.left, 0), vh = Math.min(r.bottom, H) - Math.max(r.top, 0); z = Math.min(D.k === 'P' ? 1.12 : 1.34, Math.max(1, Math.min(W * .74 / vw, H * .7 / vh))); if (vw * vh > W * H * .5 || A.flat) z = 1; x = Math.max(W - W * z, Math.min(0, W / 2 - (Math.max(r.left, 0) + vw / 2) * z)); y = Math.max(H - H * z, Math.min(0, H / 2 - (Math.max(r.top, 0) + vh / 2) * z)); A.pt = [Math.max(r.left, 0) + vw / 2, Math.max(r.top, 0) + Math.min(vh / 2, 60)]; D.lay.classList.toggle('see', step().a === 'see' && vw * vh < W * H * .5); } else A.pt = t ? (r => [r.x + r.width / 2, r.y + r.height / 2])(t.getBoundingClientRect()) : null;
    if (now) D.zoom.style.transition = 'none'; D.zoom.style.transform = `translate(${x * D.k0}px,${y * D.k0}px) scale(${z * D.k0})`; if (now) { void D.zoom.offsetWidth; D.zoom.style.transition = ''; }
  }
  async function show(i, at = 0) {
    const me = ++tok; A.i = i; A.t = at; A.busy = true; A.done = false; $('#card').hidden = true; const id = cur.id, s = DATA[id][i], D = await frame(s.d); if (me !== tok) return;
    const b = D.doc.createElement('div'); b.className = 'lay'; b.innerHTML = `<div class="scr">${s.h.replace(/img\/pl\/\w+\.jpg/g, u => BLOB[u] || u)}</div>`; D.doc.body.append(b); const sc = b.firstChild; sc.scrollTop = s.y; $$('[data-st]', sc).forEach(e => { e.scrollTop = +e.dataset.st; });
    if (s.d !== 'G') for (const e of $$('*', sc)) { const c = D.doc.defaultView.getComputedStyle(e); if (c.position === 'fixed') { const m = c.backgroundColor.match(/[\d.]+/g)?.map(Number); if (m?.length === 4 && m[3] > .5) e.style.backgroundColor = `rgb(${m[0]},${m[1]},${m[2]})`; } }
    const old = $$('.lay', D.doc).filter(x => x !== b); D.lay = b; void b.offsetWidth; b.classList.add('on'); setTimeout(() => old.forEach(x => x.remove()), 460);
    const sw = A.dev !== s.d; A.dev = s.d; for (const o of Object.values(devs)) o.el.classList.toggle('on', o === D); A.len = plan(id)[i]; A.busy = false; A.moved = A.clicked = false; D.cur.style.opacity = 0; D.cur.classList.remove('hit'); fit0(D); aim(sw); ui(); $('#cap').textContent = s.c;
  }
  const fit0 = D => { if (!D.k0) fit(); };
  const field = () => { const e = $('[data-go]', devs[A.dev].lay); return e && (e.matches('input,textarea') ? e : $('input,textarea', e)); };
  const typing = k => { const s = step(), e = s.t && field(); if (e) e.value = s.t.slice(0, Math.round(s.t.length * k)); };
  function press() { if (A.busy || A.pressed) return; A.pressed = true; const s = step(), D = devs[A.dev]; D.cur.classList.add('hit'); if (s.t) { let k = 0; const me = tok, iv = setInterval(() => { if (me !== tok) { clearInterval(iv); A.pressed = false; return; } typing(k += .08); if (k >= 1) { clearInterval(iv); A.pressed = false; after(); } }, 60); } else setTimeout(() => { A.pressed = false; after(); }, 160); }
  function after() { if (A.busy) return; if (A.i + 1 < DATA[cur.id].length) return void show(A.i + 1); finish(); }
  const nextF = () => F[cur.i + 1];
  function finish() {
    A.done = true; store.seen[cur.id] = 1; keep(); const n = nextF(); ui();
    if (A.tour && A.mode === 'show') return n ? hop(n.id) : endTour();
    const c = $('#card'), auto = A.mode === 'show' && n; A.count = auto ? 0 : -1;
    c.innerHTML = `<small>${A.mode === 'try' ? '你自己做完了' : cur.name + '，看完了'}</small><strong>${n ? '接著看：' + n.name : '全部功能都看完了'}</strong><div class="row">${n ? `<button type="button" class="go" data-c="next"><span>${A.mode === 'try' ? '下一個功能' : '繼續'}</span></button>` : '<button type="button" class="go" data-c="map"><span>回功能地圖</span></button>'}<button type="button" data-c="${A.mode === 'try' ? 'again' : 'try'}">${A.mode === 'try' ? '再做一次' : '換我試試'}</button><button type="button" data-c="stay">停在這裡</button></div>`; c.hidden = false;
  }
  $('#card').onclick = e => { const k = e.target.closest('[data-c]')?.dataset.c; if (!k) return; A.count = -1; if (k === 'next') go(nextF().id); else if (k === 'map') out(); else if (k === 'again') show(0); else if (k === 'try') { A.mode = 'try'; show(0); } else { $('#card').hidden = true; A.play = false; ui(); } };
  /** 換到下一個功能：先停兩秒告訴觀眾要看什麼 */
  function hop(id) { const f = BY[id], me = ++tok; A.busy = true; $('#card').innerHTML = `<small>${AREA[f.area][2]}・${AREA[f.area][1]}</small><strong>${f.name}</strong>`; $('#card').hidden = false; A.hop = { id, t: 0, me }; need(id).catch(() => {}); }
  function endTour() { store.tour = 0; keep(); A.tour = false; A.play = false; const c = $('#card'); A.count = -1; c.innerHTML = '<small>一堂課走完了</small><strong>下一堂，會更好</strong><div class="row"><button type="button" class="go" data-c="map"><span>回功能地圖</span></button></div>'; c.hidden = false; ui(); }

  /* ── 時間 ── */
  let last = 0; function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000) * (A.speed || 1); last = now; if (!cur || !A.play) return;
    if (A.hop) { if (A.hop.me !== tok) A.hop = null; else if ((A.hop.t += dt) > 2.1) { const id = A.hop.id; A.hop = null; go(id, true); } return; }
    if (A.done) { if (A.count >= 0) { A.count += dt; $('#card .go')?.style.setProperty('--w', Math.min(1, A.count / 4)); if (A.count > 4) { A.count = -1; go(nextF().id); } } return; }
    if (A.busy || A.mode !== 'show') return; A.t += dt; const s = step(), D = devs[A.dev], k = A.t / A.len;
    if (s.a === 'tap' && A.pt) { const mv = A.len - (s.t ? 3.6 : 2.3); if (!A.moved && A.t > mv - .9) { A.moved = true; const c = D.cur.style; if (!D.at) c.transform = `translate(${D.w * .6}px,${D.h * .75}px)`; void D.cur.offsetWidth; c.opacity = 1; c.transform = `translate(${A.pt[0]}px,${A.pt[1]}px)`; D.at = 1; } if (!A.clicked && A.t > A.len - (s.t ? 2.1 : .75)) { A.clicked = true; D.cur.classList.add('hit'); } if (s.t) typing(Math.max(0, Math.min(1, (A.t - A.len + 1.9) / 1.4))); }
    $$('#dots b').forEach((b, i) => { b.style.width = (i < A.i ? 100 : i === A.i ? Math.min(100, k * 100) : 0) + '%'; }); if (A.tour) tourUi(); if (k >= 1) after();
  } requestAnimationFrame(tick);

  /* ── 操作 ── */
  const ICON = { play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>播放', pause: '<svg viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg>暫停', again: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5v4h4"/></svg>再看一次' };
  function ui() {
    if (!cur) return; const L = DATA[cur.id] || [], tr = A.mode === 'try'; $$('#mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === A.mode))); $('#play').hidden = tr; $('#play').innerHTML = A.done && !A.play ? ICON.again : A.play ? ICON.pause : ICON.play;
    if ($$('#dots button').length !== L.length || $('#dots').dataset.f !== cur.id) { $('#dots').dataset.f = cur.id; $('#dots').innerHTML = L.map((s, i) => `<button type="button" data-i="${i}" aria-label="第 ${i + 1} 步：${s.c}"><i><b></b></i></button>`).join(''); }
    $$('#dots b').forEach((b, i) => { b.style.width = i < A.i || (tr && i === A.i) || A.done ? '100%' : i === A.i ? A.t / A.len * 100 + '%' : 0; }); $('#prev').disabled = A.i === 0; $('#next').classList.toggle('need', tr && !!L[A.i] && L[A.i].a === 'see'); for (const D of Object.values(devs)) D.lay?.classList.toggle('glow', tr); $('#tour').hidden = !A.tour; document.body.classList.toggle('touring', A.tour); if (A.tour) tourUi();
  }
  const PART = ['課前', '課中', '課後', '每一刻'], PF = PART.map(p => F.filter(f => AREA[f.area][2] === p));
  function tourUi() { if (!$('#tourBar button')) $('#tourBar').innerHTML = PART.map((p, i) => `<button type="button" data-p="${i}" style="--n:${Math.max(13, PF[i].length)}"><i><b></b></i>${p}</button>`).join(''); $('#tourAt').textContent = `跟著一堂課走　${cur.i + 1}／${F.length}`; const part = (A.i + Math.min(1, A.t / A.len)) / ((DATA[cur.id] || [1]).length); $$('#tourBar b').forEach((b, i) => { const s = PF[i][0].i; b.style.width = Math.max(0, Math.min(1, (cur.i + part - s) / PF[i].length)) * 100 + '%'; }); }
  function paint() { const f = cur; $('#zone').textContent = AREA[f.area][1]; $('#name').textContent = f.name; $('#desc').textContent = f.desc; $('#open').innerHTML = `<span class="s${f.st}">${ST[f.st]}</span>`; $('#rel div').innerHTML = f.rel.map(r => `<button type="button" data-r="${r}">${BY[r].name}</button>`).join(''); $('#soon').hidden = f.st !== 2; document.title = f.name + '｜學跡 LearnTrace'; }
  async function open(id, mode) {
    const first = !cur; cur = BY[id]; const me = ++tok; A.hop = null; A.done = false; A.busy = true; A.i = A.t = 0; $('#room').hidden = false; document.body.classList.add('in'); $('#map').inert = true; paint(); $('#card').hidden = true; if (first) $('#name').focus({ preventScroll: true }); if (mode) A.mode = mode; if (A.tour) { store.tour = cur.i; keep(); } $('#cap').textContent = DATA[id] ? '' : '正在準備畫面'; 
    try { await Promise.all([need(id), needCss()]); } catch { if (me === tok) { $('#cap').textContent = '畫面沒有載到，請檢查網路。'; $('#card').innerHTML = '<strong>畫面沒有載到</strong><div class="row"><button type="button" class="go" data-c="retry"><span>再試一次</span></button></div>'; $('#card').hidden = false; $('#card [data-c]').onclick = e => { e.stopPropagation(); open(id); }; } return; }
    if (me !== tok) return; await show(0); fit(); const n = nextF(); if (n) need(n.id).catch(() => {});
  }
  const url = () => '#/' + (A.tour ? 'tour/' : '') + cur.id + (A.mode === 'try' ? '/try' : '');
  function go(id, auto) { const f = BY[id]; if (!f) return; if (!auto) A.play = true; const was = cur; cur = f; const u = url(); cur = was; if (was) history.replaceState(null, '', u); else { store.y = scrollY; history.pushState(null, '', u); } open(id); }
  function out() { if (!cur) return; const id = cur.id; tok++; cur = null; A.tour = false; A.hop = null; A.mode = 'show'; $('#room').hidden = true; document.body.classList.remove('in', 'touring'); $('#map').inert = false; document.title = '學跡 LearnTrace｜老師端功能地圖'; history.replaceState(null, '', location.pathname + location.search); zones(); tourLabel(); $(`[data-f="${id}"]`)?.focus({ preventScroll: true }); }
  const tourLabel = () => { $('#tourGo').textContent = store.tour > 0 ? `接著走：${F[store.tour].name}` : '跟著一堂課走'; };
  function tour(i = store.tour || 0) { A.tour = true; A.mode = 'show'; A.play = true; const f = F[i]; history[cur ? 'replaceState' : 'pushState'](null, '', '#/tour/' + f.id); open(f.id); }
  $('#tourGo').onclick = () => tour(); $('#tourSkip').onclick = () => { const n = nextF(); n ? go(n.id) : endTour(); }; $('#tourOut').onclick = out; $('#tourBar').onclick = e => { const b = e.target.closest('[data-p]'); if (b) go(PF[+b.dataset.p][0].id); };
  $('#back').onclick = out; $('#rel').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { A.tour = false; go(b.dataset.r); } };
  $('#mode').onclick = e => { const m = e.target.closest('[data-m]')?.dataset.m; if (!m || A.busy) return; A.mode = m; A.play = true; if (m === 'try') A.tour = false; history.replaceState(null, '', url()); show(0); };
  const toggle = () => { if (A.mode === 'try') return; if (A.done && !A.hop && $('#card').hidden) { A.play = true; return void show(0); } A.play = !A.play; ui(); };
  const back1 = () => { if (A.i > 0) show(A.i - 1); }; $('#play').onclick = toggle; $('#prev').onclick = back1; $('#next').onclick = () => { if (!A.busy && !A.done) after(); }; $('#dots').onclick = e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); };
  $('#full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : $('#room').requestFullscreen?.().catch(() => {}); };
  function keys(e) { if (!cur) return; if (e.key === 'Escape') out(); else if (e.key === 'ArrowRight') $('#next').click(); else if (e.key === 'ArrowLeft') back1(); else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); toggle(); } }
  addEventListener('keydown', keys); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { trail(); fit(); }, 80); }); document.addEventListener('fullscreenchange', () => setTimeout(fit, 60));
  function route() { const m = location.hash.match(/^#\/(tour\/)?(\w+)(\/try)?$/); if (m && BY[m[2]]) { A.tour = !!m[1]; A.play = true; open(m[2], m[3] ? 'try' : 'show'); } else if (cur) out(); }
  addEventListener('popstate', route); trail(); zones(); tourLabel(); route(); window.MAP = { A, F, go, tour, out, DATA, get cur() { return cur; }, get busy() { return A.busy; }, plan }; addEventListener('load', () => setTimeout(background, cur ? 2500 : 700));
})();
