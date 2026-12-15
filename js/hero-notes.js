/* HeroNotes.init(el): plays once. Final state lives in css/hero-notes.css, so reduced-motion / no-js = finished layout. */
(function (g) {
  const ease = 'cubic-bezier(.6,0,.25,1)', out = 'cubic-bezier(.2,.7,.1,1)';
  g.HeroNotes = {
    init(root) {
      if (!root || root.dataset.hnReady) return;
      root.dataset.hnReady = '1';
      if (!root.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const W = root.clientWidth, H = root.clientHeight, sp = W < 600;
      // scatter start: offsets from centre as fraction of the box, plus tilt
      const S = sp ? [[-.3, -.34, -12], [.3, -.38, 10]]
                   : [[-.36, -.3, -9], [.34, -.36, 8], [.4, .12, 11], [-.34, .34, -7], [.1, .42, 6]];
      const A = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'backwards', easing: out }, o));
      root.querySelectorAll('.hn-note').forEach((n, i) => {
        if (!n.offsetParent) return;
        const [fx, fy, r] = S[i % S.length], keep = i < 2;
        const t = `${fx * W}px ${fy * H}px`, d = `${fx * W + (i % 2 ? 7 : -7)}px ${fy * H - 9}px`;
        A(n, [
          { opacity: 0, translate: t, rotate: r + 'deg', scale: .9, offset: 0 },
          { opacity: 1, offset: .12 },
          { translate: d, rotate: (r + 2) + 'deg', scale: 1, offset: .3, easing: ease },
          ...(keep ? [] : [{ opacity: 1, offset: .78 }])
        ], { duration: 2300, delay: i * 70 });
      });
      A(root.querySelector('.hn-beam'), [
        { opacity: 0, scale: '1 .15', offset: 0 }, { opacity: 1, scale: '1 1', offset: .35 }
      ], { duration: 1500, delay: 800 });
      A(root.querySelector('.hn-panel'), [
        { opacity: 0, translate: '0 16px', scale: .97, filter: 'blur(6px)', offset: 0 }
      ], { duration: 800, delay: 1500 });
      [['.hn-search', 1700], ['.hn-steps li:nth-child(1)', 2000], ['.hn-steps li:nth-child(2)', 2250],
       ['.hn-steps li:nth-child(3)', 2500], ['.hn-go', 2800]].forEach(([q, delay]) =>
        A(root.querySelector(q), [{ opacity: 0, translate: '0 8px', offset: 0 }], { duration: 450, delay }));
    }
  };
})(window);
