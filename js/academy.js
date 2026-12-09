/* Paid courses: catalog, course page, lesson player, subscription request, and the admin studio.
   Backend: Supabase (see supabase/schema.sql). With no Supabase keys in config.js it runs on local demo data. */
(function () {
  'use strict';
  const CFG = window.MEEP_CONFIG || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const M = () => window.MEEP;
  const EA = n => (M().prefs().digits === 'ea' ? MathR.toEA(String(n)) : String(n));
  const money = (c) => EA(Number(c.price) % 1 ? Number(c.price).toFixed(2) : Number(c.price)) + ' ' + (c.currency === 'SAR' ? 'ر.س' : c.currency);
  const seg = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/');
  const asStudent = () => /[?&]as=student/.test(location.hash);
  const hq = k => new URLSearchParams(location.hash.split('?')[1] || '').get(k);
  const uid8 = () => Math.random().toString(36).slice(2, 10);

  /* ------------------------------------------------------------------ backend adapters */
  let sb = null, mode = 'demo';
  const loadLib = () => new Promise((res, rej) => {
    if (window.supabase) return res();
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  const READY = (async () => {
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
      try { await loadLib(); sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); mode = 'supabase'; } catch (e) { console.warn('Supabase unavailable', e); }
    }
  })();
  const must = r => { if (r.error) throw r.error; return r.data; };

  /* --- Supabase --- */
  const SB = {
    async me() { const { data } = await sb.auth.getUser(); return data && data.user || null; },
    async profile() { const u = await SB.me(); if (!u) return null; const { data } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle(); return data ? Object.assign({}, data, { name: data.full_name, email: u.email, is_admin: data.role === 'admin' }) : { id: u.id, is_admin: false, email: u.email }; },
    async courses() { return must(await sb.from('courses').select('*').order('position')); },
    async course(id) { return must(await sb.from('courses').select('*').eq('id', id).maybeSingle()); },
    async outline(cid) { return must(await sb.from('lessons_outline').select('*').eq('course_id', cid).order('position')); },
    async myCourseIds() { const u = await SB.me(); if (!u) return []; return must(await sb.from('enrollments').select('course_id').eq('user_id', u.id)).map(x => x.course_id); },
    async lesson(id) { return must(await sb.from('lessons').select('*').eq('id', id).maybeSingle()); },
    async lessonFull(cid) { return must(await sb.from('lessons').select('*').eq('course_id', cid).order('position')); },
    async signed(bucket, path) { const r = await sb.storage.from(bucket).createSignedUrl(path, 3600); return must(r).signedUrl; },
    async comments(lid) { return must(await sb.from('comments').select('*').eq('lesson_id', lid).order('created_at')); },
    async addComment(lid, body) { const u = await SB.me(); const p = await SB.profile(); must(await sb.from('comments').insert({ lesson_id: lid, user_id: u.id, user_name: (p && p.name) || u.email, body })); },
    async delComment(id) { must(await sb.from('comments').delete().eq('id', id)); },
    async myPays(cid) { const u = await SB.me(); if (!u) return []; return must(await sb.from('payment_requests').select('*').eq('user_id', u.id).eq('course_id', cid).order('created_at', { ascending: false })); },
    async pay(o) {
      const u = await SB.me(), p = await SB.profile(); let receipt_path = null;
      if (o.file) { receipt_path = u.id + '/' + Date.now() + '-' + uid8() + '.' + (o.file.name.split('.').pop() || 'jpg'); must(await sb.storage.from('receipts').upload(receipt_path, o.file)); }
      must(await sb.from('payment_requests').insert({ user_id: u.id, course_id: o.course_id, user_name: p && p.name, user_email: u.email, reference: o.reference, note: o.note, receipt_path }));
    },
    async saveCourse(c) { const row = Object.assign({}, c); if (!row.id) delete row.id; return must(await sb.from('courses').upsert(row).select().single()); },
    async delCourse(id) { must(await sb.from('courses').delete().eq('id', id)); },
    async saveLesson(l) { const row = Object.assign({}, l); if (!row.id) delete row.id; return must(await sb.from('lessons').upsert(row).select().single()); },
    async delLesson(id) { must(await sb.from('lessons').delete().eq('id', id)); },
    async upload(bucket, file, folder) { const path = folder + '/' + Date.now() + '-' + uid8() + '.' + (file.name.split('.').pop() || 'bin'); must(await sb.storage.from(bucket).upload(path, file, { upsert: false })); return path; },
    coverUrl(path) { return sb.storage.from('course-covers').getPublicUrl(path).data.publicUrl; },
    async pays() { return must(await sb.from('payment_requests').select('*').order('created_at', { ascending: false })); },
    async approve(id) { must(await sb.rpc('approve_payment', { pid: id })); },
    async reject(id) { must(await sb.from('payment_requests').update({ status: 'rejected' }).eq('id', id)); },
    async grant(email, cid) { must(await sb.rpc('grant_by_email', { p_email: email, cid })); },
    async revoke(u, cid) { must(await sb.rpc('revoke_access', { uid: u, cid })); },
    async redeem(code) { return must(await sb.rpc('redeem_code', { p_code: code })); },
    async genCodes(cid, n, note) { return must(await sb.rpc('generate_codes', { cid, n, p_note: note || null })); },
    async codes() { return must(await sb.from('activation_codes').select('*').order('created_at', { ascending: false }).limit(300)); },
    async roster() { const [e, p] = await Promise.all([sb.from('enrollments').select('*').order('created_at', { ascending: false }), sb.from('profiles').select('id,full_name,email')]); const pm = {}; must(p).forEach(x => pm[x.id] = Object.assign({}, x, { name: x.full_name })); return must(e).map(x => Object.assign({}, x, { profile: pm[x.user_id] || {} })); }
  };

  /* --- Local demo (no backend): everything lives in this browser only --- */
  const DKEY = 'meep:demo:academy';
  const demoLoad = () => {
    try { const d = JSON.parse(localStorage.getItem(DKEY)); if (d && d.courses) return d; } catch (e) { }
    const cid = 'demo-csca-math';
    return {
      courses: [{ id: cid, title: 'CSCA Mathematics – دورة التحضير الشاملة', subtitle: 'مقرر رياضيات اختبار CSCA — شرح ثنائي اللغة (عربي/English)', description: 'دورة شاملة: المجموعات والمتباينات، الدوال، الهندسة والجبر، الاحتمالات والإحصاء، مع أمثلة محلولة وتدريبات بنمط اختبار CSCA.', price: 100, currency: 'SAR', seats_left: 4, published: true, position: 1, cover_url: '' }],
      lessons: [
        { id: 'demo-l0', course_id: cid, position: 0, title: 'CSCA Mathematics – Course Introduction & Mathematical Foundations', kind: 'video', duration_min: 12, video_url: '', video_path: '', content: '# المقدمة العامة للدورة والأساسيات\n- تعريف باختبار CSCA وهيكل الأسئلة.\n- كيف تستفيد من الدورة: شاهد الشرح ثم حل التدريبات.\n- مثال: $f(x)=x^2$ دالة مجالها كل الأعداد الحقيقية ومداها $[0,+\\infty)$.', files: [], is_free_preview: true },
        { id: 'demo-l1', course_id: cid, position: 1, title: 'Lesson 1: Introduction to Sets and Set Operations', kind: 'video', duration_min: 25, video_url: '', video_path: '', content: '# المجموعات\nالمجموعة تجمع عناصر محددة دون تكرار.', files: [], is_free_preview: false },
        { id: 'demo-l3', course_id: cid, position: 2, title: 'Lesson 3: Inequalities and Their Types', kind: 'video', duration_min: 30, video_url: '', video_path: '', content: '# المتباينات', files: [], is_free_preview: false },
        { id: 'demo-l4', course_id: cid, position: 3, title: 'Lesson 4: Equations and Their Types', kind: 'video', duration_min: 28, video_url: '', video_path: '', content: '# المعادلات', files: [], is_free_preview: false }
      ],
      enroll: {}, pays: [], comments: []
    };
  };
  const dsave = d => localStorage.setItem(DKEY, JSON.stringify(d));
  const DM = {
    async me() { return { id: 'demo-user', email: 'demo@local' }; },
    async profile() { return { id: 'demo-user', name: 'معاينة', email: 'demo@local', is_admin: true }; },
    async courses() { return demoLoad().courses.slice().sort((a, b) => a.position - b.position); },
    async course(id) { return demoLoad().courses.find(c => c.id === id) || null; },
    async outline(cid) { return demoLoad().lessons.filter(l => l.course_id === cid).sort((a, b) => a.position - b.position).map(l => ({ id: l.id, course_id: l.course_id, position: l.position, title: l.title, kind: l.kind, duration_min: l.duration_min, is_free_preview: l.is_free_preview })); },
    async myCourseIds() { return Object.keys(demoLoad().enroll); },
    async lesson(id) { return demoLoad().lessons.find(l => l.id === id) || null; },
    async lessonFull(cid) { return demoLoad().lessons.filter(l => l.course_id === cid).sort((a, b) => a.position - b.position); },
    async signed(b, p) { return p; },
    async comments(lid) { return demoLoad().comments.filter(c => c.lesson_id === lid); },
    async addComment(lid, body) { const d = demoLoad(); d.comments.push({ id: uid8(), lesson_id: lid, user_id: 'demo-user', user_name: 'معاينة', body, created_at: new Date().toISOString() }); dsave(d); },
    async delComment(id) { const d = demoLoad(); d.comments = d.comments.filter(c => c.id !== id); dsave(d); },
    async myPays(cid) { return demoLoad().pays.filter(p => p.course_id === cid); },
    async pay(o) { const d = demoLoad(); d.pays.unshift({ id: uid8(), user_id: 'demo-user', course_id: o.course_id, user_name: 'معاينة', user_email: 'demo@local', reference: o.reference, note: o.note, receipt_path: o.file ? o.file.name : null, status: 'pending', created_at: new Date().toISOString() }); dsave(d); },
    async saveCourse(c) { const d = demoLoad(); if (!c.id) { c.id = 'c-' + uid8(); d.courses.push(c); } else d.courses = d.courses.map(x => x.id === c.id ? Object.assign({}, x, c) : x); dsave(d); return c; },
    async delCourse(id) { const d = demoLoad(); d.courses = d.courses.filter(c => c.id !== id); d.lessons = d.lessons.filter(l => l.course_id !== id); dsave(d); },
    async saveLesson(l) { const d = demoLoad(); if (!l.id) { l.id = 'l-' + uid8(); d.lessons.push(l); } else d.lessons = d.lessons.map(x => x.id === l.id ? Object.assign({}, x, l) : x); dsave(d); return l; },
    async delLesson(id) { const d = demoLoad(); d.lessons = d.lessons.filter(l => l.id !== id); dsave(d); },
    async upload(bucket, file) { return 'demo-upload/' + file.name; },
    coverUrl(p) { return p; },
    async pays() { return demoLoad().pays; },
    async approve(id) { const d = demoLoad(); const p = d.pays.find(x => x.id === id); if (p) { p.status = 'approved'; d.enroll[p.course_id] = true; } dsave(d); },
    async reject(id) { const d = demoLoad(); const p = d.pays.find(x => x.id === id); if (p) p.status = 'rejected'; dsave(d); },
    async grant(email, cid) { const d = demoLoad(); d.enroll[cid] = true; dsave(d); },
    async revoke(u, cid) { const d = demoLoad(); delete d.enroll[cid]; dsave(d); },
    async redeem(code) { const d = demoLoad(); const c = (d.codes || []).find(x => x.code === String(code).trim().toUpperCase() && !x.used_by); if (!c) throw new Error('invalid_code'); c.used_by = 'demo-user'; c.used_at = new Date().toISOString(); d.enroll[c.course_id] = true; dsave(d); return c.course_id; },
    async genCodes(cid, n, note) { const d = demoLoad(); d.codes = d.codes || []; const out = []; for (let i = 0; i < n; i++) { const code = 'CSCA-' + uid8().slice(0, 4).toUpperCase() + '-' + uid8().slice(0, 4).toUpperCase(); d.codes.unshift({ code, course_id: cid, note, created_at: new Date().toISOString(), used_by: null }); out.push(code); } dsave(d); return out; },
    async codes() { return demoLoad().codes || []; },
    async roster() { const d = demoLoad(); return Object.keys(d.enroll).map(cid => ({ user_id: 'demo-user', course_id: cid, created_at: new Date().toISOString(), profile: { name: 'معاينة', email: 'demo@local' } })); }
  };
  const DB = new Proxy({}, { get: (_, k) => (...a) => READY.then(() => (mode === 'supabase' ? SB : DM)[k](...a)) });

  /* ------------------------------------------------------------------ helpers */
  async function signedIn() { await READY; if (mode !== 'supabase') return true; return !!(await SB.me()); }
  function rich(src) {
    const R = t => MathR.renderText(t, { lang: 'ar', digits: M().prefs().digits, ctx: 'math' }).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const out = []; let ul = false;
    String(src || '').split(/\r?\n/).forEach(line => {
      const m = line.match(/^\s*-\s+(.*)$/);
      if (m) { if (!ul) { out.push('<ul class="ac-ul">'); ul = true; } out.push('<li>' + R(m[1]) + '</li>'); return; }
      if (ul) { out.push('</ul>'); ul = false; }
      const h = line.match(/^(#{1,3})\s+(.*)$/);
      if (h) out.push('<h' + (h[1].length + 1) + ' class="ac-h">' + R(h[2]) + '</h' + (h[1].length + 1) + '>');
      else if (line.trim()) out.push('<p>' + R(line) + '</p>');
    });
    if (ul) out.push('</ul>');
    return out.join('');
  }
  function playerHtml(url) {
    let m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    let src = null;
    if (m) src = 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0';
    else if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) src = 'https://player.vimeo.com/video/' + m[1];
    else if (/iframe\.mediadelivery\.net|player\.vimeo\.com/.test(url)) src = url;
    if (src) return '<iframe src="' + esc(src) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    return '<video controls playsinline controlsList="nodownload" oncontextmenu="return false" src="' + esc(url) + '"></video>';
  }
  function cover(c, cls) {
    const hue = [...String(c.title)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
    return '<div class="ac-cover ' + (cls || '') + '" style="' + (c.cover_url ? 'background-image:url(' + esc(c.cover_url) + ')' : 'background:linear-gradient(135deg,hsl(' + hue + ' 55% 32%),hsl(' + ((hue + 40) % 360) + ' 60% 45%))') + '">' + (c.cover_url ? '' : '<span>' + esc(c.title) + '</span>') + '</div>';
  }
  const toast = (msg) => { const t = document.createElement('div'); t.className = 'ac-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); };
  const err = e => { console.error(e); toast('تعذّر تنفيذ العملية: ' + (e && e.message || e)); };
  const modeBanner = () => mode === 'demo' ? '<div class="ac-demo">وضع المعاينة: البيانات هنا تُحفظ في متصفحك فقط. لتشغيل الدورات الحقيقية أضف مفاتيح Supabase في <code>js/config.js</code> (انظر <code>supabase/SETUP-AR.md</code>).</div>' : '';

  /* ------------------------------------------------------------------ views */
  async function vCourses(v) {
    v.innerHTML = '<div class="ac-wrap"><p class="muted">جارٍ التحميل…</p></div>';
    try {
      await READY;
      const [courses, mine, prof] = await Promise.all([DB.courses(), DB.myCourseIds().catch(() => []), DB.profile().catch(() => null)]);
      const mineSet = new Set(mine), my = courses.filter(c => mineSet.has(c.id));
      const card = c => '<a class="ac-card" href="#/course/' + c.id + '">' + cover(c) + '<div class="ac-card-b"><h3>' + esc(c.title) + '</h3><p class="muted">' + esc(c.subtitle || '') + '</p>' +
        '<div class="ac-card-f">' + (mineSet.has(c.id) ? '<span class="ac-badge ok">✓ مشترك</span>' : '<span class="ac-price">' + (Number(c.price) ? money(c) : 'مجاني') + '</span>') +
        (!c.published ? '<span class="ac-badge">مسودة</span>' : '') + '<span class="ac-go">' + (mineSet.has(c.id) ? 'تابع التعلّم' : 'التفاصيل') + ' ←</span></div></div></a>';
      v.innerHTML = '<div class="ac-wrap">' + modeBanner() +
        '<div class="ac-head"><div><h1>الدورات</h1><p class="muted">دورات مسجّلة بالفيديو مع شروحات وملفات ونقاش.</p></div>' + '<div class="row" style="gap:8px">' + (prof && prof.is_admin ? '<a class="btn" href="#/studio">⚙ لوحة إدارة الدورات</a>' : '') + (mode === 'supabase' && prof ? '<span class="muted" dir="ltr" style="align-self:center">' + esc(prof.email || '') + (prof.is_admin ? ' · مشرف' : '') + '</span><button class="btn ghost" id="acPw">تغيير كلمة المرور</button>' : '') + '</div>' + '</div>' +
        (my.length ? '<h2 class="ac-sec">دوراتي</h2><div class="ac-grid">' + my.map(card).join('') + '</div>' : '') +
        '<h2 class="ac-sec">كل الدورات</h2>' + (courses.length ? '<div class="ac-grid">' + courses.map(card).join('') + '</div>' : '<p class="muted">لا توجد دورات منشورة بعد.</p>') + '</div>';
      const pwb = $('#acPw', v); if (pwb) pwb.onclick = changePassword;
      if (mode === 'supabase' && !(await SB.me())) {
        const head = $('.ac-head .row', v), b = document.createElement('button');
        b.className = 'btn'; b.textContent = '🔑 الدخول بالبريد (للمشتركين والمشرفين)'; head.appendChild(b);
        b.onclick = () => {
          if ($('#acLoginBox', v)) return;
          const box = document.createElement('div'); box.className = 'ac-box ac-pad'; box.id = 'acLoginBox'; box.style.maxWidth = '420px'; box.style.margin = '0 0 16px';
          box.appendChild(emailForm(() => vCourses(v), 'سجّل الدخول بالبريد وكلمة المرور'));
          $('.ac-head', v).insertAdjacentElement('afterend', box); box.querySelector('.eE').focus();
        };
      }
    } catch (e) { v.innerHTML = '<div class="ac-wrap"><div class="ac-demo">' + esc(e.message || e) + '</div></div>'; }
  }

  async function vCourse(v) {
    const id = seg()[1];
    v.innerHTML = '<div class="ac-wrap"><p class="muted">جارٍ التحميل…</p></div>';
    try {
      await READY;
      const [c, outline, mine, pays] = await Promise.all([DB.course(id), DB.outline(id), DB.myCourseIds().catch(() => []), DB.myPays(id).catch(() => [])]);
      if (!c) { v.innerHTML = '<div class="ac-wrap"><p>الدورة غير موجودة.</p><a class="btn" href="#/courses">الدورات</a></div>'; return; }
      const prof = await DB.profile().catch(() => null);
      const owned = mine.includes(id) || (prof && prof.is_admin && !asStudent());
      const pending = pays.find(p => p.status === 'pending'), rejected = !pending && pays[0] && pays[0].status === 'rejected';
      let tab = 'content';
      const lessonRow = (l, i) => {
        const open = owned || l.is_free_preview;
        return '<' + (open ? 'a href="#/watch/' + l.id + '"' : 'div') + ' class="ac-lesson' + (open ? '' : ' locked') + '"><span class="ac-lno">' + EA(i + 1) + '</span><div class="ac-lt"><b>' + esc(l.title) + '</b><small>' +
          (l.kind === 'article' ? '📄 شرح مكتوب' : '▶ فيديو') + (l.duration_min ? ' · ' + EA(l.duration_min) + ' دقيقة' : '') + (l.is_free_preview && !owned ? ' · <span class="ac-free">مجاني</span>' : '') + (open ? '' : ' · 🔒 محتوى مغلق') + '</small></div><span class="ac-play ' + (open ? '' : 'lock') + '">' + (open ? '▶' : '🔒') + '</span></' + (open ? 'a' : 'div') + '>';
      };
      const draw = () => {
        $('#acBody').innerHTML = tab === 'content'
          ? '<div class="ac-box"><div class="ac-box-h"><span class="ac-num">' + EA(outline.length) + '</span> محتوى الدورة</div>' + (outline.length ? outline.map(lessonRow).join('') : '<p class="muted" style="padding:14px">لم تُضف دروس بعد.</p>') + '</div>'
          : '<div class="ac-box ac-pad">' + rich(c.description || '') + '</div>';
        $$('#acTabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      };
      const sub = owned ? '<span class="ac-badge ok">✓ ' + (prof && prof.is_admin && !mine.includes(id) ? 'مدير' : 'أنت مشترك في هذه الدورة') + '</span>'
        : pending ? '<span class="ac-badge warn">⏳ طلب اشتراكك قيد المراجعة</span>'
          : '<button class="btn gold ac-sub" id="acSub">اشترك الآن</button>';
      v.innerHTML = '<div class="ac-wrap">' + modeBanner() + '<div class="crumbs"><a href="#/courses">الدورات</a> / ' + esc(c.title) + '</div>' + (prof && prof.is_admin ? '<div class="row" style="gap:8px;margin:0 0 10px"><a class="btn gold" href="#/studio?c=' + id + '&new=1">＋ إضافة درس / فيديو</a><a class="btn" href="#/studio?c=' + id + '">⚙ إدارة دروس هذه الدورة</a><a class="btn ghost" href="#/course/' + id + (asStudent() ? '">عرض كمدير' : '?as=student">عرض كطالب (للمعاينة)') + '</a></div>' : '') + cover(c, 'big') +
        '<h1 class="ac-title">' + esc(c.title) + '</h1><p class="muted">' + esc(c.subtitle || '') + '</p>' +
        '<div class="ac-tabs" id="acTabs"><button data-t="content" class="on">المحتوى</button><button data-t="details">التفاصيل</button></div><div id="acBody"></div>' +
        '<div class="ac-buy"><div>' + (owned ? '' : '<div class="ac-seats">' + (c.seats_left ? 'متبقي ' + EA(c.seats_left) + ' مقاعد فقط!' : '') + '</div><div class="ac-big">' + (Number(c.price) ? money(c) : 'مجاني') + '</div><small class="muted">' + (rejected ? 'رُفض الطلب السابق — يمكنك إعادة المحاولة' : 'تحويل بنكي · يُفعَّل بعد المراجعة') + '</small>') + '</div>' + sub + '</div></div>';
      $$('#acTabs [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
      draw();
      const sbtn = $('#acSub'); if (sbtn) sbtn.onclick = () => subscribeSheet(c);
    } catch (e) { v.innerHTML = '<div class="ac-wrap"><div class="ac-demo">' + esc(e.message || e) + '</div></div>'; }
  }

  function subscribeSheet(c) {
    const ov = document.createElement('div'); ov.className = 'ac-ov';
    ov.innerHTML = '<div class="ac-sheet" role="dialog" aria-modal="true"><button class="ac-x" aria-label="إغلاق">✕</button><h2>الاشتراك في الدورة</h2><p><b>' + esc(c.title) + '</b> — ' + money(c) + '</p>' +
      '<pre class="ac-instr">' + esc(CFG.paymentInstructions || '') + '</pre>' +
      '<div class="ac-code"><b>عندك كود تفعيل؟</b><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="pCode" dir="ltr" placeholder="CSCA-XXXX-XXXX" autocapitalize="characters" style="margin:0"><button class="btn gold" id="pRedeem">فعّل</button></div><p class="muted" id="pCodeMsg" style="margin:4px 0 0"></p></div>' +
      '<label>رقم الحوالة أو اسم المُحوِّل<input id="pRef" maxlength="120"></label>' +
      '<label>صورة الإيصال (اختياري لكنه يُسرّع التفعيل)<input id="pFile" type="file" accept="image/*,application/pdf"></label>' +
      '<label>ملاحظة (اختياري)<input id="pNote" maxlength="200"></label>' +
      '<div class="row" style="justify-content:flex-end;gap:8px"><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(CFG.founderWhatsApp || '#') + '">واتساب للاستفسار</a><button class="btn gold" id="pGo">أرسل طلب الاشتراك</button></div><p class="muted" id="pMsg"></p></div>';
    document.body.appendChild(ov);
    const close = () => ov.remove();
    signedIn().then(ok => {
      if (ok) return;
      const w = document.createElement('div'); w.className = 'ac-code';
      w.innerHTML = '<b>للاشتراك سجّل الدخول بالبريد أولًا</b><p class="muted" style="margin:2px 0 6px">حساب الدورات منفصل عن حفظ التقدم؛ أنشئه مرة واحدة.</p>';
      w.appendChild(emailForm(() => { close(); toast('تم تسجيل الدخول'); subscribeSheet(c); }));
      ov.querySelector('.ac-instr').insertAdjacentElement('afterend', w);
    });
    ov.querySelector('.ac-x').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
    ov.querySelector('#pRedeem').onclick = async () => {
      const m = $('#pCodeMsg', ov), code = $('#pCode', ov).value.trim();
      if (!code) { m.textContent = 'أدخل الكود.'; return; }
      if (!(await signedIn())) { m.textContent = 'سجّل الدخول أولًا ثم أدخل الكود.'; return; }
      m.textContent = '…';
      try { await DB.redeem(code); close(); toast('تم تفعيل اشتراكك. بالتوفيق!'); vCourse($('#view')); }
      catch (e) { m.textContent = /invalid_code/.test(e.message || '') ? 'الكود غير صحيح أو مستخدم من قبل.' : 'تعذّر التفعيل: ' + (e.message || e); }
    };
    ov.querySelector('#pGo').onclick = async () => {
      const msg = $('#pMsg', ov), go = $('#pGo', ov);
      if (!(await signedIn())) { msg.textContent = 'سجّل الدخول بحساب Google أولًا (ليس الدخول التجريبي) ثم أعد المحاولة.'; return; }
      const reference = $('#pRef', ov).value.trim(); if (!reference) { msg.textContent = 'أدخل رقم الحوالة أو اسم المُحوِّل.'; return; }
      go.disabled = true; msg.textContent = 'جارٍ الإرسال…';
      try { await DB.pay({ course_id: c.id, reference, note: $('#pNote', ov).value.trim(), file: $('#pFile', ov).files[0] || null }); close(); toast('وصلنا طلبك، سيُفعَّل اشتراكك بعد مراجعة الحوالة.'); vCourse($('#view')); }
      catch (e) { go.disabled = false; msg.textContent = 'تعذّر الإرسال: ' + (e.message || e); }
    };
  }

  async function vWatch(v) {
    const lid = seg()[1];
    v.innerHTML = '<div class="ac-wrap"><p class="muted">جارٍ التحميل…</p></div>';
    try {
      await READY;
      const l = await DB.lesson(lid);
      if (!l) { v.innerHTML = '<div class="ac-wrap"><div class="ac-box ac-pad"><h2>🔒 هذا الدرس مغلق</h2><p>اشترك في الدورة لمشاهدته.</p><a class="btn gold" href="#/courses">الدورات</a></div></div>'; return; }
      const [c, outline, comments] = await Promise.all([DB.course(l.course_id), DB.outline(l.course_id), DB.comments(lid).catch(() => [])]);
      const prof = await DB.profile().catch(() => null), mine = await DB.myCourseIds().catch(() => []);
      const owned = mine.includes(l.course_id) || (prof && prof.is_admin && !asStudent());
      const idx = outline.findIndex(x => x.id === lid), next = outline.slice(idx + 1).find(x => owned || x.is_free_preview);
      let media = '';
      if (l.kind === 'video') {
        const url = l.video_path ? await DB.signed('course-videos', l.video_path) : l.video_url;
        media = url ? '<div class="ac-player" id="acPlayer">' + playerHtml(url) + '</div>' : '<div class="ac-player empty"><span>لم يُرفع فيديو لهذا الدرس بعد</span></div>';
      }
      const files = Array.isArray(l.files) ? l.files : [];
      let tab = 'explain';
      const draw = async () => {
        $$('#acTabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
        const body = $('#acBody');
        if (tab === 'explain') body.innerHTML = '<div class="ac-box ac-pad ac-rich" id="acRich">' + (l.content ? rich(l.content) : '<p class="muted">لا يوجد شرح مكتوب لهذا الدرس.</p>') + '</div>';
        else if (tab === 'files') {
          const urls = await Promise.all(files.map(f => DB.signed('course-files', f.path).catch(() => '')));
          body.innerHTML = '<div class="ac-box">' + (files.length ? files.map((f, i) => '<a class="ac-file" target="_blank" rel="noopener" href="' + esc(urls[i]) + '">📄 <span>' + esc(f.name) + '</span><em>تحميل ↓</em></a>').join('') : '<p class="muted" style="padding:14px">لا توجد ملفات لهذا الدرس.</p>') + '</div>';
        } else {
          body.innerHTML = '<div class="ac-box ac-pad"><div id="acCm">' + (comments.length ? comments.map(cm => '<div class="ac-cm"><b>' + esc(cm.user_name || 'طالب') + '</b><small class="muted"> ' + esc(new Date(cm.created_at).toLocaleDateString('ar')) + '</small><p>' + esc(cm.body) + '</p></div>').join('') : '<p class="muted">لا توجد أسئلة بعد. كن أول من يسأل.</p>') + '</div><form id="acCmF" class="ac-cmf"><textarea id="acCmT" rows="2" maxlength="2000" placeholder="اكتب سؤالك أو تعليقك…" required></textarea><button class="btn gold">إرسال</button></form></div>';
          $('#acCmF').onsubmit = async e => { e.preventDefault(); try { await DB.addComment(lid, $('#acCmT').value.trim()); vWatch($('#view')); } catch (x) { err(x); } };
        }
      };
      v.innerHTML = '<div class="ac-wrap ac-watch" id="acWatch"><div class="crumbs"><a href="#/courses">الدورات</a> / <a href="#/course/' + l.course_id + '">' + esc(c ? c.title : '') + '</a></div>' + media +
        '<div class="ac-chips"><button data-a="full">⛶<span>ملء الشاشة</span></button><button data-a="wide">⇔<span>توسيع</span></button><button data-a="ask">?<span>طرح سؤال</span></button><button data-a="pdf" class="red">PDF<span>تصدير</span></button></div>' +
        '<h1 class="ac-title">' + esc(l.title) + '</h1><div class="ac-tabs" id="acTabs"><button data-t="explain" class="on">الشرح</button><button data-t="files">الملفات' + (files.length ? ' <i>' + EA(files.length) + '</i>' : '') + '</button><button data-t="talk">المناقشة <i>' + EA(comments.length) + '</i></button></div><div id="acBody"></div>' +
        (next ? '<a class="btn gold ac-next" href="#/watch/' + next.id + '">التالي ‹</a>' : '') + '</div>';
      $$('#acTabs [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
      $$('.ac-chips [data-a]').forEach(b => b.onclick = () => {
        const a = b.dataset.a, p = $('#acPlayer');
        if (a === 'full') { const el = p && (p.requestFullscreen ? p : null); if (el) el.requestFullscreen(); else toast('لا يوجد فيديو'); }
        else if (a === 'wide') $('#acWatch').classList.toggle('wide');
        else if (a === 'ask') { tab = 'talk'; draw(); $('#acBody').scrollIntoView({ behavior: 'smooth' }); }
        else if (a === 'pdf') { document.body.classList.add('ac-printing'); window.print(); setTimeout(() => document.body.classList.remove('ac-printing'), 500); }
      });
      draw();
    } catch (e) { v.innerHTML = '<div class="ac-wrap"><div class="ac-demo">' + esc(e.message || e) + '</div></div>'; }
  }

  /* ------------------------------------------------------------------ admin studio */
  async function vStudio(v) {
    await READY;
    const prof = await DB.profile().catch(() => null);
    if (!prof || !prof.is_admin) {
      const who = prof && prof.email ? '<p>أنت داخل الآن بالحساب <b dir="ltr">' + esc(prof.email) + '</b> وهو ليس حساب مشرف. سجّل الخروج منه وادخل ببريد المشرف.</p><button class="btn ghost" id="stOut">تسجيل الخروج من هذا الحساب</button>' : '<p>ادخل ببريد المشرف وكلمة المرور:</p>';
      v.innerHTML = '<div class="ac-wrap"><div class="ac-box ac-pad" style="max-width:460px"><h2>لوحة إدارة الدورات</h2>' + who + '<div id="stLogin"></div></div></div>';
      if (mode === 'supabase' && !(prof && prof.email)) $('#stLogin', v).appendChild(emailForm(() => vStudio(v)));
      const o = $('#stOut', v); if (o) o.onclick = async () => { await sb.auth.signOut(); vStudio(v); };
      return;
    }
    let tab = 'courses', courseId = hq('c'), lessonId = null, openNew = hq('new') === '1';
    const shell = () => {
      v.innerHTML = '<div class="ac-wrap">' + modeBanner() + '<div class="ac-head"><div><h1>إدارة الدورات</h1><p class="muted">أنشئ الدورات، ارفع الفيديوهات والملفات، وفعّل الاشتراكات.</p></div></div>' +
        '<div class="ac-tabs" id="stTabs"><button data-t="courses">الدورات والدروس</button><button data-t="codes">أكواد التفعيل</button><button data-t="pays">طلبات الدفع</button><button data-t="roster">المشتركون</button></div><div id="stBody"></div></div>';
      $$('#stTabs [data-t]').forEach(b => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; courseId = lessonId = null; shell(); body(); }; });
    };
    const body = async () => {
      const B = $('#stBody'); B.innerHTML = '<p class="muted">جارٍ التحميل…</p>';
      try {
        if (tab === 'courses') return courseId ? await courseEditor(B) : await courseList(B);
        if (tab === 'codes') return await codeTab(B);
        if (tab === 'pays') return await payList(B);
        return await roster(B);
      } catch (e) { B.innerHTML = '<div class="ac-demo">' + esc(e.message || e) + '</div>'; }
    };
    async function courseList(B) {
      const cs = await DB.courses();
      B.innerHTML = '<div class="ac-box">' + cs.map(c => '<div class="ac-lesson"><div class="ac-lt"><b>' + esc(c.title) + '</b><small>' + (c.published ? 'منشورة' : 'مسودة') + ' · ' + (Number(c.price) ? money(c) : 'مجاني') + '</small></div><button class="btn sm" data-e="' + c.id + '">تعديل</button></div>').join('') + '</div><button class="btn gold" id="newC" style="margin-top:12px">＋ دورة جديدة</button>';
      $$('[data-e]', B).forEach(b => b.onclick = () => { courseId = b.dataset.e; body(); });
      $('#newC', B).onclick = async () => { try { const c = await DB.saveCourse({ title: 'دورة جديدة', price: 100, currency: 'SAR', published: false, position: cs.length + 1 }); courseId = c.id; body(); } catch (e) { err(e); } };
    }
    async function courseEditor(B) {
      const c = await DB.course(courseId), ls = await DB.lessonFull(courseId);
      const f = (id, label, val, extra) => '<label>' + label + '<input id="' + id + '" value="' + esc(val == null ? '' : val) + '" ' + (extra || '') + '></label>';
      B.innerHTML = '<button class="btn ghost sm" id="back">→ كل الدورات</button><div class="ac-box ac-pad ac-form"><h3>بيانات الدورة</h3>' +
        f('cT', 'العنوان', c.title) + f('cS', 'عنوان فرعي', c.subtitle) + '<label>الوصف (يدعم # عناوين و - نقاط و $رياضيات$)<textarea id="cD" rows="4">' + esc(c.description || '') + '</textarea></label>' +
        '<div class="ac-2">' + f('cP', 'السعر', c.price, 'type="number" min="0" step="0.5"') + f('cC', 'العملة', c.currency) + f('cN', 'ترتيب العرض', c.position, 'type="number"') + f('cSeat', 'مقاعد متبقية (اختياري)', c.seats_left, 'type="number" min="0"') + '</div>' +
        '<label>صورة الغلاف (رابط أو ارفع صورة)<input id="cCov" value="' + esc(c.cover_url || '') + '"><input id="cCovF" type="file" accept="image/*"></label>' +
        '<label class="ac-chk"><input id="cPub" type="checkbox" ' + (c.published ? 'checked' : '') + '> منشورة (ظاهرة للطلاب)</label>' +
        '<div class="row" style="gap:8px"><button class="btn gold" id="cSave">حفظ الدورة</button><button class="btn ghost" id="cDel" style="color:#c43d3d">حذف الدورة</button></div></div>' +
        '<div class="ac-box ac-pad" style="margin-top:14px"><div class="ac-head" style="margin:0 0 8px"><h3 style="margin:0">دروس الدورة (' + EA(ls.length) + ')</h3><div class="row" style="gap:8px"><button class="btn ghost sm" id="imp">استيراد دروس الرياضيات من المنهج</button><button class="btn sm" id="addL">＋ درس جديد</button></div></div>' +
        ls.map(l => '<div class="ac-lesson"><span class="ac-lno">' + EA(l.position) + '</span><div class="ac-lt"><b>' + esc(l.title) + '</b><small>' + (l.kind === 'article' ? 'شرح مكتوب' : (l.video_path ? 'فيديو مرفوع' : l.video_url ? 'رابط فيديو' : 'بلا فيديو')) + (l.is_free_preview ? ' · مجاني' : '') + '</small></div><button class="btn ghost sm" data-l="' + l.id + '">تعديل</button></div>').join('') + '</div><div id="lEd"></div>';
      $('#back', B).onclick = () => { courseId = null; body(); };
      $('#cSave', B).onclick = async () => {
        try {
          let cov = $('#cCov', B).value.trim(); const cf = $('#cCovF', B).files[0];
          if (cf) { const p = await DB.upload('course-covers', cf, 'covers'); cov = await DB.coverUrl(p); }
          await DB.saveCourse({ id: c.id, title: $('#cT', B).value.trim() || 'بدون عنوان', subtitle: $('#cS', B).value.trim(), description: $('#cD', B).value, price: Number($('#cP', B).value) || 0, currency: $('#cC', B).value.trim() || 'SAR', position: Number($('#cN', B).value) || 0, seats_left: $('#cSeat', B).value === '' ? null : Number($('#cSeat', B).value), cover_url: cov, published: $('#cPub', B).checked });
          toast('تم حفظ الدورة'); body();
        } catch (e) { err(e); }
      };
      $('#cDel', B).onclick = async () => { if (!confirm('حذف الدورة وكل دروسها نهائيًا؟')) return; try { await DB.delCourse(c.id); courseId = null; body(); } catch (e) { err(e); } };
      $('#addL', B).onclick = () => lessonEditor({ course_id: c.id, position: ls.length, kind: 'video', title: '', files: [], is_free_preview: false });
      if (openNew) { openNew = false; $('#addL', B).click(); }
      $$('[data-l]', B).forEach(b => b.onclick = () => lessonEditor(ls.find(x => x.id === b.dataset.l)));
      $('#imp', B).onclick = async () => {
        if (!confirm('سيُنشأ درس لكل درس رياضيات في المنهج (بشرحه المكتوب) لتضيف فيديوهاتك عليها. متابعة؟')) return;
        try {
          const m = M(); const items = []; m.CUR.subjects.filter(s => s.id === 'math').forEach(s => s.units.forEach(u => u.lessons.forEach(l => items.push(l))));
          let pos = ls.length;
          for (const l of items) {
            const x = m.LESSONS[l.id] || {}, g = k => x[k] && (x[k].ar || '');
            const parts = []; if (g('lead')) parts.push(g('lead'));
            if (x.ki && x.ki.ar) { parts.push('# الأفكار الأساسية'); x.ki.ar.forEach(k => parts.push('- ' + k)); }
            if (x.f && x.f.length) { parts.push('# القوانين والصيغ'); x.f.forEach(q => parts.push('- $' + q.m + '$' + (q.l ? ' — ' + q.l.ar : ''))); }
            if (x.ex) { parts.push('# مثال محلول'); parts.push(x.ex.q.ar); String(x.ex.s.ar).split('\n').forEach(t => parts.push('- ' + t)); }
            if (g('tip')) parts.push('**نصيحة:** ' + g('tip')); if (g('trap')) parts.push('**فخ شائع:** ' + g('trap'));
            await DB.saveLesson({ course_id: c.id, position: pos++, title: l.title.ar, kind: 'video', content: parts.join('\n'), files: [], is_free_preview: false });
          }
          toast('تم استيراد ' + items.length + ' درسًا'); body();
        } catch (e) { err(e); }
      };
    }
    function lessonEditor(l) {
      const E = $('#lEd'); const files = (l.files || []).slice();
      E.innerHTML = '<div class="ac-box ac-pad ac-form" id="lForm"><h3>' + (l.id ? 'تعديل الدرس' : 'درس جديد') + '</h3>' +
        '<label>عنوان الدرس<input id="lT" value="' + esc(l.title) + '"></label><div class="ac-2"><label>الترتيب<input id="lP" type="number" value="' + esc(l.position) + '"></label><label>المدة (دقائق)<input id="lD" type="number" value="' + esc(l.duration_min || '') + '"></label>' +
        '<label>النوع<select id="lK"><option value="video"' + (l.kind === 'video' ? ' selected' : '') + '>فيديو</option><option value="article"' + (l.kind === 'article' ? ' selected' : '') + '>شرح مكتوب فقط</option></select></label></div>' +
        '<label class="ac-chk"><input id="lF" type="checkbox" ' + (l.is_free_preview ? 'checked' : '') + '> درس مجاني (معاينة لغير المشتركين)</label>' +
        '<div id="vidBox"><label>رفع فيديو (الحد الأقصى حسب خطة Supabase، غالبًا 50MB — للفيديوهات الأكبر استخدم رابطًا)<input id="lVF" type="file" accept="video/*"></label>' + (l.video_path ? '<p class="muted">فيديو مرفوع حاليًا: ' + esc(l.video_path) + ' <label class="ac-chk"><input id="lVR" type="checkbox"> إزالته</label></p>' : '') +
        '<label>أو رابط فيديو (YouTube غير مدرج / Vimeo / Bunny / mp4)<input id="lVU" dir="ltr" value="' + esc(l.video_url || '') + '"></label></div>' +
        '<label>الشرح المكتوب (<code># عنوان</code> · <code>- نقطة</code> · <code>**غامق**</code> · <code>$س^2$</code> للرياضيات)<textarea id="lC" rows="10">' + esc(l.content || '') + '</textarea></label>' +
        '<div><b>الملفات المرفقة</b><div id="fList"></div><input id="lFF" type="file" multiple></div>' +
        '<div class="row" style="gap:8px"><button class="btn gold" id="lSave">حفظ الدرس</button>' + (l.id ? '<button class="btn ghost" id="lDel" style="color:#c43d3d">حذف الدرس</button>' : '') + '<button class="btn ghost" id="lCancel">إغلاق</button></div><p class="muted" id="lMsg"></p></div>';
      const drawF = () => { $('#fList', E).innerHTML = files.map((f, i) => '<div class="ac-file"><span>📄 ' + esc(f.name) + '</span><button class="btn ghost sm" data-rm="' + i + '">إزالة</button></div>').join('') || '<p class="muted">لا ملفات.</p>'; $$('[data-rm]', E).forEach(b => b.onclick = () => { files.splice(+b.dataset.rm, 1); drawF(); }); };
      drawF(); E.scrollIntoView({ behavior: 'smooth' });
      const kind = () => { $('#vidBox', E).style.display = $('#lK', E).value === 'video' ? '' : 'none'; }; $('#lK', E).onchange = kind; kind();
      $('#lCancel', E).onclick = () => { E.innerHTML = ''; };
      if ($('#lDel', E)) $('#lDel', E).onclick = async () => { if (!confirm('حذف هذا الدرس؟')) return; try { await DB.delLesson(l.id); body(); } catch (e) { err(e); } };
      $('#lSave', E).onclick = async () => {
        const msg = $('#lMsg', E), btn = $('#lSave', E); btn.disabled = true;
        try {
          let video_path = l.video_path || null; const vf = $('#lVF', E).files[0];
          if ($('#lVR', E) && $('#lVR', E).checked) video_path = null;
          if (vf) { msg.textContent = 'جارٍ رفع الفيديو… لا تغلق الصفحة'; video_path = await DB.upload('course-videos', vf, 'videos'); }
          for (const f of Array.from($('#lFF', E).files)) { msg.textContent = 'جارٍ رفع ' + f.name; files.push({ name: f.name, path: await DB.upload('course-files', f, 'files') }); }
          await DB.saveLesson({ id: l.id, course_id: l.course_id, title: $('#lT', E).value.trim() || 'درس بدون عنوان', position: Number($('#lP', E).value) || 0, duration_min: $('#lD', E).value === '' ? null : Number($('#lD', E).value), kind: $('#lK', E).value, is_free_preview: $('#lF', E).checked, video_path, video_url: $('#lVU', E).value.trim() || null, content: $('#lC', E).value, files });
          toast('تم حفظ الدرس'); body();
        } catch (e) { btn.disabled = false; msg.textContent = 'تعذّر الحفظ: ' + (e.message || e); }
      };
    }
    async function codeTab(B) {
      const [cs, codes] = await Promise.all([DB.courses(), DB.codes()]); const cm = {}; cs.forEach(c => cm[c.id] = c);
      B.innerHTML = '<div class="ac-box ac-pad ac-form"><h3>إنشاء كود تفعيل</h3><p class="muted">بعد أن يرسل الطالب سند التحويل، أنشئ له كودًا وأرسله له؛ يدخله في «اشترك الآن» فيُفتح اشتراكه. الكود يعمل مرة واحدة.</p><div class="ac-2"><label>الدورة<select id="kC">' + cs.map(c => '<option value="' + c.id + '">' + esc(c.title) + '</option>').join('') + '</select></label><label>اسم الطالب (للتذكير)<input id="kN"></label><label>العدد<input id="kK" type="number" min="1" max="100" value="1"></label></div><button class="btn gold" id="kGo">إنشاء</button></div>' +
        '<div class="ac-box" style="margin-top:14px">' + (codes.length ? codes.map(c => '<div class="ac-lesson"><div class="ac-lt"><b dir="ltr" style="text-align:start;font-family:monospace">' + esc(c.code) + '</b><small>' + esc(c.note || '') + (c.note ? ' · ' : '') + esc(cm[c.course_id] ? cm[c.course_id].title : '') + '</small></div>' +
          (c.used_by ? '<span class="ac-badge ok">مستخدم</span>' : '<div class="ac-act"><button class="btn ghost sm" data-cp="' + esc(c.code) + '">نسخ</button><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('كود تفعيل دورة CSCA: ' + c.code + '\nأدخله في زر «اشترك الآن» داخل الدورة.') + '">واتساب</a></div>') + '</div>').join('') : '<p class="muted" style="padding:14px">لا توجد أكواد بعد.</p>') + '</div>';
      $$('[data-cp]', B).forEach(b => b.onclick = () => { navigator.clipboard.writeText(b.dataset.cp).then(() => toast('تم النسخ')); });
      $('#kGo', B).onclick = async () => { try { const n = Math.max(1, Math.min(100, Number($('#kK', B).value) || 1)); await DB.genCodes($('#kC', B).value, n, $('#kN', B).value.trim()); toast('تم إنشاء ' + n + ' كود'); body(); } catch (e) { err(e); } };
    }
    async function payList(B) {
      const [ps, cs] = await Promise.all([DB.pays(), DB.courses()]); const cm = {}; cs.forEach(c => cm[c.id] = c);
      const lab = { pending: 'قيد المراجعة', approved: 'مُفعَّل', rejected: 'مرفوض' };
      B.innerHTML = '<div class="ac-box ac-pad ac-form"><h3>تفعيل يدوي بالبريد</h3><div class="ac-2"><label>بريد الطالب (يجب أن يكون قد سجّل الدخول مرة)<input id="gE" dir="ltr" type="email"></label><label>الدورة<select id="gC">' + cs.map(c => '<option value="' + c.id + '">' + esc(c.title) + '</option>').join('') + '</select></label></div><button class="btn sm" id="gGo">تفعيل</button></div>' +
        '<div class="ac-box" style="margin-top:14px">' + (ps.length ? ps.map(p => '<div class="ac-lesson ac-pay"><div class="ac-lt"><b>' + esc(p.user_name || p.user_email) + '</b><small>' + esc(p.user_email || '') + ' · ' + esc(cm[p.course_id] ? cm[p.course_id].title : '') + '</small><small>الحوالة: ' + esc(p.reference || '—') + (p.note ? ' · ' + esc(p.note) : '') + ' · ' + esc(new Date(p.created_at).toLocaleString('ar')) + '</small>' +
          (p.receipt_path ? '<small><a href="#" data-rc="' + esc(p.receipt_path) + '">عرض الإيصال</a></small>' : '') + '</div><div class="ac-act"><span class="ac-badge ' + (p.status === 'approved' ? 'ok' : p.status === 'pending' ? 'warn' : '') + '">' + lab[p.status] + '</span>' +
          (p.status === 'pending' ? '<button class="btn sm" data-ap="' + p.id + '">تفعيل</button><button class="btn ghost sm" data-rj="' + p.id + '">رفض</button>' : '') + '</div></div>').join('') : '<p class="muted" style="padding:14px">لا توجد طلبات.</p>') + '</div>';
      $$('[data-ap]', B).forEach(b => b.onclick = async () => { try { await DB.approve(b.dataset.ap); toast('تم التفعيل'); body(); } catch (e) { err(e); } });
      $$('[data-rj]', B).forEach(b => b.onclick = async () => { try { await DB.reject(b.dataset.rj); body(); } catch (e) { err(e); } });
      $$('[data-rc]', B).forEach(a => a.onclick = async e => { e.preventDefault(); try { window.open(await DB.signed('receipts', a.dataset.rc), '_blank', 'noopener'); } catch (x) { err(x); } });
      $('#gGo', B).onclick = async () => { try { await DB.grant($('#gE', B).value.trim(), $('#gC', B).value); toast('تم التفعيل'); } catch (e) { err(e); } };
    }
    async function roster(B) {
      const [r, cs] = await Promise.all([DB.roster(), DB.courses()]); const cm = {}; cs.forEach(c => cm[c.id] = c);
      B.innerHTML = '<div class="ac-box">' + (r.length ? r.map(x => '<div class="ac-lesson"><div class="ac-lt"><b>' + esc(x.profile.name || x.user_id) + '</b><small>' + esc(x.profile.email || '') + ' · ' + esc(cm[x.course_id] ? cm[x.course_id].title : '') + '</small></div><button class="btn ghost sm" data-rv="' + x.user_id + '|' + x.course_id + '" style="color:#c43d3d">إلغاء الاشتراك</button></div>').join('') : '<p class="muted" style="padding:14px">لا يوجد مشتركون بعد.</p>') + '</div>';
      $$('[data-rv]', B).forEach(b => b.onclick = async () => { if (!confirm('إلغاء اشتراك هذا الطالب؟')) return; const [u, c] = b.dataset.rv.split('|'); try { await DB.revoke(u, c); body(); } catch (e) { err(e); } });
    }
    shell(); body();
  }

  /* ------------------------------------------------------------------ wiring */
  const F = window.MEEP_FEATURES;
  mountEmailLogin();
  if (F) {
    Object.assign(F.views, { courses: vCourses, course: vCourse, watch: vWatch, studio: vStudio });
    const nav0 = F.nav; F.nav = () => [['courses', '🎓', 'الدورات']].concat(nav0());
  }
  /* Email + password sign-in (Supabase Auth). onDone(user) runs after a session exists. */
  function emailForm(onDone, title) {
    const box = document.createElement('div'); box.className = 'ac-login';
    box.innerHTML = (title ? '<div class="ac-or"><span>' + title + '</span></div>' : '') +
      '<input class="eN hidden" placeholder="الاسم (للحساب الجديد)" autocomplete="name">' +
      '<input class="eE" type="email" dir="ltr" placeholder="البريد الإلكتروني" autocomplete="email">' +
      '<input class="eP" type="password" dir="ltr" placeholder="كلمة المرور (٨ أحرف على الأقل)" autocomplete="current-password">' +
      '<button class="btn eGo" type="button" style="width:100%;justify-content:center">دخول</button>' +
      '<button class="btn ghost eMode" type="button" style="width:100%;justify-content:center">ليس لديك حساب؟ أنشئ حسابًا</button><p class="gate-note eMsg" style="color:var(--bad);margin:0"></p>';
    const q = c => box.querySelector('.' + c);
    let signup = false;
    q('eMode').onclick = () => { signup = !signup; q('eN').classList.toggle('hidden', !signup); q('eGo').textContent = signup ? 'إنشاء الحساب' : 'دخول'; q('eMode').textContent = signup ? 'لديك حساب؟ سجّل الدخول' : 'ليس لديك حساب؟ أنشئ حسابًا'; };
    const go = async () => {
      const msg = q('eMsg'), email = q('eE').value.trim(), password = q('eP').value;
      if (!email || password.length < 8) { msg.textContent = 'أدخل البريد وكلمة مرور من ٨ أحرف على الأقل.'; return; }
      msg.textContent = '…'; q('eGo').disabled = true;
      try {
        await READY; if (!sb) throw new Error('الخدمة غير متاحة الآن');
        const name = q('eN').value.trim();
        const r = signup ? await sb.auth.signUp({ email, password, options: { data: { full_name: name } } }) : await sb.auth.signInWithPassword({ email, password });
        if (r.error) throw r.error;
        if (!r.data.session) { msg.style.color = 'var(--ok)'; msg.textContent = 'تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.'; q('eGo').disabled = false; return; }
        const u = r.data.user; onDone({ sub: u.id, name: name || (u.user_metadata && u.user_metadata.full_name) || u.email, email: u.email, picture: '' });
      } catch (e) {
        q('eGo').disabled = false;
        msg.textContent = /Invalid login/i.test(e.message) ? 'البريد أو كلمة المرور غير صحيحة.' : /already/i.test(e.message) ? 'هذا البريد مسجّل مسبقًا — سجّل الدخول.' : (e.message || 'تعذّر الدخول');
      }
    };
    q('eGo').onclick = go; q('eP').onkeydown = e => { if (e.key === 'Enter') go(); };
    return box;
  }
  function mountEmailLogin() {
    READY.then(() => {
      const card = $('.gate-card');
      if (mode !== 'supabase' || !card || $('#emailBox')) return;
      const box = emailForm(u => window.MEEP_SIGNIN(u), 'أو بالبريد الإلكتروني'); box.id = 'emailBox';
      const anchor = $('#gbtn', card) || $('.gate-or', card) || $('#previewBox', card);
      if (anchor && anchor.id === 'gbtn') anchor.insertAdjacentElement('afterend', box);
      else if (anchor) anchor.insertAdjacentElement('beforebegin', box);
      else card.appendChild(box);
    });
  }
  async function changePassword() {
    const pw = prompt('كلمة المرور الجديدة (٨ أحرف على الأقل):'); if (!pw) return;
    if (pw.length < 8) return toast('كلمة المرور قصيرة');
    const r = await sb.auth.updateUser({ password: pw }); r.error ? err(r.error) : toast('تم تغيير كلمة المرور');
  }
  window.MEEP_ACADEMY = {
    mountEmailLogin,
    // Called by app.js with the Google credential after sign-in, so database rules know who the student is.
    async onGoogle(credential) { await READY; if (sb) { try { await sb.auth.signInWithIdToken({ provider: 'google', token: credential }); } catch (e) { console.warn('Supabase sign-in failed', e); } } },
    async onSignOut() { await READY; if (sb) { try { await sb.auth.signOut(); } catch (e) { } } }
  };
})();
