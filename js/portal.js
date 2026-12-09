/* Portal: the entry gate (before sign-in) and the home page (after sign-in).
   Arranged like the Manaratak home page: search, hero banner, "browse by category" tiles, then featured sections
   (scholarships, majors, universities, countries, tests, courses, articles, services, jobs).
   The study guide and the CSCA academy are two separate main boxes: the academy has its own page (#/csca).
   Uses window.MEEP (helpers from app.js) and window.MEEP_GUIDE (items from catalog.js). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const CFG = window.MEEP_CONFIG || {};
  const M = () => window.MEEP;
  const X = (ar, en, zh) => M().L({ ar, en, zh });
  const N = n => M().N(n);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* the category tiles, in the order of the Manaratak home page, plus languages */
  const cats = () => [
    ['guide/scholarship', '🎓', X('المنح', 'Scholarships', '奖学金')],
    ['guide/university', '🏛', X('الجامعات', 'Universities', '高校')],
    ['guide/country', '🌏', X('الدول', 'Countries', '国家')],
    ['guide/major', '📚', X('التخصصات', 'Majors', '专业')],
    ['courses', '▶', X('الدورات', 'Courses', '课程')],
    ['guide/article', '📰', X('المقالات', 'Articles', '文章')],
    ['guide/service', '🛎', X('الخدمات', 'Services', '服务')],
    ['guide/test', '📝', X('الاختبارات', 'Tests', '考试')],
    ['guide/job', '💼', X('الوظائف', 'Jobs', '职位')],
    ['guide/tools', '🧮', X('الأدوات', 'Tools', '工具')],
    ['guide/language', '🗣', X('اللغات', 'Languages', '语言')],
    ['guide/favs', '★', X('المفضلة', 'Saved', '收藏')]
  ];

  /* featured sections fed by the guide items; the countries one is built from the country list */
  const sections = () => [
    { kind: 'scholarship', ic: '🎓', n: 4, h: X('المنح الدراسية', 'Scholarships', '奖学金'), p: X('تصفّح أبرز المنح والتمويل لتحقيق طموحك', 'Browse the main scholarships and funding for your goals', '浏览主要奖学金与资助，实现你的目标'), all: X('تصفّح جميع المنح', 'Browse all scholarships', '查看全部奖学金') },
    { kind: 'major', ic: '📚', n: 4, h: X('ابحث عن تخصصك', 'Find your major', '找到你的专业'), p: X('اختر التخصص المناسب وتعرّف على متطلباته', 'Pick the right major and see what it asks for', '选择合适的专业并了解其要求'), all: X('تصفّح جميع التخصصات', 'Browse all majors', '查看全部专业') },
    { kind: 'university', ic: '🏛', n: 4, h: X('الجامعات', 'Universities', '高校'), p: X('جامعات في الصين وتركيا وماليزيا، مع الرسوم حيث وجدنا مصدرًا موثّقًا', 'Universities in China, Turkey and Malaysia, with fees where we found a documented source', '中国、土耳其、马来西亚的高校，有可靠来源时附学费'), all: X('تصفّح جميع الجامعات', 'Browse all universities', '查看全部高校') },
    { kind: 'country', ic: '🌏', h: X('الدول والوجهات الدراسية', 'Countries & study destinations', '国家与留学目的地'), p: X('اختر وجهتك وتعرّف على جامعاتها ومنحها', 'Pick a destination and see its universities and scholarships', '选择目的地，了解当地高校与奖学金'), all: X('كل الدول والوجهات', 'All countries and destinations', '全部国家与目的地'), href: 'guide/country' },
    { kind: 'test', ic: '📝', n: 4, h: X('الاختبارات الدولية', 'International tests', '国际考试'), p: X('اختبارات اللغة والقبول التي قد تحتاجها', 'The language and admission tests you may need', '你可能需要的语言与入学考试'), all: X('تصفّح جميع الاختبارات', 'Browse all tests', '查看全部考试') },
    { kind: 'course', ic: '▶', h: X('الدورات التدريبية', 'Training courses', '培训课程'), p: X('دورات مسجّلة بالفيديو مع شروحات وملفات', 'Recorded video courses with explanations and files', '含讲解与资料的录播课程'), all: X('تصفّح الدورات', 'Browse the courses', '查看课程'), href: 'courses' },
    { kind: 'article', ic: '📰', n: 3, h: X('المقالات والأدلة', 'Articles & guides', '文章与指南'), p: X('أدلة عملية للتقديم والسكن والتكاليف', 'Practical guides to applying, housing and costs', '申请、住宿与费用的实用指南'), all: X('تصفّح جميع المقالات', 'Browse all articles', '查看全部文章') },
    { kind: 'service', ic: '🛎', n: 3, h: X('الخدمات الطلابية', 'Student services', '学生服务'), p: X('خدمات تساعدك قبل السفر وبعد الوصول', 'Services that help before you travel and after you arrive', '出发前与抵达后的帮助服务'), all: X('تصفّح جميع الخدمات', 'Browse all services', '查看全部服务') },
    { kind: 'job', ic: '💼', n: 3, h: X('الوظائف والتدريب', 'Jobs & internships', '职位与实习'), p: X('فرص عمل وتدريب للطلاب والخريجين', 'Work and training opportunities for students and graduates', '面向学生与毕业生的工作与实习机会'), all: X('تصفّح جميع الوظائف', 'Browse all jobs', '查看全部职位') }
  ];

  const sectionHtml = (s, body) => '<section class="pt-box pt-sec"><header><span class="ic">' + s.ic + '</span><div><h2>' + s.h + '</h2><p>' + s.p + '</p></div></header>' + body +
    '<div class="pt-more"><a class="btn ghost" href="#/' + (s.href || 'guide/' + s.kind) + '">' + s.all + '</a></div></section>';

  function countriesHtml(items) {
    const G = window.MEEP_GUIDE, n = (c, k) => items.filter(i => i.country === c && i.kind === k).length;
    return '<div class="pt-grid">' + G.COUNTRY_ORDER.filter(c => items.some(i => i.country === c)).map(c => {
      const parts = [[n(c, 'university'), X('جامعة', 'universities', '所高校')], [n(c, 'scholarship'), X('منحة', 'scholarships', '项奖学金')]].filter(x => x[0]).map(x => N(x[0]) + ' ' + x[1]);
      return '<a class="pt-card pt-country" href="#/guide/country/' + c + '"><span class="fl">' + G.COUNTRIES[c].flag + '</span><b>' + esc(G.countryName(c)) + '</b><p>' + esc(M().L(G.COUNTRIES[c].blurb)) + '</p><small>' + parts.join(' · ') + '</small></a>';
    }).join('') + '</div>';
  }

  /* the courses live in the academy module (Supabase), so this section is a banner rather than a list */
  const coursesHtml = s => '<section class="pt-box pt-band"><span class="ic">' + s.ic + '</span><div><h2>' + s.h + '</h2><p>' + s.p + '</p></div><a class="btn ghost" href="#/courses">' + s.all + '</a></section>';

  const contactHtml = () => {
    const wa = CFG.founderWhatsApp, ph = CFG.founderPhone;
    return '<section class="pt-box pt-band"><span class="ic">💬</span><div><h2>' + X('تحتاج مساعدة؟', 'Need help?', '需要帮助？') + '</h2><p>' + X('اسأل عن المنح أو التقديم أو الاشتراك في الدورات، ونرد عليك.', 'Ask about scholarships, applying or joining the courses and we will reply.', '咨询奖学金、申请或课程报名，我们会回复你。') + (ph ? ' <span dir="ltr">' + esc(ph) + '</span>' : '') + '</p></div>' +
      (wa ? '<a class="btn gold" href="' + esc(wa) + '" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>' : '') + '</section>';
  };

  const ORBIT = '<svg class="pt-orbit" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="rgba(229,199,122,.5)"><ellipse cx="200" cy="200" rx="180" ry="70"/><ellipse cx="200" cy="200" rx="180" ry="70" transform="rotate(60 200 200)"/><ellipse cx="200" cy="200" rx="180" ry="70" transform="rotate(120 200 200)"/></g><circle cx="200" cy="200" r="18" fill="rgba(229,199,122,.8)"/><circle r="7" fill="#fff"><animateMotion dur="6s" repeatCount="indefinite" path="M20,200 a180,70 0 1,0 360,0 a180,70 0 1,0 -360,0"/></circle></svg>';

  function heroHtml(o) {
    return '<section class="pt-hero' + (o.side ? ' has-side' : '') + '">' + ORBIT + '<div class="pt-hero-txt">' +
      (o.name ? '<div class="pt-hi">' + X('أهلًا', 'Welcome', '欢迎') + '، ' + esc(o.name) + ' 👋</div>' : '<span class="pt-pill">🇨🇳 🇹🇷 🇲🇾 ' + X('الصين · تركيا · ماليزيا', 'China · Turkey · Malaysia', '中国 · 土耳其 · 马来西亚') + '</span>') +
      '<h1>' + X('مستقبلك الدراسي <em>يبدأ من هنا</em>', 'Your study journey <em>starts here</em>', '你的留学之旅，<em>从这里开始</em>') + '</h1>' +
      '<p>' + X('اكتشف المنح الدراسية والجامعات والتخصصات في الصين وتركيا وماليزيا، وتدرّب لاختبار CSCA — كل ذلك في مكان واحد.', 'Discover scholarships, universities and majors in China, Turkey and Malaysia, and prepare for the CSCA — all in one place.', '在这里了解中国、土耳其、马来西亚的奖学金、高校和专业，并备考 CSCA —— 一站式完成。') + '</p>' +
      '<div class="pt-cta"><a class="btn gold" href="#/guide/scholarship">' + X('اكتشف المنح والجامعات', 'Explore scholarships and universities', '探索奖学金与高校') + '</a></div>' +
      '<div class="pt-stats" id="ptStats"></div></div>' + (o.side ? '<div class="pt-hero-side" id="ptSide">' + o.side + '</div>' : '') + '</section>';
  }

  /* the two main boxes side by side: the study guide (browse by category) and the CSCA academy (own page) */
  function mainBoxesHtml() {
    const Mx = M(), B = Mx.BANK || [];
    const exam = B.filter(q => q.src && q.src.k !== 'trial').length;
    const subj = ['math', 'physics', 'chemistry', 'chinese'].filter(k => Mx.SUBJ && Mx.SUBJ[k]).map(k => '<a href="#/subject/' + k + '">' + esc(Mx.L(Mx.SUBJ[k].name)) + '</a>').join('');
    return '<div class="pt-two">' +
      '<section class="pt-box" aria-labelledby="ptCatH"><h2 class="pt-title" id="ptCatH">' + X('تصفّح حسب الفئة', 'Browse by category', '按类别浏览') + '</h2><div class="pt-cats">' +
      cats().map(c => '<a class="pt-cat" href="#/' + c[0] + '"><i>' + c[1] + '</i><span>' + c[2] + '</span></a>').join('') + '</div></section>' +
      '<section class="pt-box pt-csca" aria-labelledby="ptCscaH"><span class="pt-badge">' + X('صفحة مستقلة', 'Its own page', '独立页面') + '</span><h2 class="pt-title" id="ptCscaH">📘 ' + X('أكاديمية CSCA', 'CSCA Academy', 'CSCA 学院') + '</h2>' +
      '<p>' + X('التحضير لاختبار CSCA حسب المنهج الرسمي: دروس تفاعلية بثلاث لغات، وبنك أسئلة، واختبارات تجريبية، وخطة دراسية.', 'Prepare for the CSCA by the official syllabus: interactive lessons in three languages, a question bank, mock exams and a study plan.', '按官方大纲备考 CSCA：三语互动课程、题库、模拟考试与学习计划。') + '</p>' +
      '<div class="pt-chips">' + subj + '</div>' +
      '<div class="pt-mini"><span><b>' + N(B.length) + '</b>' + X('سؤال', 'questions', '道题') + '</span><span><b>' + N(exam) + '</b>' + X('من اختبارات حقيقية', 'from real exams', '来自真题') + '</span></div>' +
      '<a class="btn gold" href="#/csca">' + X('ادخل الأكاديمية', 'Enter the academy', '进入学院') + '</a></section></div>';
  }

  function mount(el, o) {
    o = o || {};
    el.innerHTML = '<div class="pt">' +
      (o.gate ? '<form class="pt-search" id="ptSearch" role="search"><input type="search" id="ptQ" autocomplete="off" placeholder="' + esc(X('ابحث عن منحة أو جامعة أو تخصص…', 'Search a scholarship, university or major…', '搜索奖学金、高校或专业…')) + '"><button class="btn" type="submit">' + X('بحث', 'Search', '搜索') + '</button></form>' : '') +
      heroHtml(o) + mainBoxesHtml() + '<div id="ptSecs" class="pt-secs"><p class="muted" style="text-align:center">…</p></div></div>';
    if (o.gate && o.onGo) {
      /* before sign-in, any link into the platform first enters as a guest (a local profile), then follows the link */
      el.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); o.onGo(a.getAttribute('href')); });
      $('#ptSearch', el).onsubmit = e => { e.preventDefault(); const q = $('#ptQ', el).value.trim(); o.onGo('#/guide' + (q ? '?q=' + encodeURIComponent(q) : '')); };
    }
    const side = $('#ptSide', el);
    if (side) {   /* on phones the sign-in card is a sheet: a close button, and a tap outside it closes it */
      side.insertAdjacentHTML('afterbegin', '<button type="button" class="pt-x" aria-label="✕">✕</button>');
      $('.pt-x', side).onclick = () => side.classList.remove('open');
      side.addEventListener('click', e => { if (e.target === side) side.classList.remove('open'); });
    }
    const G = window.MEEP_GUIDE, box = $('#ptSecs', el), stats = $('#ptStats', el);
    if (!G) { box.innerHTML = contactHtml(); return; }
    G.items().catch(() => []).then(items => {
      if (!box.isConnected) return;   /* the page changed while the items were loading */
      const by = k => items.filter(i => i.kind === k);
      const cnt = { university: by('university').length, scholarship: by('scholarship').length, major: by('major').length, country: new Set(items.filter(i => i.country).map(i => i.country)).size };
      stats.innerHTML = [['university', X('جامعة', 'universities', '所高校')], ['scholarship', X('منحة', 'scholarships', '项奖学金')], ['major', X('تخصصًا', 'majors', '个专业')], ['country', X('دول', 'countries', '个国家')]]
        .filter(s => cnt[s[0]]).map(s => '<span><b>' + N(cnt[s[0]]) + '</b>' + s[1] + '</span>').join('');
      box.innerHTML = sections().map(s => {
        if (s.kind === 'country') return items.some(i => i.country) ? sectionHtml(s, countriesHtml(items)) : '';
        if (s.kind === 'course') return coursesHtml(s);
        const list = by(s.kind).slice(0, s.n);
        return list.length ? sectionHtml(s, '<div class="pt-grid' + (list.length < 3 ? ' few' : '') + '">' + list.map(G.mini).join('') + '</div>') : '';
      }).join('') + contactHtml();
    });
  }

  /* the header "sign in" button: on a phone it opens the sign-in sheet, on a wide screen it brings the card into view */
  function openLogin() {
    const side = $('#ptSide'); if (!side) return;
    if (window.matchMedia('(max-width: 900px)').matches) side.classList.add('open');
    else { const c = $('.gate-card', side); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }

  window.MEEP_PORTAL = { mount, openLogin };
})();
