// 「電話が多くて受付の手が止まる」の実演。3つの電話の内容を選ぶと、右の絵が変わる。PhoneDemo.init(el)
window.PhoneDemo = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = new URL('../img/phone/', document.currentScript.src).href;
  const CASES = [
    ['<span class="nw">タオルは</span><span class="nw">借りられますか？</span>', '答えを予約ボタンのすぐ上に', '「よくある質問」にだけ書いてあったタオルの案内。予約ページにも同じ案内があれば、初めての人が電話で確かめずに済みます。'],
    ['<span class="nw">東口から、</span><span class="nw">どう行けば</span><span class="nw">いいですか？</span>', '駅を出てからお店の扉まで', '「二つ目の角って、ここかな？」と迷ったら、予約メールから案内を開く。曲がる場所も、目印の白い壁と木の扉も、その場で確かめられます。'],
    ['<span class="nw">予約の日を</span><span class="nw">変えられますか？</span>', '仕事が終わった夜でも', '電話の受付が終わったあとも、スマホで空いている日に予約を移せます。日時を選んで、変更を試してみてください。'],
  ];
  const STEPS = ['東口を出て、まっすぐ進みます', '二つ目の角を右へ曲がります', '白い壁と木の扉が目印です'];
  const SLOTS = [['6月11日', '14時'], ['6月12日', '10時'], ['6月13日', '16時']];
  const ROUTE = 'M60 380V270H300';
  const XS = [60, 180, 300, 420], YS = [60, 130, 200, 270, 340, 410, 520];
  const BLOCKS = XS.slice(0, 3).map((x, i) => YS.slice(0, 6).map((y, j) => '<rect x="' + (x + 16) + '" y="' + (y + 16) + '" width="' + (XS[i + 1] - x - 32) + '" height="' + (YS[j + 1] - y - 32) + '" rx="4"/>').join('')).join('');
  const slotBtns = (n) => SLOTS.map((s, i) => '<button type="button" class="pd-slot" aria-pressed="' + (i === n) + '">' + s[0] + '<br>' + s[1] + '</button>').join('');
  const FONT = 'Hiragino Sans,Noto Sans JP,sans-serif';

  const HTML = `
<div class="pd-bar"><span class="pd-name">よくかかってくるのは、どの電話？</span></div>
<div class="pd-body">
  <div class="pd-left">
    <div class="pd-choices" role="group" aria-label="電話の内容を選ぶ">
      ${CASES.map((c, i) => '<button type="button" class="pd-choice" aria-pressed="' + (i === 0) + '">' + c[0] + '</button>').join('')}
    </div>
    <p class="pd-note">電話の内容を選ぶと、<wbr>提案が変わります。<wbr>架空のスタジオでの相談例です</p>
  </div>
  <div class="pd-right">
    <div class="pd-stage">
      <div class="pd-panel pd-p0">
        <div class="pd-photo"><img src="${IMG}studio.jpg" alt="窓から光の差し込むピラティススタジオ" width="1200" height="800"><p class="pd-studio"><b>AOBA</b><span class="nw">ピラティス体験レッスン</span></p></div>
        <div class="pd-vs">
          <div class="pd-old"><p class="pd-tag">変更前</p><p class="pd-h">別のページで探す</p><p class="pd-lesson">体験レッスン　60分</p><span class="pd-fake">体験を予約する</span><p class="pd-faq">よくある質問を開く</p></div>
          <div class="pd-new"><p class="pd-tag">変更後</p><p class="pd-h">予約画面でわかる</p><p class="pd-lesson">体験レッスン　60分</p><p class="pd-towel"><b>タオルを<span class="nw">ご持参ください</span></b><span><span class="nw">貸し出しは</span><span class="nw">ありません</span></span></p><span class="pd-fake">体験を予約する</span></div>
        </div>
      </div>
      <div class="pd-panel pd-p1">
        <svg class="pd-map" viewBox="0 0 400 460" role="img" aria-label="駅の東口からAOBAまでの案内図。まっすぐ進み、二つ目の角を右へ曲がると、白い壁と木の扉が見える">
          <rect width="400" height="460" fill="#EEF2F8"/>
          <g fill="#DCE3EF">${BLOCKS}</g>
          <path d="M0 60H400M0 130H400M0 200H400M0 270H400M0 340H400M0 410H400M60 0V460M180 0V460M300 0V460" stroke="#fff" stroke-width="16" fill="none"/>
          <path d="${ROUTE}" stroke="#C9D5F5" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="pd-route" d="${ROUTE}" stroke="#2350E8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="78" y="356" width="92" height="32" rx="6" fill="#fff" stroke="#D0D9E8"/><text x="124" y="378" font-size="18" font-weight="700" text-anchor="middle" fill="#1B2B57" font-family="${FONT}">駅 東口</text>
          <rect x="266" y="220" width="68" height="32" rx="6" fill="#fff" stroke="#D0D9E8"/><text x="300" y="242" font-size="18" font-weight="700" text-anchor="middle" fill="#1B2B57" font-family="${FONT}">AOBA</text>
          <circle class="pd-dot" cx="60" cy="380" r="9" fill="#2350E8" stroke="#fff" stroke-width="3"/>
        </svg>
        <p class="pd-step" aria-hidden="true"></p>
        <div class="pd-doors"><figure><img src="${IMG}exterior.jpg" alt="白い壁のスタジオの外観" width="900" height="506" loading="lazy"><figcaption>白い壁</figcaption></figure><figure><img src="${IMG}door.jpg" alt="木の扉と白い壁" width="900" height="506" loading="lazy"><figcaption>木の扉</figcaption></figure></div>
      </div>
      <div class="pd-panel pd-p2">
        <img class="pd-bg" src="${IMG}clock.jpg" alt="" width="1200" height="800" loading="lazy">
        <div class="pd-cal">
          <div class="pd-calview">
            <p class="pd-calhead"><b>予約日の変更</b><span>体験レッスン</span></p>
            <p class="pd-cur">現在の予約　6月10日　10時</p>
            <div class="pd-slots">${slotBtns(0)}</div>
            <button type="button" class="pd-go">この日時に変更する</button>
          </div>
          <div class="pd-done" hidden><p role="status">予約を変更しました</p><b></b><button type="button" class="pd-again">もう一度試す</button></div>
        </div>
      </div>
    </div>
    <div class="pd-cap" aria-live="polite"><h4></h4><p></p></div>
  </div>
</div>`;

  function init(el) {
    el.innerHTML = HTML;
    const $ = (s) => el.querySelector(s), all = (s) => [...el.querySelectorAll(s)];
    const choices = all('.pd-choice'), panels = all('.pd-panel');
    const route = $('.pd-route'), dot = $('.pd-dot'), step = $('.pd-step'), doors = $('.pd-doors');
    const len = route.getTotalLength();
    let raf = 0, chosen = 0;

    function at(t) { // 道のりの割合 t(0〜1)に印を置き、線を引く
      const p = route.getPointAtLength(len * t);
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      route.style.strokeDasharray = len; route.style.strokeDashoffset = len * (1 - t);
      step.textContent = STEPS[t < .45 ? 0 : t < .999 ? 1 : 2];
      doors.classList.toggle('on', t >= .999);
    }
    function play() {
      cancelAnimationFrame(raf);
      if (reduce) return at(1);
      const t0 = performance.now(), D = 4200;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / D);
        at(k * k * (3 - 2 * k)); // 出だしと終わりをゆるやかに
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      at(0); raf = requestAnimationFrame(tick);
    }
    function bindSlots() {
      all('.pd-slot').forEach((b, i) => b.onclick = () => { chosen = i; all('.pd-slot').forEach((a, j) => a.setAttribute('aria-pressed', i === j)); });
    }
    function resetCal() {
      chosen = 0;
      $('.pd-slots').innerHTML = slotBtns(0);
      bindSlots();
      $('.pd-calview').hidden = false; $('.pd-done').hidden = true;
    }
    function show(i) {
      cancelAnimationFrame(raf);
      choices.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      panels.forEach((p, j) => p.classList.toggle('on', i === j));
      $('.pd-cap h4').textContent = CASES[i][1]; $('.pd-cap p').textContent = CASES[i][2];
      if (i === 1) play();
      if (i === 2) resetCal();
    }
    choices.forEach((b, i) => b.onclick = () => show(i));
    $('.pd-go').onclick = () => {
      $('.pd-done b').textContent = SLOTS[chosen][0] + '　' + SLOTS[chosen][1];
      $('.pd-calview').hidden = true; $('.pd-done').hidden = false;
      $('.pd-again').focus({ preventScroll: true });
    };
    $('.pd-again').onclick = () => { resetCal(); $('.pd-go').focus({ preventScroll: true }); };
    bindSlots(); at(1); show(0);
  }
  return { init };
})();
