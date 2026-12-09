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
  const LANGS = [['ar', 'العربية', 'rtl'], ['en', 'English', 'ltr']];
  let ACTIVE = LANGS; // the Chinese-language subject keeps its original Chinese text as a third row
  function R3(txt, lang, ctx) {
    return MathR.renderText(txt || '', { lang, digits: lang === 'ar' ? M.prefs().digits : 'w', ctx: ctx || 'math' });
  }
  function pick(o, lang) { if (o == null) return ''; if (typeof o === 'string') return o; return o[lang] || o.en || o.ar || o.zh || ''; }
  const SUBJ_CTX = { math: 'math', physics: 'phys', chemistry: 'chem', chinese: 'none' };
  function ctxOf(q) { const l = q && q.l && M.CUR.lessonById[q.l]; return (q && q.ctx) || (l && l.ctx) || SUBJ_CTX[q.s] || 'math'; }
  function rnd(seed) { let x = seed | 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e6) / 1e6; }; }
  function shuffle(a, seed) { const r = rnd(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const crumbs = label => '<div class="crumbs"><a href="#/home">' + M.t('home') + '</a> / ' + label + '</div>';
  /* pages that belong to the CSCA academy start their trail at the academy page, not at the portal */
  const ccrumbs = label => '<div class="crumbs"><a href="#/csca">' + M.t('csca') + '</a> / ' + label + '</div>';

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
      v.innerHTML = ccrumbs(X('اختبار تحديد المستوى', 'Placement test', '水平测试')) +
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
      v.innerHTML = ccrumbs('<a href="#/placement">' + X('اختبار تحديد المستوى', 'Placement test', '水平测试') + '</a> / ' + M.L(M.SUBJ[s].name)) +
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
      v.innerHTML = ccrumbs('<a href="#/placement">' + X('اختبار تحديد المستوى', 'Placement test', '水平测试') + '</a> / ' + M.L(M.SUBJ[s].name)) +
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
    all: { ar: 'البرنامج الكامل لاختبار CSCA', en: 'The Complete CSCA Program', zh: 'CSCA 全科课程' }
  };
  const CERT_SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const cfg = () => window.MEEP_CONFIG || {};
  function subjProgress(s) {
    const qs = M.BANK.filter(q => q.s === s), ans = M.data().ans;
    let a = 0, c = 0; qs.forEach(q => { const r = ans[q.id]; if (r) { a++; c += r[0]; } });
    return { total: qs.length, done: a, correct: c, pct: qs.length ? a / qs.length : 0 };
  }
  function certStats(kind, P) {
    if (kind !== 'all') return { total: P[kind].total, acc: Math.round(P[kind].correct / Math.max(1, P[kind].total) * 100) };
    const tot = CERT_SUBS.reduce((a, s) => a + P[s].total, 0), cor = CERT_SUBS.reduce((a, s) => a + P[s].correct, 0);
    return { total: tot, acc: Math.round(cor / Math.max(1, tot) * 100) };
  }
  function certId(kind) {
    let h = 2166136261; const str = (M.user().sub || '') + ':' + kind;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    const code = { math: 'MAT', physics: 'PHY', chemistry: 'CHE', chinese: 'CHN', all: 'ALL' }[kind];
    return 'MEP-' + code + '-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
  }
  function profile() { return M.data().profile || {}; }
  function profileComplete(p) { return !!(p.nameAr && p.nameEn && p.nationality && p.photo && (p.email || p.phone) && p.consent); }

  function profileForm(p) {
    const f = (id, label, val, attrs) => '<label class="pf-f"><span>' + label + '</span><input id="' + id + '" value="' + esc(val || '') + '" ' + (attrs || '') + '></label>';
    return '<div class="card pf"><h3>🪪 ' + X('بيانات الطالب للشهادة', 'Student details for the certificate', '证书学员信息') + '</h3>' +
      '<p class="muted" style="font-size:14px;margin-top:0">' + X('هذه البيانات تُطبع على الشهادة وترتبط برقمها. اكتب اسمك كما في جواز السفر.', 'These details are printed on the certificate and linked to its number. Write your name as in your passport.', '以下信息将印在证书上并与证书编号关联。请按护照填写姓名。') + '</p>' +
      '<div class="pf-grid"><div class="pf-photo"><div class="pf-ph" id="pfPh">' + (p.photo ? '<img src="' + p.photo + '" alt="">' : '<span>👤</span>') + '</div>' +
        '<label class="btn ghost sm" style="cursor:pointer">📷 ' + X('أرفق صورتك الشخصية', 'Upload your photo', '上传个人照片') + '<input type="file" id="pfFile" accept="image/*" hidden></label>' +
        '<small class="muted">' + X('صورة واضحة للوجه بخلفية فاتحة', 'A clear face photo, light background', '正面清晰、浅色背景') + '</small></div>' +
      '<div class="pf-fields">' +
        f('pfAr', X('الاسم الكامل بالعربية *', 'Full name in Arabic *', '阿拉伯文全名 *'), p.nameAr, 'maxlength="70" dir="rtl"') +
        f('pfEn', X('الاسم الكامل بالإنجليزية (كما في الجواز) *', 'Full name in English (as in passport) *', '英文全名（与护照一致）*'), p.nameEn, 'maxlength="70" dir="ltr"') +
        f('pfZh', X('الاسم بالصينية (اختياري)', 'Chinese name (optional)', '中文名（选填）'), p.nameZh, 'maxlength="20" dir="ltr"') +
        f('pfNat', X('الجنسية *', 'Nationality *', '国籍 *'), p.nationality, 'maxlength="40"') +
        f('pfDob', X('تاريخ الميلاد', 'Date of birth', '出生日期'), p.dob, 'type="date"') +
        f('pfMail', X('البريد الإلكتروني', 'Email', '电子邮箱'), p.email, 'type="email" maxlength="80" dir="ltr"') +
        f('pfTel', X('رقم الهاتف / واتساب', 'Phone / WhatsApp', '电话 / WhatsApp'), p.phone, 'type="tel" maxlength="25" dir="ltr"') +
      '</div></div>' +
      '<label class="pf-consent"><input type="checkbox" id="pfOk"' + (p.consent ? ' checked' : '') + '> ' + X('أوافق على حفظ بياناتي وصورتي وشهادتي لدى إدارة منصة الشرق الأوسط التعليمية لتوثيق الشهادة والتحقق منها.', 'I agree that the Middle East Educational Platform administration keeps my details, photo and certificate to record and verify the certificate.', '我同意中东教育平台管理方保存我的信息、照片和证书，用于证书登记与核验。') + '</label>' +
      '<div class="row" style="gap:10px;align-items:center"><button class="btn" id="pfSave">💾 ' + X('حفظ البيانات', 'Save details', '保存信息') + '</button><span class="muted" id="pfMsg" style="font-size:14px"></span></div>' +
      '<p class="muted" style="font-size:13px;margin-bottom:0">' + X('* حقول مطلوبة، مع الصورة ووسيلة تواصل واحدة على الأقل (بريد أو هاتف).', '* Required, plus a photo and at least one contact (email or phone).', '* 为必填项，另需照片及至少一种联系方式（邮箱或电话）。') + '</p></div>';
  }
  function resizePhoto(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => {
        const W = 420, H = 525, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const r = Math.max(W / im.width, H / im.height), w = im.width * r, h = im.height * r;
        const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(im, (W - w) / 2, (H - h) / 2.6, w, h);
        res(cv.toDataURL('image/jpeg', 0.86));
      }; im.onerror = rej; im.src = fr.result; };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  function vCerts(v, params) {
    const P = {}; CERT_SUBS.forEach(s => P[s] = subjProgress(s));
    const allDone = CERT_SUBS.every(s => P[s].pct >= 1);
    const D = M.data(), p = profile(), ready = profileComplete(p);
    v.innerHTML = crumbs(X('شهاداتي', 'My certificates', '我的证书')) +
      '<h1>🏅 ' + X('شهادات الإنجاز', 'Completion certificates', '结业证书') + '</h1>' +
      '<p class="muted">' + X('أنهِ 100% من أسئلة أي مادة (أجب عن كل أسئلتها) لتحصل على شهادة إلكترونية بثلاث لغات باسمك وصورتك. وعند إنهاء المواد الأربع تحصل على شهادة «البرنامج الكامل لاختبار CSCA».', 'Finish 100% of a subject\'s questions to earn a trilingual certificate with your name and photo. Finish all four for “The Complete CSCA Program” certificate.', '完成某科100%的题目即可获得印有你姓名和照片的三语电子证书；完成全部四科可获得“CSCA全科课程”证书。') + '</p>' +
      profileForm(p) +
      '<div class="row" style="margin-top:14px"><button class="btn ghost" id="certPrev">👁 ' + X('معاينة شكل الشهادة', 'Preview the certificate design', '预览证书样式') + '</button></div>' +
      '<div class="grid g3" style="margin-top:16px">' + CERT_SUBS.concat(['all']).map(k => {
        const pr = k === 'all' ? { pct: CERT_SUBS.reduce((a, s) => a + Math.min(1, P[s].pct), 0) / 4 } : P[k];
        const ok = k === 'all' ? allDone : pr.pct >= 1;
        const sj = M.SUBJ[k];
        return '<div class="card cert-card' + (ok ? ' on' : '') + '"><div class="row" style="justify-content:space-between"><span class="sym" style="background:' + (sj ? sj.color : 'linear-gradient(135deg,#8e1b2b,#d4a843)') + '">' + (sj ? sj.sym : '★') + '</span><span class="pill ' + (ok ? 'ok' : '') + '">' + (ok ? '✓ ' + X('مكتملة', 'Unlocked', '已解锁') : '🔒 ' + M.N(Math.floor(pr.pct * 100)) + '%') + '</span></div>' +
          '<h3>' + esc(M.L(CERT_TITLE[k])) + '</h3>' +
          (k === 'all' ? '' : '<div class="muted" style="font-size:14px">' + M.N(pr.done) + ' / ' + M.N(pr.total) + ' ' + M.t('questions') + '</div>') +
          '<div class="bar"><i style="width:' + Math.min(100, pr.pct * 100) + '%"></i></div>' +
          (ok ? '<button class="btn gold sm" data-cert="' + k + '" style="margin-top:10px">' + (ready ? X('إصدار / عرض الشهادة', 'Issue / view certificate', '生成 / 查看证书') : X('أكمل بياناتك أولًا', 'Complete your details first', '请先完善信息')) + '</button>'
            : (k === 'all' ? '' : '<a class="btn ghost sm" style="margin-top:10px" href="#/practice?s=' + k + '&n=20">' + X('أكمل الأسئلة', 'Continue questions', '继续做题') + '</a>')) +
          (D.certSent && D.certSent[k] ? '<div class="muted" style="font-size:12px;margin-top:6px">✓ ' + X('مسجلة لدى إدارة المنصة', 'Recorded with the platform', '已在平台登记') + '</div>' : '') + '</div>';
      }).join('') + '</div><div id="certOut" style="margin-top:18px"></div>';

    $('#pfFile', v).onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      try { const url = await resizePhoto(file); $('#pfPh', v).innerHTML = '<img src="' + url + '" alt="">'; $('#pfPh', v).dataset.photo = url; $('#pfMsg', v).textContent = X('اضغط «حفظ البيانات»', 'Press “Save details”', '请点击“保存信息”'); } catch (err) { $('#pfMsg', v).textContent = '⚠️'; }
    };
    $('#pfSave', v).onclick = () => {
      const val = id => $('#' + id, v).value.trim();
      const np = { nameAr: val('pfAr'), nameEn: val('pfEn'), nameZh: val('pfZh'), nationality: val('pfNat'), dob: val('pfDob'), email: val('pfMail'), phone: val('pfTel'), photo: $('#pfPh', v).dataset.photo || p.photo || '', consent: $('#pfOk', v).checked, updated: Date.now() };
      if (np.nameEn && /[؀-ۿ]/.test(np.nameEn)) { $('#pfMsg', v).textContent = '⚠️ ' + X('الاسم الإنجليزي يُكتب بأحرف لاتينية', 'The English name must use Latin letters', '英文名须使用拉丁字母'); return; }
      D.profile = np; D.certSent = {}; M.save();
      if (!profileComplete(np)) { $('#pfMsg', v).textContent = '⚠️ ' + X('أكمل الحقول المطلوبة والصورة والموافقة', 'Complete the required fields, photo and consent', '请填写必填项、上传照片并勾选同意'); return; }
      toastMsg('✓ ' + X('تم حفظ البيانات', 'Details saved', '信息已保存'));
      vCerts(v, params);
    };
    $$('[data-cert]', v).forEach(b => b.onclick = () => {
      if (!profileComplete(profile())) { $('.pf', v).scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#pfMsg', v).textContent = '⚠️ ' + X('أكمل بياناتك وصورتك أولًا ثم احفظ', 'Complete your details and photo, then save', '请先完善信息和照片并保存'); return; }
      showCert(b.dataset.cert, P);
    });
    $('#certPrev', v).onclick = async () => {
      const out = $('#certOut'); out.innerHTML = '<div class="card"><p class="muted">⏳</p></div>';
      const kind = CERT_SUBS.slice().sort((a, b) => P[b].pct - P[a].pct)[0];
      const { cv } = await renderCert(kind, P, true); cv.className = 'cert-canvas';
      out.innerHTML = '<div class="card"><p class="muted" style="margin-top:0">' + X('معاينة للشكل فقط — الشهادة الحقيقية تصدر بعد إكمال 100% من أسئلة المادة.', 'Design preview only — the real certificate is issued after completing 100% of a subject.', '仅为样式预览，完成某科100%题目后才会颁发正式证书。') + '</p></div>';
      out.firstChild.appendChild(cv); out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (params.get('show')) { const b = $('[data-cert="' + params.get('show') + '"]', v); if (b) b.click(); }
  }
  function toastMsg(m) { const el = document.getElementById('toast'); if (!el) return; el.textContent = m; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200); }

  /* ---- certificate drawing (trilingual) ---- */
  let fontsReady = null;
  function loadCertFonts() {
    if (fontsReady) return fontsReady;
    if (!document.getElementById('certFonts')) {
      const l = document.createElement('link'); l.id = 'certFonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Playfair+Display:wght@600;700&family=Noto+Serif+SC:wght@600;700&family=Great+Vibes&display=swap';
      document.head.appendChild(l);
    }
    const want = [['700 60px Amiri', 'شهادة إتمام'], ['700 40px "Playfair Display"', 'CERTIFICATE'], ['700 40px "Noto Serif SC"', '结业证书兹证明中东教育平台'], ['400 40px "Great Vibes"', 'Middle East'],
      ['700 40px "IBM Plex Sans Arabic"', 'منصة'], ['700 40px "Noto Sans SC"', '已完成以下课程全部题目正确率题目日期证书编号平台管理处'], ['800 40px Manrope', 'MEP 0123']];
    fontsReady = Promise.race([
      Promise.all(want.map(([f, s]) => document.fonts.load(f, s).catch(() => null))),
      new Promise(r => setTimeout(r, 4000))
    ]);
    return fontsReady;
  }
  const loadImg = src => new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const F = { ar: '"IBM Plex Sans Arabic", sans-serif', arD: 'Amiri, "IBM Plex Sans Arabic", serif', en: 'Manrope, sans-serif', enD: '"Playfair Display", Georgia, serif', zh: '"Noto Sans SC", sans-serif', zhD: '"Noto Serif SC", "Noto Sans SC", serif', sig: '"Great Vibes", "Playfair Display", cursive' };
  const NAVY = '#14204a', WINE = '#7a0d1e', GOLD = '#c39a3c', GOLD2 = '#e8cf8a', INK = '#4a4458';

  async function renderCert(kind, P, preview) {
    await loadCertFonts();
    const p = profile(), st = certStats(kind, P), id = certId(kind);
    const W = 2000, H = 1414;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const text = (s, x, y, font, size, color, opt) => {
      opt = opt || {}; c.save();
      c.font = (opt.w || 700) + ' ' + size + 'px ' + font; c.fillStyle = color; c.textAlign = opt.align || 'center';
      c.direction = opt.dir || 'ltr'; if (opt.ls && 'letterSpacing' in c) c.letterSpacing = opt.ls + 'px';
      c.fillText(s, x, y); c.restore();
    };
    const width = (s, font, size, w, ls) => { c.save(); c.font = (w || 700) + ' ' + size + 'px ' + font; if (ls && 'letterSpacing' in c) c.letterSpacing = ls + 'px'; const m = c.measureText(s).width; c.restore(); return m; };
    // a centred row of segments in different scripts, separated by gold dots (left → right: English · 中文 · العربية)
    const row = (segs, y, gap, maxW) => {
      gap = gap || 34; maxW = maxW || 980;
      let ws = segs.map(s => width(s.t, s.f, s.size, s.w, s.ls));
      let total = ws.reduce((a, b) => a + b, 0) + gap * (segs.length - 1);
      if (total > maxW) { const k = maxW / total; segs = segs.map(s => Object.assign({}, s, { size: Math.floor(s.size * k) })); gap = gap * k; ws = segs.map(s => width(s.t, s.f, s.size, s.w, s.ls)); total = ws.reduce((a, b) => a + b, 0) + gap * (segs.length - 1); }
      let x = W / 2 - total / 2;
      segs.forEach((s, i) => {
        text(s.t, x + ws[i] / 2, y, s.f, s.size, s.color || INK, { w: s.w, dir: s.dir, ls: s.ls });
        x += ws[i];
        if (i < segs.length - 1) { c.fillStyle = GOLD; c.beginPath(); c.arc(x + gap / 2, y - s.size * 0.32, 4, 0, Math.PI * 2); c.fill(); x += gap; }
      });
    };

    // background + guilloche rosette + watermark
    const bg = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7); bg.addColorStop(0, '#fffdf6'); bg.addColorStop(1, '#f6eedb');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, 730); c.strokeStyle = 'rgba(195,154,60,0.07)'; c.lineWidth = 1.1;
    for (let i = 0; i < 90; i++) { c.rotate(Math.PI / 90); c.beginPath(); c.ellipse(0, 0, 560, 200, 0, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    c.save(); c.strokeStyle = 'rgba(20,32,74,0.035)'; c.lineWidth = 1;
    for (let y = 120; y < H - 110; y += 9) { c.beginPath(); for (let x = 110; x <= W - 110; x += 10) { const yy = y + Math.sin(x / 38 + y / 50) * 3; x === 110 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
    c.restore();
    const logo = await loadImg((document.querySelector('.brand img') || {}).src || '../brand-logo.png');
    if (logo) { c.save(); c.globalAlpha = 0.04; c.drawImage(logo, W / 2 - 280, 450, 560, 560); c.restore(); }

    // frame
    c.fillStyle = NAVY; c.fillRect(0, 0, W, 40); c.fillRect(0, H - 40, W, 40); c.fillRect(0, 0, 40, H); c.fillRect(W - 40, 0, 40, H);
    const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#a87f2a'); gg.addColorStop(.5, GOLD2); gg.addColorStop(1, '#a87f2a');
    c.strokeStyle = gg; c.lineWidth = 10; c.strokeRect(52, 52, W - 104, H - 104);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(74, 74, W - 148, H - 148);
    c.strokeStyle = WINE; c.lineWidth = 1.2; c.strokeRect(84, 84, W - 168, H - 168);
    // corner ornaments
    [[84, 84, 1, 1], [W - 84, 84, -1, 1], [84, H - 84, 1, -1], [W - 84, H - 84, -1, -1]].forEach(([x, y, sx, sy]) => {
      c.save(); c.translate(x, y); c.scale(sx, sy);
      c.fillStyle = NAVY; c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 0); c.lineTo(0, 120); c.closePath(); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 140); c.lineTo(18, 18); c.lineTo(140, 18); c.stroke();
      c.fillStyle = GOLD; c.beginPath(); c.moveTo(40, 26); c.lineTo(54, 40); c.lineTo(40, 54); c.lineTo(26, 40); c.closePath(); c.fill();
      c.restore();
    });

    // header
    if (logo) { c.save(); c.beginPath(); c.arc(W / 2, 160, 58, 0, Math.PI * 2); c.clip(); c.fillStyle = '#fff'; c.fill(); c.drawImage(logo, W / 2 - 58, 102, 116, 116); c.restore(); }
    c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(W / 2, 160, 62, 0, Math.PI * 2); c.stroke();
    text('منصة الشرق الأوسط التعليمية', W / 2, 268, F.ar, 40, NAVY, { dir: 'rtl' });
    row([{ t: 'MIDDLE EAST EDUCATIONAL PLATFORM', f: F.enD, size: 24, color: NAVY, ls: 4 }, { t: '中东教育平台', f: F.zhD, size: 24, color: NAVY, ls: 6 }], 308, 40);
    const orn = y => { c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 330, y); c.lineTo(W / 2 - 22, y); c.moveTo(W / 2 + 22, y); c.lineTo(W / 2 + 330, y); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.moveTo(W / 2, y - 11); c.lineTo(W / 2 + 11, y); c.lineTo(W / 2, y + 11); c.lineTo(W / 2 - 11, y); c.closePath(); c.fill(); };
    orn(336);

    // title
    text('شهادة إتمام', W / 2, 424, F.arD, 92, WINE, { dir: 'rtl' });
    text('CERTIFICATE OF COMPLETION', W / 2, 482, F.enD, 40, NAVY, { ls: 8 });
    text('结 业 证 书', W / 2, 530, F.zhD, 36, NAVY, { ls: 10 });

    // left panel: seal
    const sx = 330, sy = 720;
    c.save(); c.fillStyle = WINE;
    c.beginPath(); c.moveTo(sx - 70, sy + 60); c.lineTo(sx - 110, sy + 215); c.lineTo(sx - 70, sy + 190); c.lineTo(sx - 40, sy + 225); c.lineTo(sx - 10, sy + 80); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(sx + 70, sy + 60); c.lineTo(sx + 110, sy + 215); c.lineTo(sx + 70, sy + 190); c.lineTo(sx + 40, sy + 225); c.lineTo(sx + 10, sy + 80); c.closePath(); c.fill(); c.restore();
    const sg = c.createRadialGradient(sx - 30, sy - 40, 10, sx, sy, 135); sg.addColorStop(0, '#f6e3a6'); sg.addColorStop(.6, '#d2ab52'); sg.addColorStop(1, '#9c7424');
    c.fillStyle = sg; c.beginPath();
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r = i % 2 ? 128 : 138; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
    c.closePath(); c.fill();
    c.strokeStyle = '#fff6dc'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 112, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(sx, sy, 78, 0, Math.PI * 2); c.stroke();
    const ring = 'MIDDLE EAST EDUCATIONAL PLATFORM ★ 中东教育平台 ★ ';
    c.save(); c.translate(sx, sy); c.fillStyle = '#4b3608'; c.font = '700 15px ' + F.en + ', ' + F.zh; c.textAlign = 'center';
    const chars = Array.from(ring); chars.forEach((ch, i) => { c.save(); c.rotate(i / chars.length * Math.PI * 2); c.fillText(ch, 0, -90); c.restore(); });
    c.restore();
    text('CSCA', sx, sy - 6, F.enD, 40, '#4b3608');
    text('★ ' + new Date().getFullYear() + ' ★', sx, sy + 30, F.en, 18, '#4b3608', { w: 800 });

    // right panel: student photo
    const px = 1572, py = 560, pw = 264, ph = 330;
    c.fillStyle = '#fff'; c.fillRect(px - 10, py - 10, pw + 20, ph + 20);
    c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(px - 10, py - 10, pw + 20, ph + 20);
    c.strokeStyle = NAVY; c.lineWidth = 1.5; c.strokeRect(px - 18, py - 18, pw + 36, ph + 36);
    const photo = await loadImg(p.photo);
    if (photo) c.drawImage(photo, px, py, pw, ph); else { c.fillStyle = '#eee8f2'; c.fillRect(px, py, pw, ph); text('👤', px + pw / 2, py + ph / 2 + 40, F.en, 120, '#b9b2c6'); }
    const cap = 'Student · 学员 · الطالب'; c.save(); c.font = '600 16px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(cap, px + pw / 2, py + ph + 50); c.restore();

    // body
    row([{ t: 'This is to certify that', f: F.enD, size: 30, color: INK, w: 600 }, { t: '兹证明', f: F.zhD, size: 30, color: INK, w: 600 }, { t: 'تشهد المنصة بأن', f: F.arD, size: 34, color: INK, w: 700, dir: 'rtl' }], 600);
    const fit = (s, font, size, w, maxW) => { let z = size; while (z > 26 && width(s, font, z, w) > maxW) z -= 2; return z; };
    text(p.nameAr || '—', W / 2, 684, F.ar, fit(p.nameAr || '—', F.ar, 66, 800, 960), NAVY, { dir: 'rtl', w: 800 });
    text(p.nameEn || '', W / 2, 744, F.enD, fit(p.nameEn || '', F.enD, 44, 700, 960), NAVY, { ls: 1 });
    let y = 744;
    if (p.nameZh) { text(p.nameZh, W / 2, 792, F.zhD, 34, NAVY, { ls: 4 }); y = 792; }
    c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 470, y + 22); c.lineTo(W / 2 + 470, y + 22); c.stroke();
    const natLine = (p.nationality ? p.nationality : '') + (p.dob ? '  ·  \u200E' + p.dob + '\u200E' : '');
    if (natLine) { c.save(); c.font = '600 20px ' + F.ar + ', ' + F.en; c.fillStyle = INK; c.textAlign = 'center'; c.direction = /[؀-ۿ]/.test(natLine) ? 'rtl' : 'ltr'; c.fillText(natLine, W / 2, y + 52); c.restore(); }
    const by = y + 100;
    row([{ t: 'has successfully completed all questions of', f: F.enD, size: 24, color: INK, w: 600 }, { t: '已完成以下课程全部题目', f: F.zh, size: 24, color: INK, w: 500 }, { t: 'قد أتمّ بنجاح جميع أسئلة', f: F.arD, size: 30, color: INK, w: 700, dir: 'rtl' }], by, 30, 1000);
    const T = CERT_TITLE[kind];
    text(T.ar, W / 2, by + 60, F.ar, fit(T.ar, F.ar, 46, 800, 980), WINE, { dir: 'rtl', w: 800 });
    row([{ t: T.en, f: F.enD, size: 32, color: WINE, w: 700 }, { t: T.zh, f: F.zhD, size: 28, color: WINE, w: 700 }], by + 104, 40);

    // stats chips
    const chip = (cx, big, lab) => {
      c.save(); c.fillStyle = 'rgba(20,32,74,0.06)'; c.strokeStyle = GOLD; c.lineWidth = 1.5;
      c.beginPath(); if (c.roundRect) c.roundRect(cx - 150, by + 128, 300, 76, 14); else c.rect(cx - 150, by + 128, 300, 76); c.fill(); c.stroke(); c.restore();
      text(big, cx, by + 168, F.en, 30, NAVY, { w: 800 });
      c.save(); c.font = '600 15px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(lab, cx, by + 192); c.restore();
    };
    chip(W / 2 - 170, String(st.total), 'Questions · 题目 · الأسئلة');
    chip(W / 2 + 170, st.acc + '%', 'Accuracy · 正确率 · نسبة الصواب');

    // bottom row
    const bY = 1182;
    const d = new Date(), iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    text(iso, 360, bY, F.en, 30, NAVY, { w: 800 });
    c.strokeStyle = NAVY; c.lineWidth = 1.5; c.beginPath(); c.moveTo(220, bY + 18); c.lineTo(500, bY + 18); c.stroke();
    c.save(); c.font = '600 17px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('Date of issue · 颁发日期 · تاريخ الإصدار', 360, bY + 46); c.restore();

    text('Middle East Educational Platform', W - 360, bY - 4, F.sig, fit('Middle East Educational Platform', F.sig, 46, 400, 330), NAVY, { w: 400 });
    c.strokeStyle = NAVY; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W - 520, bY + 18); c.lineTo(W - 200, bY + 18); c.stroke();
    c.save(); c.font = '600 17px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('Platform Administration · 平台管理处 · إدارة المنصة', W - 360, bY + 46); c.restore();

    text(id, W / 2, bY + 6, F.en, 28, WINE, { w: 800, ls: 2 });
    c.save(); c.font = '600 16px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('Certificate No. · 证书编号 · رقم الشهادة', W / 2, bY + 32); c.restore();
    text('Verify · 核验 · تحقق:  middleeast.stream/csca/verify.html?id=' + id, W / 2, bY + 60, F.en, 15, '#6b6478', { w: 600 });

    c.save(); c.font = '500 15px ' + F.en + ', ' + F.zh + ', ' + F.ar; c.fillStyle = '#8a8496'; c.textAlign = 'center';
    c.fillText('An educational certificate of the platform, not an official CSCA score · 本证书为平台学习证明，非CSCA官方成绩 · شهادة تعليمية من المنصة وليست نتيجة رسمية لاختبار CSCA', W / 2, H - 112);
    c.restore();
    if (preview) {
      c.save(); c.translate(W / 2, H / 2); c.rotate(-0.42); c.textAlign = 'center';
      c.fillStyle = 'rgba(122,13,30,0.16)'; c.font = '800 150px ' + F.en; c.fillText('PREVIEW', 0, -40);
      c.font = '800 96px ' + F.ar; c.direction = 'rtl'; c.fillText('معاينة فقط · 预览', 0, 90); c.restore();
    }
    return { cv, id, st, p };
  }

  async function showCert(kind, P) {
    const out = $('#certOut');
    out.innerHTML = '<div class="card"><p class="muted">⏳ ' + X('جارٍ إنشاء الشهادة…', 'Creating the certificate…', '正在生成证书…') + '</p></div>';
    const { cv, id, st, p } = await renderCert(kind, P);
    cv.className = 'cert-canvas';
    const png = cv.toDataURL('image/png');
    out.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px"><h3 style="margin:0">' + esc(M.L(CERT_TITLE[kind])) + ' · <span style="font-family:var(--font-en)">' + id + '</span></h3><div class="row" style="gap:8px"><a class="btn sm" id="certDl" download="certificate-' + id + '.png">⬇️ ' + X('تحميل PNG', 'Download PNG', '下载 PNG') + '</a><button class="btn ghost sm" id="certPr">🖨 ' + X('طباعة / PDF', 'Print / PDF', '打印 / PDF') + '</button></div></div><div id="certSync" class="muted" style="font-size:13px;margin-bottom:8px"></div></div>';
    out.firstChild.appendChild(cv);
    $('#certDl').href = png;
    $('#certPr').onclick = () => { const w = window.open(''); if (!w) return; w.document.write('<title>' + id + '</title><style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="' + png + '" onload="setTimeout(function(){print()},300)">'); w.document.close(); };
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    syncCert(kind, id, st, p, cv);
  }

  async function syncCert(kind, id, st, p, cv) {
    const box = $('#certSync'), url = cfg().certEndpoint;
    if (!url) { if (box) box.textContent = X('ملاحظة: تسجيل الشهادات لدى إدارة المنصة غير مفعّل بعد — الشهادة محفوظة على جهازك.', 'Note: recording certificates with the platform is not enabled yet — the certificate is kept on your device.', '提示：平台证书登记尚未启用，证书保存在你的设备上。'); return; }
    const D = M.data(); D.certSent = D.certSent || {};
    const sig = id + ':' + (p.updated || 0) + ':' + st.total + ':' + st.acc;
    if (D.certSent[kind] === sig) { if (box) box.textContent = '✓ ' + X('هذه الشهادة مسجلة لدى إدارة المنصة.', 'This certificate is recorded with the platform.', '此证书已在平台登记。'); return; }
    if (box) box.textContent = '⏳ ' + X('جارٍ تسجيل الشهادة لدى إدارة المنصة…', 'Recording the certificate with the platform…', '正在向平台登记证书…');
    const payload = {
      action: 'issue', certId: id, kind, subjectAr: CERT_TITLE[kind].ar, subjectEn: CERT_TITLE[kind].en, subjectZh: CERT_TITLE[kind].zh,
      nameAr: p.nameAr, nameEn: p.nameEn, nameZh: p.nameZh || '', nationality: p.nationality, dob: p.dob || '', email: p.email || '', phone: p.phone || '',
      questions: st.total, accuracy: st.acc, account: M.user().sub || '', accountEmail: M.user().email || '', issuedAt: new Date().toISOString(),
      photo: p.photo, image: cv.toDataURL('image/jpeg', 0.82)
    };
    try {
      await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
      D.certSent[kind] = sig; M.save();
      if (box) box.textContent = '✓ ' + X('تم تسجيل الشهادة لدى إدارة المنصة. يمكن التحقق منها برقمها.', 'Certificate recorded with the platform. It can be verified by its number.', '证书已在平台登记，可凭编号核验。');
    } catch (e) {
      if (box) box.textContent = '⚠️ ' + X('تعذر الاتصال الآن — سنعيد المحاولة عند فتح الشهادة مرة أخرى.', 'Could not connect now — we will retry next time you open the certificate.', '暂时无法连接，下次打开证书时会重试。');
    }
  }

  /* -------------------------------------------------------------- trilingual */
  function triBlock(render, extraCls) {
    return '<div class="tri ' + (extraCls || '') + '">' + ACTIVE.map(([lg, name, dir]) =>
      '<div class="tri-row" dir="' + dir + '" lang="' + lg + '"><span class="tri-tag">' + name + '</span><div class="tri-body' + (lg === 'zh' ? ' zh' : '') + '">' + render(lg) + '</div></div>').join('') + '</div>';
  }
  function vTri(v, params) {
    ACTIVE = (params.get('s') || 'math') === 'chinese' ? LANGS.concat([['zh', '中文', 'ltr']]) : LANGS;
    const s = params.get('s') || 'math', mode = params.get('m') || 'l', lid = params.get('l') || '';
    const sj = M.SUBJ[s];
    const head = ccrumbs(X('عربي + إنجليزي معًا', 'Arabic + English together', '阿英对照')) +
      '<h1>🌐 ' + X('القسم الثنائي: عربي · English', 'Bilingual section: عربي · English', '双语对照：عربي · English') + '</h1>' +
      '<p class="muted">' + X('كل درس وكل سؤال معروض بالعربية والإنجليزية تحت بعضهما — مفيد لتتعلم المصطلحات كما ستراها في الاختبار. هذا القسم مستقل ولا يغيّر لغة بقية الأقسام.', 'Every lesson and question shown in Arabic and English, stacked — great for learning terms as they appear in the exam. This section is independent and does not change the language of other sections.', '每个课程和题目都以阿拉伯语和英语上下对照显示。本栏目独立，不影响其他栏目的语言。') + '</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">' + ['math', 'physics', 'chemistry', 'chinese'].map(id => '<a class="btn sm ' + (id === s ? '' : 'ghost') + '" href="#/tri?s=' + id + '&m=' + mode + '">' + M.SUBJ[id].sym + ' ' + M.L(M.SUBJ[id].name) + '</a>').join('') + '</div>' +
      '<div class="seg" style="margin-bottom:14px"><button data-m="l" class="' + (mode === 'l' ? 'on' : '') + '">📘 ' + X('الدروس', 'Lessons', '课程') + '</button><button data-m="q" class="' + (mode === 'q' ? 'on' : '') + '">✍️ ' + X('الأسئلة', 'Questions', '题目') + '</button></div>';
    const lessons = sj.units.flatMap(u => u.lessons);
    const selL = '<select id="triL" style="max-width:100%;margin-bottom:14px"><option value="">' + (mode === 'q' ? X('كل الدروس', 'All lessons', '全部课程') : X('اختر درسًا', 'Choose a lesson', '选择课程')) + '</option>' + lessons.map(l => '<option value="' + l.id + '"' + (l.id === lid ? ' selected' : '') + '>' + esc(l.title.ar) + ' · ' + esc(l.title.en) + (s === 'chinese' ? ' · ' + esc(l.title.zh) : '') + '</option>').join('') + '</select>';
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
    v.innerHTML = ccrumbs(X('بنك الكلمات', 'Word bank', '词汇库')) +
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
      ['tri', '🌐', X('عربي + إنجليزي', 'Arabic + English', '阿英对照')],
      ['words', '📖', X('بنك الكلمات', 'Word bank', '词汇库')],
      ['certs', '🏅', X('شهاداتي', 'Certificates', '我的证书')]
    ]; }
  };
})();
