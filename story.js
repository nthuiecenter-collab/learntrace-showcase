/* 兩分鐘的分鏡。時間是故事時間（共 102，用 120 秒播完）；T 老師、P 學生手機、S 學校、R 研究團隊、G 學生的眼鏡、B 學生的平板。36.65 之後的舊段落會自動往後推 14，眼鏡段寫在下面的 GLASS。改節奏只改這一份。 */
(() => {
  const A = window.APP, { clamp, lerp, ease, out, $, $$ } = A;
  const LEAF = '窄翼，機頭尖尖的';
  const type = (sel, text) => (r, p) => { const e = A.find(r, sel); if (e) { const v = text.slice(0, Math.round(text.length * p)); if (e.value !== v) e.value = v; } };
  const tick = (sel, on) => (r, p) => { const e = A.find(r, sel); if (e && e.checked !== (p >= 1 ? on : !on)) e.checked = p >= 1 ? on : !on; };
  /** 一張一張浮上來 */
  const rise = (sel, step = .12) => (r, p) => $$(sel, r).slice(0, 12).forEach((e, i) => { const q = out((p - i * step * .5) / .5); e.style.translate = `0 ${(1 - q) * 70}px`; e.style.opacity = q; });
  /** 長條從左邊長出來 */
  const grow = sel => (r, p) => $$(sel, r).forEach((e, i) => { e.style.transformOrigin = 'left'; e.style.scale = `${ease(p * 1.4 - i * .08)} 1`; });
  const card7 = r => [...r.querySelectorAll('[class*=photoMeta]')].find(e => e.textContent.startsWith('7豆豆') && e.getClientRects().length)?.closest('button') || null;
  const card9 = r => [...r.querySelectorAll('[class*=photoMeta]')].find(e => e.textContent.startsWith('9小川'))?.closest('button') || null;
  const student = n => `button::${n} 號 `;

  const O = { o: 0, r: 0 };
  const cams = {
    wide: {
      T: [[0, { x: 1180, y: 1250, s: .56, o: 0, r: 0 }], [3.1, { y: 480, o: 1 }, 1.5], [6.4, { y: 1250, o: 0 }, .9], [9.3, { x: 800, y: 1200, s: .72 }, .01], [9.4, { y: 482, o: 1, s: .755 }, 1.1],
        [24.4, { x: 618, s: .73, y: 484 }, 1.1], [35.9, { x: 800, s: .765, y: 480 }, 1], [44.4, { s: .755, y: 482 }, .8], [64.8, { x: 1075, s: .665, y: 490 }, 1.1], [68.2, { x: 1075, s: .5, o: 0 }, .7],
        [75.6, { x: 285, y: 500, s: .325 }, .01], [75.7, { o: 1 }, .8], [79, { y: 640, s: .06, x: 1180, o: 0 }, .8]],
      P: [[0, { x: 1440, y: 1300, s: .62, o: 0, r: 0 }], [3.6, { y: 545, o: 1 }, 1.4], [6.4, { y: 1300, o: 0 }, .8], [24.5, { x: 1372, y: 1300, s: .77 }, .01], [24.6, { y: 484, o: 1 }, 1.1], [35.7, { x: 1720, o: 0 }, .9]],
      S: [[0, { x: 900, y: 1300, s: .34, o: 0, r: 0 }], [4.1, { x: 860, y: 640, o: 1 }, 1.4], [6.4, { y: 1300, o: 0 }, .8], [68, { x: 1075, y: 490, s: .82, o: 0 }, .01], [68.3, { s: .665, o: 1 }, .9], [72.6, { s: .5, o: 0 }, .7], [75.6, { x: 800, y: 500, s: .325 }, .01], [75.9, { o: 1 }, .8], [79, { y: 640, s: .06, x: 1180, o: 0 }, .8]],
      R: [[0, { x: 1075, y: 490, s: .82, o: 0, r: 0 }], [72.7, { s: .665, o: 1 }, .9], [75.5, { x: 1315, y: 500, s: .325 }, .9], [79, { y: 640, s: .06, x: 1180, o: 0 }, .8]],
    },
    tall: {
      T: [[0, { x: 480, y: 1600, s: .5, o: 0, r: 0 }], [3.1, { y: 690, o: 1 }, 1.5], [6.4, { y: 1600, o: 0 }, .9], [9.3, { x: 450, y: 1500, s: .59 }, .01], [9.4, { y: 560, o: 1, s: .6 }, 1.1],
        [24.4, { y: 440, s: .6 }, 1.1], [35.9, { y: 560 }, 1], [64.8, { y: 740, s: .6 }, 1.1], [68.2, { s: .45, o: 0 }, .7], [75.6, { x: 260, y: 330, s: .31 }, .01], [75.7, { o: 1 }, .8], [79, { x: 620, y: 700, s: .06, o: 0 }, .8]],
      P: [[0, { x: 720, y: 1600, s: .46, o: 0, r: 0 }], [3.6, { y: 860, o: 1 }, 1.4], [6.4, { y: 1600, o: 0 }, .8], [24.5, { x: 640, y: 1600, s: .52 }, .01], [24.6, { y: 890, o: 1 }, 1.1], [35.7, { y: 1650, o: 0 }, .9]],
      S: [[0, { x: 300, y: 1600, s: .3, o: 0, r: 0 }], [4.1, { x: 250, y: 930, o: 1 }, 1.4], [6.4, { y: 1600, o: 0 }, .8], [68, { x: 450, y: 740, s: .72, o: 0 }, .01], [68.3, { s: .6, o: 1 }, .9], [72.6, { s: .45, o: 0 }, .7], [75.6, { x: 260, y: 640, s: .31 }, .01], [75.9, { o: 1 }, .8], [79, { x: 620, y: 700, s: .06, o: 0 }, .8]],
      R: [[0, { x: 450, y: 740, s: .72, o: 0, r: 0 }], [72.7, { s: .6, o: 1 }, .9], [75.5, { x: 260, y: 950, s: .31 }, .9], [79, { x: 620, y: 700, s: .06, o: 0 }, .8]],
    },
  };

  const S = window.STORY = {
    chapters: [[0, '開場'], [10, '備課'], [25, '上課'], [45, '看見學習'], [65, '更大的圖'], [80, '結尾']],
    /* 自動播放在這些畫面多停一下：[故事時間（已含眼鏡段）, 多停幾秒] */
    holds: [[17.1, .8], [21, 1], [39.2, 3], [45.4, 2], [50.12, 1.5], [52.8, 1], [58.3, 2], [66.3, 1], [67.4, 1], [76.1, 1.5], [86.1, 1], [91.6, 1.5]],
    cams: tall => (tall ? cams.tall : cams.wide),
    capAt: tall => (tall ? { x: 40, y: 92 } : { x: 80, y: 48 }),
    captions: [
      [10, 13.9, '備課，從一個清楚的目標開始'], [14, 18.5, '先說好，這堂課要學會什麼'], [18.6, 24.6, 'AI 怎麼引導，由老師決定'],
      [25, 30.2, '掃一下 QR Code，全班就到齊'], [30.4, 36.5, '學生一送出，老師馬上看到'], [36.7, 41.5, '挑一件作品，全班一起討論'], [41.6, 45, 'AI 幫老師看出，大家卡在哪裡'],
      [45.1, 49.8, '下課後，作品自己整理好'], [49.9, 53.9, '看見一個孩子的想法怎麼變'], [54, 57, '每位學生、每一題，一眼看完'], [57.1, 61.4, 'AI 先判讀，並附上學生的原話'], [61.5, 64.8, '最後由老師確認'],
      [65.2, 68.3, '從一位學生，看到整個班', 1], [68.5, 72.6, '學校看得到整體，看不到個人', 1], [72.8, 75.6, '研究團隊只看得到代碼', 1], [75.8, 79.1, '每一層，只看得到該看的', 1],
    ],
    states: {
      T: [[0, 'home'], [8, 'courses'], [11.4, 'new0'], [13, 'new1', .2], [13.8, 'goals1'], [15, 'goals_e0', .2], [17.5, 'goals2'], [19.1, 'guide'], [24.5, 'j0'], [26.4, 'j1', .25], [27.3, 'j2', .25], [28.2, 'j3', .25], [29, 'j4', .25],
        [30.7, 'q2a'], [32.3, 'q2b', .25], [33.9, 'q2c', .25], [34.7, 'q2d', .2], [37.8, 'show7', .3], [41.5, 'sum'], [43.1, 'sum_ai', .3],
        [45, 'wall'], [49.8, 'w7'], [54, 'lesson'], [57, 'g0'], [58, 'g1', .3], [59.5, 'g_15', .25], [62.6, 'g_15y', .2], [65.8, 'g1', .5], [75, 'w7']],
      P: [[0, 'p4'], [10, 'p0'], [27.4, 'p1', .1], [28.6, 'p2'], [31.4, 'p3', .2], [32, 'p4', .1], [33.8, 'p5', .2]],
      S: [[0, 's0'], [70, 's1', .3], [71.2, 's2', .3], [75, 's0']],
      R: [[0, 'r0'], [74.6, 'r2', .4], [75.5, 'r0', .4]],
    },
    /* [開始秒, 裝置, 元件（null 是拉回全景）, 倍率, 指定畫面, 幾秒] */
    focus: [
      [11.5, 'T', '[class*=formFoot]', 1.24, 'new0'], [13.6, 'T', null], [14.3, 'T', '=x', 1, 'goals1'], [15.1, 'T', 'textarea', 1.4, 'goals_e0'], [17.7, 'T', null], [19.4, 'T', '[class*=styleRow]', 1.3, 'guide', .9, 'L'], [24.2, 'T', null],
      [43.3, 'T', '[class*=seg] button::教師洞察', 1.3, 'sum_ai'], [44.4, 'T', null, 1, null, .6], [50.4, 'T', '[class*=bundleBody]', 1.16, 'w7', .9, 'L'], [52.5, 'T', '[class*=versionHead]', 1.16, 'w7', .8, 'L'], [54, 'T', null, 1, null, .01], [59.8, 'T', 'button::有達到', 1.35, 'g_15'], [64.2, 'T', null],
      [71.4, 'S', 'textarea,input', 1.3, 's2'], [72.7, 'S', null],
    ].filter(f => f[2] !== '=x'),
    /* [開始秒, 裝置, 畫面, 捲到哪, 幾秒] */
    scrolls: [
      [0, 'T', 'goals_e0', 0, 0], [0, 'T', 'goals1', 0, 0], [0, 'T', 'goals2', 0, 0], [17.7, 'T', 'goals2', 380, .8], [0, 'T', 'guide', 0, 0], [21.2, 'T', 'guide', '[class*=pslotTitle]', 1.1], [22.9, 'T', 'guide', '[class*=pslotTitle]::互動指引', 1.2],
      [0, 'T', 'wall', 0, 0], [45.9, 'T', 'wall', 1500, 3], [0, 'T', 'w7', 330, 0], [51.2, 'T', 'w7', '[class*=bundle]::跟小幫手', .9], [52.5, 'T', 'w7', '[data-last]', .8], [0, 'T', 'lesson', 0, 0], [54.7, 'T', 'lesson', 420, 1.1], [0, 'T', 'g1', 0, 0], [58.5, 'T', 'g1', 260, .8], [0, 'T', 'g_15', 260, 0], [0, 'T', 'g_15y', 260, 0], [66.4, 'T', 'g1', 0, .8],
      [0, 'R', 'r0', 0, 0], [73.4, 'R', 'r0', 90, 1], [0, 'R', 'r2', 0, 0], [0, 'P', 'p5', 0, 0], [34.5, 'P', 'p5', 160, .8],
    ],
    /* [到達秒, 裝置, 元件, 要不要按, 走幾秒] */
    cursor: [
      [11.3, 'T', 'button::新增課程'], [13.65, 'T', 'button::建立課程'], [14.9, 'T', 'button::=編輯'], [17.4, 'T', 'button::=儲存'], [19, 'T', 'button::AI 引導', 1, .5], [20.6, 'T', '[class*=segBtn]::兩三句'], [22.4, 'T', '[class*=prow] input'], [24, 'T', '[class*=slot] input[type=checkbox]:not(:checked)', 0, .5],
      [27.3, 'P', 'button::=7'], [28.5, 'P', 'button::我是 7 號', 1, .6], [30.6, 'T', 'button::開始收學生的回答'], [31.3, 'P', 'label::加照片', 1, .5], [33.7, 'P', 'button::=送出', 1, .6],
      [37.7, 'T', card7], [43, 'T', 'button::打開教師洞察'], [49.7, 'T', '[class*=student]:has([class*=who]) button::展開', 0, .7], [57.9, 'T', 'button::請 AI 判讀', 1, .6], [59.4, 'T', student(15)], [62.5, 'T', 'button::=有達到'],
      [69.9, 'S', 'button::AI 行政助手'], [71.1, 'S', 'button::整理全校教學使用概況'], [74.5, 'R', '[class*=mapClass]::五年甲班'],
    ],
    fly: [[33.8, 34.9, 'P', 'img', 'T', card7, 'p4', 'q2d']],
    effects: [
      [12, 12.9, 'T', 'new0', type('input[placeholder*=自然]', '自然與生活科技')], [15.4, 16.9, 'T', 'goals_e0', type('textarea[aria-label="學習目標 2"]', '能說明機頭、機翼、機尾各自的工作')],
      [22.1, 22.4, 'T', 'guide', tick('[class*=prow] input', true)], [32, 33.1, 'P', 'p4', type('textarea', LEAF)],
      [45, 46.6, 'T', 'wall', rise('article[class*=student]')], [42, 43, 'T', 'sum', grow('[class*=barFill],[class*=fill]')],
    ],
    dark: real => S.darkOld(back(real)),
    darkOld: t => clamp(1 - (t - 9.2) / 1.1) + clamp((t - 64.2) / 1.2),
    onLayer(d, L) {
      $$('p', L.scr).forEach(e => { if (e.textContent.trim() === '這一版之前沒有問 AI 的紀錄') e.hidden = true; });
      if (L.n === 'new0') $$('button[disabled]', L.scr).forEach(e => { e.disabled = false; });
      if (L.n === 'w7' || L.n === 'g_15') $$('details', L.scr).forEach(e => { e.open = true; });
      const w = L.el.ownerDocument.createTreeWalker(L.scr, 4); L.mine = []; for (let n; (n = w.nextNode());) if (n.nodeValue.trim() === LEAF && n.parentElement.tagName !== 'TEXTAREA') L.mine.push(n);
      if (S.mine) L.mine.forEach(n => { n.nodeValue = S.mine; });
    },
    say(text) { S.mine = text; for (const d of A.devs) for (const L of d.lay.values()) L.mine?.forEach(n => { n.nodeValue = text || LEAF; }); },
    reset() { if (S.mine) S.say(''); },
    scenes(real) {
      const t = back(real); glassScene(real);
      const tall = A.tall, set = (s, o, tr) => { const e = $(s).style; e.opacity = o; e.visibility = o > .005 ? 'visible' : 'hidden'; if (tr !== undefined) e.transform = tr; };
      const hide = A.expand ? 0 : 1;
      const o1 = clamp(t / .6 + (A.loaded ? .0 : 1)), left = ease((t - 2.7) / 1.1), gone = clamp((t - 6.1) / .6);
      set('#open', (t < .01 ? 1 : Math.max(o1, .0)) * (1 - gone) * hide, tall ? `translateY(${-left * 200}px) scale(${1 - left * .25})` : `translate(${-left * 10}px,${-left * 60}px) scale(${1 - left * .33})`); $('#open').style.transformOrigin = '0 30%';
      const c = clamp((t - 6.5) / .5) * (1 - clamp((t - 9.2) / .6)); set('#cycle', c * hide); $('#cyclePath').style.strokeDashoffset = 1 - ease((t - 6.5) / 2.1);
      $$('#cycle li').forEach((e, i) => { e.style.left = [9, 37, 65, 93][i] + '%'; e.style.top = (i % 2 ? 90 : 210) * (tall ? .78 : 1) + 'px'; const q = out((t - 6.7 - i * .5) / .5); e.style.opacity = q; e.style.translate = `0 ${(1 - q) * 20}px`; });
      const zoom = 1.04 + t / 90 * .06 + (t < 9 ? (1 - ease(t / 4)) * .07 : 0) + (t > 79 ? -.05 * ease((t - 79) / 4) : 0); $('#night img').style.transform = `scale(${zoom})`; $('#night img').style.opacity = t > 6 && t < 9.6 ? lerp(1, .3, ease((t - 6.1) / .7)) : t > 64 && t < 81 ? lerp(1, .32, ease((t - 64) / 1.2)) * (1 - ease((t - 79.5) / 1.3)) + ease((t - 79.5) / 1.3) : 1;
      /* 同心圓：一位學生 → 一個班 → 一間學校 → 研究 */
      const ro = clamp((t - 65) / .7) * (1 - clamp((t - 75.2) / .5)) * hide, stage = t < 65.9 ? 0 : t < 68.3 ? 1 : t < 72.6 ? 2 : 3; const rs = lerp(2.3, 1, ease((t - 65) / 1.6));
      const r = $('#rings').style; r.left = (tall ? 330 : 44) + 'px'; r.top = (tall ? 200 : 250) + 'px'; r.width = r.height = (tall ? 240 : 440) + 'px'; r.opacity = ro; r.visibility = ro ? 'visible' : 'hidden'; $('#rings svg').style.transform = `scale(${rs})`;
      $$('#rings [data-k]').forEach(e => { const k = +e.dataset.k, on = k === stage; e.style.stroke = k && on ? 'var(--gold)' : ''; e.style.strokeWidth = on ? 7 : 3; e.style.opacity = k <= stage ? 1 : .35; });
      const D = $('#dots'); if (!D.children.length) for (let i = 0; i < 27; i++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), a = i * 2.399, q = 26 + Math.sqrt(i) * 13.4; e.setAttribute('cx', Math.cos(a) * q); e.setAttribute('cy', Math.sin(a) * q); e.setAttribute('r', 5); D.append(e); }
      [...D.children].forEach((e, i) => { e.style.opacity = .85 * clamp((t - 65.9 - i * .03) / .4); });
      $$('#rings li').forEach((e, i) => { e.style.opacity = i === stage ? 1 : 0; });
      /* 三種身分並排 */
      const L = $('#labels'); if (!L.children.length) L.innerHTML = '<div>授課老師<span>看得到姓名與作品</span></div><div>學校<span>只看件數，沒有學生</span></div><div>研究團隊<span>只看代碼，臉會遮掉</span></div>';
      [...L.children].forEach((e, i) => { const q = clamp((t - 76.2 - i * .3) / .5) * (1 - clamp((t - 78.8) / .3)) * hide; e.style.opacity = q; e.style.visibility = q ? 'visible' : 'hidden'; e.style.left = (tall ? 510 : [285, 800, 1315][i]) + 'px'; e.style.top = (tall ? [280, 590, 900][i] : 672) + 'px'; });
      const en = out((t - 80.4) / 1.2); set('#end', en * hide, `translateY(${(1 - en) * 40}px)`); const e2 = clamp((t - 83) / 1); $('#end h2').style.opacity = e2; $('#end small').style.opacity = clamp((t - 84) / 1);
      $('#truth').style.visibility = t > 9.5 && t < 80 || t > 3 && t < 6.6 ? 'visible' : 'hidden';
    },
  };

  /* ── AI 眼鏡：插在「學生送出」與「投影討論」中間 ── */
  const CUT = 36.65, GAP = 14, late = t => (t > CUT ? t + GAP : t), back = t => (t < CUT ? t : t < CUT + GAP ? CUT : t - GAP);
  S.chapters.forEach(c => { c[0] = late(c[0]); });
  for (const c of Object.values(cams)) for (const k in c) c[k].forEach(x => { x[0] = late(x[0]); });
  for (const k in S.states) S.states[k].forEach(x => { x[0] = late(x[0]); });
  for (const k of ['captions', 'effects', 'fly']) S[k].forEach(x => { x[0] = late(x[0]); x[1] = late(x[1]); });
  for (const k of ['focus', 'scrolls', 'cursor']) S[k].forEach(x => { x[0] = late(x[0]); });
  const LEAF9 = 'img/pl/n1.jpg', LEAFT = 'img/pl/t1.jpg', g2 = 'button::=第 2 組';
  const GLASS = {
    wide: {
      T: [[36.7, { o: 0, s: .7 }, .6], [40.2, { x: 1120, y: 500, s: .59 }, .01], [40.3, { o: 1 }, .8], [43.5, { x: 800, y: 482, s: .755 }, 1], [46.8, { x: 618, s: .73, y: 484 }, .9], [50.2, { x: 800, s: .765, y: 480 }, .8]],
      B: [[0, { x: 1368, y: 1350, s: .7, o: 0, r: 0 }], [47.6, { y: 490, o: 1 }, .7], [50.1, { x: 1850, o: 0 }, .6]],
      G: [[0, { x: 540, y: 1350, s: .78, o: 0, r: 0 }], [36.8, { y: 482, o: 1 }, 1], [40.2, { x: 330, y: 500, s: .46 }, .9], [43.3, { x: -350, o: 0 }, .8]],
    },
    tall: {
      T: [[36.7, { o: 0 }, .6], [40.2, { x: 450, y: 820, s: .59 }, .01], [40.3, { o: 1 }, .8], [43.5, { y: 560, s: .6 }, 1], [46.8, { y: 440 }, .9], [50.2, { y: 560 }, .8]],
      B: [[0, { x: 620, y: 1650, s: .52, o: 0, r: 0 }], [47.6, { y: 880, o: 1 }, .7], [50.1, { y: 1650, o: 0 }, .6]],
      G: [[0, { x: 450, y: 1600, s: .66, o: 0, r: 0 }], [36.8, { y: 470, o: 1 }, 1], [40.2, { y: 350, s: .42 }, .9], [43.3, { x: -350, o: 0 }, .8]],
    },
  };
  for (const v in GLASS) for (const k in GLASS[v]) cams[v][k] = [...(cams[v][k] || []), ...GLASS[v][k]].sort((a, b) => a[0] - b[0]);
  const add = (list, ...x) => { list.push(...x); list.sort((a, b) => a[0] - b[0]); };
  add(S.chapters, [36.7, 'AI 眼鏡']);
  S.captions.find(c => c[0] === 25)[2] = '手機、平板掃 QR Code 加入';
  add(S.captions, [36.9, 40.3, '也可以戴上 AI 眼鏡，開口就能問'], [40.5, 43.4, '不管用哪一種，都在同一堂課'], [43.6, 46.4, '學生問了什麼，老師也看得到'], [46.7, 50.66, '老師也能用眼鏡拍，分給小組觀察']);
  add(S.states.T, [40, 'q2d', .01], [43.4, 'q4', .4], [46.2, 'ev0', .4], [47.7, 'ev1', .15], [49.4, 'ev2', .2], [49.9, 'ev3', .2], [50.6, 'q2d', .3]);
  S.states.G = [[0, 'e0'], [38, 'e1', .25], [38.9, 'e2', .25], [40, 'e3', .12]];
  S.states.B = [[0, 'pe0'], [49.2, 'pe1', .15]];
  add(S.focus, [44.2, 'T', '[class*=threads] > :last-child', 1.55, 'q4', .8], [45.9, 'T', null, 1, null, .5]);
  add(S.scrolls, [0, 'T', 'q4', 0, 0], [43.5, 'T', 'q4', 0, 0]);
  add(S.cursor, [37.9, 'G', 'button::問小幫手', 1, .6], [39.9, 'G', 'button::拍照', 1, .6], [47.6, 'T', g2, 1, .7], [49.1, 'B', 'button::送出回應', 1, .4]);
  add(S.fly, [41, 42.1, 'G', '.shot', 'T', card9, 'e3', 'q2d', LEAF9], [47.8, 48.6, 'T', '[class*=media] svg', 'B', 'img', 'ev1', 'pe0', LEAFT]);
  function glassScene(t) {
    const tall = A.tall, o = clamp((t - 37.1) / .5) * (1 - clamp((t - 40.1) / .4)) * (A.expand ? 0 : 1), box = $('#real'); box.style.opacity = o; box.style.visibility = o ? 'visible' : 'hidden';
    if (o) { const P = tall ? [[70, 790, 440, 280, -2], [540, 770, 260, 190, 2], [540, 975, 260, 175, -1]] : [[1100, 190, 440, 276, 2], [1090, 505, 214, 166, -2], [1326, 505, 224, 156, 1.5]];
      $$('figure', box).forEach((e, i) => { const [x, y, w, h, a] = P[i], q = out((t - 37.1 - i * .25) / .7); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;opacity:${q};transform:translateY(${(1 - q) * 60}px) rotate(${a}deg)`; });
      $('p', box).style.cssText = tall ? 'left:70px;top:1095px' : 'left:1096px;top:700px'; }
    /* 9 號那張照片：從眼鏡飛到了才出現在老師這邊 */
    const T = A.dev('T'); for (const n of ['q2a', 'q2b', 'q2c', 'q2d']) { const L = T?.lay.get(n); if (!L?.ok) continue; const c = L.c9 ??= card9(L.scr); if (c) c.style.visibility = T.over || t >= 42 ? '' : 'hidden'; }
    /* 老師端的對話牆：捲到 9 號 */
    const Q = T?.cur; if (Q?.n === 'q4' && !T.over) { let e = $('[class*=threads] > :last-child', Q.scr); while (e && e !== Q.scr && e.scrollHeight <= e.clientHeight + 4) e = e.parentElement; if (e && e.scrollTop < 60) e.scrollTop = 9999; }
    $('#truth').textContent = t > CUT && t < CUT + GAP ? '課堂照片為實拍，眼鏡與平板為示意' : '真實產品介面，紙飛機照片為課堂實拍，人名與文字皆為虛構';
  }

  /* ── 自由探索的接線：[裝置, 在哪些畫面, 元件, 去哪] ── */
  const no = e => +(e.textContent.match(/\d+/) || [0])[0];
  const SHOW = 15, idx = L => (L.n === 'show7' ? SHOW : +L.n.slice(6)), show = i => (i === SHOW ? 'show7' : 'show_p' + i);
  const photos = r => $$('[class*=photoMeta]', r).filter(e => e.getClientRects().length).map(e => e.closest('button')).filter(Boolean);
  const flip = by => (d, e, L) => { d.over = show((idx(L) + by + SHOW + 1) % (SHOW + 1)); };
  const pick = (d, e) => { const g = e.parentElement; $$('button', g).forEach(b => { b.setAttribute('aria-pressed', b === e); b.setAttribute('data-on', b === e); }); };
  const toast = s => () => A.tip(s);
  const CLASS = /^(j\d|q\d.*|sum.*|ev\d|ev_pair)$/, DESK = /^(home|courses|new\d|goals.*|guide|wall|w\d+|lesson|chats|drafts|g\d|g_.*)$/;
  const nav = [['首頁', 'home'], ['課程與備課', 'courses'], ['學習歷程', 'wall'], ['學習分析', 'lesson']];
  S.wires = [
    ...nav.map(([n, to]) => ['T', DESK, `nav a::=${n}`, to]),
    ['T', /^home$/, 'button::準備上課', 'j4'], ['T', /^home$/, '[class*=course]::自然與生活科技', 'goals2'], ['T', /^courses$/, 'button::新增課程', 'new0'], ['T', /^courses$/, '[class*=enter],a::進入課程', 'goals2'], ['T', /^new0$/, 'button::建立課程', 'new1'], ['T', /^new1$/, 'button::建立課程', 'goals1'],
    ['T', /^goals[12]$/, 'button::=編輯', 'goals_e0'], ['T', /^goals_e\d$/, 'button::=儲存', 'goals2'], ['T', /^goals_e\d$/, 'button::=取消', 'goals2'], ['T', /^goals/, 'button::AI 引導', 'guide'], ['T', /^goals/, 'button::開始上課', 'j4'], ['T', /^guide$/, 'button::回到備課', 'goals2'], ['T', /^guide$/, '[class*=segBtn]', pick],
    ['T', CLASS, 'button::=1開始上課', 'j4'], ['T', CLASS, 'button::=2教師導學', 'q2d'], ['T', CLASS, 'button::=3學習摘要', 'sum'], ['T', /^j\d$/, 'button::開始收學生的回答', 'q2d'],
    ...[[1, 'q1'], [2, 'q2d'], [3, 'q3'], [4, 'q4'], [5, 'q5']].map(([n, to]) => ['T', CLASS, r => $$('button', r).find(e => new RegExp(`^${n}[\\s\\u3000]*(紙飛機|拍我的|誰托住|跟小幫手|寫一句)`).test(e.textContent.trim()) && e.getClientRects().length), to]),
    ['T', /^q1$/, 'header button::AI 教學顧問', 'q1_ai'], ['T', /^q1_ai$/, 'header button::AI 教學顧問', 'q1'], ['T', /^sum$/, 'header button::AI 教學顧問', 'sum_ai'], ['T', /^sum$/, 'button::打開教師洞察', 'sum_ai'], ['T', /^sum_ai$/, 'header button::AI 教學顧問', 'sum'], ['T', /^(q2.|q3|q4|q5|j\d)$/, 'header button::AI 教學顧問', 'sum_ai'],
    ['T', /^q2[a-d]$/, photos, (d, e, L) => { d.over = show(Math.min(SHOW, photos(L.scr).indexOf(e))); }],
    ['T', /^show/, r => $$('[role=dialog] button', r).find(e => /關閉/.test(e.getAttribute('aria-label') || '')), 'q2d'], ['T', /^show/, r => $$('[role=dialog] button', r).find(e => /上一/.test(e.getAttribute('aria-label') || '')), flip(-1)], ['T', /^show/, r => $$('[role=dialog] button', r).find(e => /下一/.test(e.getAttribute('aria-label') || '')), flip(1)],
    ['T', CLASS, 'button::結束這堂課', 'wall'],
    ['T', /^(wall|w\d+|chats|drafts)$/, '[role=tab]::=作品牆', 'wall'], ['T', /^(wall|w\d+|chats|drafts)$/, '[role=tab]::=AI 對話', 'chats'], ['T', /^(wall|w\d+|chats|drafts)$/, '[role=tab]::=多版本', 'drafts'],
    ['T', /^wall$/, 'button::=展開', (d, e) => { d.over = 'w' + no(e.closest('header')); }], ['T', /^(wall|w\d+)$/, r => $$('select', r).filter(e => /1 號/.test(e.textContent)), (d, e) => { const n = (e.selectedOptions[0]?.textContent.match(/^\d+/) || [])[0]; d.over = n ? 'w' + n : 'wall'; }], ['T', /^w\d+$/, 'button::回到全班', 'wall'],
    ['T', /^(lesson|g.*)$/, '[role=tab]::=一堂課', 'lesson'], ['T', /^(lesson|g\d.*|g_.*)$/, '[role=tab]::=學習目標達成', 'g1'], ['T', /^g0$/, 'button::請 AI 判讀', 'g1'],
    ['T', /^(g1|g_.*)$/, r => $$('main button', r).filter(e => /^\d+ 號 /.test(e.textContent.trim()) && e.getClientRects().length), (d, e) => { d.over = 'g_' + no(e); }],
    ['T', /^g_/, 'button::=有達到', (d, e, L) => { d.over = L.n.replace(/[yn]$/, '') + 'y'; }], ['T', /^g_/, 'button::=還沒有', (d, e, L) => { d.over = L.n.replace(/[yn]$/, '') + 'n'; }], ['T', /^g_/, 'button::看他的完整學習歷程', (d, e, L) => { d.over = 'w' + parseInt(L.n.slice(2), 10); }], ['T', /^g_/, r => $$('button', r).find(e => /關閉/.test(e.getAttribute('aria-label') || '') && e.getClientRects().length), 'g1'],
    ['P', /^p[01]$/, r => $$('button', r).filter(e => /^\d+$/.test(e.textContent.trim())), (d, e) => { if (no(e) === 7) d.over = 'p1'; else A.tip('示範課裡，你是 7 號豆豆'); }], ['P', /^p1$/, 'button::我是 7 號', d => { d.over = 'p2'; const T = A.dev('T'); if (/^j/.test(T.cur?.n)) T.over = 'j4'; }], ['P', /^p[2-5]$/, 'button::換座號', 'p0'],
    ['P', /^p[25]$/, 'label::加照片', 'p3'],
    ['P', /^p[34]$/, 'button::=送出', (d, e, L) => { const v = ($('textarea', L.scr).value.trim() || LEAF).slice(0, 60); S.say(v === LEAF ? '' : v); d.over = 'p5'; const T = A.dev('T'); T.over = 'q2d'; A.toss = { t: performance.now() / 1000 + .15, from: 'img', a: L.n, to: card7, b: 'q2d' }; setTimeout(() => { const q = T.lay.get('q2d'); const c = q?.ok && card7(q.scr); if (c) { let s = c.parentElement; while (s && s.scrollHeight <= s.clientHeight + 4) s = s.parentElement; if (s) s.scrollTop += c.getBoundingClientRect().top - 330; } A.dirty(); }, 60); }],
    ['G', /^e[012]$/, 'button::問小幫手', 'e2'], ['G', /^e\d$/, 'button::換成平板', 'eb'], ['G', /^eb$/, 'button::換回眼鏡', 'e0'], ['G', /^e3$/, 'button::再看一次', 'e0'],
    ['G', /^e[012]$/, 'button::拍照', d => { d.over = 'e3'; const T = A.dev('T'); if (T.cam.o > .5) { T.over = 'q2d'; A.toss = { t: performance.now() / 1000 + .15, dev: 'G', from: '.shot', a: 'e3', to: card9, b: 'q2d', img: LEAF9 }; } else A.tip('照片送到老師的課堂了'); }],
    ['T', /^ev\d$/, g2, d => { d.over = 'ev1'; A.dev('B').over = 'pe0'; }], ['T', /^ev\d$/, 'button::=先不給', 'ev0'], ['T', /^ev\d$/, r => $$('button', r).filter(e => /^(全班|第 [134] 組)$/.test(e.textContent.trim()) && e.getClientRects().length), toast('示範課裡，老師把這張分給第 2 組')], ['T', /^ev(\d|_pair)$/, 'button::回到課堂', 'q2d'],
    ['T', /^ev\d$/, 'button::放大給全班看', 'ev_show'], ['T', /^ev_show$/, r => $$('[role=dialog] button', r).find(e => /關閉/.test(e.getAttribute('aria-label') || '')), 'ev3'], ['T', /^ev\d$/, 'button::再配對一支', 'ev_pair'], ['T', /^ev_pair$/, 'button::收起來', 'ev0'],
    ['B', /^pe0$/, 'button::送出回應', d => { d.over = 'pe1'; const T = A.dev('T'); if (/^ev/.test(T.cur?.n)) T.over = 'ev3'; }],
    ['S', /^s\d$/, 'header button::AI 行政助手', (d, e, L) => { d.over = L.n === 's0' ? 's1' : 's0'; }], ['S', /^s1$/, 'button::整理全校教學使用概況', 's2'], ['S', /^s1$/, 'button::我要如何管理教師帳號', 's3'], ['S', /^s[23]$/, 'button::新對話', 's1'],
    ['R', /^r0$/, r => $$('tr', r).filter(e => /^五年甲班/.test(e.textContent.trim())).flatMap(e => $$('a', e)), 'r1'], ['R', /^r[12]$/, 'button::=學習成效', 'r2'], ['R', /^r[12]$/, 'button::=課堂學習歷程', 'r1'], ['R', /^r[12]$/, r => $$('a,button', r).find(e => e.textContent.trim() === '研究發現工作台' && e.getClientRects().length), 'r0'],
  ];
})();
