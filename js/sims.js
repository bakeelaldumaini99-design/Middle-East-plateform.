/* ==========================================================================
   Interactive labs — canvas/SVG simulations for every lesson.
   Each SIMS[id].mount(el, api) builds the lab and returns a cleanup function.
   api: { lang, t, R(text, ctx), N(number), L(obj) }
   ========================================================================== */
(function () {
  const S = window.SIMS = {};
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888';
  const tr = (api, ar, en, zh) => api.lang === 'ar' ? ar : api.lang === 'zh' ? (zh || en) : en;
  const fx = (n, d) => { const s = (+n).toFixed(d == null ? 2 : d); return s.replace(/\.?0+$/, '') || '0'; };

  /* generic lab: sliders + canvas + live output */
  function lab(el, api, o) {
    el.innerHTML = '<div class="sim"><div class="sim-h"><span class="dot"></span>' + o.title + '</div><div class="sim-body"><div class="sim-stage"><canvas width="' + (o.w || 640) + '" height="' + (o.h || 380) + '"></canvas></div><div class="sim-ctrl"></div></div></div>';
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), ctrl = el.querySelector('.sim-ctrl');
    const v = {};
    (o.ctrls || []).forEach(c => {
      if (c.type === 'select') {
        const lb = document.createElement('label'); lb.innerHTML = c.label + '<select>' + c.opts.map((x, i) => '<option value="' + i + '">' + x + '</option>').join('') + '</select>';
        ctrl.appendChild(lb); v[c.id] = c.val || 0; lb.querySelector('select').value = v[c.id];
        lb.querySelector('select').onchange = e => { v[c.id] = +e.target.value; if (!o.anim) draw(); }; return;
      }
      if (c.type === 'button') {
        const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = c.label; b.onclick = () => { c.on(v); if (!o.anim) draw(); }; ctrl.appendChild(b); return;
      }
      const lb = document.createElement('label');
      lb.innerHTML = '<span>' + c.label + ' = <span class="v"></span></span><input type="range" min="' + c.min + '" max="' + c.max + '" step="' + (c.step || 1) + '" value="' + c.val + '">';
      ctrl.appendChild(lb); v[c.id] = +c.val;
      const out = lb.querySelector('.v'), inp = lb.querySelector('input');
      const show = () => { out.textContent = api.N(fx(v[c.id], c.dp)) + (c.unit || ''); };
      show(); inp.oninput = () => { v[c.id] = +inp.value; show(); if (!o.anim) draw(); };
    });
    const outBox = document.createElement('div'); outBox.className = 'out'; ctrl.appendChild(outBox);
    let t0 = performance.now(), raf = null, stopped = false;
    function draw() {
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = css('--card'); ctx.fillRect(0, 0, W, H);
      const t = (performance.now() - t0) / 1000;
      o.draw(ctx, v, t, W, H);
      if (o.out) outBox.innerHTML = o.out(v, t);
    }
    function loop() { if (stopped) return; draw(); raf = requestAnimationFrame(loop); }
    v._reset = () => { t0 = performance.now(); };
    if (o.anim) loop(); else draw();
    if (o.click) cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); o.click(v, (e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height); if (!o.anim) draw(); });
    return () => { stopped = true; if (raf) cancelAnimationFrame(raf); };
  }
  /* drawing helpers */
  function grid(ctx, W, H, ox, oy, sc, opts) {
    opts = opts || {};
    ctx.strokeStyle = css('--line'); ctx.lineWidth = 1;
    for (let x = ox % sc; x < W; x += sc) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = oy % sc; y < H; y += sc) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = css('--ink'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
    if (opts.labels !== false) { ctx.fillStyle = css('--muted'); ctx.font = '11px Manrope,sans-serif'; for (let i = -10; i <= 10; i++) { if (!i) continue; const x = ox + i * sc; if (x > 0 && x < W) ctx.fillText(i, x - 3, oy + 13); const y = oy - i * sc; if (y > 0 && y < H) ctx.fillText(i, ox + 4, y + 4); } }
  }
  function plot(ctx, f, ox, oy, sc, W, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 3; ctx.beginPath(); let pen = false;
    for (let px = 0; px <= W; px += 1) { const x = (px - ox) / sc, y = f(x); if (!isFinite(y) || Math.abs(y) > 50) { pen = false; continue; } const py = oy - y * sc; if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py); }
    ctx.stroke();
  }
  function arrow(ctx, x1, y1, x2, y2, color, lw, label) {
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw || 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1), h = 11;
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)); ctx.lineTo(x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
    if (label) { ctx.font = 'bold 14px Manrope,sans-serif'; ctx.fillText(label, x2 + 6, y2 - 6); }
  }
  const C = { red: '#b0263a', blue: '#2f5fb3', gold: '#c9a24a', green: '#0f8a7a', violet: '#7a3fc4', orange: '#d9822b' };
  const txt = (ctx, s, x, y, color, size, align) => { ctx.fillStyle = color || css('--ink'); ctx.font = (size || 14) + 'px "IBM Plex Sans Arabic",Manrope,"Noto Sans SC",sans-serif'; ctx.textAlign = align || 'left'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };

  /* ============================ MATH ============================ */
  S.venn = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'مخطط فن: الاتحاد والتقاطع والمكمّلة', 'Venn diagram: union, intersection, complement', '韦恩图：并、交、补'),
    ctrls: [{ id: 'op', type: 'select', label: tr(api, 'العملية', 'Operation', '运算'), opts: ['A ∪ B', 'A ∩ B', 'A − B', 'B − A', "A' (∁A)", "(A ∪ B)'"] }, { id: 'd', label: tr(api, 'التداخل', 'Overlap', '重叠'), min: 40, max: 200, val: 120 }],
    draw(ctx, v, t, W, H) {
      const r = 110, cx = W / 2, cy = H / 2, ax = cx - v.d / 2, bx = cx + v.d / 2;
      const inA = (x, y) => (x - ax) ** 2 + (y - cy) ** 2 < r * r, inB = (x, y) => (x - bx) ** 2 + (y - cy) ** 2 < r * r;
      const f = [(a, b) => a || b, (a, b) => a && b, (a, b) => a && !b, (a, b) => b && !a, a => !a, (a, b) => !(a || b)][v.op];
      const img = ctx.getImageData(0, 0, W, H), col = [176, 38, 58];
      for (let y = 20; y < H - 20; y += 2) for (let x = 20; x < W - 20; x += 2) if (f(inA(x, y), inB(x, y))) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const i = ((y + dy) * W + x + dx) * 4; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 90; }
      ctx.putImageData(img, 0, 0);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.beginPath(); ctx.arc(ax, cy, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(bx, cy, r, 0, 7); ctx.stroke();
      txt(ctx, 'A', ax - r * 0.6, cy - r * 0.6, C.blue, 22); txt(ctx, 'B', bx + r * 0.5, cy - r * 0.6, C.green, 22); txt(ctx, 'U', 30, 44, css('--muted'), 18);
    },
    out: v => api.R(['$A\\cup B$: ' + tr(api, 'ما في A أو B', 'in A or B', '属于A或B'), '$A\\cap B$: ' + tr(api, 'المشترك', 'in both', '公共部分'), tr(api, 'في A وليس في B', 'in A, not B', '属于A不属于B'), tr(api, 'في B وليس في A', 'in B, not A', '属于B不属于A'), tr(api, 'كل ما ليس في A', 'everything not in A', '不属于A'), tr(api, 'ليس في أي منهما', 'in neither', '都不属于')][v.op])
  }) };

  S.numberline = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حل المتباينة التربيعية بالرسم', 'Solve a quadratic inequality graphically', '图解一元二次不等式'), h: 360,
    ctrls: [{ id: 'r1', label: 'x₁', min: -6, max: 6, step: 0.5, val: -2 }, { id: 'r2', label: 'x₂', min: -6, max: 6, step: 0.5, val: 3 }, { id: 's', type: 'select', label: tr(api, 'الإشارة', 'Sign', '符号'), opts: ['> 0', '< 0', '≥ 0', '≤ 0'] }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = W / 2, oy = 150; grid(ctx, W, 260, ox, oy, sc);
      const a = Math.min(v.r1, v.r2), b = Math.max(v.r1, v.r2), f = x => 0.3 * (x - a) * (x - b);
      plot(ctx, f, ox, oy, sc, W, C.blue);
      const ny = 310; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, ny); ctx.lineTo(W - 20, ny); ctx.stroke();
      const X = x => ox + x * sc, outside = v.s === 0 || v.s === 2, closed = v.s >= 2;
      ctx.strokeStyle = C.red; ctx.lineWidth = 6;
      if (outside) { ctx.beginPath(); ctx.moveTo(20, ny); ctx.lineTo(X(a), ny); ctx.moveTo(X(b), ny); ctx.lineTo(W - 20, ny); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(X(a), ny); ctx.lineTo(X(b), ny); ctx.stroke(); }
      [a, b].forEach(r => { ctx.beginPath(); ctx.arc(X(r), ny, 7, 0, 7); ctx.fillStyle = closed ? C.red : css('--card'); ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.stroke(); txt(ctx, api.N(r), X(r) - 6, ny + 26, css('--ink'), 13); });
    },
    out: v => { const a = Math.min(v.r1, v.r2), b = Math.max(v.r1, v.r2), sg = ['>', '<', '\\ge', '\\le'][v.s];
      return api.R('$(x-' + '(' + a + '))(x-' + '(' + b + '))' + sg + ' 0$<br>' + (v.s % 2 === 0 ? '$x' + (v.s === 2 ? '\\le' : '<') + a + '$ ' + tr(api, 'أو', 'or', '或') + ' $x' + (v.s === 2 ? '\\ge' : '>') + b + '$' : '$' + a + (v.s === 3 ? '\\le' : '<') + 'x' + (v.s === 3 ? '\\le' : '<') + b + '$')); }
  }) };

  S.grapher = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'راسم الدوال: الإزاحة والتمدد والزوجية', 'Function grapher: shifts, stretches, parity', '函数图像：平移、伸缩、奇偶'),
    ctrls: [{ id: 'f', type: 'select', label: tr(api, 'الدالة', 'Function', '函数'), opts: ['x²', 'x³', '|x|', '√x', '1/x', 'sin x'] }, { id: 'a', label: 'a', min: -3, max: 3, step: 0.1, val: 1 }, { id: 'h', label: 'h', min: -4, max: 4, step: 0.5, val: 0 }, { id: 'k', label: 'k', min: -4, max: 4, step: 0.5, val: 0 }],
    draw(ctx, v, t, W, H) {
      const sc = 36, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      const base = [x => x * x, x => x ** 3, Math.abs, x => x < 0 ? NaN : Math.sqrt(x), x => 1 / x, Math.sin][v.f];
      plot(ctx, base, ox, oy, sc, W, css('--muted'), 1.5);
      plot(ctx, x => v.a * base(x - v.h) + v.k, ox, oy, sc, W, C.red, 3);
    },
    out: v => api.R('$y=' + fx(v.a, 1) + '\\cdot f(x-(' + v.h + '))+(' + v.k + ')$<br>' + tr(api, 'الرمادي: الدالة الأصلية', 'Grey: parent function', '灰色：原函数') + '<br>' + (v.h === 0 && v.k === 0 ? [tr(api, 'زوجية', 'even', '偶函数'), tr(api, 'فردية', 'odd', '奇函数'), tr(api, 'زوجية', 'even', '偶函数'), '—', tr(api, 'فردية', 'odd', '奇函数'), tr(api, 'فردية', 'odd', '奇函数')][v.f] : ''))
  }) };

  S.explog = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الدالة الأسية واللوغاريتمية: تماثل حول y = x', 'Exponential & log: mirror images across y = x', '指数与对数函数关于 y=x 对称'),
    ctrls: [{ id: 'a', label: tr(api, 'الأساس a', 'base a', '底数 a'), min: 0.2, max: 4, step: 0.1, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 40, ox = W / 2 - 60, oy = H / 2 + 60; grid(ctx, W, H, ox, oy, sc);
      ctx.setLineDash([6, 6]); plot(ctx, x => x, ox, oy, sc, W, css('--muted'), 1.5); ctx.setLineDash([]);
      plot(ctx, x => Math.pow(v.a, x), ox, oy, sc, W, C.red); plot(ctx, x => x > 0 ? Math.log(x) / Math.log(v.a) : NaN, ox, oy, sc, W, C.blue);
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(ox, oy - sc, 5, 0, 7); ctx.fill(); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ox + sc, oy, 5, 0, 7); ctx.fill();
    },
    out: v => api.R('<span style="color:' + C.red + '">$y=' + fx(v.a, 1) + '^x$</span> · <span style="color:' + C.blue + '">$y=\\log_{' + fx(v.a, 1) + '}x$</span><br>' + (Math.abs(v.a - 1) < 0.05 ? tr(api, 'a = 1 غير مسموح', 'a = 1 not allowed', 'a≠1') : v.a > 1 ? tr(api, 'a > 1 ← متزايدتان', 'a > 1 → both increasing', 'a>1 递增') : tr(api, '0 < a < 1 ← متناقصتان', '0 < a < 1 → both decreasing', '0<a<1 递减')))
  }) };

  S.unitcircle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'دائرة الوحدة ومنحنى الجيب', 'Unit circle and the sine wave', '单位圆与正弦曲线'), anim: true,
    ctrls: [{ id: 'sp', label: tr(api, 'السرعة', 'Speed', '速度'), min: 0, max: 2, step: 0.1, val: 0.6 }, { id: 'w', label: 'ω', min: 0.5, max: 3, step: 0.5, val: 1 }],
    draw(ctx, v, t, W, H) {
      const R = 90, cx = 130, cy = H / 2; v.th = ((v.th || 0) + v.sp * 0.02) % (2 * Math.PI); const th = v.th;
      ctx.strokeStyle = css('--line'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(W - 10, cy); ctx.moveTo(cx, 20); ctx.lineTo(cx, H - 20); ctx.stroke();
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill();
      const gx = 260, sx = (W - gx - 20) / (2 * Math.PI);
      plot(ctx, x => (x < 0 || x > 2 * Math.PI) ? NaN : Math.sin(v.w * x), gx, cy, sx, W, C.red, 2.5);
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = css('--muted'); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(gx + th * sx, cy - Math.sin(v.w * th) * sx); ctx.stroke(); ctx.restore();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(gx + th * sx, cy - Math.sin(v.w * th) * sx, 6, 0, 7); ctx.fill();
      txt(ctx, '2π/ω', gx + 2 * Math.PI / v.w * sx - 12, cy + 18, css('--muted'), 12);
    },
    out: v => api.R('$\\theta=' + Math.round((v.th || 0) * 180 / Math.PI) + '°$<br><span style="color:' + C.red + '">$\\sin\\theta=' + fx(Math.sin(v.th || 0)) + '$</span><br><span style="color:' + C.blue + '">$\\cos\\theta=' + fx(Math.cos(v.th || 0)) + '$</span><br>$T=\\frac{2\\pi}{' + v.w + '}$')
  }) };

  S.triangle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حل المثلث: قانونا الجيب وجيب التمام', 'Solving triangles: sine & cosine laws', '解三角形：正弦与余弦定理'),
    ctrls: [{ id: 'b', label: 'b', min: 2, max: 8, step: 0.5, val: 5 }, { id: 'c', label: 'c', min: 2, max: 8, step: 0.5, val: 6 }, { id: 'A', label: 'A', min: 20, max: 160, step: 5, val: 60, unit: '°' }],
    draw(ctx, v, t, W, H) {
      const s = 38, Ax = 120, Ay = H - 60, rad = v.A * Math.PI / 180;
      const Bx = Ax + v.c * s, By = Ay, Cx = Ax + v.b * s * Math.cos(rad), Cy = Ay - v.b * s * Math.sin(rad);
      ctx.fillStyle = 'rgba(201,162,74,.18)'; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Cx, Cy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(Ax, Ay, 28, -rad, 0); ctx.stroke();
      txt(ctx, 'A', Ax - 18, Ay + 18, C.red, 18); txt(ctx, 'B', Bx + 6, By + 18, css('--ink'), 18); txt(ctx, 'C', Cx - 4, Cy - 10, css('--ink'), 18);
      txt(ctx, 'c', (Ax + Bx) / 2, Ay + 22, C.blue, 16); txt(ctx, 'b', (Ax + Cx) / 2 - 16, (Ay + Cy) / 2, C.blue, 16); txt(ctx, 'a', (Bx + Cx) / 2 + 8, (By + Cy) / 2, C.blue, 16);
    },
    out: v => { const rad = v.A * Math.PI / 180, a = Math.sqrt(v.b * v.b + v.c * v.c - 2 * v.b * v.c * Math.cos(rad)); const S2 = 0.5 * v.b * v.c * Math.sin(rad);
      return api.R('$a^2=b^2+c^2-2bc\\cos A$<br>$a=' + fx(a) + '$<br>$S=\\frac{1}{2}bc\\sin A=' + fx(S2) + '$<br>$2R=\\frac{a}{\\sin A}=' + fx(a / Math.sin(rad)) + '$'); }
  }) };

  S.sequence = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المتتابعات: حسابية أم هندسية؟', 'Sequences: arithmetic vs geometric', '等差与等比数列'),
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'النوع', 'Type', '类型'), opts: [tr(api, 'حسابية', 'Arithmetic', '等差'), tr(api, 'هندسية', 'Geometric', '等比')] }, { id: 'a1', label: 'a₁', min: -5, max: 10, step: 1, val: 2 }, { id: 'd', label: 'd / q', min: -3, max: 3, step: 0.5, val: 1.5 }, { id: 'n', label: 'n', min: 3, max: 12, val: 8 }],
    draw(ctx, v, t, W, H) {
      const terms = []; for (let i = 1; i <= v.n; i++) terms.push(v.k ? v.a1 * Math.pow(v.d, i - 1) : v.a1 + (i - 1) * v.d);
      const mx = Math.max(1, ...terms.map(Math.abs)), bw = (W - 80) / v.n, oy = H / 2, sc = (H / 2 - 40) / mx;
      ctx.strokeStyle = css('--ink'); ctx.beginPath(); ctx.moveTo(40, oy); ctx.lineTo(W - 20, oy); ctx.stroke();
      terms.forEach((y, i) => { const x = 50 + i * bw; ctx.fillStyle = y >= 0 ? C.blue : C.red; ctx.fillRect(x, y >= 0 ? oy - y * sc : oy, bw * 0.7, Math.abs(y) * sc); txt(ctx, 'a' + (i + 1), x + 2, oy + (y >= 0 ? 16 : -6), css('--muted'), 11); txt(ctx, api.N(fx(y, 1)), x, y >= 0 ? oy - y * sc - 6 : oy + Math.abs(y) * sc + 14, css('--ink'), 12); });
    },
    out: v => { let s = 0, last = 0; for (let i = 1; i <= v.n; i++) { last = v.k ? v.a1 * Math.pow(v.d, i - 1) : v.a1 + (i - 1) * v.d; s += last; }
      return api.R((v.k ? '$a_n=a_1q^{n-1}$' : '$a_n=a_1+(n-1)d$') + '<br>$a_{' + v.n + '}=' + fx(last) + '$<br>$S_{' + v.n + '}=' + fx(s) + '$'); }
  }) };

  S.vectors = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'جمع المتجهات والضرب القياسي', 'Vector addition & dot product', '向量加法与数量积'),
    ctrls: [{ id: 'ax', label: 'a₁', min: -5, max: 5, val: 3 }, { id: 'ay', label: 'a₂', min: -5, max: 5, val: 1 }, { id: 'bx', label: 'b₁', min: -5, max: 5, val: 1 }, { id: 'by', label: 'b₂', min: -5, max: 5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 34, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      const P = (x, y) => [ox + x * sc, oy - y * sc];
      ctx.setLineDash([5, 5]); arrow(ctx, ...P(v.ax, v.ay), ...P(v.ax + v.bx, v.ay + v.by), C.green, 2); arrow(ctx, ...P(v.bx, v.by), ...P(v.ax + v.bx, v.ay + v.by), C.blue, 2); ctx.setLineDash([]);
      arrow(ctx, ox, oy, ...P(v.ax, v.ay), C.blue, 3, 'a'); arrow(ctx, ox, oy, ...P(v.bx, v.by), C.green, 3, 'b'); arrow(ctx, ox, oy, ...P(v.ax + v.bx, v.ay + v.by), C.red, 3.5, 'a+b');
    },
    out: v => { const dot = v.ax * v.bx + v.ay * v.by, la = Math.hypot(v.ax, v.ay), lb = Math.hypot(v.bx, v.by), ang = la && lb ? Math.acos(Math.max(-1, Math.min(1, dot / la / lb))) * 180 / Math.PI : 0;
      return api.R('$\\vec{a}+\\vec{b}=(' + (v.ax + v.bx) + ',' + (v.ay + v.by) + ')$<br>$\\vec{a}\\cdot\\vec{b}=' + dot + '$<br>$\\theta=' + fx(ang, 1) + '°$' + (dot === 0 ? '<br><b>⊥</b>' : '') + (v.ax * v.by - v.ay * v.bx === 0 ? '<br><b>∥</b>' : '')); }
  }) };

  S.complex = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المستوى المركب: الضرب = دوران وتمدد', 'Complex plane: multiplying = rotate & scale', '复平面：乘法即旋转与伸缩'),
    ctrls: [{ id: 'a', label: 'a', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'b', label: 'b', min: -4, max: 4, step: 0.5, val: 1 }, { id: 'n', label: 'n (zⁿ)', min: 1, max: 6, val: 2 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      let re = 1, im = 0; for (let i = 0; i <= v.n; i++) { const P = [ox + re * sc, oy - im * sc]; ctx.fillStyle = i === v.n ? C.red : i === 1 ? C.blue : css('--muted'); ctx.beginPath(); ctx.arc(P[0], P[1], i === v.n || i === 1 ? 7 : 4, 0, 7); ctx.fill(); if (i) txt(ctx, 'z' + (i > 1 ? '^' + i : ''), P[0] + 8, P[1] - 6, ctx.fillStyle, 12); const r2 = re * v.a - im * v.b; im = re * v.b + im * v.a; re = r2; }
      ctx.strokeStyle = C.blue; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(ox, oy, Math.hypot(v.a, v.b) * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    },
    out: v => { let re = 1, im = 0; for (let i = 0; i < v.n; i++) { const r2 = re * v.a - im * v.b; im = re * v.b + im * v.a; re = r2; }
      return api.R('$z=' + v.a + (v.b >= 0 ? '+' : '') + v.b + 'i$<br>$|z|=' + fx(Math.hypot(v.a, v.b)) + '$<br>$z^{' + v.n + '}=' + fx(re) + (im >= 0 ? '+' : '') + fx(im) + 'i$'); }
  }) };

  S.linecircle = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المستقيم والدائرة: قاطع، مماس، أم لا يلتقيان؟', 'Line vs circle: secant, tangent or apart?', '直线与圆的位置关系'),
    ctrls: [{ id: 'k', label: tr(api, 'الميل k', 'slope k', '斜率 k'), min: -3, max: 3, step: 0.1, val: 0.5 }, { id: 'b', label: tr(api, 'المقطع b', 'intercept b', '截距 b'), min: -6, max: 6, step: 0.1, val: 1 }, { id: 'r', label: 'r', min: 1, max: 5, step: 0.5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox, oy, v.r * sc, 0, 7); ctx.stroke();
      plot(ctx, x => v.k * x + v.b, ox, oy, sc, W, C.red);
      const d = Math.abs(v.b) / Math.sqrt(1 + v.k * v.k), fx0 = -v.k * v.b / (1 + v.k * v.k), fy0 = v.k * fx0 + v.b;
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + fx0 * sc, oy - fy0 * sc); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'd', ox + fx0 * sc / 2 + 6, oy - fy0 * sc / 2, C.gold, 16);
    },
    out: v => { const d = Math.abs(v.b) / Math.sqrt(1 + v.k * v.k); const rel = Math.abs(d - v.r) < 0.05 ? tr(api, 'مماس (d = r)', 'tangent (d = r)', '相切 d=r') : d < v.r ? tr(api, 'قاطع (d < r)', 'secant (d < r)', '相交 d<r') : tr(api, 'لا يلتقيان (d > r)', 'apart (d > r)', '相离 d>r');
      return api.R('$y=' + fx(v.k, 1) + 'x+(' + fx(v.b, 1) + ')$<br>$x^2+y^2=' + v.r * v.r + '$<br>$d=\\frac{|b|}{\\sqrt{1+k^2}}=' + fx(d) + '$<br><b>' + rel + '</b>'); }
  }) };

  S.conics = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'القطوع المخروطية: البؤرة والدليل والاختلاف المركزي', 'Conics: foci, directrix, eccentricity', '圆锥曲线：焦点、准线、离心率'),
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'النوع', 'Type', '类型'), opts: [tr(api, 'قطع ناقص', 'Ellipse', '椭圆'), tr(api, 'قطع زائد', 'Hyperbola', '双曲线'), tr(api, 'قطع مكافئ', 'Parabola', '抛物线')] }, { id: 'a', label: 'a / p', min: 1, max: 6, step: 0.5, val: 4 }, { id: 'b', label: 'b', min: 1, max: 5, step: 0.5, val: 3 }],
    draw(ctx, v, t, W, H) {
      const sc = 30, ox = W / 2, oy = H / 2; grid(ctx, W, H, ox, oy, sc);
      ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.beginPath();
      if (v.k === 0) { for (let i = 0; i <= 200; i++) { const th = i / 200 * 2 * Math.PI, x = ox + v.a * Math.cos(th) * sc, y = oy - v.b * Math.sin(th) * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        const c = Math.sqrt(Math.abs(v.a * v.a - v.b * v.b)); const onX = v.a >= v.b; [[c, 0], [-c, 0]].forEach(p => { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ox + (onX ? p[0] : 0) * sc, oy - (onX ? 0 : p[0]) * sc, 6, 0, 7); ctx.fill(); }); }
      else if (v.k === 1) { [1, -1].forEach(s => { ctx.beginPath(); for (let i = -100; i <= 100; i++) { const u = i / 40, x = ox + s * v.a * Math.cosh(u) * sc, y = oy - v.b * Math.sinh(u) * sc; i === -100 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); });
        ctx.setLineDash([5, 5]); plot(ctx, x => v.b / v.a * x, ox, oy, sc, W, css('--muted'), 1.5); plot(ctx, x => -v.b / v.a * x, ox, oy, sc, W, css('--muted'), 1.5); ctx.setLineDash([]);
        const c = Math.hypot(v.a, v.b); [c, -c].forEach(p => { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ox + p * sc, oy, 6, 0, 7); ctx.fill(); }); }
      else { const p = v.a; for (let i = -150; i <= 150; i++) { const y = i / 15, x = y * y / (2 * p); const X = ox + x * sc, Y = oy - y * sc; i === -150 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } ctx.stroke();
        ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ox + p / 2 * sc, oy, 6, 0, 7); ctx.fill(); ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - p / 2 * sc, 0); ctx.lineTo(ox - p / 2 * sc, H); ctx.stroke(); }
    },
    out: v => { if (v.k === 0) { const c = Math.sqrt(Math.abs(v.a * v.a - v.b * v.b)); return api.R('$\\frac{x^2}{' + v.a * v.a + '}+\\frac{y^2}{' + v.b * v.b + '}=1$<br>$c=' + fx(c) + '$<br>$e=' + fx(c / Math.max(v.a, v.b)) + '$'); }
      if (v.k === 1) { const c = Math.hypot(v.a, v.b); return api.R('$\\frac{x^2}{' + v.a * v.a + '}-\\frac{y^2}{' + v.b * v.b + '}=1$<br>$c=' + fx(c) + '$, $e=' + fx(c / v.a) + '$<br>$y=\\pm\\frac{' + v.b + '}{' + v.a + '}x$'); }
      return api.R('$y^2=' + 2 * v.a + 'x$<br>' + tr(api, 'البؤرة', 'focus', '焦点') + ' $(' + v.a / 2 + ',0)$<br>' + tr(api, 'الدليل', 'directrix', '准线') + ' $x=-' + v.a / 2 + '$'); }
  }) };

  S.solid = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المجسمات: حجم ومساحة (دوّر الشكل)', 'Solids: volume & area (it rotates)', '几何体：体积与表面积'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'المجسم', 'Solid', '几何体'), opts: [tr(api, 'أسطوانة', 'Cylinder', '圆柱'), tr(api, 'مخروط', 'Cone', '圆锥'), tr(api, 'كرة', 'Sphere', '球'), tr(api, 'مكعب', 'Cube', '正方体')] }, { id: 'r', label: 'r / a', min: 1, max: 5, step: 0.5, val: 3 }, { id: 'h', label: 'h', min: 1, max: 8, step: 0.5, val: 5 }],
    draw(ctx, v, t, W, H) {
      const cx = W / 2, cy = H / 2 + 20, s = 22, r = v.r * s, h = v.h * s, ry = r * 0.35;
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue; ctx.fillStyle = 'rgba(47,95,179,.12)';
      if (v.k === 0 || v.k === 1) {
        ctx.beginPath(); ctx.ellipse(cx, cy + h / 2, r, ry, 0, 0, 7); ctx.fill(); ctx.stroke();
        if (v.k === 0) { ctx.beginPath(); ctx.ellipse(cx, cy - h / 2, r, ry, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - r, cy - h / 2); ctx.lineTo(cx - r, cy + h / 2); ctx.moveTo(cx + r, cy - h / 2); ctx.lineTo(cx + r, cy + h / 2); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(cx - r, cy + h / 2); ctx.lineTo(cx, cy - h / 2); ctx.lineTo(cx + r, cy + h / 2); ctx.stroke(); }
        const a = t; ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + h / 2 + ry * Math.sin(a), 5, 0, 7); ctx.fill();
        ctx.setLineDash([5, 5]); ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(cx, cy + h / 2); ctx.lineTo(cx + r, cy + h / 2); ctx.moveTo(cx, cy + h / 2); ctx.lineTo(cx, cy - h / 2); ctx.stroke(); ctx.setLineDash([]);
      } else if (v.k === 2) { ctx.beginPath(); ctx.arc(cx, cy, r * 1.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.4, r * 1.4 * Math.abs(Math.sin(t)) * 0.4 + 2, 0, 0, 7); ctx.stroke(); }
      else { const a = r * 1.6, d = a * 0.45, ang = t * 0.5; const ox = d * Math.cos(ang), oy = -d * 0.6;
        const F = [[cx - a / 2, cy - a / 2], [cx + a / 2, cy - a / 2], [cx + a / 2, cy + a / 2], [cx - a / 2, cy + a / 2]], B = F.map(p => [p[0] + ox, p[1] + oy]);
        ctx.beginPath(); F.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); B.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke();
        F.forEach((p, i) => { ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...B[i]); ctx.stroke(); }); ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(...F[3]); ctx.lineTo(...B[1]); ctx.stroke(); }
    },
    out: v => { const r = v.r, h = v.h, P = Math.PI; const k = v.k;
      if (k === 0) return api.R('$V=\\pi r^2h=' + fx(P * r * r * h, 1) + '$<br>$S=2\\pi r(r+h)=' + fx(2 * P * r * (r + h), 1) + '$');
      if (k === 1) { const l = Math.hypot(r, h); return api.R('$V=\\frac{1}{3}\\pi r^2h=' + fx(P * r * r * h / 3, 1) + '$<br>$l=' + fx(l) + '$<br>$S=\\pi r(r+l)=' + fx(P * r * (r + l), 1) + '$'); }
      if (k === 2) return api.R('$V=\\frac{4}{3}\\pi r^3=' + fx(4 / 3 * P * r ** 3, 1) + '$<br>$S=4\\pi r^2=' + fx(4 * P * r * r, 1) + '$');
      return api.R('$V=a^3=' + fx(r ** 3, 1) + '$<br>$S=6a^2=' + fx(6 * r * r, 1) + '$<br>' + tr(api, 'القطر', 'diagonal', '体对角线') + ' $\\sqrt{3}a=' + fx(Math.sqrt(3) * r) + '$'); }
  }) };

  S.dice = { mount: (el, api) => { let rolls = []; return lab(el, api, {
    title: tr(api, 'تجربة النرد: الاحتمال النظري مقابل التجريبي', 'Dice lab: theoretical vs experimental probability', '掷骰子：理论概率与频率'),
    ctrls: [{ id: 'roll', type: 'button', label: tr(api, 'ارمِ ١٠٠ مرة 🎲', 'Roll ×100 🎲', '掷 100 次 🎲'), on: () => { for (let i = 0; i < 100; i++) rolls.push(1 + Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6)); } }, { id: 'clr', type: 'button', label: tr(api, 'مسح', 'Clear', '清除'), on: () => { rolls = []; } }],
    draw(ctx, v, t, W, H) {
      const cnt = Array(13).fill(0); rolls.forEach(r => cnt[r]++); const n = rolls.length || 1, bw = (W - 80) / 11, oy = H - 40, sc = (H - 90) / 0.2;
      for (let s = 2; s <= 12; s++) { const x = 50 + (s - 2) * bw, th = (6 - Math.abs(s - 7)) / 36, ex = cnt[s] / n;
        ctx.fillStyle = 'rgba(176,38,58,.75)'; ctx.fillRect(x, oy - ex * sc, bw * 0.6, ex * sc);
        ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 4, oy - th * sc); ctx.lineTo(x + bw * 0.6 + 4, oy - th * sc); ctx.stroke(); txt(ctx, api.N(s), x + bw * 0.2, oy + 18, css('--ink'), 13); }
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(40, oy); ctx.lineTo(W - 20, oy); ctx.stroke();
    },
    out: () => api.R(tr(api, 'مجموع حجري نرد', 'Sum of two dice', '两骰点数和') + '<br>' + tr(api, 'عدد الرميات', 'rolls', '次数') + ': ' + api.N(rolls.length) + '<br><span style="color:' + C.blue + '">— ' + tr(api, 'نظري', 'theory', '理论') + '</span> · <span style="color:' + C.red + '">■ ' + tr(api, 'تجريبي', 'experiment', '频率') + '</span><br>$P(7)=\\frac{6}{36}=\\frac{1}{6}$')
  }); } };

  /* ============================ PHYSICS ============================ */
  S.projectile = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حركة المقذوفات', 'Projectile motion', '抛体运动'), anim: true,
    ctrls: [{ id: 'v0', label: 'v₀', min: 5, max: 30, val: 20, unit: ' m/s' }, { id: 'th', label: 'θ', min: 0, max: 85, step: 5, val: 45, unit: '°' }, { id: 'go', type: 'button', label: tr(api, '▶ أطلق', '▶ Launch', '▶ 发射'), on: v => v._reset() }],
    draw(ctx, v, t, W, H) {
      const g = 10, th = v.th * Math.PI / 180, vx = v.v0 * Math.cos(th), vy = v.v0 * Math.sin(th), T = 2 * vy / g || 0.0001, R = vx * T, Hm = vy * vy / (2 * g);
      const sc = Math.min((W - 80) / Math.max(R, 10), (H - 80) / Math.max(Hm, 5)) * 0.9, ox = 40, oy = H - 40;
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
      ctx.setLineDash([5, 5]); ctx.strokeStyle = css('--muted'); ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const tt = T * i / 60; const x = ox + vx * tt * sc, y = oy - (vy * tt - 0.5 * g * tt * tt) * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
      const tt = Math.min(t * 0.8, T), x = ox + vx * tt * sc, y = oy - (vy * tt - 0.5 * g * tt * tt) * sc;
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
      const vyy = vy - g * tt; arrow(ctx, x, y, x + vx * 2.2, y, C.blue, 2.5, 'vx'); arrow(ctx, x, y, x, y - vyy * 2.2, C.green, 2.5, 'vy'); arrow(ctx, x + 14, y, x + 14, y + 32, C.gold, 2.5, 'g');
    },
    out: v => { const g = 10, th = v.th * Math.PI / 180, vy = v.v0 * Math.sin(th), vx = v.v0 * Math.cos(th), T = 2 * vy / g;
      return api.R('$T=\\frac{2v_0\\sin\\theta}{g}=' + fx(T) + '\\u{s}$<br>$H=\\frac{v_0^2\\sin^2\\theta}{2g}=' + fx(vy * vy / 20) + '\\u{m}$<br>$R=' + fx(vx * T) + '\\u{m}$<br>' + tr(api, 'أقصى مدى عند 45°', 'max range at 45°', '45° 射程最大'), 'phys'); }
  }) };

  S.incline = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'المستوى المائل: القوى والاحتكاك', 'Inclined plane: forces & friction', '斜面：受力与摩擦'),
    ctrls: [{ id: 'th', label: 'θ', min: 5, max: 60, val: 30, unit: '°' }, { id: 'm', label: 'm', min: 1, max: 10, val: 2, unit: ' kg' }, { id: 'mu', label: 'μ', min: 0, max: 1, step: 0.05, val: 0.3 }],
    draw(ctx, v, t, W, H) {
      const th = v.th * Math.PI / 180, L = 420, x0 = 80, y0 = H - 40, x1 = x0 + L * Math.cos(th), y1 = y0 - L * Math.sin(th);
      ctx.fillStyle = 'rgba(201,162,74,.2)'; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill(); ctx.stroke();
      const bx = x0 + 0.55 * L * Math.cos(th), by = y0 - 0.55 * L * Math.sin(th);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-th); ctx.fillStyle = C.blue; ctx.fillRect(-28, -44, 56, 44); ctx.restore();
      const cx = bx - 22 * Math.sin(th), cy = by - 22 * Math.cos(th), g = 10, mg = v.m * g, s = 3;
      arrow(ctx, cx, cy, cx, cy + mg * s * 0.6, C.red, 3, 'mg');
      const N = mg * Math.cos(th); arrow(ctx, cx, cy, cx - N * s * 0.6 * Math.sin(th), cy - N * s * 0.6 * Math.cos(th), C.green, 3, 'N');
      const Fp = mg * Math.sin(th), fmax = v.mu * N, f = Math.min(Fp, fmax); arrow(ctx, cx, cy, cx + f * s * 0.6 * Math.cos(th), cy - f * s * 0.6 * Math.sin(th), C.gold, 3, 'f');
    },
    out: v => { const th = v.th * Math.PI / 180, g = 10, mg = v.m * g, Fp = mg * Math.sin(th), N = mg * Math.cos(th), fmax = v.mu * N, slides = Fp > fmax, a = slides ? g * (Math.sin(th) - v.mu * Math.cos(th)) : 0;
      return api.R('$mg\\sin\\theta=' + fx(Fp, 1) + '\\u{N}$<br>$\\mu N=' + fx(fmax, 1) + '\\u{N}$<br>' + (slides ? '<b style="color:' + C.red + '">' + tr(api, 'ينزلق', 'slides', '下滑') + '</b> $a=' + fx(a) + '\\u{m/s^2}$' : '<b style="color:' + C.green + '">' + tr(api, 'ساكن', 'at rest', '静止') + '</b> $f=' + fx(Fp, 1) + '\\u{N}$') + '<br>' + tr(api, 'حرج عند', 'critical at', '临界') + ' $\\tan\\theta=\\mu$', 'phys'); }
  }) };

  S.circular = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الحركة الدائرية: نفس ω، سرعات خطية مختلفة', 'Circular motion: same ω, different linear speeds', '圆周运动：同轴角速度相同'), anim: true,
    ctrls: [{ id: 'w', label: 'ω', min: 0.2, max: 3, step: 0.1, val: 1, unit: ' rad/s' }, { id: 'rA', label: 'r_A', min: 0.5, max: 2.5, step: 0.1, val: 1.2, unit: ' m' }, { id: 'rB', label: 'r_B', min: 0.5, max: 2.5, step: 0.1, val: 2.4, unit: ' m' }],
    draw(ctx, v, t, W, H) {
      const cx = W / 2 - 60, cy = H / 2, s = 60; v.ph = (v.ph || 0) + v.w * 0.016; const a = v.ph;
      ctx.strokeStyle = css('--line'); ctx.lineWidth = 1.5; [v.rA, v.rB].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r * s, 0, 7); ctx.stroke(); });
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + v.rB * s * Math.cos(a), cy - v.rB * s * Math.sin(a)); ctx.stroke();
      [[v.rA, C.blue, 'A'], [v.rB, C.red, 'B']].forEach(([r, c, n]) => { const x = cx + r * s * Math.cos(a), y = cy - r * s * Math.sin(a); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); const vv = v.w * r * 28; arrow(ctx, x, y, x - vv * Math.sin(a), y - vv * Math.cos(a), c, 2.5, n); });
      ctx.fillStyle = css('--ink'); ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
    },
    out: v => api.R('$v=\\omega r$<br>$v_A=' + fx(v.w * v.rA) + '\\u{m/s}$<br>$v_B=' + fx(v.w * v.rB) + '\\u{m/s}$<br>$a_B=\\omega^2r=' + fx(v.w * v.w * v.rB) + '\\u{m/s^2}$', 'phys')
  }) };

  S.energy = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حفظ الطاقة: البندول (مع احتكاك اختياري)', 'Energy conservation: pendulum (optional friction)', '机械能守恒：单摆'), anim: true,
    ctrls: [{ id: 'A', label: tr(api, 'زاوية البدء', 'start angle', '初始角'), min: 10, max: 80, val: 50, unit: '°' }, { id: 'dmp', label: tr(api, 'المقاومة', 'drag', '阻力'), min: 0, max: 0.3, step: 0.02, val: 0 }, { id: 'go', type: 'button', label: tr(api, '↺ إعادة', '↺ Reset', '↺ 重置'), on: v => v._reset() }],
    draw(ctx, v, t, W, H) {
      const L = 1, g = 10, w0 = Math.sqrt(g / L), A = v.A * Math.PI / 180 * Math.exp(-v.dmp * t), th = A * Math.cos(w0 * t), px0 = 220, py0 = 40, s = 230;
      const x = px0 + s * Math.sin(th), y = py0 + s * Math.cos(th);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px0 - 60, py0); ctx.lineTo(px0 + 60, py0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = C.violet; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      const h = L * (1 - Math.cos(th)), Etot = g * L * (1 - Math.cos(A)), Ep = g * h, Ek = Math.max(0, Etot - Ep), E0 = g * L * (1 - Math.cos(v.A * Math.PI / 180));
      const bx = 470, bh = 260, bw = 40;
      [[Ek, C.red, 'Ek'], [Ep, C.blue, 'Ep'], [Ek + Ep, C.gold, 'E']].forEach(([e, c, n], i) => { const hh = e / E0 * bh; ctx.fillStyle = c; ctx.fillRect(bx + i * 55, H - 40 - hh, bw, hh); txt(ctx, n, bx + i * 55 + 8, H - 20, css('--ink'), 14); });
    },
    out: () => api.R('$E=E_k+E_p$<br>' + tr(api, 'بلا مقاومة: E ثابتة', 'No drag: E constant', '无阻力机械能守恒') + '<br>' + tr(api, 'مع مقاومة: تتحول إلى حرارة', 'With drag: lost as heat', '有阻力转化为内能'), 'phys')
  }) };

  S.collision = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'التصادم وحفظ الزخم', 'Collisions & momentum conservation', '碰撞与动量守恒'), anim: true, h: 300,
    ctrls: [{ id: 'm1', label: 'm₁', min: 1, max: 6, val: 4, unit: ' kg' }, { id: 'v1', label: 'v₁', min: 1, max: 6, val: 3, unit: ' m/s' }, { id: 'm2', label: 'm₂', min: 1, max: 6, val: 3, unit: ' kg' }, { id: 'e', type: 'select', label: tr(api, 'النوع', 'Type', '类型'), opts: [tr(api, 'التحام (غير مرن تمامًا)', 'Sticky (perfectly inelastic)', '完全非弹性'), tr(api, 'مرن', 'Elastic', '弹性')] }, { id: 'go', type: 'button', label: '▶', on: v => v._reset() }],
    draw(ctx, v, t, W, H) {
      const y = H / 2 + 30, s = 40, w1 = 30 + v.m1 * 6, w2 = 30 + v.m2 * 6; let x1 = 60 + v.v1 * s * t, x2 = 360;
      let u1 = v.v1, u2 = 0; const tc = (x2 - 60 - w1) / (v.v1 * s);
      if (t > tc) { const dt = t - tc; if (v.e === 0) { const vf = v.m1 * v.v1 / (v.m1 + v.m2); u1 = u2 = vf; x1 = x2 - w1 + vf * s * dt; x2 = x2 + vf * s * dt; } else { u1 = (v.m1 - v.m2) / (v.m1 + v.m2) * v.v1; u2 = 2 * v.m1 / (v.m1 + v.m2) * v.v1; x1 = x2 - w1 + u1 * s * dt; x2 = x2 + u2 * s * dt; } }
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W - 10, y); ctx.stroke();
      ctx.fillStyle = C.blue; ctx.fillRect(x1 % (W + 200), y - w1, w1, w1); ctx.fillStyle = C.red; ctx.fillRect(x2 % (W + 200), y - w2, w2, w2);
      v._u = [u1, u2];
    },
    out: v => { const u = v._u || [v.v1, 0]; return api.R('$p=m_1v_1=' + fx(v.m1 * v.v1) + '\\u{kg*m/s}$<br>$v_1\'=' + fx(u[0]) + '$, $v_2\'=' + fx(u[1]) + '$<br>$p\'=' + fx(v.m1 * u[0] + v.m2 * u[1]) + '$<br>$E_k: ' + fx(0.5 * v.m1 * v.v1 * v.v1, 1) + '\\to ' + fx(0.5 * v.m1 * u[0] * u[0] + 0.5 * v.m2 * u[1] * u[1], 1) + '\\u{J}$', 'phys'); }
  }) };

  S.wave = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الموجة المستعرضة: λ و f و v', 'Transverse wave: λ, f and v', '横波：波长、频率、波速'), anim: true,
    ctrls: [{ id: 'A', label: 'A', min: 10, max: 80, val: 50, unit: ' px' }, { id: 'lam', label: 'λ', min: 60, max: 300, val: 160, unit: ' px' }, { id: 'f', label: 'f', min: 0.2, max: 2, step: 0.1, val: 0.6, unit: ' Hz' }],
    draw(ctx, v, t, W, H) {
      const oy = H / 2; ctx.strokeStyle = css('--line'); ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
      ctx.strokeStyle = C.violet; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= W; x += 2) { const y = oy - v.A * Math.sin(2 * Math.PI * (x / v.lam - v.f * t)); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      for (let x = 20; x < W; x += 40) { const y = oy - v.A * Math.sin(2 * Math.PI * (x / v.lam - v.f * t)); ctx.fillStyle = x === 180 ? C.red : css('--muted'); ctx.beginPath(); ctx.arc(x, y, x === 180 ? 8 : 4, 0, 7); ctx.fill(); }
      const xc = (((v.f * t) % 1) * v.lam + v.lam / 4); ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xc, oy - v.A - 20); ctx.lineTo(xc + v.lam, oy - v.A - 20); ctx.stroke(); txt(ctx, 'λ', xc + v.lam / 2, oy - v.A - 28, C.gold, 16);
    },
    out: v => api.R('$v=\\lambda f=' + fx(v.lam * v.f, 0) + '\\u{px/s}$<br>$T=\\frac{1}{f}=' + fx(1 / v.f) + '\\u{s}$<br>' + tr(api, 'النقطة الحمراء تهتز رأسيًا فقط', 'The red particle only moves up and down', '质点只上下振动'), 'phys')
  }) };

  S.efield = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'خطوط المجال الكهربائي لشحنتين', 'Electric field lines of two charges', '两个点电荷的电场线'),
    ctrls: [{ id: 'q1', label: 'q₁', min: -3, max: 3, val: 2 }, { id: 'q2', label: 'q₂', min: -3, max: 3, val: -2 }, { id: 'd', label: 'd', min: 80, max: 360, val: 220 }],
    draw(ctx, v, t, W, H) {
      const P = [[W / 2 - v.d / 2, H / 2, v.q1], [W / 2 + v.d / 2, H / 2, v.q2]];
      const E = (x, y) => { let ex = 0, ey = 0; P.forEach(([px, py, q]) => { const dx = x - px, dy = y - py, r2 = dx * dx + dy * dy + 1, r3 = r2 * Math.sqrt(r2); ex += q * dx / r3; ey += q * dy / r3; }); return [ex, ey]; };
      ctx.strokeStyle = css('--muted'); ctx.lineWidth = 1.3;
      P.forEach(([px, py, q]) => { if (q === 0) return; const nL = Math.abs(q) * 6; for (let i = 0; i < nL; i++) { const a = i / nL * 2 * Math.PI; let x = px + 12 * Math.cos(a), y = py + 12 * Math.sin(a); ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 500; k++) { const [ex, ey] = E(x, y); const m = Math.hypot(ex, ey) || 1; const sg = q > 0 ? 1 : -1; x += sg * 3 * ex / m; y += sg * 3 * ey / m; ctx.lineTo(x, y); if (x < 0 || x > W || y < 0 || y > H) break; if (P.some(([qx, qy]) => Math.hypot(x - qx, y - qy) < 10)) break; } ctx.stroke(); } });
      P.forEach(([px, py, q]) => { ctx.fillStyle = q > 0 ? C.red : q < 0 ? C.blue : css('--muted'); ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill(); txt(ctx, q > 0 ? '+' : q < 0 ? '−' : '0', px - 5, py + 6, '#fff', 18); });
    },
    out: v => api.R('$F=k\\frac{q_1q_2}{r^2}$<br>' + (v.q1 * v.q2 < 0 ? tr(api, 'تجاذب', 'attraction', '相互吸引') : v.q1 * v.q2 > 0 ? tr(api, 'تنافر', 'repulsion', '相互排斥') : '—') + '<br>' + tr(api, 'الخطوط: من + إلى −', 'Lines: from + to −', '电场线由正到负'), 'elec')
  }) };

  S.circuit = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'دائرة كهربائية: توالي أو توازي', 'Circuit: series or parallel', '串联与并联电路'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'التوصيل', 'Connection', '连接方式'), opts: [tr(api, 'توالي', 'Series', '串联'), tr(api, 'توازي', 'Parallel', '并联')] }, { id: 'U', label: 'U', min: 1, max: 24, val: 12, unit: ' V' }, { id: 'R1', label: 'R₁', min: 1, max: 20, val: 6, unit: ' Ω' }, { id: 'R2', label: 'R₂', min: 1, max: 20, val: 3, unit: ' Ω' }],
    draw(ctx, v, t, W, H) {
      const L = 90, R = W - 90, T = 70, B = H - 60, ink = css('--ink');
      ctx.strokeStyle = ink; ctx.lineWidth = 3;
      const res = (x, y, lab, vert) => { ctx.fillStyle = css('--gold-soft'); vert ? ctx.fillRect(x - 12, y - 30, 24, 60) : ctx.fillRect(x - 30, y - 12, 60, 24); ctx.strokeStyle = ink; vert ? ctx.strokeRect(x - 12, y - 30, 24, 60) : ctx.strokeRect(x - 30, y - 12, 60, 24); txt(ctx, lab, x + (vert ? 18 : -10), y + (vert ? 4 : -18), C.blue, 14); };
      ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(L, T); ctx.lineTo(R, T); ctx.lineTo(R, B); ctx.lineTo(L + 60, B); ctx.moveTo(L + 40, B); ctx.lineTo(L, B); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L + 40, B - 20); ctx.lineTo(L + 40, B + 20); ctx.moveTo(L + 60, B - 10); ctx.lineTo(L + 60, B + 10); ctx.stroke(); txt(ctx, api.N(v.U) + ' V', L + 30, B + 40, ink, 13);
      let I;
      if (v.k === 0) { res(W / 2 - 80, T, 'R₁'); res(W / 2 + 80, T, 'R₂'); I = v.U / (v.R1 + v.R2); }
      else { const xm = W / 2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xm - 90, T); ctx.lineTo(xm - 90, T + 90); ctx.lineTo(xm + 90, T + 90); ctx.lineTo(xm + 90, T); ctx.stroke(); res(xm, T, 'R₁'); res(xm, T + 90, 'R₂'); I = v.U / (v.R1 * v.R2 / (v.R1 + v.R2)); }
      const per = 2 * (R - L) + 2 * (B - T), n = 14, sp = Math.min(I, 12) * 18;
      for (let i = 0; i < n; i++) { let s = ((t * sp + i * per / n) % per); let x, y; if (s < B - T) { x = L; y = B - s; } else if ((s -= B - T) < R - L) { x = L + s; y = T; } else if ((s -= R - L) < B - T) { x = R; y = T + s; } else { s -= B - T; x = R - s; y = B; } ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
      v._I = I;
    },
    out: v => { const Req = v.k === 0 ? v.R1 + v.R2 : v.R1 * v.R2 / (v.R1 + v.R2), I = v.U / Req;
      return api.R('$R=' + fx(Req) + '\\u{Ω}$<br>$I=\\frac{U}{R}=' + fx(I) + '\\u{A}$<br>$P=UI=' + fx(v.U * I, 1) + '\\u{W}$<br>' + (v.k === 0 ? '$U_1=' + fx(I * v.R1) + '\\u{V}$, $U_2=' + fx(I * v.R2) + '\\u{V}$' : '$I_1=' + fx(v.U / v.R1) + '\\u{A}$, $I_2=' + fx(v.U / v.R2) + '\\u{A}$'), 'elec'); }
  }) };

  S.lorentz = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'شحنة في مجال مغناطيسي: مسار دائري', 'Charge in a magnetic field: circular path', '带电粒子在磁场中做圆周运动'), anim: true,
    ctrls: [{ id: 'v', label: 'v', min: 1, max: 5, step: 0.5, val: 3 }, { id: 'B', label: 'B', min: 0.5, max: 3, step: 0.1, val: 1.5 }, { id: 'q', type: 'select', label: 'q', opts: ['+', '−'] }],
    draw(ctx, v, t, W, H) {
      ctx.fillStyle = css('--muted'); for (let x = 30; x < W; x += 40) for (let y = 30; y < H; y += 40) { ctx.font = '14px sans-serif'; ctx.fillText('×', x, y); }
      const r = v.v / v.B * 40, w = v.v / r * 40 * 0.6, sg = v.q === 0 ? 1 : -1, cx = W / 2, cy = H / 2 + sg * r;
      ctx.strokeStyle = v.q === 0 ? C.red : C.blue; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const a = -sg * Math.PI / 2 + sg * w * t, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      ctx.fillStyle = v.q === 0 ? C.red : C.blue; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
      arrow(ctx, x, y, x + (cx - x) * 0.5, y + (cy - y) * 0.5, C.gold, 2.5, 'F');
    },
    out: v => api.R('$F=qvB$ ' + tr(api, '(عمودية على v)', '(⟂ v)', '（垂直于速度）') + '<br>$r=\\frac{mv}{qB}\\propto\\frac{v}{B}=' + fx(v.v / v.B) + '$<br>' + tr(api, 'القوة لا تبذل شغلًا', 'The force does no work', '洛伦兹力不做功'), 'elec')
  }) };

  S.induction = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الحث الكهرومغناطيسي: مغناطيس يتحرك داخل ملف', 'Induction: a magnet moving through a coil', '电磁感应：磁铁穿过线圈'), anim: true,
    ctrls: [{ id: 'sp', label: tr(api, 'السرعة', 'speed', '速度'), min: 0, max: 3, step: 0.1, val: 1 }, { id: 'n', label: 'n', min: 1, max: 10, val: 5 }],
    draw(ctx, v, t, W, H) {
      const cx = W / 2, cy = H / 2 - 20, x = cx + 180 * Math.sin(t * v.sp), vel = 180 * v.sp * Math.cos(t * v.sp);
      for (let i = 0; i < v.n; i++) { ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx - 60 + i * 120 / Math.max(1, v.n - 1), cy, 14, 60, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = C.red; ctx.fillRect(x - 60, cy - 16, 60, 32); ctx.fillStyle = C.blue; ctx.fillRect(x, cy - 16, 60, 32); txt(ctx, 'N', x - 38, cy + 7, '#fff', 18); txt(ctx, 'S', x + 22, cy + 7, '#fff', 18);
      const dist = Math.abs(x - cx), emf = v.n * vel / 180 * Math.exp(-dist * dist / 20000) * (x < cx ? 1 : -1);
      const gx = cx, gy = H - 50; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, 34, Math.PI, 0); ctx.stroke(); const ang = -Math.PI / 2 + Math.max(-1.3, Math.min(1.3, emf * 0.25));
      ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 30 * Math.cos(ang), gy + 30 * Math.sin(ang)); ctx.stroke(); txt(ctx, 'G', gx - 5, gy + 16, css('--ink'), 14);
    },
    out: v => api.R('$E=n\\frac{\\Delta\\Phi}{\\Delta t}$<br>' + tr(api, 'المؤشر يتحرك فقط عندما يتغير التدفق', 'The needle moves only while flux changes', '磁通量变化才有感应电流') + '<br>' + tr(api, 'السرعة صفر ← لا تيار', 'speed 0 → no current', '静止无电流'), 'elec')
  }) };

  S.gas = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'جزيئات الغاز: الحرارة = طاقة الحركة', 'Gas molecules: temperature = kinetic energy', '分子动理论：温度与分子运动'), anim: true,
    ctrls: [{ id: 'T', label: 'T', min: 50, max: 600, step: 10, val: 300, unit: ' K' }, { id: 'n', label: 'N', min: 10, max: 120, val: 60 }],
    draw(ctx, v, t, W, H) {
      if (!v._p || v._p.length !== v.n) v._p = Array.from({ length: v.n }, () => ({ x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 80), a: Math.random() * 7 }));
      const sp = Math.sqrt(v.T / 300) * 2.4; let hits = 0;
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.strokeRect(20, 20, W - 40, H - 40);
      v._p.forEach(p => { p.x += sp * Math.cos(p.a); p.y += sp * Math.sin(p.a); if (p.x < 26 || p.x > W - 26) { p.a = Math.PI - p.a; hits++; } if (p.y < 26 || p.y > H - 26) { p.a = -p.a; hits++; } p.x = Math.max(26, Math.min(W - 26, p.x)); p.y = Math.max(26, Math.min(H - 26, p.y));
        ctx.fillStyle = v.T > 350 ? C.red : v.T < 200 ? C.blue : C.violet; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); });
    },
    out: v => api.R('$\\bar{E_k}\\propto T$<br>$T=' + v.T + '\\u{K}=' + (v.T - 273) + '\\u{°C}$<br>' + tr(api, 'كلما زادت الحرارة زادت سرعة الجزيئات والضغط', 'Hotter → faster molecules → higher pressure', '温度越高分子运动越剧烈'), 'thermo')
  }) };

  S.piston = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'مكبس الغاز المثالي: pV = nRT', 'Ideal‑gas piston: pV = nRT', '理想气体：pV=nRT'),
    ctrls: [{ id: 'mode', type: 'select', label: tr(api, 'العملية', 'Process', '过程'), opts: [tr(api, 'ثبوت الحرارة (بويل)', 'Isothermal (Boyle)', '等温'), tr(api, 'ثبوت الضغط', 'Isobaric', '等压'), tr(api, 'ثبوت الحجم', 'Isochoric', '等容')] }, { id: 'x', label: tr(api, 'المتغير', 'control', '变量'), min: 1, max: 4, step: 0.1, val: 2 }],
    draw(ctx, v, t, W, H) {
      let p, V, T; const nR = 1; if (v.mode === 0) { T = 300; V = v.x; p = nR * T / V / 100; } else if (v.mode === 1) { p = 1.5; T = 150 * v.x; V = nR * T / (p * 100); } else { V = 2; T = 150 * v.x; p = nR * T / V / 100; }
      const x0 = 60, y0 = 60, cw = 200, ch = 260, py = y0 + ch - V / 4 * ch;
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ch); ctx.lineTo(x0 + cw, y0 + ch); ctx.lineTo(x0 + cw, y0); ctx.stroke();
      ctx.fillStyle = T > 400 ? 'rgba(176,38,58,.25)' : 'rgba(47,95,179,.18)'; ctx.fillRect(x0 + 2, py, cw - 4, y0 + ch - py);
      ctx.fillStyle = css('--muted'); ctx.fillRect(x0 + 2, py - 16, cw - 4, 16); ctx.fillRect(x0 + cw / 2 - 6, py - 70, 12, 54);
      const gx = 330, gy = H - 50, gw = 270, gh = 260; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke(); txt(ctx, 'p', gx - 14, gy - gh + 10, css('--ink'), 14); txt(ctx, 'V', gx + gw - 6, gy + 18, css('--ink'), 14);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i <= 40; i++) { const VV = 0.5 + i / 40 * 3.5, pp = v.mode === 0 ? 300 / VV / 100 : v.mode === 1 ? 1.5 : null; if (pp == null) continue; const X = gx + VV / 4 * gw, Y = gy - pp / 6 * gh; i === 1 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } if (v.mode === 2) { ctx.moveTo(gx + 0.5 * gw, gy); ctx.lineTo(gx + 0.5 * gw, gy - gh); } ctx.stroke();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(gx + V / 4 * gw, gy - p / 6 * gh, 7, 0, 7); ctx.fill();
      v._s = [p, V, T];
    },
    out: v => { const s = v._s || [0, 0, 0]; return api.R('$p=' + fx(s[0]) + '$<br>$V=' + fx(s[1]) + '$<br>$T=' + fx(s[2], 0) + '\\u{K}$<br>$\\frac{pV}{T}=' + fx(s[0] * s[1] / s[2] * 100) + '$', 'thermo'); }
  }) };

  S.refraction = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الانكسار والانعكاس الكلي (قانون سنل)', 'Refraction & total internal reflection (Snell)', '折射与全反射'),
    ctrls: [{ id: 'i', label: 'i', min: 0, max: 89, val: 40, unit: '°' }, { id: 'n1', label: 'n₁', min: 1, max: 2.4, step: 0.05, val: 1.5 }, { id: 'n2', label: 'n₂', min: 1, max: 2.4, step: 0.05, val: 1 }],
    draw(ctx, v, t, W, H) {
      const cx = W / 2 - 40, cy = H / 2; ctx.fillStyle = 'rgba(47,95,179,.14)'; ctx.fillRect(0, 0, W, cy); txt(ctx, 'n₁ = ' + v.n1, 16, 26, C.blue, 14); txt(ctx, 'n₂ = ' + v.n2, 16, H - 16, css('--muted'), 14);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke(); ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx, H - 20); ctx.stroke(); ctx.setLineDash([]);
      const ir = v.i * Math.PI / 180, L = 170; arrow(ctx, cx - L * Math.sin(ir), cy - L * Math.cos(ir), cx, cy, C.red, 3);
      const sr = v.n1 / v.n2 * Math.sin(ir), tir = sr > 1;
      ctx.globalAlpha = tir ? 1 : 0.35; arrow(ctx, cx, cy, cx + L * Math.sin(ir), cy - L * Math.cos(ir), C.red, tir ? 3 : 2); ctx.globalAlpha = 1;
      if (!tir) { const r = Math.asin(sr); arrow(ctx, cx, cy, cx + L * Math.sin(r), cy + L * Math.cos(r), C.gold, 3); }
    },
    out: v => { const sr = v.n1 / v.n2 * Math.sin(v.i * Math.PI / 180), C0 = v.n1 > v.n2 ? Math.asin(v.n2 / v.n1) * 180 / Math.PI : null;
      return api.R('$n_1\\sin i=n_2\\sin r$<br>' + (sr > 1 ? '<b style="color:' + C.red + '">' + tr(api, 'انعكاس كلي!', 'Total internal reflection!', '发生全反射！') + '</b>' : '$r=' + fx(Math.asin(sr) * 180 / Math.PI, 1) + '°$') + (C0 ? '<br>$C=' + fx(C0, 1) + '°$' : '<br>' + tr(api, 'لا انعكاس كلي (n₁ ≤ n₂)', 'no TIR (n₁ ≤ n₂)', '不会全反射')), 'optics'); }
  }) };

  S.doubleslit = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'تجربة يونغ ذات الشقين', 'Young’s double‑slit experiment', '杨氏双缝干涉'),
    ctrls: [{ id: 'lam', label: 'λ', min: 400, max: 700, step: 10, val: 600, unit: ' nm' }, { id: 'd', label: 'd', min: 0.1, max: 1, step: 0.05, val: 0.3, unit: ' mm' }, { id: 'L', label: 'L', min: 0.5, max: 3, step: 0.1, val: 1.5, unit: ' m' }],
    draw(ctx, v, t, W, H) {
      const col = l => { const h = (700 - l) / 300 * 270; return 'hsl(' + h + ',90%,50%)'; }, dx = v.L * v.lam * 1e-9 / (v.d * 1e-3) * 1000;
      ctx.fillStyle = '#111'; ctx.fillRect(W - 140, 20, 100, H - 40);
      for (let y = 20; y < H - 20; y++) { const mm = (y - H / 2) / 18, I = Math.cos(Math.PI * mm / dx) ** 2; ctx.globalAlpha = I; ctx.fillStyle = col(v.lam); ctx.fillRect(W - 140, y, 100, 1); } ctx.globalAlpha = 1;
      ctx.fillStyle = css('--ink'); ctx.fillRect(160, 20, 8, H / 2 - 20 - v.d * 40); ctx.fillRect(160, H / 2 - v.d * 40 + 6, 8, v.d * 80 - 12); ctx.fillRect(160, H / 2 + v.d * 40, 8, H / 2 - 20 - v.d * 40);
      ctx.strokeStyle = col(v.lam); ctx.globalAlpha = 0.5; for (let r = 10; r < 400; r += 22) { [H / 2 - v.d * 40 + 3, H / 2 + v.d * 40 - 3].forEach(sy => { ctx.beginPath(); ctx.arc(168, sy, r, -1.2, 1.2); ctx.stroke(); }); } ctx.globalAlpha = 1;
      for (let x = 30; x < 150; x += 16) { ctx.strokeStyle = col(v.lam); ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, H - 40); ctx.stroke(); }
    },
    out: v => api.R('$\\Delta x=\\frac{L}{d}\\lambda=' + fx(v.L * v.lam * 1e-9 / (v.d * 1e-3) * 1000) + '\\u{mm}$<br>' + tr(api, 'λ أكبر ← هدب أعرض', 'larger λ → wider fringes', '波长越长条纹越宽'), 'optics')
  }) };

  S.photoelectric = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الظاهرة الكهروضوئية', 'Photoelectric effect', '光电效应'), anim: true,
    ctrls: [{ id: 'f', label: 'ν', min: 3, max: 15, step: 0.5, val: 8, unit: '×10¹⁴ Hz' }, { id: 'I', label: tr(api, 'الشدة', 'intensity', '光强'), min: 1, max: 10, val: 5 }, { id: 'W0', type: 'select', label: tr(api, 'الفلز', 'metal', '金属'), opts: ['Cs (1.9 eV)', 'Na (2.3 eV)', 'Zn (3.3 eV)'] }],
    draw(ctx, v, t, W, H) {
      const Wf = [1.9, 2.3, 3.3][v.W0], E = 4.136e-15 * v.f * 1e14, Ek = E - Wf;
      ctx.fillStyle = css('--muted'); ctx.fillRect(60, 60, 30, H - 120); txt(ctx, ['Cs', 'Na', 'Zn'][v.W0], 62, 52, css('--ink'), 14);
      const col = 'hsl(' + Math.max(0, 280 - (v.f - 4) * 30) + ',85%,55%)';
      for (let i = 0; i < v.I * 2; i++) { const y = 80 + i * (H - 160) / (v.I * 2), x = 300 - ((t * 200 + i * 37) % 210); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 30; k++) { const xx = x + k, yy = y + 5 * Math.sin(k * 0.8); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
      if (Ek > 0) for (let i = 0; i < v.I * 2; i++) { const y = 80 + i * (H - 160) / (v.I * 2) + 10, x = 95 + ((t * 60 * Math.sqrt(Ek) * 2 + i * 53) % (W - 140)); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); txt(ctx, 'e⁻', x + 6, y - 4, C.blue, 10); }
    },
    out: v => { const Wf = [1.9, 2.3, 3.3][v.W0], E = 4.136e-15 * v.f * 1e14, Ek = E - Wf;
      return api.R('$h\\nu=' + fx(E) + '\\u{eV}$<br>$W_0=' + Wf + '\\u{eV}$<br>' + (Ek > 0 ? '$E_k=h\\nu-W_0=' + fx(Ek) + '\\u{eV}$' : '<b style="color:' + C.red + '">' + tr(api, 'لا انبعاث — مهما زادت الشدة!', 'No emission — whatever the intensity!', '不发生光电效应！') + '</b>'), 'optics'); }
  }) };

  S.bohr = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'نموذج بور: انتقالات الإلكترون والطيف', 'Bohr model: electron jumps & spectrum', '玻尔模型：能级跃迁'), anim: true,
    ctrls: [{ id: 'n', label: tr(api, 'من المستوى n', 'from level n', '从 n 能级'), min: 2, max: 6, val: 3 }, { id: 'm', label: tr(api, 'إلى المستوى m', 'to level m', '到 m 能级'), min: 1, max: 5, val: 2 }],
    draw(ctx, v, t, W, H) {
      const cx = 200, cy = H / 2; ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
      for (let k = 1; k <= 6; k++) { ctx.strokeStyle = k === v.n ? C.gold : k === v.m ? C.blue : css('--line'); ctx.lineWidth = k === v.n || k === v.m ? 2.5 : 1; ctx.beginPath(); ctx.arc(cx, cy, k * 26, 0, 7); ctx.stroke(); }
      const m = Math.min(v.m, v.n - 1), ph = (t * 0.7) % 1, r = (ph < 0.5 ? v.n : m) * 26; ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(cx + r * Math.cos(t * 2), cy + r * Math.sin(t * 2), 6, 0, 7); ctx.fill();
      const E = n => -13.6 / n / n, x0 = 400, sc = 17; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 1.5;
      for (let k = 1; k <= 6; k++) { const y = 40 - E(k) * sc; ctx.strokeStyle = k === v.n || k === m ? C.gold : css('--muted'); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 180, y); ctx.stroke(); txt(ctx, 'n=' + k + '  ' + fx(E(k)) + ' eV', x0 + 186, y + 4, css('--muted'), 11); }
      arrow(ctx, x0 + 90, 40 - E(v.n) * sc, x0 + 90, 40 - E(m) * sc, C.red, 2.5);
    },
    out: v => { const m = Math.min(v.m, v.n - 1), dE = 13.6 * (1 / m / m - 1 / v.n / v.n), lam = 1240 / dE;
      return api.R('$h\\nu=E_n-E_m=' + fx(dE) + '\\u{eV}$<br>$\\lambda=' + fx(lam, 0) + '\\u{nm}$<br>' + tr(api, 'عدد الخطوط من n', 'lines from n', '谱线条数') + ': $C_{' + v.n + '}^2=' + v.n * (v.n - 1) / 2 + '$', 'optics'); }
  }) };

  /* ============================ CHEMISTRY ============================ */
  S.states = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حالات المادة: صلب، سائل، غاز', 'States of matter: solid, liquid, gas', '物质三态'), anim: true,
    ctrls: [{ id: 'T', label: 'T', min: -50, max: 150, step: 5, val: 20, unit: ' °C' }],
    draw(ctx, v, t, W, H) {
      const st = v.T < 0 ? 0 : v.T < 100 ? 1 : 2; if (!v._p) v._p = Array.from({ length: 64 }, (_, i) => ({ gx: i % 8, gy: Math.floor(i / 8), x: 0, y: 0, a: Math.random() * 7 }));
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.strokeRect(150, 30, 340, H - 60);
      v._p.forEach(p => { let x, y; if (st === 0) { x = 230 + p.gx * 26 + Math.sin(t * 8 + p.a) * 2; y = H - 60 - p.gy * 26 + Math.cos(t * 8 + p.a) * 2; }
        else if (st === 1) { x = 170 + ((p.gx * 40 + t * 20 * Math.cos(p.a) + 300) % 300); y = H - 50 - p.gy * 18 - Math.sin(t + p.a) * 6; }
        else { p.x = (p.x || 300) + 4 * Math.cos(p.a); p.y = (p.y || 200) + 4 * Math.sin(p.a); if (p.x < 160 || p.x > 480) p.a = Math.PI - p.a; if (p.y < 40 || p.y > H - 40) p.a = -p.a; x = p.x; y = p.y; }
        ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); });
    },
    out: v => api.R('<b>' + [tr(api, 'صلب (جليد)', 'Solid (ice)', '固态（冰）'), tr(api, 'سائل (ماء)', 'Liquid (water)', '液态（水）'), tr(api, 'غاز (بخار)', 'Gas (steam)', '气态（水蒸气）')][v.T < 0 ? 0 : v.T < 100 ? 1 : 2] + '</b><br>' + tr(api, 'تغير الحالة تغير فيزيائي: نفس الجزيئات ' , 'A change of state is physical: same molecules ', '状态变化是物理变化：分子不变 ') + '$\\ce{H2O}$', 'chem')
  }) };

  S.mole = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'حاسبة المول: الكتلة ↔ المولات ↔ الجسيمات ↔ الحجم', 'Mole calculator: mass ↔ moles ↔ particles ↔ volume', '物质的量换算'),
    ctrls: [{ id: 's', type: 'select', label: tr(api, 'المادة', 'Substance', '物质'), opts: ['H₂ (2)', 'O₂ (32)', 'H₂O (18)', 'CO₂ (44)', 'NaCl (58.5)', 'CaCO₃ (100)'] }, { id: 'm', label: 'm', min: 1, max: 200, val: 44, unit: ' g' }],
    draw(ctx, v, t, W, H) {
      const M = [2, 32, 18, 44, 58.5, 100][v.s], n = v.m / M, k = Math.min(60, Math.round(n * 20));
      const steps = [['m', fx(v.m) + ' g'], ['n', fx(n) + ' mol'], ['N', (n * 6.02).toFixed(2) + '×10²³'], ['V', [0, 1, 3].includes(v.s) ? fx(n * 22.4) + ' L' : '—']];
      steps.forEach(([a, b], i) => { const x = 30 + i * 150; ctx.fillStyle = [C.blue, C.green, C.violet, C.gold][i]; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, 40, 130, 70, 14) : ctx.rect(x, 40, 130, 70); ctx.fill(); txt(ctx, a, x + 12, 66, '#fff', 18); txt(ctx, b, x + 12, 96, '#fff', 15); if (i < 3) arrow(ctx, x + 132, 75, x + 148, 75, css('--ink'), 2); });
      for (let i = 0; i < k; i++) { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(60 + (i % 15) * 36, 160 + Math.floor(i / 15) * 36, 12, 0, 7); ctx.fill(); }
    },
    out: v => { const M = [2, 32, 18, 44, 58.5, 100][v.s]; return api.R('$n=\\frac{m}{M}=\\frac{' + v.m + '}{' + M + '}=' + fx(v.m / M) + '\\u{mol}$<br>$N=nN_A$<br>' + tr(api, 'الحجم للغازات فقط: V = 22.4 n', 'Volume only for gases: V = 22.4 n', '气体体积 V=22.4n'), 'chem'); }
  }) };

  S.dilution = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'التخفيف: c₁V₁ = c₂V₂', 'Dilution: c₁V₁ = c₂V₂', '溶液稀释'),
    ctrls: [{ id: 'c1', label: 'c₁', min: 0.5, max: 5, step: 0.5, val: 2, unit: ' mol/L' }, { id: 'V1', label: 'V₁', min: 50, max: 500, step: 50, val: 100, unit: ' mL' }, { id: 'V2', label: 'V₂', min: 100, max: 1000, step: 50, val: 400, unit: ' mL' }],
    draw(ctx, v, t, W, H) {
      const c2 = v.c1 * v.V1 / Math.max(v.V1, v.V2);
      const beaker = (x, V, c, lab) => { const bh = 260, h = V / 1000 * bh; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, H - 30 - bh); ctx.lineTo(x, H - 30); ctx.lineTo(x + 140, H - 30); ctx.lineTo(x + 140, H - 30 - bh); ctx.stroke(); ctx.fillStyle = 'rgba(15,138,122,' + Math.min(0.9, c / 5 + 0.08) + ')'; ctx.fillRect(x + 2, H - 32 - h, 136, h); txt(ctx, lab, x + 40, H - 8, css('--ink'), 14); };
      beaker(80, v.V1, v.c1, tr(api, 'قبل', 'before', '稀释前')); arrow(ctx, 250, H / 2, 330, H / 2, C.gold, 3); beaker(360, Math.max(v.V1, v.V2), c2, tr(api, 'بعد', 'after', '稀释后'));
    },
    out: v => api.R('$c_2=\\frac{c_1V_1}{V_2}=' + fx(v.c1 * v.V1 / Math.max(v.V1, v.V2)) + '\\u{mol/L}$<br>$n=' + fx(v.c1 * v.V1 / 1000, 3) + '\\u{mol}$ ' + tr(api, 'ثابت', 'constant', '不变'), 'chem')
  }) };

  S.atom = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'ابنِ ذرة: بروتونات، نيوترونات، إلكترونات', 'Build an atom: protons, neutrons, electrons', '原子结构'), anim: true,
    ctrls: [{ id: 'Z', label: 'Z (p⁺)', min: 1, max: 20, val: 6 }, { id: 'N', label: 'N (n⁰)', min: 0, max: 22, val: 6 }, { id: 'e', label: 'e⁻', min: 0, max: 22, val: 6 }],
    draw(ctx, v, t, W, H) {
      const cx = W / 2 - 60, cy = H / 2, sh = [2, 8, 8, 4]; let left = v.e;
      for (let i = 0; i < v.Z + v.N; i++) { const a = i * 2.4, r = 4 * Math.sqrt(i); ctx.fillStyle = i < v.Z ? C.red : css('--muted'); ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 6, 0, 7); ctx.fill(); }
      sh.forEach((cap, k) => { const R = 50 + k * 36; ctx.strokeStyle = css('--line'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); const ne = Math.min(cap, Math.max(0, left)); left -= ne; for (let j = 0; j < ne; j++) { const a = j / ne * 2 * Math.PI + t * (0.8 - k * 0.15); ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 6, 0, 7); ctx.fill(); } });
    },
    out: v => { const sym = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'][v.Z], ch = v.Z - v.e;
      return api.R('$^{' + (v.Z + v.N) + '}_{' + v.Z + '}' + sym + (ch ? '^{' + (Math.abs(ch) > 1 ? Math.abs(ch) : '') + (ch > 0 ? '+' : '-') + '}' : '') + '$<br>$A=Z+N=' + (v.Z + v.N) + '$<br>' + (ch === 0 ? tr(api, 'ذرة متعادلة', 'neutral atom', '中性原子') : ch > 0 ? tr(api, 'أيون موجب', 'cation', '阳离子') : tr(api, 'أيون سالب', 'anion', '阴离子')), 'chem'); }
  }) };

  S.periodic = { mount: (el, api) => { const E = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' '); const EN = [2.2, 0, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, 0, 0.93, 1.31, 1.61, 1.9, 2.19, 2.58, 3.16, 0, 0.82, 1]; const RAD = [37, 32, 152, 112, 85, 77, 75, 73, 71, 69, 186, 160, 143, 117, 110, 104, 99, 97, 227, 197];
    const pos = z => { if (z === 1) return [0, 0]; if (z === 2) return [17, 0]; if (z <= 10) return [z <= 4 ? z - 3 : z + 7, 1]; if (z <= 18) return [z <= 12 ? z - 11 : z - 1, 2]; return [z - 19, 3]; };
    return lab(el, api, { title: tr(api, 'الجدول الدوري: اضغط على عنصر', 'Periodic table: tap an element', '元素周期表（点击元素）'), h: 300,
      ctrls: [{ id: 'mode', type: 'select', label: tr(api, 'التلوين حسب', 'Colour by', '着色依据'), opts: [tr(api, 'نصف القطر', 'atomic radius', '原子半径'), tr(api, 'السالبية الكهربائية', 'electronegativity', '电负性')] }],
      click(v, x, y) { const col = Math.floor((x - 10) / 34), row = Math.floor((y - 20) / 50); for (let z = 1; z <= 20; z++) { const p = pos(z); if (p[0] === col && p[1] === row) v.sel = z; } },
      draw(ctx, v, t, W, H) { for (let z = 1; z <= 20; z++) { const [c, r] = pos(z), x = 10 + c * 34, y = 20 + r * 50, val = v.mode ? EN[z - 1] / 4 : RAD[z - 1] / 230; ctx.fillStyle = 'rgba(' + (v.mode ? '176,38,58,' : '47,95,179,') + (0.15 + val * 0.8) + ')'; ctx.fillRect(x, y, 32, 46); if (v.sel === z) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.strokeRect(x, y, 32, 46); } txt(ctx, z, x + 3, y + 12, css('--ink'), 10); txt(ctx, E[z - 1], x + 6, y + 34, css('--ink'), 15); } },
      out: v => v.sel ? api.R('<b>' + E[v.sel - 1] + '</b> · Z = ' + v.sel + '<br>r ≈ ' + RAD[v.sel - 1] + ' pm<br>χ = ' + (EN[v.sel - 1] || '—') + '<br>' + tr(api, 'الدورة', 'period', '周期') + ' ' + (pos(v.sel)[1] + 1), 'chem') : tr(api, 'عبر الدورة: نصف القطر ↓ والسالبية ↑', 'Across a period: radius ↓, electronegativity ↑', '同周期：半径减小，电负性增大') }); } };

  S.bonds = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الروابط: أيونية أم تساهمية؟', 'Bonds: ionic or covalent?', '离子键与共价键'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'المركب', 'Compound', '物质'), opts: ['NaCl', 'H₂O', 'Cl₂', 'CO₂', 'NaOH'] }],
    draw(ctx, v, t, W, H) {
      const cy = H / 2, at = (x, y, s, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 34, 0, 7); ctx.fill(); txt(ctx, s, x - 12, y + 7, '#fff', 20); };
      if (v.k === 0) { const d = 8 * Math.sin(t * 2); at(W / 2 - 90, cy, 'Na⁺', C.violet, 30); at(W / 2 + 90, cy, 'Cl⁻', C.green, 42); const ex = W / 2 - 60 + ((t * 60) % 120); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(ex, cy - 50 + d, 7, 0, 7); ctx.fill(); txt(ctx, 'e⁻', ex - 6, cy - 62 + d, C.gold, 12); }
      else if (v.k === 1) { at(W / 2, cy, 'O', C.red, 40); at(W / 2 - 80, cy + 50, 'H', C.blue, 24); at(W / 2 + 80, cy + 50, 'H', C.blue, 24); }
      else if (v.k === 2) { at(W / 2 - 50, cy, 'Cl', C.green, 40); at(W / 2 + 50, cy, 'Cl', C.green, 40); }
      else if (v.k === 3) { at(W / 2, cy, 'C', css('--muted'), 34); at(W / 2 - 100, cy, 'O', C.red, 38); at(W / 2 + 100, cy, 'O', C.red, 38); }
      else { at(W / 2 - 120, cy, 'Na⁺', C.violet, 30); at(W / 2 + 20, cy, 'O', C.red, 38); at(W / 2 + 100, cy, 'H', C.blue, 24); }
      if (v.k) { ctx.fillStyle = C.gold; const pts = v.k === 1 ? [[W / 2 - 40, cy + 25], [W / 2 + 40, cy + 25]] : v.k === 2 ? [[W / 2, cy - 6], [W / 2, cy + 6]] : v.k === 3 ? [[W / 2 - 50, cy - 6], [W / 2 - 50, cy + 6], [W / 2 + 50, cy - 6], [W / 2 + 50, cy + 6]] : [[W / 2 + 62, cy]]; pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x + 3 * Math.sin(t * 3), y, 5, 0, 7); ctx.fill(); }); }
    },
    out: v => [tr(api, 'أيونية: انتقال إلكترون', 'Ionic: electron transfer', '离子键：电子转移'), tr(api, 'تساهمية قطبية؛ جزيء قطبي', 'Polar covalent; polar molecule', '极性共价键；极性分子'), tr(api, 'تساهمية غير قطبية', 'Non‑polar covalent', '非极性共价键'), tr(api, 'روابط قطبية لكن الجزيء خطي غير قطبي', 'Polar bonds, linear non‑polar molecule', '极性键、非极性分子'), tr(api, 'أيونية + تساهمية داخل OH⁻', 'Ionic + covalent inside OH⁻', '离子键+共价键')][v.k]
  }) };

  S.redox = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الأكسدة والاختزال: تتبّع الإلكترونات', 'Redox: follow the electrons', '氧化还原：电子转移'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'التفاعل', 'Reaction', '反应'), opts: ['Zn + Cu²⁺', '2Fe²⁺ + Cl₂', '2Na + Cl₂', 'H₂ + CuO'] }],
    draw(ctx, v, t, W, H) {
      const R = [['Zn', '0→+2', 'Cu²⁺', '+2→0', 2], ['Fe²⁺', '+2→+3', 'Cl₂', '0→−1', 2], ['Na', '0→+1', 'Cl₂', '0→−1', 2], ['H₂', '0→+1', 'Cu(CuO)', '+2→0', 2]][v.k];
      const box = (x, c, a, b, lab) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, H / 2, 60, 0, 7); ctx.fill(); txt(ctx, a, x - 30, H / 2 + 6, '#fff', 20); txt(ctx, b, x - 34, H / 2 + 90, css('--ink'), 15); txt(ctx, lab, x - 50, H / 2 - 80, c, 15); };
      box(150, C.blue, R[0], R[1], tr(api, 'مختزِل (يتأكسد)', 'reducing agent (oxidised)', '还原剂（被氧化）')); box(W - 150, C.red, R[2], R[3], tr(api, 'مؤكسِد (يُختزل)', 'oxidising agent (reduced)', '氧化剂（被还原）'));
      for (let i = 0; i < R[4]; i++) { const p = ((t * 0.6 + i / R[4]) % 1), x = 210 + p * (W - 420); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x, H / 2 - 10 + i * 20, 8, 0, 7); ctx.fill(); txt(ctx, 'e⁻', x - 7, H / 2 - 20 + i * 20, C.gold, 12); }
    },
    out: () => tr(api, 'الإلكترونات المفقودة = المكتسبة. «يفقد ← يتأكسد».', 'Electrons lost = electrons gained. “Lose → oxidised”.', '得失电子守恒：失电子被氧化。')
  }) };

  S.ions = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'التفاعلات الأيونية: تكوّن الراسب', 'Ionic reactions: precipitate formation', '离子反应：生成沉淀'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'المزيج', 'Mix', '混合'), opts: ['AgNO₃ + NaCl', 'BaCl₂ + Na₂SO₄', 'NaCl + KNO₃'] }, { id: 'go', type: 'button', label: '↺', on: v => v._reset() }],
    draw(ctx, v, t, W, H) {
      const pr = [['Ag⁺', 'Cl⁻', 'AgCl↓'], ['Ba²⁺', 'SO₄²⁻', 'BaSO₄↓'], ['Na⁺', 'NO₃⁻', '—']][v.k], react = v.k < 2, ph = Math.min(1, t / 3);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, 40); ctx.lineTo(150, H - 30); ctx.lineTo(490, H - 30); ctx.lineTo(490, 40); ctx.stroke();
      for (let i = 0; i < 8; i++) { const sx = 180 + (i % 4) * 75, sy = 80 + Math.floor(i / 4) * 80, ty = H - 50 - Math.floor(i / 4) * 12, x = react ? sx + (i % 2 ? -1 : 1) * 10 * ph : sx + 10 * Math.sin(t + i), y = react ? sy + (ty - sy) * ph * ph : sy + 8 * Math.cos(t * 1.3 + i);
        ctx.fillStyle = i % 2 ? C.green : C.violet; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); txt(ctx, i % 2 ? pr[1] : pr[0], x - 14, y + 5, '#fff', 11); }
      if (react && ph >= 1) txt(ctx, pr[2], 290, H - 70, C.red, 18);
    },
    out: v => api.R([ '$\\ce{Ag^+ + Cl^- -> AgCl}$', '$\\ce{Ba^2+ + SO4^2- -> BaSO4}$', tr(api, 'لا راسب ولا غاز ولا ماء ← لا تفاعل', 'No precipitate, gas or water → no reaction', '无沉淀、气体或水生成，不反应')][v.k], 'chem')
  }) };

  S.equilibrium = { mount: (el, api) => { let shift = 0; return lab(el, api, {
    title: tr(api, 'مبدأ لوشاتلييه: ' , 'Le Chatelier: ', '勒夏特列原理：') + 'N₂ + 3H₂ ⇌ 2NH₃ (ΔH < 0)', anim: true,
    ctrls: [{ id: 'T', label: 'T', min: -2, max: 2, val: 0 }, { id: 'P', label: 'p', min: -2, max: 2, val: 0 }, { id: 'c', label: '[N₂]', min: -2, max: 2, val: 0 }, { id: 'cat', type: 'select', label: tr(api, 'حفاز', 'catalyst', '催化剂'), opts: [tr(api, 'بدون', 'none', '无'), tr(api, 'مع', 'added', '有')] }],
    draw(ctx, v, t, W, H) {
      const target = -v.T * 0.6 + v.P * 0.6 + v.c * 0.4; shift += (target - shift) * (v.cat ? 0.08 : 0.03);
      const prod = 0.5 + shift * 0.2, reac = 1 - prod; const bw = 120;
      [[reac, C.blue, 'N₂ + H₂'], [prod, C.green, 'NH₃']].forEach(([f, c, l], i) => { const x = 150 + i * 220, h = Math.max(5, f * 240); ctx.fillStyle = c; ctx.fillRect(x, H - 50 - h, bw, h); txt(ctx, l, x + 20, H - 22, css('--ink'), 16); });
      const dir = target > 0.05 ? '→' : target < -0.05 ? '←' : '⇌'; txt(ctx, dir, W / 2 - 14, 60, C.red, 40);
    },
    out: v => { const tg = -v.T * 0.6 + v.P * 0.6 + v.c * 0.4; return (tg > 0.05 ? tr(api, 'ينزاح للأمام (نحو NH₃)', 'Shifts forward (toward NH₃)', '正向移动') : tg < -0.05 ? tr(api, 'ينزاح للخلف', 'Shifts backward', '逆向移动') : tr(api, 'متزن', 'At equilibrium', '平衡')) + '<br>' + tr(api, 'الحفاز يسرّع الوصول فقط', 'Catalyst only speeds it up', '催化剂只加快达到平衡'); }
  }); } };

  S.enthalpy = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'مخطط الطاقة: طارد أم ماص؟', 'Energy profile: exo‑ or endothermic?', '反应能量图'),
    ctrls: [{ id: 'dH', label: 'ΔH', min: -200, max: 200, step: 10, val: -100, unit: ' kJ' }, { id: 'Ea', label: 'Ea', min: 20, max: 250, step: 10, val: 120, unit: ' kJ' }, { id: 'cat', type: 'select', label: tr(api, 'حفاز', 'catalyst', '催化剂'), opts: [tr(api, 'بدون', 'none', '无'), tr(api, 'مع', 'added', '有')] }],
    draw(ctx, v, t, W, H) {
      const y0 = H / 2 + 20, sc = 0.7, yR = y0, yP = y0 - v.dH * sc, pk = (Ea) => Math.min(yR, yP) - Math.max(10, Ea * sc - Math.max(0, yR - Math.min(yR, yP)));
      const curve = (Ea, c, dash) => { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(40, yR); ctx.lineTo(160, yR); const top = yR - Ea * sc; ctx.bezierCurveTo(240, yR, 260, top, 320, top); ctx.bezierCurveTo(380, top, 400, yP, 480, yP); ctx.lineTo(W - 30, yP); ctx.stroke(); ctx.setLineDash([]); };
      curve(v.Ea, C.red); if (v.cat) curve(v.Ea * 0.5, C.green, [6, 6]);
      arrow(ctx, 560, yR, 560, yP, C.gold, 2.5, 'ΔH'); txt(ctx, tr(api, 'متفاعلات', 'reactants', '反应物'), 50, yR - 8, css('--muted'), 13); txt(ctx, tr(api, 'نواتج', 'products', '生成物'), 490, yP - 8, css('--muted'), 13);
    },
    out: v => api.R((v.dH < 0 ? '<b style="color:' + C.red + '">' + tr(api, 'طارد للحرارة', 'Exothermic', '放热反应') + '</b>' : '<b style="color:' + C.blue + '">' + tr(api, 'ماص للحرارة', 'Endothermic', '吸热反应') + '</b>') + '<br>$\\Delta H=' + v.dH + '\\u{kJ/mol}$<br>' + tr(api, 'الحفاز يخفض طاقة التنشيط ولا يغير ΔH', 'A catalyst lowers Ea, not ΔH', '催化剂降低活化能，不改变 ΔH'), 'chem')
  }) };

  S.ph = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'مقياس pH والكواشف', 'pH scale and indicators', 'pH 与指示剂'),
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'المحلول', 'Solution', '溶液'), opts: ['HCl', 'NaOH', 'CH₃COOH', 'NH₃·H₂O', 'NaCl', 'AlCl₃', 'Na₂CO₃'] }, { id: 'e', label: '−lg c', min: 1, max: 4, val: 2 }],
    draw(ctx, v, t, W, H) {
      const c = Math.pow(10, -v.e); const pH = [v.e, 14 - v.e, Math.min(7, v.e + 1.4), Math.max(7, 14 - v.e - 1.4), 7, 4.5, 11][v.k];
      for (let i = 0; i < 14; i++) { ctx.fillStyle = 'hsl(' + (i * 20) + ',75%,52%)'; ctx.fillRect(40 + i * 40, 60, 40, 50); txt(ctx, api.N(i), 52 + i * 40, 130, css('--ink'), 13); }
      const x = 40 + pH * 40; ctx.fillStyle = css('--ink'); ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x - 9, 36); ctx.lineTo(x + 9, 36); ctx.fill();
      const lit = pH < 5 ? '#d33' : pH > 8 ? '#36c' : '#a5a', phe = pH > 8.2 ? '#e6a' : 'rgba(255,255,255,.4)';
      [[lit, tr(api, 'تباع الشمس', 'litmus', '石蕊')], [phe, tr(api, 'فينولفثالين', 'phenolphthalein', '酚酞')]].forEach(([c2, l], i) => { const bx = 150 + i * 220; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.strokeRect(bx, 170, 90, 150); ctx.fillStyle = c2; ctx.fillRect(bx + 2, 220, 86, 98); txt(ctx, l, bx, 345, css('--ink'), 13); });
      v._ph = pH;
    },
    out: v => api.R('$pH\\approx ' + fx(v._ph || 7, 1) + '$<br>' + ((v._ph || 7) < 7 ? tr(api, 'حمضي', 'acidic', '酸性') : (v._ph || 7) > 7 ? tr(api, 'قاعدي', 'basic', '碱性') : tr(api, 'متعادل', 'neutral', '中性')) + (v.k >= 5 ? '<br>' + tr(api, 'بسبب التميؤ', 'due to hydrolysis', '因水解') : ''), 'chem')
  }) };

  S.cell = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'الخلية الجلفانية Zn–Cu', 'Galvanic cell Zn–Cu', '锌铜原电池'), anim: true,
    ctrls: [{ id: 'sw', type: 'select', label: tr(api, 'الدائرة', 'Circuit', '电路'), opts: [tr(api, 'مغلقة', 'closed', '闭合'), tr(api, 'مفتوحة', 'open', '断开')] }],
    draw(ctx, v, t, W, H) {
      const bt = H - 40, bh = 170; [[120, 'Zn', C.blue, 'ZnSO₄'], [400, 'Cu', C.orange, 'CuSO₄']].forEach(([x, m, c, s]) => { ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.strokeRect(x, bt - bh, 150, bh); ctx.fillStyle = 'rgba(47,95,179,.12)'; ctx.fillRect(x + 2, bt - bh + 40, 146, bh - 42); ctx.fillStyle = c; ctx.fillRect(x + 60, bt - bh - 40, 30, bh - 10); txt(ctx, m, x + 64, bt - bh - 48, c, 16); txt(ctx, s, x + 40, bt - 10, css('--muted'), 13); });
      ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(250, bt - bh + 60); ctx.quadraticCurveTo(335, bt - bh - 20, 420, bt - bh + 60); ctx.stroke(); txt(ctx, tr(api, 'قنطرة ملحية', 'salt bridge', '盐桥'), 290, bt - bh - 4, C.gold, 12);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(195, bt - bh - 40); ctx.lineTo(195, 30); ctx.lineTo(475, 30); ctx.lineTo(475, bt - bh - 40); ctx.stroke(); ctx.fillStyle = css('--card'); ctx.beginPath(); ctx.arc(335, 30, 20, 0, 7); ctx.fill(); ctx.stroke(); txt(ctx, 'A', 329, 36, css('--ink'), 14);
      if (v.sw === 0) for (let i = 0; i < 8; i++) { const p = (t * 0.3 + i / 8) % 1, x = 195 + p * 280; ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(x, 30, 5, 0, 7); ctx.fill(); }
      txt(ctx, '(−)', 140, bt - bh - 48, C.blue, 14); txt(ctx, '(+)', 420, bt - bh - 48, C.orange, 14);
    },
    out: v => api.R((v.sw === 0 ? '$\\ce{Zn - 2e^- -> Zn^2+}$ (−)<br>$\\ce{Cu^2+ + 2e^- -> Cu}$ (+)<br>' + tr(api, 'الإلكترونات: Zn ← Cu عبر السلك', 'Electrons: Zn → Cu through the wire', '电子由锌流向铜') : tr(api, 'الدائرة مفتوحة: لا تيار', 'Open circuit: no current', '断路无电流')), 'chem')
  }) };

  S.flame = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'اختبار اللهب والكشف عن الأيونات', 'Flame tests & ion identification', '焰色反应与离子检验'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'العنصر', 'Element', '元素'), opts: ['Na', 'K', 'Cu', 'Ca', 'Li'] }],
    draw(ctx, v, t, W, H) {
      const col = ['#ffcc00', '#b07cff', '#18c47a', '#ff6a2a', '#ff2a55'][v.k], cx = W / 2, by = H - 60;
      ctx.fillStyle = css('--muted'); ctx.fillRect(cx - 20, by, 40, 50);
      for (let i = 0; i < 40; i++) { const a = Math.random(), h = 100 + 120 * Math.random(), x = cx + (Math.random() - 0.5) * 40 * (1 - a); ctx.globalAlpha = 0.08 + 0.1 * Math.random(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, by - h * a, 22 * (1 - a) + 4, 30, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + 120, 60); ctx.lineTo(cx + 10, by - 120 + 10 * Math.sin(t * 3)); ctx.stroke();
    },
    out: v => [tr(api, 'Na: أصفر ذهبي', 'Na: golden yellow', 'Na：黄色'), tr(api, 'K: بنفسجي (عبر زجاج الكوبالت الأزرق)', 'K: violet (through blue cobalt glass)', 'K：紫色（透过蓝色钴玻璃）'), tr(api, 'Cu: أخضر', 'Cu: green', 'Cu：绿色'), tr(api, 'Ca: أحمر برتقالي', 'Ca: brick red', 'Ca：砖红色'), tr(api, 'Li: أحمر قرمزي', 'Li: crimson', 'Li：紫红色')][v.k] + '<br>' + tr(api, 'اختبار اللهب تغير فيزيائي', 'Flame colour is a physical change', '焰色反应是物理变化')
  }) };

  S.molecule = { mount: (el, api) => lab(el, api, {
    title: tr(api, 'نماذج الجزيئات العضوية (دوّارة)', 'Organic molecule models (rotating)', '有机分子模型'), anim: true,
    ctrls: [{ id: 'k', type: 'select', label: tr(api, 'الجزيء', 'Molecule', '分子'), opts: ['CH₄', 'C₂H₄', 'C₂H₂', 'C₂H₅OH', 'CH₃COOH'] }],
    draw(ctx, v, t, W, H) {
      const M = [[['C', 0, 0, 0], ['H', 1, 1, 1], ['H', -1, -1, 1], ['H', -1, 1, -1], ['H', 1, -1, -1]], [['C', -0.7, 0, 0], ['C', 0.7, 0, 0], ['H', -1.3, 1, 0], ['H', -1.3, -1, 0], ['H', 1.3, 1, 0], ['H', 1.3, -1, 0]], [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.7, 0, 0], ['H', 1.7, 0, 0]],
        [['C', -1.2, 0, 0], ['C', 0, 0.5, 0], ['O', 1.2, 0, 0], ['H', 1.9, 0.6, 0], ['H', -1.8, 0.8, 0.4], ['H', -1.6, -0.6, -0.6], ['H', -1.4, -0.4, 0.9], ['H', 0, 1.2, 0.8], ['H', 0.2, 1.1, -0.8]], [['C', -1.1, 0, 0], ['C', 0.3, 0, 0], ['O', 0.9, 1, 0], ['O', 0.9, -1, 0], ['H', 1.8, -1, 0], ['H', -1.6, 0.9, 0.4], ['H', -1.6, -0.6, -0.8], ['H', -1.4, -0.4, 0.9]]][v.k];
      const a = t * 0.8, P = M.map(([e, x, y, z]) => { const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a); return [e, W / 2 - 40 + X * 90, H / 2 - y * 90, Z]; });
      ctx.strokeStyle = css('--muted'); ctx.lineWidth = 5; P.forEach((p, i) => P.forEach((q, j) => { if (j > i && Math.hypot(p[1] - q[1], p[2] - q[2]) < 150 && (p[0] !== 'H' || q[0] !== 'H') && Math.hypot(M[i][1] - M[j][1], M[i][2] - M[j][2], M[i][3] - M[j][3]) < 1.9) { ctx.beginPath(); ctx.moveTo(p[1], p[2]); ctx.lineTo(q[1], q[2]); ctx.stroke(); } }));
      P.slice().sort((p, q) => p[3] - q[3]).forEach(([e, x, y]) => { const c = e === 'C' ? '#444' : e === 'O' ? C.red : '#ddd'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, e === 'H' ? 14 : 22, 0, 7); ctx.fill(); ctx.strokeStyle = css('--ink'); ctx.lineWidth = 1; ctx.stroke(); txt(ctx, e, x - 5, y + 5, e === 'H' ? '#333' : '#fff', 13); });
    },
    out: v => [tr(api, 'ميثان: رباعي الأوجه، استبدال', 'Methane: tetrahedral, substitution', '甲烷：正四面体，取代反应'), tr(api, 'إيثين: رابطة مزدوجة، إضافة', 'Ethene: C=C, addition', '乙烯：碳碳双键，加成'), tr(api, 'إيثاين: رابطة ثلاثية، خطي', 'Ethyne: C≡C, linear', '乙炔：碳碳三键，直线形'), tr(api, 'إيثانول: مجموعة –OH', 'Ethanol: –OH group', '乙醇：羟基'), tr(api, 'حمض الأسيتيك: مجموعة –COOH', 'Acetic acid: –COOH group', '乙酸：羧基')][v.k]
  }) };

  /* ============================ CHINESE ============================ */
  function speak(s) { try { const u = new SpeechSynthesisUtterance(s); u.lang = 'zh-CN'; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* speech unavailable */ } }
  function zhPanel(el, api, title, body) { el.innerHTML = '<div class="sim"><div class="sim-h"><span class="dot"></span>' + title + '</div><div style="padding:16px">' + body + '</div></div>'; }

  S.tones = { mount: (el, api) => {
    const items = [['mā', '妈', tr(api, 'أم', 'mother', '')], ['má', '麻', tr(api, 'قنب', 'hemp', '')], ['mǎ', '马', tr(api, 'حصان', 'horse', '')], ['mà', '骂', tr(api, 'يوبّخ', 'scold', '')]];
    zhPanel(el, api, tr(api, 'النغمات الأربع — اضغط لتسمع', 'The four tones — tap to listen', '四个声调——点击收听'),
      '<svg viewBox="0 0 600 200" style="width:100%;height:auto" direction="ltr"><g stroke-width="6" fill="none" stroke-linecap="round">' +
      '<path d="M30,40 L130,40" stroke="' + C.red + '"/><path d="M180,140 L280,40" stroke="' + C.blue + '"/><path d="M330,80 Q370,170 430,50" stroke="' + C.green + '"/><path d="M480,40 L580,160" stroke="' + C.violet + '"/></g>' +
      '<g font-size="22" font-family="Manrope" fill="var(--ink)"><text x="60" y="190">1</text><text x="220" y="190">2</text><text x="370" y="190">3</text><text x="520" y="190">4</text></g></svg>' +
      '<div class="grid g4" style="margin-top:10px">' + items.map((it, i) => '<button class="card" data-s="' + it[1] + '" style="cursor:pointer;text-align:center"><div class="zh" style="font-size:44px;color:' + [C.red, C.blue, C.green, C.violet][i] + '">' + it[1] + '</div><div class="py" style="font-size:20px">' + it[0] + '</div><div class="muted">' + it[2] + '</div></button>').join('') + '</div>' +
      '<p class="muted" style="margin-top:12px">' + tr(api, 'جرّب الكلمات متعددة القراءات:', 'Try polyphonic words:', '多音字：') + ' ' + window.ZH.poly.slice(0, 6).map(p => '<button class="pill" data-s="' + p[1] + '">' + p[1] + ' ' + p[2] + '</button> <button class="pill" data-s="' + p[3] + '">' + p[3] + ' ' + p[4] + '</button>').join(' ') + '</p>');
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => speak(b.dataset.s));
  } };

  S.radicals = { mount: (el, api) => {
    const R = window.ZH.radicals; let i = 0;
    const draw = () => { const r = R[i]; zhPanel(el, api, tr(api, 'الجذور: خمّن المعنى', 'Radicals: guess the meaning', '部首：猜意思'),
      '<div class="row" style="justify-content:center;gap:30px"><div class="zh" style="font-size:96px;color:var(--chinese)">' + r[0] + '</div><div><div style="font-size:20px;font-weight:700">' + (api.lang === 'ar' ? r[2] : r[1]) + '</div><div class="zh" style="font-size:30px;letter-spacing:.2em">' + r[3].split(' ').map(c => '<button class="pill zh" data-s="' + c + '" style="font-size:24px">' + c + '</button>').join(' ') + '</div></div></div>' +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost sm" id="rp">‹</button><span class="muted">' + api.N(i + 1) + ' / ' + api.N(R.length) + '</span><button class="btn ghost sm" id="rn">›</button></div>');
      el.querySelector('#rp').onclick = () => { i = (i + R.length - 1) % R.length; draw(); }; el.querySelector('#rn').onclick = () => { i = (i + 1) % R.length; draw(); };
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => speak(b.dataset.s)); };
    draw();
  } };

  S.flashcards = { mount: (el, api) => {
    const W = window.ZH.words; let deck = W.slice(), i = 0, known = 0;
    const filt = [['all', tr(api, 'الكل', 'All', '全部')], ['c', tr(api, 'عامة', 'Core', '常用')], ['s', tr(api, 'علمية', 'Science', '理科')], ['h', tr(api, 'إنسانية', 'Humanities', '文科')]];
    const draw = () => { const w = deck[i % deck.length];
      zhPanel(el, api, tr(api, 'بطاقات المفردات — اضغط البطاقة لقلبها', 'Vocabulary flashcards — tap to flip', '词汇卡片——点击翻转'),
        '<div class="seg" style="margin-bottom:12px">' + filt.map(f => '<button data-f="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>' +
        '<div class="flash" id="fc"><div class="flash-in"><div class="flash-f"><div class="hz">' + w[0] + '</div><div class="muted">' + tr(api, 'اضغط للقلب', 'tap to flip', '点击翻转') + '</div></div><div class="flash-b"><div class="zh" style="font-size:34px">' + w[0] + '</div><div class="py" style="font-size:22px">' + w[1] + '</div><div style="font-size:20px;font-weight:700">' + (api.lang === 'ar' ? w[3] : w[2]) + '</div></div></div></div>' +
        '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost sm" id="sp">🔊 ' + api.t('listen') + '</button><button class="btn ghost sm" id="nx">' + api.t('next') + ' ›</button><button class="btn sm" id="kn">✓ ' + tr(api, 'أعرفها', 'I know it', '认识') + '</button><span class="muted">' + api.N(known) + ' ✓ · ' + api.N(i % deck.length + 1) + '/' + api.N(deck.length) + '</span></div>');
      el.querySelector('#fc').onclick = e => e.currentTarget.classList.toggle('flip');
      el.querySelector('#sp').onclick = () => speak(w[0]); el.querySelector('#nx').onclick = () => { i++; draw(); }; el.querySelector('#kn').onclick = () => { known++; i++; draw(); };
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { deck = b.dataset.f === 'all' ? W.slice() : W.filter(x => x[4] === b.dataset.f); i = 0; draw(); }); };
    draw();
  } };

  S.sentence = { mount: (el, api) => {
    const G = window.ZH.grammar; let i = 0, sel = null;
    const draw = () => { const g = G[i], opts = g[1].split('|');
      zhPanel(el, api, tr(api, 'ورشة القواعد: اختر الكلمة المناسبة', 'Grammar workshop: pick the right word', '语法练习：选择正确的词'),
        '<div class="zh" style="font-size:26px;text-align:center;margin:10px 0 18px">' + g[0].replace('____', '<span style="border-bottom:3px solid var(--gold);padding:0 18px;color:var(--crimson)">' + (sel != null ? opts[sel] : '　') + '</span>') + '</div>' +
        '<div class="row" style="justify-content:center">' + opts.map((o, k) => '<button class="opt zh" style="width:auto;padding:10px 18px" data-k="' + k + '">' + o + '</button>').join('') + '</div>' +
        (sel != null ? '<div class="callout ' + (sel === g[2] ? 'tip' : 'trap') + '" style="margin-top:14px"><span class="ic">' + (sel === g[2] ? '✓' : '✗') + '</span><div>' + (api.lang === 'ar' ? g[4] : g[3]) + '</div></div>' : '') +
        '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn ghost sm" id="sp">🔊</button><button class="btn sm" id="nx">' + api.t('next') + ' ›</button><span class="muted">' + api.N(i + 1) + '/' + api.N(G.length) + '</span></div>');
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sel = +b.dataset.k; draw(); });
      el.querySelector('#nx').onclick = () => { i = (i + 1) % G.length; sel = null; draw(); }; el.querySelector('#sp').onclick = () => speak(g[0].replace('____', opts[g[2]])); };
    draw();
  } };
})();
