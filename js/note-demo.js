// 手書きノートを光の線でなぞり、行が右へ浮き上がってマニュアルになる。NoteDemo.init(el)
window.NoteDemo = (() => {
  const SCAN = 2000; // ノートをなぞる時間(ms)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(box) {
    const $ = (s) => box.querySelector(s);
    const paper = $('.nd-paper'), img = paper.querySelector('img'), scan = $('.nd-scan'), wash = $('.nd-wash');
    const btn = $('.nd-run'), input = $('.nd-search input'), claim = $('.nd-claim');
    const items = [...box.querySelectorAll('[data-nd]')].filter((e) => e.dataset.y); // y = 画像の高さに対する位置(0-1)と高さ
    const hits = [...box.querySelectorAll('[data-t],.nd-man h4,.nd-man .nd-warn,.nd-man .nd-head,.nd-man li')];
    hits.forEach((e) => (e.dataset.orig = e.innerHTML)); // 改行の印(<wbr>)ごと覚えておく
    let timers = [], anims = [], ghosts = [], running = false;

    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function clear() {
      timers.forEach(clearTimeout); anims.forEach((a) => a.cancel());
      ghosts.forEach((g) => g.remove()); timers = []; anims = []; ghosts = [];
    }
    function highlight(q) {
      q = q.trim();
      hits.forEach((e) => {
        const t = e.dataset.orig;
        // 印(<wbr>)をまたいでも見つけ、印は消さずに光らせる
        const re = q && new RegExp([...q].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(?:<wbr>)?'));
        const safe = q.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
        e.innerHTML = re && re.test(t) ? t.replace(re, '<mark class="nd-hit">' + safe + '</mark>') : t;
      });
    }
    function done(final) {
      clear(); running = false; btn.disabled = false; btn.textContent = 'もう一度見る';
      box.classList.remove('is-pre');
      box.querySelectorAll('[data-nd]').forEach((e) => e.classList.add('in'));
      scan.style.opacity = 0; wash.style.height = '0';
      input.value = '返金'; highlight('返金');
    }
    function reset() {
      clear(); box.classList.add('is-pre'); box.classList.remove('is-run');
      box.querySelectorAll('[data-nd]').forEach((e) => e.classList.remove('in'));
      input.value = ''; highlight('');
    }

    function ghost(it, W, H) {
      const [y, h] = it.dataset.y.split(',').map(Number);
      const body = $('.nd-body'), g = document.createElement('div'); g.className = 'nd-ghost';
      const br = body.getBoundingClientRect(), pr = img.getBoundingClientRect(), tr = it.getBoundingClientRect();
      const left = pr.left - br.left, top = pr.top - br.top + y * H;
      Object.assign(g.style, { left: left + 'px', top: top + 'px', width: W + 'px', height: h * H + 'px', backgroundImage: `url("${img.currentSrc || img.src}")`, backgroundSize: `${W}px ${H}px`, backgroundPosition: `0 ${-y * H}px`, opacity: 0 });
      body.appendChild(g); ghosts.push(g);
      const s = Math.min(1, Math.max(.45, tr.width / W));
      const end = `translate(${tr.left - br.left - left}px,${tr.top - br.top - top}px) scale(${s})`;
      anims.push(g.animate([
        { opacity: 0, transform: 'none' },
        { opacity: 1, transform: 'none', offset: .18 },
        { opacity: 1, transform: end, offset: .8 },
        { opacity: 0, transform: end },
      ], { duration: 800, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' }));
      later(() => it.classList.add('in'), 560);
    }

    // 50ページ超のバラバラなノートを伝える: 写真が重なった紙を1枚ずつめくり、最後に今のノート写真で止まる
    const SHEETS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n2'], STEP = 190, FLIP = 200 + (SHEETS.length - 1) * STEP + 560;
    function flip() {
      const layer = document.createElement('div'); layer.className = 'nd-flip';
      const dir = img.src.replace(/note\/[^/]*$/, 'notes/');
      SHEETS.forEach((n, i) => {
        const im = document.createElement('div'), pic = document.createElement('img'); pic.src = dir + n + '.jpg'; pic.alt = ''; im.appendChild(pic);
        const rot = [-2.5, 2, -1.2, 3, -3, 1.5][i], rest = `translate(${(i % 3 - 1) * 1.2}%,${(i % 2) * 1.4}%) rotate(${rot}deg)`;
        im.style.zIndex = SHEETS.length - i; layer.appendChild(im);
        anims.push(im.animate([
          { transform: rest, opacity: 1 },
          { transform: `translate(-46%,-10%) rotate(${rot - 14}deg)`, opacity: 0 },
        ], { delay: 200 + i * STEP, duration: 560, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }));
        im.style.transform = rest;
      });
      paper.appendChild(layer); ghosts.push(layer);
      anims.push(layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'both' }));
      later(() => layer.remove(), FLIP + 50);
    }

    function play() {
      if (reduce) { done(); return; }
      reset(); box.classList.add('is-run'); running = true; btn.disabled = true; btn.textContent = '変換中';
      flip(); later(convert, FLIP);
    }
    function convert() {
      const r = img.getBoundingClientRect(), W = r.width, H = r.height;
      scan.style.opacity = 1; later(() => $('.nd-cat').classList.add('in'), 200);
      anims.push(scan.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${H - 3}px)` }], { duration: SCAN, easing: 'linear', fill: 'forwards' }));
      anims.push(wash.animate([{ height: '0px' }, { height: H + 'px' }], { duration: SCAN, easing: 'linear', fill: 'forwards' }));
      // 上から順に、線がその行に届いた時に浮き上がる。ポジションは画面上の位置から計算
      items.forEach((it) => later(() => ghost(it, W, H), (parseFloat(it.dataset.y) * SCAN)));
      later(() => { scan.style.opacity = 0; wash.style.height = '0'; anims.forEach((a) => a.cancel()); anims = []; }, SCAN + 200);
      // 最後に検索
      const q = '返金', t0 = SCAN + 900;
      [...q].forEach((_, i) => later(() => { input.value = q.slice(0, i + 1); }, t0 + i * 170));
      later(() => highlight(q), t0 + q.length * 170 + 150);
      later(() => { claim.classList.add('in'); running = false; btn.disabled = false; btn.textContent = 'もう一度見る'; }, t0 + q.length * 170 + 500);
    }

    btn.addEventListener('click', play);
    input.addEventListener('input', () => { const value=input.value;if (running || box.classList.contains('is-pre')) {done();input.value=value;}highlight(value); });

    if (reduce) { done(); return; }
    reset();
    let seen = false;
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting && !seen) { seen = true; io.disconnect(); later(() => { if (!running && box.classList.contains('is-pre')) play(); }, 1200); }
    }, { threshold: 0.30 }).observe(box);
  }
  return { init };
})();
