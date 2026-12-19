/* v6(Codex第3案継承版)の実演の処理を、そのまま移したもの(examples.js と carry.js から)。
   見積書の住所の自動入力 / 会計のアニメーション(HeroNotes は hero-notes.js)/ 予約と受付の連動 */
(() => {
  const $ = q => document.querySelector(q), all = q => Array.from(document.querySelectorAll(q));
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const customers = all('.ledger button');
  customers.forEach(b => b.onclick = () => {
    customers.forEach(el => el.setAttribute('aria-pressed', el === b));
    $('#recipient').textContent = b.querySelector('strong').textContent + '　御中';
    const addr = $('#autoAddr');
    addr.textContent = b.querySelector('span').textContent;
    addr.parentElement.classList.add('filled');
    if (!rm) addr.parentElement.animate([{ backgroundColor: '#cce0ff', transform: 'translateY(-4px)' }, { backgroundColor: '#eff6ff', transform: 'translateY(0)' }], { duration: 550, easing: 'ease-out' });
  });

  const hand = $('.hn');
  if (hand && window.HeroNotes) {
    const playNotes = () => { hand.getAnimations({ subtree: true }).forEach(a => a.cancel()); delete hand.dataset.hnReady; HeroNotes.init(hand); };
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); playNotes(); } }, { threshold: .36 }).observe(hand);
    $('.replay').onclick = () => { playNotes(); if (innerWidth < 850) hand.scrollIntoView({ block: 'center' }); };
  }

  const demo = $('#reserve-flow');
  if (demo) {
    const screen = demo.querySelector('#book-screen'), next = demo.querySelector('#book-next'), reset = demo.querySelector('#book-reset'), row = demo.querySelector('#book-entry');
    let stage = 0;
    function draw() {
      screen.textContent = ['初診のご案内　保険証とお薬手帳をご持参ください', '12月10日 10:30　初診のサンプル枠', '試しの予約が受付の一覧に入りました'][stage];
      next.textContent = stage === 0 ? '日時を選ぶ' : '10:30の予約を確定する';
      row.hidden = stage !== 2;
      next.hidden = stage === 2;
      reset.hidden = stage === 0;
    }
    next.addEventListener('click', () => { if (stage < 2) stage++; draw(); if (stage === 2) reset.focus(); });
    reset.addEventListener('click', () => { stage = 0; draw(); next.focus(); });
    draw();
  }
})();
