// 整える: 実際につくった操作ガイドを、名前を伏せて触れる形で再現する。
// 見えたら一度だけ、受付で聞かれる言葉を打ち込み、手順が開くところまで自動で見せる(触ったらすぐ止める)。
(() => {
  const box = document.querySelector('.gd'), data = window.GUIDE_DEMO;
  if (!box || !data) return;
  const input = box.querySelector('input'), res = box.querySelector('.gd-res'), doc = box.querySelector('.gd-doc'), hints = box.querySelector('.gd-hints');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const text = data.map((t) => [t.title, ...t.says, ...t.keys, t.cat].join(' '));

  // 日本語は区切りがないので、2文字ずつの重なりで近い項目を探す
  function search(q) {
    q = q.replace(/\s/g, '');
    if (!q) return [];
    const grams = q.length < 2 ? [q] : [...new Set([...q].slice(0, -1).map((c, i) => c + q[i + 1]))];
    return data
      .map((t, i) => ({ t, i, s: text[i].includes(q) ? 99 : grams.filter((g) => text[i].includes(g)).length / grams.length }))
      .filter((r) => r.s >= 0.4)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4);
  }

  function open(i) {
    const t = data[i];
    res.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.i == i));
    doc.innerHTML = `<p class="gd-cat">${esc(t.cat)}</p><h4>${esc(t.title)}</h4><p class="gd-head">${esc(t.head)}</p>
      <ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${t.warn ? `<p class="gd-warn">${esc(t.warn)}</p>` : ''}`;
    doc.classList.remove('on'); void doc.offsetWidth; doc.classList.add('on');
  }

  function show(q, pick = true) {
    const r = search(q);
    hints.hidden = !!q;
    res.innerHTML = q && !r.length ? '<li class="gd-none">近い手順が見つかりませんでした。言い方を変えてみてください</li>'
      : r.map(({ t, i }) => `<li><button type="button" data-i="${i}" aria-pressed="false"><span>${esc(t.cat)}</span>${esc(t.title)}</button></li>`).join('');
    if (pick && r.length) open(r[0].i);
  }

  res.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stop(); open(+b.dataset.i); } });
  hints.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stop(); input.value = b.textContent; show(input.value); } });
  input.addEventListener('input', () => { stop(); show(input.value); });
  input.addEventListener('focus', stop);

  // 見えたら一度だけ: 受付でよく聞かれる言葉を一文字ずつ入れる
  const demo = '保険証を忘れて自費で払った';
  let timer = null, played = false;
  function stop() { clearTimeout(timer); timer = null; }
  function play() {
    if (still) { input.value = demo; show(demo); return; }
    let n = 0;
    const tick = () => { input.value = demo.slice(0, ++n); show(input.value, n === demo.length); if (n < demo.length) timer = setTimeout(tick, 110); };
    timer = setTimeout(tick, 500);
  }
  new IntersectionObserver(([e], io) => { if (e.isIntersecting && !played) { played = true; io.disconnect(); play(); } }, { threshold: 0.45 }).observe(box);
})();
