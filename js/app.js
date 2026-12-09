/* ==========================================================================
   Middle East Educational Platform — CSCA Academy (app core)
   Design & development: Bakeel Shajea Al-Dumaini
   ========================================================================== */
(function () {
  'use strict';
  const CFG = window.MEEP_CONFIG || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ------------------------------------------------------------------ prefs */
  const PREF_KEY = 'meep:prefs';
  const prefs = Object.assign({ lang: 'ar', digits: 'ea', theme: 'auto' }, safeGet(PREF_KEY) || {});
  function safeGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  function savePrefs() { safeSet(PREF_KEY, prefs); }

  const t = k => (I18N[prefs.lang] && I18N[prefs.lang][k]) || I18N.en[k] || k;
  const L = o => {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[prefs.lang] || o.en || o.ar || o.zh || '';
  };
  const SUBJ_CTX = { math: 'math', physics: 'phys', chemistry: 'chem', chinese: 'none' };
  function ctxOf(q) {
    if (q && q.ctx) return q.ctx;
    const les = q && q.l && CUR.lessonById[q.l];
    if (les && les.ctx) return les.ctx;
    return SUBJ_CTX[(q && q.s) || 'math'] || 'math';
  }
  const R = (txt, ctx) => MathR.renderText(txt, { lang: prefs.lang, digits: prefs.digits, ctx: ctx || 'math' });
  const N = n => (prefs.lang === 'ar' && prefs.digits === 'ea') ? MathR.toEA(String(n)) : String(n);

  /* --------------------------------------------------------------- curriculum */
  const CUR = window.CURRICULUM;
  CUR.lessonById = {}; CUR.unitById = {};
  CUR.subjects.forEach(s => s.units.forEach(u => { CUR.unitById[u.id] = Object.assign(u, { s: s.id }); u.lessons.forEach(l => { l.s = s.id; l.u = u.id; CUR.lessonById[l.id] = l; }); }));
  const SUBJ = {}; CUR.subjects.forEach(s => SUBJ[s.id] = s);
  const LESSON_CONTENT = window.LESSONS || {};

  /* ----------------------------------------------------------------- question bank */
  const BANK = (window.BANK || []).slice();
  if (window.QGEN) BANK.push(...window.QGEN.build());
  // some short Chinese stems omit the givens: append the formulas that appear in the English stem
  BANK.forEach(q => {
    if (q.s === 'chinese' || !q.q || !q.q.zh || !q.q.en) return;
    const miss = (q.q.en.match(/\$[^$]+\$/g) || []).filter(x => !q.q.zh.includes(x));
    if (!miss.length) return;
    const zh = q.q.zh.trim(), end = /[？?]$/.test(zh) ? '？' : '。';
    q.q.zh = zh.replace(/[。？?.]$/, '') + '：' + miss.join('，') + end;
  });
  const QBY = {}; BANK.forEach(q => { QBY[q.id] = q; });
  const EXAMS = window.EXAMS || {};

  /* ------------------------------------------------------------------- user data */
  let user = safeGet('meep:session');
  let D = null;
  function dataKey() { return 'meep:u:' + (user ? user.sub : 'anon'); }
  function loadData() { D = Object.assign({ ans: {}, les: {}, act: {}, mocks: [], plan: null, xp: 0, last: null }, safeGet(dataKey()) || {}); }
  function saveData() { safeSet(dataKey(), D); }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function act(field, n) { const k = today(); D.act[k] = D.act[k] || { q: 0, c: 0, m: 0, l: 0 }; D.act[k][field] = (D.act[k][field] || 0) + (n || 1); }
  function recordAnswer(q, ok) {
    const prev = D.ans[q.id];
    D.ans[q.id] = [ok ? 1 : 0, Date.now(), prev ? prev[2] + 1 : 1];
    act('q'); if (ok) { act('c'); D.xp += prev && prev[0] ? 2 : 10; }
    saveData();
  }

  // active study time: +1 minute for each active minute
  let lastInteract = Date.now();
  ['click', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lastInteract = Date.now(); }, { passive: true }));
  setInterval(() => { if (D && user && document.visibilityState === 'visible' && Date.now() - lastInteract < 120000) { act('m'); saveData(); } }, 60000);

  /* ---------------------------------------------------------------- stats helpers */
  function lessonStats(lid) {
    const qs = BANK.filter(q => q.l === lid); let a = 0, c = 0;
    qs.forEach(q => { const r = D.ans[q.id]; if (r) { a++; c += r[0]; } });
    return { total: qs.length, attempted: a, correct: c, acc: a ? c / a : null };
  }
  function subjectStats(sid) {
    const qs = BANK.filter(q => q.s === sid); let a = 0, c = 0;
    qs.forEach(q => { const r = D.ans[q.id]; if (r) { a++; c += r[0]; } });
    const les = CUR.subjects.find(s => s.id === sid).units.flatMap(u => u.lessons);
    const ld = les.filter(l => D.les[l.id]).length;
    return { total: qs.length, attempted: a, correct: c, acc: a ? c / a : null, lessons: les.length, lessonsDone: ld };
  }
  function streak() {
    let s = 0; const d = new Date();
    for (;;) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const a = D.act[k];
      if (a && (a.q || a.l || a.m)) { s++; d.setDate(d.getDate() - 1); }
      else if (s === 0 && k === today()) { d.setDate(d.getDate() - 1); }
      else break;
      if (s > 999) break;
    }
    return s;
  }
  function levelInfo() {
    const xp = D.xp + Object.keys(D.les).length * 30;
    const th = [0, 300, 1200, 3000, 6000];
    let lv = 1; th.forEach((v, i) => { if (xp >= v) lv = i + 1; });
    const next = th[lv] || th[th.length - 1] * 1.5;
    const prev = th[lv - 1];
    return { xp, lv, name: t('level' + lv), pct: Math.min(1, (xp - prev) / (next - prev)), next };
  }

  /* -------------------------------------------------------------------- UI shell */
  function applyPrefs() {
    const h = document.documentElement;
    h.lang = prefs.lang; h.dir = prefs.lang === 'ar' ? 'rtl' : 'ltr';
    if (prefs.theme === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', prefs.theme);
    document.title = t('brand') + ' | ' + t('brandTag');
  }
  function langPills() {
    return '<div class="lang-pills" role="group" aria-label="Language">' +
      [['ar', 'ع'], ['en', 'EN'], ['zh', '中']].map(([k, l]) => '<button data-lang="' + k + '" class="' + (prefs.lang === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  }
  function bindLang(root) {
    $$('[data-lang]', root).forEach(b => b.onclick = () => { prefs.lang = b.dataset.lang; savePrefs(); applyPrefs(); boot(); });
  }
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200); }

  /* ----------------------------------------------------------------- login gate */
  /* The entry gate is the portal (js/portal.js) with the sign-in card beside the hero. Any link in it first enters as a guest. */
  function loginCard() {
    return `<div class="gate-card">
      <img class="logo-lg" src="assets/logo.svg" alt="">
      <h2>${t('brand')}</h2>
      <div class="muted" style="font-weight:700;color:var(--gold)">${t('brandTag')}</div>
      <div class="gbtn-wrap" id="gbtn"></div>
      <p class="gate-note">${t('signInNote')}</p>
      <div id="previewBox" class="hidden"><p class="gate-note" style="color:var(--bad)">${t('previewNote')}</p><button class="btn ghost" id="previewBtn">${t('previewEnter')}</button></div>
      <a class="pt-guest" href="#/home">${t('browseGuest')}</a>
    </div>`;
  }
  /* a guest is a local profile on this device (like the preview entry): the guide opens without an account */
  function enterGuest(h) {
    if (h) history.replaceState(null, '', h);
    signIn({ sub: 'guest', name: '', email: '', picture: '', guest: true });
  }
  function renderGate() {
    $('#root').innerHTML = `
    <div class="gate2">
      <header class="pt-head">
        <a class="brand" href="#/home"><img src="assets/logo.svg" alt=""><div><b>${t('brand')}</b><small>${t('brandTag')}</small></div></a>
        <div class="pt-head-r">${langPills()}<button class="btn sm" id="ptSignIn">${t('signIn')}</button></div>
      </header>
      <main class="gate2-main" id="ptBody"></main>
      <footer class="gate2-foot">
        <span class="gate-designer">${t('designer').replace(t('designerName'), '<b>' + t('designerName') + '</b>')}</span>
        <span class="gate-note">${t('disclaimer')}</span>
      </footer>
    </div>`;
    const body = $('#ptBody');
    if (window.MEEP_PORTAL) MEEP_PORTAL.mount(body, { gate: true, side: loginCard(), onGo: enterGuest });
    else body.innerHTML = '<div style="display:flex;justify-content:center;padding:24px 0">' + loginCard() + '</div>';
    bindLang($('#root'));
    $('#ptSignIn').onclick = () => { if (window.MEEP_PORTAL) MEEP_PORTAL.openLogin(); else { const c = $('.gate-card'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
    $('.pt-head .brand').onclick = e => { e.preventDefault(); window.scrollTo(0, 0); };
    setupGoogle();
    if (window.MEEP_ACADEMY) MEEP_ACADEMY.mountEmailLogin();
  }
  function setupGoogle() {
    const id = CFG.googleClientId;
    if (!id) {
      if (CFG.allowPreviewWithoutGoogle) {
        $('#previewBox').classList.remove('hidden');
        $('#gbtn').innerHTML = '<button class="btn" disabled>G&nbsp; ' + t('signInGoogle') + '</button>';
        $('#previewBtn').onclick = () => signIn({ sub: 'preview', name: prefs.lang === 'ar' ? 'طالب' : prefs.lang === 'zh' ? '同学' : 'Student', email: '', picture: '', preview: true });
      }
      return;
    }
    const init = () => {
      google.accounts.id.initialize({ client_id: id, callback: r => { if (window.MEEP_ACADEMY) MEEP_ACADEMY.onGoogle(r.credential); const p = decodeJwt(r.credential); if (p) signIn({ sub: p.sub, name: p.name || p.email, email: p.email, picture: p.picture }); }, auto_select: false, ux_mode: 'popup' });
      google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', locale: prefs.lang === 'zh' ? 'zh_CN' : prefs.lang });
    };
    if (window.google && google.accounts) init();
    else { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.head.appendChild(s); }
  }
  function decodeJwt(tok) {
    try { const b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(atob(b).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''))); } catch (e) { return null; }
  }
  function signIn(u) { user = u; safeSet('meep:session', u); loadData(); act('l', 0); saveData(); if (!location.hash || location.hash === '#/' || location.hash === '#') location.hash = '#/home'; boot(); }
  window.MEEP_SIGNIN = u => signIn(u);
  const userName = () => !user ? '' : user.guest ? t('guest') : user.name;
  function signOut() { if (window.MEEP_ACADEMY) MEEP_ACADEMY.onSignOut(); try { localStorage.removeItem('meep:session'); } catch (e) { } if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); user = null; history.replaceState(null, '', '#/home'); boot(); }

  function bankCounts() {
    let exam = 0, trial = 0; BANK.forEach(q => { if (q.src && q.src.k !== 'trial') exam++; else trial++; });
    return { total: BANK.length, exam, trial };
  }

  /* ----------------------------------------------------------------- app shell */
  /* Main menu, grouped like the Manaratak drawer: personal space, academic directories, knowledge & careers,
     then this platform's own CSCA preparation groups. The guide pages come from js/catalog.js (views.guide);
     MEEP_FEATURES.nav() supplies courses, placement, certificates and so on, and any feature item that is not
     placed below is appended to the CSCA group. */
  function menuGroups() {
    const F = window.MEEP_FEATURES, fx = {}, used = {};
    (F ? F.nav() : []).forEach(n => { fx[n[0]] = n; });
    const hasGuide = !!(F && F.views && F.views.guide);
    /* an item is [route, icon, label, subject-key, alt]; alt lists other routes that keep it highlighted */
    const G = (r, ico, ar, en, zh, alt) => [r, ico, L({ ar, en, zh }), null, alt];
    const feat = (r, label, alt, ico) => { const n = fx[r]; if (!n) return null; used[r] = 1; return [n[0], ico || n[1], label ? L(label) : n[2], n[3] || null, alt]; };
    const core = {
      home: ['home', '⌂', t('home')], bank: ['bank', '❖', t('bank'), null, 'practice q'], mocks: ['mocks', '⏱', t('mocks'), null, 'mock'], plan: ['plan', '🗓', t('plan')],
      progress: ['progress', '▥', t('progress')], settings: ['settings', '⚙', t('settings')], about: ['about', 'ℹ', t('about')]
    };
    const subjects = [['subject/math', '∑', t('math'), 'math'], ['subject/physics', '⚛', t('physics'), 'physics'], ['subject/chemistry', '⚗', t('chemistry'), 'chemistry'], ['subject/chinese', '中', t('chinese'), 'chinese']];
    const personal = [core.home, hasGuide && G('guide/tools', '🧮', 'الأدوات', 'Tools', '工具'), core.progress, core.plan,
      hasGuide && G('guide/favs', '★', 'المفضلة والمحفوظات', 'Saved items', '收藏夹'), feat('certs'), core.settings, core.about];
    const directories = hasGuide ? [G('guide', '🧭', 'الدليل الشامل', 'Guide overview', '指南总览'), G('guide/scholarship', '🎓', 'المنح الدراسية', 'Scholarships', '奖学金', 'scholarship-checklist'),
      G('guide/university', '🏛', 'دليل الجامعات', 'Universities', '高校指南'), G('guide/major', '📚', 'دليل التخصصات', 'Majors', '专业指南'),
      G('guide/country', '🌏', 'الدول والوجهات الدراسية', 'Countries & destinations', '国家与留学目的地', 'guide/destination'),
      feat('courses', { ar: 'الدورات التدريبية', en: 'Training courses', zh: '培训课程' }, 'course watch studio', '▶'),
      G('guide/test', '📝', 'الاختبارات الدولية', 'International tests', '国际考试'), G('guide/language', '🗣', 'اللغات', 'Languages', '语言')] : [];
    const knowledge = hasGuide ? [G('guide/article', '📰', 'المقالات والأدلة', 'Articles & guides', '文章与指南'),
      G('guide/service', '🛎', 'الخدمات الطلابية والعامة', 'Student & general services', '学生与综合服务'), G('guide/job', '💼', 'الوظائف والتدريب', 'Jobs & internships', '职位与实习')] : [];
    /* the CSCA academy is its own box with its own page (#/csca); nothing from the study guide sits in it */
    const csca = [['csca', '📘', t('csca')]].concat(subjects, [core.bank, core.mocks, feat('placement'), feat('tri'), feat('words')]);
    const groups = [
      { cap: L({ ar: 'المساحة الشخصية والأدوات', en: 'Personal space & tools', zh: '个人空间与工具' }), items: personal },
      { cap: L({ ar: 'الأدلة الأكاديمية والفرص', en: 'Academic directories & opportunities', zh: '学术指南与机会' }), items: directories },
      { cap: L({ ar: 'المعرفة والخدمات والمهن', en: 'Knowledge, services & careers', zh: '知识、服务与职业' }), items: knowledge },
      { cap: t('csca'), items: csca }
    ];
    Object.keys(fx).filter(r => !used[r]).forEach(r => csca.push(fx[r]));
    return groups.map(g => ({ cap: g.cap, items: g.items.filter(Boolean) })).filter(g => g.items.length);
  }
  function renderShell() {
    const cnt = s => N(BANK.filter(q => q.s === s).length);
    const navHtml = menuGroups().map(g => '<div class="nav-cap">' + g.cap + '</div>' + g.items.map(n => navItem(n, n[3] ? cnt(n[3]) : null)).join('')).join('');
    const guest = !!user.guest;
    /* account card at the top of the menu, like the Manaratak drawer: a guest gets the sign-in button */
    const acc = `<div class="side-acc"><div class="who"><span class="av">${user.picture ? '<img src="' + esc(user.picture) + '" alt="" referrerpolicy="no-referrer">' : '👤'}</span><div><b>${esc(userName())}</b><small>${esc(guest ? L({ ar: 'تصفّح بدون حساب', en: 'Browsing without an account', zh: '未登录浏览' }) : (user.email || ''))}</small></div></div>
      <button class="btn ${guest ? 'gold' : 'ghost'} sm" id="sideBtn">${guest ? t('signInUp') : t('signOut')}</button></div>`;
    $('#root').innerHTML = `
    <div class="shell">
      <aside class="side" id="side">
        <a class="brand" href="#/home"><img src="assets/logo.svg" alt=""><div><b>${t('brand')}</b><small>${t('brandTag')}</small></div></a>
        ${acc}
        <nav class="nav" id="nav" aria-label="${esc(t('mainMenu'))}">${navHtml}</nav>
        <div class="side-foot">
          <div class="des"><span class="av">ب</span><div><b>${t('designerName')}</b>${t('designerRole')}</div></div>
          <a href="${CFG.officialSite}" target="_blank" rel="noopener">${t('officialSite')} ↗</a>
        </div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="menu" id="menuBtn" aria-label="Menu">☰</button>
          <div class="search"><input id="q" placeholder="${t('search')}" autocomplete="off"><div class="search-res hidden" id="qres"></div></div>
          <div class="top-right">
            ${langPills()}
            <div class="user-chip">${user.picture ? '<img src="' + esc(user.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="ph">👤</span>'}<span>${esc(userName())}</span></div>
            ${guest ? '<button class="btn sm" id="outBtn">' + t('signIn') + '</button>' : '<button class="btn ghost sm" id="outBtn" title="' + esc(t('signOut')) + '">⎋</button>'}
          </div>
        </header>
        <main class="view" id="view" tabindex="-1"></main>
        <footer class="foot">
          <span>© ${new Date().getFullYear()} <b>${t('brand')}</b> — ${t('brandTag')}</span>
          <span>${t('designer')}</span>
          <span>${t('disclaimer')}</span>
        </footer>
      </div>
    </div>`;
    bindLang($('#root'));
    $('#outBtn').onclick = signOut;
    $('#sideBtn').onclick = signOut;
    $('#menuBtn').onclick = () => toggleSide(true);
    setupSearch();
  }
  function navItem(n, count) {
    return '<a href="#/' + n[0] + '" data-r="' + n[0] + '"' + (n[4] ? ' data-alt="' + n[4] + '"' : '') + '><span class="ico">' + n[1] + '</span>' + n[2] + (count != null ? '<span class="cnt">' + count + '</span>' : '') + '</a>';
  }
  function toggleSide(open) {
    const s = $('#side'); if (!s) return;
    s.classList.toggle('open', open);
    let sc = $('.scrim');
    if (open && !sc) { sc = document.createElement('div'); sc.className = 'scrim'; sc.onclick = () => toggleSide(false); document.body.appendChild(sc); }
    if (!open && sc) sc.remove();
  }
  function setupSearch() {
    const inp = $('#q'), res = $('#qres');
    const items = [];
    CUR.subjects.forEach(s => s.units.forEach(u => u.lessons.forEach(l => items.push({ h: '#/lesson/' + l.id, t: L(l.title), sub: L(s.name) + ' · ' + L(u.title), k: [l.title.ar, l.title.en, l.title.zh, (l.kw || '')].join(' ').toLowerCase() }))));
    const G = window.MEEP_GUIDE;
    if (G) G.items().catch(() => { });   /* load the guide in the background so this bar also finds scholarships, universities and majors */
    inp.oninput = () => {
      const raw = inp.value.trim(), v = raw.toLowerCase();
      if (!v) { res.classList.add('hidden'); return; }
      const rows = (G ? G.find(raw, 6) : []).map(i => '<a href="#/guide/' + i.kind + '/' + encodeURIComponent(i.slug) + '">' + esc(L(i.title)) + '<small>' + esc(G.kindLabel(i.kind)) + '</small></a>')
        .concat(items.filter(i => i.k.includes(v)).slice(0, 5).map(i => '<a href="' + i.h + '">' + esc(i.t) + '<small>' + esc(i.sub) + '</small></a>'));
      if (G) rows.push('<a href="#/guide?q=' + encodeURIComponent(raw) + '">🔎 ' + esc(L({ ar: 'بحث في الدليل عن «' + raw + '»', en: 'Search the guide for “' + raw + '”', zh: '在指南中搜索“' + raw + '”' })) + '</a>');
      res.innerHTML = rows.length ? rows.join('') : '<a>—</a>';
      res.classList.remove('hidden');
    };
    inp.onblur = () => setTimeout(() => res.classList.add('hidden'), 200);
    document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); inp.focus(); } });
  }

  /* --------------------------------------------------------------------- router */
  let cleanup = null;
  function route() {
    if (!user) return;
    if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [path, qs] = h.split('?');
    const parts = path.split('/');
    const params = new URLSearchParams(qs || '');
    $$('#nav a').forEach(a => a.classList.toggle('on', !!(path === a.dataset.r || (parts[0] === 'subject' && a.dataset.r === path) || (parts[0] === 'lesson' && CUR.lessonById[parts[1]] && a.dataset.r === 'subject/' + CUR.lessonById[parts[1]].s))));
    /* sub-pages (guide/university/tsinghua) highlight the menu item whose route, or alternative route, is the longest one containing the page */
    if (!$$('#nav a.on').length) {
      let best = null, bl = -1;
      $$('#nav a').forEach(a => [a.dataset.r].concat((a.dataset.alt || '').split(' ')).filter(Boolean).forEach(r => { if ((path === r || path.indexOf(r + '/') === 0) && r.length > bl) { best = a; bl = r.length; } }));
      if (best) best.classList.add('on');
    }
    toggleSide(false);
    const v = $('#view');
    const views = { home: vPortal, csca: vCsca, subject: () => vSubject(parts[1]), lesson: () => vLesson(parts[1]), bank: vBank, practice: vPractice, mocks: vMocks, mock: () => vMockRun(parts[1], params), plan: vPlan, progress: vProgress, settings: vSettings, about: vAbout, q: () => vSingle(parts[1]) };
    if (window.MEEP_FEATURES) Object.assign(views, MEEP_FEATURES.views);
    (views[parts[0]] || vPortal)(v, params);
    v.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------ components */
  function ring(pct, color) {
    const r = 30, c = 2 * Math.PI * r, v = pct == null ? 0 : pct;
    return `<svg class="ring" viewBox="0 0 74 74"><circle cx="37" cy="37" r="${r}" fill="none" stroke="var(--card-2)" stroke-width="8"/><circle cx="37" cy="37" r="${r}" fill="none" stroke="${color || 'var(--crimson)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}" transform="rotate(-90 37 37)"/><text x="37" y="42" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)" font-family="Manrope,sans-serif">${pct == null ? '—' : Math.round(v * 100) + '%'}</text></svg>`;
  }
  function srcPill(q) {
    const s = q.src || { k: 'trial' };
    if (s.k === 'trial') return '<span class="pill trial" title="' + esc(t('trialNote')) + '">◇ ' + t('trialQ') + '</span>';
    const ex = EXAMS[s.exam] || {};
    const label = L(ex.name) || s.exam;
    const cls = ex.kind === 'official' || ex.kind === 'mock' ? 'off' : 'exam';
    return '<span class="pill ' + cls + '" title="' + esc(L(ex.note) || '') + '">★ ' + esc(label) + (s.n ? ' · ' + t('qNo') + ' ' + N(s.n) : '') + '</span>';
  }
  function diffPill(q) { const d = q.d || 2; return '<span class="pill">' + ['', '●○○ ' + t('easy'), '●●○ ' + t('medium'), '●●● ' + t('hard')][d] + '</span>'; }
  function topicPill(q) { const l = CUR.lessonById[q.l]; return l ? '<a class="pill" href="#/lesson/' + l.id + '" style="text-decoration:none">' + esc(L(l.title)) + '</a>' : ''; }

  function optText(o, q) { return R(L(o), ctxOf(q)); }
  function qStem(q) {
    const ctx = ctxOf(q);
    if (q.s === 'chinese') {
      let h = '<div class="zh" lang="zh" style="font-size:19px">' + R(q.q.zh, 'none') + '</div>';
      if (q.passage) h = '<div class="card zh" lang="zh" style="background:var(--card-2);box-shadow:none;margin-bottom:12px;font-size:16.5px;line-height:2">' + R(L(window.PASSAGES[q.passage]), 'none') + '</div>' + h;
      if (prefs.lang !== 'zh' && (q.q[prefs.lang] || q.q.en)) h += '<details class="lang-orig"><summary>' + (prefs.lang === 'ar' ? 'الترجمة' : 'Translation') + '</summary><div>' + R(q.q[prefs.lang] || q.q.en, 'none') + '</div></details>';
      return h;
    }
    let h = R(L(q.q), ctx);
    if (q.fig) h += '<div style="margin:12px 0;max-width:420px">' + (window.FIGS && FIGS[q.fig] ? FIGS[q.fig](prefs.lang) : '') + '</div>';
    if (prefs.lang !== 'en' && q.q.en && q.src && q.src.k !== 'trial') h += '<details class="lang-orig"><summary>' + (prefs.lang === 'ar' ? 'النص الأصلي (English)' : 'Original (English)') + '</summary><div dir="ltr">' + MathR.renderText(q.q.en, { lang: 'en', ctx }) + '</div></details>';
    return h;
  }
  function solHTML(q) {
    const ctx = q.s === 'chinese' ? 'none' : ctxOf(q);
    const e = L(q.e) || '';
    const lines = e.split('\n').filter(Boolean);
    const body = lines.length > 1 ? '<ol class="steps">' + lines.map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ol>' : '<p>' + R(e, ctx) + '</p>';
    const L8 = 'ABCDEFGH';
    return '<div class="sol"><h4>✦ ' + t('solution') + ' — ' + t('answer') + ': <span style="font-family:var(--font-en)">' + L8[q.a] + '</span></h4>' + body +
      (q.src && q.src.k === 'trial' ? '<p class="muted" style="font-size:13px;margin-top:10px">◇ ' + t('trialNote') + '</p>' : '') + '</div>';
  }

  /* interactive question card. opts: {onAnswer, num, mock:{sel, onSelect}, review} */
  function questionCard(q, o) {
    o = o || {};
    const L8 = 'ABCDEFGH';
    const el = document.createElement('div');
    el.className = 'qcard';
    el.innerHTML = `<div class="qhead"><span class="qnum">${N(o.num || '•')}</span>${srcPill(q)}${topicPill(q)}${diffPill(q)}${o.mock ? '' : '<button type="button" class="pill asst-ask">🤖 ' + t('askAssistant') + '</button>'}</div>
      <div class="qtext">${qStem(q)}</div>
      <div class="opts">${q.o.map((op, i) => '<button class="opt" data-i="' + i + '"><span class="L">' + L8[i] + '</span><span class="' + (q.s === 'chinese' ? 'zh' : '') + '">' + optText(op, q) + '</span></button>').join('')}</div>
      <div class="qfoot"></div>`;
    const opts = $$('.opt', el), foot = $('.qfoot', el);
    const ab = $('.asst-ask', el); if (ab) ab.onclick = () => window.Assistant && Assistant.openFor(q);
    if (o.mock) {
      if (o.mock.sel != null) opts[o.mock.sel].classList.add('sel');
      opts.forEach(b => b.onclick = () => { opts.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); o.mock.onSelect(+b.dataset.i); });
      return el;
    }
    if (o.review) {
      opts.forEach(b => b.disabled = true);
      opts[q.a].classList.add('ok');
      if (o.review.sel != null && o.review.sel !== q.a) opts[o.review.sel].classList.add('no');
      foot.innerHTML = solHTML(q);
      return el;
    }
    let done = false;
    opts.forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const i = +b.dataset.i, ok = i === q.a;
      opts.forEach(x => x.disabled = true);
      b.classList.add(ok ? 'ok' : 'no'); opts[q.a].classList.add('ok');
      recordAnswer(q, ok);
      foot.innerHTML = '<div style="margin-top:14px"><span class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ ' + t('correct') : '✗ ' + t('wrong')) + '</span></div>' + solHTML(q);
      if (o.onAnswer) o.onAnswer(ok);
    });
    return el;
  }

  /* ----------------------------------------------------------------------- views */
  /* home: the portal (js/portal.js). The old dashboard is now the CSCA academy's own page, #/csca. */
  function vPortal(v) {
    if (!window.MEEP_PORTAL) return vCsca(v);
    MEEP_PORTAL.mount(v, { name: userName() });
  }
  function vCsca(v) {
    const lv = levelInfo(), st = streak();
    let solved = 0, correct = 0; Object.values(D.ans).forEach(r => { solved++; correct += r[0]; });
    const mins = Object.values(D.act).reduce((s, a) => s + (a.m || 0), 0);
    const counts = bankCounts();
    const fx = {}; (window.MEEP_FEATURES ? MEEP_FEATURES.nav() : []).forEach(n => { fx[n[0]] = n; });
    const quick = [['bank', '❖', t('bank')], ['mocks', '⏱', t('mocks')], fx.tri && [fx.tri[0], fx.tri[1], fx.tri[2]], fx.words && [fx.words[0], fx.words[1], fx.words[2]], ['plan', '🗓', t('plan')], ['progress', '▥', t('progress')]].filter(Boolean)
      .map(c => '<a class="pt-cat" href="#/' + c[0] + '"><i>' + c[1] + '</i><span>' + c[2] + '</span></a>').join('');
    v.innerHTML = `
      <div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('csca')}</div>
      <section class="hero">
        <div class="row" style="justify-content:space-between;position:relative">
          <div>
            <div style="opacity:.85;font-weight:700">${t('welcome')}، ${esc(userName())} 👋</div>
            <h1>${t('heroTitle')}</h1>
            <p>${t('heroSub')}</p>
          </div>
        </div>
        <div class="stats">
          <div><b>${N(counts.total)}</b>${t('totalQ')}</div>
          <div><b>${N(counts.exam)}</b>${t('examSourced')}</div>
          <div><b>${N(counts.trial)}</b>${t('trialMade')}</div>
          <div><b>${N(Object.keys(window.SIMS || {}).length)}</b>${t('interactiveCount')}</div>
        </div>
      </section>
      <a class="card place-cta" href="#/placement"><span class="ic">🎯</span><span><b>${L({ ar: 'اختبار تحديد المستوى المجاني — 10 أسئلة', en: 'Free placement test — 10 questions', zh: '免费水平测试 — 10道题' })}</b><small>${L({ ar: 'رياضيات أو لغة صينية · نتيجة فورية وخطة مذاكرة مقترحة', en: 'Math or Chinese · instant result and a suggested study plan', zh: '数学或中文 · 即时出分并推荐学习计划' })}</small></span><span class="btn gold sm">${L({ ar: 'ابدأ', en: 'Start', zh: '开始' })}</span></a>
      <div class="pt-cats c3" style="margin-top:18px">${quick}</div>
      <div class="grid g4" style="margin-top:18px">
        <div class="card kpi"><span class="l">${t('level')} ${N(lv.lv)}</span><span class="v">${lv.name}</span><div class="bar"><i style="width:${lv.pct * 100}%"></i></div><span class="l">${N(lv.xp)} ${t('xp')}</span></div>
        <div class="card kpi"><span class="l">${t('solved')}</span><span class="v">${N(solved)}</span><span class="l">${t('accuracy')}: ${solved ? N(Math.round(correct / solved * 100)) + '%' : '—'}</span></div>
        <div class="card kpi"><span class="l">${t('streak')}</span><span class="v">🔥 ${N(st)}</span><span class="l">${t('questionsToday')}: ${N((D.act[today()] || {}).q || 0)}</span></div>
        <div class="card kpi"><span class="l">${t('studyTime')}</span><span class="v">${N(Math.floor(mins / 60))}${t('hoursShort')} ${N(mins % 60)}${t('minutesShort')}</span><span class="l">${t('lessonsDone')}: ${N(Object.keys(D.les).length)}</span></div>
      </div>
      <div class="sec-h"><h2>${t('subjects')}</h2><span class="muted">${t('syllabusNote')}</span></div>
      <div class="grid g4">${CUR.subjects.map(subjCard).join('')}</div>
      <div class="grid g2" style="margin-top:18px">
        <div class="card"><h3>${t('todayTasks')}</h3><div id="todayTasks"></div></div>
        <div class="card"><h3>${t('dailyActivity')}</h3>${heatmap()}<div class="muted" style="font-size:13px;margin-top:8px">${t('weekly')}: ${N(weekCount())} ${t('questions')}</div></div>
      </div>`;
    renderTodayTasks($('#todayTasks'));
  }
  function weekCount() { let s = 0; const d = new Date(); for (let i = 0; i < 7; i++) { const k = d.toISOString().slice(0, 10); s += (D.act[k] || {}).q || 0; d.setDate(d.getDate() - 1); } return s; }
  function subjCard(s) {
    const st = subjectStats(s.id);
    return `<a class="card subj-card" href="#/subject/${s.id}">
      <div class="row" style="justify-content:space-between"><span class="sym" style="background:${s.color}">${s.sym}</span>${ring(st.lessons ? st.lessonsDone / st.lessons : 0, s.color)}</div>
      <h3>${L(s.name)}</h3>
      <div class="muted" style="font-size:14px">${N(st.lessons)} ${t('lessons')} · ${N(st.total)} ${t('questions')}</div>
      <div class="bar"><i style="width:${st.total ? st.attempted / st.total * 100 : 0}%;background:${s.color}"></i></div>
    </a>`;
  }
  function heatmap() {
    const days = 18 * 7, d = new Date(); d.setDate(d.getDate() - days + 1);
    while (d.getDay() !== 6) d.setDate(d.getDate() - 1);
    let h = '<div class="heat" aria-label="activity">';
    const end = new Date();
    while (d <= end) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const a = D.act[k] || {}; const v = (a.q || 0) + (a.l || 0) * 5 + Math.floor((a.m || 0) / 5);
      const l = v === 0 ? 0 : v < 5 ? 1 : v < 15 ? 2 : v < 35 ? 3 : 4;
      h += '<i data-l="' + l + '" title="' + k + ': ' + (a.q || 0) + ' Q, ' + (a.m || 0) + ' min"></i>';
      d.setDate(d.getDate() + 1);
    }
    return h + '</div>';
  }
  function renderTodayTasks(box) {
    let tasks = [];
    if (D.plan) { const day = planDayIndex(); if (day >= 0 && day < D.plan.days.length) tasks = D.plan.days[day].tasks.map((x, i) => Object.assign({ key: day + ':' + i }, x)); }
    if (!tasks.length) {
      // recommended: next unfinished lessons + weak practice
      const rec = [];
      CUR.subjects.forEach(s => { const l = s.units.flatMap(u => u.lessons).find(l => !D.les[l.id]); if (l) rec.push({ type: 'lesson', id: l.id }); });
      rec.push({ type: 'practice', s: 'math', n: 10 });
      tasks = rec.slice(0, 5).map((x, i) => Object.assign({ key: 'rec:' + i }, x));
      box.insertAdjacentHTML('beforebegin', '<div class="muted" style="font-size:13px;margin-bottom:6px">' + t('recommended') + ' · <a href="#/plan">' + t('planTitle') + '</a></div>');
    }
    box.innerHTML = tasks.map(taskRow).join('');
    bindTasks(box);
  }
  function taskLabel(x) {
    if (x.type === 'lesson') { const l = CUR.lessonById[x.id]; return l ? '📘 ' + L(SUBJ[l.s].name) + ' — ' + L(l.title) : ''; }
    if (x.type === 'practice') return '✍️ ' + t('randomPractice') + ': ' + L(SUBJ[x.s].name) + (x.l ? ' — ' + L(CUR.lessonById[x.l].title) : '') + ' (' + N(x.n) + ')';
    if (x.type === 'mock') return '⏱ ' + t('mocks') + ': ' + L(SUBJ[x.s].name);
    if (x.type === 'review') return '🔁 ' + (prefs.lang === 'ar' ? 'مراجعة الأخطاء' : prefs.lang === 'zh' ? '错题复习' : 'Review mistakes') + ': ' + L(SUBJ[x.s].name);
    return '';
  }
  function taskHref(x) {
    if (x.type === 'lesson') return '#/lesson/' + x.id;
    if (x.type === 'practice') return '#/practice?s=' + x.s + (x.l ? '&l=' + x.l : '') + '&n=' + x.n;
    if (x.type === 'mock') return '#/mocks';
    if (x.type === 'review') return '#/practice?s=' + x.s + '&wrong=1&n=15';
    return '#/home';
  }
  function taskDone(x) {
    if (x.type === 'lesson') return !!D.les[x.id];
    return !!(D.plan && D.plan.done && D.plan.done[x.key]);
  }
  function taskRow(x) {
    const dn = taskDone(x);
    return '<div class="task ' + (dn ? 'done' : '') + '" data-k="' + x.key + '"><button class="chk" aria-label="' + t('taskDone') + '">' + (dn ? '✓' : '') + '</button><a class="tt" href="' + taskHref(x) + '" style="color:inherit;text-decoration:none">' + taskLabel(x) + '</a><a class="btn sm ghost" href="' + taskHref(x) + '">' + t('go') + '</a></div>';
  }
  function bindTasks(box) {
    $$('.task .chk', box).forEach(b => b.onclick = () => {
      const k = b.parentElement.dataset.k; if (!D.plan) return;
      D.plan.done = D.plan.done || {}; D.plan.done[k] = !D.plan.done[k]; saveData();
      b.parentElement.classList.toggle('done', !!D.plan.done[k]); b.textContent = D.plan.done[k] ? '✓' : '';
    });
  }

  function vSubject(sid, v) {
    v = v || $('#view');
    const s = SUBJ[sid]; if (!s) return vCsca(v);
    const st = subjectStats(sid);
    v.innerHTML = `
      <div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${L(s.name)}</div>
      <div class="subj-head"><span class="sym" style="background:${s.color}">${s.sym}</span><div><h1 style="margin:0">${L(s.name)}</h1><div class="muted">${L(s.desc)}</div></div></div>
      <div class="grid g4" style="margin-bottom:22px">
        <div class="card kpi"><span class="l">${t('lessonsDone')}</span><span class="v">${N(st.lessonsDone)} / ${N(st.lessons)}</span></div>
        <div class="card kpi"><span class="l">${t('solved')}</span><span class="v">${N(st.attempted)} / ${N(st.total)}</span></div>
        <div class="card kpi"><span class="l">${t('accuracy')}</span><span class="v">${st.acc == null ? '—' : N(Math.round(st.acc * 100)) + '%'}</span></div>
        <div class="card kpi" style="justify-content:center;gap:8px"><a class="btn" href="#/practice?s=${sid}&n=10">✍️ ${t('randomPractice')}</a><a class="btn ghost" href="#/bank?s=${sid}">❖ ${t('bank')}</a></div>
      </div>
      ${s.examInfo ? '<div class="callout ex" style="margin-bottom:20px"><span class="ic">ℹ️</span><div>' + R(L(s.examInfo), 'none') + '</div></div>' : ''}
      ${s.units.map((u, ui) => `
        <section class="unit">
          <div class="unit-h"><span class="no">${t('unit')} ${N(ui + 1)}</span><h2 style="margin:0;font-size:20px">${L(u.title)}</h2>${u.track ? '<span class="pill">' + t('track_' + u.track) + '</span>' : ''}</div>
          <div class="lessons">${u.lessons.map((l, li) => { const ls = lessonStats(l.id); return `
            <a class="lcard ${D.les[l.id] ? 'done' : ''}" href="#/lesson/${l.id}">
              <span class="muted" style="font-size:12px;font-weight:700">${t('lesson')} ${N(ui + 1)}.${N(li + 1)}</span>
              <b>${L(l.title)}</b>
              <div class="meta">${l.sim ? '<span>◉ ' + t('interactive').split('—')[0].trim() + '</span>' : ''}<span>${N(ls.total)} ${t('questions')}</span>${ls.acc != null ? '<span>· ' + N(Math.round(ls.acc * 100)) + '%</span>' : ''}</div>
              <div class="bar"><i style="width:${ls.total ? ls.attempted / ls.total * 100 : 0}%;background:${s.color}"></i></div>
            </a>`; }).join('')}</div>
        </section>`).join('')}`;
  }

  function vLesson(lid, v) {
    v = v || $('#view');
    const l = CUR.lessonById[lid]; if (!l) return vCsca(v);
    const s = SUBJ[l.s], u = CUR.unitById[l.u];
    const c = LESSON_CONTENT[lid] || {};
    const ctx = l.ctx || SUBJ_CTX[l.s];
    const list = c.ki ? (c.ki[prefs.lang] || c.ki.en || []) : [];
    const allL = s.units.flatMap(x => x.lessons); const idx = allL.indexOf(l);
    const qs = BANK.filter(q => q.l === lid);
    const sec = [];
    v.innerHTML = `
      <div class="crumbs"><a href="#/csca">${t('csca')}</a> / <a href="#/subject/${s.id}">${L(s.name)}</a> / ${L(u.title)}</div>
      <div class="lesson">
        <div class="lesson-body">
          <div class="row" style="gap:8px;margin-bottom:6px"><span class="pill" style="background:${s.color};color:#fff;border:0">${L(s.name)}</span><span class="pill">${L(u.title)}</span>${D.les[lid] ? '<span class="pill ok">✓ ' + t('done') + '</span>' : ''}</div>
          <h1>${L(l.title)}</h1>
          ${c.lead ? '<p class="lead">' + R(L(c.lead), ctx) + '</p>' : ''}
          ${list.length ? '<div class="card" id="s-ki"><h3>✦ ' + t('keyIdeas') + '</h3><ul class="ki">' + list.map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ul></div>' : ''}
          ${c.f && c.f.length ? '<div class="card" id="s-f"><h3>∑ ' + t('formulas') + '</h3><div class="formula">' + c.f.map(f => '<div class="f">' + MathR.renderMath(f.m, { lang: prefs.lang, digits: prefs.digits, ctx: f.ctx || ctx }) + (f.l ? '<small>' + esc(L(f.l)) + '</small>' : '') + '</div>').join('') + '</div></div>' : ''}
          ${l.sim && window.SIMS && SIMS[l.sim] ? '<div class="card" id="s-sim"><h3>◉ ' + t('interactive') + '</h3><div id="simMount"></div></div>' : ''}
          ${c.ex ? '<div class="card" id="s-ex"><h3>✎ ' + t('example') + '</h3><div class="callout ex"><span class="ic">❓</span><div>' + R(L(c.ex.q), ctx) + '</div></div><div style="margin-top:12px">' + exSteps(L(c.ex.s), ctx) + '</div></div>' : ''}
          ${c.extra ? '<div class="card">' + (typeof c.extra === 'function' ? c.extra(prefs.lang) : R(L(c.extra), ctx)) + '</div>' : ''}
          ${c.tip || c.trap ? '<div class="grid g2" style="margin-bottom:16px">' + (c.tip ? '<div class="callout tip"><span class="ic">💡</span><div><b>' + t('tip') + '</b><br>' + R(L(c.tip), ctx) + '</div></div>' : '') + (c.trap ? '<div class="callout trap"><span class="ic">⚠️</span><div><b>' + t('trap') + '</b><br>' + R(L(c.trap), ctx) + '</div></div>' : '') + '</div>' : ''}
          <div class="card" id="s-q"><div class="row" style="justify-content:space-between"><h3 style="margin:0">✍️ ${t('lessonQuiz')}</h3><span class="muted">${N(qs.length)} ${t('questions')}</span></div><div id="lq" style="margin-top:14px"></div></div>
          <div class="row" style="justify-content:space-between;margin-top:8px">
            ${idx > 0 ? '<a class="btn ghost" href="#/lesson/' + allL[idx - 1].id + '">' + (prefs.lang === 'ar' ? '→ ' : '← ') + L(allL[idx - 1].title) + '</a>' : '<span></span>'}
            <button class="btn gold" id="doneBtn">${t('markDone')}</button>
            ${idx < allL.length - 1 ? '<a class="btn ghost" href="#/lesson/' + allL[idx + 1].id + '">' + L(allL[idx + 1].title) + (prefs.lang === 'ar' ? ' ←' : ' →') + '</a>' : '<span></span>'}
          </div>
        </div>
        <aside class="toc card">
          <b>${L(l.title)}</b>
          <div style="margin-top:8px">
            ${list.length ? '<a href="#" data-go="s-ki">✦ ' + t('keyIdeas') + '</a>' : ''}
            ${c.f ? '<a href="#" data-go="s-f">∑ ' + t('formulas') + '</a>' : ''}
            ${l.sim ? '<a href="#" data-go="s-sim">◉ ' + t('interactive') + '</a>' : ''}
            ${c.ex ? '<a href="#" data-go="s-ex">✎ ' + t('example') + '</a>' : ''}
            <a href="#" data-go="s-q">✍️ ${t('lessonQuiz')}</a>
          </div>
          <div style="margin-top:14px">${ring(lessonStats(lid).acc, s.color)}</div>
          <a class="btn sm" style="margin-top:10px" href="#/practice?s=${s.id}&l=${lid}&n=${Math.min(15, qs.length)}">${t('practiceThese')}</a>
          <button type="button" class="btn ghost sm" id="asstLesson" style="margin-top:8px;width:100%;justify-content:center">🤖 ${t('askAssistant')}</button>
        </aside>
      </div>`;
    $('#asstLesson', v).onclick = () => window.Assistant && Assistant.openForLesson(lid);
    $$('[data-go]', v).forEach(a => a.onclick = e => { e.preventDefault(); const el = document.getElementById(a.dataset.go); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if (l.sim && window.SIMS && SIMS[l.sim]) { const m = $('#simMount'); const api = { lang: prefs.lang, t, R: (x, c2) => R(x, c2 || ctx), N, L }; cleanup = SIMS[l.sim].mount(m, api) || null; }
    // quiz: first 5 (prefer exam questions first)
    const pick = qs.slice().sort((a, b) => (a.src && a.src.k !== 'trial' ? 0 : 1) - (b.src && b.src.k !== 'trial' ? 0 : 1)).slice(0, 5);
    const box = $('#lq');
    if (!pick.length) box.innerHTML = '<p class="muted">—</p>';
    pick.forEach((q, i) => { const c2 = questionCard(q, { num: i + 1 }); c2.style.marginBottom = '12px'; box.appendChild(c2); });
    if (qs.length > 5) box.insertAdjacentHTML('beforeend', '<a class="btn ghost" href="#/practice?s=' + s.id + '&l=' + lid + '&n=' + Math.min(20, qs.length) + '">' + t('practiceThese') + ' (' + N(qs.length) + ')</a>');
    $('#doneBtn').onclick = () => { if (!D.les[lid]) { D.les[lid] = Date.now(); act('l'); saveData(); } toast('✓ ' + t('done')); $('#doneBtn').disabled = true; };
    if (D.les[lid]) $('#doneBtn').disabled = true;
  }
  function exSteps(s, ctx) {
    const lines = (s || '').split('\n').filter(Boolean);
    return '<b>' + t('stepByStep') + '</b><ol class="steps" style="list-style:none;padding:0;display:grid;gap:8px;margin-top:8px">' + lines.map((x, i) => '<li style="display:flex;gap:10px"><span class="pill" style="height:fit-content">' + N(i + 1) + '</span><div>' + R(x, ctx) + '</div></li>').join('') + '</ol>';
  }

  /* ------------------------------------------------------------- question bank */
  function vBank(v, params) {
    const st = { s: params.get('s') || 'all', src: params.get('src') || 'all', l: params.get('l') || 'all', d: 'all', exam: params.get('exam') || 'all', page: 1 };
    const examKeys = Object.keys(EXAMS).filter(k => BANK.some(q => q.src && q.src.exam === k));
    function filtered() {
      return BANK.filter(q => (st.s === 'all' || q.s === st.s) && (st.l === 'all' || q.l === st.l) && (st.d === 'all' || String(q.d || 2) === st.d) &&
        (st.src === 'all' || (st.src === 'exam' ? q.src && q.src.k !== 'trial' : !q.src || q.src.k === 'trial')) && (st.exam === 'all' || (q.src && q.src.exam === st.exam)));
    }
    function draw() {
      const list = filtered(); const per = 25; const shown = list.slice(0, st.page * per);
      const lessons = st.s === 'all' ? [] : SUBJ[st.s].units.flatMap(u => u.lessons);
      v.innerHTML = `
        <div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('bank')}</div>
        <h1>❖ ${t('bank')}</h1>
        <div class="filters">
          <div class="seg" id="fs">${['all', 'math', 'physics', 'chemistry', 'chinese'].map(k => '<button data-v="' + k + '" class="' + (st.s === k ? 'on' : '') + '">' + (k === 'all' ? t('filterAll') : t(k)) + '</button>').join('')}</div>
          <div class="seg" id="fsrc">${[['all', t('filterAll')], ['exam', '★ ' + t('filterExam')], ['trial', '◇ ' + t('filterTrial')]].map(([k, l]) => '<button data-v="' + k + '" class="' + (st.src === k ? 'on' : '') + '">' + l + '</button>').join('')}</div>
          <select id="fexam"><option value="all">${t('session')}: ${t('filterAll')}</option>${examKeys.map(k => '<option value="' + k + '" ' + (st.exam === k ? 'selected' : '') + '>' + esc(L(EXAMS[k].name)) + '</option>').join('')}</select>
          ${lessons.length ? '<select id="fl"><option value="all">' + t('topic') + ': ' + t('filterAll') + '</option>' + lessons.map(l => '<option value="' + l.id + '" ' + (st.l === l.id ? 'selected' : '') + '>' + esc(L(l.title)) + '</option>').join('') + '</select>' : ''}
          <select id="fd"><option value="all">${t('difficulty')}: ${t('filterAll')}</option><option value="1" ${st.d === '1' ? 'selected' : ''}>${t('easy')}</option><option value="2" ${st.d === '2' ? 'selected' : ''}>${t('medium')}</option><option value="3" ${st.d === '3' ? 'selected' : ''}>${t('hard')}</option></select>
          <span class="muted" style="margin-inline-start:auto">${N(list.length)} ${t('results')}</span>
          <a class="btn sm" id="pr" href="#">${t('practiceThese')}</a>
        </div>
        <div class="qlist" id="ql">${shown.map((q, i) => qRow(q, i)).join('')}</div>
        ${shown.length < list.length ? '<div style="text-align:center;margin-top:16px"><button class="btn ghost" id="more">+ ' + N(Math.min(per, list.length - shown.length)) + '</button> <span class="muted">' + N(shown.length) + ' ' + t('of') + ' ' + N(list.length) + '</span></div>' : ''}`;
      $$('#fs button', v).forEach(b => b.onclick = () => { st.s = b.dataset.v; st.l = 'all'; st.page = 1; draw(); });
      $$('#fsrc button', v).forEach(b => b.onclick = () => { st.src = b.dataset.v; st.page = 1; draw(); });
      const fl = $('#fl', v); if (fl) fl.onchange = () => { st.l = fl.value; st.page = 1; draw(); };
      $('#fd', v).onchange = e => { st.d = e.target.value; st.page = 1; draw(); };
      $('#fexam', v).onchange = e => { st.exam = e.target.value; st.page = 1; draw(); };
      const mb = $('#more', v); if (mb) mb.onclick = () => { st.page++; draw(); };
      $('#pr', v).onclick = e => { e.preventDefault(); sessionIds = list.map(q => q.id); location.hash = '#/practice?ids=1&n=' + Math.min(20, list.length); };
      $$('.qrow', v).forEach(r => r.onclick = () => { location.hash = '#/q/' + r.dataset.id; });
    }
    draw();
  }
  let sessionIds = null;
  function qRow(q, i) {
    const r = D.ans[q.id];
    const stem = q.s === 'chinese' ? '<span class="zh">' + R(q.q.zh, 'none') + '</span>' : R(L(q.q), ctxOf(q));
    return `<div class="qrow" data-id="${q.id}"><span class="qnum" style="background:${SUBJ[q.s].color}">${SUBJ[q.s].sym}</span>
      <div><div class="qt">${stem}</div><div class="tags">${srcPill(q)}${diffPill(q)}<span class="pill">${esc(L((CUR.lessonById[q.l] || {}).title))}</span></div></div>
      <span>${r ? (r[0] ? '<span class="pill ok">✓</span>' : '<span class="pill" style="color:var(--bad)">✗</span>') : ''}</span></div>`;
  }
  function vSingle(id, v) {
    v = v || $('#view');
    const q = QBY[id]; if (!q) return vBank(v, new URLSearchParams());
    v.innerHTML = '<div class="crumbs"><a href="#/csca">' + t('csca') + '</a> / <a href="#/bank?s=' + q.s + '">' + t('bank') + '</a> / ' + esc(q.id) + '</div>';
    v.appendChild(questionCard(q, { num: q.src && q.src.n ? q.src.n : '•' }));
    v.insertAdjacentHTML('beforeend', '<div class="qnav"><a class="btn ghost" href="#/bank?s=' + q.s + '">' + t('back') + '</a></div>');
  }

  function shuffle(a, seed) { const r = rng(seed || Date.now()); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function vPractice(v, params) {
    const n = +params.get('n') || 10;
    let pool;
    if (params.get('ids') && sessionIds) pool = sessionIds.map(id => QBY[id]).filter(Boolean);
    else {
      pool = BANK.filter(q => (!params.get('s') || q.s === params.get('s')) && (!params.get('l') || q.l === params.get('l')));
      if (params.get('wrong')) { const w = pool.filter(q => D.ans[q.id] && !D.ans[q.id][0]); if (w.length) pool = w; }
      // prefer unseen questions
      const unseen = pool.filter(q => !D.ans[q.id]);
      if (unseen.length >= n) pool = unseen;
    }
    const qs = shuffle(pool.slice()).slice(0, n);
    let i = 0, score = 0, answered = {};
    function draw() {
      if (i >= qs.length) {
        v.innerHTML = `<div class="card" style="text-align:center;max-width:560px;margin:20px auto"><div class="score-big">${N(score)}/${N(qs.length)}</div><p class="muted">${t('accuracy')}: ${N(Math.round(score / Math.max(1, qs.length) * 100))}%</p>
          <div class="row" style="justify-content:center"><a class="btn" href="${location.hash}">${t('tryAgain')}</a><a class="btn ghost" href="#/csca">${t('csca')}</a></div></div>`;
        return;
      }
      const q = qs[i];
      v.innerHTML = `<div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('randomPractice')}</div>
        <div class="row" style="justify-content:space-between;margin-bottom:12px"><b>${N(i + 1)} ${t('of')} ${N(qs.length)}</b><div class="bar" style="flex:1;max-width:400px"><i style="width:${(i) / qs.length * 100}%"></i></div><span class="pill ok">✓ ${N(score)}</span></div>`;
      const c = questionCard(q, { num: i + 1, onAnswer: ok => { if (!answered[i]) { answered[i] = 1; if (ok) score++; } nb.disabled = false; } });
      v.appendChild(c);
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv" ' + (i === 0 ? 'disabled' : '') + '>' + t('prev') + '</button><button class="btn" id="nx">' + t('next') + '</button></div>');
      const nb = $('#nx', v);
      nb.onclick = () => { i++; draw(); window.scrollTo(0, 0); };
      $('#pv', v).onclick = () => { if (i > 0) { i--; draw(); } };
    }
    if (!qs.length) { v.innerHTML = '<p class="muted">' + t('noData') + '</p>'; return; }
    draw();
  }

  /* --------------------------------------------------------------- mock exams */
  const MOCK_FMT = { math: { n: 48, min: 60 }, physics: { n: 48, min: 60 }, chemistry: { n: 48, min: 60 }, chinese: { n: 80, min: 90 } };
  function vMocks(v) {
    const papers = Object.keys(EXAMS).map(k => ({ k, ex: EXAMS[k], qs: BANK.filter(q => q.src && q.src.exam === k) })).filter(p => p.qs.length >= 10);
    const bySub = {}; papers.forEach(p => p.qs.forEach(q => { const key = p.k + '|' + q.s; bySub[key] = (bySub[key] || 0) + 1; }));
    v.innerHTML = `
      <div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('mocks')}</div>
      <h1>⏱ ${t('mockTitle')}</h1><p class="muted">${t('mockDesc')}</p>
      <div class="grid g4">${CUR.subjects.map(s => `<div class="card subj-card"><span class="sym" style="background:${s.color}">${s.sym}</span><h3>${L(s.name)}</h3>
        <div class="muted">${N(MOCK_FMT[s.id].n)} ${t('questions')} · ${N(MOCK_FMT[s.id].min)} ${t('minutes')}</div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#/mock/${s.id}">${t('startMock')}</a><a class="btn ghost" href="#/mock/${s.id}?instant=1">${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</a></div></div>`).join('')}</div>
      <div class="sec-h"><h2>★ ${prefs.lang === 'ar' ? 'محاكاة اختبارات حقيقية سابقة' : prefs.lang === 'zh' ? '历年真题模考' : 'Replay real past exams'}</h2></div>
      <div class="grid g3">${Object.keys(bySub).filter(k => bySub[k] >= 10).map(k => { const [ek, s] = k.split('|'); const ex = EXAMS[ek]; return `<div class="card"><div class="row" style="justify-content:space-between"><span class="pill ${ex.kind === 'recalled' ? 'exam' : 'off'}">★ ${esc(L(ex.name))}</span><span class="subj-dot" style="background:${SUBJ[s].color}"></span></div>
        <h3 style="margin-top:10px">${L(SUBJ[s].name)}</h3><div class="muted" style="font-size:14px">${N(bySub[k])} ${t('questions')} · ${esc(ex.date || '')}</div><p class="muted" style="font-size:13px">${esc(L(ex.note) || '')}</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn ghost" href="#/mock/${s}?exam=${ek}">${t('startMock')}</a><a class="btn gold" href="#/mock/${s}?exam=${ek}&instant=1">${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</a></div></div>`; }).join('')}</div>
      <div class="sec-h"><h2>${t('mockHistory')}</h2></div>
      <div class="card">${D.mocks.length ? '<table style="width:100%;border-collapse:collapse">' + D.mocks.slice().reverse().slice(0, 20).map(m => '<tr style="border-bottom:1px solid var(--line)"><td style="padding:8px">' + L(SUBJ[m.s].name) + (m.exam ? ' · ' + esc(L((EXAMS[m.exam] || {}).name)) : '') + '</td><td>' + esc(new Date(m.date).toLocaleString(prefs.lang === 'zh' ? 'zh-CN' : prefs.lang)) + '</td><td><b>' + N(m.score) + '/' + N(m.total) + '</b></td><td>' + N(Math.round(m.score / m.total * 100)) + '%</td></tr>').join('') + '</table>' : '<p class="muted">' + t('noData') + '</p>'}</div>`;
  }
  function vMockRun(sid, params) {
    const v = $('#view');
    const s = SUBJ[sid]; if (!s) return vMocks(v);
    const fmt = MOCK_FMT[sid]; const exam = params.get('exam');
    let qs;
    if (exam) qs = BANK.filter(q => q.s === sid && q.src && q.src.exam === exam).sort((a, b) => (a.src.n || 0) - (b.src.n || 0));
    else {
      // balanced across lessons, mix exam + trial
      const pool = shuffle(BANK.filter(q => q.s === sid));
      const byL = {}; pool.forEach(q => (byL[q.l] = byL[q.l] || []).push(q));
      const ls = Object.keys(byL); qs = []; let k = 0;
      while (qs.length < fmt.n && ls.some(l => byL[l].length)) { const l = ls[k++ % ls.length]; if (byL[l].length) qs.push(byL[l].pop()); }
    }
    const total = qs.length; const minutes = exam ? Math.round(fmt.min * total / fmt.n) || fmt.min : fmt.min;
    const sel = new Array(total).fill(null), flags = new Array(total).fill(false);
    let cur = 0, end = Date.now() + minutes * 60000, finished = false, instant = params.get('instant') === '1';
    function pal(review) {
      return '<div class="palette">' + qs.map((q, i) => '<button data-i="' + i + '" class="' + (review ? (sel[i] === q.a ? 'r-ok' : 'r-no') : (sel[i] != null ? (instant ? (sel[i] === q.a ? 'r-ok ' : 'r-no ') : 'ans ') : '') + (flags[i] ? 'flag ' : '')) + (i === cur ? ' cur' : '') + '">' + (i + 1) + '</button>').join('') + '</div>';
    }
    function draw() {
      v.innerHTML = `<div class="crumbs"><a href="#/mocks">${t('mocks')}</a> / ${L(s.name)}${exam ? ' · ' + esc(L(EXAMS[exam].name)) : ''}</div>
        <div class="mock-grid"><div id="mq"></div>
        <aside class="mock-side card"><div class="muted" style="text-align:center">${t('timeLeft')}</div><div class="timer" id="tm"></div>
        <div class="muted" style="text-align:center;font-size:13px;margin:6px 0 12px">${N(sel.filter(x => x != null).length)}/${N(total)}${instant ? ' · ✓ ' + N(sel.filter((x, i) => x === qs[i].a).length) : ''}</div>
        <label class="instant-tg"><input type="checkbox" id="inst" ${instant ? 'checked' : ''}> ${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</label>${pal(false)}
        <div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn ghost sm" id="fl">⚑ ${t('flag')}</button><button class="btn sm" id="sb">${t('submit')}</button></div></aside></div>`;
      const c = instant && sel[cur] != null ? questionCard(qs[cur], { num: cur + 1, review: { sel: sel[cur] } }) : questionCard(qs[cur], { num: cur + 1, mock: { sel: sel[cur], onSelect: i => { sel[cur] = i; draw(); } } });
      $('#mq').appendChild(c);
      $('#mq').insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv" ' + (cur ? '' : 'disabled') + '>' + t('prev') + '</button><button class="btn" id="nx" ' + (cur < total - 1 ? '' : 'disabled') + '>' + t('next') + '</button></div>');
      $('#pv').onclick = () => { cur--; draw(); }; $('#nx').onclick = () => { cur++; draw(); };
      $$('.palette button', v).forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
      $('#fl').onclick = () => { flags[cur] = !flags[cur]; draw(); };
      $('#inst').onchange = e => { instant = e.target.checked; draw(); };
      $('#sb').onclick = () => { if (confirm(t('confirmSubmit') + (sel.includes(null) ? '\n' + t('unanswered') + ': ' + sel.filter(x => x == null).length : ''))) finish(); };
      tick();
    }
    function tick() {
      const el = $('#tm'); if (!el) return;
      const left = Math.max(0, end - Date.now()); const m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000);
      el.textContent = String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0'); el.classList.toggle('low', left < 5 * 60000);
      if (left <= 0 && !finished) finish();
    }
    const iv = setInterval(tick, 1000);
    cleanup = () => clearInterval(iv);
    function finish() {
      if (finished) return; finished = true; clearInterval(iv);
      let score = 0; qs.forEach((q, i) => { if (sel[i] != null) { const ok = sel[i] === q.a; if (ok) score++; recordAnswer(q, ok); } });
      D.mocks.push({ s: sid, exam, score, total, date: Date.now(), dur: minutes * 60000 - Math.max(0, end - Date.now()) }); D.xp += 50; saveData();
      // per-lesson breakdown
      const by = {}; qs.forEach((q, i) => { by[q.l] = by[q.l] || [0, 0]; by[q.l][1]++; if (sel[i] === q.a) by[q.l][0]++; });
      cur = 0;
      function rdraw() {
        v.innerHTML = `<div class="crumbs"><a href="#/mocks">${t('mocks')}</a> / ${L(s.name)}</div>
        <div class="grid g2"><div class="card" style="text-align:center"><div class="muted">${t('score')}</div><div class="score-big">${N(score)}<span style="font-size:24px;color:var(--muted)">/${N(total)}</span></div><p>${t('accuracy')}: <b>${N(Math.round(score / total * 100))}%</b> · ${t('unanswered')}: ${N(sel.filter(x => x == null).length)}</p>
          <div class="row" style="justify-content:center"><a class="btn" href="#/mocks">${t('mocks')}</a><a class="btn ghost" href="#/progress">${t('progress')}</a></div></div>
        <div class="card"><h3>${t('topic')}</h3>${Object.keys(by).map(l => '<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between;font-size:14px"><span>' + esc(L((CUR.lessonById[l] || {}).title)) + '</span><b>' + N(by[l][0]) + '/' + N(by[l][1]) + '</b></div><div class="bar"><i style="width:' + (by[l][0] / by[l][1] * 100) + '%"></i></div></div>').join('')}</div></div>
        <div class="sec-h"><h2>${t('review')}</h2></div>
        <div class="mock-grid"><div id="rq"></div><aside class="mock-side card">${pal(true)}</aside></div>`;
        $('#rq').appendChild(questionCard(qs[cur], { num: cur + 1, review: { sel: sel[cur] } }));
        $$('.palette button', v).forEach(b => b.onclick = () => { cur = +b.dataset.i; rdraw(); $('#rq').scrollIntoView({ behavior: 'smooth' }); });
      }
      rdraw();
    }
    if (!total) { v.innerHTML = '<p>' + t('noData') + '</p>'; return; }
    draw();
  }

  /* ------------------------------------------------------------------ study plan */
  function planDayIndex() { if (!D.plan) return -1; const s = new Date(D.plan.start + 'T00:00:00'); const n = new Date(today() + 'T00:00:00'); return Math.round((n - s) / 86400000); }
  function buildPlan(days, track, hours, examDate) {
    const subs = track === 'hum' ? ['math', 'chinese'] : track === 'sci-p' ? ['math', 'physics', 'chinese'] : track === 'sci-c' ? ['math', 'chemistry', 'chinese'] : ['math', 'physics', 'chemistry', 'chinese'];
    const lessonsBy = {}; subs.forEach(s => lessonsBy[s] = SUBJ[s].units.filter(u => !u.track || (track === 'hum' ? u.track === 'h' : u.track === 's')).flatMap(u => u.lessons).filter(l => !D.les[l.id]).map(l => l.id));
    const learnDays = Math.max(1, Math.round(days * (days <= 14 ? 0.6 : 0.7)));
    const totalL = subs.reduce((a, s) => a + lessonsBy[s].length, 0);
    const perDay = Math.max(1, Math.ceil(totalL / learnDays));
    const qPer = Math.max(8, Math.round(hours * 10));
    const out = []; let si = 0;
    for (let d = 0; d < days; d++) {
      const tasks = [];
      if (d < learnDays) {
        let added = 0, guard = 0;
        while (added < perDay && guard++ < 20) { const s = subs[si++ % subs.length]; if (lessonsBy[s].length) { const id = lessonsBy[s].shift(); tasks.push({ type: 'lesson', id }); tasks.push({ type: 'practice', s, l: id, n: Math.max(5, Math.round(qPer / perDay)) }); added++; } if (subs.every(x => !lessonsBy[x].length)) break; }
        if (d % 7 === 6) tasks.push({ type: 'review', s: subs[d % subs.length] });
        if (!tasks.length) tasks.push({ type: 'practice', s: subs[d % subs.length], n: qPer });
      } else {
        const s = subs[(d - learnDays) % subs.length];
        const left = days - d;
        if (left <= 3 || (d - learnDays) % 2 === 0) tasks.push({ type: 'mock', s });
        tasks.push({ type: 'review', s });
        tasks.push({ type: 'practice', s: subs[(d + 1) % subs.length], n: qPer });
      }
      out.push({ tasks });
    }
    return { start: today(), days: out, n: days, track, hours, examDate, done: {} };
  }
  function vPlan(v, params) {
    if (D.plan) return drawPlan(v);
    const def = new Date(); def.setDate(def.getDate() + 30);
    v.innerHTML = `<div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('plan')}</div>
      <h1>🗓 ${t('planTitle')}</h1><p class="muted">${t('planDesc')}</p>
      <div class="card"><div class="choice" id="dur">
        <label><input type="radio" name="d" value="14"><b>⚡ ${t('plan2w')}</b><span class="muted">14 ${t('day') === 'اليوم' ? 'يومًا' : 'days'}</span></label>
        <label><input type="radio" name="d" value="30" checked><b>📘 ${t('plan1m')}</b><span class="muted">30</span></label>
        <label><input type="radio" name="d" value="60"><b>🏛 ${t('plan2m')}</b><span class="muted">60</span></label></div>
        <div class="grid g3" style="margin-top:16px">
          <label>${t('track')}<br><select id="tr" style="width:100%"><option value="sci">${t('trackSci')}</option><option value="sci-p">${t('physics')} + ${t('math')} + ${t('chinese')}</option><option value="sci-c">${t('chemistry')} + ${t('math')} + ${t('chinese')}</option><option value="hum">${t('trackHum')}</option></select></label>
          <label>${t('examDate')}<br><input type="date" id="ed" style="width:100%" value="${def.toISOString().slice(0, 10)}"></label>
          <label>${t('hoursPerDay')}<br><input type="number" id="hp" min="1" max="12" value="3" style="width:100%"></label>
        </div>
        <button class="btn gold" id="bp" style="margin-top:18px">✦ ${t('buildPlan')}</button></div>`;
    const pd = params && params.get && params.get('d'); if (pd) { const r = $('#dur input[value="' + pd + '"]', v); if (r) r.checked = true; }
    $('#ed', v).onchange = () => { const d = Math.round((new Date($('#ed').value) - new Date(today())) / 86400000); const r = d <= 20 ? '14' : d <= 45 ? '30' : '60'; $$('#dur input').forEach(i => i.checked = i.value === r); };
    $('#bp', v).onclick = () => { const days = +$('#dur input:checked').value; D.plan = buildPlan(days, $('#tr').value, +$('#hp').value || 3, $('#ed').value); saveData(); toast('✓ ' + t('planReady')); drawPlan(v); };
  }
  function drawPlan(v) {
    const p = D.plan, di = planDayIndex();
    const left = p.examDate ? Math.round((new Date(p.examDate) - new Date(today())) / 86400000) : null;
    let doneC = 0, totC = 0; p.days.forEach((d, i) => d.tasks.forEach((x, j) => { totC++; if (taskDone(Object.assign({ key: i + ':' + j }, x))) doneC++; }));
    v.innerHTML = `<div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('plan')}</div>
      <div class="row" style="justify-content:space-between"><h1>🗓 ${t('planReady')}</h1><div class="row no-print"><button class="btn ghost sm" onclick="window.print()">🖨 ${t('exportPlan')}</button><button class="btn ghost sm" id="rp">↺ ${t('resetPlan')}</button></div></div>
      <div class="grid g3" style="margin-bottom:18px"><div class="card kpi"><span class="l">${t('track')}</span><span class="v" style="font-size:18px">${p.track === 'hum' ? t('trackHum') : t('trackSci')}</span></div>
      <div class="card kpi"><span class="l">${t('examDate')}</span><span class="v">${left != null ? N(Math.max(0, left)) + ' ' + t('daysLeft') : '—'}</span></div>
      <div class="card kpi"><span class="l">${t('done')}</span><span class="v">${N(doneC)}/${N(totC)}</span><div class="bar"><i style="width:${doneC / Math.max(1, totC) * 100}%"></i></div></div></div>
      <div class="plan-days">${p.days.map((d, i) => { const dt = new Date(p.start + 'T00:00:00'); dt.setDate(dt.getDate() + i);
        return `<div class="pday ${i === di ? 'today' : ''}"><h4><span>${prefs.lang === 'zh' ? t('day') + N(i + 1) + '天' : t('day') + ' ' + N(i + 1)}</span><span class="muted">${dt.toLocaleDateString(prefs.lang === 'zh' ? 'zh-CN' : prefs.lang, { month: 'short', day: 'numeric' })}</span></h4>
        <div>${d.tasks.map((x, j) => taskRow(Object.assign({ key: i + ':' + j }, x))).join('')}</div></div>`; }).join('')}</div>`;
    $$('.pday .task', v).forEach(el => { el.style.padding = '6px 0'; el.style.fontSize = '13.5px'; const g = $('.btn', el); if (g) g.remove(); });
    bindTasks(v);
    $('#rp', v).onclick = () => { if (confirm(t('resetPlan') + '?')) { D.plan = null; saveData(); vPlan(v); } };
    const td = $('.pday.today', v); if (td) setTimeout(() => td.scrollIntoView({ block: 'center' }), 50);
  }

  /* -------------------------------------------------------------- progress view */
  function vProgress(v) {
    const lv = levelInfo();
    const rows = CUR.subjects.map(s => ({ s, st: subjectStats(s.id) }));
    const lessonAcc = Object.values(CUR.lessonById).map(l => ({ l, st: lessonStats(l.id) })).filter(x => x.st.attempted >= 3);
    const weak = lessonAcc.slice().sort((a, b) => a.st.acc - b.st.acc).slice(0, 6);
    const strong = lessonAcc.slice().sort((a, b) => b.st.acc - a.st.acc).slice(0, 6);
    const days = []; const d = new Date(); for (let i = 13; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); days.push({ k, a: D.act[k] || {} }); }
    const maxQ = Math.max(5, ...days.map(x => x.a.q || 0));
    v.innerHTML = `<div class="crumbs"><a href="#/csca">${t('csca')}</a> / ${t('progress')}</div>
      <h1>▥ ${t('progress')}</h1>
      <div class="grid g3"><div class="card kpi" style="align-items:center;text-align:center"><span class="l">${t('level')}</span>${ring(lv.pct)}<span class="v">${N(lv.lv)} · ${lv.name}</span><span class="l">${N(lv.xp)} ${t('xp')}</span></div>
      <div class="card" style="grid-column:span 2"><h3>${t('dailyActivity')} (14)</h3>
        <svg viewBox="0 0 560 170" style="width:100%;height:auto" direction="ltr">${days.map((x, i) => { const h = (x.a.q || 0) / maxQ * 120, hc = (x.a.c || 0) / maxQ * 120; return `<rect x="${i * 40 + 8}" y="${140 - h}" width="24" height="${h}" rx="5" fill="var(--gold-soft)" stroke="var(--gold)"/><rect x="${i * 40 + 8}" y="${140 - hc}" width="24" height="${hc}" rx="5" fill="var(--crimson)"/><text x="${i * 40 + 20}" y="160" font-size="10" text-anchor="middle" fill="var(--muted)">${x.k.slice(8)}</text>`; }).join('')}</svg>
        <div class="muted" style="font-size:13px"><span class="subj-dot" style="background:var(--crimson)"></span> ${t('correct')} <span class="subj-dot" style="background:var(--gold)"></span> ${t('solved')}</div></div></div>
      <div class="sec-h"><h2>${t('subjects')}</h2></div>
      <div class="grid g4">${rows.map(({ s, st }) => `<div class="card"><div class="row"><span class="subj-dot" style="background:${s.color}"></span><b>${L(s.name)}</b></div>${ring(st.acc, s.color)}<div class="muted" style="font-size:13.5px">${t('solved')}: ${N(st.attempted)}/${N(st.total)}<br>${t('lessonsDone')}: ${N(st.lessonsDone)}/${N(st.lessons)}</div></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:18px"><div class="card"><h3>⚠️ ${t('weakTopics')}</h3>${weak.length ? weak.map(topicBar).join('') : '<p class="muted">' + t('noData') + '</p>'}</div>
      <div class="card"><h3>🏆 ${t('strongTopics')}</h3>${strong.length ? strong.map(topicBar).join('') : '<p class="muted">' + t('noData') + '</p>'}</div></div>`;
  }
  function topicBar(x) {
    return '<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between;font-size:14px"><a href="#/lesson/' + x.l.id + '">' + esc(L(x.l.title)) + '</a><b>' + N(Math.round(x.st.acc * 100)) + '%</b></div><div class="bar"><i style="width:' + x.st.acc * 100 + '%;background:' + SUBJ[x.l.s].color + '"></i></div><a class="muted" style="font-size:12.5px" href="#/practice?s=' + x.l.s + '&l=' + x.l.id + '&n=10">' + t('practiceThese') + ' →</a></div>';
  }

  /* --------------------------------------------------------------- settings/about */
  function vSettings(v) {
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('settings')}</div><h1>⚙ ${t('settings')}</h1>
      <div class="card" style="max-width:640px;display:grid;gap:18px">
        <div class="row" style="justify-content:space-between"><b>${t('language')}</b>${langPills()}</div>
        <div class="row" style="justify-content:space-between"><b>${t('digits')}</b><div class="seg" id="dg"><button data-v="ea" class="${prefs.digits === 'ea' ? 'on' : ''}">${t('digitsEA')}</button><button data-v="w" class="${prefs.digits === 'w' ? 'on' : ''}">${t('digitsW')}</button></div></div>
        <div class="row" style="justify-content:space-between"><b>${t('theme')}</b><div class="seg" id="th">${['auto', 'light', 'dark'].map(k => '<button data-v="' + k + '" class="' + (prefs.theme === k ? 'on' : '') + '">' + t(k) + '</button>').join('')}</div></div>
        <div class="card" style="background:var(--card-2);box-shadow:none">${MathR.renderMath('f(x)=\\frac{2x^2-3}{\\sqrt{x+1}}, \\ \\sin^2 \\theta+\\cos^2 \\theta=1', { lang: prefs.lang, digits: prefs.digits, ctx: 'math' })}<br>${MathR.renderMath('v=v_0+at, \\ F=ma=60\\u{N}', { lang: prefs.lang, digits: prefs.digits, ctx: 'phys' })}</div>
        <div><button class="btn ghost" id="rs" style="color:var(--bad)">${t('resetProgress')}</button></div>
      </div>`;
    bindLang(v);
    $$('#dg button', v).forEach(b => b.onclick = () => { prefs.digits = b.dataset.v; savePrefs(); vSettings(v); });
    $$('#th button', v).forEach(b => b.onclick = () => { prefs.theme = b.dataset.v; savePrefs(); applyPrefs(); vSettings(v); });
    $('#rs', v).onclick = () => { if (confirm(t('resetConfirm'))) { try { localStorage.removeItem(dataKey()); } catch (e) { } loadData(); toast('✓'); } };
  }
  function vAbout(v) {
    const c = bankCounts();
    const ex = Object.keys(EXAMS).map(k => ({ k, e: EXAMS[k], n: BANK.filter(q => q.src && q.src.exam === k).length })).filter(x => x.n);
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('about')}</div>
      <div class="hero"><div class="row" style="gap:18px"><img src="assets/logo.svg" alt="" style="width:86px;height:86px;position:relative"><div><h1 style="margin:0">${t('brand')}</h1><div style="color:var(--gold-2);font-weight:800">${t('brandSub')}</div><p style="margin:6px 0 0">${t('tagline')}</p></div></div></div>
      <div class="grid g2" style="margin-top:18px">
        <div class="card"><h3>${t('designerRole')}</h3><div class="row"><span class="qnum" style="width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,var(--crimson),var(--gold));font-size:22px">ب</span><div><b style="font-size:18px">${t('designerName')}</b><div class="muted">${t('designer')}</div></div></div>
          <p class="muted" style="margin-top:12px">${t('founder')} · ${t('contact')}: <a href="tel:${CFG.founderPhone.replace(/\s/g, '')}" dir="ltr">${CFG.founderPhone}</a> · <a href="${CFG.founderWhatsApp}" target="_blank" rel="noopener">WhatsApp ↗</a></p>
</div>
        <div class="card"><h3>❖ ${t('bank')}</h3><p><b>${N(c.total)}</b> ${t('totalQ')} — <b>${N(c.exam)}</b> ${t('examSourced')} · <b>${N(c.trial)}</b> ${t('trialMade')}</p>
          <ul style="padding-inline-start:18px">${ex.map(x => '<li>' + esc(L(x.e.name)) + ' — ' + N(x.n) + ' ' + t('questions') + (x.e.note ? '<br><small class="muted">' + esc(L(x.e.note)) + '</small>' : '') + '</li>').join('')}</ul>
          <p class="muted" style="font-size:13px">${t('trialNote')}</p></div>
      </div>
      <div class="card" style="margin-top:18px"><p>${t('syllabusNote')}</p><p class="muted">${t('disclaimer')} <a href="${CFG.officialSite}" target="_blank" rel="noopener">${t('officialSite')} ↗</a></p></div>`;
  }

  /* ----------------------------------------------------------------------- boot */
  function boot() {
    applyPrefs();
    if (window.Assistant) Assistant.unmount();
    /* a shared link into the guide opens as a guest instead of stopping at the gate */
    if (!user && /^#\/(guide|scholarships?|scholarship-checklist)(\/|\?|$)/.test(location.hash)) { enterGuest(); return; }
    if (!user) { renderGate(); return; }
    loadData();
    renderShell();
    route();
    if (window.Assistant) Assistant.mount();
  }
  window.addEventListener('hashchange', route);
  const weak = () => Object.values(CUR.lessonById).map(l => ({ l, st: lessonStats(l.id) })).filter(x => x.st.attempted >= 2).map(x => ({ l: x.l, acc: x.st.acc })).filter(x => x.acc < 0.7).sort((a, b) => a.acc - b.acc);
  window.MEEP = { BANK, QBY, CUR, R, L, t, N, questionCard, weak, SUBJ, LESSONS: LESSON_CONTENT, prefs: () => prefs, data: () => D, save: saveData, record: recordAnswer, user: () => user };
  boot();
})();
