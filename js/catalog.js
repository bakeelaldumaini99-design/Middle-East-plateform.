/* Guide: universities, majors, destinations, international tests, articles, services and tools.
   Data comes from Supabase (table catalog_items) when configured, otherwise from js/catalog_seed.js.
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

  const KINDS = [
    ['university', '🏛', { ar: 'الجامعات', en: 'Universities', zh: '高校' }],
    ['scholarship', '🎓', { ar: 'المنح والتمويل', en: 'Scholarships & funding', zh: '奖学金与资助' }],
    ['major', '📚', { ar: 'التخصصات', en: 'Majors', zh: '专业' }],
    ['destination', '🌏', { ar: 'الوجهات', en: 'Destinations', zh: '城市' }],
    ['test', '📝', { ar: 'الاختبارات الدولية', en: 'International tests', zh: '国际考试' }],
    ['article', '📰', { ar: 'المقالات', en: 'Articles', zh: '文章' }],
    ['service', '🛎', { ar: 'الخدمات', en: 'Services', zh: '服务' }],
    ['job', '💼', { ar: 'الوظائف', en: 'Jobs', zh: '职位' }]
  ];
  const COUNTRIES = { CN: { ar: 'الصين', en: 'China', zh: '中国' }, TR: { ar: 'تركيا', en: 'Turkey', zh: '土耳其' }, HU: { ar: 'المجر', en: 'Hungary', zh: '匈牙利' } };
  const countryName = c => COUNTRIES[c] ? pick(COUNTRIES[c]) : (c || '');
  const kindOf = k => KINDS.find(x => x[0] === k);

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
  const favs = () => { const D = M.data(); D.cat = D.cat || { fav: {} }; D.cat.fav = D.cat.fav || {}; return D.cat.fav; };
  const route = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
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
    return '<a class="cg-ext" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + ' ↗</a>';
  };
  const cityLabel = it => (it.meta && it.meta.cityAr && M.prefs().lang === 'ar') ? it.meta.cityAr : it.city;
  /* tuition / stipend / coverage / deadline lines from meta, with sources */
  const FACTS = [['tuition', { ar: 'الرسوم', en: 'Tuition', zh: '学费' }], ['coverage', { ar: 'ما تغطيه', en: 'Covers', zh: '资助内容' }], ['stipend', { ar: 'المخصص الشهري', en: 'Monthly stipend', zh: '月生活费' }], ['scholarships', { ar: 'المنح المتاحة', en: 'Scholarships', zh: '可申请奖学金' }], ['deadline', { ar: 'موعد التقديم', en: 'Deadline', zh: '截止时间' }]];
  function factsHtml(it) {
    const m = it.meta || {};
    const rows = FACTS.filter(f => m[f[0]]).map(f => '<dt>' + esc(pick(f[1])) + '</dt><dd>' + esc(pick(m[f[0]])) + '</dd>').join('');
    if (!rows) return '';
    const src = (m.sources || []).filter(u => /^https?:\/\//i.test(u)).map(u => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ' ↗</a>').join(' · ');
    return '<dl class="cg-facts">' + rows + '</dl>' + (m.caution ? '<p class="cg-warn">⚠ ' + esc(pick(m.caution)) + '</p>' : '') +
      (src ? '<p class="cg-src">' + X('المصادر', 'Sources', '来源') + (m.asof ? ' (' + esc(m.asof) + ')' : '') + ': ' + src + '</p>' : '');
  }
  const shortFact = it => { const m = it.meta || {}; const v = m.tuition || m.stipend; if (!v) return ''; const t = pick(v); return '<p class="cg-short">💰 ' + esc(t.length > 140 ? t.slice(0, 140) + '…' : t) + '</p>'; };
  function card(it) {
    const f = favs()[it.id];
    const k = kindOf(it.kind);
    const href = '#/guide/' + it.kind + '/' + encodeURIComponent(it.slug);
    return '<article class="cg-card"><header><div><h3><a href="' + href + '">' + esc(textOf(it.title)) + '</a></h3><small>' + (k ? k[1] + ' ' + esc(pick(k[2])) : '') + (it.city ? ' · ' + esc(cityLabel(it)) : '') + (it.country && it.country !== 'CN' ? ' · ' + esc(countryName(it.country)) : '') + '</small></div>' +
      '<button class="sc-star' + (f ? ' on' : '') + '" data-fav="' + esc(it.id) + '" aria-pressed="' + (f ? 'true' : 'false') + '" aria-label="' + esc(X('حفظ', 'Save', '收藏')) + '">' + (f ? '★' : '☆') + '</button></header>' +
      '<p>' + esc(textOf(it.summary)) + '</p>' + shortFact(it) + ((it.tags || []).length ? '<div class="cg-tags">' + it.tags.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '') +
      '<div class="cg-foot"><a class="btn ghost" href="' + href + '">' + X('التفاصيل', 'Details', '详情') + '</a>' + link(it) + (ISADMIN ? '<button class="btn ghost" data-edit="' + esc(it.id) + '">✎</button>' : '') + '</div></article>';
  }
  function wireFavs(v, redraw) {
    $$('[data-fav]', v).forEach(b => b.onclick = () => { const F = favs(); F[b.dataset.fav] = !F[b.dataset.fav]; if (!F[b.dataset.fav]) delete F[b.dataset.fav]; M.save(); redraw(); });
  }
  const loadingHtml = '<div class="cg-wrap"><p class="muted">…</p></div>';

  /* ------------------------------------------------------------ hub */
  function vGuide(v) {
    M = window.MEEP; v.innerHTML = loadingHtml;
    load().then(items => {
      const counts = {}; items.forEach(i => { if (i.published !== false) counts[i.kind] = (counts[i.kind] || 0) + 1; });
      const tiles = KINDS.filter(k => counts[k[0]]).map(k => '<a class="cg-tile" href="#/guide/' + k[0] + '"><span>' + k[1] + '</span><b>' + esc(pick(k[2])) + '</b><small>' + M.N(counts[k[0]]) + '</small></a>').join('') +
        '<a class="cg-tile" href="#/scholarship-checklist"><span>📋</span><b>' + X('مستندات التقديم', 'Document checklist', '申请材料') + '</b></a>' +
        '<a class="cg-tile" href="#/courses"><span>▶</span><b>' + X('الدورات', 'Courses', '课程') + '</b></a>' +
        '<a class="cg-tile" href="#/mocks"><span>⏱</span><b>' + X('اختبارات المحاكاة', 'Mock exams', '模拟考试') + '</b></a>' +
        '<a class="cg-tile" href="#/guide/tools"><span>🧮</span><b>' + X('الأدوات', 'Tools', '工具') + '</b></a>' +
        '<a class="cg-tile" href="#/guide/favs"><span>★</span><b>' + X('المفضلة', 'Saved', '收藏') + '</b><small>' + M.N(Object.keys(favs()).length) + '</small></a>';
      const ann = ANN.filter(a => a.published !== false).map(a => '<div class="cg-ann">📣 <b>' + esc(textOf(a.title)) + '</b>' + (a.body ? ' — ' + esc(textOf(a.body)) : '') + (a.url ? ' ' + link(a) : '') + '</div>').join('');
      v.innerHTML = '<div class="cg-wrap">' + crumbs(X('الدليل', 'Guide', '指南')) + '<h1>' + X('دليل الدراسة في الصين', 'Study-in-China guide', '赴华留学指南') + '</h1>' +
        '<p class="muted">' + X('الجامعات والتخصصات والمدن والاختبارات والمقالات في مكان واحد. المعلومات عامة، وتأكد من الرسوم والمواعيد من المواقع الرسمية.', 'Universities, majors, cities, tests and articles in one place. Information is general; confirm fees and deadlines on official sites.', '高校、专业、城市、考试和文章汇总。信息为通用介绍，费用与截止日期请以官网为准。') + '</p>' +
        ann + '<div class="sc-bar"><input id="gq" type="search" placeholder="' + esc(X('ابحث في كل الدليل…', 'Search the whole guide…', '搜索全部内容…')) + '"></div><div id="gres"></div><div class="cg-tiles" id="gtiles">' + tiles + '</div></div>';
      const draw = () => {
        const q = $('#gq', v).value.trim().toLowerCase(), box = $('#gres', v);
        $('#gtiles', v).classList.toggle('hidden', !!q);
        if (!q) { box.innerHTML = ''; return; }
        const rows = items.filter(i => i.published !== false && searchText(i).indexOf(q) > -1).slice(0, 30);
        box.innerHTML = rows.length ? '<div class="cg-grid">' + rows.map(card).join('') + '</div>' : '<div class="sc-empty">' + X('لا توجد نتائج.', 'No results.', '没有结果。') + '</div>';
        wireFavs(v, draw); wireEdit(v, items);
      };
      $('#gq', v).oninput = draw;
    });
  }
  const searchText = i => [JSON.stringify(i.title), JSON.stringify(i.summary), i.city || '', countryName(i.country), (i.tags || []).join(' ')].join(' ').toLowerCase();

  /* ------------------------------------------------------------ list by kind */
  const st = { q: '', tag: '', c: '' };
  function vList(v, kind) {
    const k = kindOf(kind); if (!k) return vGuide(v);
    v.innerHTML = loadingHtml;
    load().then(items => {
      const all = items.filter(i => i.kind === kind && (i.published !== false || ISADMIN));
      const countries = Array.from(new Set(all.map(i => i.country).filter(Boolean)));
      const tags = Array.from(new Set([].concat.apply([], all.map(i => i.tags || [])))).slice(0, 12);
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), esc(pick(k[2]))) + '<h1>' + k[1] + ' ' + esc(pick(k[2])) + '</h1>' +
        '<div class="sc-bar"><input id="gq" type="search" placeholder="' + esc(X('بحث…', 'Search…', '搜索…')) + '" value="' + esc(st.q) + '">' + (ISADMIN ? '<button class="btn" id="gadd">+ ' + X('إضافة', 'Add', '添加') + '</button>' : '') + '</div>' +
        (countries.length > 1 ? '<div class="sc-chips" id="gctry"><button class="sc-chip' + (st.c ? '' : ' on') + '" data-c="">' + X('كل الدول', 'All countries', '全部国家') + '</button>' + countries.map(c => '<button class="sc-chip' + (st.c === c ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(countryName(c)) + '</button>').join('') + '</div>' : '') +
        (tags.length ? '<div class="sc-chips" id="gtags"><button class="sc-chip' + (st.tag ? '' : ' on') + '" data-t="">' + X('الكل', 'All', '全部') + '</button>' + tags.map(t => '<button class="sc-chip' + (st.tag === t ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' : '') +
        '<div id="glist" class="cg-grid"></div></div>';
      const draw = () => {
        const q = st.q.trim().toLowerCase();
        const rows = all.filter(i => (!st.tag || (i.tags || []).indexOf(st.tag) > -1) && (!st.c || i.country === st.c) && (!q || searchText(i).indexOf(q) > -1));
        $('#glist', v).innerHTML = rows.length ? rows.map(card).join('') : '<div class="sc-empty">' + X('لا توجد نتائج.', 'No results.', '没有结果。') + '</div>';
        wireFavs(v, draw); wireEdit(v, items);
      };
      $('#gq', v).oninput = e => { st.q = e.target.value; draw(); };
      $$('#gctry [data-c]', v).forEach(b => b.onclick = () => { st.c = b.dataset.c; vList(v, kind); });
      $$('#gtags [data-t]', v).forEach(b => b.onclick = () => { st.tag = b.dataset.t; vList(v, kind); });
      if ($('#gadd', v)) $('#gadd', v).onclick = () => editor(v, { kind }, () => vList(v, kind));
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
      const f = favs()[it.id];
      const related = items.filter(i => i.kind === kind && i.slug !== slug && i.published !== false).slice(0, 3);
      v.innerHTML = '<div class="cg-wrap">' + crumbs(gl(), '<a href="#/guide/' + kind + '">' + esc(pick(k[2])) + '</a>', esc(textOf(it.title))) +
        '<h1>' + esc(textOf(it.title)) + '</h1><p class="muted">' + k[1] + ' ' + esc(pick(k[2])) + (it.city ? ' · ' + esc(cityLabel(it)) : '') + '</p>' +
        '<p>' + esc(textOf(it.summary)) + '</p>' + factsHtml(it) + (it.body ? '<div class="cg-body">' + bodyHtml(textOf(it.body)) + '</div>' : '') +
        ((it.tags || []).length ? '<div class="cg-tags">' + it.tags.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' : '') +
        '<div class="cg-foot"><button class="btn ghost" id="gfav">' + (f ? '★ ' + X('محفوظ', 'Saved', '已收藏') : '☆ ' + X('احفظ', 'Save', '收藏')) + '</button>' + link(it) + '</div>' +
        (kind === 'service' ? requestForm(it) : '') +
        (related.length ? '<h3>' + X('المزيد', 'More', '更多') + '</h3><div class="cg-grid">' + related.map(card).join('') + '</div>' : '') + '</div>';
      $('#gfav', v).onclick = () => { const F = favs(); if (F[it.id]) delete F[it.id]; else F[it.id] = true; M.save(); vItem(v, kind, slug); };
      wireFavs(v, () => vItem(v, kind, slug));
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
        const F = favs(), rows = items.filter(i => F[i.id] && i.published !== false);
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
  function wireEdit(v, items) { $$('[data-edit]', v).forEach(b => b.onclick = () => { const it = items.find(i => i.id === b.dataset.edit); if (it) editor(v, it, () => { load(true).then(() => route()[1] ? vList(v, route()[1]) : vGuide(v)); }); }); }
  function editor(v, it, done) {
    const T = (o, l) => (o && o[l]) || '';
    const box = document.createElement('div'); box.className = 'cg-modal';
    box.innerHTML = '<form class="cg-form" id="ged"><h3>' + (it.id ? '✎' : '+') + ' ' + esc(pick((kindOf(it.kind) || KINDS[0])[2])) + '</h3>' +
      '<select name="kind">' + KINDS.map(k => '<option value="' + k[0] + '"' + (k[0] === it.kind ? ' selected' : '') + '>' + esc(pick(k[2])) + '</option>').join('') + '</select>' +
      '<input name="slug" placeholder="slug (a-z, 0-9, -)" pattern="[a-z0-9\\-]+" value="' + esc(it.slug || '') + '">' +
      ['ar', 'en', 'zh'].map(l => '<input name="t_' + l + '" placeholder="Title ' + l + '" value="' + esc(T(it.title, l)) + '">').join('') +
      ['ar', 'en', 'zh'].map(l => '<textarea name="s_' + l + '" rows="2" placeholder="Summary ' + l + '">' + esc(T(it.summary, l)) + '</textarea>').join('') +
      ['ar', 'en', 'zh'].map(l => '<textarea name="b_' + l + '" rows="3" placeholder="Body ' + l + ' (- for bullets)">' + esc(T(it.body, l)) + '</textarea>').join('') +
      '<input name="city" placeholder="City" value="' + esc(it.city || '') + '"><input name="url" placeholder="https://…" value="' + esc(it.url || '') + '">' +
      '<input name="tags" placeholder="tags, comma separated" value="' + esc((it.tags || []).join(', ')) + '">' +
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
      const row = { kind: f.kind.value, slug: f.slug.value.trim() || (obj(f, 't') && (obj(f, 't').en || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || ('item-' + Date.now()),
        title: obj(f, 't'), summary: obj(f, 's'), body: obj(f, 'b'), city: f.city.value.trim() || null, url: f.url.value.trim() || null,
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
  function vGuideRouter(v) {
    M = window.MEEP;
    const p = route(), a = p[1], b = p[2] && decodeURIComponent(p[2]);
    if (!a) return vGuide(v);
    if (a === 'tools') return vTools(v);
    if (a === 'favs') return vFavs(v);
    if (b) return vItem(v, a, b);
    return vList(v, a);
  }
  const F = window.MEEP_FEATURES;
  if (F) {
    Object.assign(F.views, { guide: vGuideRouter });
    const nav0 = F.nav;
    F.nav = () => { M = window.MEEP; return nav0().concat([['guide', '🧭', X('الدليل', 'Guide', '指南')]]); };
  }
})();
