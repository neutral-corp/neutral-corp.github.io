/* NEUTRAL value figures: three animated infographics that each play once by themselves when half in view.
   Containers: [data-fx="madoguchi" | "ichinen" | "henka"]. Never tied to the scroll; reduced motion shows the end state. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px)').matches;
  const cl = v => Math.min(1, Math.max(0, v));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = k => 1 - Math.pow(1 - k, 3);
  const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const back = k => { const c = 1.5; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const tw = (s, fs) => [...s].reduce((w, c) => w + (c.charCodeAt(0) < 256 ? .62 : 1), 0) * fs;
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const PRISM = '<stop offset="0" stop-color="#2350E8"/><stop offset=".55" stop-color="#4E7BEF"/><stop offset="1" stop-color="#6E8BF5"/>';
  const shadow = id => `<filter id="${id}" x="-40%" y="-60%" width="180%" height="260%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#111318" flood-opacity=".11"/></filter>`;

  // plays render(0..T) once when about half of el is on screen
  const play = (el, T, render) => {
    if (reduce) return render(T), null;
    render(0);
    let raf;
    const go = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const f = now => { const t = Math.min((now - t0) / 1000, T); render(t); if (t < T) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f);
    };
    // tall phone figures can never be 50% visible, so ask for what the screen can show
    const th = Math.min(.5, innerHeight / Math.max(1, el.getBoundingClientRect().height) * .7);
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: th });
    io.observe(el);
    return go;
  };

  /* ---------- 1. one window: scattered vendors resolve into NEUTRAL and its four services ---------- */
  const madoguchi = el => {
    const D = phone
      ? { W: 600, H: 830, fs: 26, ph: 58, cr: 80, nr: 74, cB: [300, 410], cA: [300, 104], N: [300, 478],
          vB: [[152, 170], [452, 222], [162, 612], [440, 662]], vA: [[150, 304], [450, 304], [182, 668], [418, 768]] }
      : { W: 1200, H: 600, fs: 20, ph: 50, cr: 76, nr: 72, cB: [600, 300], cA: [210, 300], N: [700, 300],
          vB: [[250, 118], [962, 136], [268, 484], [984, 468]], vA: [[572, 108], [902, 122], [578, 494], [934, 480]] };
    const V = [['HP制作会社', 'Webサイト', '#2350E8'], ['映像会社', '映像', '#E5484D'], ['業務の相談先', '受付・事務の仕組み', '#E0A11B'], ['マニュアル業者', '研修・マニュアル', '#3FB37F']];
    const dot = D.fs * .9, pad = D.fs * 2;
    el.innerHTML = `<p class="fx-m-cap" aria-hidden="true"><span class="b">ふつうは<wbr>窓口が<wbr>ばらばら</span><span class="a">ひとつの<wbr>窓口で<wbr>全部つながる</span></p>
    <svg viewBox="0 0 ${D.W} ${D.H}" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mgP" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${D.W}" y2="${D.H}">${PRISM}</linearGradient>
        <linearGradient id="mgD" x1="0" y1="0" x2="1" y2="1">${PRISM}</linearGradient>
        <radialGradient id="mgG"><stop offset="0" stop-color="#6A5CFF" stop-opacity=".42"/><stop offset=".55" stop-color="#6E8BF5" stop-opacity=".12"/><stop offset="1" stop-color="#6E8BF5" stop-opacity="0"/></radialGradient>
        <radialGradient id="mgL"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#B9C6FF"/><stop offset="1" stop-color="#7B6CFF" stop-opacity="0"/></radialGradient>
        <filter id="mgB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
        ${shadow('mgS')}
      </defs>
      <circle class="m-wash" cx="${D.N[0]}" cy="${D.N[1]}" r="${phone ? 300 : 330}" fill="url(#mgG)"/>
      <g class="m-bl">${V.map(() => '<line stroke="#B4BAC4" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>').join('')}</g>
      <g class="m-al">
        <line class="m-main-g" stroke="url(#mgP)" stroke-width="16" opacity=".35" filter="url(#mgB)" pathLength="1"/>
        <line class="m-main" stroke="url(#mgP)" stroke-width="${phone ? 8 : 7}" stroke-linecap="round" pathLength="1"/>
        ${V.map(() => `<line class="m-sg" stroke="url(#mgP)" stroke-width="10" opacity=".3" filter="url(#mgB)" pathLength="1"/><line class="m-s" stroke="url(#mgP)" stroke-width="${phone ? 4 : 3.5}" stroke-linecap="round" pathLength="1"/>`).join('')}
      </g>
      <g class="m-dots">${Array.from({ length: 4 * 2 + 4 }, () => `<circle r="${phone ? 15 : 12}" fill="url(#mgL)"/>`).join('')}</g>
      <g class="m-client"><circle r="${D.cr}" fill="#fff" filter="url(#mgS)"/><text class="m-ct" text-anchor="middle" y="${D.fs * .4}" font-size="${D.fs * (phone ? .98 : 1.12)}">医院・会社</text></g>
      <g class="m-n">
        <circle r="${D.nr * 1.7}" fill="url(#mgG)"/>
        <circle r="${D.nr}" fill="url(#mgD)"/>
        <circle r="${D.nr - 1}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
        <text class="m-nt" text-anchor="middle" y="${D.fs * .36}" font-size="${D.fs * (phone ? .8 : 1.02)}">NEUTRAL</text>
      </g>
      ${V.map(([a, b, c]) => {
        const wa = tw(a, D.fs) + pad, wb = tw(b, D.fs) + pad + dot;
        return `<g class="m-v" data-wa="${wa}" data-wb="${wb}">
          <rect class="m-vb" y="${-D.ph / 2}" height="${D.ph}" rx="${D.ph / 2}" fill="#EDEFF2"/>
          <rect class="m-va" y="${-D.ph / 2}" height="${D.ph}" rx="${D.ph / 2}" fill="#fff" filter="url(#mgS)"/>
          <text class="m-vt b" text-anchor="middle" y="${D.fs * .36}" font-size="${D.fs}">${a}</text>
          <circle class="m-vd" cx="${-wb / 2 + pad / 2 + dot / 2 - D.fs * .1}" r="${D.fs * .28}" fill="${c}"/>
          <text class="m-vt a" text-anchor="middle" x="${dot / 2}" y="${D.fs * .36}" font-size="${D.fs}">${b}</text>
        </g>`;
      }).join('')}
    </svg>`;
    const svg = $('svg', el), cap = $('.fx-m-cap', el);
    // measure the real text so each pill fits its name exactly
    $$('.m-v', svg).forEach(g => {
      const wa = $('.m-vt.b', g).getComputedTextLength() + pad, wb = $('.m-vt.a', g).getComputedTextLength() + pad + dot;
      Object.assign(g.dataset, { wa, wb });
      $('.m-vd', g).setAttribute('cx', -wb / 2 + pad / 2 + D.fs * .28);
    });
    const bl = $$('.m-bl line', svg), main = $$('.m-main, .m-main-g', svg), sl = $$('.m-s', svg), sg = $$('.m-sg', svg);
    const dots = $$('.m-dots circle', svg), client = $('.m-client', svg), nn = $('.m-n', svg), wash = $('.m-wash', svg), vs = $$('.m-v', svg);
    const set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
    const T = 7.4;
    const render = t => {
      const mc = eio(seg(t, 1.7, 3.0));
      const c = [lerp(D.cB[0], D.cA[0], mc), lerp(D.cB[1], D.cA[1], mc)];
      client.setAttribute('transform', `translate(${c[0]} ${c[1]})`);
      const ends = vs.map((g, i) => {
        const m = eio(seg(t, 1.75 + i * .12, 3.05 + i * .12)), j = 1 - m;
        const a = D.vB[i], b = D.vA[i], bow = Math.sin(Math.PI * m) * (i % 2 ? -36 : 36);
        const x = lerp(a[0], b[0], m) + j * 7 * Math.sin(t * 2.3 + i * 1.7) + bow * .4;
        const y = lerp(a[1], b[1], m) + j * 5 * Math.cos(t * 1.9 + i * 2.1) + bow;
        const r = j * (2.4 * Math.sin(t * 1.5 + i * 2) + (i % 2 ? 3 : -3));
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)})`);
        const w = lerp(+g.dataset.wa, +g.dataset.wb, m);
        $$('rect', g).forEach(rc => set(rc, { x: -w / 2, width: w }));
        $('.m-vb', g).setAttribute('opacity', 1 - m);
        $('.m-va', g).setAttribute('opacity', m);
        $('.m-vt.b', g).setAttribute('opacity', 1 - cl(m * 2));
        $('.m-vt.a', g).setAttribute('opacity', cl(m * 2 - 1));
        $('.m-vd', g).setAttribute('opacity', cl(m * 2 - 1));
        set(bl[i], { x1: c[0], y1: c[1], x2: x, y2: y, opacity: (1 - cl(m * 1.6)) });
        return [x, y];
      });
      const n = seg(t, 2.1, 3.0);
      nn.setAttribute('transform', `translate(${D.N[0]} ${D.N[1]}) scale(${Math.max(.001, back(n))})`);
      nn.setAttribute('opacity', cl(n * 3));
      wash.setAttribute('opacity', eo(seg(t, 2.4, 3.6)));
      const km = eo(seg(t, 2.7, 3.4));
      // main line runs between the edges of the two discs
      const dx = D.N[0] - c[0], dy = D.N[1] - c[1], dl = Math.hypot(dx, dy) || 1;
      const p1 = [c[0] + dx / dl * D.cr, c[1] + dy / dl * D.cr], p2 = [D.N[0] - dx / dl * D.nr, D.N[1] - dy / dl * D.nr];
      main.forEach(l => set(l, { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 - km }));
      ends.forEach(([x, y], i) => {
        const k = eo(seg(t, 3.0 + i * .12, 3.7 + i * .12));
        [sl[i], sg[i]].forEach(l => set(l, { x1: D.N[0], y1: D.N[1], x2: x, y2: y, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 - k }));
      });
      // light travelling along the lines, then settling
      const env = seg(t, 3.6, 4.0) * (1 - seg(t, 6.6, 7.3));
      const pairs = [[p1, p2, 0], [p2, p1, .5], [p1, p2, .5], [p2, p1, 0]].concat(ends.flatMap((e, i) => [[D.N, e, i * .17], [D.N, e, i * .17 + .5]]));
      dots.forEach((d, i) => {
        const [a, b, ph] = pairs[i], u = ((t - 3.6) * (i < 4 ? .55 : .7) + ph) % 1;
        const fade = Math.sin(Math.PI * u);
        set(d, { cx: lerp(a[0], b[0], u), cy: lerp(a[1], b[1], u), opacity: (env * fade).toFixed(3) });
      });
      cap.classList.toggle('on', t >= 2.0);
    };
    const go = play(svg, T, render);
    if (go) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link-more fx-replay'; b.textContent = 'もう一度見る';
      b.addEventListener('click', go);
      el.append(b);
    }
  };

  /* ---------- 2. the year together: a light walks a rising path; each moment opens what we hand over ---------- */
  const minis = [
    // meeting memo
    `<g filter="url(#icS)"><rect x="16" y="12" width="214" height="194" rx="10" fill="#F1F3F7" transform="rotate(4 120 105)"/>
      <rect x="10" y="6" width="218" height="198" rx="10" fill="#fff" transform="rotate(-2 120 105)"/></g>
     <g transform="rotate(-2 120 105)">
      <text x="28" y="40" class="mt">打ち合わせの<tspan>メモ</tspan></text>
      <text x="28" y="60" class="ms">院長・受付のみなさんと</text>
      <rect class="gw" data-w="150" x="23" y="74" height="20" rx="5" fill="#2350E8" fill-opacity=".14" width="0"/>
      <circle cx="21" cy="86" r="2.6" fill="#A3AAB5"/><text x="28" y="90" class="mb">電話は10時台に集中</text>
      <circle cx="21" cy="112" r="2.6" fill="#A3AAB5"/><text x="28" y="116" class="mb">新人への説明に毎回30分</text>
      <circle cx="21" cy="138" r="2.6" fill="#A3AAB5"/><text x="28" y="142" class="mb">予約の取り方が分かりにくい</text>
      <text x="28" y="176" class="mp">まず電話を減らしたい</text>
      <path class="dr" pathLength="1" d="M26 186 q 18 -6 36 0 t 36 0 t 36 0 t 24 -2" fill="none" stroke="#2350E8" stroke-width="2" stroke-linecap="round"/>
     </g>`,
    // work flow + search table
    `<g filter="url(#icS)"><rect width="240" height="94" rx="10" fill="#fff"/><rect y="106" width="240" height="104" rx="10" fill="#fff"/></g>
     <text x="14" y="22" class="ms">業務の流れ</text>
     <g class="mf"><rect x="12" y="34" width="50" height="28" rx="6"/><rect x="86" y="34" width="70" height="28" rx="6" class="hot"/><rect x="180" y="34" width="50" height="28" rx="6"/></g>
     <text x="37" y="53" class="mc">電話</text><text x="121" y="53" class="mc">紙の台帳</text><text x="205" y="53" class="mc">カルテ</text>
     <path d="M66 48 H80 M75 44 l5 4 -5 4 M160 48 H174 M169 44 l5 4 -5 4" stroke="#A3AAB5" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <text x="121" y="81" class="mw">ここで二重に入力</text>
     <text x="14" y="128" class="ms">検索の言葉</text><text x="226" y="128" class="ms" text-anchor="end">表示</text>
     <text x="14" y="152" class="mb">○○駅 皮膚科</text><rect class="gw" data-w="62" x="118" y="145" height="7" rx="3.5" fill="url(#icP)" width="0"/><text x="226" y="152" class="mn" text-anchor="end">1,960</text>
     <text x="14" y="174" class="mb">土曜 診療</text><rect class="gw" data-w="30" x="118" y="167" height="7" rx="3.5" fill="url(#icP)" width="0"/><text x="226" y="174" class="mn" text-anchor="end">840</text>
     <text x="14" y="196" class="mb">ニキビ跡</text><rect class="gw" data-w="18" x="118" y="189" height="7" rx="3.5" fill="url(#icP)" width="0"/><text x="226" y="196" class="mn" text-anchor="end">520</text>`,
    // phone site, waiting-room screen, web manual
    `<g filter="url(#icS)">
      <rect x="74" y="0" width="166" height="98" rx="8" fill="#fff"/>
      <rect x="96" y="114" width="144" height="96" rx="8" fill="#fff"/>
     </g>
     <rect x="80" y="6" width="154" height="86" rx="5" fill="url(#icT)"/>
     <text x="92" y="32" class="mtv">初めての方へ</text>
     <g class="tv-step"><circle cx="104" cy="62" r="7"/><circle cx="148" cy="62" r="7"/><circle cx="192" cy="62" r="7"/></g>
     <path d="M111 62 H141 M155 62 H185" stroke="#AFB9F5" stroke-width="1.6"/>
     <text x="104" y="84" class="mx">受付</text><text x="148" y="84" class="mx">問診</text><text x="192" y="84" class="mx">診察</text>
     <rect x="96" y="114" width="40" height="96" rx="8" fill="#F3F5F9"/><rect x="104" y="128" width="22" height="4" rx="2" fill="#C9CED8"/><rect x="104" y="140" width="18" height="4" rx="2" fill="#2350E8" fill-opacity=".55"/><rect x="104" y="152" width="22" height="4" rx="2" fill="#C9CED8"/><rect x="104" y="164" width="16" height="4" rx="2" fill="#C9CED8"/>
     <rect x="144" y="122" width="88" height="18" rx="9" fill="#F1F3F7"/><circle cx="154" cy="131" r="3.6" fill="none" stroke="#8A919C" stroke-width="1.4"/><text x="163" y="135" class="mx" style="text-anchor:start">検索</text>
     <text x="146" y="160" class="mh">予約の取り方</text>
     <rect x="146" y="170" width="80" height="4" rx="2" fill="#DDE1E8"/><rect x="146" y="180" width="66" height="4" rx="2" fill="#DDE1E8"/><rect x="146" y="190" width="74" height="4" rx="2" fill="#DDE1E8"/>
     <g filter="url(#icS)"><rect x="0" y="34" width="86" height="174" rx="15" fill="#15171C"/></g>
     <rect x="4" y="38" width="78" height="166" rx="12" fill="#fff"/>
     <rect x="12" y="48" width="28" height="4" rx="2" fill="#111318"/><rect x="62" y="48" width="12" height="4" rx="2" fill="#C9CED8"/>
     <rect x="9" y="60" width="68" height="62" rx="7" fill="url(#icH)"/>
     <text x="16" y="88" class="mhero">迷わず</text><text x="16" y="105" class="mhero">予約できる</text>
     <rect x="12" y="132" width="56" height="4" rx="2" fill="#DDE1E8"/><rect x="12" y="142" width="44" height="4" rx="2" fill="#DDE1E8"/><rect x="12" y="152" width="50" height="4" rx="2" fill="#DDE1E8"/>
     <rect x="12" y="172" width="62" height="22" rx="11" fill="#2350E8"/><text x="43" y="187" class="mbtn">予約する</text>`,
    // monthly report
    `<g filter="url(#icS)"><rect x="10" y="10" width="230" height="200" rx="12" fill="#F1F3F7"/><rect width="230" height="200" rx="12" fill="#fff"/></g>
     <text x="16" y="30" class="mt">12月の<tspan>レポート</tspan></text>
     <text x="16" y="52" class="ms">予約と問い合わせの数</text>
     <line x1="16" x2="214" y1="122" y2="122" stroke="#E4E7EE" stroke-width="1.5"/>
     <path class="ga" d="M16 114 L48 110 L80 112 L112 98 L144 92 L176 76 L214 62 L214 122 L16 122 Z" fill="url(#icA)"/>
     <path class="dr" pathLength="1" d="M16 114 L48 110 L80 112 L112 98 L144 92 L176 76 L214 62" fill="none" stroke="url(#icP)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
     <circle class="ge" cx="214" cy="62" r="4.5" fill="#4E7BEF"/>
     <text x="16" y="150" class="mh">今月直すところ</text>
     <circle cx="22" cy="168" r="5" fill="none" stroke="#2350E8" stroke-width="1.6"/><path class="dr" pathLength="1" d="M19.5 168 l2 2 3.5 -4" fill="none" stroke="#2350E8" stroke-width="1.6" stroke-linecap="round"/><text x="34" y="172" class="mb">予約ボタンを上へ</text>
     <circle cx="22" cy="188" r="5" fill="none" stroke="#2350E8" stroke-width="1.6"/><text x="34" y="192" class="mb">よくある質問を足す</text>`,
  ];

  const ichinen = el => {
    const items = $$('li', el.parentElement.querySelector('.fx-alt')).map(li => ({ h: $('b', li).textContent, d: $('span', li).textContent }));
    const cr = pts => pts.slice(0, -1).reduce((d, p1, i) => {
      const p0 = pts[i - 1] || p1, p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      return d + ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
    }, `M${pts[0][0]} ${pts[0][1]}`);
    let W, H, nodes, pts, lay;
    if (phone) {
      const gap = 470;
      W = 600; H = 60 + gap * 3 + 440;
      nodes = items.map((_, i) => [50, 60 + i * gap]);
      pts = [[50, 0]]; nodes.forEach((p, i) => { pts.push(p); pts.push([i % 2 ? 40 : 66, p[1] + gap / 2]); }); pts[pts.length - 1] = [50, H];
      lay = ([x, y]) => ({ lx: 100, ly: y + 15, dx: 100, dy: y + 54, fs: 42, ds: 24, mini: `translate(100 ${y + 88}) scale(1.6)` });
    } else {
      W = 1200; H = 760;
      nodes = [[150, 640], [450, 556], [750, 452], [1050, 340]];
      pts = [[-30, 700], ...nodes, [1230, 252]];
      lay = ([x, y]) => ({ lx: x, ly: y + 60, dx: x, dy: y + 94, fs: 34, ds: 17, mini: `translate(${x - 135} ${y - 278})` });
    }
    const L0 = nodes.map(lay);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" class="${phone ? 'sp-l' : ''}">
      <defs>
        <linearGradient id="icP" x1="0" y1="0" x2="1" y2="0">${PRISM}</linearGradient>
        <linearGradient id="icR" gradientUnits="userSpaceOnUse" x1="0" y1="${phone ? 0 : H}" x2="${phone ? 0 : W}" y2="${phone ? H : 0}">${PRISM}</linearGradient>
        <linearGradient id="icA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E7BEF" stop-opacity=".22"/><stop offset="1" stop-color="#4E7BEF" stop-opacity="0"/></linearGradient>
        <linearGradient id="icH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6E8BF5"/><stop offset="1" stop-color="#9A72FF"/></linearGradient>
        <linearGradient id="icT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EEF2FF"/><stop offset="1" stop-color="#EEF2FF"/></linearGradient>
        <radialGradient id="icL"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#C3CCFF"/><stop offset="1" stop-color="#6F5CFF" stop-opacity="0"/></radialGradient>
        <filter id="icB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="8"/></filter>
        ${shadow('icS')}
      </defs>
      <path class="i-road" d="${cr(pts)}" fill="none" stroke="#E2E5EC" stroke-width="${phone ? 4 : 3}" stroke-linecap="round" stroke-dasharray="1 ${phone ? 12 : 10}"/>
      <path class="i-trail-g" d="${cr(pts)}" fill="none" stroke="url(#icR)" stroke-width="16" opacity=".28" filter="url(#icB)"/>
      <path class="i-trail" d="${cr(pts)}" fill="none" stroke="url(#icR)" stroke-width="${phone ? 7 : 5}" stroke-linecap="round"/>
      ${nodes.map((p, i) => `<g class="i-m">
        <g class="i-mini" data-t="${L0[i].mini}">${minis[i]}</g>
        <circle class="i-rip" cx="${p[0]}" cy="${p[1]}" r="10" fill="none" stroke="#4E7BEF" stroke-width="2"/>
        <circle class="i-off" cx="${p[0]}" cy="${p[1]}" r="${phone ? 8 : 6}" fill="#C9CED8"/>
        <g class="i-on"><circle cx="${p[0]}" cy="${p[1]}" r="${phone ? 17 : 14}" fill="url(#icP)"/><circle cx="${p[0]}" cy="${p[1]}" r="${phone ? 6 : 5}" fill="#fff"/></g>
        <text class="i-h" x="${L0[i].lx}" y="${L0[i].ly}" font-size="${L0[i].fs}" text-anchor="${phone ? 'start' : 'middle'}">${items[i].h}</text>
        <text class="i-d" x="${L0[i].dx}" y="${L0[i].dy}" font-size="${L0[i].ds}" text-anchor="${phone ? 'start' : 'middle'}">${items[i].d}</text>
      </g>`).join('')}
      <circle class="i-halo" r="${phone ? 46 : 38}" fill="url(#icL)"/>
    </svg>`;
    const svg = $('svg', el), road = $('.i-road', svg), trails = $$('.i-trail, .i-trail-g', svg), halo = $('.i-halo', svg);
    const L = road.getTotalLength();
    // where along the path each moment sits
    const S = Array.from({ length: 401 }, (_, i) => road.getPointAtLength(L * i / 400));
    const f = nodes.map(([x, y]) => { let b = 0, bd = 1e9; S.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = i; } }); return b / 400; });
    const A = .2, B = 5.2, prog = t => eio(seg(t, A, B)) * .96 + seg(t, A, B) * .04;
    const arrive = f.map(fi => { let t = A; while (t < B && prog(t) < fi) t += .01; return t; });
    trails.forEach(p => { p.style.strokeDasharray = L; });
    const ms = $$('.i-m', svg);
    const T = Math.max(arrive[3] + 1.6, B + .8);
    const render = t => {
      const s = prog(t) * L, pt = road.getPointAtLength(s);
      trails.forEach(p => { p.style.strokeDashoffset = L - s; });
      halo.setAttribute('cx', pt.x); halo.setAttribute('cy', pt.y);
      halo.setAttribute('opacity', seg(t, 0, .3) * (1 - seg(t, B - .1, B + .6)));
      ms.forEach((g, i) => {
        const k = eo(seg(t, arrive[i] - .05, arrive[i] + .85)), k2 = eo(seg(t, arrive[i] + .3, arrive[i] + 1.4));
        const mini = $('.i-mini', g);
        mini.setAttribute('transform', `translate(0 ${(1 - k) * 22}) ${mini.dataset.t}`);
        mini.setAttribute('opacity', k);
        $$('.gw', mini).forEach(r => r.setAttribute('width', r.dataset.w * k2));
        $$('.dr', mini).forEach(p => { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = 1 - k2; });
        $$('.ga, .ge', mini).forEach(p => p.setAttribute('opacity', k2));
        $('.i-on', g).setAttribute('opacity', k);
        const rk = seg(t, arrive[i], arrive[i] + 1.1);
        const rip = $('.i-rip', g); rip.setAttribute('r', 12 + eo(rk) * (phone ? 54 : 44)); rip.setAttribute('opacity', rk > 0 && rk < 1 ? .5 * (1 - rk) : 0);
        $('.i-h', g).setAttribute('opacity', lerp(.28, 1, k));
        $('.i-d', g).setAttribute('opacity', lerp(.28, 1, k));
      });
    };
    play(svg, T, render);
  };

  /* ---------- 3. one year on: each bar shrinks from where it started and the number counts down ---------- */
  const henka = el => {
    const rows = $$('li', el.parentElement.querySelector('.fx-alt')).map(li => ({ ...li.dataset }));
    el.innerHTML = rows.map(r => `<div class="fx-h-row" aria-hidden="true">
      <p class="fx-h-name">${r.name}</p>
      <p class="fx-h-val">${r.per ? `<span class="fx-h-u">${r.per}</span>` : ''}<span class="fx-h-u">約</span><b>${r.before}</b><span class="fx-h-u">${r.unit}</span></p>
      <div class="fx-h-track">
        <p class="fx-h-was">はじめ<span>${r.per ? r.per + ' ' : ''}約${r.before}${r.unit}</span></p>
        <i class="fx-h-bar"><i class="fx-h-fill"></i><span class="fx-h-tag"><span class="b">はじめ</span><span class="a">1年後</span></span></i>
      </div>
    </div>`).join('');
    const R = $$('.fx-h-row', el).map((row, i) => ({ row, bar: $('.fx-h-bar', row), fill: $('.fx-h-fill', row), b: $('b', row), was: $('.fx-h-was', row), d: rows[i] }));
    const T = 3.9;
    const render = t => R.forEach(({ row, bar, fill, b, was, d }, i) => {
      const o = i * .32, a = eo(seg(t, o, o + .8)), k = eio(seg(t, o + 1.15, o + 2.75));
      const end = d.after / d.before;
      bar.style.width = (k > 0 ? lerp(1, end, k) : a) * 100 + '%';
      fill.style.opacity = k;
      b.textContent = Math.round(lerp(+d.before, +d.after, k));
      row.classList.toggle('on', k > .02);
      row.classList.toggle('done', k >= 1);
      was.style.opacity = eo(seg(t, o + 1.3, o + 1.9));
    });
    play(el, T, render);
  };

  const make = { madoguchi, ichinen, henka };
  $$('[data-fx]', document).forEach(el => make[el.dataset.fx] && make[el.dataset.fx](el));
})();
