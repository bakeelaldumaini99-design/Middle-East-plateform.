/* Academy extra sections: placement test, completion certificates, trilingual view, word bank.
   Loaded after app.js; uses the helpers exposed on window.MEEP. */
(function () {
  'use strict';
  let M = window.MEEP || null;
  const W8 = f => (v, p) => { M = window.MEEP; return f(v, p); };
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const X = (ar, en, zh) => M.L({ ar, en, zh });
  const LANGS = [['ar', 'العربية', 'rtl'], ['en', 'English', 'ltr'], ['zh', '中文', 'ltr']];
  function R3(txt, lang, ctx) {
    return MathR.renderText(txt || '', { lang, digits: lang === 'ar' ? M.prefs().digits : 'w', ctx: ctx || 'math' });
  }
  function pick(o, lang) { if (o == null) return ''; if (typeof o === 'string') return o; return o[lang] || o.en || o.ar || o.zh || ''; }
  const SUBJ_CTX = { math: 'math', physics: 'phys', chemistry: 'chem', chinese: 'none' };
  function ctxOf(q) { const l = q && q.l && M.CUR.lessonById[q.l]; return (q && q.ctx) || (l && l.ctx) || SUBJ_CTX[q.s] || 'math'; }
  function rnd(seed) { let x = seed | 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e6) / 1e6; }; }
  function shuffle(a, seed) { const r = rnd(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const crumbs = label => '<div class="crumbs"><a href="#/home">' + M.t('home') + '</a> / ' + label + '</div>';

  /* ------------------------------------------------------------ placement test */
  const PL_SUBJ = ['math', 'chinese'];
  function placementSet(s) {
    const seed = Date.now() & 0x7fffffff;
    const pool = M.BANK.filter(q => q.s === s && !q.passage);
    const out = [], usedL = {};
    [[1, 3], [2, 4], [3, 3]].forEach(([d, n]) => {
      const cand = shuffle(pool.filter(q => (q.d || 2) === d), seed + d);
      for (const q of cand) { if (out.length >= 10 || n <= 0) break; if (usedL[q.l]) continue; usedL[q.l] = 1; out.push(q); n--; }
      for (const q of cand) { if (n <= 0) break; if (out.indexOf(q) === -1) { out.push(q); n--; } }
    });
    for (const q of shuffle(pool.slice(), seed)) { if (out.length >= 10) break; if (out.indexOf(q) === -1) out.push(q); }
    return out.slice(0, 10).sort((a, b) => (a.d || 2) - (b.d || 2));
  }
  function vPlacement(v, params) {
    const s = params.get('s');
    if (!s || PL_SUBJ.indexOf(s) === -1) {
      const last = M.data().placement || {};
      v.innerHTML = crumbs(X('اختبار تحديد المستوى', 'Placement test', '水平测试')) +
        '<h1>🎯 ' + X('اختبار تحديد المستوى المجاني', 'Free placement test', '免费水平测试') + '</h1>' +
        '<p class="muted">' + X('10 أسئلة متدرجة الصعوبة (سهل ← متوسط ← صعب) من بنك أسئلة CSCA. تحصل فورًا على مستواك، ونقاط ضعفك، وخطة مذاكرة مقترحة.', '10 questions of rising difficulty (easy → medium → hard) from the CSCA bank. Get your level, weak topics and a suggested study plan instantly.', '从CSCA题库抽取10道由易到难的题目，立即获得你的水平、薄弱知识点和推荐学习计划。') + '</p>' +
        '<div class="grid g2">' + PL_SUBJ.map(id => {
          const sj = M.SUBJ[id], r = last[id];
          return '<a class="card subj-card" href="#/placement?s=' + id + '"><div class="row" style="justify-content:space-between"><span class="sym" style="background:' + sj.color + '">' + sj.sym + '</span>' +
            (r ? '<span class="pill ok">' + X('آخر نتيجة', 'Last result', '上次成绩') + ': ' + M.N(r.score) + '/10</span>' : '') + '</div><h3>' + M.L(sj.name) + '</h3>' +
            '<div class="muted">' + X('10 أسئلة · نحو 15 دقيقة', '10 questions · about 15 minutes', '10题 · 约15分钟') + '</div><span class="btn" style="margin-top:12px">' + X('ابدأ الاختبار', 'Start the test', '开始测试') + '</span></a>';
        }).join('') + '</div>';
      return;
    }
    const qs = placementSet(s), sel = {};
    let i = 0;
    function draw() {
      if (i >= qs.length) return result();
      const q = qs[i];
      v.innerHTML = crumbs('<a href="#/placement">' + X('اختبار تحديد المستوى', 'Placement test', '水平测试') + '</a> / ' + M.L(M.SUBJ[s].name)) +
        '<div class="row" style="justify-content:space-between;margin-bottom:12px"><b>' + M.N(i + 1) + ' ' + M.t('of') + ' ' + M.N(qs.length) + '</b><div class="bar" style="flex:1;max-width:400px"><i style="width:' + (i / qs.length * 100) + '%"></i></div></div>';
      v.appendChild(M.questionCard(q, { num: i + 1, mock: { sel: sel[i], onSelect: k => { sel[i] = k; nb.disabled = false; } } }));
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv" ' + (i === 0 ? 'disabled' : '') + '>' + M.t('prev') + '</button><button class="btn" id="nx" ' + (sel[i] == null ? 'disabled' : '') + '>' + (i === qs.length - 1 ? X('أنهِ واعرض النتيجة', 'Finish & see result', '交卷并查看结果') : M.t('next')) + '</button></div>');
      const nb = $('#nx', v);
      nb.onclick = () => { i++; draw(); window.scrollTo(0, 0); };
      $('#pv', v).onclick = () => { if (i > 0) { i--; draw(); } };
    }
    function result() {
      let score = 0, w = 0, wt = 0; const weak = {};
      qs.forEach((q, k) => { const ok = sel[k] === q.a; M.record(q, ok); const d = q.d || 2; wt += d; if (ok) { score++; w += d; } else weak[q.l] = 1; });
      const pct = w / wt;
      const lvl = pct < 0.4 ? 0 : pct < 0.7 ? 1 : 2;
      const names = [X('مبتدئ', 'Beginner', '初级'), X('متوسط', 'Intermediate', '中级'), X('متقدم', 'Advanced', '高级')];
      const days = [60, 30, 14][lvl];
      const advice = [
        X('ابدأ من الدروس الأساسية بالترتيب، وحل 10 أسئلة يوميًا بعد كل درس. خطة الشهرين مناسبة لك.', 'Start from the foundation lessons in order and solve 10 questions a day after each lesson. The two-month plan suits you.', '建议按顺序从基础课开始，每课后每天做10道题。适合两个月计划。'),
        X('أساسك جيد. ركّز على الدروس التي أخطأت فيها ثم انتقل لاختبارات المحاكاة. خطة الشهر مناسبة لك.', 'Good foundation. Focus on the lessons you missed, then move to mock exams. The one-month plan suits you.', '基础不错。先复习错题对应的课程，再做模拟考试。适合一个月计划。'),
        X('مستوى ممتاز! راجع نقاط الضعف القليلة وتدرّب على اختبارات المحاكاة الكاملة بالوقت. خطة الأسبوعين مناسبة لك.', 'Excellent level! Review the few weak points and practise full timed mock exams. The two-week plan suits you.', '水平很好！复习少数薄弱点，并进行限时全真模拟。适合两周冲刺计划。')
      ][lvl];
      const res = Object.assign({}, M.data().placement || {}); res[s] = { score, lvl, at: Date.now() };
      M.data().placement = res; M.save();
      const weakL = Object.keys(weak).map(id => M.CUR.lessonById[id]).filter(Boolean);
      v.innerHTML = crumbs('<a href="#/placement">' + X('اختبار تحديد المستوى', 'Placement test', '水平测试') + '</a> / ' + M.L(M.SUBJ[s].name)) +
        '<div class="card" style="text-align:center;max-width:640px;margin:10px auto 18px"><div class="score-big">' + M.N(score) + '/' + M.N(qs.length) + '</div>' +
        '<h2 style="margin:6px 0">' + X('مستواك', 'Your level', '你的水平') + ': <span style="color:var(--crimson)">' + names[lvl] + '</span></h2><p>' + advice + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><a class="btn gold" href="#/plan?d=' + days + '">🗓 ' + X('أنشئ خطتي المقترحة', 'Create my suggested plan', '生成推荐计划') + ' (' + M.N(days) + ' ' + X('يومًا', 'days', '天') + ')</a><a class="btn ghost" href="#/placement">' + M.t('tryAgain') + '</a></div></div>' +
        (weakL.length ? '<div class="card" style="max-width:640px;margin:0 auto 18px"><h3>📌 ' + X('دروس أنصحك بمراجعتها', 'Lessons to review', '建议复习的课程') + '</h3><ul>' + weakL.map(l => '<li><a href="#/lesson/' + l.id + '">' + esc(M.L(l.title)) + '</a></li>').join('') + '</ul></div>' : '') +
        '<h3>' + X('مراجعة الإجابات', 'Review answers', '答案回顾') + '</h3><div id="plrev"></div>';
      const box = $('#plrev', v);
      qs.forEach((q, k) => { const c = M.questionCard(q, { num: k + 1, review: { sel: sel[k] } }); c.style.marginBottom = '12px'; box.appendChild(c); });
    }
    draw();
  }

  /* --------------------------------------------------------------- certificates */
  const CERT_TITLE = {
    math: { ar: 'الرياضيات التأسيسية لاختبار CSCA', en: 'Foundation Mathematics for CSCA', zh: 'CSCA 基础数学' },
    physics: { ar: 'الفيزياء لاختبار CSCA', en: 'Physics for CSCA', zh: 'CSCA 物理' },
    chemistry: { ar: 'الكيمياء لاختبار CSCA', en: 'Chemistry for CSCA', zh: 'CSCA 化学' },
    chinese: { ar: 'اللغة الصينية لاختبار CSCA', en: 'Chinese Language for CSCA', zh: 'CSCA 中文' },
    all: { ar: 'اجتياز ودراسة برنامج CSCA الكامل', en: 'Completion of the Full CSCA Program', zh: 'CSCA 全科课程结业' }
  };
  function subjProgress(s) {
    const qs = M.BANK.filter(q => q.s === s), ans = M.data().ans;
    let a = 0, c = 0; qs.forEach(q => { const r = ans[q.id]; if (r) { a++; c += r[0]; } });
    return { total: qs.length, done: a, correct: c, pct: qs.length ? a / qs.length : 0 };
  }
  function certId(kind) { let h = 2166136261; const str = (M.user().sub || '') + ':' + kind; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return 'MEEP-' + kind.slice(0, 3).toUpperCase() + '-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0'); }
  function vCerts(v, params) {
    const subs = ['math', 'physics', 'chemistry', 'chinese'];
    const P = {}; subs.forEach(s => P[s] = subjProgress(s));
    const allDone = subs.every(s => P[s].pct >= 1);
    const kinds = subs.concat(['all']);
    const D = M.data();
    v.innerHTML = crumbs(X('شهاداتي', 'My certificates', '我的证书')) +
      '<h1>🏅 ' + X('شهادات الإنجاز', 'Completion certificates', '结业证书') + '</h1>' +
      '<p class="muted">' + X('أنهِ 100% من أسئلة أي مادة (أجب عن كل أسئلتها) لتحصل على شهادة إنجاز إلكترونية باسمك. وعند إنهاء المواد الأربع تحصل على شهادة «اجتياز ودراسة برنامج CSCA».', 'Finish 100% of a subject\'s questions (answer every one) to earn an electronic certificate in your name. Finish all four for the “Full CSCA Program” certificate.', '完成某科100%的题目即可获得带有你姓名的电子结业证书；完成全部四科可获得“CSCA全科课程结业”证书。') + '</p>' +
      '<div class="card" style="margin-bottom:16px"><label><b>' + X('الاسم على الشهادة', 'Name on the certificate', '证书姓名') + '</b><br><input id="certName" style="width:100%;max-width:420px;margin-top:6px" maxlength="60" value="' + esc(D.certName || M.user().name || '') + '"></label></div>' +
      '<div class="grid g3">' + kinds.map(k => {
        const p = k === 'all' ? { pct: subs.reduce((a, s) => a + Math.min(1, P[s].pct), 0) / 4 } : P[k];
        const ok = k === 'all' ? allDone : p.pct >= 1;
        const sj = M.SUBJ[k];
        return '<div class="card cert-card' + (ok ? ' on' : '') + '"><div class="row" style="justify-content:space-between"><span class="sym" style="background:' + (sj ? sj.color : 'linear-gradient(135deg,#8e1b2b,#d4a843)') + '">' + (sj ? sj.sym : '★') + '</span><span class="pill ' + (ok ? 'ok' : '') + '">' + (ok ? '✓ ' + X('مكتملة', 'Unlocked', '已解锁') : '🔒 ' + M.N(Math.floor(p.pct * 100)) + '%') + '</span></div>' +
          '<h3>' + esc(M.L(CERT_TITLE[k])) + '</h3>' +
          (k === 'all' ? '' : '<div class="muted" style="font-size:14px">' + M.N(p.done) + ' / ' + M.N(p.total) + ' ' + M.t('questions') + '</div>') +
          '<div class="bar"><i style="width:' + Math.min(100, p.pct * 100) + '%"></i></div>' +
          (ok ? '<button class="btn gold sm" data-cert="' + k + '" style="margin-top:10px">' + X('عرض الشهادة', 'View certificate', '查看证书') + '</button>'
            : (k === 'all' ? '' : '<a class="btn ghost sm" style="margin-top:10px" href="#/practice?s=' + k + '&n=20">' + X('أكمل الأسئلة', 'Continue questions', '继续做题') + '</a>')) + '</div>';
      }).join('') + '</div><div id="certOut" style="margin-top:18px"></div>';
    $('#certName', v).oninput = e => { D.certName = e.target.value; M.save(); };
    $$('[data-cert]', v).forEach(b => b.onclick = () => drawCert(b.dataset.cert, P));
    if (params.get('show')) { const b = $('[data-cert="' + params.get('show') + '"]', v); if (b) b.click(); }
  }
  async function drawCert(kind, P) {
    const out = $('#certOut');
    const name = ($('#certName').value || M.user().name || '').trim();
    const lang = M.prefs().lang;
    const W = 1600, H = 1130;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'cert-canvas';
    const c = cv.getContext('2d');
    try { await document.fonts.load('700 40px "IBM Plex Sans Arabic"'); await document.fonts.load('700 40px "Noto Sans SC"'); await document.fonts.load('800 40px Manrope'); } catch (e) { /* fonts optional */ }
    const FONT = lang === 'zh' ? '"Noto Sans SC", "IBM Plex Sans Arabic", sans-serif' : lang === 'en' ? 'Manrope, "IBM Plex Sans Arabic", sans-serif' : '"IBM Plex Sans Arabic", sans-serif';
    c.fillStyle = '#fffdf7'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6d1220'); g.addColorStop(.5, '#a8323f'); g.addColorStop(1, '#16224e');
    c.strokeStyle = g; c.lineWidth = 26; c.strokeRect(30, 30, W - 60, H - 60);
    c.strokeStyle = '#d4a843'; c.lineWidth = 3; c.strokeRect(62, 62, W - 124, H - 124);
    c.fillStyle = '#d4a843';
    [[90, 90], [W - 90, 90], [90, H - 90], [W - 90, H - 90]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); });
    const logo = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = (document.querySelector('.brand img') || {}).src || '../brand-logo.png'; });
    if (logo) { c.save(); c.beginPath(); c.arc(W / 2, 175, 72, 0, Math.PI * 2); c.closePath(); c.clip(); c.drawImage(logo, W / 2 - 72, 103, 144, 144); c.restore(); c.strokeStyle = '#d4a843'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, 175, 74, 0, Math.PI * 2); c.stroke(); }
    c.textAlign = 'center'; c.direction = lang === 'ar' ? 'rtl' : 'ltr';
    const T = (txt, y, size, color, weight) => { c.font = (weight || 700) + ' ' + size + 'px ' + FONT; c.fillStyle = color; c.fillText(txt, W / 2, y); };
    T(X('منصة الشرق الأوسط التعليمية — أكاديمية CSCA', 'Middle East Educational Platform — CSCA Academy', '中东教育平台 — CSCA 学院'), 300, 34, '#16224e');
    T(X('شهادة إنجاز', 'Certificate of Completion', '结业证书'), 395, 76, '#8e1b2b', 800);
    T(X('تشهد المنصة بأن الطالب/ة', 'This is to certify that', '兹证明'), 470, 32, '#5b5566', 500);
    T(name || '—', 560, 70, '#16224e', 800);
    c.strokeStyle = '#d4a843'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 380, 590); c.lineTo(W / 2 + 380, 590); c.stroke();
    T(X('قد أتمّ دراسة وحلّ جميع أسئلة', 'has studied and completed all questions of', '已完成以下课程全部题目的学习与练习'), 650, 32, '#5b5566', 500);
    T(M.L(CERT_TITLE[kind]), 725, 50, '#8e1b2b', 800);
    let detail = '';
    if (kind === 'all') { const tot = ['math', 'physics', 'chemistry', 'chinese'].reduce((a, s) => a + P[s].total, 0), cor = ['math', 'physics', 'chemistry', 'chinese'].reduce((a, s) => a + P[s].correct, 0); detail = X('عدد الأسئلة', 'Questions', '题目数') + ': ' + tot + ' · ' + X('نسبة الإجابات الصحيحة', 'Accuracy', '正确率') + ': ' + Math.round(cor / tot * 100) + '%'; }
    else detail = X('عدد الأسئلة', 'Questions', '题目数') + ': ' + P[kind].total + ' · ' + X('نسبة الإجابات الصحيحة', 'Accuracy', '正确率') + ': ' + Math.round(P[kind].correct / P[kind].total * 100) + '%';
    T(detail, 790, 28, '#5b5566', 600);
    const date = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : lang === 'zh' ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
    c.font = '600 26px ' + FONT; c.fillStyle = '#16224e';
    c.textAlign = 'center';
    c.fillText(X('التاريخ', 'Date', '日期') + ': ' + date, 400, 925);
    c.fillText(X('رقم الشهادة', 'Certificate No.', '证书编号'), W - 400, 905);
    c.font = '700 26px Manrope, sans-serif'; c.fillText(certId(kind), W - 400, 945);
    c.font = '700 30px "IBM Plex Sans Arabic", sans-serif'; c.direction = 'rtl'; c.fillStyle = '#8e1b2b'; c.fillText('بكيل شاجع الدميني', W / 2, 915);
    c.strokeStyle = '#16224e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2 - 170, 935); c.lineTo(W / 2 + 170, 935); c.stroke();
    c.direction = lang === 'ar' ? 'rtl' : 'ltr'; c.font = '500 22px ' + FONT; c.fillStyle = '#5b5566'; c.fillText(X('المؤسس والمصمم', 'Founder & Designer', '创始人兼设计者'), W / 2, 968);
    c.font = '500 19px ' + FONT; c.fillStyle = '#8a8496';
    c.fillText(X('شهادة إنجاز تعليمية من المنصة ولا تُعدّ نتيجة رسمية لاختبار CSCA · middleeast.stream', 'An educational completion certificate from the platform; not an official CSCA result · middleeast.stream', '本证书为平台学习结业证明，并非CSCA官方成绩 · middleeast.stream'), W / 2, 1040);
    out.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">' + esc(M.L(CERT_TITLE[kind])) + '</h3><div class="row" style="gap:8px"><a class="btn sm" id="certDl" download="certificate-' + kind + '.png">⬇️ ' + X('تحميل PNG', 'Download PNG', '下载 PNG') + '</a><button class="btn ghost sm" id="certPr">🖨 ' + X('طباعة / PDF', 'Print / PDF', '打印 / PDF') + '</button></div></div></div>';
    out.firstChild.appendChild(cv);
    const url = cv.toDataURL('image/png');
    $('#certDl').href = url;
    $('#certPr').onclick = () => { const w = window.open(''); if (!w) return; w.document.write('<title>Certificate</title><style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%}</style><img src="' + url + '" onload="setTimeout(function(){print()},300)">'); w.document.close(); };
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* -------------------------------------------------------------- trilingual */
  function triBlock(render, extraCls) {
    return '<div class="tri ' + (extraCls || '') + '">' + LANGS.map(([lg, name, dir]) =>
      '<div class="tri-row" dir="' + dir + '" lang="' + lg + '"><span class="tri-tag">' + name + '</span><div class="tri-body' + (lg === 'zh' ? ' zh' : '') + '">' + render(lg) + '</div></div>').join('') + '</div>';
  }
  function vTri(v, params) {
    const s = params.get('s') || 'math', mode = params.get('m') || 'l', lid = params.get('l') || '';
    const sj = M.SUBJ[s];
    const head = crumbs(X('الثلاث لغات معًا', 'All three languages', '三语对照')) +
      '<h1>🌐 ' + X('القسم الثلاثي: عربي · English · 中文', 'Trilingual section: عربي · English · 中文', '三语对照：عربي · English · 中文') + '</h1>' +
      '<p class="muted">' + X('كل درس وكل سؤال معروض باللغات الثلاث تحت بعضها — مفيد لتتعلم المصطلحات كما ستراها في الاختبار. هذا القسم مستقل ولا يغيّر لغة بقية الأقسام.', 'Every lesson and question shown in the three languages, stacked — great for learning terms as they appear in the exam. This section is independent and does not change the language of other sections.', '每个课程和题目都以三种语言上下对照显示，便于掌握考试中出现的术语。本栏目独立，不影响其他栏目的语言。') + '</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">' + ['math', 'physics', 'chemistry', 'chinese'].map(id => '<a class="btn sm ' + (id === s ? '' : 'ghost') + '" href="#/tri?s=' + id + '&m=' + mode + '">' + M.SUBJ[id].sym + ' ' + M.L(M.SUBJ[id].name) + '</a>').join('') + '</div>' +
      '<div class="seg" style="margin-bottom:14px"><button data-m="l" class="' + (mode === 'l' ? 'on' : '') + '">📘 ' + X('الدروس', 'Lessons', '课程') + '</button><button data-m="q" class="' + (mode === 'q' ? 'on' : '') + '">✍️ ' + X('الأسئلة', 'Questions', '题目') + '</button></div>';
    const lessons = sj.units.flatMap(u => u.lessons);
    const selL = '<select id="triL" style="max-width:100%;margin-bottom:14px"><option value="">' + (mode === 'q' ? X('كل الدروس', 'All lessons', '全部课程') : X('اختر درسًا', 'Choose a lesson', '选择课程')) + '</option>' + lessons.map(l => '<option value="' + l.id + '"' + (l.id === lid ? ' selected' : '') + '>' + esc(l.title.ar) + ' · ' + esc(l.title.en) + ' · ' + esc(l.title.zh) + '</option>').join('') + '</select>';
    let body = '';
    if (mode === 'l') {
      const l = M.CUR.lessonById[lid] || lessons[0];
      const c = M.LESSONS[l.id] || {}, ctx = l.ctx || SUBJ_CTX[s];
      body = selL.replace('value="' + l.id + '"', 'value="' + l.id + '" selected') +
        '<div class="card"><h3>📘 ' + X('عنوان الدرس', 'Lesson title', '课程标题') + '</h3>' + triBlock(lg => '<b>' + esc(l.title[lg]) + '</b>') + '</div>' +
        (c.lead ? '<div class="card"><h3>✦ ' + X('المقدمة', 'Introduction', '导入') + '</h3>' + triBlock(lg => R3(pick(c.lead, lg), lg, ctx)) + '</div>' : '') +
        (c.ki ? '<div class="card"><h3>✦ ' + M.t('keyIdeas') + '</h3>' + (c.ki.ar || c.ki.en || []).map((_, k) => triBlock(lg => R3((c.ki[lg] || c.ki.en || [])[k], lg, ctx), 'tight')).join('') + '</div>' : '') +
        (c.ex ? '<div class="card"><h3>✎ ' + M.t('example') + '</h3>' + triBlock(lg => R3(pick(c.ex.q, lg), lg, ctx)) + '<h4 style="margin:14px 0 6px">' + M.t('stepByStep') + '</h4>' + triBlock(lg => pick(c.ex.s, lg).split('\n').filter(Boolean).map(x => '<div>' + R3(x, lg, ctx) + '</div>').join('')) + '</div>' : '') +
        (c.tip ? '<div class="card"><h3>💡 ' + M.t('tip') + '</h3>' + triBlock(lg => R3(pick(c.tip, lg), lg, ctx)) + '</div>' : '') +
        (c.trap ? '<div class="card"><h3>⚠️ ' + M.t('trap') + '</h3>' + triBlock(lg => R3(pick(c.trap, lg), lg, ctx)) + '</div>' : '') +
        '<a class="btn ghost" href="#/lesson/' + l.id + '">' + X('افتح الدرس الكامل (بالتفاعل)', 'Open the full interactive lesson', '打开完整互动课程') + '</a>';
      v.innerHTML = head + body;
    } else {
      const pool = M.BANK.filter(q => q.s === s && (!lid || q.l === lid));
      let i = Math.max(0, Math.min(pool.length - 1, +(params.get('i') || 0)));
      v.innerHTML = head + selL + '<div id="triQ"></div>';
      const drawQ = () => {
        const q = pool[i]; if (!q) { $('#triQ').innerHTML = '<p class="muted">—</p>'; return; }
        const ctx = ctxOf(q), L8 = 'ABCDEFGH';
        const qtxt = lg => {
          let h = R3(pick(q.q, lg) || q.q.zh, lg, ctx);
          if (q.passage && window.PASSAGES && lg === 'zh') h = '<div class="muted" style="margin-bottom:6px">' + R3(pick(window.PASSAGES[q.passage], 'zh'), 'zh', 'none') + '</div>' + h;
          return h;
        };
        $('#triQ').innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>' + M.N(i + 1) + ' / ' + M.N(pool.length) + '</b></div>' +
          '<h3>' + X('السؤال', 'Question', '题目') + '</h3>' + triBlock(qtxt) +
          (q.fig && window.FIGS && FIGS[q.fig] ? '<div style="max-width:380px;margin:12px auto">' + FIGS[q.fig]('en') + '</div>' : '') +
          '<h3 style="margin-top:14px">' + X('الخيارات', 'Options', '选项') + '</h3><div class="tri-opts">' + q.o.map((o, k) => '<button class="tri-opt" data-k="' + k + '"><span class="L">' + L8[k] + '</span>' + triBlock(lg => R3(pick(o, lg), lg, ctx), 'tight') + '</button>').join('') + '</div>' +
          '<div id="triSol"></div>' +
          '<div class="qnav"><button class="btn ghost" id="tp"' + (i === 0 ? ' disabled' : '') + '>' + M.t('prev') + '</button><button class="btn ghost" id="ts">' + X('أظهر الحل', 'Show solution', '显示解析') + '</button><button class="btn" id="tn"' + (i >= pool.length - 1 ? ' disabled' : '') + '>' + M.t('next') + '</button></div></div>';
        const showSol = () => {
          $$('.tri-opt').forEach(b => { b.disabled = true; if (+b.dataset.k === q.a) b.classList.add('ok'); });
          $('#triSol').innerHTML = '<div class="sol"><h4>✦ ' + M.t('answer') + ': ' + L8[q.a] + '</h4>' + triBlock(lg => pick(q.e, lg).split('\n').filter(Boolean).map(x => '<div>' + R3(x, lg, ctx) + '</div>').join('')) + '</div>';
        };
        $$('.tri-opt').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k !== q.a) b.classList.add('no'); M.record(q, k === q.a); showSol(); });
        $('#ts').onclick = showSol;
        $('#tp').onclick = () => { i--; drawQ(); };
        $('#tn').onclick = () => { i++; drawQ(); window.scrollTo(0, 0); };
      };
      drawQ();
    }
    $$('.seg button[data-m]', v).forEach(b => b.onclick = () => { location.hash = '#/tri?s=' + s + '&m=' + b.dataset.m; });
    const sl = $('#triL', v); if (sl) sl.onchange = () => { location.hash = '#/tri?s=' + s + '&m=' + mode + (sl.value ? '&l=' + sl.value : ''); };
  }

  /* --------------------------------------------------------------- word bank */
  function allWords() {
    const W = window.WORDBANK || {};
    const zh = ((window.ZH && ZH.words) || []).map(w => [w[3], w[2], w[0], w[1]]);
    return { math: W.math || [], physics: W.physics || [], chemistry: W.chemistry || [], chinese: zh, exam: W.exam || [] };
  }
  function speak(txt) {
    try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'zh-CN'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* not supported */ }
  }
  function vWords(v, params) {
    const B = allWords();
    const cats = [['math', '∑', M.L(M.SUBJ.math.name)], ['physics', '⚛', M.L(M.SUBJ.physics.name)], ['chemistry', '⚗', M.L(M.SUBJ.chemistry.name)], ['chinese', '中', X('مفردات صينية عامة', 'General Chinese vocabulary', '常用汉语词汇')], ['exam', '📝', X('لغة الاختبار', 'Exam language', '考试用语')]];
    let cat = params.get('c') || 'math', q = '', flash = false;
    const total = Object.values(B).reduce((a, x) => a + x.length, 0);
    v.innerHTML = crumbs(X('بنك الكلمات', 'Word bank', '词汇库')) +
      '<h1>📖 ' + X('بنك الكلمات الثلاثي', 'Trilingual word bank', '三语词汇库') + '</h1>' +
      '<p class="muted">' + M.N(total) + ' ' + X('مصطلحًا بالعربية والإنجليزية والصينية مع النطق (pinyin). اضغط 🔊 لسماع النطق الصيني.', 'terms in Arabic, English and Chinese with pinyin. Tap 🔊 to hear the Chinese pronunciation.', '个术语，含阿拉伯语、英语、中文及拼音。点击🔊收听中文发音。') + '</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px" id="wcats">' + cats.map(c => '<button class="btn sm ' + (c[0] === cat ? '' : 'ghost') + '" data-c="' + c[0] + '">' + c[1] + ' ' + c[2] + ' <small>(' + M.N(B[c[0]].length) + ')</small></button>').join('') + '</div>' +
      '<div class="row" style="gap:8px;margin-bottom:14px"><input id="wq" placeholder="' + X('ابحث بأي لغة…', 'Search in any language…', '用任意语言搜索…') + '" style="flex:1;min-width:200px"><button class="btn ghost sm" id="wflash">🃏 ' + X('بطاقات الحفظ', 'Flashcards', '记忆卡片') + '</button></div>' +
      '<div id="wout"></div>';
    function draw() {
      const out = $('#wout');
      let list = q ? Object.values(B).flat() : B[cat];
      if (q) { const k = q.toLowerCase(); list = list.filter(w => w.some(x => String(x).toLowerCase().includes(k))); }
      if (flash && !q) {
        let i = 0; const L2 = shuffle(list.slice(), Date.now() & 0xffff);
        const card = () => {
          const w = L2[i];
          out.innerHTML = '<div class="flash" id="fc"><div class="front zh">' + esc(w[2]) + '<small>' + esc(w[3]) + '</small></div><div class="back hidden"><div dir="rtl">' + esc(w[0]) + '</div><div dir="ltr">' + esc(w[1]) + '</div></div><div class="muted" style="font-size:13px">' + X('اضغط البطاقة لإظهار المعنى', 'Tap the card to reveal', '点击卡片查看释义') + ' · ' + M.N(i + 1) + '/' + M.N(L2.length) + '</div></div>' +
            '<div class="qnav"><button class="btn ghost" id="fp">' + M.t('prev') + '</button><button class="btn ghost" id="fs">🔊</button><button class="btn" id="fn">' + M.t('next') + '</button></div>';
          $('#fc').onclick = () => $('#fc .back').classList.toggle('hidden');
          $('#fs').onclick = () => speak(w[2]);
          $('#fp').onclick = () => { i = (i - 1 + L2.length) % L2.length; card(); };
          $('#fn').onclick = () => { i = (i + 1) % L2.length; card(); };
        };
        return card();
      }
      out.innerHTML = list.length ? '<div class="wtable"><div class="wrow whead"><span>العربية</span><span>English</span><span>中文</span></div>' + list.map(w =>
        '<div class="wrow"><span dir="rtl">' + esc(w[0]) + '</span><span dir="ltr">' + esc(w[1]) + '</span><span dir="ltr" class="zhc"><b class="zh">' + esc(w[2]) + '</b><small>' + esc(w[3]) + '</small><button class="say" data-z="' + esc(w[2]) + '" aria-label="pronounce">🔊</button></span></div>').join('') + '</div>'
        : '<p class="muted">' + M.t('noData') + '</p>';
      $$('.say', out).forEach(b => b.onclick = () => speak(b.dataset.z));
    }
    $$('#wcats [data-c]', v).forEach(b => b.onclick = () => { cat = b.dataset.c; $$('#wcats [data-c]', v).forEach(x => x.classList.toggle('ghost', x !== b)); draw(); });
    $('#wq', v).oninput = e => { q = e.target.value.trim(); draw(); };
    $('#wflash', v).onclick = () => { flash = !flash; $('#wflash', v).classList.toggle('ghost', !flash); draw(); };
    draw();
  }

  window.MEEP_FEATURES = {
    views: { placement: W8(vPlacement), certs: W8(vCerts), tri: W8(vTri), words: W8(vWords) },
    nav: () => { M = window.MEEP; return [
      ['placement', '🎯', X('تحديد المستوى', 'Placement test', '水平测试')],
      ['tri', '🌐', X('الثلاث لغات معًا', 'Trilingual', '三语对照')],
      ['words', '📖', X('بنك الكلمات', 'Word bank', '词汇库')],
      ['certs', '🏅', X('شهاداتي', 'Certificates', '我的证书')]
    ]; }
  };
})();
