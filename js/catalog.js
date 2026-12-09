/* Guide: universities, scholarships, languages, majors, cities, tests, articles, services and tools
   for China, Turkey, Malaysia (and Hungary for one scholarship).
   Data comes from Supabase (table catalog_items) when configured, otherwise from the js/catalog_seed*.js files.
   Admins (profiles.role = 'admin') can add / edit / delete items right on the page.
   Loaded after scholarships.js; uses the helpers exposed on window.MEEP. */
(function () {
  'use strict';
  let M = window.MEEP || null;
  const CFG = window.MEEP_CONFIG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const X = (ar, en, zh) => M.L({ ar, en, zh });
  const pick = o => M.L(o);
  const PAGE = 24;

  const KINDS = [
    ['university', '🏛', { ar: 'الجامعات', en: 'Universities', zh: '高校' }],
    ['scholarship', '🎓', { ar: 'المنح والتمويل', en: 'Scholarships & funding', zh: '奖学金与资助' }],
    ['language', '🗣', { ar: 'اللغات', en: 'Languages', zh: '语言' }],
    ['major', '📚', { ar: 'التخصصات', en: 'Majors', zh: '专业' }],
    ['destination', '🌏', { ar: 'المدن والوجهات', en: 'Cities & destinations', zh: '城市' }],
    ['test', '📝', { ar: 'الاختبارات الدولية', en: 'International tests', zh: '国际考试' }],
    ['article', '📰', { ar: 'المقالات', en: 'Articles', zh: '文章' }],
    ['service', '🛎', { ar: 'الخدمات', en: 'Services', zh: '服务' }],
    ['job', '💼', { ar: 'الوظائف', en: 'Jobs', zh: '职位' }]
  ];
  const COUNTRIES = {
    CN: { flag: '🇨🇳', name: { ar: 'الصين', en: 'China', zh: '中国' }, blurb: { ar: 'مئات الجامعات، ومنح حكومية وإقليمية وجامعية، واختبارا CSCA وHSK.', en: 'Hundreds of universities, national, provincial and university scholarships, and the CSCA and HSK tests.', zh: '众多高校，国家、地方与高校奖学金，以及 CSCA 和 HSK 考试。' } },
    TR: { flag: '🇹🇷', name: { ar: 'تركيا', en: 'Turkey', zh: '土耳其' }, blurb: { ar: 'جامعات حكومية ووقفية، ومنحة Türkiye Bursları، واختبار YÖS وسنة اللغة التركية.', en: 'State and foundation universities, the Türkiye Scholarships, the YÖS exam and the Turkish language year.', zh: '公立和基金会大学、土耳其奖学金、YÖS 考试与土耳其语预科年。' } },
    MY: { flag: '🇲🇾', name: { ar: 'ماليزيا', en: 'Malaysia', zh: '马来西亚' }, blurb: { ar: 'جامعات حكومية وخاصة وفروع لجامعات أجنبية، ومنحتا MIS وMTCP للدراسات العليا.', en: 'Public and private universities, branch campuses of foreign universities, and the MIS and MTCP scholarships for postgraduate study.', zh: '公立、私立大学及外国大学分校，以及面向研究生的 MIS 与 MTCP 奖学金。' } },
    HU: { flag: '🇭🇺', name: { ar: 'المجر', en: 'Hungary', zh: '匈牙利' }, blurb: { ar: 'منحة Stipendium Hungaricum الحكومية.', en: 'The Stipendium Hungaricum government scholarship.', zh: '匈牙利政府奖学金 Stipendium Hungaricum。' } }
  };
  const COUNTRY_ORDER = ['CN', 'TR', 'MY', 'HU'];
  const countryName = c => COUNTRIES[c] ? pick(COUNTRIES[c].name) : (c || '');
  const kindOf = k => KINDS.find(x => x[0] === k);

  /* Arabic tag -> display label in the other languages (the stored tags are Arabic) */
  const TAGS = {
    'هندسة وتقنية': ['Engineering & technology', '工程与技术'], 'طب وصحة': ['Medicine & health', '医学与健康'], 'تربية': ['Education', '教育'], 'زراعة': ['Agriculture', '农林'],
    'اقتصاد وقانون': ['Economics & law', '经济与法律'], 'لغات': ['Languages', '语言'], 'قوميات': ['Nationalities', '民族'], 'علوم البحار': ['Ocean science', '海洋科学'],
    'حكومية': ['Public', '公立'], 'خاصة': ['Private', '私立'], 'فرع جامعة أجنبية': ['Foreign branch campus', '外国大学分校'], 'إسلامية': ['Islamic', '伊斯兰'],
    'هندسة': ['Engineering', '工程'], 'علوم': ['Science', '理科'], 'إنسانيات': ['Humanities', '人文'], 'طب': ['Medicine', '医学'], 'اقتصاد': ['Economics', '经济'], 'حاسوب': ['Computing', '计算机'],
    'تقنية': ['Technology', '技术'], 'شامل': ['Comprehensive', '综合'], 'رياضيات': ['Maths', '数学'], 'فيزياء': ['Physics', '物理'], 'كيمياء': ['Chemistry', '化学'],
    'لغة صينية': ['Chinese language', '汉语'], 'صيني': ['Chinese', '汉语'], 'إنجليزي': ['English', '英语'], 'تركي': ['Turkish', '土耳其语'], 'تقديم': ['Applying', '申请'], 'جامعات': ['Universities', '高校'],
    'بكالوريوس': ['Bachelor', '本科'], 'ماجستير': ['Master', '硕士'], 'دكتوراه': ['PhD', '博士'], 'تركيا': ['Turkey', '土耳其'], 'ماليزيا': ['Malaysia', '马来西亚']
  };
  const tagLabel = t => { const m = TAGS[t], l = M.prefs().lang; return m && l !== 'ar' ? (l === 'zh' ? m[1] : m[0]) : t; };

  /* ------------------------------------------------------------ data layer */
  let sb = null, ITEMS = null, ANN = [], ISADMIN = false, SRC = 'local', loading = null;
  const loadLib = () => new Promise((res, rej) => {
    if (window.supabase) return res();
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  async function client() {
    if (sb) return sb;
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return null;
    try { await loadLib(); sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); } catch (e) { sb = null; }
    return sb;
  }
  function load(force) {
    if (ITEMS && !force) return Promise.resolve(ITEMS);
    if (loading && !force) return loading;
    loading = (async () => {
      const seed = window.MEEP_CATALOG_SEED || [];
      ITEMS = seed.map(r => Object.assign({ id: r.kind + ':' + r.slug, published: true }, r)); SRC = 'local';
      const c = await client();
      if (c) {
        try {
          const r = await c.from('catalog_items').select('*').order('position');
          if (!r.error && r.data && r.data.length) { ITEMS = r.data; SRC = 'db'; }
          const a = await c.from('announcements').select('*').order('created_at', { ascending: false }).limit(3);
          if (!a.error && a.data) ANN = a.data;
          const u = await c.auth.getUser();
          if (u.data && u.data.user) { const p = await c.from('profiles').select('role').eq('id', u.data.user.id).maybeSingle(); ISADMIN = !!(p.data && p.data.role === 'admin'); }
        } catch (e) { /* fall back to local seed */ }
      }
      return ITEMS;
    })();
    return loading;
  }

  /* ------------------------------------------------------------ helpers */
  const fkey = it => it.kind + ':' + it.slug;                 /* favourites are keyed by kind:slug so they survive DB / local switches */
  const favs = () => { const D = M.data(); D.cat = D.cat || { fav: {} }; D.cat.fav = D.cat.fav || {}; return D.cat.fav; };
  const crumbs = (...p) => '<div class="crumbs"><a href="#/home">' + M.t('home') + '</a> / ' + p.join(' / ') + '</div>';
  const gl = () => '<a href="#/guide">' + X('الدليل', 'Guide', '指南') + '</a>';
  const textOf = o => pick(o);
  const bodyHtml = txt => {
    const lines = String(txt || '').split('\n'); let out = '', ul = false;
    lines.forEach(l => {
      if (/^\s*-\s+/.test(l)) { if (!ul) { out += '<ul>'; ul = true; } out += '<li>' + esc(l.replace(/^\s*-\s+/, '')) + '</li>'; }
      else { if (ul) { out += '</ul>'; ul = false; } if (l.trim()) out += '<p>' + esc(l) + '</p>'; }
    });
    return out + (ul ? '</ul>' : '');
  };
  const link = it => {
    if (!it.url) return '';
    if (it.url === 'wa') return CFG.founderWhatsApp ? '<a class="cg-ext" href="' + esc(CFG.founderWhatsApp) + '" target="_blank" rel="noopener noreferrer">' + X('تواصل عبر واتساب', 'Chat on WhatsApp', 'WhatsApp 联系') + ' ↗</a>' : '';
    if (it.url.charAt(0) === '#') return '<a class="cg-ext" href="' + esc(it.url) + '">' + X('افتح', 'Open', '打开') + ' ←</a>';
    if (!/^https?:\/\//i.test(it.url)) return '';
    /* show the site name only (the full address stays in the link), plus a short first path segment such as hw.ac.uk/malaysia */
    const rest = it.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), host = rest.split('/')[0], seg = rest.slice(host.length).split('/')[1] || '';
    const shown = seg && (host + '/' + seg).length <= 26 ? host + '/' + seg : host;
    return '<a class="cg-ext" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(shown) + ' ↗</a>';
  };
  const cityLabel = it => { const m = it.meta || {}, l = M.prefs().lang; return (l === 'ar' && m.cityAr) || (l === 'zh' && m.cityZh) || it.city; };
  const tagsHtml = it => (it.tags || []).length ? '<div class="cg-tags">' + it.tags.map(t => '<span>' + esc(tagLabel(t)) + '</span>').join('') + '</div>' : '';
  /* tuition / stipend / coverage / deadline lines from meta, with sources */
  const FACTS = [['tuition', { ar: 'الرسوم', en: 'Tuition', zh: '学费' }], ['coverage', { ar: 'التفاصيل', en: 'Details', zh: '详情' }], ['stipend', { ar: 'المخصص الشهري', en: 'Monthly stipend', zh: '月生活费' }], ['scholarships', { ar: 'المنح المتاحة', en: 'Scholarships', zh: '可申请奖学金' }], ['deadline', { ar: 'موعد التقديم', en: 'Deadline', zh: '截止时间' }]];
  function factsHtml(it) {
    const m = it.meta || {};
    const rows = FACTS.filter(f => m[f[0]]).map(f => '<dt>' + esc(pick(f[1])) + '</dt><dd>' + esc(pick(m[f[0]])) + '</dd>').join('');
    const src = (m.sources || []).filter(u => /^https?:\/\//i.test(u)).map(u => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ' ↗</a>').join(' · ');
    const noFee = it.kind === 'university' && !m.tuition ? '<p class="cg-warn">ℹ ' + X('لا تتوفر لدينا رسوم موثقة لهذه الجامعة بعد. راجع صفحة القبول الدولي في موقعها الرسمي.', 'We do not have documented fees for this university yet. Check the international admissions page on its official site.', '我们暂未收录该校的可靠学费数据，请查看学校官网国际招生页面。') + '</p>' : '';
    if (!rows) return noFee + (src ? '<p class="cg-src">' + X('الموقع', 'Website', '网站') + ': ' + src + '</p>' : '');
    return '<dl class="cg-facts">' + rows + '</dl>' + (m.caution ? '<p class="cg-warn">⚠ ' + esc(pick(m.caution)) + '</p>' : '') + noFee +
      (src ? '<p class="cg-src">' + X('المصادر', 'Sources', '来源') + (m.asof ? ' (' + esc(m.asof) + ')' : '') + ': ' + src + '</p>' : '');
  }
  const shortFact = it => { const m = it.meta || {}; const v = m.tuition || m.stipend; if (!v) return ''; const t = pick(v); return '<p class="cg-short">💰 ' + esc(t.length > 140 ? t.slice(0, 140) + '…' : t) + '</p>'; };
  function card(it) {
    const f = favs()[fkey(it)];
    const k = kindOf(it.kind);
    const href = '#/guide/' + it.kind + '/' + encodeURIComponent(it.slug);
    return '<article class="cg-card"><header><div><h3><a href="' + href + '">' + esc(textOf(it.title)) + '</a></h3><small>' + (k ? k[1] + ' ' + esc(pick(k[2])) : '') + (it.city ? ' · ' + esc(cityLabel(it)) : '') + (it.country && COUNTRIES[it.country] ? ' · ' + COUNTRIES[it.country].flag + ' ' + esc(countryName(it.country)) : '') + '</small></div>' +
      '<button class="sc-star' + (f ? ' on' : '') + '" data-fav="' + esc(fkey(it)) + '" aria-pressed="' + (f ? 'true' : 'false') + '" aria-label="' + esc(X('حفظ', 'Save', '收藏')) + '">' + (f ? '★' : '☆') + '</button></header>' +
      '<p>' + esc(textOf(it.summary)) + '</p>' + shortFact(it) + tagsHtml(it) +
      '<div class="cg-foot"><a class="btn ghost" href="' + href + '">' + X('التفاصيل', 'Details', '详情') + '</a>' + link(it) + (ISADMIN ? '<button class="btn ghost" data-edit="' + esc(it.id) + '">✎</button>' : '') + '</div></article>';
  }
  /* compact card for the portal sections: no favourites, so it also works before anyone has signed in */
  function miniCard(it) {
    const c = COUNTRIES[it.country], href = '#/guide/' + it.kind + '/' + encodeURIComponent(it.slug);
    const meta = (c ? c.flag + ' ' + countryName(it.country) : '') + (it.city ? (c ? ' · ' : '') + cityLabel(it) : '');
    return '<a class="pt-card" href="' + href + '">' + (meta ? '<small>' + esc(meta) + '</small>' : '') + '<b>' + esc(textOf(it.title)) + '</b><p>' + esc(textOf(it.summary)) + '</p><span class="pt-go">' + X('التفاصيل', 'Details', '详情') + '</span></a>';
  }
  function wireFavs(v, redraw) {
    $$('[data-fav]', v).forEach(b => b.onclick = () => { const F = favs(); if (F[b.dataset.fav]) delete F[b.dataset.fav]; else F[b.dataset.fav] = true; M.save(); redraw(); });
  }
  const loadingHtml = '<div class="cg-wrap"><p class="muted">…</p></div>';
  const emptyHtml = any => '<div class="sc-empty">' + (any ? X('لا توجد نتائج.', 'No results.', '没有结果。') : X('لا يوجد محتوى منشور في هذا القسم حاليًا.', 'Nothing is published in this section yet.', '该栏目暂无内容。') + (ISADMIN ? ' ' + X('اضغط «+ إضافة» لنشر أول عنصر.', 'Press “+ Add” to publish the first item.', '点击“+ 添加”发布第一条内容。') : '')) + '</div>';
  /* search ignores Arabic hamza / ta marbuta / alef maqsura / diacritics, so "اسطنبول" finds "إسطنبول" */
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647');
  const searchText = i => i._s || (i._s = norm([Object.values(i.title || {}).join(' '), Object.values(i.summary || {}).join(' '), i.city || '', (i.meta && (i.meta.cityAr || i.meta.cityZh)) || '', (COUNTRIES[i.country] ? Object.values(COUNTRIES[i.country].name).join(' ') : ''), (i.tags || []).join(' ')].join(' ')));
  const params = () => new URLSearchParams((location.hash.split('?')[1]) || '');

  /* general fee notes shown above the university and scholarship lists (built from the figures found, all approximate) */
  const NOTES = {
    university: {
      CN: () => X('الرسوم في الصين: في الجامعات التي وثّقتها يتراوح البكالوريوس بالصينية بين نحو 18,000 و42,000 يوان سنويًا، والبرامج بالإنجليزية أعلى بكثير (من نحو 38,000 للطب إلى 120,000 للهندسة في بعض الجامعات). مصادر متفاوتة التاريخ، وللجامعات غير الموثقة راجع موقعها.', 'Fees in China: at the universities I documented, Chinese-taught bachelor’s programmes run from about CNY 18,000 to 42,000 a year, while English-taught programmes cost much more (from about 38,000 for medicine to 120,000 for engineering at some universities). Sources vary in date; for undocumented universities check their sites.', '中国学费：在已收录的高校中，中文授课本科约 18,000–42,000 元/年，英文授课项目高得多（部分高校医学约 38,000 元，工程约 120,000 元）。来源时间不一，未收录的高校请查看其官网。'),
      TR: () => X('الرسوم في تركيا: الجامعات الحكومية تحدد رسوم الدوليين كل سنة (أدلة ثانوية غير رسمية تذكر نحو 250–1,500 دولار للبكالوريوس). الجامعات الوقفية أغلى (من نحو 18,000 إلى 36,500 دولار في الأمثلة التي وجدتها) مع إعفاءات جدارة.', 'Fees in Turkey: state universities set international fees every year (unofficial secondary guides cite roughly USD 250–1,500 for bachelor’s). Foundation universities cost more (about USD 18,000 to 36,500 in the examples I found) with merit waivers.', '土耳其学费：公立大学每年自行确定国际生学费（非官方资料称本科约 250–1,500 美元）。基金会大学更贵（所查示例约 18,000–36,500 美元），但有优秀奖学金减免。'),
      MY: () => X('الرسوم في ماليزيا: بعض الجامعات الحكومية تنشر رسوم البرنامج كاملًا لا للسنة (مثل جامعة ملايا)، بينما تنشر الخاصة وفروع الجامعات الأجنبية رسومًا سنوية (مثال: الهندسة المدنية في هيريوت وات ماليزيا نحو 24,060 رينغت سنويًا).', 'Fees in Malaysia: some public universities publish the fee for the whole programme rather than per year (for example Universiti Malaya), while private universities and branch campuses publish annual fees (for example Civil Engineering at Heriot-Watt Malaysia about RM 24,060 a year).', '马来西亚学费：部分公立大学公布的是整个专业的总费用而非每年（如马来亚大学），私立大学与外国分校多公布年费（如赫瑞瓦特大学马来西亚校区土木工程约 24,060 林吉特/年）。')
    },
    scholarship: {
      '': () => X('تواريخ التقديم المذكورة في أغلب البطاقات هي لدورة 2026 وقد انتهت. راجع الموقع الرسمي لدورة 2027.', 'Most deadlines shown are for the 2026 round and have passed. Check the official site for the 2027 round.', '多数卡片所示截止日期为 2026 年度，现已过期。请查看官网获取 2027 年度信息。')
    }
  };
  const notesHtml = (kind, c) => {
    const n = NOTES[kind]; if (!n) return '';
    const list = c ? (n[c] ? [n[c]] : []) : (n[''] ? [n['']] : Object.keys(n).map(k => n[k]));
    return list.length ? '<div class="cg-warn">' + list.map(f => '<p>ℹ ' + esc(f()) + '</p>').join('') + '</div>' : '';
  };

  /* ------------------------------------------------------------ hub */
  function vGuide(v) {
    M = window.MEEP; v.innerHTML = loadingHtml;
    load().then(items => {
      const live = items.filter(i => i.published !== false);
      const counts = {}, byCountry = {}; live.forEach(i => { counts[i.kind] = (counts[i.kind] || 0) + 1; if (i.country) byCountry[i.country] = (byCountry[i.country] || 0) + 1; });
      const ctry = COUNTRY_ORDER.filter(c => byCountry[c]).map(c => '<a class="cg-tile cg-country" href="#/guide/country/' + c + '"><span>' + COUNTRIES[c].flag + '</span><b>' + esc(countryName(c)) + '</b><small>' + M.N(byCountry[c]) + '</small></a>').join('');
      const tiles = KINDS.filter(k => counts[k[0]]).map(k => '<a class="cg-tile" href="#/guide/' + k[0] + '"><span>' + k[1] + '</span><b>' + esc(pick(k[2])) + '</b><small>' + M.N(counts[k[0]]) + '</small></a>').join('') +
        '<a class="cg-tile" href="#/scholarship-checklist"><span>📋</span><b>' + X('مستندات التقديم', 'Document checklist', '申请材料') + '</b></a>' +
        '<a class="cg-tile" href="#/courses"><span>▶</span><b>' + X('الدورات', 'Courses', '课程') + '</b></a>' +
        '<a class="cg-tile" href="#/mocks"><span>⏱</span><b>' + X('اختبارات المحاكاة', 'Mock exams', '模拟考试') + '</b></a>' +
        '<a class="cg-tile" href="#/guide/tools"><span>🧮</span><b>' + X('الأدوات', 'Tools', '工具') + '</b></a>' +
        '<a class="cg-tile" href="#/guide/favs"><span>★</span><b>' + X('المفضلة', 'Saved', '收藏') + '</b><small>' + M.N(Object.keys(favs()).length) + '</small></a>';
      const ann = ANN.filter(a => a.published !== false).map(a => '<div class="cg-ann">📣 <b>' + esc(textOf(a.title)) + '</b>' + (a.body ? ' — ' + esc(textOf(a.body)) : '') + (a.url ? ' ' + link(a) : '') + '</div>').join('');
      v.innerHTML = '<div class="cg-wrap">' + crumbs(X('الدليل', 'Guide', '指南')) + '<h1>' + X('دليل الدراسة: الصين وتركيا وماليزيا', 'Study guide: China, Turkey and Malaysia', '留学指南：中国、土耳其、马来西亚') + '</h1>' +
        '<p class="muted">' + X('الجامعات والمنح واللغات والتخصصات والمدن والاختبارات والمقالات في مكان واحد، مع التركيز على الصين. المعلومات عامة وبعضها من مصادر غير رسمية، فتأكد من الرسوم والمواعيد من المواقع الرسمية.', 'Universities, scholarships, languages, majors, cities, tests and articles in one place, with a focus on China. Information is general and some comes from unofficial sources; confirm fees and deadlines on official sites.', '高校、奖学金、语言、专业、城市、考试和文章汇总，以中国为主。信息为通用介绍，部分来自非官方来源，费用与截止日期请以官网为准。') + '</p>' +
        ann + '<div class="sc-bar"><input id="gq" type="search" placeholder="' + esc(X('ابحث في كل الدليل…', 'Search the whole guide…', '搜索全部内容…')) + '"></div><div id="gres"></div>' +
        '<div id="gtiles"><h3>' + X('تصفح حسب الدولة', 'Browse by country', '按国家浏览') + '</h3><div class="cg-tiles">' + ctry + '</div><h3>' + X('تصفح حسب النوع', 'Browse by type', '按类型浏览') + '</h3><div class="cg-tiles">' + tiles + '</div></div></div>';
      const draw = () => {
        const q = norm($('#gq', v).value.trim()), box = $('#gres', v);
        $('#gtiles', v).classList.toggle('hidden', !!q);
        if (!q) { box.innerHTML = ''; return; }
        const rows = live.filter(i => searchText(i).indexOf(q) > -1).slice(0, 30);
        box.innerHTML = rows.length ? '<div class="cg-grid">' + rows.map(card).join('') + '</div>' : '<div class="sc-empty">' + X('لا توجد نتائج.', 'No results.', '没有结果。') + '</div>';
        wireFavs(v, draw); wireEdit(v, items);
      };
      $('#gq', v).oninput = draw;
      const q0 = params().get('q');   /* the portal and the top search bar link here as #/guide?q=… */
      if (q0) { $('#gq', v).value = q0; draw(); }
    });
  }

  /* ------------------------------------------------------------ one country */
  function vCountry(v, code) {
    const c = COUNTRIES[code]; if (!c) return vGuide(v);
    v.innerHTML = loadingHtml;
    load().then(items => {
      const live = items.filter(i => i.published !== false && i.country === code), counts = {};
      live.forEach(i => counts[i.kind] = (counts[i.kind] || 0) + 1);
      const tiles = KINDS.filter(k => counts[k[0]]).map(k => '<a class="cg-tile" href="#/guide/' + k[0] + '?c=' + code + '"><span>' + k[1] + '</span><b>' + esc(pick(k[2])) + '</b><small>' + M.N(counts[k[0]]) + '</small></a>').join('');
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), esc(countryName(code))) + '<h1>' + c.flag + ' ' + esc(countryName(code)) + '</h1><p class="muted">' + esc(pick(c.blurb)) + '</p><div class="cg-tiles">' + tiles + '</div></div>';
    });
  }

  /* ------------------------------------------------------------ all countries and destinations */
  function vCountries(v) {
    v.innerHTML = loadingHtml;
    load().then(items => {
      const live = items.filter(i => i.published !== false);
      const n = (c, k) => live.filter(i => i.country === c && i.kind === k).length;
      const cards = COUNTRY_ORDER.filter(c => live.some(i => i.country === c)).map(c => {
        const links = KINDS.filter(k => n(c, k[0])).map(k => '<a href="#/guide/' + k[0] + '?c=' + c + '">' + k[1] + ' ' + esc(pick(k[2])) + ' (' + M.N(n(c, k[0])) + ')</a>').join('');
        return '<article class="cg-card"><header><div><h3><a href="#/guide/country/' + c + '">' + COUNTRIES[c].flag + ' ' + esc(countryName(c)) + '</a></h3></div></header><p>' + esc(pick(COUNTRIES[c].blurb)) + '</p><div class="cg-links">' + links + '</div></article>';
      }).join('');
      const dest = live.filter(i => i.kind === 'destination');
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), X('الدول والوجهات', 'Countries & destinations', '国家与目的地')) + '<h1>🌏 ' + X('الدول والوجهات الدراسية', 'Countries and study destinations', '国家与留学目的地') + '</h1>' +
        '<div class="cg-grid">' + cards + '</div>' +
        (dest.length ? '<h3>' + X('المدن والوجهات', 'Cities and destinations', '城市与目的地') + '</h3><div class="cg-grid">' + dest.map(card).join('') + '</div>' : '') + '</div>';
      const redraw = () => vCountries(v);
      wireFavs(v, redraw); wireEdit(v, items);
    });
  }

  /* ------------------------------------------------------------ list by kind */
  const st = { kind: '', q: '', tag: '', c: '', city: '', n: PAGE };
  let FROM = '';   /* path of the previous guide page, set by the router */
  function vList(v, kind, entry) {
    const k = kindOf(kind); if (!k) return vGuide(v);
    v.innerHTML = loadingHtml;
    const pc = params().get('c');
    const back = FROM.indexOf('guide/' + kind + '/') === 0;   /* returning from one of this kind's item pages keeps the filters */
    if (st.kind !== kind || pc !== null || (entry && !back)) { Object.assign(st, { kind, q: '', tag: '', c: COUNTRIES[pc] ? pc : '', city: '', n: PAGE }); if (pc !== null) history.replaceState(null, '', location.hash.split('?')[0]); }
    load().then(items => {
      const all = items.filter(i => i.kind === kind && (i.published !== false || ISADMIN));
      const countries = COUNTRY_ORDER.filter(c => all.some(i => i.country === c));
      const inCountry = all.filter(i => !st.c || i.country === st.c);
      const freq = {}; inCountry.forEach(i => (i.tags || []).forEach(t => freq[t] = (freq[t] || 0) + 1));
      const tags = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 12);
      const cities = Array.from(new Set(inCountry.map(i => i.city).filter(Boolean))).sort();
      const cityOpt = c => { const it = inCountry.find(i => i.city === c); return it ? cityLabel(it) : c; };
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), esc(pick(k[2]))) + '<h1>' + k[1] + ' ' + esc(pick(k[2])) + '</h1>' +
        '<div class="sc-bar"><input id="gq" type="search" placeholder="' + esc(X('بحث…', 'Search…', '搜索…')) + '" value="' + esc(st.q) + '">' + (cities.length > 8 ? '<select id="gcity"><option value="">' + X('كل المدن', 'All cities', '全部城市') + '</option>' + cities.map(c => '<option value="' + esc(c) + '"' + (st.city === c ? ' selected' : '') + '>' + esc(cityOpt(c)) + '</option>').join('') + '</select>' : '') + (ISADMIN ? '<button class="btn" id="gadd">+ ' + X('إضافة', 'Add', '添加') + '</button>' : '') + '</div>' +
        (countries.length > 1 ? '<div class="sc-chips" id="gctry"><button class="sc-chip' + (st.c ? '' : ' on') + '" data-c="">' + X('كل الدول', 'All countries', '全部国家') + '</button>' + countries.map(c => '<button class="sc-chip' + (st.c === c ? ' on' : '') + '" data-c="' + c + '">' + COUNTRIES[c].flag + ' ' + esc(countryName(c)) + '</button>').join('') + '</div>' : '') +
        (tags.length ? '<div class="sc-chips" id="gtags"><button class="sc-chip' + (st.tag ? '' : ' on') + '" data-t="">' + X('الكل', 'All', '全部') + '</button>' + tags.map(t => '<button class="sc-chip' + (st.tag === t ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(tagLabel(t)) + '</button>').join('') + '</div>' : '') +
        notesHtml(kind, st.c) + (kind === 'scholarship' ? '<p><a class="btn ghost" href="#/scholarship-checklist">📋 ' + X('قائمة مستندات التقديم', 'Application document checklist', '申请材料清单') + '</a></p>' : '') + '<p class="muted" id="gcount"></p><div id="glist" class="cg-grid"></div><div class="cg-more"><button class="btn ghost hidden" id="gmore"></button></div></div>';
      const draw = () => {
        const q = norm(st.q.trim());
        const rows = inCountry.filter(i => (!st.tag || (i.tags || []).indexOf(st.tag) > -1) && (!st.city || i.city === st.city) && (!q || searchText(i).indexOf(q) > -1));
        $('#glist', v).innerHTML = rows.length ? rows.slice(0, st.n).map(card).join('') : emptyHtml(all.length);
        $('#gcount', v).textContent = rows.length ? X('يعرض ', 'Showing ', '显示 ') + M.N(Math.min(st.n, rows.length)) + X(' من ', ' of ', ' / ') + M.N(rows.length) : '';
        const more = $('#gmore', v), left = rows.length - st.n;
        more.classList.toggle('hidden', left <= 0); more.textContent = X('عرض المزيد', 'Show more', '显示更多') + ' (' + M.N(Math.max(0, left)) + ')';
        more.onclick = () => { st.n += PAGE; draw(); };
        wireFavs(v, draw); wireEdit(v, items);
      };
      $('#gq', v).oninput = e => { st.q = e.target.value; st.n = PAGE; draw(); };
      if ($('#gcity', v)) $('#gcity', v).onchange = e => { st.city = e.target.value; st.n = PAGE; draw(); };
      $$('#gctry [data-c]', v).forEach(b => b.onclick = () => { st.c = b.dataset.c; st.city = ''; st.tag = ''; st.n = PAGE; vList(v, kind); });
      $$('#gtags [data-t]', v).forEach(b => b.onclick = () => { st.tag = b.dataset.t; st.n = PAGE; vList(v, kind); });
      if ($('#gadd', v)) $('#gadd', v).onclick = () => editor(v, { kind, country: st.c || 'CN' }, () => load(true).then(() => vList(v, kind)));
      draw();
    });
  }

  /* ------------------------------------------------------------ item page */
  function vItem(v, kind, slug) {
    v.innerHTML = loadingHtml;
    load().then(items => {
      const it = items.find(i => i.kind === kind && i.slug === slug);
      const k = kindOf(kind);
      if (!it || !k) return vList(v, kind);
      const f = favs()[fkey(it)];
      const related = items.filter(i => i.kind === kind && i.slug !== slug && i.published !== false && i.country === it.country).slice(0, 3);
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), '<a href="#/guide/' + kind + '">' + esc(pick(k[2])) + '</a>', esc(textOf(it.title))) +
        '<h1>' + esc(textOf(it.title)) + '</h1><p class="muted">' + k[1] + ' ' + esc(pick(k[2])) + (it.city ? ' · ' + esc(cityLabel(it)) : '') + (it.country && COUNTRIES[it.country] ? ' · ' + COUNTRIES[it.country].flag + ' ' + esc(countryName(it.country)) : '') + '</p>' +
        '<p>' + esc(textOf(it.summary)) + '</p>' + factsHtml(it) + (it.body ? '<div class="cg-body">' + bodyHtml(textOf(it.body)) + '</div>' : '') + tagsHtml(it) +
        '<div class="cg-foot"><button class="btn ghost" id="gfav">' + (f ? '★ ' + X('محفوظ', 'Saved', '已收藏') : '☆ ' + X('احفظ', 'Save', '收藏')) + '</button>' + link(it) + (ISADMIN ? '<button class="btn ghost" id="gedit">✎</button>' : '') + '</div>' +
        (kind === 'service' ? requestForm(it) : '') +
        (related.length ? '<h3>' + X('المزيد', 'More', '更多') + '</h3><div class="cg-grid">' + related.map(card).join('') + '</div>' : '') + '</div>';
      $('#gfav', v).onclick = () => { const F = favs(), key = fkey(it); if (F[key]) delete F[key]; else F[key] = true; M.save(); vItem(v, kind, slug); };
      if ($('#gedit', v)) $('#gedit', v).onclick = () => editor(v, it, () => load(true).then(() => vItem(v, kind, slug)));
      wireFavs(v, () => vItem(v, kind, slug)); wireEdit(v, items);
      if (kind === 'service') wireRequest(v, it);
    });
  }

  /* ------------------------------------------------------------ service request */
  const requestForm = it => '<form class="cg-form" id="greq"><h3>' + X('أرسل طلبك', 'Send a request', '提交需求') + '</h3>' +
    '<input name="name" required maxlength="120" placeholder="' + esc(X('الاسم', 'Name', '姓名')) + '">' +
    '<input name="contact" required maxlength="160" placeholder="' + esc(X('واتساب أو بريد للتواصل', 'WhatsApp or email', 'WhatsApp 或邮箱')) + '">' +
    '<textarea name="message" rows="3" maxlength="2000" placeholder="' + esc(X('اكتب سؤالك أو ما تحتاجه', 'Tell us what you need', '请描述您的需求')) + '"></textarea>' +
    '<button class="btn" type="submit">' + X('إرسال', 'Send', '发送') + '</button><p class="muted" id="gmsg" role="status"></p></form>';
  function wireRequest(v, it) {
    $('#greq', v).onsubmit = async e => {
      e.preventDefault();
      const f = e.target, row = { name: f.name.value.trim(), contact: f.contact.value.trim(), message: f.message.value.trim() || null, item_slug: it.slug };
      const out = $('#gmsg', v), c = await client();
      if (!c) { out.textContent = X('الخدمة غير متصلة الآن، تواصل عبر واتساب.', 'Not connected right now; please use WhatsApp.', '当前未连接，请通过 WhatsApp 联系。'); return; }
      const r = await c.from('service_requests').insert(row);
      if (r.error) { out.textContent = X('تعذّر الإرسال، حاول لاحقًا.', 'Could not send, please try later.', '发送失败，请稍后再试。'); return; }
      f.reset(); out.textContent = '✓ ' + X('وصلنا طلبك وسنتواصل معك.', 'Request received, we will contact you.', '已收到您的需求，我们会联系您。');
    };
  }

  /* ------------------------------------------------------------ favourites */
  function vFavs(v) {
    v.innerHTML = loadingHtml;
    load().then(items => {
      const draw = () => {
        const F = favs(), rows = items.filter(i => F[fkey(i)] && i.published !== false);
        v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), X('المفضلة', 'Saved', '收藏')) + '<h1>★ ' + X('المفضلة', 'Saved', '收藏') + '</h1>' +
          (rows.length ? '<div class="cg-grid">' + rows.map(card).join('') + '</div>' : '<div class="sc-empty">' + X('لم تحفظ شيئًا بعد. اضغط ☆ على أي بطاقة.', 'Nothing saved yet. Tap ☆ on any card.', '还没有收藏，点击卡片上的 ☆。') + '</div>') + '</div>';
        wireFavs(v, draw);
      };
      draw();
    });
  }

  /* ------------------------------------------------------------ tools */
  function vTools(v) {
    M = window.MEEP;
    v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), X('الأدوات', 'Tools', '工具')) + '<h1>🧮 ' + X('الأدوات', 'Tools', '工具') + '</h1>' +
      '<section class="cg-card"><h3>' + X('تحويل المعدل', 'GPA converter', 'GPA 换算') + '</h3><p class="muted">' + X('تحويل تقريبي بنسبة خطية. الجامعات تعتمد طرقها الخاصة، فاستخدمه للتقدير فقط.', 'A rough linear conversion. Universities use their own methods, so treat it as an estimate.', '按线性比例粗略换算，各校方法不同，仅供估算。') + '</p>' +
      '<div class="cg-row"><label>' + X('النسبة المئوية', 'Percentage', '百分制') + '<input id="gp" type="number" min="0" max="100" step="0.1" placeholder="85"></label>' +
      '<label>' + X('السلّم المطلوب', 'Target scale', '目标分制') + '<select id="gs"><option value="4">4.0</option><option value="5">5.0</option></select></label></div><p><b id="gr">—</b></p></section>' +
      '<section class="cg-card"><h3>' + X('تقدير ميزانية سنة دراسية', 'Yearly budget estimate', '学年预算估算') + '</h3><p class="muted">' + X('أدخل أرقامك من المواقع الرسمية للجامعة (بنفس العملة).', 'Enter figures from the university’s official site (same currency).', '请填入学校官网的数据（同一币种）。') + '</p>' +
      '<div class="cg-row"><label>' + X('الرسوم الدراسية للسنة', 'Tuition per year', '学费/年') + '<input id="b1" type="number" min="0" value="0"></label>' +
      '<label>' + X('السكن شهريًا', 'Housing per month', '住宿/月') + '<input id="b2" type="number" min="0" value="0"></label>' +
      '<label>' + X('المعيشة شهريًا', 'Living per month', '生活/月') + '<input id="b3" type="number" min="0" value="0"></label>' +
      '<label>' + X('عدد الأشهر', 'Months', '月数') + '<input id="b4" type="number" min="1" max="12" value="10"></label>' +
      '<label>' + X('تذاكر وتأمين وأخرى', 'Flights, insurance, other', '机票、保险及其他') + '<input id="b5" type="number" min="0" value="0"></label>' +
      '<label>' + X('تغطية المنحة من الإجمالي %', 'Scholarship covers % of total', '奖学金覆盖比例 %') + '<input id="b6" type="number" min="0" max="100" value="0"></label></div>' +
      '<p><b id="br">—</b></p></section></div>';
    const n = id => Math.max(0, parseFloat($('#' + id, v).value) || 0);
    const gpa = () => { const p = parseFloat($('#gp', v).value); $('#gr', v).textContent = isNaN(p) || p < 0 || p > 100 ? '—' : (p / 100 * +$('#gs', v).value).toFixed(2) + ' / ' + $('#gs', v).value; };
    const bud = () => {
      const total = n('b1') + (n('b2') + n('b3')) * Math.min(12, Math.max(1, n('b4') || 1)) + n('b5'), cov = Math.min(100, n('b6'));
      $('#br', v).textContent = X('الإجمالي: ', 'Total: ', '合计：') + total.toLocaleString() + ' · ' + X('المتبقي عليك: ', 'You pay: ', '自付：') + Math.round(total * (100 - cov) / 100).toLocaleString();
    };
    $$('#gp,#gs', v).forEach(e => e.oninput = gpa); $$('[id^=b]', v).forEach(e => e.oninput = bud); gpa(); bud();
  }

  /* ------------------------------------------------------------ admin editor */
  function wireEdit(v, items) { $$('[data-edit]', v).forEach(b => b.onclick = () => { const it = items.find(i => i.id === b.dataset.edit); if (it) editor(v, it, () => load(true).then(() => vGuideRouter(v, true))); }); }
  function editor(v, it, done) {
    const T = (o, l) => (o && o[l]) || '';
    const box = document.createElement('div'); box.className = 'cg-modal';
    box.innerHTML = '<form class="cg-form" id="ged"><h3>' + (it.id ? '✎' : '+') + ' ' + esc(pick((kindOf(it.kind) || KINDS[0])[2])) + '</h3>' +
      '<select name="kind">' + KINDS.map(k => '<option value="' + k[0] + '"' + (k[0] === it.kind ? ' selected' : '') + '>' + esc(pick(k[2])) + '</option>').join('') + '</select>' +
      '<input name="country" placeholder="Country code (CN, TR, MY, HU…)" maxlength="3" value="' + esc(it.country || 'CN') + '">' +
      '<input name="slug" placeholder="slug (a-z, 0-9, -)" pattern="[a-z0-9\\-]+" value="' + esc(it.slug || '') + '">' +
      ['ar', 'en', 'zh'].map(l => '<input name="t_' + l + '" placeholder="Title ' + l + '" value="' + esc(T(it.title, l)) + '">').join('') +
      ['ar', 'en', 'zh'].map(l => '<textarea name="s_' + l + '" rows="2" placeholder="Summary ' + l + '">' + esc(T(it.summary, l)) + '</textarea>').join('') +
      ['ar', 'en', 'zh'].map(l => '<textarea name="b_' + l + '" rows="3" placeholder="Body ' + l + ' (- for bullets)">' + esc(T(it.body, l)) + '</textarea>').join('') +
      '<input name="city" placeholder="City" value="' + esc(it.city || '') + '"><input name="url" placeholder="https://…" value="' + esc(it.url || '') + '">' +
      '<input name="tags" placeholder="tags, comma separated" value="' + esc((it.tags || []).join(', ')) + '">' +
      '<textarea name="meta" rows="6" dir="ltr" placeholder=\'meta JSON: {"tuition":{"ar":"…","en":"…"},"sources":["https://…"],"asof":"2026"}\'>' + esc(JSON.stringify(it.meta || {}, null, 1)) + '</textarea>' +
      '<label><input type="checkbox" name="pub"' + (it.published === false ? '' : ' checked') + '> published</label>' +
      '<div class="cg-foot"><button class="btn" type="submit">✓</button><button class="btn ghost" type="button" id="gcx">✕</button>' + (it.id && SRC === 'db' ? '<button class="btn ghost" type="button" id="gdel">🗑</button>' : '') + '</div><p class="muted" id="gem"></p></form>';
    document.body.appendChild(box);
    const close = () => box.remove();
    $('#gcx', box).onclick = close;
    const obj = (f, p) => { const o = {}; ['ar', 'en', 'zh'].forEach(l => { const s = f[p + '_' + l].value.trim(); if (s) o[l] = s; }); return Object.keys(o).length ? o : null; };
    if ($('#gdel', box)) $('#gdel', box).onclick = async () => { if (!confirm('Delete?')) return; const c = await client(); const r = await c.from('catalog_items').delete().eq('id', it.id); if (r.error) { $('#gem', box).textContent = r.error.message; return; } close(); done(); };
    $('#ged', box).onsubmit = async e => {
      e.preventDefault(); const f = e.target, c = await client();
      if (!c || SRC !== 'db') { $('#gem', box).textContent = 'Database not connected: run supabase/catalog.sql and catalog_seed.sql first.'; return; }
      let meta = {};
      try { meta = f.meta.value.trim() ? JSON.parse(f.meta.value) : {}; if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw new Error('not an object'); } catch (err) { $('#gem', box).textContent = 'meta must be a JSON object'; return; }
      const row = { kind: f.kind.value, country: (f.country.value.trim() || 'CN').toUpperCase(), slug: f.slug.value.trim() || (obj(f, 't') && (obj(f, 't').en || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || ('item-' + Date.now()),
        title: obj(f, 't'), summary: obj(f, 's'), body: obj(f, 'b'), city: f.city.value.trim() || null, url: f.url.value.trim() || null, meta,
        tags: f.tags.value.split(',').map(s => s.trim()).filter(Boolean), published: f.pub.checked };
      if (!row.title) { $('#gem', box).textContent = 'Title required'; return; }
      if (row.url && !/^(https?:\/\/|#\/|wa$)/i.test(row.url)) { $('#gem', box).textContent = 'URL must start with https://'; return; }
      if (it.id && SRC === 'db') row.id = it.id;
      const r = await c.from('catalog_items').upsert(row, { onConflict: row.id ? 'id' : 'kind,slug' });
      if (r.error) { $('#gem', box).textContent = r.error.message; return; }
      close(); done();
    };
  }

  /* ------------------------------------------------------------ router glue */
  let lastPath = '';
  window.addEventListener('hashchange', () => { if (!/^#\/?guide(\/|\?|$)/.test(location.hash)) lastPath = ''; });   /* leaving the guide forgets where we came from */
  function vGuideRouter(v, again) {   /* again = re-render after an edit, not a new navigation */
    M = window.MEEP;
    const p = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'), a = p[1], b = p[2] && decodeURIComponent(p[2]);
    if (!again) { FROM = lastPath; lastPath = p.join('/'); }
    if (!a) return vGuide(v);
    if (a === 'tools') return vTools(v);
    if (a === 'favs') return vFavs(v);
    if (a === 'country') return b ? vCountry(v, b) : vCountries(v);
    if (b) return vItem(v, a, b);
    return vList(v, a, !again);
  }
  const F = window.MEEP_FEATURES;
  if (F) {
    Object.assign(F.views, { guide: v => vGuideRouter(v) });   /* the app passes (v, params); only edits pass the second flag */
  }
  /* read by the portal (js/portal.js) for its featured sections */
  window.MEEP_GUIDE = {
    KINDS, COUNTRIES, COUNTRY_ORDER,
    items() { M = window.MEEP; return load().then(a => a.filter(i => i.published !== false).sort((x, y) => (x.position == null ? 1e9 : x.position) - (y.position == null ? 1e9 : y.position))); },
    mini(it) { M = window.MEEP; return miniCard(it); },
    countryName(c) { M = window.MEEP; return countryName(c); },
    /* quick matches for the top search bar (empty until the items have loaded) */
    find(q, n) { M = window.MEEP; const nq = norm(String(q || '').trim()); if (!ITEMS || !nq) return []; return ITEMS.filter(i => i.published !== false && searchText(i).indexOf(nq) > -1).slice(0, n || 6); },
    kindLabel(k) { M = window.MEEP; const x = kindOf(k); return x ? x[1] + ' ' + pick(x[2]) : ''; }
  };
})();
