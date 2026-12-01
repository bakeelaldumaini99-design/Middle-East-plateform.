/* ==========================================================================
   Trial‑question generator — platform‑written practice questions in CSCA style.
   Every generated question is labelled src:{k:'trial'} ("سؤال تجريبي").
   Deterministic (seeded) so IDs and content stay stable between visits.
   The bank is topped up so that real + trial = 1,400 questions.
   ========================================================================== */
(function () {
  const TARGET = { math: 400, physics: 380, chemistry: 340, chinese: 280 };

  /* ---------- utilities ---------- */
  function RNG(seed) { let s = (seed >>> 0) || 7; const r = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = a => a[Math.floor(r() * a.length)]; r.nz = (a, b) => { let x = 0; while (!x) x = r.int(a, b); return x; };
    r.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return r; }
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; if (d === 1) return '' + n; return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}'; };
  const sg = (x, first) => x < 0 ? '-' + Math.abs(x) : (first ? '' + x : '+' + x);
  const poly = (terms) => { let s = ''; terms.forEach(([c, v], i) => { if (!c) return; const a = Math.abs(c), cs = (a === 1 && v) ? '' : a; s += (c < 0 ? '-' : (s ? '+' : '')) + cs + v; }); return s || '0'; };
  const T = (en, ar, zh) => ({ en, ar, zh: zh || en });
  const pf = (n, d) => { const g = gcd(n, d); n /= g; d /= g; const c = n === 1 ? '' : n; return d === 1 ? c + '\\pi' : '\\frac{' + c + '\\pi}{' + d + '}'; };
  const M = s => '$' + s + '$';
  const r2 = x => Math.round(x * 100) / 100;
  const nf = x => { const v = r2(x); return String(v); };

  /* build a question: stem (T), correct option, distractors, explanation (T), difficulty */
  function Q(stem, right, wrong, expl, d, extra) { return Object.assign({ stem, right, wrong, expl, d: d || 2 }, extra || {}); }
  const opt = x => typeof x === 'string' ? M(x) : x;

  /* ============================ MATH ============================ */
  const G = {};
  G['m-sets'] = [
    r => { const a = r.int(-6, 0), c = r.int(a + 1, a + 4), b = r.int(c + 1, c + 4), d = r.int(b + 1, b + 4);
      return Q(T('Let $A=\\{x|' + a + '<x<' + b + '\\}$ and $B=\\{x|' + c + '\\le x\\le ' + d + '\\}$. Find $A\\cap B$.', 'لتكن $A=\\{x|' + a + '<x<' + b + '\\}$ و $B=\\{x|' + c + '\\le x\\le ' + d + '\\}$. أوجد $A\\cap B$.', '设 $A=\\{x|' + a + '<x<' + b + '\\}$，$B=\\{x|' + c + '\\le x\\le ' + d + '\\}$，求 $A\\cap B$。'),
        '[' + c + ',' + b + ')', ['(' + a + ',' + d + ']', '[' + c + ',' + b + ']', '(' + a + ',' + b + ')'],
        T('Overlap of the two intervals: from $' + c + '$ (included in B) to $' + b + '$ (excluded from A): $[' + c + ',' + b + ')$.', 'الجزء المشترك من $' + c + '$ (ضمن B) إلى $' + b + '$ (غير ضمن A): $[' + c + ',' + b + ')$.', '公共部分 $[' + c + ',' + b + ')$。'), 1); },
    r => { const n = r.int(2, 6), p = r.int(0, 1);
      return Q(T('A set has ' + n + ' elements. How many ' + (p ? 'proper subsets' : 'subsets') + ' does it have?', 'مجموعة فيها ' + n + ' عناصر. كم ' + (p ? 'مجموعة جزئية فعلية' : 'مجموعة جزئية') + ' لها؟', '含 ' + n + ' 个元素的集合有多少个' + (p ? '真子集' : '子集') + '？'),
        '' + (2 ** n - p), ['' + (2 ** n - 1 + p), '' + 2 * n, '' + (n * n + (n * n === 2 ** n - p ? 1 : 0))],
        T('Subsets: $2^n=' + 2 ** n + '$' + (p ? '; proper subsets exclude the set itself: $2^n-1=' + (2 ** n - 1) + '$.' : '.'), 'عدد المجموعات الجزئية $2^n=' + 2 ** n + '$' + (p ? '، والفعلية تستثني المجموعة نفسها: $' + (2 ** n - 1) + '$.' : '.'), '子集 $2^n$ 个' + (p ? '，真子集 $2^n-1$ 个。' : '。')), 1); },
    r => { const a = r.int(-3, 3), b = a + r.int(1, 4), k = r.int(0, 1);
      const S = k ? T('sufficient but not necessary', 'كافٍ وغير لازم', '充分不必要') : T('necessary but not sufficient', 'لازم وغير كافٍ', '必要不充分');
      const p = k ? b : a, q = k ? a : b;
      return Q(T('“$x>' + p + '$” is a ____ condition for “$x>' + q + '$”.', '«$x>' + p + '$» شرط ____ لـ «$x>' + q + '$».', '“$x>' + p + '$”是“$x>' + q + '$”的____条件。'),
        S, [k ? T('necessary but not sufficient', 'لازم وغير كافٍ', '必要不充分') : T('sufficient but not necessary', 'كافٍ وغير لازم', '充分不必要'), T('necessary and sufficient', 'لازم وكافٍ', '充要'), T('neither sufficient nor necessary', 'لا كافٍ ولا لازم', '既不充分也不必要')],
        T('The smaller set implies the larger one. $\\{x>' + b + '\\}\\subset\\{x>' + a + '\\}$, so “$x>' + b + '$” ⇒ “$x>' + a + '$”.', 'المجموعة الأصغر تقتضي الأكبر: $\\{x>' + b + '\\}\\subset\\{x>' + a + '\\}$.', '小范围推出大范围。'), 2); },
    r => { const n = r.int(5, 8), A = r.shuf([...Array(n).keys()].map(i => i + 1)).slice(0, r.int(2, 3)).sort((x, y) => x - y), C = [...Array(n).keys()].map(i => i + 1).filter(x => !A.includes(x));
      return Q(T('$U=\\{1,2,\\dots,' + n + '\\}$ and $A=\\{' + A.join(',') + '\\}$. How many elements are in the complement of $A$?', '$U=\\{1,2,\\dots,' + n + '\\}$ و $A=\\{' + A.join(',') + '\\}$. كم عنصرًا في مكمّلة $A$؟', '$U=\\{1,2,\\dots,' + n + '\\}$，$A=\\{' + A.join(',') + '\\}$，$A$ 的补集有几个元素？'),
        '' + C.length, ['' + A.length, '' + n, '' + (C.length + 1)], T('Complement $=\\{' + C.join(',') + '\\}$: ' + C.length + ' elements.', 'المكمّلة $=\\{' + C.join(',') + '\\}$ وفيها ' + C.length + ' عناصر.', '补集 $\\{' + C.join(',') + '\\}$。'), 1); }
  ];
  G['m-ineq'] = [
    r => { const p = r.int(-5, 2), q = r.int(p + 1, p + 6), gt = r.int(0, 1), B = -(p + q), C = p * q;
      const ex = 'x^2' + (B ? sg(B) + 'x' : '') + (C ? sg(C) : '') + (gt ? '>0' : '<0');
      const ins = p + '<x<' + q, out = 'x<' + p + '\\text{ or }x>' + q;
      return Q(T('Solve $' + ex + '$.', 'حل $' + ex + '$.', '解不等式 $' + ex + '$。'), gt ? out : ins, [gt ? ins : out, (-q) + '<x<' + (-p), 'x<' + (-q) + '\\text{ or }x>' + (-p)],
        T('Roots $' + p + '$ and $' + q + '$. ' + (gt ? '“$>0$”: outside the roots.' : '“$<0$”: between the roots.'), 'الجذران $' + p + '$ و $' + q + '$. ' + (gt ? '«$>0$»: خارج الجذرين.' : '«$<0$»: بين الجذرين.'), '两根 $' + p + ',' + q + '$，' + (gt ? '大于取两边。' : '小于取中间。')), 1); },
    r => { const a = r.int(-4, 4), b = r.int(1, 5);
      return Q(T('Solve $|x' + sg(-a) + '|<' + b + '$.', 'حل $|x' + sg(-a) + '|<' + b + '$.', '解 $|x' + sg(-a) + '|<' + b + '$。'), (a - b) + '<x<' + (a + b), [(-a - b) + '<x<' + (-a + b), 'x<' + (a - b) + '\\text{ or }x>' + (a + b), (a - b) + '\\le x\\le ' + (a + b)],
        T('$-' + b + '<x' + sg(-a) + '<' + b + '$, so $' + (a - b) + '<x<' + (a + b) + '$.', '$-' + b + '<x' + sg(-a) + '<' + b + '$ ومنه $' + (a - b) + '<x<' + (a + b) + '$.', '$' + (a - b) + '<x<' + (a + b) + '$。'), 1); },
    r => { const s = r.int(1, 6), k = s * s;
      return Q(T('For $x>0$, find the minimum of $x+\\frac{' + k + '}{x}$.', 'لكل $x>0$ أوجد أصغر قيمة لـ $x+\\frac{' + k + '}{x}$.', '$x>0$ 时求 $x+\\frac{' + k + '}{x}$ 的最小值。'), '' + 2 * s, ['' + s, '' + k, '' + (k + 1)],
        T('AM–GM: $x+\\frac{' + k + '}{x}\\ge 2\\sqrt{' + k + '}=' + 2 * s + '$, equality at $x=' + s + '$.', 'متباينة الوسطين: $\\ge 2\\sqrt{' + k + '}=' + 2 * s + '$ والمساواة عند $x=' + s + '$.', '基本不等式，最小值 ' + 2 * s + '。'), 2); },
    r => { const a = r.int(-4, 2), b = r.int(a + 1, a + 5);
      return Q(T('Solve $\\frac{x' + sg(-a) + '}{x' + sg(-b) + '}\\le 0$.', 'حل $\\frac{x' + sg(-a) + '}{x' + sg(-b) + '}\\le 0$.', '解 $\\frac{x' + sg(-a) + '}{x' + sg(-b) + '}\\le 0$。'), '[' + a + ',' + b + ')', ['[' + a + ',' + b + ']', '(' + a + ',' + b + ')', '(' + a + ',' + b + ']'],
        T('Numerator root $' + a + '$ is included; denominator root $' + b + '$ is excluded.', 'جذر البسط $' + a + '$ مضموم، وجذر المقام $' + b + '$ مستبعد.', '分子零点可取，分母零点不可取。'), 2); }
  ];
  G['m-func'] = [
    r => { const a = r.int(-4, 2), b = r.int(a + 1, a + 5);
      return Q(T('Find the domain of $f(x)=\\sqrt{x' + sg(-a) + '}+\\frac{1}{x' + sg(-b) + '}$.', 'أوجد مجال $f(x)=\\sqrt{x' + sg(-a) + '}+\\frac{1}{x' + sg(-b) + '}$.', '求 $f(x)=\\sqrt{x' + sg(-a) + '}+\\frac{1}{x' + sg(-b) + '}$ 的定义域。'),
        '[' + a + ',' + b + ')\\cup(' + b + ',+\\infty)', ['(' + a + ',+\\infty)', '[' + a + ',+\\infty)', '(' + a + ',' + b + ')\\cup(' + b + ',+\\infty)'],
        T('$x' + sg(-a) + '\\ge 0$ gives $x\\ge ' + a + '$; and $x\\ne ' + b + '$.', '$x\\ge ' + a + '$ و $x\\ne ' + b + '$.', '$x\\ge ' + a + '$ 且 $x\\ne ' + b + '$。'), 1); },
    r => { const a = r.nz(-3, 3), h = r.int(-4, 4), b = -2 * a * h, c = r.int(-6, 6);
      return Q(T('Find the axis of symmetry of $y=' + poly([[a, 'x^2'], [b, 'x'], [c, '']]) + '$.', 'أوجد محور تماثل $y=' + poly([[a, 'x^2'], [b, 'x'], [c, '']]) + '$.', '求 $y=' + poly([[a, 'x^2'], [b, 'x'], [c, '']]) + '$ 的对称轴。'),
        'x=' + h, ['x=' + (-h || 1), 'x=' + (h + 1), 'x=' + c],
        T('$x=-\\frac{b}{2a}=-\\frac{' + b + '}{' + 2 * a + '}=' + h + '$.', '$x=-\\frac{b}{2a}=' + h + '$.', '$x=-\\frac{b}{2a}=' + h + '$。'), 1); },
    r => { const L = [['x^3-x', 1], ['x^2+|x|', 0], ['x+1', 2], ['\\sin x', 1], ['\\cos x+x^2', 0], ['2^x', 2], ['\\frac{1}{x}', 1], ['x^4-3', 0], ['x^2+x', 2]];
      const [f, k] = r.pick(L); const nm = [T('Even', 'زوجية', '偶函数'), T('Odd', 'فردية', '奇函数'), T('Neither odd nor even', 'لا زوجية ولا فردية', '非奇非偶')];
      return Q(T('Classify $f(x)=' + f + '$.', 'صنّف الدالة $f(x)=' + f + '$.', '判断 $f(x)=' + f + '$ 的奇偶性。'), nm[k], [nm[(k + 1) % 3], nm[(k + 2) % 3], T('Both odd and even', 'زوجية وفردية معًا', '既奇又偶')],
        T('Compute $f(-x)$ and compare with $f(x)$ and $-f(x)$.', 'احسب $f(-x)$ وقارنها بـ $f(x)$ و $-f(x)$.', '比较 $f(-x)$ 与 $\\pm f(x)$。'), 1); },
    r => { const k = r.nz(-3, 3), b = r.int(-4, 4), x = r.int(-2, 3), fx = k * x + b, ffx = k * fx + b;
      return Q(T('$f(x)=' + poly([[k, 'x'], [b, '']]) + '$. Find $f(f(' + x + '))$.', '$f(x)=' + poly([[k, 'x'], [b, '']]) + '$. أوجد $f(f(' + x + '))$.', '$f(x)=' + poly([[k, 'x'], [b, '']]) + '$，求 $f(f(' + x + '))$。'),
        '' + ffx, ['' + fx, '' + (ffx + k), '' + (k * k * x)],
        T('$f(' + x + ')=' + fx + '$, then $f(' + fx + ')=' + ffx + '$.', '$f(' + x + ')=' + fx + '$ ثم $f(' + fx + ')=' + ffx + '$.', '$f(' + x + ')=' + fx + '$，$f(' + fx + ')=' + ffx + '$。'), 1); }
  ];
  G['m-explog'] = [
    r => { const a = r.int(1, 4), b = r.int(1, 5);
      return Q(T('Compute $\\log_2 ' + 2 ** a + '+\\log_2 ' + 2 ** b + '$.', 'احسب $\\log_2 ' + 2 ** a + '+\\log_2 ' + 2 ** b + '$.', '计算 $\\log_2 ' + 2 ** a + '+\\log_2 ' + 2 ** b + '$。'), '' + (a + b), ['' + a * b, '' + (2 ** a + 2 ** b), '' + (a + b + 1)],
        T('$\\log_2 2^' + a + '+\\log_2 2^' + b + '=' + a + '+' + b + '$.', '$' + a + '+' + b + '=' + (a + b) + '$.', '$' + a + '+' + b + '=' + (a + b) + '$。'), 1); },
    r => { const k = r.int(-2, 3), m = r.int(1, 6);
      return Q(T('Solve $2^{x' + sg(k) + '}=' + 2 ** m + '$.', 'حل $2^{x' + sg(k) + '}=' + 2 ** m + '$.', '解 $2^{x' + sg(k) + '}=' + 2 ** m + '$。'), 'x=' + (m - k), ['x=' + (m + k), 'x=' + m, 'x=' + (2 ** m - k)],
        T('$' + 2 ** m + '=2^' + m + '$, so $x' + sg(k) + '=' + m + '$.', '$' + 2 ** m + '=2^' + m + '$ إذن $x' + sg(k) + '=' + m + '$.', '同底得 $x=' + (m - k) + '$。'), 1); },
    r => { const k = r.int(1, 3), a = r.pick([2, 4, 5, 20, 25, 50].filter(x => (10 ** k) % x === 0)), b = 10 ** k / a;
      return Q(T('Compute $\\lg ' + a + '+\\lg ' + b + '$.', 'احسب $\\lg ' + a + '+\\lg ' + b + '$.', '计算 $\\lg ' + a + '+\\lg ' + b + '$。'), '' + k, ['' + (a + b), '' + (k + 1), '' + 10 ** k],
        T('$\\lg(' + a + '\\times ' + b + ')=\\lg ' + 10 ** k + '=' + k + '$.', '$\\lg ' + 10 ** k + '=' + k + '$.', '$\\lg ' + 10 ** k + '=' + k + '$。'), 1); },
    r => { const base = r.pick([0.3, 0.5, 0.7]), e = r.pick([2, 3]);
      return Q(T('Order $a=2^{' + base + '}$, $b=' + base + '^' + e + '$, $c=\\log_2 ' + base + '$.', 'رتّب $a=2^{' + base + '}$ و $b=' + base + '^' + e + '$ و $c=\\log_2 ' + base + '$.', '比较 $a=2^{' + base + '}$，$b=' + base + '^' + e + '$，$c=\\log_2 ' + base + '$。'), 'a>b>c', ['b>a>c', 'c>a>b', 'a>c>b'],
        T('$a>1$; $0<b<1$; $c<0$. So $a>b>c$.', '$a>1$ و $0<b<1$ و $c<0$ إذن $a>b>c$.', '$a>1>b>0>c$。'), 2); }
  ];
  const ANG = [[30, '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{3}}{3}'], [45, '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{2}}{2}', '1'], [60, '\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '\\sqrt{3}']];
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  G['m-trig'] = [
    r => { const [b, s, c, t] = r.pick(ANG), qd = r.int(0, 3), deg = [b, 180 - b, 180 + b, 360 - b][qd], fn = r.int(0, 2), sgn = [[1, 1, 1], [1, -1, -1], [-1, -1, 1], [-1, 1, -1]][qd][fn];
      const val = (sgn < 0 ? '-' : '') + [s, c, t][fn], nm = ['\\sin', '\\cos', '\\tan'][fn];
      return Q(T('Evaluate $' + nm + ' ' + deg + '°$.', 'احسب $' + nm + ' ' + deg + '°$.', '求 $' + nm + ' ' + deg + '°$。'), val, [(sgn < 0 ? '' : '-') + [s, c, t][fn], [s, c, t][(fn + 1) % 3], (sgn < 0 ? '' : '-') + [s, c, t][(fn + 1) % 3]],
        T('Reference angle $' + b + '°$; the sign follows quadrant ' + ['I', 'II', 'III', 'IV'][qd] + '.', 'الزاوية المرجعية $' + b + '°$، والإشارة حسب الربع ' + ['الأول', 'الثاني', 'الثالث', 'الرابع'][qd] + '.', '参考角 $' + b + '°$，符号看象限。'), 1); },
    r => { const A = r.int(1, 4), w = r.pick([1, 2, 3, 4, 6]), f = r.pick(['\\sin', '\\cos']);
      return Q(T('Find the least positive period of $y=' + (A === 1 ? '' : A) + f + '(' + w + 'x+\\frac{\\pi}{6})$.', 'أوجد أصغر دورة موجبة لـ $y=' + (A === 1 ? '' : A) + f + '(' + w + 'x+\\frac{\\pi}{6})$.', '求 $y=' + (A === 1 ? '' : A) + f + '(' + w + 'x+\\frac{\\pi}{6})$ 的最小正周期。'),
        pf(2, w), [pf(1, w), pf(2 * w, 1), pf(1, 2 * w)],
        T('$T=\\frac{2\\pi}{' + w + '}$.', '$T=\\frac{2\\pi}{' + w + '}$.', '$T=\\frac{2\\pi}{' + w + '}$。'), 1); },
    r => { const [a, b, c] = r.pick(TRIPLES), qd = r.int(1, 2);
      return Q(T('$\\sin\\alpha=' + fr(a, c) + '$ and $\\alpha$ is in quadrant ' + (qd === 1 ? 'II' : 'I') + '. Find $\\tan\\alpha$.', '$\\sin\\alpha=' + fr(a, c) + '$ و $\\alpha$ في الربع ' + (qd === 1 ? 'الثاني' : 'الأول') + '. أوجد $\\tan\\alpha$.', '$\\sin\\alpha=' + fr(a, c) + '$，$\\alpha$ 在第' + (qd === 1 ? '二' : '一') + '象限，求 $\\tan\\alpha$。'),
        (qd === 1 ? '-' : '') + fr(a, b), [(qd === 1 ? '' : '-') + fr(a, b), (qd === 1 ? '-' : '') + fr(b, a), fr(b, c)],
        T('$\\cos\\alpha=' + (qd === 1 ? '-' : '') + fr(b, c) + '$, so $\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}=' + (qd === 1 ? '-' : '') + fr(a, b) + '$.', '$\\cos\\alpha=' + (qd === 1 ? '-' : '') + fr(b, c) + '$ إذن $\\tan\\alpha=' + (qd === 1 ? '-' : '') + fr(a, b) + '$.', '$\\tan\\alpha=' + (qd === 1 ? '-' : '') + fr(a, b) + '$。'), 2); }
  ];
  G['m-trigid'] = [
    r => { const [a, b, c] = r.pick(TRIPLES);
      return Q(T('$\\sin\\alpha=' + fr(a, c) + '$, $\\cos\\alpha=' + fr(b, c) + '$. Find $\\sin 2\\alpha$.', '$\\sin\\alpha=' + fr(a, c) + '$ و $\\cos\\alpha=' + fr(b, c) + '$. أوجد $\\sin 2\\alpha$.', '$\\sin\\alpha=' + fr(a, c) + '$，$\\cos\\alpha=' + fr(b, c) + '$，求 $\\sin 2\\alpha$。'),
        fr(2 * a * b, c * c), [fr(a * b, c * c), fr(b * b - a * a, c * c), fr(2 * a, c)],
        T('$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha=' + fr(2 * a * b, c * c) + '$.', '$\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha=' + fr(2 * a * b, c * c) + '$.', '$2\\sin\\alpha\\cos\\alpha=' + fr(2 * a * b, c * c) + '$。'), 1); },
    r => { const [a, b, C, c] = r.pick([[3, 5, 120, 7], [5, 8, 60, 7], [3, 8, 60, 7], [5, 3, 120, 7], [7, 8, 120, 13], [8, 15, 60, 13], [5, 16, 120, 19], [3, 5, 60, null]]);
      const cc = c || '\\sqrt{19}';
      return Q(T('In $\\triangle ABC$, $a=' + a + '$, $b=' + b + '$, $C=' + C + '°$. Find $c$.', 'في المثلث $ABC$: $a=' + a + '$ و $b=' + b + '$ و $C=' + C + '°$. أوجد $c$.', '$\\triangle ABC$ 中 $a=' + a + ',b=' + b + ',C=' + C + '°$，求 $c$。'),
        '' + cc, [C === 60 ? '\\sqrt{' + (a * a + b * b + a * b) + '}' : '\\sqrt{' + (a * a + b * b - a * b) + '}', '\\sqrt{' + (a * a + b * b) + '}', '' + (a + b - 1)],
        T('$c^2=a^2+b^2-2ab\\cos C=' + (a * a + b * b) + (C === 60 ? '-' : '+') + a * b + '$.', '$c^2=a^2+b^2-2ab\\cos C=' + (a * a + b * b) + (C === 60 ? '-' : '+') + a * b + '$.', '余弦定理 $c^2=' + (a * a + b * b) + (C === 60 ? '-' : '+') + a * b + '$。'), 2); },
    r => { const a = r.int(2, 8), b = r.int(2, 8), C = r.pick([30, 150, 90]), S = C === 90 ? a * b / 2 : a * b / 4;
      return Q(T('In $\\triangle ABC$, $a=' + a + '$, $b=' + b + '$, $C=' + C + '°$. Find the area.', 'في المثلث $ABC$: $a=' + a + '$ و $b=' + b + '$ و $C=' + C + '°$. أوجد المساحة.', '$a=' + a + ',b=' + b + ',C=' + C + '°$，求面积。'),
        fr(C === 90 ? a * b : a * b, C === 90 ? 2 : 4), [fr(a * b, C === 90 ? 4 : 2), '' + a * b, fr(a * b * 3, 4)].filter(x => x !== fr(C === 90 ? a * b : a * b, C === 90 ? 2 : 4)).concat([fr(a + b, 2)]).slice(0, 3),
        T('$S=\\frac{1}{2}ab\\sin C=' + fr(C === 90 ? a * b : a * b, C === 90 ? 2 : 4) + '$.', '$S=\\frac{1}{2}ab\\sin C=' + fr(C === 90 ? a * b : a * b, C === 90 ? 2 : 4) + '$.', '$S=\\frac{1}{2}ab\\sin C$。'), 1); },
    r => { const d = r.pick([2, 3, 4, 5]);
      return Q(T('If $\\sin\\alpha=\\frac{1}{' + d + '}$, find $\\cos 2\\alpha$.', 'إذا كان $\\sin\\alpha=\\frac{1}{' + d + '}$ فأوجد $\\cos 2\\alpha$.', '若 $\\sin\\alpha=\\frac{1}{' + d + '}$，求 $\\cos 2\\alpha$。'), fr(d * d - 2, d * d), [fr(d * d - 1, d * d), fr(2, d * d), fr(d - 2, d)].filter(x => x !== fr(d * d - 2, d * d)).slice(0, 3).concat(d === 2 ? ['-\\frac{1}{2}'] : []).slice(0, 3),
        T('$\\cos 2\\alpha=1-2\\sin^2\\alpha=1-\\frac{2}{' + d * d + '}$.', '$\\cos 2\\alpha=1-2\\sin^2\\alpha=1-\\frac{2}{' + d * d + '}$.', '$1-2\\sin^2\\alpha$。'), 1); }
  ];
  G['m-seq'] = [
    r => { const a = r.int(-5, 8), d = r.nz(-4, 5), n = r.int(8, 30);
      return Q(T('Arithmetic sequence: $a_1=' + a + '$, $d=' + d + '$. Find $a_{' + n + '}$.', 'متتابعة حسابية: $a_1=' + a + '$ و $d=' + d + '$. أوجد $a_{' + n + '}$.', '等差数列 $a_1=' + a + ',d=' + d + '$，求 $a_{' + n + '}$。'), '' + (a + (n - 1) * d), ['' + (a + n * d), '' + (a + (n - 2) * d), '' + (n * d)],
        T('$a_n=a_1+(n-1)d=' + a + '+' + (n - 1) + '\\times(' + d + ')$.', '$a_n=a_1+(n-1)d=' + (a + (n - 1) * d) + '$.', '$a_n=' + (a + (n - 1) * d) + '$。'), 1); },
    r => { const a = r.nz(-3, 3), q = r.pick([2, -2, 3, -3]), n = r.int(3, 6);
      return Q(T('Geometric sequence: $a_1=' + a + '$, $q=' + q + '$. Find $a_{' + n + '}$.', 'متتابعة هندسية: $a_1=' + a + '$ و $q=' + q + '$. أوجد $a_{' + n + '}$.', '等比数列 $a_1=' + a + ',q=' + q + '$，求 $a_{' + n + '}$。'), '' + a * q ** (n - 1), ['' + a * q ** n, '' + (-a * q ** (n - 1)), '' + a * q * (n - 1)],
        T('$a_n=a_1q^{n-1}=' + a + '\\times(' + q + ')^{' + (n - 1) + '}$.', '$a_n=a_1q^{n-1}=' + a * q ** (n - 1) + '$.', '$a_n=' + a * q ** (n - 1) + '$。'), 1); },
    r => { const a = r.int(-3, 6), d = r.nz(-3, 4), n = r.int(5, 20), S = n * (2 * a + (n - 1) * d) / 2;
      return Q(T('Arithmetic: $a_1=' + a + '$, $d=' + d + '$. Find $S_{' + n + '}$.', 'حسابية: $a_1=' + a + '$ و $d=' + d + '$. أوجد $S_{' + n + '}$.', '等差数列 $a_1=' + a + ',d=' + d + '$，求 $S_{' + n + '}$。'), '' + S, ['' + (S + d * n), '' + (n * a), '' + (S - a)],
        T('$S_n=na_1+\\frac{n(n-1)}{2}d=' + S + '$.', '$S_n=na_1+\\frac{n(n-1)}{2}d=' + S + '$.', '$S_n=' + S + '$。'), 2); },
    r => { const a = r.int(1, 3), n = r.int(3, 7), S = a * (2 ** n - 1);
      return Q(T('Geometric: $a_1=' + a + '$, $q=2$. Find $S_{' + n + '}$.', 'هندسية: $a_1=' + a + '$ و $q=2$. أوجد $S_{' + n + '}$.', '等比数列 $a_1=' + a + ',q=2$，求 $S_{' + n + '}$。'), '' + S, ['' + a * 2 ** n, '' + (S - a), '' + a * (2 ** (n - 1))],
        T('$S_n=\\frac{a_1(q^n-1)}{q-1}=' + a + '(2^' + n + '-1)=' + S + '$.', '$S_n=' + a + '(2^' + n + '-1)=' + S + '$.', '$S_n=' + S + '$。'), 2); },
    r => { const m = r.int(2, 6), n = r.int(m + 1, 12), s = r.int(10, 40);
      return Q(T('In an arithmetic sequence $a_' + m + '+a_{' + n + '}=' + s + '$. Find $a_' + (m + 1) + '+a_{' + (n - 1) + '}$.', 'في متتابعة حسابية $a_' + m + '+a_{' + n + '}=' + s + '$. أوجد $a_' + (m + 1) + '+a_{' + (n - 1) + '}$.', '等差数列中 $a_' + m + '+a_{' + n + '}=' + s + '$，求 $a_' + (m + 1) + '+a_{' + (n - 1) + '}$。'), '' + s, ['' + (s + 2), '' + s / 2, '' + 2 * s],
        T('Same subscript sum $' + (m + n) + '$, so the sums are equal: $' + s + '$.', 'مجموع الدليلين نفسه $' + (m + n) + '$ فالمجموعان متساويان.', '下标和相等，和相等。'), 2); }
  ];
  G['m-vec'] = [
    r => { const a = [r.int(-5, 5), r.int(-5, 5)], b = [r.int(-5, 5), r.int(-5, 5)], k = r.pick([2, 3, -1]);
      const res = [a[0] + k * b[0], a[1] + k * b[1]];
      return Q(T('$\\vec{a}=(' + a + ')$, $\\vec{b}=(' + b + ')$. Find $\\vec{a}' + (k < 0 ? '-' : '+' + k) + '\\vec{b}$.', '$\\vec{a}=(' + a + ')$ و $\\vec{b}=(' + b + ')$. أوجد $\\vec{a}' + (k < 0 ? '-' : '+' + k) + '\\vec{b}$.', '$\\vec{a}=(' + a + ')$，$\\vec{b}=(' + b + ')$，求 $\\vec{a}' + (k < 0 ? '-' : '+' + k) + '\\vec{b}$。'),
        '(' + res + ')', ['(' + [a[0] - k * b[0], a[1] - k * b[1]] + ')', '(' + [res[1], res[0]] + ')', '(' + [k * a[0] + b[0], k * a[1] + b[1]] + ')'],
        T('Work coordinate by coordinate.', 'نحسب كل إحداثي على حدة.', '坐标运算。'), 1); },
    r => { const a = [r.int(-4, 4), r.int(-4, 4)], b = [r.int(-4, 4), r.int(-4, 4)], d = a[0] * b[0] + a[1] * b[1];
      return Q(T('$\\vec{a}=(' + a + ')$, $\\vec{b}=(' + b + ')$. Find $\\vec{a}\\cdot\\vec{b}$.', '$\\vec{a}=(' + a + ')$ و $\\vec{b}=(' + b + ')$. أوجد $\\vec{a}\\cdot\\vec{b}$.', '求 $\\vec{a}\\cdot\\vec{b}$，$\\vec{a}=(' + a + ')$，$\\vec{b}=(' + b + ')$。'), '' + d, ['' + (a[0] * b[1] + a[1] * b[0]), '' + (d + 1), '' + (a[0] * b[0] - a[1] * b[1])],
        T('$x_1x_2+y_1y_2=' + d + '$.', '$x_1x_2+y_1y_2=' + d + '$.', '$x_1x_2+y_1y_2=' + d + '$。'), 1); },
    r => { const a = [r.nz(-4, 4), r.nz(-4, 4)], y = r.nz(-3, 3), m = -a[1] * y / a[0], ok = Number.isInteger(m);
      const mm = ok ? '' + m : fr(-a[1] * y, a[0]);
      return Q(T('$\\vec{a}=(' + a + ')$, $\\vec{b}=(m,' + y + ')$ and $\\vec{a}\\perp\\vec{b}$. Find $m$.', '$\\vec{a}=(' + a + ')$ و $\\vec{b}=(m,' + y + ')$ و $\\vec{a}\\perp\\vec{b}$. أوجد $m$.', '$\\vec{a}=(' + a + ')$，$\\vec{b}=(m,' + y + ')$，$\\vec{a}\\perp\\vec{b}$，求 $m$。'),
        mm, [fr(a[0] * y, a[1]), fr(a[1] * y, a[0]), '' + (a[0] + a[1] + y)].filter(x => x !== mm),
        T('$' + a[0] + 'm+' + '(' + a[1] + ')(' + y + ')=0$.', '$' + a[0] + 'm+(' + a[1] + ')(' + y + ')=0$.', '数量积为零。'), 2); },
    r => { const [p, q, c] = r.pick(TRIPLES), s1 = r.pick([1, -1]), s2 = r.pick([1, -1]);
      return Q(T('Find $|\\vec{a}|$ for $\\vec{a}=(' + s1 * p + ',' + s2 * q + ')$.', 'أوجد $|\\vec{a}|$ حيث $\\vec{a}=(' + s1 * p + ',' + s2 * q + ')$.', '求 $|\\vec{a}|$，$\\vec{a}=(' + s1 * p + ',' + s2 * q + ')$。'), '' + c, ['' + (p + q), '\\sqrt{' + (p + q) + '}', '' + (c + 1)],
        T('$\\sqrt{' + p * p + '+' + q * q + '}=' + c + '$.', '$\\sqrt{' + p * p + '+' + q * q + '}=' + c + '$.', '$|\\vec{a}|=' + c + '$。'), 1); }
  ];
  const cx = (a, b) => a + (b ? (b > 0 ? '+' : '-') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : '');
  G['m-cplx'] = [
    r => { const a = r.int(-3, 3), b = r.nz(-3, 3), c = r.int(-3, 3), d = r.nz(-3, 3), re = a * c - b * d, im = a * d + b * c;
      return Q(T('Compute $(' + cx(a, b) + ')(' + cx(c, d) + ')$.', 'احسب $(' + cx(a, b) + ')(' + cx(c, d) + ')$.', '计算 $(' + cx(a, b) + ')(' + cx(c, d) + ')$。'), cx(re, im), [cx(a * c + b * d, im), cx(re, a * d - b * c), cx(a * c, b * d)],
        T('Expand and use $i^2=-1$.', 'نفك الأقواس ونستخدم $i^2=-1$.', '展开，$i^2=-1$。'), 1); },
    r => { const [p, q, c] = r.pick(TRIPLES);
      return Q(T('Find $|z|$ for $z=' + cx(p, -q) + '$.', 'أوجد $|z|$ حيث $z=' + cx(p, -q) + '$.', '求 $|z|$，$z=' + cx(p, -q) + '$。'), '' + c, ['' + (p + q), '' + (q - p), '\\sqrt{' + (p + q) + '}'], T('$|z|=\\sqrt{a^2+b^2}=' + c + '$.', '$|z|=\\sqrt{a^2+b^2}=' + c + '$.', '$|z|=' + c + '$。'), 1); },
    r => { const n = r.int(5, 103), v = ['1', 'i', '-1', '-i'][n % 4];
      return Q(T('Compute $i^{' + n + '}$.', 'احسب $i^{' + n + '}$.', '计算 $i^{' + n + '}$。'), v, ['1', 'i', '-1', '-i'].filter(x => x !== v), T('$' + n + '=4k+' + (n % 4) + '$, so $i^{' + n + '}=i^' + (n % 4) + '$.', '$' + n + '$ باقي قسمته على 4 هو ' + (n % 4) + '.', '$i$ 的幂周期为 4。'), 1); },
    r => { const a = r.nz(-4, 4), b = r.nz(-4, 4), qd = a > 0 ? (b > 0 ? 0 : 3) : (b > 0 ? 1 : 2), nm = [T('I', 'الأول', '一'), T('II', 'الثاني', '二'), T('III', 'الثالث', '三'), T('IV', 'الرابع', '四')];
      return Q(T('In which quadrant is the point of $z=' + cx(a, b) + '$?', 'في أي ربع تقع النقطة الممثلة لـ $z=' + cx(a, b) + '$؟', '$z=' + cx(a, b) + '$ 对应的点在第几象限？'), nm[qd], nm.filter((_, i) => i !== qd), T('Point $(' + a + ',' + b + ')$.', 'النقطة $(' + a + ',' + b + ')$.', '对应点 $(' + a + ',' + b + ')$。'), 1); }
  ];
  G['m-line'] = [
    r => { const x1 = r.int(-5, 5), y1 = r.int(-5, 5), dx = r.nz(-4, 4), dy = r.int(-6, 6), x2 = x1 + dx, y2 = y1 + dy;
      return Q(T('Find the slope of the line through $(' + x1 + ',' + y1 + ')$ and $(' + x2 + ',' + y2 + ')$.', 'أوجد ميل المستقيم المار بـ $(' + x1 + ',' + y1 + ')$ و $(' + x2 + ',' + y2 + ')$.', '求过 $(' + x1 + ',' + y1 + ')$、$(' + x2 + ',' + y2 + ')$ 的直线斜率。'), fr(dy, dx), [fr(dx || 1, dy || 1), fr(-dy, dx), fr(dy + 1, dx)].filter(x => x !== fr(dy, dx)),
        T('$k=\\frac{' + y2 + '-(' + y1 + ')}{' + x2 + '-(' + x1 + ')}=' + fr(dy, dx) + '$.', '$k=\\frac{y_2-y_1}{x_2-x_1}=' + fr(dy, dx) + '$.', '$k=' + fr(dy, dx) + '$。'), 1); },
    r => { const [p, q, c] = r.pick(TRIPLES), x1 = r.int(-4, 4), y1 = r.int(-4, 4);
      return Q(T('Distance between $(' + x1 + ',' + y1 + ')$ and $(' + (x1 + p) + ',' + (y1 - q) + ')$?', 'المسافة بين $(' + x1 + ',' + y1 + ')$ و $(' + (x1 + p) + ',' + (y1 - q) + ')$؟', '两点 $(' + x1 + ',' + y1 + ')$、$(' + (x1 + p) + ',' + (y1 - q) + ')$ 的距离？'), '' + c, ['' + (p + q), '\\sqrt{' + (p + q) + '}', '' + (c - 1)],
        T('$\\sqrt{' + p * p + '+' + q * q + '}=' + c + '$.', '$\\sqrt{' + p * p + '+' + q * q + '}=' + c + '$.', '$d=' + c + '$。'), 1); },
    r => { const x0 = r.int(-3, 3), y0 = r.int(-3, 3), C = r.int(-12, 12), N = Math.abs(3 * x0 + 4 * y0 + C);
      return Q(T('Distance from $(' + x0 + ',' + y0 + ')$ to $3x+4y' + sg(C) + '=0$?', 'بعد النقطة $(' + x0 + ',' + y0 + ')$ عن $3x+4y' + sg(C) + '=0$؟', '点 $(' + x0 + ',' + y0 + ')$ 到 $3x+4y' + sg(C) + '=0$ 的距离？'), fr(N, 5), ['' + N, fr(N, 25), fr(N + 5, 5)].filter(x => x !== fr(N, 5)),
        T('$d=\\frac{|3(' + x0 + ')+4(' + y0 + ')' + sg(C) + '|}{5}=' + fr(N, 5) + '$.', '$d=\\frac{|' + (3 * x0 + 4 * y0 + C) + '|}{5}=' + fr(N, 5) + '$.', '$d=' + fr(N, 5) + '$。'), 2); },
    r => { const a = r.int(-4, 4), b = r.int(-4, 4), rr = r.int(1, 5), F = a * a + b * b - rr * rr;
      const eq = 'x^2+y^2' + (a ? sg(-2 * a) + 'x' : '') + (b ? sg(-2 * b) + 'y' : '') + (F ? sg(F) : '') + '=0';
      return Q(T('Find the centre and radius of $' + eq + '$.', 'أوجد مركز ونصف قطر الدائرة $' + eq + '$.', '求圆 $' + eq + '$ 的圆心和半径。'), '(' + a + ',' + b + '), r=' + rr, ['(' + (-a) + ',' + (-b) + '), r=' + rr, '(' + a + ',' + b + '), r=' + rr * rr, '(' + (-a) + ',' + (-b) + '), r=' + rr * rr],
        T('Complete the square: $(x' + sg(-a) + ')^2+(y' + sg(-b) + ')^2=' + rr * rr + '$.', 'نكمل المربع: $(x' + sg(-a) + ')^2+(y' + sg(-b) + ')^2=' + rr * rr + '$.', '配方得标准方程。'), 2); },
    r => { const A = r.nz(-4, 4), B = r.nz(-4, 4);
      return Q(T('Slope of a line perpendicular to $' + poly([[A, 'x'], [B, 'y']]) + '+1=0$?', 'ميل المستقيم العمودي على $' + poly([[A, 'x'], [B, 'y']]) + '+1=0$؟', '与 $' + poly([[A, 'x'], [B, 'y']]) + '+1=0$ 垂直的直线斜率？'), fr(B, A), [fr(-A, B), fr(A, B), fr(-B, A)].filter(x => x !== fr(B, A)),
        T('Given slope $' + fr(-A, B) + '$; perpendicular slope is the negative reciprocal $' + fr(B, A) + '$.', 'الميل المعطى $' + fr(-A, B) + '$، والعمودي مقلوبه بإشارة معاكسة $' + fr(B, A) + '$.', '$k_1k_2=-1$。'), 1); }
  ];
  G['m-conic'] = [
    r => { const [b, c, a] = r.pick(TRIPLES);
      return Q(T('Ellipse $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$. Find its foci.', 'القطع الناقص $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$. أوجد البؤرتين.', '椭圆 $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$ 的焦点。'), '(\\pm ' + c + ',0)', ['(0,\\pm ' + c + ')', '(\\pm ' + a + ',0)', '(\\pm ' + Math.round(Math.sqrt(a * a + b * b) * 10) / 10 + ',0)'],
        T('$c^2=a^2-b^2=' + c * c + '$, foci on the $x$‑axis.', '$c^2=a^2-b^2=' + c * c + '$ والبؤرتان على محور السينات.', '$c^2=a^2-b^2$。'), 1); },
    r => { const a = r.int(1, 5), b = r.int(1, 5);
      return Q(T('Asymptotes of $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=1$?', 'الخطان المقاربان لـ $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=1$؟', '双曲线 $\\frac{x^2}{' + a * a + '}-\\frac{y^2}{' + b * b + '}=1$ 的渐近线？'), 'y=\\pm ' + fr(b, a) + 'x', ['y=\\pm ' + fr(a, b) + 'x', 'y=\\pm ' + fr(b * b, a * a) + 'x', 'y=\\pm ' + fr(a * a, b * b) + 'x'].filter(x => x !== 'y=\\pm ' + fr(b, a) + 'x').concat(['y=\\pm ' + (a + b) + 'x']).slice(0, 3),
        T('$y=\\pm\\frac{b}{a}x$ with $a=' + a + '$, $b=' + b + '$.', '$y=\\pm\\frac{b}{a}x$ حيث $a=' + a + '$ و $b=' + b + '$.', '$y=\\pm\\frac{b}{a}x$。'), 1); },
    r => { const p = r.int(1, 6), s = r.pick([1, -1]);
      return Q(T('Find the directrix of $y^2=' + (s * 2 * p) + 'x$.', 'أوجد دليل القطع $y^2=' + (s * 2 * p) + 'x$.', '求 $y^2=' + (s * 2 * p) + 'x$ 的准线。'), 'x=' + fr(-s * p, 2), ['x=' + fr(s * p, 2), 'y=' + fr(-s * p, 2), 'x=' + (-s * p)],
        T('$2p=' + 2 * p + '$, $\\frac{p}{2}=' + fr(p, 2) + '$; directrix on the opposite side of the opening.', '$\\frac{p}{2}=' + fr(p, 2) + '$ والدليل في الجهة المعاكسة لفتحة القطع.', '准线 $x=' + fr(-s * p, 2) + '$。'), 1); },
    r => { const [b, c, a] = r.pick(TRIPLES);
      return Q(T('Eccentricity of $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$?', 'الاختلاف المركزي لـ $\\frac{x^2}{' + a * a + '}+\\frac{y^2}{' + b * b + '}=1$؟', '椭圆离心率？'), fr(c, a), [fr(b, a), fr(a, c), fr(c, b)], T('$e=\\frac{c}{a}=' + fr(c, a) + '$.', '$e=\\frac{c}{a}=' + fr(c, a) + '$.', '$e=\\frac{c}{a}$。'), 2); }
  ];
  G['m-solid'] = [
    r => { const k = r.int(0, 3), R = r.int(1, 6), h = r.int(2, 9);
      const L = [[T('a cylinder', 'أسطوانة', '圆柱'), R * R * h + '\\pi', [R * h + '\\pi', fr(R * R * h, 3) + '\\pi', 2 * R * h + '\\pi'], 'V=\\pi r^2h'], [T('a cone', 'مخروط', '圆锥'), fr(R * R * h, 3) + '\\pi', [R * R * h + '\\pi', fr(R * h, 3) + '\\pi', fr(R * R * h, 2) + '\\pi'], 'V=\\frac{1}{3}\\pi r^2h'],
        [T('a sphere (surface area)', 'كرة (مساحة السطح)', '球（表面积）'), 4 * R * R + '\\pi', [fr(4 * R ** 3, 3) + '\\pi', 2 * R * R + '\\pi', R * R + '\\pi'], 'S=4\\pi r^2'], [T('a sphere (volume)', 'كرة (الحجم)', '球（体积）'), fr(4 * R ** 3, 3) + '\\pi', [4 * R * R + '\\pi', fr(R ** 3, 3) + '\\pi', 4 * R ** 3 + '\\pi'], 'V=\\frac{4}{3}\\pi r^3']][k];
      const uniq = L[2].filter(x => x !== L[1]);
      return Q(T('Find for ' + L[0].en + ' with $r=' + R + '$' + (k < 2 ? ', $h=' + h + '$' : '') + '.', 'احسب لـ ' + L[0].ar + ' حيث $r=' + R + '$' + (k < 2 ? ' و $h=' + h + '$' : '') + '.', '求' + L[0].zh + '，$r=' + R + '$' + (k < 2 ? '，$h=' + h + '$' : '') + '。'), L[1], uniq, T('$' + L[3] + '$.', '$' + L[3] + '$.', '$' + L[3] + '$。'), 1); },
    r => { const a = r.int(1, 6);
      return Q(T('A cube has edge $' + a + '$. Find its space diagonal.', 'مكعب طول حرفه $' + a + '$. أوجد قطره.', '棱长为 $' + a + '$ 的正方体的体对角线？'), (a === 1 ? '' : a) + '\\sqrt{3}', [(a === 1 ? '' : a) + '\\sqrt{2}', '' + 3 * a, '' + a * a], T('$d=\\sqrt{3}a$.', '$d=\\sqrt{3}a$.', '$d=\\sqrt{3}a$。'), 1); },
    r => { const a = r.int(1, 4), R2 = 3 * a * a;
      return Q(T('A cube of edge $' + 2 * a + '$ is inscribed in a sphere. Find the sphere’s surface area.', 'مكعب طول حرفه $' + 2 * a + '$ تمر كرة برؤوسه. أوجد مساحة سطح الكرة.', '棱长 $' + 2 * a + '$ 的正方体内接于球，求球的表面积。'), 4 * R2 + '\\pi', [R2 + '\\pi', 2 * R2 + '\\pi', 16 * a * a + '\\pi'],
        T('$2R=' + 2 * a + '\\sqrt{3}$, $R^2=' + R2 + '$, $S=4\\pi R^2$.', '$2R=' + 2 * a + '\\sqrt{3}$ و $R^2=' + R2 + '$.', '$S=4\\pi R^2=' + 4 * R2 + '\\pi$。'), 2); }
  ];
  const C_ = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
  G['m-prob'] = [
    r => { const n = r.int(4, 9), k = r.int(2, 3), A = C_(n, k) * (k === 2 ? 2 : 6);
      return Q(T('Compute $C_{' + n + '}^{' + k + '}$.', 'احسب $C_{' + n + '}^{' + k + '}$.', '计算 $C_{' + n + '}^{' + k + '}$。'), '' + C_(n, k), ['' + A, '' + n * k, '' + C_(n, k - 1)], T('$\\frac{' + n + '!}{' + k + '!(' + n + '-' + k + ')!}$.', '$C_n^k=\\frac{n!}{k!(n-k)!}$.', '组合数公式。'), 1); },
    r => { const s = r.int(2, 12), w = 6 - Math.abs(s - 7);
      return Q(T('Two fair dice are rolled. P(sum $=' + s + '$)?', 'رُمي حجرا نرد. احتمال أن يكون المجموع $' + s + '$؟', '掷两枚骰子，点数和为 ' + s + ' 的概率？'), fr(w, 36), [fr(w + 1, 36), fr(1, 6) === fr(w, 36) ? fr(1, 12) : fr(1, 6), fr(w, 12)].filter(x => x !== fr(w, 36)),
        T(w + ' favourable outcomes out of 36.', w + ' حالات مواتية من 36.', '36 种中有 ' + w + ' 种。'), 1); },
    r => { const a = r.int(2, 5), b = r.int(2, 5), n = a + b;
      return Q(T('A bag has ' + a + ' red and ' + b + ' white balls. Two are drawn without replacement. P(both red)?', 'كيس فيه ' + a + ' كرات حمراء و ' + b + ' بيضاء. سُحبت كرتان دون إرجاع. احتمال أن تكونا حمراوين؟', '袋中 ' + a + ' 红 ' + b + ' 白，不放回取 2 个，都是红球的概率？'), fr(a * (a - 1), n * (n - 1)), [fr(a * a, n * n), fr(a, n), fr(a - 1, n - 1)].filter(x => x !== fr(a * (a - 1), n * (n - 1))),
        T('$\\frac{C_' + a + '^2}{C_{' + n + '}^2}=' + fr(a * (a - 1), n * (n - 1)) + '$.', '$\\frac{C_' + a + '^2}{C_{' + n + '}^2}=' + fr(a * (a - 1), n * (n - 1)) + '$.', '$\\frac{C_' + a + '^2}{C_{' + n + '}^2}$。'), 2); },
    r => { const m = r.int(3, 8), d = r.int(1, 3), xs = [m - 2 * d, m - d, m, m + d, m + 2 * d], v = (4 * d * d + d * d + 0 + d * d + 4 * d * d) / 5;
      return Q(T('Data: $' + xs.join(',') + '$. Find the variance.', 'البيانات: $' + xs.join('،') + '$. أوجد التباين.', '数据 $' + xs.join(',') + '$ 的方差？'), '' + v, ['' + Math.sqrt(v).toFixed(2).replace(/\.00$/, ''), '' + m, '' + (v * 5 / 4)].filter(x => x !== '' + v),
        T('Mean $' + m + '$; $s^2=\\frac{1}{5}\\sum(x_i-\\bar{x})^2=' + v + '$.', 'الوسط $' + m + '$؛ $s^2=' + v + '$.', '平均数 ' + m + '，方差 ' + v + '。'), 2); }
  ];

  /* ============================ PHYSICS ============================ */
  const U = u => '\\u{' + u + '}';
  const num = (x, u) => nf(x) + U(u);
  const near = (x, u, r) => { const s = new Set([nf(x)]); const c = [x * 2, x / 2, x + r.int(1, 3), x * 1.5, x - 1, x * 4, x / 4].filter(y => y > 0); const out = []; for (const y of c) { const k = nf(y); if (!s.has(k)) { s.add(k); out.push(k + U(u)); } if (out.length === 3) break; } return out; };
  G['p-kin'] = [
    r => { const v0 = r.int(0, 10), a = r.int(1, 5), t = r.int(2, 8), v = v0 + a * t;
      return Q(T('A body with $v_0=' + v0 + U('m/s') + '$ accelerates at $a=' + a + U('m/s^2') + '$ for $t=' + t + U('s') + '$. Find $v$.', 'جسم سرعته الابتدائية $v_0=' + v0 + U('m/s') + '$ وتسارعه $a=' + a + U('m/s^2') + '$ لمدة $t=' + t + U('s') + '$. أوجد $v$.', '初速度 $' + v0 + U('m/s') + '$，加速度 $' + a + U('m/s^2') + '$，经 $' + t + U('s') + '$ 后速度？'),
        num(v, 'm/s'), near(v, 'm/s', r), T('$v=v_0+at=' + v0 + '+' + a + '\\times ' + t + '=' + v + U('m/s') + '$.', '$v=v_0+at=' + v + U('m/s') + '$.', '$v=v_0+at=' + v + U('m/s') + '$。'), 1); },
    r => { const a = r.int(1, 6), t = r.int(2, 6), x = a * t * t / 2;
      return Q(T('From rest with $a=' + a + U('m/s^2') + '$, distance in $' + t + U('s') + '$?', 'من السكون بتسارع $a=' + a + U('m/s^2') + '$، المسافة خلال $' + t + U('s') + '$؟', '由静止以 $' + a + U('m/s^2') + '$ 加速，$' + t + U('s') + '$ 内位移？'), num(x, 'm'), near(x, 'm', r),
        T('$x=\\frac{1}{2}at^2=' + nf(x) + U('m') + '$.', '$x=\\frac{1}{2}at^2=' + nf(x) + U('m') + '$.', '$x=\\frac{1}{2}at^2$。'), 1); },
    r => { const t = r.int(1, 5), h = 5 * t * t;
      return Q(T('An object falls freely for $' + t + U('s') + '$ ($g=10' + U('m/s^2') + '$). How far does it fall?', 'جسم يسقط سقوطًا حرًا لمدة $' + t + U('s') + '$ ($g=10' + U('m/s^2') + '$). ما المسافة؟', '自由下落 $' + t + U('s') + '$，下落高度？'), num(h, 'm'), near(h, 'm', r), T('$h=\\frac{1}{2}gt^2=' + h + U('m') + '$.', '$h=\\frac{1}{2}gt^2=' + h + U('m') + '$.', '$h=' + h + U('m') + '$。'), 1); },
    r => { const v0 = r.pick([10, 12, 15, 20, 24, 30]), a = r.pick([2, 3, 4, 5, 6]), x = v0 * v0 / (2 * a);
      return Q(T('A car at $' + v0 + U('m/s') + '$ brakes with deceleration $' + a + U('m/s^2') + '$. Stopping distance?', 'سيارة سرعتها $' + v0 + U('m/s') + '$ تكبح بتباطؤ $' + a + U('m/s^2') + '$. مسافة التوقف؟', '汽车以 $' + v0 + U('m/s') + '$ 刹车，加速度大小 $' + a + U('m/s^2') + '$，刹车距离？'), num(x, 'm'), near(x, 'm', r),
        T('$x=\\frac{v_0^2}{2a}=' + nf(x) + U('m') + '$.', '$x=\\frac{v_0^2}{2a}=' + nf(x) + U('m') + '$.', '$x=\\frac{v_0^2}{2a}$。'), 2); }
  ];
  G['p-force'] = [
    r => { const k = r.int(1, 10) * 50, x = r.int(1, 8);
      return Q(T('A spring with $k=' + k + U('N/m') + '$ is stretched $' + x + U('cm') + '$. Find the force.', 'نابض ثابته $k=' + k + U('N/m') + '$ استطال $' + x + U('cm') + '$. أوجد القوة.', '劲度系数 $' + k + U('N/m') + '$ 的弹簧伸长 $' + x + U('cm') + '$，弹力？'), num(k * x / 100, 'N'), near(k * x / 100, 'N', r),
        T('$F=kx=' + k + '\\times ' + x / 100 + '$; convert cm to m first.', '$F=kx$ مع تحويل السنتيمتر إلى متر أولًا.', '$F=kx$，注意单位换算。'), 1); },
    r => { const m = r.int(1, 20), mu = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]);
      return Q(T('A $' + m + U('kg') + '$ box slides on a floor with $\\mu=' + mu + '$ ($g=10$). Find the kinetic friction.', 'صندوق $' + m + U('kg') + '$ ينزلق على أرض $\\mu=' + mu + '$. أوجد الاحتكاك الحركي.', '$' + m + U('kg') + '$ 木箱在 $\\mu=' + mu + '$ 的地面滑动，滑动摩擦力？'), num(mu * m * 10, 'N'), near(mu * m * 10, 'N', r), T('$f=\\mu mg=' + nf(mu * m * 10) + U('N') + '$.', '$f=\\mu mg=' + nf(mu * m * 10) + U('N') + '$.', '$f=\\mu mg$。'), 1); },
    r => { const a = r.int(2, 12), b = r.int(2, 12), c = r.int(1, 30);
      const ok = c >= Math.abs(a - b) && c <= a + b;
      return Q(T('Can forces of $' + a + U('N') + '$ and $' + b + U('N') + '$ have a resultant of $' + c + U('N') + '$?', 'هل يمكن أن تكون محصلة قوتين $' + a + U('N') + '$ و $' + b + U('N') + '$ تساوي $' + c + U('N') + '$؟', '$' + a + U('N') + '$ 与 $' + b + U('N') + '$ 的合力能否为 $' + c + U('N') + '$？'),
        ok ? T('Yes', 'نعم', '能') : T('No', 'لا', '不能'), [ok ? T('No', 'لا', '不能') : T('Yes', 'نعم', '能'), T('Only if perpendicular', 'فقط إذا كانتا متعامدتين', '仅当垂直时'), T('Only if parallel', 'فقط إذا كانتا متوازيتين', '仅当同向时')],
        T('Range: $' + Math.abs(a - b) + '\\le F\\le ' + (a + b) + U('N') + '$.', 'المدى: من $' + Math.abs(a - b) + '$ إلى $' + (a + b) + U('N') + '$.', '合力范围 $' + Math.abs(a - b) + '\\sim ' + (a + b) + U('N') + '$。'), 1); },
    r => { const m = r.int(1, 10), th = r.pick([30, 37, 53, 60]), s = { 30: 0.5, 37: 0.6, 53: 0.8, 60: 0.866 }[th];
      return Q(T('A $' + m + U('kg') + '$ block rests on a $' + th + '°$ incline. Find the static friction ($g=10$, $\\sin ' + th + '°=' + s + '$).', 'جسم $' + m + U('kg') + '$ ساكن على مستوى مائل $' + th + '°$. أوجد الاحتكاك السكوني ($\\sin ' + th + '°=' + s + '$).', '$' + m + U('kg') + '$ 物块静止于 $' + th + '°$ 斜面，静摩擦力？'), num(m * 10 * s, 'N'), near(m * 10 * s, 'N', r),
        T('At rest, friction balances $mg\\sin\\theta=' + nf(m * 10 * s) + U('N') + '$.', 'في السكون يوازن الاحتكاك $mg\\sin\\theta$.', '$f=mg\\sin\\theta$。'), 2); }
  ];
  G['p-newton'] = [
    r => { const m = r.int(1, 10), F = r.int(2, 10) * m, mu = r.pick([0, 0.1, 0.2]), a = (F - mu * m * 10) / m;
      return Q(T('A $' + m + U('kg') + '$ body is pulled horizontally by $' + F + U('N') + '$; $\\mu=' + mu + '$. Find $a$ ($g=10$).', 'جسم $' + m + U('kg') + '$ يُسحب أفقيًا بقوة $' + F + U('N') + '$ و $\\mu=' + mu + '$. أوجد $a$.', '$' + m + U('kg') + '$ 物体受 $' + F + U('N') + '$ 水平拉力，$\\mu=' + mu + '$，求加速度。'), num(a, 'm/s^2'), near(a, 'm/s^2', r),
        T('$a=\\frac{F-\\mu mg}{m}=' + nf(a) + U('m/s^2') + '$.', '$a=\\frac{F-\\mu mg}{m}=' + nf(a) + U('m/s^2') + '$.', '$a=\\frac{F-\\mu mg}{m}$。'), 2); },
    r => { const m1 = r.int(1, 5), m2 = r.int(1, 5), F = r.int(2, 6) * (m1 + m2), a = F / (m1 + m2), Tn = m2 * a;
      return Q(T('Blocks $' + m1 + U('kg') + '$ and $' + m2 + U('kg') + '$ joined by a string on a smooth floor; $' + F + U('N') + '$ pulls the first. Find the tension.', 'جسمان $' + m1 + U('kg') + '$ و $' + m2 + U('kg') + '$ متصلان بخيط على سطح أملس، وتُسحب الأولى بـ $' + F + U('N') + '$. أوجد الشد.', '光滑面上 $' + m1 + U('kg') + '$、$' + m2 + U('kg') + '$ 物块用绳相连，$' + F + U('N') + '$ 拉前者，求绳拉力。'), num(Tn, 'N'), near(Tn, 'N', r),
        T('$a=\\frac{F}{m_1+m_2}=' + nf(a) + '$, $T=m_2a=' + nf(Tn) + U('N') + '$.', '$a=' + nf(a) + '$ و $T=m_2a=' + nf(Tn) + U('N') + '$.', '整体法求 a，隔离法求 T。'), 2); },
    r => { const m = r.int(40, 80), a = r.int(1, 3), up = r.int(0, 1), N = m * (10 + (up ? a : -a));
      return Q(T('A $' + m + U('kg') + '$ person in a lift accelerating ' + (up ? 'upward' : 'downward') + ' at $' + a + U('m/s^2') + '$. Scale reading?', 'شخص $' + m + U('kg') + '$ في مصعد يتسارع ' + (up ? 'لأعلى' : 'لأسفل') + ' بـ $' + a + U('m/s^2') + '$. قراءة الميزان؟', '$' + m + U('kg') + '$ 的人在以 $' + a + U('m/s^2') + '$ 向' + (up ? '上' : '下') + '加速的电梯中，台秤示数？'),
        num(N, 'N'), [num(m * 10, 'N'), num(m * (10 + (up ? -a : a)), 'N'), num(m * a, 'N')], T('$N=m(g' + (up ? '+' : '-') + 'a)=' + N + U('N') + '$.', '$N=m(g' + (up ? '+' : '-') + 'a)=' + N + U('N') + '$.', (up ? '超重' : '失重') + '，$N=' + N + U('N') + '$。'), 2); }
  ];
  G['p-circ'] = [
    r => { const w = r.int(1, 6), rr = r.pick([0.2, 0.5, 1, 1.5, 2]);
      return Q(T('$\\omega=' + w + U('rad/s') + '$, $r=' + rr + U('m') + '$. Find $v$.', '$\\omega=' + w + U('rad/s') + '$ و $r=' + rr + U('m') + '$. أوجد $v$.', '$\\omega=' + w + U('rad/s') + '$，$r=' + rr + U('m') + '$，求线速度。'), num(w * rr, 'm/s'), near(w * rr, 'm/s', r), T('$v=\\omega r=' + nf(w * rr) + U('m/s') + '$.', '$v=\\omega r$.', '$v=\\omega r$。'), 1); },
    r => { const v = r.int(2, 10), rr = r.pick([0.5, 1, 2, 4, 5]);
      return Q(T('Centripetal acceleration for $v=' + v + U('m/s') + '$ on radius $' + rr + U('m') + '$?', 'التسارع المركزي لسرعة $' + v + U('m/s') + '$ ونصف قطر $' + rr + U('m') + '$؟', '$v=' + v + U('m/s') + '$，$r=' + rr + U('m') + '$ 的向心加速度？'), num(v * v / rr, 'm/s^2'), near(v * v / rr, 'm/s^2', r), T('$a=\\frac{v^2}{r}=' + nf(v * v / rr) + U('m/s^2') + '$.', '$a=\\frac{v^2}{r}$.', '$a=\\frac{v^2}{r}$。'), 1); },
    r => { const k = r.pick([2, 3, 4]);
      return Q(T('If a satellite’s orbital radius becomes $' + k + '$ times larger, the gravitational force becomes:', 'إذا أصبح نصف قطر مدار قمر صناعي $' + k + '$ أضعاف، فإن قوة الجذب تصبح:', '卫星轨道半径变为原来的 $' + k + '$ 倍，万有引力变为原来的'), '\\frac{1}{' + k * k + '}', ['\\frac{1}{' + k + '}', '' + k, '' + k * k],
        T('$F\\propto\\frac{1}{r^2}$.', '$F$ تتناسب عكسيًا مع $r^2$.', '$F\\propto\\frac{1}{r^2}$。'), 1); },
    r => { const T0 = r.pick([1, 2, 4, 0.5, 3]), num0 = T0 === 0.5 ? 4 : 2, den = T0 === 0.5 ? 1 : T0;
      return Q(T('A body completes a circle every $' + T0 + U('s') + '$. Its angular speed?', 'جسم يكمل دورة كل $' + T0 + U('s') + '$. سرعته الزاوية؟', '周期 $' + T0 + U('s') + '$ 的角速度？'), pf(num0, den) + U('rad/s'), [pf(num0 * 2, den) + U('rad/s'), pf(1, num0 * den) + U('rad/s'), pf(den, 1) + U('rad/s')],
        T('$\\omega=\\frac{2\\pi}{T}$.', '$\\omega=\\frac{2\\pi}{T}$.', '$\\omega=\\frac{2\\pi}{T}$。'), 1); }
  ];
  G['p-energy'] = [
    r => { const m = r.int(1, 10), v = r.int(1, 10);
      return Q(T('Kinetic energy of $' + m + U('kg') + '$ at $' + v + U('m/s') + '$?', 'طاقة حركة جسم $' + m + U('kg') + '$ بسرعة $' + v + U('m/s') + '$؟', '$' + m + U('kg') + '$、$' + v + U('m/s') + '$ 的动能？'), num(m * v * v / 2, 'J'), near(m * v * v / 2, 'J', r), T('$E_k=\\frac{1}{2}mv^2$.', '$E_k=\\frac{1}{2}mv^2$.', '$E_k=\\frac{1}{2}mv^2$。'), 1); },
    r => { const h = r.pick([0.8, 1.25, 1.8, 3.2, 5, 7.2, 20, 45]), v = Math.sqrt(20 * h);
      return Q(T('A body slides from height $' + h + U('m') + '$ down a smooth slope. Speed at the bottom ($g=10$)?', 'جسم ينزلق من ارتفاع $' + h + U('m') + '$ على منحدر أملس. سرعته في الأسفل؟', '从 $' + h + U('m') + '$ 高光滑斜面滑下，底端速度？'), num(v, 'm/s'), near(v, 'm/s', r), T('$mgh=\\frac{1}{2}mv^2\\Rightarrow v=\\sqrt{2gh}$.', '$v=\\sqrt{2gh}$.', '$v=\\sqrt{2gh}$。'), 1); },
    r => { const F = r.int(2, 20) * 5, s = r.int(2, 10), th = r.pick([0, 60, 90]), W = th === 0 ? F * s : th === 60 ? F * s / 2 : 0;
      return Q(T('A force of $' + F + U('N') + '$ at $' + th + '°$ to the motion moves a body $' + s + U('m') + '$. Work done?', 'قوة $' + F + U('N') + '$ بزاوية $' + th + '°$ مع الحركة تحرك جسمًا $' + s + U('m') + '$. الشغل؟', '与位移成 $' + th + '°$ 的力 $' + F + U('N') + '$ 使物体移动 $' + s + U('m') + '$，做功？'), num(W, 'J'), [num(F * s, 'J'), num(F * s / 2, 'J'), num(F * s * 2, 'J'), num(0, 'J')].filter(x => x !== num(W, 'J')).slice(0, 3),
        T('$W=Fs\\cos\\theta$.', '$W=Fs\\cos\\theta$.', '$W=Fs\\cos\\theta$。'), 1); },
    r => { const F = r.int(1, 10) * 100, v = r.int(2, 30);
      return Q(T('An engine pulls with $' + F + U('N') + '$ at $' + v + U('m/s') + '$. Power?', 'محرك يسحب بقوة $' + F + U('N') + '$ بسرعة $' + v + U('m/s') + '$. القدرة؟', '牵引力 $' + F + U('N') + '$、速度 $' + v + U('m/s') + '$，功率？'), num(F * v, 'W'), near(F * v, 'W', r), T('$P=Fv$.', '$P=Fv$.', '$P=Fv$。'), 1); }
  ];
  G['p-mom'] = [
    r => { const m1 = r.int(1, 6), v1 = r.int(2, 8), m2 = r.int(1, 6), v = m1 * v1 / (m1 + m2);
      return Q(T('$' + m1 + U('kg') + '$ moving at $' + v1 + U('m/s') + '$ sticks to a resting $' + m2 + U('kg') + '$. Common speed?', 'جسم $' + m1 + U('kg') + '$ بسرعة $' + v1 + U('m/s') + '$ يلتحم بجسم ساكن $' + m2 + U('kg') + '$. السرعة المشتركة؟', '$' + m1 + U('kg') + '$ 以 $' + v1 + U('m/s') + '$ 与静止 $' + m2 + U('kg') + '$ 粘合，共同速度？'), num(v, 'm/s'), near(v, 'm/s', r),
        T('$m_1v_1=(m_1+m_2)v$.', '$m_1v_1=(m_1+m_2)v$.', '动量守恒。'), 2); },
    r => { const F = r.int(2, 50), t = r.pick([0.1, 0.2, 0.5, 1, 2, 3]);
      return Q(T('A force of $' + F + U('N') + '$ acts for $' + t + U('s') + '$. Impulse?', 'قوة $' + F + U('N') + '$ تؤثر لمدة $' + t + U('s') + '$. الدفع؟', '$' + F + U('N') + '$ 的力作用 $' + t + U('s') + '$，冲量？'), num(F * t, 'N*s'), near(F * t, 'N*s', r), T('$I=Ft$.', '$I=Ft$.', '$I=Ft$。'), 1); },
    r => { const m = r.pick([0.1, 0.2, 0.5]), v = r.int(2, 10);
      return Q(T('A $' + m + U('kg') + '$ ball hits a wall at $' + v + U('m/s') + '$ and bounces back at the same speed. Magnitude of momentum change?', 'كرة $' + m + U('kg') + '$ تصطدم بجدار بسرعة $' + v + U('m/s') + '$ وترتد بنفس السرعة. مقدار التغير في الزخم؟', '$' + m + U('kg') + '$ 小球以 $' + v + U('m/s') + '$ 垂直撞墙后等速反弹，动量变化量大小？'), num(2 * m * v, 'kg*m/s'), [num(0, 'kg*m/s'), num(m * v, 'kg*m/s'), num(4 * m * v, 'kg*m/s')],
        T('$\\Delta p=mv-(-mv)=2mv$ — direction reverses!', '$\\Delta p=2mv$ لأن الاتجاه انعكس!', '$\\Delta p=2mv$，方向改变。'), 2); }
  ];
  G['p-wave'] = [
    r => { const v = r.pick([340, 300, 200, 120, 60]), f = r.pick([10, 20, 40, 50, 100, 170]);
      return Q(T('A wave travels at $' + v + U('m/s') + '$ with frequency $' + f + U('Hz') + '$. Wavelength?', 'موجة سرعتها $' + v + U('m/s') + '$ وترددها $' + f + U('Hz') + '$. الطول الموجي؟', '波速 $' + v + U('m/s') + '$，频率 $' + f + U('Hz') + '$，波长？'), num(v / f, 'm'), near(v / f, 'm', r), T('$\\lambda=\\frac{v}{f}$.', '$\\lambda=\\frac{v}{f}$.', '$\\lambda=\\frac{v}{f}$。'), 1); },
    r => { const k = r.pick([4, 9, 16]);
      return Q(T('A pendulum’s length is made $' + k + '$ times longer. Its period becomes:', 'جُعل طول بندول $' + k + '$ أضعاف. يصبح دوره:', '单摆摆长变为原来的 $' + k + '$ 倍，周期变为原来的'), '' + Math.sqrt(k) + T('×', '×', '倍').en, ['' + k + '×', '\\frac{1}{' + Math.sqrt(k) + '}', '' + k * 2 + '×'],
        T('$T=2\\pi\\sqrt{\\frac{l}{g}}\\propto\\sqrt{l}$.', '$T\\propto\\sqrt{l}$.', '$T\\propto\\sqrt{l}$。'), 1); },
    r => { const f = r.pick([2, 4, 5, 10, 20, 50]);
      return Q(T('Period of a vibration with $f=' + f + U('Hz') + '$?', 'دور اهتزاز تردده $' + f + U('Hz') + '$؟', '频率 $' + f + U('Hz') + '$ 的周期？'), num(1 / f, 's'), near(1 / f, 's', r), T('$T=\\frac{1}{f}$.', '$T=\\frac{1}{f}$.', '$T=\\frac{1}{f}$。'), 1); }
  ];
  G['p-estat'] = [
    r => { const k = r.pick([2, 3, 4]), up = r.int(0, 1);
      return Q(T('The distance between two point charges is ' + (up ? 'multiplied' : 'divided') + ' by $' + k + '$. The force becomes:', 'المسافة بين شحنتين ' + (up ? 'تُضرب' : 'تُقسم') + ' على $' + k + '$. تصبح القوة:', '两点电荷距离变为原来的' + (up ? k + ' 倍' : '1/' + k) + '，库仑力变为'), up ? '\\frac{F}{' + k * k + '}' : k * k + 'F', [up ? '\\frac{F}{' + k + '}' : k + 'F', up ? k * k + 'F' : '\\frac{F}{' + k * k + '}', '' + k + 'F'].filter(x => x !== (up ? '\\frac{F}{' + k * k + '}' : k * k + 'F')),
        T('$F\\propto\\frac{1}{r^2}$.', '$F\\propto\\frac{1}{r^2}$.', '$F\\propto\\frac{1}{r^2}$。'), 1); },
    r => { const E = r.int(1, 10) * 100, d = r.pick([0.02, 0.05, 0.1, 0.2, 0.5]);
      return Q(T('Uniform field $E=' + E + U('V/m') + '$; two points $' + d + U('m') + '$ apart along the field. $U$?', 'مجال منتظم $E=' + E + U('V/m') + '$؛ نقطتان بينهما $' + d + U('m') + '$ في اتجاه المجال. $U$؟', '匀强电场 $' + E + U('V/m') + '$，沿场强方向相距 $' + d + U('m') + '$ 两点的电势差？'), num(E * d, 'V'), near(E * d, 'V', r), T('$U=Ed$.', '$U=Ed$.', '$U=Ed$。'), 1); },
    r => { const q = r.pick([1, 2, 3, 5]), U0 = r.int(1, 20) * 10;
      return Q(T('A charge $q=' + q + '\\times 10^{-6}' + U('C') + '$ moves through $U=' + U0 + U('V') + '$. Work by the field?', 'شحنة $q=' + q + '\\times 10^{-6}' + U('C') + '$ تنتقل بين نقطتين فرق الجهد بينهما $' + U0 + U('V') + '$. شغل المجال؟', '电荷 $' + q + '\\times 10^{-6}' + U('C') + '$ 经过电势差 $' + U0 + U('V') + '$，电场力做功？'), nf(q * U0) + '\\times 10^{-6}' + U('J'), [nf(q * U0 * 10) + '\\times 10^{-6}' + U('J'), nf(U0 / q) + '\\times 10^{-6}' + U('J'), nf(q * U0) + '\\times 10^{-3}' + U('J')],
        T('$W=qU$.', '$W=qU$.', '$W=qU$。'), 1); }
  ];
  G['p-circuit'] = [
    r => { const R = r.int(2, 30), I = r.pick([0.5, 1, 1.5, 2, 3]);
      return Q(T('A $' + R + U('Ω') + '$ resistor carries $' + I + U('A') + '$. Voltage?', 'مقاومة $' + R + U('Ω') + '$ يمر بها $' + I + U('A') + '$. الجهد؟', '$' + R + U('Ω') + '$ 电阻通过 $' + I + U('A') + '$，电压？'), num(R * I, 'V'), near(R * I, 'V', r), T('$U=IR$.', '$U=IR$.', '$U=IR$。'), 1); },
    r => { const a = r.pick([2, 3, 4, 6, 12]), b = r.pick([3, 4, 6, 12]), par = r.int(0, 1), Rq = par ? a * b / (a + b) : a + b;
      return Q(T('$' + a + U('Ω') + '$ and $' + b + U('Ω') + '$ in ' + (par ? 'parallel' : 'series') + '. Equivalent resistance?', '$' + a + U('Ω') + '$ و $' + b + U('Ω') + '$ على ' + (par ? 'التوازي' : 'التوالي') + '. المقاومة المكافئة؟', '$' + a + U('Ω') + '$ 与 $' + b + U('Ω') + '$ ' + (par ? '并联' : '串联') + '，等效电阻？'), num(Rq, 'Ω'), [num(par ? a + b : a * b / (a + b), 'Ω'), num(Math.abs(a - b) || 1, 'Ω'), num(a * b, 'Ω')].filter(x => x !== num(Rq, 'Ω')),
        T(par ? '$R=\\frac{R_1R_2}{R_1+R_2}$.' : '$R=R_1+R_2$.', par ? '$R=\\frac{R_1R_2}{R_1+R_2}$.' : '$R=R_1+R_2$.', par ? '并联 $\\frac{R_1R_2}{R_1+R_2}$。' : '串联相加。'), 1); },
    r => { const U0 = r.pick([6, 12, 24, 220]), R = r.pick([2, 4, 6, 10, 20, 44]);
      return Q(T('Power of a $' + R + U('Ω') + '$ resistor on $' + U0 + U('V') + '$?', 'قدرة مقاومة $' + R + U('Ω') + '$ على جهد $' + U0 + U('V') + '$؟', '$' + R + U('Ω') + '$ 电阻接在 $' + U0 + U('V') + '$ 上的功率？'), num(U0 * U0 / R, 'W'), near(U0 * U0 / R, 'W', r), T('$P=\\frac{U^2}{R}$.', '$P=\\frac{U^2}{R}$.', '$P=\\frac{U^2}{R}$。'), 2); },
    r => { const E = r.pick([3, 6, 9, 12]), rin = r.pick([0.5, 1, 2]), R = r.int(1, 10);
      return Q(T('Battery $E=' + E + U('V') + '$, $r=' + rin + U('Ω') + '$, external $R=' + R + U('Ω') + '$. Current?', 'بطارية $E=' + E + U('V') + '$ ومقاومتها الداخلية $' + rin + U('Ω') + '$ ومقاومة خارجية $' + R + U('Ω') + '$. التيار؟', '电源 $' + E + U('V') + '$，内阻 $' + rin + U('Ω') + '$，外电阻 $' + R + U('Ω') + '$，电流？'), num(E / (R + rin), 'A'), near(E / (R + rin), 'A', r), T('$I=\\frac{E}{R+r}$.', '$I=\\frac{E}{R+r}$.', '$I=\\frac{E}{R+r}$。'), 2); }
  ];
  G['p-mag'] = [
    r => { const B = r.pick([0.1, 0.2, 0.5, 1]), I = r.int(1, 10), L = r.pick([0.1, 0.2, 0.5, 1]);
      return Q(T('Force on a $' + L + U('m') + '$ wire with $' + I + U('A') + '$ perpendicular to $B=' + B + U('T') + '$?', 'القوة على سلك $' + L + U('m') + '$ يحمل $' + I + U('A') + '$ عموديًا على مجال $' + B + U('T') + '$؟', '$' + L + U('m') + '$ 导线通 $' + I + U('A') + '$ 垂直于 $' + B + U('T') + '$ 磁场，安培力？'), num(B * I * L, 'N'), near(B * I * L, 'N', r), T('$F=BIL$.', '$F=BIL$.', '$F=BIL$。'), 1); },
    r => { const k = r.pick([2, 3, 4]);
      return Q(T('A charged particle’s speed in a uniform magnetic field is multiplied by $' + k + '$. Its circle radius becomes:', 'ضُربت سرعة جسيم مشحون في مجال مغناطيسي منتظم في $' + k + '$. يصبح نصف قطر مساره:', '带电粒子在匀强磁场中速度变为 $' + k + '$ 倍，半径变为'), k + 'r', ['\\frac{r}{' + k + '}', k * k + 'r', 'r'], T('$r=\\frac{mv}{qB}\\propto v$.', '$r=\\frac{mv}{qB}$ يتناسب طرديًا مع $v$.', '$r\\propto v$。'), 1); },
    r => { const B = r.pick([0.2, 0.4, 0.5, 2]), S = r.pick([0.1, 0.2, 0.5]);
      return Q(T('Flux through an area $' + S + U('m^2') + '$ perpendicular to $' + B + U('T') + '$?', 'التدفق عبر مساحة $' + S + U('m^2') + '$ عمودية على مجال $' + B + U('T') + '$؟', '面积 $' + S + U('m^2') + '$ 垂直于 $' + B + U('T') + '$ 磁场的磁通量？'), num(B * S, 'Wb'), near(B * S, 'Wb', r), T('$\\Phi=BS$.', '$\\Phi=BS$.', '$\\Phi=BS$。'), 1); }
  ];
  G['p-induct'] = [
    r => { const n = r.pick([10, 50, 100, 200]), dP = r.pick([0.01, 0.02, 0.05, 0.1]), dt = r.pick([0.1, 0.2, 0.5]);
      return Q(T('A coil of $' + n + '$ turns; flux changes by $' + dP + U('Wb') + '$ in $' + dt + U('s') + '$. emf?', 'ملف من $' + n + '$ لفة يتغير التدفق خلاله بمقدار $' + dP + U('Wb') + '$ في $' + dt + U('s') + '$. القوة الدافعة؟', '$' + n + '$ 匝线圈 $' + dt + U('s') + '$ 内磁通量变化 $' + dP + U('Wb') + '$，电动势？'), num(n * dP / dt, 'V'), near(n * dP / dt, 'V', r), T('$E=n\\frac{\\Delta\\Phi}{\\Delta t}$.', '$E=n\\frac{\\Delta\\Phi}{\\Delta t}$.', '$E=n\\frac{\\Delta\\Phi}{\\Delta t}$。'), 1); },
    r => { const B = r.pick([0.2, 0.5, 1]), L = r.pick([0.2, 0.5, 1]), v = r.int(1, 10);
      return Q(T('A rod $' + L + U('m') + '$ moves at $' + v + U('m/s') + '$ across $B=' + B + U('T') + '$. emf?', 'قضيب $' + L + U('m') + '$ يتحرك بسرعة $' + v + U('m/s') + '$ عموديًا على $B=' + B + U('T') + '$. القوة الدافعة؟', '导体棒长 $' + L + U('m') + '$ 以 $' + v + U('m/s') + '$ 切割 $' + B + U('T') + '$ 磁场，电动势？'), num(B * L * v, 'V'), near(B * L * v, 'V', r), T('$E=BLv$.', '$E=BLv$.', '$E=BLv$。'), 1); },
    r => { const U1 = r.pick([220, 110, 240]), n1 = r.pick([1100, 2200, 1000]), n2 = r.pick([50, 100, 200, 550]);
      return Q(T('Ideal transformer: $U_1=' + U1 + U('V') + '$, $n_1=' + n1 + '$, $n_2=' + n2 + '$. $U_2$?', 'محول مثالي: $U_1=' + U1 + U('V') + '$ و $n_1=' + n1 + '$ و $n_2=' + n2 + '$. $U_2$؟', '理想变压器 $U_1=' + U1 + U('V') + '$，$n_1=' + n1 + '$，$n_2=' + n2 + '$，求 $U_2$。'), num(U1 * n2 / n1, 'V'), near(U1 * n2 / n1, 'V', r), T('$\\frac{U_1}{U_2}=\\frac{n_1}{n_2}$.', '$\\frac{U_1}{U_2}=\\frac{n_1}{n_2}$.', '$\\frac{U_1}{U_2}=\\frac{n_1}{n_2}$。'), 1); }
  ];
  G['p-kinetic'] = [
    r => { const [nm, M] = r.pick([['H_2O', 18], ['O_2', 32], ['CO_2', 44], ['N_2', 28]]), k = r.pick([0.5, 1, 2, 3]);
      return Q(T('How many molecules are in $' + k * M + U('g') + '$ of $' + nm + '$?', 'كم جزيئًا في $' + k * M + U('g') + '$ من $' + nm + '$؟', '$' + k * M + U('g') + '$ $' + nm + '$ 含多少个分子？'), nf(k * 6.02) + '\\times 10^{23}', [nf(k * 6.02 * 2) + '\\times 10^{23}', nf(6.02 / k) + '\\times 10^{23}', nf(k * M) + '\\times 10^{23}'],
        T('$n=\\frac{m}{M}=' + k + U('mol') + '$, $N=nN_A$.', '$n=' + k + U('mol') + '$ و $N=nN_A$.', '$N=nN_A$。'), 1); },
    r => { const t = r.int(-50, 150);
      return Q(T('Convert $' + t + '°C$ to kelvin.', 'حوّل $' + t + '°C$ إلى كلفن.', '$' + t + '°C$ 等于多少开尔文？'), num(t + 273, 'K'), [num(t - 273, 'K'), num(t, 'K'), num(t + 100, 'K')], T('$T=t+273$.', '$T=t+273$.', '$T=t+273$。'), 1); },
    r => { const L = [[T('Brownian motion is the motion of liquid molecules themselves', 'الحركة البراونية هي حركة جزيئات السائل نفسها', '布朗运动就是液体分子的运动'), 0], [T('Diffusion is faster at higher temperature', 'الانتشار أسرع عند درجة حرارة أعلى', '温度越高扩散越快'), 1], [T('Temperature measures the average molecular kinetic energy', 'درجة الحرارة مقياس لمتوسط طاقة حركة الجزيئات', '温度是分子平均动能的标志'), 1], [T('At $0°C$ molecular motion stops', 'عند $0°C$ تتوقف حركة الجزيئات', '$0°C$ 时分子停止运动'), 0], [T('An ideal gas’s internal energy depends only on temperature', 'الطاقة الداخلية للغاز المثالي تعتمد على الحرارة فقط', '理想气体内能只与温度有关'), 1]];
      const tr = L.filter(x => x[1]), fl = L.filter(x => !x[1]), right = r.pick(tr)[0];
      return Q(T('Which statement is correct?', 'أي العبارات صحيحة؟', '下列说法正确的是'), right, fl.map(x => x[0]).concat([T('Molecules have only attractive forces between them', 'بين الجزيئات قوى تجاذب فقط', '分子间只有引力')]),
        T('Brownian motion is of suspended particles; molecular motion never stops; molecules both attract and repel.', 'الحركة البراونية للجسيمات العالقة، وحركة الجزيئات لا تتوقف، وبينها تجاذب وتنافر.', '布朗运动是颗粒运动；分子永不停息；引力斥力同时存在。'), 1); }
  ];
  G['p-gas'] = [
    r => { const p1 = r.pick([1, 2, 3]), V1 = r.pick([2, 4, 6, 8, 12]), V2 = r.pick([1, 2, 3, 4, 6].filter(x => x !== V1));
      return Q(T('Isothermal: $p_1=' + p1 + U('atm') + '$, $V_1=' + V1 + U('L') + '$, $V_2=' + V2 + U('L') + '$. $p_2$?', 'ثبوت الحرارة: $p_1=' + p1 + U('atm') + '$ و $V_1=' + V1 + U('L') + '$ و $V_2=' + V2 + U('L') + '$. $p_2$؟', '等温变化：$p_1=' + p1 + U('atm') + '$，$V_1=' + V1 + U('L') + '$，$V_2=' + V2 + U('L') + '$，求 $p_2$。'), num(p1 * V1 / V2, 'atm'), near(p1 * V1 / V2, 'atm', r), T('$p_1V_1=p_2V_2$.', '$p_1V_1=p_2V_2$.', '玻意耳定律。'), 1); },
    r => { const t1 = r.pick([27, 127, 227, 77]), V1 = r.pick([2, 3, 4, 6]), t2 = r.pick([327, 427, 527, 177].filter(x => x !== t1)), V2 = V1 * (t2 + 273) / (t1 + 273);
      return Q(T('Isobaric: $V_1=' + V1 + U('L') + '$ at $' + t1 + '°C$. Volume at $' + t2 + '°C$?', 'ثبوت الضغط: $V_1=' + V1 + U('L') + '$ عند $' + t1 + '°C$. الحجم عند $' + t2 + '°C$؟', '等压：$' + t1 + '°C$ 时 $' + V1 + U('L') + '$，$' + t2 + '°C$ 时体积？'), num(V2, 'L'), [num(V1 * t2 / t1, 'L'), num(V1, 'L'), num(V2 * 2, 'L')].filter(x => x !== num(V2, 'L')),
        T('Use kelvin: $\\frac{V_1}{T_1}=\\frac{V_2}{T_2}$ with $T=t+273$.', 'استخدم الكلفن: $\\frac{V_1}{T_1}=\\frac{V_2}{T_2}$.', '用热力学温度。'), 2); }
  ];
  G['p-first'] = [
    r => { const Q0 = r.int(1, 9) * 100, W0 = r.int(1, 9) * 50, absorb = r.int(0, 1), onGas = r.int(0, 1), dU = (absorb ? Q0 : -Q0) + (onGas ? W0 : -W0);
      return Q(T('A gas ' + (absorb ? 'absorbs' : 'releases') + ' $' + Q0 + U('J') + '$ of heat and ' + (onGas ? 'has $' + W0 + U('J') + '$ of work done on it' : 'does $' + W0 + U('J') + '$ of work') + '. $\\Delta U$?', 'غاز ' + (absorb ? 'يمتص' : 'يطلق') + ' $' + Q0 + U('J') + '$ حرارة و' + (onGas ? 'يُبذل عليه شغل $' + W0 + U('J') + '$' : 'يبذل شغلًا $' + W0 + U('J') + '$') + '. $\\Delta U$؟', '气体' + (absorb ? '吸热' : '放热') + ' $' + Q0 + U('J') + '$，' + (onGas ? '外界对气体做功' : '气体对外做功') + ' $' + W0 + U('J') + '$，内能变化？'),
        (dU > 0 ? '+' : '') + dU + U('J'), [(Q0 + W0) + U('J'), (-(dU) > 0 ? '+' : '') + (-dU) + U('J'), (absorb ? Q0 : -Q0) + U('J')].filter(x => x !== (dU > 0 ? '+' : '') + dU + U('J')),
        T('$\\Delta U=Q+W$ with $Q=' + (absorb ? '+' : '-') + Q0 + '$, $W=' + (onGas ? '+' : '-') + W0 + '$.', '$\\Delta U=Q+W$ حيث $Q=' + (absorb ? '+' : '-') + Q0 + '$ و $W=' + (onGas ? '+' : '-') + W0 + '$.', '$\\Delta U=Q+W$。'), 2); },
    r => { const k = r.int(0, 2), L = [[T('isothermal', 'متساوية الحرارة', '等温'), '\\Delta U=0'], [T('adiabatic', 'كظومة', '绝热'), 'Q=0'], [T('isochoric', 'متساوية الحجم', '等容'), 'W=0']];
      return Q(T('For an ' + L[k][0].en + ' process of an ideal gas, which is true?', 'في عملية ' + L[k][0].ar + ' لغاز مثالي، أي مما يلي صحيح؟', '理想气体' + L[k][0].zh + '过程中正确的是'), L[k][1], L.filter((_, i) => i !== k).map(x => x[1]).concat(['Q=W']),
        T('Isothermal → $T$ constant → $\\Delta U=0$; adiabatic → no heat; isochoric → no work.', 'ثبوت الحرارة ← $\\Delta U=0$؛ كظومة ← لا حرارة؛ ثبوت الحجم ← لا شغل.', '等温内能不变；绝热不吸放热；等容不做功。'), 1); }
  ];
  G['p-geo'] = [
    r => { const [i, rr, n] = r.pick([[60, 30, '\\sqrt{3}'], [45, 30, '\\sqrt{2}'], [60, 45, '\\frac{\\sqrt{6}}{2}'], [90, 45, '\\sqrt{2}'], [45, 45, '1']]);
      return Q(T('Light goes from air into a medium: $i=' + i + '°$, $r=' + rr + '°$. Refractive index?', 'ضوء من الهواء إلى وسط: $i=' + i + '°$ و $r=' + rr + '°$. معامل الانكسار؟', '光从空气进入介质，$i=' + i + '°,r=' + rr + '°$，折射率？'), n, ['\\sqrt{3}', '\\sqrt{2}', '1.5', '\\frac{\\sqrt{3}}{3}'].filter(x => x !== n).slice(0, 3),
        T('$n=\\frac{\\sin i}{\\sin r}$.', '$n=\\frac{\\sin i}{\\sin r}$.', '$n=\\frac{\\sin i}{\\sin r}$。'), 1); },
    r => { const [n, C] = r.pick([['\\sqrt{2}', '45°'], ['2', '30°'], ['\\frac{2\\sqrt{3}}{3}', '60°']]);
      return Q(T('Critical angle for a medium with $n=' + n + '$ (to air)?', 'الزاوية الحرجة لوسط $n=' + n + '$ (إلى الهواء)؟', '折射率 $' + n + '$ 的介质的临界角？'), C, ['45°', '30°', '60°', '90°'].filter(x => x !== C).slice(0, 3), T('$\\sin C=\\frac{1}{n}$.', '$\\sin C=\\frac{1}{n}$.', '$\\sin C=\\frac{1}{n}$。'), 1); },
    r => { const [n, v] = r.pick([['1.5', '2\\times 10^8'], ['2', '1.5\\times 10^8'], ['1.2', '2.5\\times 10^8']]);
      return Q(T('Speed of light in glass with $n=' + n + '$ ($c=3\\times 10^8' + U('m/s') + '$)?', 'سرعة الضوء في زجاج $n=' + n + '$؟', '折射率 $' + n + '$ 的玻璃中光速？'), v + U('m/s'), ['3\\times 10^8' + U('m/s'), '4.5\\times 10^8' + U('m/s'), '1\\times 10^8' + U('m/s')], T('$v=\\frac{c}{n}$.', '$v=\\frac{c}{n}$.', '$v=\\frac{c}{n}$。'), 1); },
    r => { const a = r.int(1, 8) * 10;
      return Q(T('A ray makes $' + a + '°$ with a mirror surface. Angle of reflection?', 'شعاع يصنع $' + a + '°$ مع سطح مرآة. زاوية الانعكاس؟', '光线与镜面成 $' + a + '°$，反射角？'), (90 - a) + '°', [a + '°', (180 - a) + '°', (90 + a) + '°'].filter(x => x !== (90 - a) + '°'), T('Measure from the normal: $90°-' + a + '°$.', 'نقيس من العمود: $90°-' + a + '°$.', '反射角从法线量起。'), 1); }
  ];
  G['p-phys'] = [
    r => { const k = r.pick([2, 3]), w = r.int(0, 2), nm = [T('slit separation $d$ is doubled', 'ضوعفت المسافة بين الشقين $d$', '双缝间距加倍'), T('screen distance $L$ is doubled', 'ضوعفت المسافة إلى الشاشة $L$', '屏距加倍'), T('wavelength is doubled', 'ضوعف الطول الموجي', '波长加倍')][w], ans = w === 0 ? '\\frac{1}{2}\\Delta x' : '2\\Delta x';
      return Q(T('In Young’s experiment, the ' + nm.en + '. New fringe spacing?', 'في تجربة يونغ ' + nm.ar + '. عرض الهدب الجديد؟', '杨氏实验中' + nm.zh + '，条纹间距变为'), ans, [w === 0 ? '2\\Delta x' : '\\frac{1}{2}\\Delta x', '\\Delta x', '4\\Delta x'], T('$\\Delta x=\\frac{L}{d}\\lambda$.', '$\\Delta x=\\frac{L}{d}\\lambda$.', '$\\Delta x=\\frac{L}{d}\\lambda$。'), 1); },
    r => { const L = [[T('Polarisation shows light is a transverse wave', 'الاستقطاب يبين أن الضوء موجة مستعرضة', '偏振说明光是横波'), 1], [T('Interference proves light is made of particles', 'التداخل يثبت أن الضوء جسيمات', '干涉证明光是粒子'), 0], [T('Red light gives narrower fringes than violet', 'الضوء الأحمر يعطي هدبًا أضيق من البنفسجي', '红光条纹比紫光窄'), 0], [T('Soap‑film colours come from thin‑film interference', 'ألوان فقاعات الصابون من تداخل الأغشية الرقيقة', '肥皂泡彩色是薄膜干涉'), 1], [T('Any two light bulbs produce a stable interference pattern', 'أي مصباحين ينتجان نمط تداخل مستقر', '任意两灯可产生稳定干涉'), 0]];
      const right = r.pick(L.filter(x => x[1]))[0];
      return Q(T('Which statement is correct?', 'أي العبارات صحيحة؟', '下列说法正确的是'), right, L.filter(x => !x[1]).map(x => x[0]), T('Interference/diffraction/polarisation show wave behaviour; red has longer λ, wider fringes; stable interference needs coherent sources.', 'التداخل والحيود والاستقطاب سلوك موجي؛ الأحمر أطول موجة فهدابه أعرض؛ والتداخل المستقر يحتاج مصادر مترابطة.', '光的波动性。'), 1); }
  ];
  G['p-photo'] = [
    r => { const E = r.pick([3, 4, 5, 6, 8]), W0 = r.pick([1.9, 2.3, 2.5, 3.3]).toString();
      const Ek = r2(E - +W0);
      return Q(T('Photons of $' + E + U('eV') + '$ hit a metal with $W_0=' + W0 + U('eV') + '$. Max kinetic energy of electrons?', 'فوتونات طاقتها $' + E + U('eV') + '$ تسقط على فلز دالة شغله $' + W0 + U('eV') + '$. أقصى طاقة حركة؟', '能量 $' + E + U('eV') + '$ 的光子照射逸出功 $' + W0 + U('eV') + '$ 的金属，最大初动能？'), num(Ek, 'eV'), [num(E, 'eV'), num(r2(E + +W0), 'eV'), num(+W0, 'eV')], T('$E_k=h\\nu-W_0$.', '$E_k=h\\nu-W_0$.', '$E_k=h\\nu-W_0$。'), 1); },
    r => { const lam = r.pick([248, 310, 413, 496, 620]), E = r2(1240 / lam);
      return Q(T('Photon energy for $\\lambda=' + lam + U('nm') + '$? (use $hc\\approx 1240' + U('eV') + '\\cdot' + U('nm') + '$)', 'طاقة فوتون طوله الموجي $' + lam + U('nm') + '$؟ (استخدم $hc\\approx 1240$)', '波长 $' + lam + U('nm') + '$ 的光子能量？'), num(E, 'eV'), near(E, 'eV', r), T('$E=\\frac{hc}{\\lambda}=\\frac{1240}{' + lam + '}$.', '$E=\\frac{hc}{\\lambda}$.', '$E=\\frac{hc}{\\lambda}$。'), 2); },
    r => { return Q(T('Light below the threshold frequency shines on a metal. Increasing its intensity will:', 'ضوء تردده أقل من تردد العتبة يسقط على فلز. زيادة شدته:', '低于截止频率的光照射金属，增大光强'), T('still produce no photoelectrons', 'لن تنتج إلكترونات أيضًا', '仍不发生光电效应'),
      [T('produce faster electrons', 'تنتج إلكترونات أسرع', '产生更快的电子'), T('produce more electrons', 'تنتج إلكترونات أكثر', '产生更多电子'), T('lower the work function', 'تخفض دالة الشغل', '降低逸出功')], T('Emission depends on frequency, not intensity.', 'الانبعاث يعتمد على التردد لا على الشدة.', '取决于频率而非光强。'), 1); }
  ];
  G['p-atom'] = [
    r => { const Th = r.pick([2, 3, 5, 8]), k = r.int(1, 4);
      return Q(T('Half‑life $' + Th + '$ days. Fraction left after $' + Th * k + '$ days?', 'عمر النصف $' + Th + '$ أيام. الكسر المتبقي بعد $' + Th * k + '$ يومًا؟', '半衰期 $' + Th + '$ 天，$' + Th * k + '$ 天后剩余？'), '\\frac{1}{' + 2 ** k + '}', ['\\frac{1}{' + 2 * k + '}', '\\frac{1}{' + 2 ** (k + 1) + '}', '\\frac{' + (2 ** k - 1) + '}{' + 2 ** k + '}'].filter(x => x !== '\\frac{1}{' + 2 ** k + '}'),
        T('$' + k + '$ half‑lives: $(\\frac{1}{2})^' + k + '$.', '$' + k + '$ أعمار نصف: $(\\frac{1}{2})^' + k + '$.', '$(\\frac{1}{2})^' + k + '$。'), 1); },
    r => { const A = r.int(210, 238), Z = r.int(82, 92), a = r.int(1, 3), b = r.int(0, 2);
      return Q(T('A nucleus $^{' + A + '}_{' + Z + '}X$ undergoes ' + a + ' α and ' + b + ' β decays. New $(A,Z)$?', 'نواة $^{' + A + '}_{' + Z + '}X$ تعاني ' + a + ' اضمحلال ألفا و ' + b + ' بيتا. الجديدة $(A,Z)$؟', '$^{' + A + '}_{' + Z + '}X$ 经 ' + a + ' 次 α、' + b + ' 次 β 衰变后'), '(' + (A - 4 * a) + ',' + (Z - 2 * a + b) + ')', ['(' + (A - 4 * a) + ',' + (Z - 2 * a - b) + ')', '(' + (A - 2 * a) + ',' + (Z - 2 * a + b) + ')', '(' + (A - 4 * a - b) + ',' + (Z - a + b) + ')'],
        T('α: $A-4$, $Z-2$; β: $Z+1$.', 'ألفا: $A-4$ و $Z-2$؛ بيتا: $Z+1$.', 'α：A−4，Z−2；β：Z+1。'), 2); },
    r => { const n = r.int(3, 6);
      return Q(T('Hydrogen atoms in level $n=' + n + '$ fall to lower levels. How many spectral lines can appear?', 'ذرات هيدروجين في المستوى $n=' + n + '$ تنتقل إلى مستويات أدنى. كم خطًا طيفيًا يمكن أن يظهر؟', '处于 $n=' + n + '$ 能级的大量氢原子向低能级跃迁，最多发出几种谱线？'), '' + n * (n - 1) / 2, ['' + (n - 1), '' + n, '' + n * (n - 1)], T('$C_n^2=\\frac{n(n-1)}{2}$.', '$C_n^2=\\frac{n(n-1)}{2}$.', '$C_n^2$。'), 1); }
  ];

  /* ============================ CHEMISTRY ============================ */
  const ce = s => '\\ce{' + s + '}';
  const SUBS = [['H2O', 18], ['CO2', 44], ['NaCl', 58.5], ['CaCO3', 100], ['NaOH', 40], ['O2', 32], ['H2', 2], ['NH3', 17], ['CH4', 16], ['HCl', 36.5], ['H2SO4', 98], ['N2', 28]];
  const GAS = ['CO2', 'O2', 'H2', 'NH3', 'CH4', 'HCl', 'N2'];
  G['c-mole'] = [
    r => { const [f, Mm] = r.pick(SUBS), n = r.pick([0.1, 0.2, 0.5, 1, 2, 3]);
      return Q(T('Mass of $' + n + U('mol') + '$ of $' + ce(f) + '$?', 'كتلة $' + n + U('mol') + '$ من $' + ce(f) + '$؟', '$' + n + U('mol') + '$ $' + ce(f) + '$ 的质量？'), num(n * Mm, 'g'), near(n * Mm, 'g', r), T('$m=nM=' + n + '\\times ' + Mm + '$.', '$m=nM$.', '$m=nM$。'), 1); },
    r => { const f = r.pick(GAS), n = r.pick([0.1, 0.25, 0.5, 1, 2]);
      return Q(T('Volume of $' + n + U('mol') + '$ $' + ce(f) + '$ at STP?', 'حجم $' + n + U('mol') + '$ من $' + ce(f) + '$ في الظروف القياسية؟', '标况下 $' + n + U('mol') + '$ $' + ce(f) + '$ 的体积？'), num(n * 22.4, 'L'), near(n * 22.4, 'L', r), T('$V=22.4n$.', '$V=22.4n$.', '$V=22.4n$。'), 1); },
    r => { const [f, Mm] = r.pick(SUBS), k = r.pick([0.5, 1, 2]), m = k * Mm;
      return Q(T('How many moles in $' + m + U('g') + '$ of $' + ce(f) + '$?', 'كم مولًا في $' + m + U('g') + '$ من $' + ce(f) + '$؟', '$' + m + U('g') + '$ $' + ce(f) + '$ 的物质的量？'), num(k, 'mol'), near(k, 'mol', r), T('$n=\\frac{m}{M}=\\frac{' + m + '}{' + Mm + '}$.', '$n=\\frac{m}{M}$.', '$n=\\frac{m}{M}$。'), 1); },
    r => { const L = [['CH4', 5], ['NH3', 4], ['H2O', 3], ['CO2', 3], ['H2SO4', 7], ['C2H6', 8], ['HCl', 2]], [f, a] = r.pick(L), n = r.pick([0.5, 1, 2]);
      return Q(T('Moles of atoms in $' + n + U('mol') + '$ $' + ce(f) + '$?', 'عدد مولات الذرات في $' + n + U('mol') + '$ من $' + ce(f) + '$؟', '$' + n + U('mol') + '$ $' + ce(f) + '$ 含原子的物质的量？'), num(n * a, 'mol'), near(n * a, 'mol', r), T('$' + a + '$ atoms per formula.', 'في الصيغة $' + a + '$ ذرات.', '每个分子含 ' + a + ' 个原子。'), 1); }
  ];
  G['c-sol'] = [
    r => { const n = r.pick([0.1, 0.2, 0.5, 1]), V = r.pick([0.1, 0.2, 0.25, 0.5, 1]);
      return Q(T('$' + n + U('mol') + '$ NaCl in $' + V * 1000 + U('mL') + '$ of solution. Concentration?', '$' + n + U('mol') + '$ NaCl في $' + V * 1000 + U('mL') + '$ من المحلول. التركيز؟', '$' + n + U('mol') + '$ NaCl 配成 $' + V * 1000 + U('mL') + '$ 溶液，浓度？'), num(n / V, 'mol/L'), near(n / V, 'mol/L', r), T('$c=\\frac{n}{V}$ (V in litres).', '$c=\\frac{n}{V}$ (V باللتر).', '$c=\\frac{n}{V}$。'), 1); },
    r => { const c1 = r.pick([1, 2, 5, 10]), V1 = r.pick([10, 20, 50, 100]), V2 = r.pick([100, 200, 250, 500]);
      return Q(T('$' + V1 + U('mL') + '$ of $' + c1 + U('mol/L') + '$ diluted to $' + V2 + U('mL') + '$. New concentration?', 'خُفّف $' + V1 + U('mL') + '$ من محلول $' + c1 + U('mol/L') + '$ إلى $' + V2 + U('mL') + '$. التركيز الجديد؟', '$' + V1 + U('mL') + '$ $' + c1 + U('mol/L') + '$ 溶液稀释到 $' + V2 + U('mL') + '$，浓度？'), num(c1 * V1 / V2, 'mol/L'), near(c1 * V1 / V2, 'mol/L', r), T('$c_1V_1=c_2V_2$.', '$c_1V_1=c_2V_2$.', '稀释定律。'), 1); },
    r => { const c = r.pick([0.5, 1, 2]), V = r.pick([100, 200, 500]), x = r.pick([10, 20, 50]);
      return Q(T('$' + x + U('mL') + '$ is taken from $' + V + U('mL') + '$ of $' + c + U('mol/L') + '$ solution. Its concentration?', 'أُخذ $' + x + U('mL') + '$ من $' + V + U('mL') + '$ من محلول $' + c + U('mol/L') + '$. تركيزه؟', '从 $' + V + U('mL') + '$ $' + c + U('mol/L') + '$ 溶液中取出 $' + x + U('mL') + '$，浓度？'), num(c, 'mol/L'), [num(c * x / V, 'mol/L'), num(c * V / x, 'mol/L'), num(c / 2, 'mol/L')].filter(y => y !== num(c, 'mol/L')),
        T('A solution is homogeneous: same concentration.', 'المحلول متجانس: التركيز نفسه.', '溶液均一，浓度不变。'), 1); }
  ];
  const EL = [['H', 1, 1], ['C', 6, 12], ['N', 7, 14], ['O', 8, 16], ['F', 9, 19], ['Na', 11, 23], ['Mg', 12, 24], ['Al', 13, 27], ['P', 15, 31], ['S', 16, 32], ['Cl', 17, 35], ['K', 19, 39], ['Ca', 20, 40]];
  G['c-atom'] = [
    r => { const [s, Z, A] = r.pick(EL);
      return Q(T('How many neutrons in $^{' + A + '}' + s + '$ ($Z=' + Z + '$)?', 'كم نيوترونًا في $^{' + A + '}' + s + '$ ($Z=' + Z + '$)؟', '$^{' + A + '}' + s + '$（$Z=' + Z + '$）的中子数？'), '' + (A - Z), ['' + Z, '' + A, '' + (A + Z)].filter(x => x !== '' + (A - Z)), T('$N=A-Z$.', '$N=A-Z$.', '$N=A-Z$。'), 1); },
    r => { const L = [['Na^+', 11, 10], ['Mg^2+', 12, 10], ['Cl^-', 17, 18], ['O^2-', 8, 10], ['Al^3+', 13, 10], ['S^2-', 16, 18], ['Ca^2+', 20, 18], ['F^-', 9, 10]], [ion, Z, e] = r.pick(L);
      return Q(T('Number of electrons in $' + ce(ion) + '$ ($Z=' + Z + '$)?', 'عدد الإلكترونات في $' + ce(ion) + '$ ($Z=' + Z + '$)؟', '$' + ce(ion) + '$ 的电子数？'), '' + e, ['' + Z, '' + (2 * Z - e), '' + (e + 2)].filter(x => x !== '' + e), T('Cations lose, anions gain electrons.', 'الموجب يفقد والسالب يكسب إلكترونات.', '阳离子失电子，阴离子得电子。'), 1); },
    r => { const L = [[11, '3s^1'], [12, '3s^2'], [13, '3s^2 3p^1'], [14, '3s^2 3p^2'], [15, '3s^2 3p^3'], [16, '3s^2 3p^4'], [17, '3s^2 3p^5'], [8, '2s^2 2p^4'], [7, '2s^2 2p^3']], [Z, cfg] = r.pick(L);
      return Q(T('Valence‑shell configuration of the element with $Z=' + Z + '$?', 'توزيع إلكترونات التكافؤ للعنصر $Z=' + Z + '$؟', '$Z=' + Z + '$ 元素的价电子排布？'), cfg, L.filter(x => x[0] !== Z).map(x => x[1]).slice(0, 3), T('Fill $1s\\,2s\\,2p\\,3s\\,3p$ in order.', 'املأ $1s\\,2s\\,2p\\,3s\\,3p$ بالترتيب.', '按能级顺序排布。'), 2); }
  ];
  G['c-period'] = [
    r => { const P3 = ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'], i = r.shuf([0, 1, 2, 3, 4, 5, 6]).slice(0, 4).sort(), sm = r.int(0, 1);
      const ans = sm ? P3[i[3]] : P3[i[0]];
      return Q(T('Which has the ' + (sm ? 'smallest' : 'largest') + ' atomic radius: ' + i.map(k => P3[k]).join(', ') + '?', 'أيها له ' + (sm ? 'أصغر' : 'أكبر') + ' نصف قطر ذري: ' + i.map(k => P3[k]).join('، ') + '؟', i.map(k => P3[k]).join('、') + ' 中原子半径最' + (sm ? '小' : '大') + '的是'), ans, i.map(k => P3[k]).filter(x => x !== ans),
        T('Across period 3, radius decreases left → right.', 'عبر الدورة الثالثة يقل نصف القطر من اليسار لليمين.', '同周期从左到右半径减小。'), 1); },
    r => { const G2 = [['Li', 'Na', 'K'], ['F', 'Cl', 'Br'], ['O', 'S', 'Se'], ['Be', 'Mg', 'Ca']], g = r.pick(G2), met = g[0] === 'Li' || g[0] === 'Be';
      return Q(T('Which is the most ' + (met ? 'metallic' : 'non‑metallic') + ': ' + g.join(', ') + '?', 'أيها الأكثر ' + (met ? 'فلزية' : 'لافلزية') + ': ' + g.join('، ') + '؟', g.join('、') + ' 中' + (met ? '金属' : '非金属') + '性最强的是'), met ? g[2] : g[0], met ? [g[0], g[1], 'H'] : [g[1], g[2], 'I'],
        T('Down a group: metallic character increases, non‑metallic decreases.', 'نزولًا في المجموعة تزداد الفلزية وتقل اللافلزية.', '同主族从上到下金属性增强。'), 1); },
    r => { const [s, Z] = r.pick(EL.slice(1)), per = Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : 4;
      return Q(T('Element ' + s + ' ($Z=' + Z + '$) is in which period?', 'العنصر ' + s + ' ($Z=' + Z + '$) في أي دورة؟', s + '（$Z=' + Z + '$）位于第几周期？'), '' + per, ['1', '2', '3', '4'].filter(x => x !== '' + per), T('Period = number of electron shells.', 'رقم الدورة = عدد الأغلفة.', '周期数=电子层数。'), 1); }
  ];
  G['c-bond'] = [
    r => { const ion = ['NaCl', 'KCl', 'MgO', 'CaCl2', 'NaOH', 'NH4Cl', 'K2S'], cov = ['HCl', 'H2O', 'CO2', 'NH3', 'CH4', 'SO2', 'Cl2'], i = r.int(0, 1);
      const right = r.pick(i ? ion : cov), wrong = r.shuf(i ? cov : ion).slice(0, 3);
      return Q(T('Which is ' + (i ? 'an ionic' : 'a covalent') + ' substance?', 'أي المواد ' + (i ? 'أيونية' : 'تساهمية') + '؟', '下列属于' + (i ? '离子' : '共价') + '化合物（或单质）的是'), ce(right), wrong.map(ce),
        T('Metal (or $NH_4^+$) + non‑metal → ionic; non‑metals only → covalent.', 'فلز (أو $NH_4^+$) مع لافلز ← أيونية؛ لافلزات فقط ← تساهمية.', '含金属或铵根为离子化合物。'), 1); },
    r => { const L = [['CO2', 0], ['CH4', 0], ['H2O', 1], ['NH3', 1], ['HCl', 1], ['N2', 0], ['CCl4', 0]], [f, p] = r.pick(L);
      return Q(T('Is $' + ce(f) + '$ a polar molecule?', 'هل $' + ce(f) + '$ جزيء قطبي؟', '$' + ce(f) + '$ 是极性分子吗？'), p ? T('Yes, polar', 'نعم، قطبي', '是极性分子') : T('No, non‑polar', 'لا، غير قطبي', '是非极性分子'), [p ? T('No, non‑polar', 'لا، غير قطبي', '是非极性分子') : T('Yes, polar', 'نعم، قطبي', '是极性分子'), T('It is ionic', 'إنه أيوني', '是离子化合物'), T('Cannot be decided', 'لا يمكن التحديد', '无法判断')],
        T('Symmetric shapes ($CO_2$ linear, $CH_4$ tetrahedral) cancel bond dipoles.', 'الأشكال المتماثلة تلغي القطبية.', '结构对称为非极性分子。'), 2); }
  ];
  G['c-redox'] = [
    r => { const L = [['KMnO4', 'Mn', 7], ['K2Cr2O7', 'Cr', 6], ['H2SO4', 'S', 6], ['SO2', 'S', 4], ['H2S', 'S', -2], ['NH3', 'N', -3], ['HNO3', 'N', 5], ['NO2', 'N', 4], ['Fe2O3', 'Fe', 3], ['HClO', 'Cl', 1], ['KClO3', 'Cl', 5], ['Na2O2', 'O', -1], ['CH4', 'C', -4], ['CO', 'C', 2]], [f, e, n] = r.pick(L);
      const s = x => (x > 0 ? '+' : '') + x;
      return Q(T('Oxidation number of ' + e + ' in $' + ce(f) + '$?', 'عدد تأكسد ' + e + ' في $' + ce(f) + '$؟', '$' + ce(f) + '$ 中 ' + e + ' 的化合价？'), s(n), [s(-n || 1), s(n + 2), s(n - 1 || 2)].filter(x => x !== s(n)).slice(0, 3), T('The sum of oxidation numbers is zero.', 'مجموع أعداد التأكسد صفر.', '化合价代数和为零。'), 1); },
    r => { const L = [['Zn + CuSO4 -> ZnSO4 + Cu', 'Zn', 'CuSO4'], ['2Na + Cl2 -> 2NaCl', 'Na', 'Cl2'], ['CuO + H2 -> Cu + H2O', 'H2', 'CuO'], ['Fe + 2HCl -> FeCl2 + H2', 'Fe', 'HCl'], ['2FeCl2 + Cl2 -> 2FeCl3', 'FeCl2', 'Cl2']], [eq, red, ox] = r.pick(L), w = r.int(0, 1);
      return Q(T('In $' + ce(eq) + '$, the ' + (w ? 'oxidising' : 'reducing') + ' agent is:', 'في التفاعل $' + ce(eq) + '$ العامل ' + (w ? 'المؤكسد' : 'المختزل') + ' هو:', '$' + ce(eq) + '$ 中' + (w ? '氧化剂' : '还原剂') + '是'), ce(w ? ox : red), [ce(w ? red : ox), ce(eq.split(' -> ')[1].split(' + ')[0].replace(/^\d/, '')), ce(eq.split(' -> ')[1].split(' + ')[1].replace(/^\d/, ''))],
        T('The reducing agent loses electrons (is oxidised); the oxidising agent gains electrons.', 'المختزل يفقد إلكترونات (يتأكسد)، والمؤكسد يكسب.', '还原剂失电子，氧化剂得电子。'), 2); }
  ];
  G['c-ionic'] = [
    r => { const strong = ['HCl', 'HNO3', 'H2SO4', 'NaOH', 'KOH', 'NaCl', 'Ba(OH)2'], weak = ['CH3COOH', 'NH3·H2O', 'H2CO3', 'H2O', 'HClO'], s = r.int(0, 1);
      return Q(T('Which is a ' + (s ? 'strong' : 'weak') + ' electrolyte?', 'أيها إلكتروليت ' + (s ? 'قوي' : 'ضعيف') + '؟', '下列属于' + (s ? '强' : '弱') + '电解质的是'), ce(r.pick(s ? strong : weak)), r.shuf(s ? weak : strong).slice(0, 3).map(ce),
        T('Strong acids, strong bases and most salts are strong electrolytes.', 'الأحماض والقواعد القوية ومعظم الأملاح إلكتروليتات قوية.', '强酸、强碱、大多数盐为强电解质。'), 1); },
    r => { const L = [['AgNO3 + NaCl', 'AgCl'], ['BaCl2 + Na2SO4', 'BaSO4'], ['CaCl2 + Na2CO3', 'CaCO3'], ['CuSO4 + NaOH', 'Cu(OH)2'], ['FeCl3 + NaOH', 'Fe(OH)3']], [mix, pp] = r.pick(L);
      return Q(T('Mixing $' + ce(mix) + '$ forms which precipitate?', 'خلط $' + ce(mix) + '$ يكوّن أي راسب؟', '$' + ce(mix) + '$ 混合生成的沉淀是'), ce(pp), r.shuf(['NaNO3', 'NaCl', 'Na2SO4', 'KNO3'].map(ce)).slice(0, 3), T('Swap partners; the insoluble product precipitates.', 'نبادل الأيونات؛ الناتج غير الذائب يترسب.', '复分解生成难溶物。'), 1); }
  ];
  const EQ = [['N2 + 3H2 <=> 2NH3', -1, -2], ['2SO2 + O2 <=> 2SO3', -1, -1], ['N2O4 <=> 2NO2', 1, 1], ['C(s) + H2O(g) <=> CO + H2', 1, 1], ['H2 + I2 <=> 2HI', -1, 0], ['CaCO3(s) <=> CaO(s) + CO2', 1, 1]];
  G['c-rate'] = [
    r => { const [eq, dH, dn] = r.pick(EQ), ch = r.int(0, 1);
      let ans; if (ch === 0) ans = dH > 0 ? 1 : -1; else ans = dn < 0 ? 1 : dn > 0 ? -1 : 0;
      const nm = { 1: T('Shifts forward', 'ينزاح للأمام', '正向移动'), '-1': T('Shifts backward', 'ينزاح للخلف', '逆向移动'), 0: T('Does not shift', 'لا ينزاح', '不移动') };
      return Q(T('For $' + ce(eq) + '$ (' + (dH > 0 ? 'endothermic' : 'exothermic') + '), ' + (ch ? 'pressure is increased' : 'temperature is raised') + '. The equilibrium:', 'للتفاعل $' + ce(eq) + '$ (' + (dH > 0 ? 'ماص' : 'طارد') + ')، ' + (ch ? 'رُفع الضغط' : 'رُفعت الحرارة') + '. الاتزان:', '$' + ce(eq) + '$（' + (dH > 0 ? '吸热' : '放热') + '），' + (ch ? '增大压强' : '升高温度') + '，平衡'), nm[ans], [nm[-ans] || nm[1], nm[ans === 0 ? -1 : 0], T('Stops', 'يتوقف', '停止')].filter(x => x !== nm[ans]).slice(0, 3),
        T(ch ? 'Higher pressure favours fewer gas moles.' : 'Heating favours the endothermic direction.', ch ? 'رفع الضغط يرجّح الأقل مولات غاز.' : 'التسخين يرجّح الاتجاه الماص.', ch ? '加压向气体分子数减少方向移动。' : '升温向吸热方向移动。'), 2); },
    r => { const L = [[T('Adding a catalyst', 'إضافة حفاز', '加入催化剂'), 0], [T('Raising temperature', 'رفع الحرارة', '升高温度'), 1], [T('Increasing reactant concentration', 'زيادة تركيز المتفاعل', '增大反应物浓度'), 1], [T('Using larger lumps instead of powder', 'استخدام قطع كبيرة بدل المسحوق', '用块状代替粉末'), -1]], [d, k] = r.pick(L);
      const nm = { 1: T('Increases the rate', 'يزيد السرعة', '加快速率'), '-1': T('Decreases the rate', 'يقلل السرعة', '减慢速率'), 0: T('Increases the rate but does not shift equilibrium', 'يزيد السرعة دون إزاحة الاتزان', '加快速率但平衡不移动') };
      return Q(T(d.en + ':', d.ar + ':', d.zh + '：'), nm[k], Object.keys(nm).filter(x => +x !== k).map(x => nm[x]).concat([T('No effect at all', 'لا تأثير إطلاقًا', '无任何影响')]), T('Temperature, concentration, surface area and catalysts affect rate.', 'الحرارة والتركيز ومساحة السطح والحفاز تؤثر في السرعة.', '影响速率的因素。'), 1); }
  ];
  G['c-thermo'] = [
    r => { const [f, Mm, dH] = r.pick([['H2', 2, 286], ['CH4', 16, 890], ['C', 12, 393], ['CO', 28, 283]]), k = r.pick([0.5, 1, 2, 3]);
      return Q(T('$\\Delta H=-' + dH + U('kJ/mol') + '$ for burning $' + ce(f) + '$. Heat from $' + k * Mm + U('g') + '$?', '$\\Delta H=-' + dH + U('kJ/mol') + '$ لاحتراق $' + ce(f) + '$. الحرارة من $' + k * Mm + U('g') + '$؟', '$' + ce(f) + '$ 燃烧 $\\Delta H=-' + dH + U('kJ/mol') + '$，$' + k * Mm + U('g') + '$ 放热？'), num(k * dH, 'kJ'), near(k * dH, 'kJ', r), T('$n=' + k + U('mol') + '$; $Q=n|\\Delta H|$.', '$n=' + k + U('mol') + '$ و $Q=n|\\Delta H|$.', '$Q=n|\\Delta H|$。'), 1); },
    r => { const exo = [T('Combustion of methane', 'احتراق الميثان', '甲烷燃烧'), T('Neutralisation of HCl by NaOH', 'تعادل HCl مع NaOH', '盐酸与氢氧化钠中和'), T('Na reacting with water', 'تفاعل Na مع الماء', '钠与水反应')], endo = [T('Decomposition of $CaCO_3$', 'تفكك $CaCO_3$', '碳酸钙分解'), T('C reacting with $CO_2$ at high temperature', 'تفاعل C مع $CO_2$ عند حرارة عالية', '碳与二氧化碳高温反应'), T('$Ba(OH)_2\\cdot 8H_2O$ with $NH_4Cl$', '$Ba(OH)_2\\cdot 8H_2O$ مع $NH_4Cl$', '氢氧化钡晶体与氯化铵')], e = r.int(0, 1);
      return Q(T('Which is ' + (e ? 'exothermic' : 'endothermic') + '?', 'أي التفاعلات ' + (e ? 'طارد' : 'ماص') + ' للحرارة؟', '下列属于' + (e ? '放' : '吸') + '热反应的是'), r.pick(e ? exo : endo), r.shuf(e ? endo : exo), T('Combustion/neutralisation release heat; most thermal decompositions absorb heat.', 'الاحتراق والتعادل طاردان، ومعظم التفككات الحرارية ماصة.', '燃烧中和放热，分解多吸热。'), 1); }
  ];
  G['c-acid'] = [
    r => { const n = r.int(1, 5), b = r.int(0, 1);
      return Q(T('pH of $10^{-' + n + '}' + U('mol/L') + '$ ' + (b ? 'NaOH' : 'HCl') + ' at $25°C$?', 'pH لمحلول ' + (b ? 'NaOH' : 'HCl') + ' تركيزه $10^{-' + n + '}' + U('mol/L') + '$؟', '常温下 $10^{-' + n + '}' + U('mol/L') + '$ ' + (b ? 'NaOH' : '盐酸') + ' 的 pH？'), '' + (b ? 14 - n : n), ['' + (b ? n : 14 - n), '' + (n + 1), '7'].filter(x => x !== '' + (b ? 14 - n : n)).slice(0, 3),
        T(b ? '$[OH^-]=10^{-' + n + '}$, $pH=14-' + n + '$.' : '$pH=-\\lg[H^+]=' + n + '$.', b ? '$pH=14-' + n + '$.' : '$pH=' + n + '$.', b ? '$pH=14-' + n + '$。' : '$pH=' + n + '$。'), 1); },
    r => { const L = [['AlCl3', 0], ['NH4Cl', 0], ['CuSO4', 0], ['Na2CO3', 2], ['CH3COONa', 2], ['NaHCO3', 2], ['NaCl', 1], ['KNO3', 1]], [f, k] = r.pick(L), nm = [T('Acidic', 'حمضي', '酸性'), T('Neutral', 'متعادل', '中性'), T('Basic', 'قاعدي', '碱性')];
      return Q(T('An aqueous solution of $' + ce(f) + '$ is:', 'محلول $' + ce(f) + '$ المائي:', '$' + ce(f) + '$ 溶液呈'), nm[k], nm.filter((_, i) => i !== k).concat([T('Cannot be decided', 'لا يمكن التحديد', '无法判断')]), T('Strong acid + weak base salt → acidic; strong base + weak acid salt → basic.', 'ملح حمض قوي وقاعدة ضعيفة ← حمضي؛ قاعدة قوية وحمض ضعيف ← قاعدي.', '谁强显谁性。'), 2); }
  ];
  const ACT = ['K', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb', 'Cu', 'Ag'];
  G['c-electro'] = [
    r => { const i = r.int(3, 7), j = r.int(i + 1, 10), a = ACT[i], b = ACT[j];
      return Q(T('In a galvanic cell with ' + a + ' and ' + b + ' electrodes in dilute acid/salt solution, the negative electrode is:', 'في خلية جلفانية قطباها ' + a + ' و ' + b + '، القطب السالب هو:', a + '、' + b + ' 组成原电池，负极是'), a, [b, T('Either', 'أيهما', '都可以'), T('Neither', 'لا أحد منهما', '都不是')], T('The more active metal (' + a + ') is oxidised: negative electrode.', 'الفلز الأنشط (' + a + ') يتأكسد فهو القطب السالب.', '活泼金属作负极。'), 1); },
    r => { const w = r.int(0, 1);
      return Q(T('In electrolysis, ' + (w ? 'oxidation' : 'reduction') + ' occurs at the:', 'في التحليل الكهربائي يحدث ' + (w ? 'التأكسد' : 'الاختزال') + ' عند:', '电解时' + (w ? '氧化' : '还原') + '反应发生在'), w ? T('Anode', 'الأنود', '阳极') : T('Cathode', 'الكاثود', '阴极'), [w ? T('Cathode', 'الكاثود', '阴极') : T('Anode', 'الأنود', '阳极'), T('Both electrodes', 'القطبين معًا', '两极'), T('The salt bridge', 'القنطرة الملحية', '盐桥')], T('Anode = oxidation; cathode = reduction.', 'الأنود أكسدة، والكاثود اختزال.', '阳氧阴还。'), 1); }
  ];
  G['c-metal'] = [
    r => { const L = [['Na', T('yellow', 'أصفر', '黄色')], ['K', T('violet (via cobalt glass)', 'بنفسجي (عبر زجاج الكوبالت)', '紫色（透过钴玻璃）')], ['Cu', T('green', 'أخضر', '绿色')], ['Ca', T('brick red', 'أحمر برتقالي', '砖红色')]], [e, c] = r.pick(L);
      return Q(T('Flame colour of ' + e + ' compounds?', 'لون لهب مركبات ' + e + '؟', e + ' 的焰色？'), c, L.filter(x => x[0] !== e).map(x => x[1]), T('Characteristic flame colours identify metal ions.', 'ألوان اللهب المميزة تكشف أيونات الفلزات.', '焰色反应。'), 1); },
    r => { const L = [[T('$Al(OH)_3$ dissolves in both HCl and NaOH', '$Al(OH)_3$ يذوب في HCl و NaOH', '$Al(OH)_3$ 既溶于酸又溶于碱'), 1], [T('Fe is passivated by concentrated $HNO_3$ at room temperature', 'يُخمَّل Fe في $HNO_3$ المركز عند درجة الغرفة', '常温下铁遇浓硝酸钝化'), 1], [T('$Fe^{3+}$ turns blood‑red with KSCN', '$Fe^{3+}$ يعطي لونًا أحمر دمويًا مع KSCN', '$Fe^{3+}$ 遇 KSCN 变红'), 1], [T('Na is stored in water', 'يُحفظ Na في الماء', '钠保存在水中'), 0], [T('Cu reacts with dilute $H_2SO_4$ to give $H_2$', 'يتفاعل Cu مع $H_2SO_4$ المخفف فيعطي $H_2$', '铜与稀硫酸反应生成氢气'), 0], [T('$CaCO_3$ is very soluble in water', '$CaCO_3$ شديد الذوبان في الماء', '碳酸钙易溶于水'), 0]];
      return Q(T('Which statement is correct?', 'أي العبارات صحيحة؟', '下列说法正确的是'), r.pick(L.filter(x => x[1]))[0], L.filter(x => !x[1]).map(x => x[0]), T('Na is kept under kerosene; Cu is below H in activity; $CaCO_3$ is insoluble.', 'يُحفظ Na في الكيروسين؛ Cu أقل نشاطًا من H؛ $CaCO_3$ غير ذائب.', '钠保存在煤油中。'), 1); }
  ];
  G['c-nonmetal'] = [
    r => { const L = [['Cl2', T('yellow‑green', 'أصفر مخضر', '黄绿色')], ['NO2', T('red‑brown', 'بني محمر', '红棕色')], ['NH3', T('colourless, pungent', 'عديم اللون لاذع الرائحة', '无色有刺激性气味')], ['O2', T('colourless, odourless', 'عديم اللون والرائحة', '无色无味')]], [g, c] = r.pick(L);
      return Q(T('Describe $' + ce(g) + '$ gas.', 'صف غاز $' + ce(g) + '$.', '$' + ce(g) + '$ 的颜色气味？'), c, L.filter(x => x[0] !== g).map(x => x[1]), T('Know the common gas colours and smells.', 'احفظ ألوان الغازات الشائعة وروائحها.', '记住常见气体的颜色与气味。'), 1); },
    r => { const L = [['CO2', T('turns limewater milky', 'يعكّر ماء الجير', '使澄清石灰水变浑浊')], ['O2', T('relights a glowing splint', 'يُشعل الشظية المتوهجة', '使带火星木条复燃')], ['NH3', T('turns moist red litmus blue', 'يزرّق ورق تباع الشمس الأحمر المبلل', '使湿润红色石蕊试纸变蓝')], ['H2', T('burns with a pop', 'يشتعل بفرقعة', '点燃有爆鸣声')]], [g, c] = r.pick(L);
      return Q(T('The test for $' + ce(g) + '$:', 'الكشف عن $' + ce(g) + '$:', '检验 $' + ce(g) + '$ 的方法：'), c, L.filter(x => x[0] !== g).map(x => x[1]), T('Characteristic gas tests.', 'اختبارات الغازات المميزة.', '常见气体检验。'), 1); }
  ];
  G['c-org'] = [
    r => { const n = r.int(2, 8), nm = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane'][n - 1];
      return Q(T('Molecular formula of ' + nm + ' (alkane, ' + n + ' C)?', 'الصيغة الجزيئية للألكان ذي ' + n + ' ذرات كربون؟', '含 ' + n + ' 个碳原子的烷烃分子式？'), ce('C' + (n > 1 ? n : '') + 'H' + (2 * n + 2)), [ce('C' + (n > 1 ? n : '') + 'H' + 2 * n), ce('C' + (n > 1 ? n : '') + 'H' + (2 * n - 2)), ce('C' + (n > 1 ? n : '') + 'H' + (2 * n + 4))],
        T('Alkanes: $C_nH_{2n+2}$.', 'الألكانات: $C_nH_{2n+2}$.', '烷烃通式 $C_nH_{2n+2}$。'), 1); },
    r => { const n = r.int(1, 4), k = r.pick([0.1, 0.2, 0.5]), co2 = r2(k * n), h2o = r2(k * (n + 1));
      return Q(T('$' + k + U('mol') + '$ of an alkane burns to $' + co2 + U('mol') + '$ $' + ce('CO2') + '$ and $' + h2o + U('mol') + '$ $' + ce('H2O') + '$. Formula?', '$' + k + U('mol') + '$ من ألكان تحترق فتعطي $' + co2 + U('mol') + '$ $' + ce('CO2') + '$ و $' + h2o + U('mol') + '$ $' + ce('H2O') + '$. الصيغة؟', '$' + k + U('mol') + '$ 烷烃燃烧生成 $' + co2 + U('mol') + '$ CO₂ 和 $' + h2o + U('mol') + '$ H₂O，分子式？'), ce('C' + (n > 1 ? n : '') + 'H' + (2 * n + 2)), [ce('C' + (n + 1) + 'H' + (2 * n + 4)), ce('C' + (n > 1 ? n : '') + 'H' + 2 * n), ce('C' + (n + 1) + 'H' + (2 * n + 2))],
        T('C: $\\frac{' + co2 + '}{' + k + '}=' + n + '$; H: $\\frac{2\\times ' + h2o + '}{' + k + '}=' + (2 * n + 2) + '$.', 'C = ' + n + ' و H = ' + (2 * n + 2) + '.', 'C=' + n + '，H=' + (2 * n + 2) + '。'), 2); },
    r => { const L = [['C2H4', 1], ['C2H6', 0], ['CH4', 0], ['C3H6 (propene)', 1], ['C6H6', 0], ['C2H2', 1]], [f, y] = r.pick(L);
      return Q(T('Does $' + ce(f.split(' ')[0]) + '$ decolourise bromine water by addition?', 'هل يزيل $' + ce(f.split(' ')[0]) + '$ لون ماء البروم بالإضافة؟', '$' + ce(f.split(' ')[0]) + '$ 能否与溴水加成褪色？'), y ? T('Yes', 'نعم', '能') : T('No', 'لا', '不能'), [y ? T('No', 'لا', '不能') : T('Yes', 'نعم', '能'), T('Only in sunlight', 'فقط في ضوء الشمس', '只在光照下'), T('Only when heated', 'فقط عند التسخين', '只在加热时')],
        T('Only C=C or C≡C undergo addition with bromine.', 'فقط الروابط المزدوجة أو الثلاثية تضيف البروم.', '含双键或三键才能加成。'), 1); }
  ];
  G['c-func'] = [
    r => { const L = [['C2H5OH', T('hydroxyl –OH', 'هيدروكسيل –OH', '羟基')], ['CH3COOH', T('carboxyl –COOH', 'كربوكسيل –COOH', '羧基')], ['CH3CHO', T('aldehyde –CHO', 'ألدهيد –CHO', '醛基')], ['CH3COOC2H5', T('ester –COO–', 'إستر –COO–', '酯基')]], [f, g] = r.pick(L);
      return Q(T('Functional group in $' + ce(f) + '$?', 'المجموعة الوظيفية في $' + ce(f) + '$؟', '$' + ce(f) + '$ 的官能团？'), g, L.filter(x => x[0] !== f).map(x => x[1]), T('Recognise the characteristic group.', 'تعرّف على المجموعة المميزة.', '识别官能团。'), 1); },
    r => { const V = r.pick([1.12, 2.24, 4.48, 11.2]), n = V / 22.4 * 2;
      return Q(T('What mass of ethanol gives $' + V + U('L') + '$ $' + ce('H2') + '$ (STP) with excess Na?', 'ما كتلة الإيثانول التي تعطي $' + V + U('L') + '$ من $' + ce('H2') + '$ مع Na بوفرة؟', '乙醇与足量钠反应生成标况下 $' + V + U('L') + '$ 氢气，乙醇质量？'), num(r2(n * 46), 'g'), near(r2(n * 46), 'g', r), T('$2C_2H_5OH\\to H_2$: $n=' + r2(n) + U('mol') + '$.', '$2C_2H_5OH\\to H_2$ إذن $n=' + r2(n) + U('mol') + '$.', '$n(乙醇)=2n(H_2)$。'), 2); }
  ];
  G['c-matter'] = [
    r => { const mix = [T('air', 'الهواء', '空气'), T('seawater', 'ماء البحر', '海水'), T('limewater', 'ماء الجير', '石灰水'), T('steel', 'الفولاذ', '钢')], pure = [T('distilled water', 'الماء المقطر', '蒸馏水'), T('$O_2$', '$O_2$', '$O_2$'), T('$NaCl$ crystals', 'بلورات $NaCl$', '氯化钠晶体'), T('dry ice', 'الثلج الجاف', '干冰')], k = r.int(0, 1);
      return Q(T('Which is a ' + (k ? 'mixture' : 'pure substance') + '?', 'أيها ' + (k ? 'مخلوط' : 'مادة نقية') + '؟', '下列属于' + (k ? '混合物' : '纯净物') + '的是'), r.pick(k ? mix : pure), r.shuf(k ? pure : mix).slice(0, 3), T('A mixture contains more than one substance.', 'المخلوط يحوي أكثر من مادة.', '混合物含多种物质。'), 1); },
    r => { const L = [['2H2 + O2 -> 2H2O', 0], ['CaCO3 -> CaO + CO2', 1], ['Zn + 2HCl -> ZnCl2 + H2', 2], ['NaOH + HCl -> NaCl + H2O', 3], ['Fe + CuSO4 -> FeSO4 + Cu', 2], ['2KClO3 -> 2KCl + 3O2', 1]], [eq, k] = r.pick(L), nm = [T('Combination', 'اتحاد', '化合'), T('Decomposition', 'تفكك', '分解'), T('Displacement', 'إحلال', '置换'), T('Double displacement', 'تبادل مزدوج', '复分解')];
      return Q(T('Reaction type of $' + ce(eq) + '$?', 'نوع التفاعل $' + ce(eq) + '$؟', '$' + ce(eq) + '$ 的反应类型？'), nm[k], nm.filter((_, i) => i !== k), T('Compare the numbers of reactants and products and whether an element replaces another.', 'قارن عدد المتفاعلات والنواتج وهل يحل عنصر محل آخر.', '根据反应物生成物种类判断。'), 1); }
  ];

  /* ============================ CHINESE ============================ */
  const Z = window.ZH;
  const ZQ = (zh, en, ar, right, wrong, e, d) => Q({ zh, en, ar }, right, wrong, e, d || 1, { zhstem: true });
  G['z-pinyin'] = [
    r => { const p = r.pick(Z.poly), which = r.int(0, 1), w = which ? p[3] : p[1], ans = which ? p[4] : p[2], other = which ? p[2] : p[4];
      const vowels = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
      const base = vowels(ans), tones = ['̄', '́', '̌', '̀'];
      const variants = tones.map(tn => base.replace(/[aeiouü]/, m => (m + tn).normalize('NFC'))).filter(x => x !== ans && x !== other);
      return ZQ('“' + w + '”中的“' + p[0] + '”怎么读？', 'How is ' + p[0] + ' read in ' + w + '?', 'كيف يُقرأ ' + p[0] + ' في ' + w + '؟', ans, [other].concat(variants).slice(0, 3), T(p[0] + ' is read ' + ans + ' in ' + w + ' (and ' + other + ' in ' + (which ? p[1] : p[3]) + ').', p[0] + ' يُقرأ ' + ans + ' في ' + w + ' و ' + other + ' في ' + (which ? p[1] : p[3]) + '.', '“' + w + '”中读 ' + ans + '。')); },
    r => { const ws = r.shuf(Z.words).slice(0, 4), w = ws[0];
      return ZQ('“' + w[0] + '”的拼音是：', 'Pinyin of ' + w[0] + '?', 'ما البينيين للكلمة ' + w[0] + '؟', w[1], ws.slice(1).map(x => x[1]), T(w[0] + ' = ' + w[1] + ' (' + w[2] + ').', w[0] + ' = ' + w[1] + ' (' + w[3] + ').', w[0] + '：' + w[1] + '。')); }
  ];
  G['z-char'] = [
    r => { const R = r.shuf(Z.radicals).slice(0, 4), g = R[0], c = r.pick(g[3].split(' ')), others = R.slice(1).map(x => r.pick(x[3].split(' ')));
      return ZQ('下列哪个汉字的意思与“' + g[1].split(' ')[0] + '”（部首' + g[0] + '）有关？', 'Which character relates to “' + g[1] + '” (radical ' + g[0] + ')?', 'أي حرف يرتبط بمعنى «' + g[2] + '» (الجذر ' + g[0] + ')؟', c, others, T(c + ' contains ' + g[0] + ' (' + g[1] + ').', c + ' يحتوي الجذر ' + g[0] + ' (' + g[2] + ').', c + ' 的部首是 ' + g[0] + '。')); },
    r => { const S = [['明白', '白', ['百', '自', '目']], ['标准', '准', ['推', '谁', '难']], ['不同', '同', ['问', '间', '回']], ['学习', '学', ['字', '觉', '完']], ['休息', '休', ['体', '你', '他']], ['清楚', '清', ['请', '晴', '情']], ['认真', '认', ['让', '议', '计']], ['时间', '间', ['问', '闻', '同']], ['电脑', '脑', ['恼', '胸', '胖']], ['考试', '试', ['式', '诗', '识']]], [w, c, o] = r.pick(S);
      return ZQ('“' + w.replace(c, '____') + '”（' + w + '）中应填的汉字是：', 'Fill the character in ' + w.replace(c, '__') + ' (' + w + ').', 'املأ الحرف الناقص في ' + w.replace(c, '__') + '.', c, o, T('The word is ' + w + '.', 'الكلمة هي ' + w + '.', '正确词语是“' + w + '”。')); }
  ];
  G['z-vocab'] = [
    r => { const ws = r.shuf(Z.words.filter(w => w[4] !== 's')).slice(0, 4), w = ws[0];
      return ZQ('“' + w[0] + '”的意思是：', 'What does ' + w[0] + ' (' + w[1] + ') mean?', 'ما معنى ' + w[0] + ' (' + w[1] + ')؟', T(w[2], w[3], w[2]), ws.slice(1).map(x => T(x[2], x[3], x[2])), T(w[0] + ' = ' + w[2] + '.', w[0] + ' = ' + w[3] + '.', w[0] + '：' + w[1] + '。')); },
    r => { const C = [['缓解', '____压力', '避免|享受|参观'], ['避免', '____事故', '缓解|享受|提高'], ['提高', '____水平', '缓解|避免|参观'], ['参观', '____博物馆', '享受|提高|避免'], ['享受', '____生活', '避免|缓解|提高'], ['保护', '____环境', '保留|关注|坚持'], ['实施', '____计划', '享受|参观|避免'], ['交流', '____经验', '缓解|避免|参观'], ['申请', '____奖学金', '参观|享受|避免'], ['解决', '____问题', '享受|参观|缓解']], [a, s, o] = r.pick(C);
      return ZQ('选择合适的词语：' + s.replace('____', '＿＿'), 'Choose the word that collocates: ' + s.replace('____', '__'), 'اختر الكلمة المتلازمة: ' + s.replace('____', '__'), a, o.split('|'), T(a + s.replace('____', '') + ' is a fixed collocation.', a + s.replace('____', '') + ' تلازم لفظي ثابت.', '“' + a + s.replace('____', '') + '”是固定搭配。'), 2); },
    r => { const m = r.pick(Z.measure), others = r.shuf([...new Set(Z.measure.map(x => x[1]).filter(x => x !== m[1]))]).slice(0, 3);
      return ZQ('一____' + m[0], 'Measure word: 一__' + m[0], 'المصنّف المناسب: 一__' + m[0], m[1], others, T('一' + m[1] + m[0] + ' — ' + m[1] + ' is the measure word for ' + m[0] + '.', '一' + m[1] + m[0] + ' — المصنّف ' + m[1] + '.', '“' + m[0] + '”用量词“' + m[1] + '”。')); }
  ];
  G['z-syn'] = [
    r => { const p = r.pick(Z.syn), others = r.shuf(Z.words.map(w => w[0]).filter(w => w !== p[0] && w !== p[1])).slice(0, 3);
      return ZQ('与“' + p[0] + '”意思相近的词是：', 'Synonym of ' + p[0] + '?', 'مرادف ' + p[0] + '؟', p[1], others, T(p[0] + ' ≈ ' + p[1] + '.', p[0] + ' ≈ ' + p[1] + '.', '“' + p[0] + '”与“' + p[1] + '”是近义词。')); },
    r => { const p = r.pick(Z.ant), others = r.shuf(Z.syn.flat().concat(Z.words.map(w => w[0])).filter(w => w !== p[0] && w !== p[1])).slice(0, 3);
      return ZQ('与“' + p[0] + '”意思相反的词是：', 'Antonym of ' + p[0] + '?', 'ضد ' + p[0] + '؟', p[1], others, T(p[0] + ' ↔ ' + p[1] + '.', p[0] + ' ↔ ' + p[1] + '.', '“' + p[0] + '”的反义词是“' + p[1] + '”。'), 1); }
  ];
  G['z-gram'] = [
    r => { const g = r.pick(Z.grammar.filter(x => !x[1].includes('…'))), o = g[1].split('|');
      return ZQ(g[0], 'Choose the word for the blank.', 'اختر الكلمة المناسبة للفراغ.', o[g[2]], o.filter((_, i) => i !== g[2]), T(g[3], g[4], g[3]), 2); }
  ];
  G['z-order'] = [
    r => { const g = r.pick(Z.grammar.filter(x => x[1].includes('…'))), o = g[1].split('|');
      return ZQ(g[0], 'Choose the correct pair of connectives.', 'اختر زوج أدوات الربط الصحيح.', o[g[2]], o.filter((_, i) => i !== g[2]), T(g[3], g[4], g[3]), 2); },
    r => { const S = [['我昨天在图书馆看书。', ['我在图书馆昨天看书。', '昨天我看书在图书馆。', '我看书昨天在图书馆。'], 'Time/place come before the verb.', 'الزمن والمكان قبل الفعل.'], ['他每天坐地铁去学校。', ['他坐地铁每天去学校。', '他去学校每天坐地铁。', '每天他去学校坐地铁。'], 'Frequency word, then means, then verb.', 'كلمة التكرار ثم الوسيلة ثم الفعل.'], ['我把作业交给老师了。', ['我交作业把给老师了。', '我把老师交给作业了。', '把我作业交给老师了。'], '把 + object + verb + complement.', 'تركيب 把 + مفعول + فعل + متمم.'], ['这本书被同学借走了。', ['这本书同学被借走了。', '被这本书同学借走了。', '这本书借走被同学了。'], '被 + agent + verb.', 'تركيب 被 + الفاعل + الفعل.']], [right, wrong, en, ar] = r.pick(S);
      return ZQ('下列句子语序正确的是：', 'Which sentence has correct word order?', 'أي جملة ترتيبها صحيح؟', right, wrong, T(en, ar, en), 2); }
  ];
  G['z-read'] = [
    r => { const n = r.pick(['小明', '艾力', '阿里', '玛丽亚', '安娜']), t1 = r.int(6, 8), t2 = t1 + 1, tr2 = r.pick([['坐地铁', 'by metro', 'بالمترو'], ['骑自行车', 'by bike', 'بالدراجة'], ['走路', 'on foot', 'مشيًا'], ['坐公共汽车', 'by bus', 'بالحافلة']]), place = r.pick([['图书馆', 'library', 'المكتبة'], ['学校', 'school', 'المدرسة'], ['实验室', 'laboratory', 'المختبر']]);
      const ask = r.int(0, 1);
      const P = n + '每天早上' + t1 + '点起床，吃完早饭以后，' + t2 + '点' + tr2[0] + '去' + place[0] + '。他觉得这样很方便，也很健康。';
      return Object.assign(ZQ(P + '\n问：' + (ask ? n + '怎么去' + place[0] + '？' : n + '几点去' + place[0] + '？'), ask ? 'How does ' + n + ' get to the ' + place[1] + '?' : 'When does ' + n + ' go to the ' + place[1] + '?', ask ? 'كيف يذهب ' + n + ' إلى ' + place[2] + '؟' : 'متى يذهب ' + n + ' إلى ' + place[2] + '؟',
        ask ? tr2[0] : t2 + '点', ask ? ['坐地铁', '骑自行车', '走路', '坐公共汽车'].filter(x => x !== tr2[0]) : [t1 + '点', (t2 + 1) + '点', (t1 - 1) + '点'], T('Stated directly in the passage.', 'مذكور صراحة في النص.', '原文直接给出。'), 1), {}); },
    r => { const topic = r.pick([['高铁', 'high‑speed rail', 'القطار السريع', '安全', '舒适', '快'], ['图书馆', 'library', 'المكتبة', '安静', '免费', '方便'], ['网上购物', 'online shopping', 'التسوق الإلكتروني', '方便', '便宜', '快']]);
      const P = '现在，' + topic[0] + '越来越受欢迎。首先，它很' + topic[3] + '；其次，它很' + topic[4] + '；另外，它也很' + topic[5] + '。总之，' + topic[0] + '给人们的生活带来了很多好处。';
      return ZQ(P + '\n问：这段话主要说的是：', 'What is the passage mainly about?', 'عمّ يتحدث النص أساسًا؟', topic[0] + '的好处', [topic[0] + '的缺点', topic[0] + '的历史', topic[0] + '的价格'], T('总之 sums up: the benefits of ' + topic[1] + '.', 'كلمة 总之 تلخص: فوائد ' + topic[2] + '.', '“总之”句点明主旨。'), 2); }
  ];
  G['z-hum'] = [
    r => { const I = r.shuf(Z.idioms).slice(0, 4), i0 = I[0];
      return ZQ('成语“' + i0[0] + '”的意思是：', 'Meaning of the idiom ' + i0[0] + '?', 'ما معنى التعبير ' + i0[0] + '؟', T(i0[2], i0[3], i0[2]), I.slice(1).map(x => T(x[2], x[3], x[2])), T(i0[0] + ' (' + i0[1] + '): ' + i0[2] + '.', i0[0] + ': ' + i0[3] + '.', '“' + i0[0] + '”：' + i0[1] + '。'), 2); },
    r => { const F = [['春节', '饺子'], ['端午节', '粽子'], ['中秋节', '月饼'], ['元宵节', '汤圆']], f = r.pick(F);
      return ZQ(f[0] + '的传统食物是：', 'Traditional food of ' + f[0] + '?', 'الطعام التقليدي لـ ' + f[0] + '؟', f[1], F.filter(x => x !== f).map(x => x[1]), T(f[0] + ' → ' + f[1] + '.', f[0] + ' ← ' + f[1] + '.', f[0] + '吃' + f[1] + '。')); },
    r => { const P = [['李白', '唐朝', '诗人'], ['老舍', '现代', '作家'], ['孔子', '春秋', '思想家'], ['曹雪芹', '清朝', '《红楼梦》作者']], p = r.pick(P);
      return ZQ(p[0] + '是：', 'Who was ' + p[0] + '?', 'من هو ' + p[0] + '؟', p[1] + p[2], P.filter(x => x !== p).map(x => x[1] + x[2]), T(p[0] + ': ' + p[1] + ' ' + p[2] + '.', p[0] + ': ' + p[1] + ' ' + p[2] + '.', p[0] + '是' + p[1] + p[2] + '。'), 2); }
  ];
  G['z-sci'] = [
    r => { const ws = r.shuf(Z.words.filter(w => w[4] === 's')).slice(0, 4), w = ws[0], dir = r.int(0, 1);
      if (dir) return ZQ('“' + w[0] + '”的意思是：', 'Meaning of the term ' + w[0] + '?', 'معنى المصطلح ' + w[0] + '؟', T(w[2], w[3], w[2]), ws.slice(1).map(x => T(x[2], x[3], x[2])), T(w[0] + ' = ' + w[2], w[0] + ' = ' + w[3], w[0] + '：' + w[1]));
      return ZQ('下列哪个词表示“' + w[2] + '”？', 'Which word means “' + w[2] + '”?', 'أي كلمة تعني «' + w[3] + '»؟', w[0], ws.slice(1).map(x => x[0]), T(w[2] + ' = ' + w[0] + ' (' + w[1] + ').', w[3] + ' = ' + w[0] + ' (' + w[1] + ').', w[0] + '（' + w[1] + '）。')); },
    r => { const P = [['下列说法正确的是', 'Which statement is correct?', 'أي العبارات صحيحة؟'], ['下列说法不正确的是', 'Which statement is NOT correct?', 'أي العبارات غير صحيحة؟'], ['求函数的定义域', 'Find the domain of the function', 'أوجد مجال الدالة'], ['已知', 'Given (that)', 'علمًا أن'], ['化简', 'Simplify', 'بسّط'], ['三分之一', 'one third', 'الثلث']], p = r.pick(P);
      return ZQ('“' + p[0] + '”的意思是：', 'Meaning of “' + p[0] + '” in a problem?', 'معنى «' + p[0] + '» في نص المسألة؟', T(p[1], p[2], p[0]), P.filter(x => x !== p).slice(0, 3).map(x => T(x[1], x[2], x[0])), T('Common phrase in science questions.', 'عبارة شائعة في المسائل العلمية.', '理科题常用语。'), 1); }
  ];


  /* ---- extra templates for lessons with small parameter spaces ---- */
  G['p-phys'].push(r => { const lam = r.pick([400, 450, 500, 550, 600, 650, 700]), d = r.pick([0.1, 0.2, 0.25, 0.5]), L = r.pick([0.5, 1, 1.5, 2]), dx = L * lam * 1e-9 / (d * 1e-3) * 1000;
    return Q(T('Double slit: $\\lambda=' + lam + U('nm') + '$, $d=' + d + U('mm') + '$, $L=' + L + U('m') + '$. Fringe spacing?', 'شقّا يونغ: $\\lambda=' + lam + U('nm') + '$ و $d=' + d + U('mm') + '$ و $L=' + L + U('m') + '$. عرض الهدبة؟', '双缝干涉：$\\lambda=' + lam + U('nm') + '$，$d=' + d + U('mm') + '$，$L=' + L + U('m') + '$，条纹间距？'), num(r2(dx), 'mm'), near(r2(dx), 'mm', r),
      T('$\\Delta x=\\frac{L}{d}\\lambda$ (convert to metres).', '$\\Delta x=\\frac{L}{d}\\lambda$ مع توحيد الوحدات.', '$\\Delta x=\\frac{L}{d}\\lambda$。'), 2); });
  G['c-bond'].push(r => { const L = [['NaCl', 0], ['MgO', 0], ['KBr', 0], ['CaF2', 0], ['HCl', 1], ['H2O', 1], ['NH3', 1], ['HF', 1], ['H2S', 1], ['Cl2', 2], ['N2', 2], ['O2', 2], ['H2', 2], ['CO2', 1]], [f, k] = r.pick(L), nm = [T('ionic bond', 'رابطة أيونية', '离子键'), T('polar covalent bond', 'رابطة تساهمية قطبية', '极性共价键'), T('non‑polar covalent bond', 'رابطة تساهمية غير قطبية', '非极性共价键')];
    return Q(T('Bond type in $' + ce(f) + '$?', 'نوع الرابطة في $' + ce(f) + '$؟', '$' + ce(f) + '$ 中的化学键类型？'), nm[k], nm.filter((_, i) => i !== k).concat([T('metallic bond', 'رابطة فلزية', '金属键')]), T('Metal + non‑metal → ionic; different non‑metals → polar; identical atoms → non‑polar.', 'فلز مع لافلز ← أيونية؛ لافلزان مختلفان ← قطبية؛ ذرتان متماثلتان ← غير قطبية.', '同种非金属原子间为非极性键。'), 1); });
  G['c-bond'].push(r => { const both = ['NaOH', 'Na2O2', 'NH4Cl', 'K2SO4', 'Na2CO3', 'KOH'], one = ['NaCl', 'HCl', 'H2O', 'MgCl2', 'CO2', 'K2S', 'CH4'];
    return Q(T('Which contains both ionic and covalent bonds?', 'أيها يحتوي روابط أيونية وتساهمية معًا؟', '既含离子键又含共价键的是'), ce(r.pick(both)), r.shuf(one).slice(0, 3).map(ce), T('Polyatomic ions (OH⁻, SO₄²⁻, NH₄⁺, O₂²⁻) contain covalent bonds inside an ionic compound.', 'الأيونات متعددة الذرات فيها روابط تساهمية داخل مركب أيوني.', '含原子团的离子化合物。'), 2); });
  G['c-metal'].push(r => { const L = [['2Na + 2H2O -> 2NaOH + ?', 'H2'], ['2Al + 2NaOH + 2H2O -> 2NaAlO2 + ?', '3H2'], ['Fe + CuSO4 -> FeSO4 + ?', 'Cu'], ['2Na2O2 + 2CO2 -> 2Na2CO3 + ?', 'O2'], ['Fe2O3 + 3CO -> 2Fe + ?', '3CO2'], ['2NaHCO3 -> Na2CO3 + H2O + ?', 'CO2'], ['FeCl3 + 3NaOH -> Fe(OH)3 + ?', '3NaCl'], ['2FeCl3 + Fe -> ?', '3FeCl2']], [eq, ans] = r.pick(L), pool = ['H2', 'O2', 'Cu', 'CO2', 'NaCl', 'Fe', 'H2O', 'Cl2'].filter(x => x !== ans.replace(/^\d/, ''));
    return Q(T('Complete: $' + ce(eq) + '$', 'أكمل: $' + ce(eq) + '$', '补全：$' + ce(eq) + '$'), ce(ans), r.shuf(pool).slice(0, 3).map(ce), T('Balance atoms on both sides.', 'وازن الذرات في الطرفين.', '原子守恒。'), 2); });
  G['c-metal'].push(r => { const m = r.pick([2.3, 4.6, 6.9, 9.2]), n = m / 23 / 2, V = r2(n * 22.4);
    return Q(T('$' + m + U('g') + '$ Na reacts fully with water. Volume of $' + ce('H2') + '$ at STP?', '$' + m + U('g') + '$ من Na تتفاعل كليًا مع الماء. حجم $' + ce('H2') + '$ القياسي؟', '$' + m + U('g') + '$ 钠与水完全反应，标况下生成氢气体积？'), num(V, 'L'), near(V, 'L', r), T('$2Na\\to H_2$: $n(H_2)=\\frac{1}{2}n(Na)$.', '$n(H_2)=\\frac{1}{2}n(Na)$.', '$n(H_2)=\\frac{1}{2}n(Na)$。'), 2); });
  G['c-nonmetal'].push(r => { const ok = ['CO2', 'Cl2', 'O2', 'H2', 'SO2', 'HCl', 'N2'], no = ['NH3'], k = r.int(0, 1);
    return Q(T(k ? 'Which gas CANNOT be dried with concentrated $H_2SO_4$?' : 'Which gas can be dried with concentrated $H_2SO_4$?', k ? 'أي غاز لا يمكن تجفيفه بحمض الكبريتيك المركز؟' : 'أي غاز يمكن تجفيفه بحمض الكبريتيك المركز؟', k ? '不能用浓硫酸干燥的气体是' : '能用浓硫酸干燥的气体是'), ce(k ? 'NH3' : r.pick(ok)), k ? r.shuf(ok).slice(0, 3).map(ce) : [ce('NH3'), ce('H2S'), ce('HI')], T('Concentrated $H_2SO_4$ reacts with basic $NH_3$ (and oxidises $H_2S$, HI).', 'الحمض المركز يتفاعل مع $NH_3$ القاعدي ويؤكسد $H_2S$ و HI.', '浓硫酸不能干燥碱性和还原性气体。'), 2); });
  G['c-nonmetal'].push(r => { const n = r.pick([0.1, 0.2, 0.5, 1]), V = r2(n * 22.4);
    return Q(T('$' + ce('MnO2 + 4HCl(conc) -> MnCl2 + Cl2 + 2H2O') + '$. $' + n + U('mol') + '$ $' + ce('MnO2') + '$ reacts fully. Volume of $' + ce('Cl2') + '$ at STP?', 'في $' + ce('MnO2 + 4HCl -> MnCl2 + Cl2 + 2H2O') + '$ تفاعل $' + n + U('mol') + '$ من $' + ce('MnO2') + '$. حجم $' + ce('Cl2') + '$ القياسي؟', '$' + n + U('mol') + '$ $' + ce('MnO2') + '$ 与浓盐酸完全反应，标况下 $' + ce('Cl2') + '$ 体积？'), num(V, 'L'), near(V, 'L', r), T('Ratio $MnO_2:Cl_2=1:1$.', 'النسبة $MnO_2:Cl_2=1:1$.', '1:1。'), 2); });
  G['c-func'].push(r => { const c = r.pick([0.1, 0.2, 0.5, 1]), V = r.pick([10, 20, 25, 50, 100]), m = r2(c * V / 1000 * 60);
    return Q(T('How many grams of $' + ce('CH3COOH') + '$ neutralise $' + V + U('mL') + '$ of $' + c + U('mol/L') + '$ NaOH?', 'كم جرامًا من $' + ce('CH3COOH') + '$ تعادل $' + V + U('mL') + '$ من NaOH تركيزه $' + c + U('mol/L') + '$؟', '中和 $' + V + U('mL') + '$ $' + c + U('mol/L') + '$ NaOH 需乙酸多少克？'), num(m, 'g'), near(m, 'g', r), T('1:1; $n=cV$, $m=60n$.', 'النسبة ١:١، $n=cV$ و $m=60n$.', '$n=cV$，$m=60n$。'), 2); });
  G['c-func'].push(r => { const L = [['CH3COOC2H5', 'CH3COOH', 'C2H5OH'], ['HCOOCH3', 'HCOOH', 'CH3OH'], ['CH3COOCH3', 'CH3COOH', 'CH3OH']], [e, a, al] = r.pick(L), w = r.int(0, 1);
    return Q(T('Acidic hydrolysis of $' + ce(e) + '$ gives the ' + (w ? 'alcohol' : 'acid') + ':', 'التحلل المائي الحمضي لـ $' + ce(e) + '$ يعطي ' + (w ? 'الكحول' : 'الحمض') + ':', '$' + ce(e) + '$ 酸性水解得到的' + (w ? '醇' : '酸') + '是'), ce(w ? al : a), [ce(w ? a : al), ce('C2H6'), ce('CH3CHO')], T('Ester + water ⇌ acid + alcohol.', 'إستر + ماء ⇌ حمض + كحول.', '酯水解生成酸和醇。'), 1); });
  G['c-ionic'].push(r => { const [f, k] = r.pick([['NaCl', 1], ['CaCl2', 2], ['AlCl3', 3], ['MgCl2', 2]]), c = r.pick([0.1, 0.2, 0.5, 1]), V = r.pick([50, 100, 200, 500]), n = r2(c * V / 1000 * k);
    return Q(T('Moles of $' + ce('Cl^-') + '$ in $' + V + U('mL') + '$ of $' + c + U('mol/L') + '$ $' + ce(f) + '$?', 'مولات $' + ce('Cl^-') + '$ في $' + V + U('mL') + '$ من $' + ce(f) + '$ تركيزه $' + c + U('mol/L') + '$؟', '$' + V + U('mL') + '$ $' + c + U('mol/L') + '$ $' + ce(f) + '$ 中 Cl⁻ 的物质的量？'), num(n, 'mol'), near(n, 'mol', r), T('$n(Cl^-)=' + k + '\\times cV$.', '$n(Cl^-)=' + k + '\\times cV$.', '$n=' + k + 'cV$。'), 2); });
  G['c-matter'].push(r => { const chem = [T('iron rusting', 'صدأ الحديد', '铁生锈'), T('burning paper', 'احتراق الورق', '纸张燃烧'), T('milk turning sour', 'تخثّر الحليب', '牛奶变酸'), T('food digestion', 'هضم الطعام', '食物消化')], phys = [T('ice melting', 'انصهار الجليد', '冰融化'), T('dissolving sugar', 'ذوبان السكر', '蔗糖溶解'), T('cutting wood', 'قطع الخشب', '木头被锯开'), T('water evaporating', 'تبخر الماء', '水蒸发'), T('a flame test', 'اختبار اللهب', '焰色反应')], k = r.int(0, 1);
    return Q(T('Which is a ' + (k ? 'chemical' : 'physical') + ' change?', 'أيها تغير ' + (k ? 'كيميائي' : 'فيزيائي') + '؟', '下列属于' + (k ? '化学' : '物理') + '变化的是'), r.pick(k ? chem : phys), r.shuf(k ? phys : chem).slice(0, 3), T('A chemical change makes new substances.', 'التغير الكيميائي ينتج مواد جديدة.', '化学变化有新物质生成。'), 1); });
  (function () {
    const subj = [['我', 'I', 'أنا'], ['他', 'he', 'هو'], ['她', 'she', 'هي'], ['我们', 'we', 'نحن'], ['小王', 'Xiao Wang', 'شياو وانغ']];
    const P = [['虽然', '但是', '天气很冷', '还是去跑步了', 'concession'], ['因为', '所以', '下雨了', '没有去公园', 'cause'], ['只要', '就', '每天练习', '能说好汉语', 'condition'], ['不但', '而且', '会说汉语', '会写汉字', 'progression'], ['如果', '就', '明天有时间', '去看电影', 'hypothesis'], ['即使', '也', '工作很忙', '坚持学习', 'concession']];
    G['z-order'].push(r => { const s = r.pick(subj), p = r.pick(P), others = r.shuf(P.filter(x => x[0] !== p[0])).slice(0, 3).map(x => x[0] + '…' + x[1]);
      return ZQ('____' + s[0] + p[2] + '，' + s[0] + '____' + p[3] + '。', 'Choose the connective pair.', 'اختر زوج أدوات الربط.', p[0] + '…' + p[1], others, T(p[0] + '…' + p[1] + ' expresses ' + p[4] + '.', p[0] + '…' + p[1] + ' يعبّر عن علاقة ' + { concession: 'التنازل', cause: 'السببية', condition: 'الشرط', progression: 'التدرج', hypothesis: 'الافتراض' }[p[4]] + '.', '“' + p[0] + '……' + p[1] + '”表示' + { concession: '让步', cause: '因果', condition: '条件', progression: '递进', hypothesis: '假设' }[p[4]] + '关系。'), 2); });
  })();
  /* ---------- assemble ---------- */
  function finalize(lid, s, k, raw) {
    const r = RNG(hash(lid + ':opt:' + k));
    const seen = new Set(), wrong = [];
    const key = x => JSON.stringify(x);
    seen.add(key(raw.right));
    (raw.wrong || []).forEach(w => { if (w != null && !seen.has(key(w)) && wrong.length < 3) { seen.add(key(w)); wrong.push(w); } });
    if (wrong.length < 3) return null;
    const opts = r.shuf([raw.right].concat(wrong));
    const a = opts.findIndex(x => key(x) === key(raw.right));
    const wrapOpt = x => s === 'chinese' ? x : opt(x);
    return { id: 'T-' + lid + '-' + String(k + 1).padStart(3, '0'), s, l: lid, d: raw.d, src: { k: 'trial' }, q: raw.stem, o: opts.map(wrapOpt), a, e: raw.expl };
  }

  function build() {
    const out = [];
    const CUR = window.CURRICULUM, BANK = window.BANK || [];
    CUR.subjects.forEach(sub => {
      const lessons = sub.units.flatMap(u => u.lessons).map(l => l.id).filter(id => G[id]);
      const have = BANK.filter(q => q.s === sub.id).length;
      let need = Math.max(0, TARGET[sub.id] - have);
      // weight lessons inversely to how many real questions they already have
      const realBy = {}; BANK.forEach(q => { if (q.s === sub.id) realBy[q.l] = (realBy[q.l] || 0) + 1; });
      const base = Math.floor(need / lessons.length); let extra = need - base * lessons.length;
      const order = lessons.slice().sort((a, b) => (realBy[a] || 0) - (realBy[b] || 0));
      const quota = {}; order.forEach(id => { quota[id] = base + (extra > 0 ? 1 : 0); if (extra > 0) extra--; });
      const madeBy = {}, triesBy = {}, kBy = {};
      const fill = (id, upto) => {
        const gens = G[id], made = madeBy[id] = madeBy[id] || new Set(); let k = kBy[id] || 0, tries = triesBy[id] || 0; const stop = tries + Math.max(40, (upto - made.size) * 40);
        while (made.size < upto && tries < stop) {
          const r = RNG(hash(id + ':' + tries)); const g = gens[tries % gens.length]; tries++;
          let raw; try { raw = g(r); } catch (e) { continue; }
          const sig = JSON.stringify(raw.stem); if (made.has(sig)) continue;
          const q = finalize(id, sub.id, k, raw); if (!q) continue;
          if (raw.zhstem && sub.id === 'chinese') q.q = { zh: raw.stem.zh, en: raw.stem.en, ar: raw.stem.ar };
          made.add(sig); out.push(q); k++;
        }
        kBy[id] = k; triesBy[id] = tries; return made.size;
      };
      lessons.forEach(id => fill(id, quota[id]));
      // redistribute any shortfall to lessons whose generators have room
      let short = need - lessons.reduce((a, id) => a + madeBy[id].size, 0), guard = 0;
      while (short > 0 && guard++ < 50) {
        for (const id of lessons) { if (short <= 0) break; const before = madeBy[id].size; if (fill(id, before + 1) > before) short--; }
      }
    });
    return out;
  }
  window.QGEN = { build, TARGET };
})();
