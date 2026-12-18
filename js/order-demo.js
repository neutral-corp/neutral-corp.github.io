// FAXとメールの注文を、1回の入力で見積書・受注表・出荷の指示へ流す。OrderDemo.init(el)
window.OrderDemo = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROW = ['○○商事', 'B-204', '20'];
  const PAPERS = [
    ['見積書', [['取引先', '○○商事様'], ['品番', 'B-204'], ['数量', '20個']]],
    ['受注表', [['取引先', '○○商事様'], ['品番', 'B-204'], ['数量', '20個']]],
    ['出荷の指示', [['届け先', '○○商事様'], ['品番', 'B-204'], ['数量', '20個']]],
  ];
  const cells = (cls) => ROW.map((_, i) => `<span class="od-cell ${cls}" data-i="${i}"></span>`).join('');
  const HTML = `
<div class="od-bar"><span class="od-name">例：卸・製造業の受注</span><button type="button" class="od-run">受注の流れを見る</button></div>
<div class="od-body">
  <div class="od-left">
    <div class="od-a">
      <p class="od-cap">届く注文</p>
      <div class="od-in">
        <div class="od-fax" data-od><b>FAX</b><span>ご注文書 ○○商事様<br>品番 <span class="nw">B-204</span> ×20</span></div>
        <div class="od-mail" data-od><b>メール</b><span>先日の見積の件で、<br>C-11 を 50 個お願いします</span></div>
      </div>
      <p class="od-cap od-cap2" data-od>同じ注文を、毎回2か所に打ち直す</p>
      <div class="od-tbl" data-od><em>Excelの表</em><div>${cells('od-x')}</div></div>
      <div class="od-tbl" data-od><em>基幹の受注表</em><div>${cells('od-y')}</div></div>
    </div>
    <div class="od-b">
      <p class="od-cap">受付の画面</p>
      <div class="od-form">
        <label><em>取引先</em><span class="od-f" data-i="0"></span></label>
        <label><em>品番</em><span class="od-f" data-i="1"></span></label>
        <label><em>数量</em><span class="od-f" data-i="2"></span></label>
      </div>
      <p class="od-once">入力はここだけ</p>
    </div>
  </div>
  <div class="od-right">
    ${PAPERS.map(([t, rows]) => `<div class="od-paper" data-od><h4>${t}</h4>${rows.map(([k, v]) => `<p><em>${k}</em><span class="od-v">${v}</span></p>`).join('')}</div>`).join('')}
  </div>
</div>
<p class="od-claim" data-od>一度の入力で <span class="nw">見積書から出荷まで</span></p>
<p class="od-foot">実際の導入例ではなく、<wbr>流れを説明するための例です</p>`;

  function init(box) {
    box.classList.add('od'); box.innerHTML = HTML;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const btn = $('.od-run'), A = $('.od-a'), B = $('.od-b'), papers = $$('.od-paper'), claim = $('.od-claim');
    let timers = [], running = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const type = (el, s, t0, per = 90) => [...s].forEach((_, i) => later(() => { el.textContent = s.slice(0, i + 1); }, t0 + i * per));

    function reset() {
      timers.forEach(clearTimeout); timers = [];
      box.classList.add('is-pre');
      $$('[data-od]').forEach((e) => e.classList.remove('in'));
      papers.forEach((p) => p.classList.remove('filled', 'glow'));
      A.classList.remove('off'); B.classList.remove('on');
      $$('.od-cell,.od-f').forEach((e) => (e.textContent = ''));
    }
    function final() {
      timers.forEach(clearTimeout); timers = []; running = false; btn.disabled = false; btn.textContent = 'もう一度見る';
      box.classList.remove('is-pre'); $$('[data-od]').forEach((e) => e.classList.add('in'));
      A.classList.add('off'); B.classList.add('on');
      $$('.od-f').forEach((e) => (e.textContent = ROW[e.dataset.i]));
      papers.forEach((p) => p.classList.add('filled'));
    }
    function play() {
      if (reduce) { final(); return; }
      reset(); box.classList.remove('is-pre'); running = true; btn.disabled = true; btn.textContent = '変換中';
      later(() => $('.od-fax').classList.add('in'), 100);
      later(() => $('.od-mail').classList.add('in'), 450);
      later(() => { $('.od-cap2').classList.add('in'); $$('.od-tbl').forEach((e) => e.classList.add('in')); }, 1000);
      // 同じ文字が2か所に打ち込まれる
      ROW.forEach((s, i) => { const t = 1300 + i * 450; type($(`.od-x[data-i="${i}"]`), s, t, 70); type($(`.od-y[data-i="${i}"]`), s, t, 70); });
      later(() => { A.classList.add('off'); B.classList.add('on'); papers.forEach((p) => p.classList.add('in')); }, 3000);
      ROW.forEach((s, i) => type($(`.od-f[data-i="${i}"]`), s, 3300 + i * 330, 70));
      papers.forEach((p, i) => later(() => p.classList.add('filled', 'glow'), 4500 + i * 280));
      later(() => claim.classList.add('in'), 5500);
      later(() => { running = false; btn.disabled = false; btn.textContent = 'もう一度見る'; }, 6200);
    }

    btn.addEventListener('click', play);
    if (reduce) { final(); return; }
    reset();
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting) { io.disconnect(); later(() => { if (!running && box.classList.contains('is-pre')) play(); }, 1200); }
    }, { threshold: 0.45 }).observe(box);
  }
  return { init };
})();
