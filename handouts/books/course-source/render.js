/* Renders window.BK into the page as a printable book. Uses the platform's MathR for formulas (Latin, LTR). */
window.renderBook = function (book) {
  const meta = book.meta; const BK = book; const ctx = meta.ctx || 'math';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FIX = [[/\\qquad/g, '\\quad\\quad'], [/\\varepsilon/g, '\\epsilon'], [/\\Phi/g, 'Φ'], [/\\big(?![a-zA-Z])/g, ''], [/\\subsetneq/g, '⊊'], [/\\odot/g, '⊙'], [/\\gcd/g, '\\text{gcd}']];
  // brace the arguments of \frac / \sqrt written in shorthand (\frac12 -> \frac{1}{2}); MathR reads "12" as one number
  const braceArgs = t => {
    let o = '', i = 0;
    const arg = () => {
      while (t[i] === ' ') i++;
      if (t[i] === '{') { let d = 0, j = i; do { if (t[j] === '{') d++; else if (t[j] === '}') d--; j++; } while (d && j < t.length); const g = t.slice(i + 1, j - 1); i = j; return '{' + braceArgs(g) + '}'; }
      if (t[i] === '\\') { const m = /^\\([A-Za-z]+|.)/.exec(t.slice(i)); i += m[0].length; return '{' + m[0] + '}'; }
      return '{' + t[i++] + '}';
    };
    while (i < t.length) {
      const m = /^\\(d|t)?frac(?![A-Za-z])/.exec(t.slice(i)) || /^\\sqrt(?![A-Za-z])/.exec(t.slice(i));
      if (!m) { o += t[i++]; continue; }
      i += m[0].length;
      if (m[0].endsWith('sqrt')) { while (t[i] === ' ') i++; if (t[i] === '[') { const j = t.indexOf(']', i); o += '\\sqrt' + t.slice(i, j + 1); i = j + 1; } else o += '\\sqrt'; o += arg(); }
      else o += '\\frac' + arg() + arg();
    }
    return o;
  };
  const M = src => MathR.renderMath(braceArgs(FIX.reduce((t, [a, b]) => t.replace(a, b), src)), { lang: 'en', digits: 'w', ctx });
  const tx = s => String(s == null ? '' : s).split(/(\$[^$]+\$)/).map((seg, i) => {
    if (i % 2) return M(seg.slice(1, -1));
    return esc(seg).replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, '<b class="term">$1</b> <span class="en">($2)</span>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }).join('');
  const AL = ['A', 'B', 'C', 'D', 'E'];
  /* ---------------- figures (SVG) ---------------- */
  function plot(sp) {
    const W = sp.w || 440, Hh = sp.h || 300, [x0, x1] = sp.x || [-5, 5], [y0, y1] = sp.y || [-5, 5];
    const X = x => 30 + (x - x0) / (x1 - x0) * (W - 50), Y = y => Hh - 25 - (y - y0) / (y1 - y0) * (Hh - 45);
    let g = '';
    const st = sp.step || 1, xs = sp.xpi ? Math.PI / 2 : (sp.xstep || st), ys = sp.ystep || st;
    const piL = x => { const k = Math.round(x / (Math.PI / 2)); if (k === 0) return '0'; const n = k % 2 === 0 ? k / 2 : k, d = k % 2 === 0 ? '' : '/2'; return (n === 1 ? '' : n === -1 ? '−' : String(n).replace('-', '−')) + 'π' + d; };
    for (let x = Math.ceil(x0 / xs - 1e-9) * xs; x <= x1 + 1e-9; x += xs) g += '<line x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '" stroke="#e6e9f0"/>';
    for (let y = Math.ceil(y0 / ys - 1e-9) * ys; y <= y1 + 1e-9; y += ys) g += '<line x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '" stroke="#e6e9f0"/>';
    if (y0 <= 0 && y1 >= 0) g += '<line x1="' + X(x0) + '" y1="' + Y(0) + '" x2="' + X(x1) + '" y2="' + Y(0) + '" stroke="#333" marker-end="url(#ar)"/><text x="' + (X(x1) - 4) + '" y="' + (Y(0) - 6) + '" font-size="13" font-style="italic">x</text>';
    if (x0 <= 0 && x1 >= 0) g += '<line x1="' + X(0) + '" y1="' + Y(y0) + '" x2="' + X(0) + '" y2="' + Y(y1) + '" stroke="#333" marker-end="url(#ar)"/><text x="' + (X(0) + 6) + '" y="' + (Y(y1) + 12) + '" font-size="13" font-style="italic">y</text>';
    if (sp.ticks !== false) {
      const xt = sp.xpi ? xs : (sp.tick || xs), yt = sp.tick || ys;
      for (let x = Math.ceil(x0 / xt - 1e-9) * xt; x <= x1 + 1e-9; x += xt) if (Math.abs(x) > 1e-9 && y0 <= 0 && y1 >= 0) g += '<text x="' + X(x) + '" y="' + (Y(0) + 14) + '" font-size="10" text-anchor="middle" fill="#666">' + (sp.xpi ? piL(x) : String(+x.toFixed(2)).replace('-', '−')) + '</text>';
      for (let y = Math.ceil(y0 / yt - 1e-9) * yt; y <= y1 + 1e-9; y += yt) if (Math.abs(y) > 1e-9 && x0 <= 0 && x1 >= 0) g += '<text x="' + (X(0) - 5) + '" y="' + (Y(y) + 4) + '" font-size="10" text-anchor="end" fill="#666">' + String(+y.toFixed(2)).replace('-', '−') + '</text>';
    }
    const COL = ['#2f5fb3', '#c43d3d', '#1f8a5b', '#b07b12', '#7a3fc4'];
    (sp.asy || []).forEach(a => { if (a.x != null) g += '<line x1="' + X(a.x) + '" y1="' + Y(y0) + '" x2="' + X(a.x) + '" y2="' + Y(y1) + '" stroke="#999" stroke-dasharray="5 4"/>'; if (a.y != null) g += '<line x1="' + X(x0) + '" y1="' + Y(a.y) + '" x2="' + X(x1) + '" y2="' + Y(a.y) + '" stroke="#999" stroke-dasharray="5 4"/>'; });
    (sp.f || []).forEach((fn, i) => {
      const f = typeof fn.f === 'function' ? fn.f : new Function('x', 'return ' + fn.f);
      const a = fn.from != null ? fn.from : x0, b = fn.to != null ? fn.to : x1, n = 400; let d = '', pen = false, last = null;
      for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n, y = f(x); if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0) || (last != null && Math.abs(y - last) > (y1 - y0))) { pen = false; last = isFinite(y) ? y : null; continue; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true; last = y; }
      g += '<path d="' + d + '" fill="none" stroke="' + (fn.c || COL[i % 5]) + '" stroke-width="2.2"' + (fn.dash ? ' stroke-dasharray="6 4"' : '') + '/>';
      if (fn.lab) { const lx = fn.lx != null ? fn.lx : b - (b - a) * 0.15; g += '<text x="' + (X(lx) + 4) + '" y="' + (Y(f(lx)) - 6) + '" font-size="12" fill="' + (fn.c || COL[i % 5]) + '" font-style="italic">' + esc(fn.lab) + '</text>'; }
    });
    (sp.par || []).forEach((pc, i) => {
      const fx = new Function('t', 'return ' + pc.x), fy = new Function('t', 'return ' + pc.y), [a, b] = pc.t || [0, 2 * Math.PI]; let d = '';
      for (let k = 0; k <= 400; k++) { const t = a + (b - a) * k / 400; d += (k ? 'L' : 'M') + X(fx(t)).toFixed(1) + ' ' + Y(fy(t)).toFixed(1); }
      g += '<path d="' + d + '" fill="none" stroke="' + (pc.c || COL[i % 5]) + '" stroke-width="2.2"/>';
    });
    (sp.seg || []).forEach(s => { g += '<line x1="' + X(s[0]) + '" y1="' + Y(s[1]) + '" x2="' + X(s[2]) + '" y2="' + Y(s[3]) + '" stroke="' + (s[4] || '#c43d3d') + '" stroke-width="2"' + (s[5] ? ' marker-end="url(#ar2)"' : '') + '/>'; });
    (sp.pt || []).forEach(p => { g += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4" fill="' + (p[3] === 'o' ? '#fff' : '#c43d3d') + '" stroke="#c43d3d" stroke-width="2"/>' + (p[2] ? '<text x="' + (X(p[0]) + 6) + '" y="' + (Y(p[1]) - 6) + '" font-size="12">' + esc(p[2]) + '</text>' : ''); });
    return svgWrap(W, Hh, g);
  }
  function svgWrap(W, Hh, g) { return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;max-width:' + W + 'px;height:auto" font-family="Manrope,Arial,sans-serif" direction="ltr"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#333"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c43d3d"/></marker></defs>' + g + '</svg>'; }
  function venn(sp) {
    const shade = sp.shade || '', W = 360, Hh = 220;
    const A = 'M135 110 m-75 0 a75 75 0 1 0 150 0 a75 75 0 1 0 -150 0', B = 'M225 110 m-75 0 a75 75 0 1 0 150 0 a75 75 0 1 0 -150 0';
    let g = '<defs><clipPath id="cA"><path d="' + A + '"/></clipPath><clipPath id="cB"><path d="' + B + '"/></clipPath><mask id="nB"><rect width="360" height="220" fill="#fff"/><path d="' + B + '" fill="#000"/></mask><mask id="nA"><rect width="360" height="220" fill="#fff"/><path d="' + A + '" fill="#000"/></mask><mask id="nAB"><rect width="360" height="220" fill="#fff"/><path d="' + A + '" fill="#000"/><path d="' + B + '" fill="#000"/></mask></defs>';
    const C = '#9db8e8';
    if (shade === 'AnB') g += '<path d="' + B + '" fill="' + C + '" clip-path="url(#cA)"/>';
    if (shade === 'AuB') g += '<path d="' + A + '" fill="' + C + '"/><path d="' + B + '" fill="' + C + '"/>';
    if (shade === 'A-B') g += '<path d="' + A + '" fill="' + C + '" mask="url(#nB)"/>';
    if (shade === 'B-A') g += '<path d="' + B + '" fill="' + C + '" mask="url(#nA)"/>';
    if (shade === 'cA') g += '<rect x="10" y="10" width="340" height="200" fill="' + C + '" mask="url(#nA)"/>';
    if (shade === 'cAuB') g += '<rect x="10" y="10" width="340" height="200" fill="' + C + '" mask="url(#nAB)"/>';
    g += '<rect x="10" y="10" width="340" height="200" fill="none" stroke="#333"/><text x="22" y="30" font-size="14" font-style="italic">U</text><path d="' + A + '" fill="none" stroke="#2f5fb3" stroke-width="2"/><path d="' + B + '" fill="none" stroke="#c43d3d" stroke-width="2"/><text x="85" y="60" font-size="15" font-style="italic" fill="#2f5fb3">A</text><text x="265" y="60" font-size="15" font-style="italic" fill="#c43d3d">B</text>';
    (sp.labels || []).forEach(l => { g += '<text x="' + l[0] + '" y="' + l[1] + '" font-size="13" text-anchor="middle">' + esc(l[2]) + '</text>'; });
    return svgWrap(W, Hh, g);
  }
  function numline(sp) {
    const [a, b] = sp.r || [-5, 5], W = 440, Hh = 70 + 22 * ((sp.segs || []).length > 1 ? (sp.segs.length - 1) : 0), X = x => 25 + (x - a) / (b - a) * (W - 50), y0 = 40;
    let g = '<line x1="8" y1="' + y0 + '" x2="' + (W - 8) + '" y2="' + y0 + '" stroke="#333" stroke-width="1.5" marker-end="url(#ar)"/>';
    const st = sp.step || 1;
    for (let x = Math.ceil(a / st) * st; x <= b + 1e-9; x += st) g += '<line x1="' + X(x) + '" y1="' + (y0 - 5) + '" x2="' + X(x) + '" y2="' + (y0 + 5) + '" stroke="#333"/><text x="' + X(x) + '" y="' + (y0 + 20) + '" font-size="12" text-anchor="middle">' + (+x.toFixed(2)) + '</text>';
    (sp.segs || []).forEach((s, i) => {
      const y = y0 - 14 - i * 16, c = ['#2f5fb3', '#c43d3d', '#1f8a5b'][i % 3];
      const L = s[0] == null ? 8 : X(s[0]), R = s[1] == null ? W - 8 : X(s[1]);
      g += '<line x1="' + L + '" y1="' + y + '" x2="' + R + '" y2="' + y + '" stroke="' + c + '" stroke-width="4"' + '/>';
      if (s[0] == null) g += '<path d="M' + (L + 2) + ' ' + y + ' l8 -6 v12z" fill="' + c + '"/>';
      if (s[1] == null) g += '<path d="M' + (R - 2) + ' ' + y + ' l-8 -6 v12z" fill="' + c + '"/>';
      if (s[0] != null) g += '<circle cx="' + L + '" cy="' + y + '" r="5" fill="' + (s[2] ? c : '#fff') + '" stroke="' + c + '" stroke-width="2"/>';
      if (s[1] != null && s[1] !== s[0]) g += '<circle cx="' + R + '" cy="' + y + '" r="5" fill="' + (s[3] ? c : '#fff') + '" stroke="' + c + '" stroke-width="2"/>';
    });
    return svgWrap(W, Hh, '<g transform="translate(0,' + (Hh - 70) + ')">' + g + '</g>');
  }
  function fig(sp) {
    let s = '';
    if (sp.svg) s = svgWrap(sp.w || 440, sp.h || 260, sp.svg);
    else if (sp.venn) s = venn(sp.venn);
    else if (sp.nl) s = numline(sp.nl);
    else s = plot(sp);
    return '<figure class="fig">' + s + (sp.cap ? '<figcaption>' + tx(sp.cap) + '</figcaption>' : '') + '</figure>';
  }
  /* ---------------- blocks ---------------- */
  function block(b, st) {
    switch (b.k) {
      case 'p': return '<p>' + tx(b.t) + '</p>';
      case 'h': return '<h4 class="sub">' + tx(b.t) + '</h4>';
      case 'def': return '<div class="box def"><div class="bt">📘 ' + (b.title ? tx(b.title) : 'تعريف <span class="en">(Definition)</span>') + '</div>' + tx(b.t) + '</div>';
      case 'f': return '<div class="box fml">' + (b.label ? '<div class="bt">∑ ' + tx(b.label) + '</div>' : '') + b.m.map(m => '<div class="fm">' + M(m) + '</div>').join('') + '</div>';
      case 'ul': return '<ul>' + b.items.map(i => '<li>' + tx(i) + '</li>').join('') + '</ul>';
      case 'ex': st.ex++; return '<div class="box exm"><div class="bt">✎ مثال ' + st.ex + (b.title ? ' — ' + tx(b.title) : '') + '</div><div class="q">' + tx(b.q) + '</div><div class="sol"><b>الحل:</b><ol>' + b.s.map(x => '<li>' + tx(x) + '</li>').join('') + '</ol></div></div>';
      case 'note': return '<div class="box note"><b>💡 ملاحظة:</b> ' + tx(b.t) + '</div>';
      case 'warn': return '<div class="box warn"><b>⚠️ تنبيه — خطأ شائع:</b> ' + tx(b.t) + '</div>';
      case 'tbl': return '<table class="tb"><tr>' + b.h.map(h => '<th>' + tx(h) + '</th>').join('') + '</tr>' + b.rows.map(r => '<tr>' + r.map(c => '<td>' + tx(c) + '</td>').join('') + '</tr>').join('') + '</table>';
      case 'fig': return fig(b.spec);
    }
    return '';
  }
  /* ---------------- exam questions from the platform bank ---------------- */
  function bankQs(ids, n) {
    const B = (window.MEEP && MEEP.BANK) || [];
    const EX = window.EXAMS || {}; const rank = q => { const e = EX[q.src.exam]; return e && e.kind === 'recalled' ? 0 : /mock/.test(q.src.exam) ? 1 : 2; };
    const pool = B.filter(q => ids.includes(q.l) && q.src && q.src.k !== 'trial' && q.q && q.q.ar && Array.isArray(q.o) && q.o.length >= 2 && !q.fig && !q.img && !q.passage && !/<img|<svg|figure|graph|diagram|shown|如图|الشكل|الرسم/i.test(JSON.stringify(q.q))).sort((a, b) => rank(a) - rank(b));
    const pick = []; const byL = {}; pool.forEach(q => (byL[q.l] = byL[q.l] || []).push(q));
    let added = true; while (pick.length < n && added) { added = false; ids.forEach(l => { const a = byL[l]; if (a && a.length && pick.length < n) { pick.push(a.shift()); added = true; } }); }
    return pick;
  }
  const exName = q => { const e = (window.EXAMS || {})[q.src.exam]; return (e && e.name && (e.name.ar || e.name.en)) || q.src.exam; };
  /* ---------------- book ---------------- */
  const out = [];
  out.push('<section class="cover"><div class="cv-k">CSCA PREPARATION COURSE</div><div class="cv-s">' + esc(meta.en) + '</div><h1>' + esc(meta.ar) + '</h1><h2>' + esc(meta.sub) + '</h2><p>شرح بالعربية مع المصطلحات بالإنجليزية · تعريفات وقوانين وأمثلة محلولة وتمارين وأسئلة من اختبارات سابقة</p><div class="cv-n">' + BK.chs.length + ' فصول · ' + BK.chs.reduce((a, c) => a + c.secs.length, 0) + ' درسًا</div></section>');
  if (meta.about && meta.about.length) out.push('<section class="about"><h1>عن الاختبار وهذا الكتاب <span class="en-h">About</span></h1>' + meta.about.map(b => block(b, { ex: 0 })).join('') + '</section>');
  out.push('<section class="toc"><h1>المحتويات <span class="en-h">Contents</span></h1>' + BK.chs.map((c, ci) => '<div class="toc-c"><div class="toc-ch"><span class="no">' + (ci + 1) + '</span>' + esc(c.ar) + ' <span class="en-h">' + esc(c.en) + '</span></div><div class="toc-s">' + c.secs.map((s, si) => '<div><span class="sn">' + (ci + 1) + '.' + (si + 1) + '</span> ' + esc(s.ar) + ' <span class="en-h">' + esc(s.en) + '</span></div>').join('') + '</div></div>').join('') + '</section>');
  BK.chs.forEach((c, ci) => {
    const n = ci + 1; const answers = [];
    out.push('<section class="chap"><div class="ch-k">الفصل ' + n + ' · CHAPTER ' + n + '</div><h1>' + esc(c.ar) + '</h1><div class="ch-en">' + esc(c.en) + '</div>' + (c.intro ? '<p class="ch-in">' + tx(c.intro) + '</p>' : '') + (c.pre ? c.pre.map(b => block(b, { ex: 0 })).join('') : '') + '<div class="ch-list">' + c.secs.map((s, si) => '<div><span class="sn">' + n + '.' + (si + 1) + '</span><span>' + esc(s.ar) + '<br><small>' + esc(s.en) + '</small></span></div>').join('') + '</div></section>');
    c.secs.forEach((s, si) => {
      const st = { ex: 0 }; const id = n + '.' + (si + 1);
      let h = '<div class="sec"><div class="sec-h"><span class="sn">' + id + '</span><div><h2>' + esc(s.ar) + '</h2><div class="sec-en">' + esc(s.en) + '</div></div></div>';
      h += s.blocks.map(b => block(b, st)).join('');
      if (s.ex.length) { h += '<div class="box exr"><div class="bt">📝 تمارين ' + id + ' <span class="en">(Exercises)</span></div><ol>' + s.ex.map(x => '<li>' + tx(x[0]) + '</li>').join('') + '</ol></div>'; answers.push([id, s.ex]); }
      out.push(h + '</div>');
    });
    if (answers.length) out.push('<div class="ans"><h2>إجابات تمارين الفصل ' + n + ' <span class="en-h">Answers</span></h2>' + answers.map(([id, ex]) => '<div class="ans-g"><b>' + id + '</b><ol>' + ex.map(x => '<li>' + tx(x[1]) + '</li>').join('') + '</ol></div>').join('') + '</div>');
    const own = (c.mcq || []).map(m => ({ own: 1, q: { ar: m.q }, o: m.o, a: m.a, e: { ar: m.e } }));
    const qs = own.concat(c.bank && c.bank.length ? bankQs(c.bank, c.bankN || 10) : []);
    if (qs.length) {
      out.push('<div class="bank"><h2>اختبار الفصل ' + n + ' — أسئلة بنمط CSCA <span class="en-h">Chapter test</span></h2><p class="muted2">اختيار من متعدد بإجابة واحدة صحيحة كما في الاختبار الحقيقي. الأسئلة المعلَّمة بمصدر مأخوذة من اختبارات وبنوك سابقة. حلّها أولًا ثم راجع المفتاح.</p>' + qs.map((q, i) => '<div class="mcq"><div class="mq"><b>' + (i + 1) + '.</b> ' + tx(q.q.ar) + (q.own ? '' : ' <span class="src">[' + esc(exName(q)) + (q.src.n ? ' · س' + q.src.n : '') + ']</span>') + '</div><div class="opts">' + q.o.map((o, k) => '<span><b>' + AL[k] + ')</b> ' + tx(typeof o === 'string' ? o : (o.ar || o.en)) + '</span>').join('') + '</div></div>').join('') +
        '<div class="key"><h3>مفتاح الإجابات والحلول</h3><ol>' + qs.map(q => '<li><b>' + AL[q.a] + '</b> — ' + tx(q.e ? (q.e.ar || q.e.en) : '') + '</li>').join('') + '</ol></div></div>');
    }
  });
  if (meta.gloss) out.push('<section class="gloss"><h1>معجم المصطلحات <span class="en-h">Glossary</span></h1><div class="gl">' + meta.gloss.map(w => '<div><span>' + esc(w[0]) + '</span><span dir="ltr">' + esc(w[1]) + '</span></div>').join('') + '</div></section>');
  document.title = meta.ar + ' — CSCA';
  document.body.className = 'book';
  document.documentElement.setAttribute('data-theme', 'light');
  document.body.innerHTML = '<div id="bk" dir="rtl">' + out.join('') + '</div>';
  const css = document.createElement('style');
  css.textContent = `@page{size:A4;margin:15mm 14mm 16mm 14mm}
  html,body.book{background:#fff!important;color:#1b1f2a;display:block!important;padding:0!important;margin:0}
  body.book{font-size:13.2px;line-height:1.85;font-family:'IBM Plex Sans Arabic','Noto Sans Arabic',sans-serif}
  .m{direction:ltr}.fm .m{font-size:1.12em}
  .en{font-family:Manrope,Arial,sans-serif;font-size:.84em;color:#2f5fb3;font-weight:600;direction:ltr;unicode-bidi:isolate}
  .en-h{font-family:Manrope,Arial,sans-serif;font-size:.6em;color:#7a8199;font-weight:600;direction:ltr;unicode-bidi:isolate;margin-inline-start:6px}
  .term{color:#7a1f2b}
  section{break-before:page}
  .cover{height:262mm;break-before:auto;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff;border-radius:16px;background:linear-gradient(155deg,#1c2b5a 0%,#7a1f2b 70%,#9a2a38 100%)}
  .cv-k{letter-spacing:4px;font-family:Manrope,sans-serif;font-size:13px;opacity:.8}.cv-s{font-family:Manrope,sans-serif;font-size:22px;color:#f1d58a;margin:8px 0 26px;font-weight:700}
  .cover h1{font-size:56px;margin:0;color:#fff}.cover h2{font-size:22px;color:#f1d58a;font-weight:600;margin:10px 0 22px}.cover p{max-width:150mm;opacity:.9;font-size:15px}.cv-n{margin-top:36px;opacity:.8}
  #bk h1{font-size:26px;color:#7a1f2b;margin:0 0 12px}
  .toc-c{margin:10px 0 12px;break-inside:avoid}.toc-ch{font-weight:800;font-size:15px;color:#1c2b5a}.toc-ch .no{display:inline-block;background:#7a1f2b;color:#fff;border-radius:6px;padding:0 9px;margin-inline-end:8px}
  .toc-s{columns:2;column-gap:24px;padding-inline-start:34px;font-size:12.4px}.toc-s>div{break-inside:avoid}.sn{font-family:Manrope,sans-serif;font-weight:800;color:#c9a24a;margin-inline-end:6px;direction:ltr;unicode-bidi:isolate}
  .chap{min-height:250mm;display:flex;flex-direction:column;justify-content:center}
  .ch-k{font-family:Manrope,sans-serif;letter-spacing:3px;color:#c9a24a;font-weight:800}.chap h1{font-size:40px!important;margin:6px 0 0!important}.ch-en{font-family:Manrope,sans-serif;font-size:20px;color:#7a8199;margin-bottom:18px}
  .ch-in{font-size:14.5px;background:#f6f2ec;border-radius:10px;padding:10px 16px}
  .ch-list{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;margin-top:14px}.ch-list>div{display:flex;gap:10px;align-items:center;border:1.5px solid #e4ddd0;border-radius:10px;padding:6px 12px}.ch-list .sn{background:#1c2b5a;color:#fff;border-radius:7px;padding:2px 8px;font-size:12px}.ch-list small{color:#7a8199;font-family:Manrope,sans-serif}
  .sec{break-before:page}.sec+.sec{break-before:page}
  .sec-h{display:flex;gap:12px;align-items:center;border-bottom:3px solid #7a1f2b;padding-bottom:8px;margin-bottom:12px}.sec-h .sn{font-size:22px;background:#7a1f2b;color:#fff;border-radius:10px;padding:4px 12px;margin:0}
  .sec-h h2{margin:0;font-size:21px;color:#1c2b5a}.sec-en{font-family:Manrope,sans-serif;color:#7a8199;font-size:13px;font-weight:700}
  h4.sub{font-size:15px;color:#7a1f2b;margin:14px 0 4px;break-after:avoid}
  p{margin:5px 0 8px}ul,ol{margin:4px 0 8px;padding-inline-start:22px}li{margin:2px 0}
  .box{border-radius:10px;padding:8px 14px;margin:10px 0;break-inside:avoid}.bt{font-weight:800;margin-bottom:3px}
  .def{background:#eef3fb;border:1.5px solid #9db8e8}.def .bt{color:#2f5fb3}
  .fml{background:#faf3df;border:1.5px solid #e3cf95;text-align:center}.fml .bt{color:#8a6510;text-align:start}.fm{margin:4px 0;font-size:15px}
  .exm{border:1.5px solid #c9cfdc;background:#fff}.exm .bt{color:#7a1f2b}.exm .q{font-weight:600}.sol{border-top:1px dashed #c9cfdc;margin-top:6px;padding-top:4px}.sol ol{margin:2px 0}
  .note{background:#e7f5ee;border-inline-start:5px solid #1f8a5b}.warn{background:#fbecec;border-inline-start:5px solid #c43d3d}
  .exr{background:#f4f1fa;border:1.5px dashed #9a86c9}.exr .bt{color:#5b3f9a}.exr li{margin:4px 0}
  .tb{border-collapse:collapse;width:100%;margin:8px 0;font-size:12.6px;break-inside:avoid}.tb th,.tb td{border:1px solid #c9cfdc;padding:4px 8px;text-align:center}.tb th{background:#eef1f7}
  .fig{margin:8px auto;text-align:center;break-inside:avoid;max-width:440px}.fig figcaption{font-size:12px;color:#555}
  .ans,.bank{break-before:page}.ans{columns:2;column-gap:22px}.ans h2{column-span:all}.ans h2,.bank h2{color:#1c2b5a;border-bottom:2px solid #c9a24a;padding-bottom:4px}
  .ans-g{margin:6px 0;break-inside:avoid}.ans-g ol{margin:0}
  .mcq{border:1px solid #e1e4ec;border-radius:8px;padding:6px 12px;margin:7px 0;break-inside:avoid}.opts{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px;margin-top:3px}.src{font-size:10.5px;color:#8a8fa3}
  .key{break-before:auto;margin-top:12px}.key li{margin:3px 0;font-size:12.4px}.muted2{color:#7a8199}
  .gl{columns:2;column-gap:20px}.gl>div{display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:2px 4px;break-inside:avoid}.gl span[dir=ltr]{font-family:Manrope,sans-serif;color:#2f5fb3}`;
  document.head.appendChild(css);
  return { chapters: BK.chs.length, secs: BK.chs.reduce((a, c) => a + c.secs.length, 0) };
};
