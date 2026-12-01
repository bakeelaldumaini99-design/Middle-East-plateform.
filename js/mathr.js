/* =====================================================================
   MathR — a tiny trilingual math renderer
   Writes math once ($...$ in TeX‑lite) and renders it:
     • en / zh : left‑to‑right, Latin symbols
     • ar      : right‑to‑left, Arabic symbols (س ، ص ، جا ، جتا …),
                 mirrored radical, Eastern‑Arabic digits (optional)
   Middle East Educational Platform — CSCA Academy
   ===================================================================== */
(function (global) {
  'use strict';

  /* ---------- Arabic symbol maps (per context) ---------- */
  const AR_BASE = {
    x: 'س', y: 'ص', z: 'ع', a: 'أ', b: 'ب', c: 'جـ', d: 'ء', k: 'ك', m: 'م', n: 'ن',
    r: 'ر', f: 'د', g: 'هـ', h: 'ل', t: 'ت', p: 'ل', q: 'ك', i: 'ت', j: 'ي', l: 'ل', u: 'ع', v: 'ع', w: 'و', s: 'ف', e: 'هـ',
    A: 'أ', B: 'ب', C: 'جـ', D: 'د', E: 'هـ', F: 'و', G: 'ز', H: 'ح', M: 'م', N: 'ن', O: 'و', P: 'ل',
    Q: 'ك', R: 'ر', S: 'جـ', T: 'ت', K: 'ك', L: 'ل', I: 'ي', U: 'ع', V: 'ع', W: 'و', X: 'س', Y: 'ص', Z: 'ع'
  };
  // Physics — common Arabic school notation
  const AR_PHYS = Object.assign({}, AR_BASE, {
    v: 'ع', u: 'ع', t: 'ز', a: 'ت', m: 'ك', F: 'ق', g: 'جـ', s: 'ف', d: 'ف', h: 'ف', x: 'س',
    E: 'طا', W: 'شغ', P: 'ض', V: 'حـ', T: 'د', n: 'ن', R: 'ر', k: 'ك', f: 'ت', N: 'ن', p: 'خ',
    I: 'ت', q: 'ش', Q: 'كح', r: 'نق', l: 'ل', L: 'ل', c: 'س', i: 'ز', h0: 'هـ', K: 'طح', U: 'جـ', B: 'غ', A: 'م', C: 'س', e: 'هـ', w: 'ω'
  });
  const AR_ELEC = Object.assign({}, AR_PHYS, { V: 'جـ', U: 'جـ', I: 'ت', R: 'م', P: 'قد', E: 'ق', C: 'س', q: 'ش', Q: 'ش', B: 'غ', t: 'ز' });
  const AR_THERMO = Object.assign({}, AR_PHYS, { t: 'ت', P: 'ض', p: 'ض', V: 'حـ', T: 'د', n: 'ن', R: 'ر', Q: 'كح', W: 'شغ', U: 'طد', N: 'ن' });
  const AR_OPTICS = Object.assign({}, AR_PHYS, { f: 'ع', u: 'س', v: 'ص', n: 'ن', c: 'c', d: 'ف', L: 'ل', h: 'هـ', E: 'طا', W: 'شغ', K: 'طح', U: 'جـ', e: 'ش' });
  const AR_CHEM = {}; // chemistry formulas stay Latin (international convention in Arabic textbooks)

  const MAPS = { math: AR_BASE, phys: AR_PHYS, elec: AR_ELEC, thermo: AR_THERMO, optics: AR_OPTICS, chem: AR_CHEM, none: {} };

  const AR_FN = { sin: 'جا', cos: 'جتا', tan: 'ظا', cot: 'ظتا', sec: 'قا', csc: 'قتا', log: 'لو', lg: 'لو', ln: 'لوهـ', lim: 'نها', max: 'عظمى', min: 'صغرى', arcsin: 'جا⁻¹', arccos: 'جتا⁻¹', arctan: 'ظا⁻¹', exp: 'هـ', det: 'محدد' };
  const ZH_FN = {};

  const UNITS_AR = {
    'm': 'م', 's': 'ث', 'kg': 'كجم', 'g': 'جم', 'N': 'نيوتن', 'J': 'جول', 'W': 'واط', 'Pa': 'باسكال', 'K': 'كلفن',
    'V': 'فولت', 'A': 'أمبير', 'Ω': 'أوم', 'Hz': 'هرتز', 'C': 'كولوم', 'eV': 'إلكترون فولت', 'km': 'كم', 'cm': 'سم',
    'mm': 'مم', 'nm': 'نانومتر', 'h': 'ساعة', 'min': 'دقيقة', 'L': 'لتر', 'mL': 'مل', 'mol': 'مول', 'T': 'تسلا', 'F': 'فاراد',
    'kW': 'كيلوواط', 'kJ': 'كيلوجول', 'atm': 'ض.ج', 'rad': 'راديان', 'μm': 'ميكرومتر', 'MeV': 'ميغا إلكترون فولت', 'kPa': 'كيلوباسكال',
    'u': 'و.ك.ذ', 'Wb': 'ويبر', 'H': 'هنري', 'mA': 'مللي أمبير', 'μF': 'ميكروفاراد', '°C': '°س', 'kWh': 'ك.واط.ساعة', 'cal': 'سعر'
  };
  const UNITS_ZH = {};

  const GREEK = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π',
    rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', varphi: 'φ', omega: 'ω', Omega: 'Ω', eta: 'η', nu: 'ν', omega0: 'ω'
  };
  const AR_GREEK = { pi: 'ط', theta: 'هـ', Delta: 'Δ', Sigma: 'مج', lambda: 'λ', omega: 'ω', alpha: 'α', beta: 'β', rho: 'ρ', mu: 'μ', nu: 'ν', Omega: 'Ω' };

  const OPS = {
    le: '≤', ge: '≥', ne: '≠', neq: '≠', approx: '≈', pm: '±', mp: '∓', times: '×', cdot: '·', div: '÷', infty: '∞',
    in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅',
    to: '→', rightarrow: '→', Rightarrow: '⇒', Leftrightarrow: '⇔', leftrightarrow: '↔', iff: '⇔', perp: '⊥', parallel: '∥',
    angle: '∠', triangle: '△', deg: '°', circ: '°', forall: '∀', exists: '∃', therefore: '∴', because: '∵', sim: '∼',
    equiv: '≡', cong: '≅', propto: '∝', partial: '∂', nabla: '∇', ldots: '…', cdots: '⋯', dots: '…', quad: ' ', ',': ' ',
    rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓', degree: '°', prime: '′', vert: '|', mid: '|', lbrace: '{', rbrace: '}',
    neg: '¬', land: '∧', lor: '∨', sum: '∑', prod: '∏', complement: '∁', int: '∫', star: '*', bullet: '•', square: '□', ell: 'ℓ', hbar: 'ħ', R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ'
  };
  const AR_SETS = { R: 'ح', N: 'ط', Z: 'ص', Q: 'ن', C: 'ك' };
  const FN_NAMES = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'lg', 'ln', 'lim', 'max', 'min', 'arcsin', 'arccos', 'arctan', 'exp', 'det'];

  const EA_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toEA = s => s.replace(/[0-9]/g, d => EA_DIGITS[+d]).replace(/\./g, '٫');

  const RAW_CMDS = ['text', 'mathrm', 'u', 'unit', 'ce', 'chem', 'mathbb'];
  const TEXT_AR = { 'or': 'أو', 'and': 'و', 'if': 'إذا', 'for': 'لكل', 'where': 'حيث', 'otherwise': 'غير ذلك' };
  const TEXT_ZH = { 'or': '或', 'and': '且', 'if': '若', 'for': '对', 'where': '其中', 'otherwise': '否则' };
  /* ---------- tokenizer ---------- */
  function tokenize(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') {
        let j = i + 1;
        if (/[a-zA-Z]/.test(src[j] || '')) { while (j < src.length && /[a-zA-Z]/.test(src[j])) j++; }
        else j++;
        const name = src.slice(i + 1, j);
        if (RAW_CMDS.includes(name) && src[j] === '{') {
          let depth = 1, k = j + 1;
          while (k < src.length && depth) { if (src[k] === '{') depth++; else if (src[k] === '}') depth--; k++; }
          t.push({ k: 'cmd', v: name, raw: src.slice(j + 1, k - 1) }); i = k; continue;
        }
        t.push({ k: 'cmd', v: name }); i = j; continue;
      }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++;
        t.push({ k: 'num', v: src.slice(i, j) }); i = j; continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        // function names written without backslash (sin, cos, log, lg, ln, lim)
        const rest = src.slice(i);
        const fn = FN_NAMES.slice().sort((a, b) => b.length - a.length).find(f => rest.startsWith(f) && !/[a-zA-Z]/.test(rest[f.length] || ''));
        if (fn) { t.push({ k: 'fn', v: fn }); i += fn.length; continue; }
        t.push({ k: 'var', v: ch }); i++; continue;
      }
      if (ch === ' ') { i++; continue; }
      if (ch === '{') { t.push({ k: 'lb' }); i++; continue; }
      if (ch === '}') { t.push({ k: 'rb' }); i++; continue; }
      if (ch === '^') { t.push({ k: 'sup' }); i++; continue; }
      if (ch === '_') { t.push({ k: 'sub' }); i++; continue; }
      if (src.startsWith('<=', i)) { t.push({ k: 'op', v: '≤' }); i += 2; continue; }
      if (src.startsWith('>=', i)) { t.push({ k: 'op', v: '≥' }); i += 2; continue; }
      if (src.startsWith('!=', i)) { t.push({ k: 'op', v: '≠' }); i += 2; continue; }
      if (src.startsWith('->', i)) { t.push({ k: 'op', v: '→' }); i += 2; continue; }
      if (src.startsWith('<=>', i)) { t.push({ k: 'op', v: '⇔' }); i += 3; continue; }
      t.push({ k: 'ch', v: ch }); i++;
    }
    return t;
  }

  /* ---------- parser → tree ---------- */
  function parse(tokens) {
    let p = 0;
    function group() {
      // parse one "atom" argument: {...} or single token
      if (p >= tokens.length) return { k: 'seq', c: [] };
      if (tokens[p].k === 'lb') {
        p++; const s = seq(true); if (tokens[p] && tokens[p].k === 'rb') p++; return s;
      }
      return { k: 'seq', c: [atom()] };
    }
    function atom() {
      const tk = tokens[p++];
      if (!tk) return { k: 'txt', v: '' };
      if (tk.k === 'cmd') {
        const v = tk.v;
        if (v === 'frac' || v === 'dfrac' || v === 'tfrac') { const n = group(); const d = group(); return { k: 'frac', n, d }; }
        if (v === 'sqrt') {
          let idx = null;
          if (tokens[p] && tokens[p].k === 'ch' && tokens[p].v === '[') {
            p++; const c = []; while (p < tokens.length && !(tokens[p].k === 'ch' && tokens[p].v === ']')) c.push(atom()); p++; idx = { k: 'seq', c };
          }
          return { k: 'sqrt', x: group(), idx };
        }
        if (v === 'vec' || v === 'overrightarrow') return { k: 'vec', x: group() };
        if (v === 'overline' || v === 'bar') return { k: 'bar', x: group() };
        const raw = tk.raw != null ? tk.raw : null;
        if (v === 'text' || v === 'mathrm') return { k: 'text', v: raw != null ? raw : rawGroup() };
        if (v === 'u' || v === 'unit') return { k: 'unit', v: raw != null ? raw : rawGroup() };
        if (v === 'ce' || v === 'chem') return { k: 'chem', v: raw != null ? raw : rawGroup() };
        if (v === 'abs') return { k: 'abs', x: group() };
        if (v === 'left' || v === 'right') return { k: 'txt', v: '' };
        if (v === 'mathbb') return { k: 'set', v: raw != null ? raw : rawGroup() };
        if (v === 'begin' || v === 'end') { rawGroup(); return { k: 'txt', v: '' }; }
        if (v === 'cases') return { k: 'txt', v: '' };
        if (FN_NAMES.includes(v)) return { k: 'fn', v };
        if (GREEK[v]) return { k: 'greek', v };
        if (OPS[v] !== undefined) return ['R', 'N', 'Z', 'Q', 'C'].includes(v) ? { k: 'set', v } : { k: 'op', v: OPS[v] };
        if (v === '{' || v === '}' || v === '%' || v === '$' || v === '#' || v === '&') return { k: 'op', v };
        if (v === '\\') return { k: 'br' };
        return { k: 'txt', v };
      }
      if (tk.k === 'lb') { p--; return group(); }
      if (tk.k === 'num') return { k: 'num', v: tk.v };
      if (tk.k === 'var') return { k: 'var', v: tk.v };
      if (tk.k === 'fn') return { k: 'fn', v: tk.v };
      if (tk.k === 'op') return { k: 'op', v: tk.v };
      if (tk.k === 'ch') {
        const v = tk.v;
        if (v === '*') return { k: 'op', v: '×' };
        if (v === '-') return { k: 'op', v: '−' };
        if ('+=<>±×÷'.includes(v)) return { k: 'op', v };
        if (v === ',') return { k: 'comma' };
        if (v === "'") return { k: 'txt', v: '′' };
        if ('()[]|'.includes(v)) return { k: 'paren', v };
        return { k: 'txt', v };
      }
      return { k: 'txt', v: '' };
    }
    function rawGroup() {
      if (!tokens[p] || tokens[p].k !== 'lb') return '';
      p++; let depth = 1, out = '';
      while (p < tokens.length && depth > 0) {
        const tk = tokens[p++];
        if (tk.k === 'lb') { depth++; out += '{'; continue; }
        if (tk.k === 'rb') { depth--; if (depth) out += '}'; continue; }
        if (tk.k === 'sup') { out += '^'; continue; }
        if (tk.k === 'sub') { out += '_'; continue; }
        if (tk.k === 'cmd') { out += (GREEK[tk.v] || OPS[tk.v] || tk.v); continue; }
        out += tk.v;
      }
      return out;
    }
    function seq(inGroup) {
      const c = [];
      while (p < tokens.length) {
        const tk = tokens[p];
        if (tk.k === 'rb') { if (inGroup) break; p++; continue; }
        if (tk.k === 'sup' || tk.k === 'sub') {
          p++; const g = group(); const base = c.pop() || { k: 'txt', v: '' };
          if (tk.k === 'sup') {
            if (base.k === 'subsup' || base.k === 'subn') c.push({ k: 'subsup', b: base.b, sub: base.sub, sup: g });
            else c.push({ k: 'supn', b: base, sup: g });
          } else {
            if (base.k === 'supn') c.push({ k: 'subsup', b: base.b, sub: g, sup: base.sup });
            else c.push({ k: 'subn', b: base, sub: g });
          }
          continue;
        }
        c.push(atom());
      }
      return { k: 'seq', c };
    }
    return seq(false);
  }

  /* ---------- render ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function chemHTML(s, lang) {
    // H2O -> H₂O ; Fe^3+ ; arrows
    let out = esc(s)
      .replace(/<=>|&lt;=&gt;/g, ' ⇌ ').replace(/-&gt;|->/g, ' → ')
      .replace(/\^\{?([0-9]*[+\-−])\}?/g, '<sup>$1</sup>')
      .replace(/([A-Za-z\)\]])([0-9]+)/g, '$1<sub>$2</sub>');
    return '<span class="m-chem" dir="ltr">' + out + '</span>';
  }

  function render(tree, o) {
    const ar = o.lang === 'ar';
    const map = ar ? (MAPS[o.ctx] || AR_BASE) : null;
    const ea = ar && o.digits === 'ea';
    const num = v => ea ? toEA(v) : v;
    function r(n, inSub) {
      switch (n.k) {
        case 'seq': {
          // runs of 3+ Latin letters are words (e.g. v_{forward}, n_{glass}) — keep them as one LTR word
          let out = '', i = 0; const c = n.c;
          while (i < c.length) {
            let j = i; while (j < c.length && c[j].k === 'var') j++;
            if (j - i >= (inSub ? 3 : 4)) { out += '<span class="m-t" dir="ltr">' + c.slice(i, j).map(x => x.v).join('') + '</span>'; i = j; continue; }
            out += r(c[i], inSub); i++;
          }
          return out;
        }
        case 'num': return '<span class="m-n">' + num(n.v) + '</span>';
        case 'var': {
          if (ar && map[n.v] && !(inSub && /[A-Z]/.test(n.v))) return '<span class="m-v ar">' + map[n.v] + '</span>';
          return '<span class="m-v">' + esc(n.v) + '</span>';
        }
        case 'greek': {
          if (ar && o.ctx === 'math' && AR_GREEK[n.v] && (n.v === 'pi' || n.v === 'theta')) return '<span class="m-v ar">' + AR_GREEK[n.v] + '</span>';
          return '<span class="m-g">' + GREEK[n.v] + '</span>';
        }
        case 'fn': return '<span class="m-f">' + (ar ? (AR_FN[n.v] || n.v) : n.v) + '</span>';
        case 'op': return '<span class="m-o">' + esc(n.v) + '</span>';
        case 'comma': return '<span class="m-c">' + (ar ? '،' : ',') + '</span>';
        case 'paren': return '<span class="m-p">' + esc(n.v) + '</span>';
        case 'txt': return n.v ? '<span class="m-t">' + esc(n.v) + '</span>' : '';
        case 'text': {
          let s = n.v;
          const dict = o.lang === 'ar' ? TEXT_AR : o.lang === 'zh' ? TEXT_ZH : null;
          if (dict) s = s.replace(/[A-Za-z]+/g, w => dict[w] || w);
          return '<span class="m-t' + (o.lang === 'ar' ? ' ar' : '') + '"> ' + esc(s.trim()) + ' </span>';
        }
        case 'set': return '<span class="m-set">' + (ar && AR_SETS[n.v] ? AR_SETS[n.v] : (OPS[n.v] || n.v)) + '</span>';
        case 'br': return '<span class="m-br"></span>';
        case 'unit': {
          let u = n.v;
          if (ar) {
            const parts = u.split(/([\/·*^0-9\-−⁻²³ ]+)/);
            u = parts.map(s => UNITS_AR[s] !== undefined ? UNITS_AR[s] : s).join('');
            u = u.replace(/\^-?([0-9])/g, (m, d) => '<sup>' + (m.includes('-') ? '−' : '') + num(d) + '</sup>');
            return '<span class="m-u ar">' + u.replace(/\*/g, '·') + '</span>';
          }
          u = esc(u).replace(/\^(-?[0-9])/g, (m, d) => '<sup>' + d.replace('-', '−') + '</sup>').replace(/\*/g, '·');
          return '<span class="m-u">' + u + '</span>';
        }
        case 'chem': return chemHTML(n.v, o.lang);
        case 'frac': return '<span class="m-frac"><span class="m-num">' + r(n.n) + '</span><span class="m-den">' + r(n.d) + '</span></span>';
        case 'sqrt': return '<span class="m-sqrt">' + (n.idx ? '<span class="m-idx">' + r(n.idx) + '</span>' : '') + '<span class="m-rad">√</span><span class="m-rc">' + r(n.x) + '</span></span>';
        case 'vec': return '<span class="m-vec"><span class="m-arrow">' + (ar ? '←' : '→') + '</span><span>' + r(n.x) + '</span></span>';
        case 'bar': return '<span class="m-bar">' + r(n.x) + '</span>';
        case 'abs': return '<span class="m-p">|</span>' + r(n.x) + '<span class="m-p">|</span>';
        case 'supn': return '<span class="m-ss">' + r(n.b) + '<sup class="m-sup">' + r(n.sup) + '</sup></span>';
        case 'subn': return '<span class="m-ss">' + r(n.b) + '<sub class="m-sub">' + r(n.sub, true) + '</sub></span>';
        case 'subsup': return '<span class="m-ss">' + r(n.b) + '<span class="m-sts"><sup class="m-sup">' + r(n.sup) + '</sup><sub class="m-sub">' + r(n.sub, true) + '</sub></span></span>';
      }
      return '';
    }
    return r(tree);
  }

  function renderMath(src, o) {
    o = o || {};
    const html = render(parse(tokenize(src)), o);
    return '<span class="m" dir="' + (o.lang === 'ar' ? 'rtl' : 'ltr') + '">' + html + '</span>';
  }

  /* Renders a string containing $math$ segments and **bold** */
  function renderText(str, o) {
    if (str == null) return '';
    o = o || {};
    const parts = String(str).split(/(\$[^$]+\$)/g);
    return parts.map(seg => {
      if (seg.length > 1 && seg[0] === '$' && seg[seg.length - 1] === '$') return renderMath(seg.slice(1, -1), o);
      let s = esc(seg).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
      if (o.lang === 'ar' && o.digits === 'ea') s = s.replace(/(^|[^A-Za-z#&])([0-9]+(?:\.[0-9]+)?)/g, (m, a, d) => a + toEA(d));
      return s;
    }).join('');
  }

  global.MathR = { renderMath, renderText, toEA, MAPS, UNITS_AR };
})(window);
