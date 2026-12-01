/* ==========================================================================
   Free study assistant — no API key, no server.
   1) Quick assistant: answers from the platform's own content (instant, offline).
   2) On-device AI (optional): an open model (Qwen2.5‑1.5B) run in the browser via
      WebLLM + WebGPU. Downloaded once (~1 GB) and cached by the browser.
   ========================================================================== */
(function () {
  'use strict';
  const WEBLLM_URL = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.87/+esm';
  const MODEL_ID = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
  const M = () => window.MEEP;
  const lang = () => document.documentElement.lang || 'ar';
  const tx = (ar, en, zh) => ({ ar, en, zh })[lang()] || en;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  let ctx = null;            // { kind: 'q', q } | { kind: 'lesson', l }
  let engine = null, loading = false, aiOn = false, history = [];

  /* ------------------------------------------------------------- UI shell */
  function build() {
    if (document.getElementById('asst')) return;
    const fab = document.createElement('button');
    fab.id = 'asstFab'; fab.className = 'asst-fab'; fab.type = 'button';
    fab.innerHTML = '🤖 <span>' + tx('المساعد', 'Assistant', '助手') + '</span>';
    fab.onclick = () => toggle(true);
    const box = document.createElement('section');
    box.id = 'asst'; box.className = 'asst hidden'; box.setAttribute('aria-label', 'Assistant');
    box.innerHTML = `
      <header class="asst-h"><b>🤖 ${tx('المساعد الدراسي', 'Study assistant', '学习助手')}</b>
        <div class="seg asst-mode"><button data-m="0" class="on">${tx('سريع', 'Quick', '快速')}</button><button data-m="1">${tx('ذكاء اصطناعي', 'AI', 'AI')}</button></div>
        <button class="asst-x" aria-label="close">✕</button></header>
      <div class="asst-ctx"></div>
      <div class="asst-log" aria-live="polite"></div>
      <div class="asst-chips"></div>
      <form class="asst-in"><input autocomplete="off" placeholder="${tx('اكتب سؤالك… مثال: قانون نيوتن الثاني', 'Ask… e.g. Newton’s second law', '输入问题… 例如：牛顿第二定律')}"><button class="btn sm">➤</button></form>`;
    document.body.append(fab, box);
    box.querySelector('.asst-x').onclick = () => toggle(false);
    box.querySelector('form').onsubmit = e => { e.preventDefault(); const i = box.querySelector('input'); const v = i.value.trim(); if (!v) return; i.value = ''; ask(v); };
    box.querySelectorAll('.asst-mode button').forEach(b => b.onclick = () => setMode(b.dataset.m === '1'));
    greet();
  }
  function toggle(open) {
    build();
    document.getElementById('asst').classList.toggle('hidden', !open);
    document.getElementById('asstFab').classList.toggle('hidden', open);
    if (open) setTimeout(() => document.querySelector('#asst input').focus(), 50);
  }
  function log() { return document.querySelector('#asst .asst-log'); }
  function say(html, who) {
    const d = document.createElement('div'); d.className = 'asst-msg ' + (who || 'bot'); d.innerHTML = html;
    log().appendChild(d); log().scrollTop = log().scrollHeight; return d;
  }
  function chips(list) {
    const c = document.querySelector('#asst .asst-chips'); c.innerHTML = '';
    list.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = label; b.onclick = fn; c.appendChild(b); });
  }
  function setCtxBar() {
    const bar = document.querySelector('#asst .asst-ctx');
    if (!ctx) { bar.innerHTML = ''; return; }
    const title = ctx.kind === 'q' ? '❓ ' + tx('السؤال', 'Question', '题目') + ' ' + esc(ctx.q.id) : '📘 ' + esc(M().L(ctx.l.title));
    bar.innerHTML = '<span>' + title + '</span> <button class="pill" type="button">✕</button>';
    bar.querySelector('button').onclick = () => { ctx = null; setCtxBar(); defaultChips(); };
  }
  function greet() {
    say(tx('أهلًا! أنا مساعدك المجاني. اسألني عن أي درس أو قانون أو كلمة صينية، أو افتح أي سؤال واضغط «🤖 اسأل المساعد» لأعطيك تلميحًا أو الحل خطوة بخطوة.',
      'Hi! I’m your free assistant. Ask about any lesson, law or Chinese word — or open a question and press “🤖 Ask the assistant” for a hint or a step‑by‑step solution.',
      '你好！我是免费学习助手。可以问我任何课程、公式或中文词语；也可以在题目里点“🤖 问助手”获取提示或分步解析。'));
    defaultChips();
  }
  function defaultChips() {
    chips([[tx('ماذا أراجع؟', 'What should I review?', '我该复习什么？'), () => ask(tx('ماذا أراجع؟', 'What should I review?', '我该复习什么？'))],
      [tx('قوانين الفيزياء', 'Physics laws', '物理公式'), () => ask(tx('قانون نيوتن', 'Newton law', '牛顿'))],
      [tx('ترجم: 速度', 'Translate: 速度', '翻译：速度'), () => ask('速度')],
      [tx('سؤال عشوائي', 'Random question', '随机一题'), () => { location.hash = '#/practice?n=10'; toggle(false); }]]);
  }

  /* -------------------------------------------------------- context entry */
  function openFor(q) {
    ctx = { kind: 'q', q }; toggle(true); setCtxBar();
    say(tx('فتحت لك هذا السؤال. ماذا تريد؟', 'Got this question. What would you like?', '已打开这道题。你需要什么帮助？'));
    qChips();
  }
  function openForLesson(lid) {
    const l = M().CUR.lessonById[lid]; if (!l) return;
    ctx = { kind: 'lesson', l }; toggle(true); setCtxBar();
    say(tx('أنا معك في درس «', 'I’m with you on “', '我们来学习“') + esc(M().L(l.title)) + tx('». ماذا تحتاج؟', '”. What do you need?', '”。需要什么？'));
    chips([[tx('القوانين', 'Formulas', '公式'), () => showFormulas(l)], [tx('ملخص', 'Summary', '要点'), () => showSummary(l)], [tx('أسئلة تدريب', 'Practice', '练习'), () => { location.hash = '#/practice?s=' + l.s + '&l=' + l.id + '&n=10'; toggle(false); }]]
      .concat(aiOn ? [[tx('اشرح لي ببساطة', 'Explain simply', '简单讲解'), () => ask(tx('اشرح لي هذا الدرس ببساطة مع مثال', 'Explain this lesson simply with an example', '用简单的话加例子讲解这节课'))]] : []));
  }
  function qChips() {
    chips([[tx('💡 تلميح', '💡 Hint', '💡 提示'), hint], [tx('🪜 الخطوة التالية', '🪜 Next step', '🪜 下一步'), nextStep], [tx('✅ الحل كاملًا', '✅ Full solution', '✅ 完整解析'), fullSol],
      [tx('📘 الدرس المرتبط', '📘 Related lesson', '📘 相关课程'), relLesson], [tx('🔁 سؤال مشابه', '🔁 Similar question', '🔁 类似题'), similar]]
      .concat(aiOn ? [[tx('🤖 اشرح بطريقة أخرى', '🤖 Explain differently', '🤖 换种方式讲'), () => ask(tx('اشرح لي حل هذا السؤال بطريقة أبسط', 'Explain the solution to this question more simply', '请更简单地讲解这道题的解法'))]] : []));
  }
  /* ---------------------------------------------------- question helpers */
  function steps(q) { return String(M().L(q.e) || '').split('\n').filter(Boolean); }
  function rq(text) { return M().R(text, q2ctx(ctx.q)); }
  function q2ctx(q) { const l = M().CUR.lessonById[q.l]; return q.s === 'chinese' ? 'none' : (l && l.ctx) || ({ math: 'math', physics: 'phys', chemistry: 'chem' })[q.s]; }
  let stepIdx = 0;
  function hint() {
    const q = ctx.q, l = M().CUR.lessonById[q.l], c = (window.LESSONS || {})[q.l] || {};
    let h = '💡 ' + tx('هذا السؤال من درس «', 'This is from the lesson “', '本题属于“') + esc(M().L(l.title)) + tx('».', '”.', '”。');
    if (c.f && c.f.length) h += '<br>' + tx('فكّر في هذا القانون:', 'Think about:', '想想这个公式：') + ' ' + MathR.renderMath(c.f[0].m, { lang: lang(), ctx: q2ctx(q) });
    if (c.tip) h += '<br><small>' + M().R(M().L(c.tip), q2ctx(q)) + '</small>';
    say(h); stepIdx = 0;
  }
  function nextStep() {
    const s = steps(ctx.q);
    if (stepIdx >= s.length) { say(tx('هذه كل الخطوات ✅', 'That’s all the steps ✅', '已经是全部步骤 ✅')); return; }
    say('🪜 ' + tx('الخطوة', 'Step', '第') + ' ' + M().N(stepIdx + 1) + (lang() === 'zh' ? '步' : '') + ': ' + rq(s[stepIdx])); stepIdx++;
  }
  function fullSol() { say('✅ <ol>' + steps(ctx.q).map(x => '<li>' + rq(x) + '</li>').join('') + '</ol>'); }
  function relLesson() { const l = M().CUR.lessonById[ctx.q.l]; say('📘 <a href="#/lesson/' + l.id + '">' + esc(M().L(l.title)) + '</a>'); }
  function similar() {
    const pool = M().BANK.filter(x => x.l === ctx.q.l && x.id !== ctx.q.id); const x = pool[Math.floor(Math.random() * pool.length)];
    if (x) say('🔁 <a href="#/q/' + x.id + '">' + tx('افتح سؤالًا مشابهًا', 'Open a similar question', '打开类似题') + ' (' + esc(x.id) + ')</a>');
  }
  function showFormulas(l) {
    const c = (window.LESSONS || {})[l.id] || {};
    if (!c.f) return say(tx('لا توجد قوانين لهذا الدرس.', 'No formulas for this lesson.', '本课没有公式。'));
    say('∑ <b>' + esc(M().L(l.title)) + '</b><br>' + c.f.map(f => MathR.renderMath(f.m, { lang: lang(), ctx: l.ctx || 'math' }) + (f.l ? ' <small class="muted">' + esc(M().L(f.l)) + '</small>' : '')).join('<br>'));
  }
  function showSummary(l) {
    const c = (window.LESSONS || {})[l.id] || {}; const ki = c.ki ? (c.ki[lang()] || c.ki.en) : [];
    say('✦ <ul>' + ki.slice(0, 5).map(k => '<li>' + M().R(k, l.ctx || 'math') + '</li>').join('') + '</ul><a href="#/lesson/' + l.id + '">' + tx('افتح الدرس', 'Open lesson', '打开课程') + ' →</a>');
  }

  /* ------------------------------------------------------- quick engine */
  function quick(text) {
    const t = norm(text);
    // review advice
    if (/راجع|اراجع|ضعيف|review|weak|复习|薄弱/.test(t)) {
      const w = M().weak ? M().weak() : [];
      if (!w.length) return say(tx('لم تحل أسئلة كافية بعد. حل ١٠ أسئلة عشوائية وسأعرف نقاط ضعفك.', 'Not enough answers yet — solve 10 random questions and I’ll find your weak spots.', '做题还不够，先随机做 10 道题吧。') + ' <a href="#/practice?n=10">' + tx('ابدأ', 'Start', '开始') + ' →</a>');
      return say('⚠️ ' + tx('راجع هذه الدروس أولًا:', 'Review these first:', '先复习这些：') + '<ul>' + w.slice(0, 4).map(x => '<li><a href="#/lesson/' + x.l.id + '">' + esc(M().L(x.l.title)) + '</a> — ' + M().N(Math.round(x.acc * 100)) + '%</li>').join('') + '</ul>');
    }
    // Chinese / translation
    const Z = window.ZH;
    if (Z) {
      const hit = Z.words.filter(w => text.includes(w[0]) || (t.length > 2 && (norm(w[3]).includes(t) || w[2].toLowerCase() === t))).slice(0, 4);
      const idm = Z.idioms.filter(w => text.includes(w[0])).slice(0, 2);
      if (hit.length || idm.length) {
        return say(hit.map(w => '<span class="zh" style="font-size:20px">' + w[0] + '</span> <span class="py">' + w[1] + '</span> — ' + esc(lang() === 'ar' ? w[3] : w[2])).concat(idm.map(i => '<span class="zh" style="font-size:20px">' + i[0] + '</span> <span class="py">' + i[1] + '</span> — ' + esc(lang() === 'ar' ? i[3] : i[2]))).join('<br>'));
      }
    }
    // lesson search
    const words = t.split(/\s+/).filter(w => w.length > 1);
    const scored = Object.values(M().CUR.lessonById).map(l => {
      const hay = norm([l.title.ar, l.title.en, l.title.zh, l.kw || ''].join(' '));
      return { l, s: words.reduce((a, w) => a + (hay.includes(w) ? (w.length > 3 ? 2 : 1) : 0), 0) };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    if (scored.length) {
      const top = scored[0].l; showFormulas(top);
      if (scored.length > 1) say(tx('دروس قد تفيدك:', 'Related lessons:', '相关课程：') + ' ' + scored.slice(0, 4).map(x => '<a href="#/lesson/' + x.l.id + '">' + esc(M().L(x.l.title)) + '</a>').join(' · '));
      return;
    }
    say(tx('لم أجد شيئًا مطابقًا. جرّب كلمة مثل: «تسارع»، «مول»، «قطع مكافئ»، أو كلمة صينية.', 'Nothing matched. Try a word like “acceleration”, “mole”, “parabola”, or a Chinese word.', '没有找到。试试“加速度”“摩尔”“抛物线”等词。') +
      (navigator.gpu ? ' ' + tx('أو فعّل وضع «ذكاء اصطناعي» لأسئلة حرة.', 'Or switch on “AI” mode for free‑form questions.', '或开启“AI”模式自由提问。') : ''));
  }

  /* ---------------------------------------------------------- on-device AI */
  function setMode(on) {
    document.querySelectorAll('#asst .asst-mode button').forEach(b => b.classList.toggle('on', (b.dataset.m === '1') === on));
    if (!on) { aiOn = false; say(tx('الوضع السريع مفعّل.', 'Quick mode on.', '已切换到快速模式。')); return ctx && ctx.kind === 'q' ? qChips() : defaultChips(); }
    if (!navigator.gpu) {
      document.querySelectorAll('#asst .asst-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === '0'));
      return say('⚠️ ' + tx('جهازك أو متصفحك لا يدعم WebGPU، لذلك لا يمكن تشغيل الذكاء الاصطناعي عليه. استخدم Chrome أو Edge حديثًا على كمبيوتر أو أندرويد. الوضع السريع يعمل دائمًا.', 'Your browser/device lacks WebGPU, so the AI can’t run here. Use a recent Chrome or Edge on a computer or Android. Quick mode always works.', '你的浏览器不支持 WebGPU，无法运行 AI。请使用新版 Chrome/Edge。快速模式始终可用。'));
    }
    if (engine) { aiOn = true; say(tx('الذكاء الاصطناعي جاهز. اسألني ما تشاء.', 'AI ready — ask anything.', 'AI 已就绪，请提问。')); return ctx && ctx.kind === 'q' ? qChips() : null; }
    let consent = false; try { consent = localStorage.getItem('meep:ai-ok') === '1'; } catch (e) { }
    if (!consent) {
      const d = say('🤖 ' + tx('سيُنزَّل نموذج ذكاء اصطناعي مفتوح المصدر (Qwen 2.5) بحجم نحو ١ جيجابايت مرة واحدة، ثم يعمل على جهازك مجانًا ودون إنترنت تقريبًا. يُفضّل الاتصال بشبكة Wi‑Fi.', 'An open‑source AI model (Qwen 2.5, about 1 GB) will download once, then run free on your device. Wi‑Fi recommended.', '将一次性下载约 1 GB 的开源模型 (Qwen 2.5)，之后在本机免费运行。建议使用 Wi‑Fi。') + '<br><button class="btn sm" type="button">' + tx('موافق، نزّل', 'OK, download', '确定下载') + '</button>');
      d.querySelector('button').onclick = () => { try { localStorage.setItem('meep:ai-ok', '1'); } catch (e) { } d.querySelector('button').remove(); loadAI(); };
      return;
    }
    loadAI();
  }
  async function loadAI() {
    if (loading) return; loading = true;
    const p = say('⏳ ' + tx('جارٍ تحميل النموذج…', 'Loading model…', '正在加载模型…') + ' <span class="asst-pct">0%</span><div class="bar"><i style="width:0%"></i></div>');
    try {
      const webllm = await import(WEBLLM_URL);
      engine = await webllm.CreateMLCEngine(MODEL_ID, { initProgressCallback: r => {
        const pct = Math.round((r.progress || 0) * 100); p.querySelector('.asst-pct').textContent = pct + '%'; p.querySelector('i').style.width = pct + '%';
      } });
      aiOn = true; p.innerHTML = '✅ ' + tx('الذكاء الاصطناعي جاهز على جهازك. اسألني بحرية.', 'On‑device AI ready. Ask freely.', '本机 AI 已就绪。');
      if (ctx && ctx.kind === 'q') qChips();
    } catch (e) {
      p.innerHTML = '⚠️ ' + tx('تعذّر تحميل النموذج (ذاكرة الجهاز أو الاتصال). الوضع السريع ما زال يعمل.', 'Could not load the model (memory or network). Quick mode still works.', '模型加载失败（内存或网络）。快速模式仍可用。') + '<br><small class="muted">' + esc(e && e.message) + '</small>';
      document.querySelectorAll('#asst .asst-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === '0'));
    }
    loading = false;
  }
  function systemPrompt() {
    const L = { ar: 'Arabic', en: 'English', zh: 'Simplified Chinese' }[lang()];
    let s = 'You are a friendly tutor on the Middle East Educational Platform helping a student prepare for the CSCA exam (China Scholastic Competency Assessment: mathematics, physics, chemistry, Chinese). ' +
      'Always answer in ' + L + '. Be short, clear and step by step. Write formulas in plain text. If you are not sure, say so and suggest the related lesson instead of guessing. Do not invent exam facts.';
    if (ctx && ctx.kind === 'q') {
      const q = ctx.q, Lt = x => typeof x === 'string' ? x : (x.en || x.zh || x.ar);
      s += '\n\nThe student is looking at this multiple-choice question:\n' + Lt(q.q) + '\nOptions: ' + q.o.map((o, i) => 'ABCD'[i] + ') ' + Lt(o)).join('  ') +
        '\nCorrect answer: ' + 'ABCD'[q.a] + '\nOfficial explanation: ' + Lt(q.e) + '\nUse the official explanation; do not contradict it.';
    } else if (ctx && ctx.kind === 'lesson') {
      const c = (window.LESSONS || {})[ctx.l.id] || {};
      s += '\n\nCurrent lesson: ' + ctx.l.title.en + '. Key ideas: ' + ((c.ki && c.ki.en) || []).join(' | ');
    }
    return s.replace(/\$|\\u\{|\\ce\{|\\frac|\\/g, '');
  }
  async function aiAsk(text) {
    const out = say('<span class="asst-typing">…</span>');
    history.push({ role: 'user', content: text });
    const msgs = [{ role: 'system', content: systemPrompt() }].concat(history.slice(-6));
    let acc = '';
    try {
      const stream = await engine.chat.completions.create({ messages: msgs, stream: true, temperature: 0.4, max_tokens: 600 });
      for await (const ch of stream) { acc += (ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content) || ''; out.innerHTML = esc(acc).replace(/\n/g, '<br>'); log().scrollTop = log().scrollHeight; }
      history.push({ role: 'assistant', content: acc });
      out.insertAdjacentHTML('beforeend', '<div class="muted" style="font-size:11px;margin-top:4px">🤖 ' + tx('ذكاء اصطناعي على جهازك — قد يخطئ؛ اعتمد الحل الرسمي.', 'On‑device AI — may be wrong; trust the official solution.', '本机 AI，可能出错，以官方解析为准。') + '</div>');
    } catch (e) { out.textContent = '⚠️ ' + (e && e.message); }
  }

  function ask(text) {
    build(); say(esc(text), 'me');
    if (aiOn && engine) return aiAsk(text);
    quick(text);
  }

  function unmount() {
    ['asst', 'asstFab'].forEach(id => { const e = document.getElementById(id); if (e && e.parentNode) e.parentNode.removeChild(e); });
    ctx = null;
  }
  window.Assistant = { openFor, openForLesson, toggle, mount: build, unmount };
})();
