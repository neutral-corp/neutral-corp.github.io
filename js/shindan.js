(() => {
const D = window.SHINDAN, P = window.SHINDAN_PRICES;
const view = document.getElementById('sd-view'), prog = document.getElementById('sd-prog'), bar = document.getElementById('sd-bar');
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const h = s => String(s).replace(/\{([^}]*)\}/g, '<span class="nw">$1</span>');
/* 見出し用: 句読点を入れない決まりなので、読点は外してそこを改行できる所にする */
const hd = s => h(String(s).replace(/[、。]/g, '\u200B'));
const plain = s => String(s).replace(/[{}]/g, '');
let a = {}, hist = [], last = {}, busy = false;
const tx = x => typeof x === 'function' ? x(a) : (x && typeof x === 'object') ? (x[D.group(a.biz)] ?? x._) : x;
const qOf = id => D.Q.find(q => q.id === id);
const pending = () => D.Q.filter(q => !(q.id in a) && q.show(a));
const nextQ = () => pending()[0];
const optsOf = q => q.o.filter(o => !(q.ex && o.v === a[q.ex]));

function setProg(on) {
  prog.hidden = !on;
  const rest = pending().length + (a.pain ? 0 : 3);
  const pct = Math.round(hist.length / (hist.length + rest) * 100);
  bar.style.width = pct + '%'; prog.setAttribute('aria-valuenow', pct);
}
/* 文の区切りに改行できる所を足す(ひらがなの後に漢字・カタカナ・英数字が来る所。文頭の「お」「ご」は後ろに付ける)。
   word-break:keep-all と組み合わせ、語の途中や「。」の前で改行しないようにする */
const BR = /([\u3041-\u309F]+)(?=[\u4E00-\u9FFF\u3005\u30A0-\u30FFA-Za-z0-9\uFF10-\uFF19])/g;
const KAN = /[\u4E00-\u9FFF\u3005]/, PART = 'がをにでとのはもへやか';
const brk = s => s.replace(BR, (m, k, i, x) =>
  ((k === 'お' || k === 'ご') && !/[\u3041-\u309F]/.test(x[i - 1] || '')) ||
  (k.length === 1 && !PART.includes(k) && KAN.test(x[i - 1] || '') && KAN.test(x[i + 1] || '')) ? m : m + '\u200B'); // 置き場所・引き継ぎ のような送りがなは切らない
function phr(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.nw,script,style') ? 2 : 1 });
  const ns = []; while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n => { n.data = brk(n.data); });
  // 途中で切らない語(.nw)の前にも区切りを置く: 直前が別の .nw か、ひらがな・読点で終わる文のとき
  root.querySelectorAll('.nw').forEach(e => {
    const pv = e.previousSibling;
    if (pv && ((pv.nodeType === 1 && pv.classList.contains('nw')) || (pv.nodeType === 3 && /[\u3041-\u309F、]$/.test(pv.data)))) e.before('\u200B');
  });
}
function put(html) {
  view.innerHTML = html;
  phr(view);
  scrollTo(0, 0);
  const f = view.querySelector('[tabindex="-1"]'); if (f) f.focus({ preventScroll: true });
}
const backBtn = () => hist.length ? '<button class="sd-back" type="button" data-back>1つ前に戻る</button>' : '';
const PRIV = '<p class="sd-priv">答えた内容は、この端末の中だけで使います。相談を送るまで、どこにも送られません</p>';

function start() {
  a = {}; hist = []; last = {}; setProg(false);
  put('<div class="sd-s in"><h1 tabindex="-1">答えていくと <span class="nw">職場に必要なものが</span><span class="nw">分かります</span></h1>' +
    '<p class="sd-lead">選ぶだけで、5分ほどで終わります。業種と困りごとに合わせて、質問が変わります。</p>' +
    '<button class="btn" type="button" data-start>はじめる</button>' + PRIV + '</div>');
  view.querySelector('[data-start]').onclick = () => step(nextQ());
}

function step(q) {
  if (!q) return result();
  setProg(true);
  const sel = q.multi ? (last[q.id] || []) : last[q.id];
  const opts = optsOf(q).map(o => '<button class="opt" type="button" data-v="' + o.v + '"' +
    (q.multi ? ' aria-pressed="' + sel.includes(o.v) + '"' : '') + (!q.multi && sel === o.v ? ' aria-current="true"' : '') + '>' + h(tx(o.t)) + '</button>').join('');
  put('<div class="sd-q in" id="sd-card">' + backBtn() + '<h2 id="sd-h" tabindex="-1">' + hd(tx(q.t)) + '</h2>' +
    (q.hint ? '<p class="sd-hint">' + h(q.hint) + '</p>' : '') +
    '<div class="sd-opts" role="group" aria-labelledby="sd-h">' + opts + '</div>' +
    (q.multi ? '<div class="sd-act"><button class="btn" type="button" data-done>次へ</button><button class="btn ghost" type="button" data-skip>飛ばす</button></div>' : '') + '</div>');
  const fin = v => {
    if (busy) return; busy = true; a[q.id] = v; hist.push(q.id);
    document.getElementById('sd-card').classList.add('out');
    setTimeout(() => { busy = false; step(nextQ()); }, reduce ? 0 : 180);
  };
  view.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (q.multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else fin(b.dataset.v);
  });
  if (q.multi) {
    view.querySelector('[data-done]').onclick = () => fin([...view.querySelectorAll('.opt[aria-pressed=true]')].map(b => b.dataset.v));
    view.querySelector('[data-skip]').onclick = () => fin([]);
  }
  const bk = view.querySelector('[data-back]'); if (bk) bk.onclick = back;
}
function back() {
  if (busy || !hist.length) return;
  const id = hist.pop(); last[id] = a[id]; delete a[id];
  step(qOf(id));
}

/* 点数: 答えた質問の選択肢の s を足し、why は点の高い順に最大2つ */
function rank() {
  const S = {}, W = {};
  hist.forEach(id => {
    const q = qOf(id);
    [].concat(a[id]).forEach(v => {
      const o = q.o.find(o => o.v === v); if (!o || !o.s) return;
      for (const k in o.s) {
        S[k] = (S[k] || 0) + o.s[k];
        if (o.s[k] > 0 && o.w && k === Object.keys(o.s)[0]) (W[k] = W[k] || []).push({ p: o.s[k], t: o.w });
      }
    });
  });
  const ids = Object.keys(D.SOL).sort((x, y) => (S[y] || 0) - (S[x] || 0));
  const top = ids.filter(k => (S[k] || 0) >= 3).slice(0, 3);
  const used = new Set(), pl = plain(tx(qOf('pain').o.find(o => o.v === a.pain).t));
  return (top.length >= 2 ? top : ids.slice(0, 2)).map(k => {
    const why = (W[k] || []).sort((x, y) => y.p - x.p).map(w => w.t).filter(t => !used.has(t)).slice(0, 2);
    why.forEach(t => used.add(t));
    return { k, why: why.length ? why : ['「' + pl + '」と答えた内容に深く関わる部分なので、あわせて見直すと効果が出やすくなります'] };
  });
}

function result() {
  setProg(false);
  const items = rank(), sol = k => D.SOL[k];
  const lab = (q, v) => plain(tx(q.o.find(o => o.v === v).t));
  const kinds = [...new Set(items.map(i => sol(i.k).kind))];
  const bullets = hist.slice(2).map(id => {
    const q = qOf(id);
    return '・' + q.l + '：' + (q.multi ? ([].concat(a[id]).map(v => lab(q, v)).join('、') || '特になし') : lab(q, a[id]));
  });
  const text = ['【悩み診断の結果】', '業種：' + lab(qOf('biz'), a.biz), '困りごと：' + lab(qOf('pain'), a.pain), '優先順位（上位）：',
    ...items.map((it, i) => (i + 1) + '. ' + plain(tx(sol(it.k).t))), '答えの要点：', ...bullets].join('\n');
  const ord = ['まず', '次に', 'そのあとで'];
  const li = items.map((it, i) => {
    const s = sol(it.k);
    const prices = s.price.map(p => '<li>' + h(P[p].name) + '　一般的には<span class="nw">' + P[p].min + '〜' + P[p].max + '万円</span>ほど</li>').join('');
    const links = s.links.map(l => '<a href="' + D.LINKS[l][1] + '">' + h(D.LINKS[l][0]) + '</a>').join('');
    return '<li style="--c:' + s.c + '"><p class="sd-ord">' + ord[i] + '</p><span class="sd-verb">' + s.kind + '</span><h3>' + hd(tx(s.t)) + '</h3><p>' + h(s.d) + '</p>' +
      (it.why.length ? '<p class="sd-why">' + h(it.why.join('。')) + '。</p>' : '') + '<ul class="sd-price">' + prices + '</ul><p class="sd-links">' + links + '</p></li>';
  }).join('');
  const notes = [];
  if ((a.have === 'sys' && a.pain === 'phone') || (a.have === 'xl' && ['retype', 'scatter'].includes(a.pain)) || (a.have === 'hp' && a.pain === 'gather'))
    notes.push('今お使いのものを活かせる可能性が高いです。新しくつくる前に、設定や使い方の見直しだけで足りるかを先に確かめます。つくらない、という答えになることもあります。');
  if (a.when === 'now') notes.push('お急ぎとのことなので、いちばん小さく始められる所から順番を決めます。');
  const day = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
  const prHead = '<div class="sd-pr"><p class="sd-pr-t">悩み診断の結果　' + day + '</p><ul><li>業種：' + h(lab(qOf('biz'), a.biz)) + '</li><li>困りごと：' + h(lab(qOf('pain'), a.pain)) + '</li>' +
    bullets.map(b => '<li>' + h(b.slice(1)) + '</li>').join('') + '</ul></div>';
  const prFoot = '<p class="sd-pr sd-pr-f">株式会社NEUTRAL　https://neutral-corp.github.io/　電話 070-5459-4669</p>';
  put('<div class="sd-r in">' + backBtn() + prHead + '<h2 tabindex="-1"><span class="nw">今のお話から</span><br><span class="nw">先に進めたいものは</span><span class="nw">この順です</span></h2><ol class="sd-items">' + li + '</ol>' +
    '<p class="sd-small">目安です。内容によって変わります</p>' +
    '<p class="sd-nl">NEUTRALでは、今あるものを活かし、必要なところから小さく始めるので、この幅より抑えられることもあります。</p>' +
    notes.map(n => '<p class="sd-note">' + h(n) + '</p>').join('') +
    '<div class="sd-act"><button class="btn" type="button" data-go>この内容で相談する</button><button class="btn ghost" type="button" data-pdf>結果をPDFで保存</button><button class="btn ghost" type="button" data-again>最初からやり直す</button></div>' + PRIV + prFoot + '</div>');
  const bk = view.querySelector('[data-back]'); if (bk) bk.onclick = back;
  view.querySelector('[data-again]').onclick = start;
  // 端末の印刷機能でPDFにする(iPhoneは共有→PDF、PCは保存先にPDF)。ファイル名になるよう一時的に題名を変える
  view.querySelector('[data-pdf]').onclick = () => {
    const old = document.title; document.title = '悩み診断の結果_' + day.replace(/\s/g, '');
    addEventListener('afterprint', () => { document.title = old; }, { once: true });
    print();
  };
  view.querySelector('[data-go]').onclick = () => {
    sessionStorage.setItem('neutral-consult', JSON.stringify({ text, kinds: kinds.length ? kinds : ['未定'] }));
    location.href = 'index.html#contact';
  };
}
start();
})();
