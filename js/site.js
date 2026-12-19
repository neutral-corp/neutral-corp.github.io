// Small behaviours: header tint, mobile consult bar, demos that play once they are on screen, preview-only form.
(() => {
  const $ = (s) => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const top = $('#top'), hero = $('.hero'), dock = $('#dock'), cta = $('#hero-cta'), contact = $('#contact');
  let ctaGone = false, formIn = false;
  let goingUp = false, lastY = scrollY;
  // the bar appears when the reader scrolls back up (looking for a way to act), so it never sits on headings while reading
  const setDock = () => dock.classList.toggle('show', ctaGone && goingUp && !formIn && !footIn);
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 8) { goingUp = y < lastY; lastY = y; setDock(); } }, { passive: true });
  const watch = (el, fn, o) => el && new IntersectionObserver(fn, o).observe(el);
  if (hero) watch(hero, ([e]) => top.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-72px 0px 0px' }); else top.classList.add('solid');
  watch(cta, ([e]) => { ctaGone = !e.isIntersecting && e.boundingClientRect.top < 0; setDock(); });
  const foot = $('#company');
  let footIn = false;
  watch(contact, ([e]) => { formIn = e.isIntersecting; setDock(); });
  watch(foot, ([e]) => { footIn = e.isIntersecting; setDock(); });
  // hide the bar while another consult button is already on screen, so it never covers it
  const inline = new Set();
  const seen = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? inline.add(e.target) : inline.delete(e.target)); dock.classList.toggle('near', inline.size > 0); });
  document.querySelectorAll('main .btn[href="#contact"]').forEach((a) => { if (!cta.contains(a)) seen.observe(a); });

  // run fn(el) the first time el is well inside the screen
  const once = (el, fn, amount = 0.4) => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(el); } }, { threshold: amount });
    io.observe(el);
  };

  // 集める: walk the three booking screens, then light up the new line on the front-desk list
  once($('#book'), (el) => {
    const screens = el.querySelectorAll('.screen'), slot = $('#slot-new');
    if (still) { screens.forEach((s, i) => s.classList.toggle('on', i === 2)); slot.classList.add('new'); return; }
    let i = 0;
    const step = () => {
      screens.forEach((s, k) => s.classList.toggle('on', k === i));
      slot.classList.toggle('new', i === 2);
      i = (i + 1) % screens.length;
      setTimeout(step, i === 0 ? 4200 : 2200);
    };
    step();
  });

  // 伝える: play only while visible
  const tv = $('#tv'), btn = $('#tv-btn');
  if (tv) {
  let userPaused = still;
  const label = () => { btn.textContent = tv.paused ? '再生' : '一時停止'; btn.setAttribute('aria-pressed', String(tv.paused)); };
  btn.addEventListener('click', () => { userPaused = !tv.paused; tv.paused ? tv.play() : tv.pause(); });
  tv.addEventListener('play', label); tv.addEventListener('pause', label);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !userPaused) { tv.preload = 'auto'; tv.play().catch(() => {}); } else if (!e.isIntersecting) tv.pause();
  }, { threshold: 0.35 }).observe(tv);
  label();
  }

  once($('#merge'), (el) => el.classList.add('play'));
  once($('.index'), (el) => {
    if (still) return;
    el.querySelectorAll('b').forEach((b, i) => {
      setTimeout(() => b.classList.add('lit'), 200 + i * 260);
      setTimeout(() => b.classList.remove('lit'), 1500 + i * 260);
    });
  }, 0.6);

  once($('#chart'), (el) => {
    el.querySelectorAll('.draw').forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
    el.getBoundingClientRect();
    requestAnimationFrame(() => el.classList.add('play'));
  }, 0.3);

  // 四つの仕事: the photographed prism re-lit in the browser (js/light.js); words sit where each beam ends
  const box = $('#split');
  if (box && window.Light) {
    const canvas = box.querySelector('canvas'), items = [...box.querySelectorAll('.index li')];
    const wide = () => innerWidth > 860;
    let P = null, seen = false, ok = false;
    const fit = () => {
      const r = canvas.getBoundingClientRect(), v = wide() ? { x: .08, y: .24, w: .82 } : { x: .06, y: 0, w: .72 };
      v.h = v.w * (1612 / 1008) / (r.width / r.height); // keep the photo's pixels square
      v.y = Math.max(0, Math.min(v.y, 1 - v.h));
      Light.setView(v);
      {
        items.forEach((li, i) => { const p = Light.toScreen(P.beams[i].end); li.style.setProperty('--x', p.x + 'px'); li.style.setProperty('--y', p.y + 'px'); });
        box.classList.add('pinned');
      }
      if (seen) Light.start();
    };
    const play = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return Light.stop();
      if (!seen) { seen = true; box.classList.add('lit'); Light.intro(); }
      Light.start();
    }, { threshold: 0.45 });
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      const dir = innerWidth * (devicePixelRatio || 1) > 1700 ? 'img/prism-hd' : 'img/prism';
      fetch('img/prism/points.json').then((r) => r.json()).then((pts) => {
        P = pts;
        return Light.init(canvas, dir, pts, { reduce: still, onArrive: (i) => items[i] && items[i].classList.add('on') });
      }).then((done) => {
        if (!done) return;
        ok = true; box.querySelector('.split-still').src = dir + '/base.jpg'; // unlit, so the light can arrive
        fit(); play.observe(box); addEventListener('resize', fit);
      }).catch(() => {});
    }, { rootMargin: '600px 0px' });
    load.observe(box);
    items.forEach((li, i) => {
      const on = () => ok && Light.focus(i), off = () => ok && Light.focus(-1);
      li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
      li.addEventListener('focusin', on); li.addEventListener('focusout', off);
    });
  }

  // 相談フォーム: /api/contact に送り、Worker がメールで届ける
  const form = $('#form'), err = $('#form-err'), sent = $('#form-sent');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const kinds = form.querySelector('.kinds'), el = form.elements;
    const checks = [
      [kinds, !!form.querySelector('[name=kind]:checked'), '相談したいことを一つ以上選んでください'],
      [el.name, !!el.name.value.trim(), 'お名前を入力してください'],
      [el.email, !!el.email.value && el.email.checkValidity(), '返信用のメールアドレスを、例のように入力してください（例：name@example.jp）'],
      [el.agree, el.agree.checked, 'プライバシーの案内を確認して、チェックを入れてください'],
    ];
    const bad = checks.filter(([n, ok]) => { n.setAttribute('aria-invalid', String(!ok)); return !ok; });
    err.hidden = !bad.length;
    if (bad.length) { err.textContent = bad.map((c) => c[2]).join('。') + '。'; sent.hidden = true; (bad[0][0].querySelector?.('input') || bad[0][0]).focus(); return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; sent.hidden = true;
    fetch('https://salon-neutral.com/neutral-contact/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
      kind: [...form.querySelectorAll('[name=kind]:checked')].map((c) => c.value), name: el.name.value, email: el.email.value,
      org: el.org.value, body: el.body.value, agree: el.agree.checked, website: el.website.value,
    }) }).then((r) => r.ok ? r.json() : Promise.reject()).then((r) => {
      if (!r.ok) throw 0;
      sent.hidden = false; form.querySelectorAll('input:not([type=checkbox]),textarea').forEach((i) => { i.value = ''; });
      form.querySelectorAll('[type=checkbox]').forEach((c) => { c.checked = false; });
    }).catch(() => {
      err.hidden = false; err.textContent = '送信できませんでした。時間をおいてもう一度お試しいただくか、お電話（070-5459-4669）でご連絡ください。';
    }).finally(() => { btn.disabled = false; });
  });
})();

// 診断: v6 と同じ計算。1日の分の合計 × 仕組みに任せる割合(初期30%は仮定) × 22日 ÷ 60
(() => {
  const box = document.getElementById('shindan'); if (!box) return;
  const rate = document.getElementById('sim-rate'), rateOut = document.getElementById('sim-rate-value'), lis = [...box.querySelectorAll('.sim-list li')], bars = [...box.querySelectorAll('.sim-bar i')];
  const H = document.getElementById('sim-h'), D = document.getElementById('sim-d');
  let shown = 0, raf;
  const calc = () => {
    let tot = 0;
    lis.forEach((li, i) => {
      const on = li.querySelector('[type=checkbox]').checked, r = li.querySelector('[type=range]'), v = +r.value;
      li.classList.toggle('off', !on); r.disabled = !on; li.querySelector('output').textContent = v + '分';
      const m = on ? v * (+rate.value / 100) * 22 / 60 : 0; tot += m; bars[i].style.flexGrow = m;
    });
    rateOut.textContent = rate.value + '%';
    const from = shown, to = tot, t0 = performance.now(); cancelAnimationFrame(raf);
    const step = now => { const k = Math.min(1, (now - t0) / 500); shown = from + (to - from) * (1 - Math.pow(1 - k, 3)); H.textContent = shown.toFixed(1); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); D.textContent = (tot * 12 / 8).toFixed(1);
  };
  box.addEventListener('input', calc); calc();
  // 結果をもとに相談する: 選んだ仕事と目安の時間を、空の相談欄に書き込んでおく
  const cta = box.querySelector('a[href="#contact"]'), body = document.querySelector('textarea[name=body]');
  if (cta && body) cta.addEventListener('click', () => {
    if (body.value.trim()) return;
    const names = lis.filter(li => li.querySelector('[type=checkbox]').checked).map(li => li.querySelector('.sim-on').textContent.trim() + '（1日' + li.querySelector('[type=range]').value + '分）');
    body.value = '診断で選んだ仕事: ' + names.join('、') + '\n減らせる時間の目安: 月に約' + H.textContent + '時間';
  });
})();
// ブランド映像: 見えている間だけ無音で再生、停止ボタンつき、動きを減らす設定では止めておく
(() => {
  const v = document.getElementById('film-v'), b = document.getElementById('film-ctl'); if (!v) return;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
  const run = () => { seen && !paused ? v.play().catch(() => { paused = true; set(); }) : v.pause(); };
  const set = () => { b.textContent = paused ? '再生' : '停止'; b.setAttribute('aria-pressed', paused); run(); };
  set(); b.addEventListener('click', () => { paused = !paused; set(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.4 }).observe(v);
})();


// 4つの仕事の段から相談へ: 空の相談欄に、どの仕事の相談かを書いておく
(() => {
  const body = document.querySelector('textarea[name=body]'); if (!body) return;
  document.querySelectorAll('a[data-topic]').forEach(a => a.addEventListener('click', () => { if (!body.value.trim()) body.value = a.dataset.topic + 'について相談したいです。\n'; const k = ['集める', '伝える', '減らす', '整える'].find((w) => a.dataset.topic.includes(w)); const c = k && document.querySelector(`#form [name=kind][value=${k}]`); if (c) c.checked = true; }));
})();
// 打ち合わせメモ: 見えたら一度だけ書き込みが進む
(() => {
  // 最後の段の光も同じく、見えたら一度だけ
  document.querySelectorAll('.memo, .return').forEach(m => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { m.classList.add('on'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(m);
  });
})();
// レポート見本の拡大: 見本の写しを全画面に出し、指で動かして読めるようにする
(() => {
  const dlg = document.querySelector('.mrep-dlg'), fig = document.querySelector('.offer .mrep');
  if (!dlg || !fig || !dlg.showModal) return;
  const open = () => { const pan = dlg.querySelector(".mrep-pan"); if (!pan.firstChild) pan.append(fig.cloneNode(true)); dlg.showModal(); };
  document.querySelector('.mrep-open').addEventListener('click', open);
  fig.addEventListener('click', () => { if (matchMedia('(max-width:860px)').matches) open(); });
})();
// 選ばれる理由の映像: 見えている間だけ再生(動きを減らす設定なら止めたまま)
(() => {
  const v = document.querySelector('video.why-photo');
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '200px 0px' }).observe(v); // 画面に入る少し前から動かし、待たせない
})();
// 悩み診断(shindan.html)の結果を相談フォームに入れる。端末の中(sessionStorage)だけで受け渡し、送信までは外へ出さない
(() => {
  const form = document.getElementById('form');
  let d; try { d = JSON.parse(sessionStorage.getItem('neutral-consult') || 'null'); } catch (e) { d = null; }
  if (!form || !d || typeof d.text !== 'string') return;
  sessionStorage.removeItem('neutral-consult');
  const box = form.querySelector('textarea[name=body]');
  const kept = box.value.replace(/【悩み診断の結果】[\s\S]*$/, '').trimEnd();
  box.value = ((kept ? kept + '\n\n' : '') + d.text).slice(0, Number(box.maxLength) > 0 ? box.maxLength : 1500);
  (Array.isArray(d.kinds) ? d.kinds : []).forEach((k) => { const c = form.querySelector('input[name=kind][value="' + CSS.escape(String(k)) + '"]'); if (c) c.checked = true; });
  // 画像の読み込みで位置がずれるので、読み込み後にもう一度合わせる
  const go = () => { box.scrollIntoView({ block: 'center' }); box.focus({ preventScroll: true }); };
  const run = () => { go(); setTimeout(go, 700); };
  document.readyState === 'complete' ? run() : addEventListener('load', run);
})();
