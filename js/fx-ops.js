/* NEUTRAL: two drawings that play once, by themselves, when half of each is in view.
   data-fx="totonoeru"  … マニュアルの前に業務を整える (messy tasks → measured → reduced → one flow → a phone manual → a monthly loop)
   data-fx="sanjunichi" … 新人の最初の30日 (a light climbs the line; each moment blooms)
   Never tied to the scroll. Reduced motion shows the finished drawing. Phones (≤900px) get their own taller drawing. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = matchMedia('(max-width: 900px)');
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const out = k => 1 - Math.pow(1 - k, 3);
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, d) => clamp((t - a) / d);
  const J = i => { const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return a - Math.floor(a); }; // fixed scatter, same every visit
  const set = (n, o) => { for (const k in o) n.setAttribute(k, o[k]); };
  const PRISM = id => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#1D7048"/><stop offset=".55" stop-color="#2E9C74"/><stop offset="1" stop-color="#4FBF95"/></linearGradient>`;

  function mount(el, build) {
    const host = el.querySelector('.fxo-stage');
    let api, played = reduce, raf;
    const render = () => { api = build(mq.matches, el, host); host.classList.toggle('fxo-still', played); api.draw(played ? api.end : 0); };
    render();
    mq.addEventListener('change', () => { cancelAnimationFrame(raf); render(); });
    if (played) return;
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect(); played = true;
      const t0 = performance.now();
      const run = now => { const t = (now - t0) / 1000; api.draw(Math.min(t, api.end)); if (t < api.end) raf = requestAnimationFrame(run); };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.5 });
    io.observe(host);
  }

  /* ================= マニュアルの前に業務を整える ================= */
  // name, minutes a day (an example), what happens to it: k keep / w Web予約 / q Web問診 / x stop doing it
  const TASKS = [
    ['電話での予約', 42, 'w'], ['会計', 30, 'k'], ['予約の変更', 28, 'w'], ['問診票の記入', 24, 'q'],
    ['台帳への転記', 22, 'x'], ['予約の確認電話', 20, 'w'], ['保険証の確認', 18, 'k'], ['書類のコピー', 16, 'x'],
    ['申し送り', 14, 'k'], ['二重の確認', 12, 'x'], ['次回の予約', 12, 'k'], ['診察の呼び出し', 10, 'k']];
  const FLOW = ['保険証の確認', '?初診か', '診察の呼び出し', '会計', '?次回が要るか', '次回の予約', '申し送り'];
  const S = [0, .7, 2.0, 3.3, 4.8, 6.1], DUR = .9;

  function totonoeru(phone, el, host) {
    const steps = [...el.querySelectorAll('.fxo-stages li')];
    const D = phone
      ? { W: 600, H: 720, fs: 23, th: 44, rx: 14, tw: 226, bx: 14, bpm: 230 / 42, cols: [16], per: 12, y0: 12, row: 58, pad: 22,
          lane: { x: 16, w: 568, h: 80, y: [330, 610] }, pw: 160, phh: 44, pill: { q: 120, w: 480 }, dz: 30,
          ph: { x: 180, y: 40, w: 240, h: 440, rx: 34, hy: 52, hs: 26, sy: 68, sh: 42, ss: 20, ry: 130, rh: 44, rs: 56, pad: 14 },
          loop: { cx: 300, cy: 260, rx: 280, ry: 260 }, ll: [[300, 566]], la: 'middle', lfs: 24, df: 22, lfsLane: 23, rs: .9 }
      : { W: 1200, H: 560, fs: 16, th: 44, rx: 12, tw: 170, bx: 16, bpm: 300 / 42, cols: [40, 620], per: 6, y0: 40, row: 64, pad: 20,
          lane: { x: 40, w: 1120, h: 84, y: [452, 452] }, pw: 150, phh: 44, dz: 28,
          ph: { x: 500, y: 50, w: 200, h: 360, rx: 30, hy: 42, hs: 17, sy: 56, sh: 30, ss: 13.5, ry: 102, rh: 38, rs: 48, pad: 12 },
          loop: { cx: 600, cy: 230, rx: 340, ry: 205 }, ll: [[958, 214], [958, 244]], la: 'start', lfs: 20, df: 16, lfsLane: 20, rs: 1 };
    const tl = s => s.length * D.fs; // all names are full-width
    const laneCy = k => lerp(D.lane.y[0], D.lane.y[1], k) + D.lane.h / 2;

    // the decided flow: tiles and decision diamonds in one line (across on wide screens, down on phones)
    const items = []; let cur;
    const size = n => n[0] === '?' ? (phone ? 48 : 40) : tl(n) + D.pad * 2;
    if (phone) {
      cur = 20;
      FLOW.forEach(n => { const s = n[0] === '?' ? 48 : D.th, w = size(n); items.push({ n, x: 300 - w / 2, y: cur, w, h: s, cx: 300, cy: cur + s / 2 }); cur += s + 30; });
    } else {
      const total = FLOW.reduce((a, n) => a + size(n), 0) + (FLOW.length - 1) * 34, fy = 200;
      cur = (D.W - total) / 2;
      FLOW.forEach(n => { const w = size(n), h = n[0] === '?' ? 40 : D.th; items.push({ n, x: cur, y: fy - h / 2, w, h, cx: cur + w / 2, cy: fy }); cur += w + 34; });
    }
    const dias = items.filter(i => i.n[0] === '?');
    const pillX = phone ? D.pill : { q: dias[0].cx, w: dias[1].cx };
    const kept = FLOW.filter(n => n[0] !== '?');

    // every tile's six poses: cloud, measured, reduced, decided, taught, kept up
    const tiles = TASKS.map(([n, m, f], i) => {
      const st = [], w0 = D.tw, tx0 = (w0 - tl(n)) / 2;
      // cloud: a loose jittered grid, tilted
      const cc = phone ? 2 : 4, cr = phone ? 6 : 3, cell = (i * 5) % 12, col = cell % cc, row = Math.floor(cell / cc);
      const cw = phone ? 290 : 228, ch = phone ? 112 : 118, gx = (D.W - cc * cw) / 2, gy = phone ? 24 : 46;
      const cx0 = gx + col * cw + (cw - w0) / 2 + (J(i) - .5) * cw * (phone ? .5 : .75) + (row % 2 ? cw * .22 : -cw * .1);
      st[0] = { x: Math.min(D.W - w0 - 12, Math.max(12, cx0)), y: gy + row * ch + (J(i + 9) - .5) * ch * .7, w: w0, h: D.th, s: 1, o: 1, r: (J(i + 3) - .5) * 22, bar: 0, tx: tx0 };
      st[1] = { ...st[0], x: D.cols[Math.floor(i / D.per)], y: D.y0 + (i % D.per) * D.row, r: 0, bar: 1 };
      if (f === 'k') {
        const j = kept.indexOf(n), it = items.find(x => x.n === n), ki = TASKS.filter(t => t[2] === 'k').findIndex(t => t[0] === n);
        st[2] = { ...st[1], x: D.cols[0], y: D.y0 + ki * D.row };
        st[3] = { ...st[2], x: it.x, y: it.y, w: it.w, bar: 0, tx: D.pad };
        st[4] = { ...st[3], x: D.ph.x + D.ph.pad, y: D.ph.y + D.ph.ry + j * D.ph.rs, w: (D.ph.w - D.ph.pad * 2) / D.rs, h: D.ph.rh / D.rs, s: D.rs, tx: phone ? 14 : 12 }; // phones shrink the row a touch so the check never meets the longest name
      } else if (f === 'x') {
        st[2] = { ...st[1], x: st[1].x + 60, y: st[1].y - 26, s: .94, o: 0, bar: 0 };
      } else {
        const s = .42, cx = pillX[f];
        st[2] = { ...st[1], x: cx - w0 * s / 2, y: laneCy(0) - D.th * s / 2, s, o: 0, bar: 0 };
      }
      for (let k = 3; k < 6; k++) st[k] = st[k] || st[k - 1];
      st[5] = st[4];
      return { n, m, f, st, kj: kept.indexOf(n) };
    });

    // loop of the last stage
    const L = D.loop, a0 = -100, sweep = 318, P = a => [L.cx + L.rx * Math.cos(a * Math.PI / 180), L.cy + L.ry * Math.sin(a * Math.PI / 180)];
    const lp = []; for (let a = a0; a <= a0 + sweep + 1e-6; a += 2) lp.push(P(a));
    const loopD = 'M' + lp.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
    const ae = (a0 + sweep) * Math.PI / 180, end = P(a0 + sweep), tg = [-L.rx * Math.sin(ae), L.ry * Math.cos(ae)], tn = Math.hypot(...tg), u = [tg[0] / tn, tg[1] / tn];
    const ah = phone ? 16 : 13, head = `M${end[0] + u[0] * ah} ${end[1] + u[1] * ah} L${end[0] - u[1] * ah * .6} ${end[1] + u[0] * ah * .6} L${end[0] + u[1] * ah * .6} ${end[1] - u[0] * ah * .6} Z`;
    const ticks = Array.from({ length: 12 }, (_, i) => ({ f: (i + 1) / 13, p: P(a0 + sweep * (i + 1) / 13) }));

    // connectors between flow items, branches from the two questions down to the systems that answer them
    const cons = items.slice(1).map((b, i) => { const a = items[i];
      return phone ? `M300 ${a.y + a.h + 5} L300 ${b.y - 7}` : `M${a.x + a.w + 5} ${a.cy} L${b.x - 7} ${b.cy}`; });
    const pillTop = D.lane.y[1] + (D.lane.h - D.phh) / 2;
    const branches = phone
      ? [`M${dias[0].cx - 26} ${dias[0].cy} C120 ${dias[0].cy} 120 ${dias[0].cy + 160} 120 ${pillTop - 6}`,
         `M${dias[1].cx + 26} ${dias[1].cy} C480 ${dias[1].cy} 480 ${dias[1].cy + 110} 480 ${pillTop - 6}`]
      : dias.map(d => `M${d.cx} ${d.cy + 26} L${d.cx} ${pillTop - 6}`);

    const ph = D.ph, fs = D.fs;
    host.innerHTML = `<svg viewBox="0 0 ${D.W} ${D.H}" font-size="${fs}">
      <defs>${PRISM('fxoP')}<linearGradient id="fxoL" gradientUnits="userSpaceOnUse" x1="${L.cx - L.rx}" x2="${L.cx + L.rx}" y1="0" y2="0"><stop offset="0" stop-color="#1D7048"/><stop offset=".55" stop-color="#2E9C74"/><stop offset="1" stop-color="#4FBF95"/></linearGradient>
        <marker id="fxoA" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="${phone ? 7 : 6}" markerHeight="${phone ? 7 : 6}" orient="auto-start-reverse"><path d="M1 1 L8 5 L1 9" fill="none" stroke="#9AA6BD" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>
        <filter id="fxoG" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <g class="fxo-loop">
        <path class="glow" d="${loopD}" fill="none" stroke="url(#fxoL)" stroke-width="10" opacity=".25" filter="url(#fxoG)"/>
        <path class="ln" d="${loopD}" fill="none" stroke="url(#fxoL)" stroke-width="${phone ? 4 : 3}" stroke-linecap="round"/>
        <path class="hd" d="${head}" fill="#4FBF95"/>
        ${ticks.map(k => `<circle class="tk" cx="${k.p[0].toFixed(1)}" cy="${k.p[1].toFixed(1)}" r="${phone ? 6 : 4.5}" fill="#fff" stroke="#2E9C74" stroke-width="${phone ? 3 : 2.5}"/>`).join('')}
        <text class="lb" text-anchor="${D.la}" font-size="${D.lfs}">${phone ? '' /* phones already show 毎月測って更新する right above */
          : `<tspan x="${D.ll[0][0]}" y="${D.ll[0][1]}">毎月はかって</tspan><tspan x="${D.ll[1][0]}" y="${D.ll[1][1]}">手順を更新する</tspan>`}</text>
      </g>
      <g class="fxo-lane"><rect x="${D.lane.x}" y="0" width="${D.lane.w}" height="${D.lane.h}" rx="${D.lane.h / 2}"/>
        <text x="${phone ? 300 : D.lane.x + 34}" y="${D.lane.h / 2 + D.lfsLane * .36}" text-anchor="${phone ? 'middle' : 'start'}" font-size="${D.lfsLane}">仕組みに任せる</text>
        ${['q', 'w'].map(f => `<g class="fxo-pill" data-f="${f}"><rect x="${-D.pw / 2}" y="${-D.phh / 2}" width="${D.pw}" height="${D.phh}" rx="${D.phh / 2}" fill="url(#fxoP)"/>
          <text x="0" y="${fs * .36}" text-anchor="middle">${f === 'q' ? 'Web問診' : 'Web予約'}</text></g>`).join('')}</g>
      ${cons.map(d => `<path class="fxo-con" d="${d}" marker-end="url(#fxoA)"/>`).join('')}
      ${branches.map(d => `<path class="fxo-branch" d="${d}"/>`).join('')}
      ${dias.map(d => `<g class="fxo-dia"><rect x="${-D.dz / 2}" y="${-D.dz / 2}" width="${D.dz}" height="${D.dz}" rx="4" transform="rotate(45)"/>
        <text ${phone ? `x="38" y="${D.df * .36}" text-anchor="start"` : `x="0" y="-32" text-anchor="middle"`} font-size="${D.df}">${d.n.slice(1)}</text></g>`).join('')}
      <g class="fxo-phone">
        <rect class="body" x="${ph.x}" y="${ph.y}" width="${ph.w}" height="${ph.h}" rx="${ph.rx}"/>
        <rect class="screen" x="${ph.x + 7}" y="${ph.y + 7}" width="${ph.w - 14}" height="${ph.h - 14}" rx="${ph.rx - 6}"/>
        <text class="ttl" x="${ph.x + ph.pad + 2}" y="${ph.y + ph.hy}" font-size="${ph.hs}">受付の手順</text>
        <rect class="search" x="${ph.x + ph.pad}" y="${ph.y + ph.sy}" width="${ph.w - ph.pad * 2}" height="${ph.sh}" rx="${ph.sh / 2}"/>
        <text class="hint" x="${ph.x + ph.pad + 14}" y="${ph.y + ph.sy + ph.sh / 2 + ph.ss * .36}" font-size="${ph.ss}">やりたいことで探す</text>
      </g>
      ${tiles.map(t => `<g class="fxo-tile"><rect class="bg" rx="${D.rx}"/>
        <rect class="bar" height="${phone ? 12 : 10}" rx="${phone ? 6 : 5}" fill="url(#fxoP)"/><text class="min" font-size="${phone ? 21 : 14.5}">${t.m}分</text>
        <text class="nm">${t.n}</text>${t.f === 'x' ? '<line class="strike"/>' : ''}
        ${t.f === 'k' ? `<g class="ck"><circle r="${phone ? 12 : 9}"/><path d="${phone ? 'M-5 0 L-1.5 4 L6 -4' : 'M-4 0 L-1 3.2 L4.6 -3.2'}" fill="none" stroke="#fff" stroke-width="${phone ? 2.6 : 2.2}" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''}</g>`).join('')}
    </svg>`;

    const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
    const tg_ = $$('.fxo-tile'), lane = $('.fxo-lane'), pills = $$('.fxo-pill'), conEls = $$('.fxo-con'), brEls = $$('.fxo-branch'), diaEls = $$('.fxo-dia');
    const phoneEl = $('.fxo-phone'), loopLn = $('.fxo-loop .ln'), loopGl = $('.fxo-loop .glow'), loopHd = $('.fxo-loop .hd'), tkEls = $$('.fxo-loop .tk'), loopLb = $('.fxo-loop .lb');
    const len = loopLn.getTotalLength();
    [loopLn, loopGl].forEach(p => p.style.strokeDasharray = len);
    const conLen = conEls.map(c => { const l = c.getTotalLength(); c.style.strokeDasharray = l; return l; });
    const ord = [ // per stage, the order tiles move in (a soft wave)
      null, TASKS.map((_, i) => i), TASKS.map((t, i) => t[2] === 'k' ? 4 : i * .6), TASKS.map(t => Math.max(0, kept.indexOf(t[0]))), TASKS.map(t => Math.max(0, kept.indexOf(t[0]))), TASKS.map(() => 0)];
    const END = S[5] + 2.3;

    const draw = t => {
      const K = S.map((s, i) => i ? ease(seg(t, s, DUR)) : 1);
      // the five verbs along the top
      const at = S.filter((s, i) => i && t >= s).length - 1;
      steps.forEach((li, i) => { li.classList.toggle('on', i === at || (t >= END && i === 4)); li.classList.toggle('done', i < at); });
      if (at < 0) steps[0] && phone && steps[0].classList.add('on'); // phones: show the first sentence while waiting

      tiles.forEach((tile, i) => {
        let c = { ...tile.st[0] };
        // the cloud drifts a little before it settles
        const fl = (1 - K[1]) * (phone ? 5 : 4);
        c.x += Math.sin(t * 1.6 + i) * fl; c.y += Math.cos(t * 1.3 + i * 2) * fl;
        for (let s = 1; s < 6; s++) {
          const k = ease(seg(t, S[s] + ord[s][i] * .045, DUR));
          if (k > 0) for (const key in c) c[key] = lerp(c[key], tile.st[s][key], k);
        }
        const g = tg_[i], [bg, bar, mn, nm] = g.children;
        g.setAttribute('transform', `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) rotate(${c.r.toFixed(2)} ${c.w / 2} ${c.h / 2}) scale(${c.s.toFixed(3)})`);
        g.style.opacity = c.o.toFixed(3);
        set(bg, { width: c.w.toFixed(1), height: c.h.toFixed(1) });
        const barIn = out(seg(t, S[1] + .35 + i * .05, .9)) * c.bar, bw = tile.m * D.bpm * barIn;
        set(bar, { x: c.w + D.bx, y: c.h / 2 - (phone ? 6 : 5), width: Math.max(bw, 0).toFixed(1) });
        bar.style.opacity = barIn > .01 ? 1 : 0;
        set(mn, { x: (c.w + D.bx + bw + 10).toFixed(1), y: c.h / 2 + (phone ? 21 : 14.5) * .36 });
        mn.style.opacity = clamp(barIn * 1.5 - .5).toFixed(2);
        set(nm, { x: c.tx.toFixed(1), y: (c.h / 2 + fs * .36).toFixed(1) });
        if (tile.f === 'x') {
          const sk = out(seg(t, S[2] - .1 + i * .03, .45)), stk = g.querySelector('.strike');
          g.classList.toggle('gone', sk > 0); stk.style.opacity = sk > 0 ? 1 : 0;
          set(stk, { x1: c.tx - 4, x2: c.tx - 4 + (tl(tile.n) + 8) * sk, y1: c.h / 2, y2: c.h / 2 });
        }
        if (tile.f === 'k') {
          const ck = out(seg(t, S[4] + .9 + tile.kj * .22, .5)), r = phone ? 12 : 9;
          const ckEl = g.querySelector('.ck');
          ckEl.setAttribute('transform', `translate(${c.w - (phone ? 14 : 12) - r} ${c.h / 2}) scale(${ck.toFixed(3)})`);
          ckEl.style.opacity = ck;
        }
      });

      // the systems lane; its pills bloom as the moved tasks land in them
      lane.style.opacity = K[2].toFixed(3);
      lane.setAttribute('transform', `translate(0 ${lerp(D.lane.y[0], D.lane.y[1], K[3]).toFixed(1)})`);
      pills.forEach(p => { const k = out(seg(t, S[2] + .75, .6)), f = p.dataset.f;
        p.setAttribute('transform', `translate(${pillX[f]} ${D.lane.h / 2}) scale(${(.6 + .4 * k).toFixed(3)})`); p.style.opacity = k; });
      // decide: arrows draw in, questions bloom, then all of it folds away into the phone
      const fold = K[4];
      conEls.forEach((c, i) => { const k = out(seg(t, S[3] + .4 + i * .07, .45)); c.style.strokeDashoffset = conLen[i] * (1 - k); c.style.opacity = (clamp(k * 4) * (1 - fold)).toFixed(3); });
      brEls.forEach((b, i) => { b.style.opacity = (out(seg(t, S[3] + .7 + i * .15, .5)) * (1 - fold) * .75).toFixed(3); });
      diaEls.forEach((d, i) => { const k = out(seg(t, S[3] + .35 + i * .15, .55)), it = dias[i];
        const x = lerp(it.cx, ph.x + ph.w / 2, fold), y = lerp(it.cy, ph.y + ph.h / 2, fold);
        d.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * (1 - fold * .6)).toFixed(3)})`); d.style.opacity = (k * (1 - fold)).toFixed(3); });
      const pk = out(seg(t, S[4] - .1, .9));
      phoneEl.style.opacity = pk; phoneEl.setAttribute('transform', `translate(0 ${((1 - pk) * 18).toFixed(1)})`);
      // keep going: a loop around the manual, one mark per month
      const lk = ease(seg(t, S[5], 1.6));
      [loopLn, loopGl].forEach(p => p.style.strokeDashoffset = len * (1 - lk));
      loopHd.style.opacity = clamp((lk - .93) * 14);
      tkEls.forEach((e, i) => { const k = out(clamp((lk - ticks[i].f) * 6)); e.style.opacity = k; e.setAttribute('r', ((phone ? 6 : 4.5) * (.4 + .6 * k)).toFixed(2)); });
      loopLb.style.opacity = out(seg(t, S[5] + 1.1, .8));
    };
    return { draw, end: END };
  }

  /* ================= 新人の最初の30日 ================= */
  function sanjunichi(phone, el, host) {
    const lis = [...el.querySelectorAll('.fxs-list li')];
    const ms = lis.map(li => ({ d: +li.dataset.day, t: li.querySelector('b').textContent }));
    const D = phone
      ? { W: 600, H: 476, X0: 24, X1: 576, T: 84, B: 410, fs: 23, gfs: 25, tk: [[0, 'はじめ'], [30, '30日'], [60, '60日'], [90, '90日']] }
      : { W: 1200, H: 440, X0: 40, X1: 1160, T: 74, B: 386, fs: 15, gfs: 19, tk: ms.map(m => [m.d, m.t]).concat([[60, '60日'], [90, '90日']]) };
    const X = d => D.X0 + d / 90 * (D.X1 - D.X0), Y = v => D.B - v / 100 * (D.B - D.T);
    // with a set way of teaching: steep, settles by day 30. without: the same level only near day 90 (an example, not a promise)
    const nv = d => 4 + 96 * (1 - Math.pow(1 - Math.min(d, 30) / 30, 2.2));
    const av = d => { const u = d / 90; return 4 + 96 * (3 * u * u - 2 * u * u * u); };
    const ds = []; for (let d = 0; d <= 90 + 1e-9; d += .25) ds.push(d);
    const pts = f => ds.map(d => `${X(d).toFixed(1)} ${Y(f(d)).toFixed(1)}`);
    const nl = 'M' + pts(nv).join(' L'), al = 'M' + pts(av).join(' L');
    const area = nl + ' L' + pts(av).reverse().join(' L') + ' Z';
    const yb = Y(100) - (phone ? 26 : 24), x30 = X(30), x90 = X(90);
    host.innerHTML = `<svg viewBox="0 0 ${D.W} ${D.H}" font-size="${D.fs}">
      <defs>${PRISM('fxsS').replace('#1D7048','#2350E8').replace('#2E9C74','#4E7BEF').replace('#4FBF95','#6E8BF5')}
        <linearGradient id="fxsA" x1="0" x2="1"><stop offset="0" stop-color="#2350E8" stop-opacity=".16"/><stop offset="1" stop-color="#6E8BF5" stop-opacity=".1"/></linearGradient>
        <filter id="fxsG" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
        <clipPath id="fxsC"><rect x="0" y="0" height="${D.H}" width="0"/></clipPath></defs>
      <line x1="${D.X0}" x2="${D.X1}" y1="${Y(100)}" y2="${Y(100)}" stroke="#DDE2EA" stroke-width="1.5" stroke-dasharray="3 7"/>
      <text class="fxs-top" x="${D.X0}" y="${Y(100) - (phone ? 16 : 14)}" font-size="${D.fs}">ひとり立ち</text>
      <line x1="${D.X0}" x2="${D.X1}" y1="${D.B}" y2="${D.B}" stroke="#C9CED8" stroke-width="1.5"/>
      ${ms.map(m => `<g class="fxs-pt"><line class="drop" x1="${X(m.d)}" x2="${X(m.d)}" y1="${Y(nv(m.d)) + 10}" y2="${D.B}"/>
        <circle class="ring" cx="${X(m.d)}" cy="${Y(nv(m.d))}" r="${phone ? 9 : 7}"/><circle class="dot" cx="${X(m.d)}" cy="${Y(nv(m.d))}" r="${phone ? 8 : 6.5}"/></g>`).join('')}
      <g clip-path="url(#fxsC)">
        <path d="${area}" fill="url(#fxsA)"/>
        <path d="${al}" fill="none" stroke="#A3AAB5" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
        <path d="${nl}" fill="none" stroke="url(#fxsS)" stroke-width="10" opacity=".3" filter="url(#fxsG)"/>
        <path d="${nl}" fill="none" stroke="url(#fxsS)" stroke-width="${phone ? 6 : 5}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <circle class="hA" r="${phone ? 6 : 5}" fill="#A3AAB5"/>
      <circle class="hH" style="transition:opacity .8s" r="${phone ? 24 : 18}" fill="#2350E8" opacity=".16"/><circle class="hD" r="${phone ? 9 : 7}" fill="#2350E8"/>
      <g class="fxs-gap">
        <path d="M${x30 + 4} ${yb - 7} L${x30 + 4} ${yb + 7} M${x30 + 4} ${yb} L${x90 - 4} ${yb} M${x90 - 4} ${yb - 7} L${x90 - 4} ${yb + 7}" stroke="#4E7BEF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <text x="${(x30 + x90) / 2}" y="${yb - (phone ? 16 : 14)}" text-anchor="middle" font-size="${D.gfs}">およそ60日早く任せられる</text>
      </g>
      ${D.tk.map(([d, s]) => `<text class="fxs-x" x="${X(d)}" y="${D.B + D.fs * 2}" text-anchor="${d === 0 ? 'start' : d === 90 ? 'end' : 'middle'}">${s}</text>`).join('')}
    </svg>`;
    const $ = s => host.querySelector(s);
    const clip = $('#fxsC rect'), hD = $('.hD'), hH = $('.hH'), hA = $('.hA'), gap = $('.fxs-gap'), pe = [...host.querySelectorAll('.fxs-pt')];
    const RUN = 7, END = RUN + 1;
    const draw = t => {
      const p = clamp(t / RUN), d = 90 * (1 - Math.cos(Math.PI * Math.pow(p, 1.3))) / 2; // slow start, unhurried through the first month, eases in at day 90
      clip.setAttribute('width', (X(d) + 6).toFixed(1));
      [[hD, nv], [hH, nv], [hA, av]].forEach(([c, f]) => { c.setAttribute('cx', X(d).toFixed(1)); c.setAttribute('cy', Y(f(d)).toFixed(1)); });
      [hD, hA].forEach(c => c.style.opacity = d > 0 ? 1 : 0);
      hH.style.opacity = d > 0 && t < RUN ? 1 : 0; // the glow rests once the light arrives
      ms.forEach((m, i) => { const on = d >= m.d - .01; pe[i].classList.toggle('on', on); lis[i].classList.toggle('on', on); });
      gap.classList.toggle('on', t >= RUN);
    };
    return { draw, end: END };
  }

  const kinds = { totonoeru, sanjunichi };
  const start = () => document.querySelectorAll('[data-fx]').forEach(el => kinds[el.dataset.fx] && mount(el, kinds[el.dataset.fx]));
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
