/* Scholarships guide: study-in-China funding directory with search, filters, favourites and
   a personal application checklist. Data is kept generic on purpose (no amounts or deadlines):
   those change every year, so each entry points to the official source to confirm them.
   Loaded after academy.js; uses the helpers exposed on window.MEEP. */
(function () {
  'use strict';
  let M = window.MEEP || null;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const X = (ar, en, zh) => M.L({ ar, en, zh });
  const pick = o => M.L(o);

  const LEVELS = [
    ['all', { ar: 'الكل', en: 'All', zh: '全部' }],
    ['bachelor', { ar: 'بكالوريوس', en: 'Bachelor', zh: '本科' }],
    ['master', { ar: 'ماجستير', en: 'Master', zh: '硕士' }],
    ['phd', { ar: 'دكتوراه', en: 'PhD', zh: '博士' }],
    ['language', { ar: 'لغة صينية', en: 'Chinese language', zh: '汉语进修' }]
  ];
  const TYPES = [
    ['all', { ar: 'كل الجهات', en: 'All providers', zh: '全部类型' }],
    ['national', { ar: 'حكومية وطنية', en: 'National', zh: '国家级' }],
    ['local', { ar: 'مقاطعات ومدن', en: 'Province / city', zh: '省市级' }],
    ['university', { ar: 'جامعات', en: 'Universities', zh: '高校' }]
  ];

  const DATA = [
    {
      id: 'cgs', type: 'national', levels: ['bachelor', 'master', 'phd', 'language'],
      name: { ar: 'المنحة الحكومية الصينية (CSC)', en: 'Chinese Government Scholarship (CSC)', zh: '中国政府奖学金' },
      by: { ar: 'مجلس المنح الصيني', en: 'China Scholarship Council', zh: '国家留学基金管理委员会' },
      desc: {
        ar: 'أشهر منحة للطلاب الدوليين في الصين، وتغطي عادة الرسوم الدراسية والسكن ومخصصًا شهريًا وتأمينًا طبيًا، وتختلف التفاصيل حسب المسار والسنة.',
        en: 'The best-known funding route for international students in China. It usually covers tuition, accommodation, a monthly stipend and medical insurance; details vary by programme and year.',
        zh: '面向国际学生的最主要资助项目，通常涵盖学费、住宿、生活费和医疗保险，具体以当年项目为准。'
      },
      tips: {
        ar: 'تُقدَّم عادة عبر بوابة التقديم الرسمية أو عبر السفارة الصينية في بلدك، وبعض المسارات تشترط اختيار جامعة محددة.',
        en: 'Applications usually go through the official portal or the Chinese embassy in your country; some tracks require you to pick a specific university.',
        zh: '通常通过官方平台或驻外使领馆申请，部分类别需要指定院校。'
      },
      links: [['campuschina.org', 'https://www.campuschina.org'], ['csc.edu.cn', 'https://www.csc.edu.cn']]
    },
    {
      id: 'clec', type: 'national', levels: ['language'],
      name: { ar: 'منح تعلّم اللغة الصينية', en: 'Chinese language study scholarships', zh: '汉语进修奖学金' },
      by: { ar: 'مركز التعليم اللغوي والتعاون', en: 'Center for Language Education and Cooperation', zh: '中外语言交流合作中心' },
      desc: {
        ar: 'منح لدراسة اللغة الصينية لفترات قصيرة أو سنة دراسية، مناسبة لمن يريد رفع مستوى الصينية قبل التخصص.',
        en: 'Funding to study Chinese for a short course or a full academic year, useful if you want to raise your Chinese before starting a major.',
        zh: '资助学习汉语的短期或一学年项目，适合在入读专业前提升汉语。'
      },
      tips: {
        ar: 'تحقق من اسم المنحة الحالي وشروطها في الموقع الرسمي، فالتسميات تتغير.',
        en: 'Check the current name and rules on the official site, as programme names change.',
        zh: '项目名称可能调整，请以官网为准。'
      },
      links: [['chinese.cn', 'https://www.chinese.cn']]
    },
    {
      id: 'local', type: 'local', levels: ['bachelor', 'master', 'phd', 'language'],
      name: { ar: 'منح المقاطعات والمدن', en: 'Provincial and city scholarships', zh: '地方政府奖学金' },
      by: { ar: 'حكومات المدن والمقاطعات الصينية', en: 'Chinese provincial and city governments', zh: '各省市政府' },
      desc: {
        ar: 'تقدّم عدة مدن ومقاطعات منحًا للطلاب الدوليين في جامعاتها، وغالبًا تكون المنافسة فيها مختلفة عن المنحة الوطنية.',
        en: 'Several cities and provinces fund international students at their own universities, and competition can differ from the national scheme.',
        zh: '一些省市为本地高校的国际学生提供奖学金，竞争情况与国家奖学金不同。'
      },
      tips: {
        ar: 'ابدأ من صفحة المنح لدى الجامعة التي تستهدفها، ثم تحقق من الجهة المانحة المحلية.',
        en: 'Start from the scholarship page of the university you target, then check the local funder.',
        zh: '建议先查看目标院校的奖学金页面，再确认地方资助方。'
      },
      links: [['studyinchina.edu.cn', 'https://www.studyinchina.edu.cn']]
    },
    {
      id: 'uni', type: 'university', levels: ['bachelor', 'master', 'phd'],
      name: { ar: 'منح الجامعات الصينية', en: 'Chinese university scholarships', zh: '高校奖学金' },
      by: { ar: 'الجامعات نفسها', en: 'The universities themselves', zh: '各高校' },
      desc: {
        ar: 'كثير من الجامعات تعلن عن إعفاء كلي أو جزئي من الرسوم أو مكافآت للمتفوقين، وتُقدَّم غالبًا مع طلب القبول نفسه.',
        en: 'Many universities offer full or partial tuition waivers or merit awards, often applied for together with the admission application.',
        zh: '许多高校提供全额或部分学费减免及优秀学生奖励，通常随入学申请一并办理。'
      },
      tips: {
        ar: 'راجع صفحة القبول الدولي في كل جامعة، وقارن بين الجامعات قبل اختيار قائمتك النهائية.',
        en: 'Read each university’s international admissions page and compare before settling on your final list.',
        zh: '请阅读各校国际招生页面，比较后再确定最终名单。'
      },
      links: [['studyinchina.edu.cn', 'https://www.studyinchina.edu.cn']]
    }
  ];

  const CHECK = [
    { id: 'pass', t: { ar: 'جواز سفر ساري المفعول', en: 'Valid passport', zh: '有效护照' } },
    { id: 'edu', t: { ar: 'شهادة الثانوية أو الدرجة العلمية السابقة (مترجمة ومصدّقة)', en: 'High-school or previous degree certificate (translated, attested)', zh: '高中或前一学历证书（翻译并公证）' } },
    { id: 'grades', t: { ar: 'كشف الدرجات', en: 'Transcript', zh: '成绩单' } },
    { id: 'csca', t: { ar: 'نتيجة CSCA (إن كان البرنامج يطلبها)', en: 'CSCA result (if the programme asks for it)', zh: 'CSCA 成绩（如项目要求）' } },
    { id: 'lang', t: { ar: 'إثبات مستوى اللغة (HSK أو الإنجليزية حسب البرنامج)', en: 'Language proof (HSK or English, per programme)', zh: '语言证明（按项目要求提供 HSK 或英语）' } },
    { id: 'plan', t: { ar: 'خطة دراسية أو خطاب دافع', en: 'Study plan or motivation letter', zh: '学习计划或动机信' } },
    { id: 'rec', t: { ar: 'خطابات توصية', en: 'Recommendation letters', zh: '推荐信' } },
    { id: 'med', t: { ar: 'الفحص الطبي', en: 'Physical examination record', zh: '体检表' } },
    { id: 'crim', t: { ar: 'شهادة عدم محكومية', en: 'Police clearance certificate', zh: '无犯罪记录证明' } },
    { id: 'photo', t: { ar: 'صورة شخصية حديثة', en: 'Recent photo', zh: '近期照片' } }
  ];

  const state = { q: '', lv: 'all', ty: 'all', fav: false };
  const store = () => { const D = M.data(); D.sch = D.sch || { fav: {}, chk: {} }; D.sch.fav = D.sch.fav || {}; D.sch.chk = D.sch.chk || {}; return D.sch; };
  const crumbs = label => '<div class="crumbs"><a href="#/home">' + M.t('home') + '</a> / ' + label + '</div>';
  const chips = (list, cur, key) => '<div class="sc-chips">' + list.map(([k, n]) => '<button class="sc-chip' + (cur === k ? ' on' : '') + '" data-' + key + '="' + k + '">' + esc(pick(n)) + '</button>').join('') + '</div>';

  function vScholarships(v) {
    M = window.MEEP;
    const S = store();
    const favCount = Object.keys(S.fav).filter(k => S.fav[k]).length;
    v.innerHTML = '<div class="sc-wrap">' + crumbs(X('المنح الدراسية', 'Scholarships', '奖学金')) +
      '<h1>' + X('المنح الدراسية للدراسة في الصين', 'Scholarships for studying in China', '赴华留学奖学金') + '</h1>' +
      '<p class="muted">' + X('دليل مختصر لأبرز جهات التمويل لمن يستعد لاختبار CSCA. تفاصيل كل منحة تتغير كل عام، فاعتمد دائمًا على الموقع الرسمي.', 'A short guide to the main funding routes for CSCA candidates. Details change every year, so always confirm on the official site.', '面向 CSCA 考生的主要资助渠道简介。具体内容逐年变化，请以官方网站为准。') + '</p>' +
      '<div class="sc-bar"><input id="scq" type="search" placeholder="' + esc(X('ابحث عن منحة…', 'Search scholarships…', '搜索奖学金…')) + '" value="' + esc(state.q) + '">' +
      '<button class="sc-chip' + (state.fav ? ' on' : '') + '" id="scf">★ ' + X('المفضلة', 'Saved', '收藏') + ' (' + M.N(favCount) + ')</button></div>' +
      '<div id="sclv">' + chips(LEVELS, state.lv, 'lv') + '</div><div id="scty">' + chips(TYPES, state.ty, 'ty') + '</div>' +
      '<div id="sclist"></div>' +
      '<a class="sc-check-link" href="#/scholarship-checklist">' + X('📋 قائمة مستندات التقديم', '📋 Application document checklist', '📋 申请材料清单') + '</a></div>';
    const draw = () => {
      const q = state.q.trim().toLowerCase();
      const rows = DATA.filter(d => (state.lv === 'all' || d.levels.indexOf(state.lv) > -1) && (state.ty === 'all' || d.type === state.ty) && (!state.fav || S.fav[d.id]) &&
        (!q || [d.name.ar, d.name.en, d.name.zh, d.by.ar, d.by.en, d.desc.ar, d.desc.en].join(' ').toLowerCase().indexOf(q) > -1));
      $('#sclist', v).innerHTML = rows.length ? rows.map(card).join('') : '<div class="sc-empty">' + X('لا توجد نتائج مطابقة.', 'No matching results.', '没有匹配的结果。') + '</div>';
      $$('[data-fav]', v).forEach(b => b.onclick = () => { S.fav[b.dataset.fav] = !S.fav[b.dataset.fav]; M.save(); vScholarships(v); });
    };
    $('#scq', v).oninput = e => { state.q = e.target.value; draw(); };
    $('#scf', v).onclick = () => { state.fav = !state.fav; vScholarships(v); };
    $$('#sclv [data-lv]', v).forEach(b => b.onclick = () => { state.lv = b.dataset.lv; vScholarships(v); });
    $$('#scty [data-ty]', v).forEach(b => b.onclick = () => { state.ty = b.dataset.ty; vScholarships(v); });
    draw();
  }

  function card(d) {
    const S = store();
    const lv = d.levels.map(k => pick(LEVELS.find(l => l[0] === k)[1])).join(' · ');
    return '<article class="sc-card"><header><div><h3>' + esc(pick(d.name)) + '</h3><small>' + esc(pick(d.by)) + ' · ' + esc(lv) + '</small></div>' +
      '<button class="sc-star' + (S.fav[d.id] ? ' on' : '') + '" data-fav="' + d.id + '" aria-label="' + esc(X('حفظ', 'Save', '收藏')) + '" aria-pressed="' + (S.fav[d.id] ? 'true' : 'false') + '">' + (S.fav[d.id] ? '★' : '☆') + '</button></header>' +
      '<p>' + esc(pick(d.desc)) + '</p><p class="sc-tip">💡 ' + esc(pick(d.tips)) + '</p>' +
      '<div class="sc-links">' + d.links.map(l => '<a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + ' ↗</a>').join('') + '</div></article>';
  }

  function vChecklist(v) {
    M = window.MEEP;
    const S = store();
    const done = CHECK.filter(c => S.chk[c.id]).length, pct = Math.round(done / CHECK.length * 100);
    v.innerHTML = '<div class="sc-wrap">' + crumbs('<a href="#/scholarships">' + X('المنح الدراسية', 'Scholarships', '奖学金') + '</a> / ' + X('المستندات', 'Documents', '材料')) +
      '<h1>' + X('قائمة مستندات التقديم', 'Application document checklist', '申请材料清单') + '</h1>' +
      '<p class="muted">' + X('قائمة عامة تساعدك على التجهيز. تختلف المتطلبات من منحة لأخرى، فراجع شروط البرنامج الذي تقدّم عليه.', 'A general list to help you prepare. Requirements differ by scholarship, so check the programme you apply to.', '通用准备清单。各项目要求不同，请以所申请项目为准。') + '</p>' +
      '<div class="sc-prog"><div class="sc-bar-fill" style="width:' + pct + '%"></div></div><p><b>' + M.N(done) + ' / ' + M.N(CHECK.length) + '</b> · ' + M.N(pct) + '%</p>' +
      '<ul class="sc-list">' + CHECK.map(c => '<li><label><input type="checkbox" data-c="' + c.id + '"' + (S.chk[c.id] ? ' checked' : '') + '> <span>' + esc(pick(c.t)) + '</span></label></li>').join('') + '</ul></div>';
    $$('[data-c]', v).forEach(i => i.onchange = () => { S.chk[i.dataset.c] = i.checked; M.save(); vChecklist(v); });
  }

  const F = window.MEEP_FEATURES;
  if (F) {
    Object.assign(F.views, { scholarships: vScholarships, 'scholarship-checklist': vChecklist });
    const main0 = F.navMain || (() => []);
    F.navMain = () => { M = window.MEEP; return main0().concat([['scholarships', '🎓', X('المنح الدراسية', 'Scholarships', '奖学金')]]); };
  }
})();
