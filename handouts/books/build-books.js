/* Builds one Arabic book per subject from the platform's lessons; English term after each glossary term (first use per lesson). */
const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const sid of ['math', 'physics', 'chemistry']) {
    const p = await b.newPage();
    p.on('pageerror', e => console.log(sid, 'PAGEERR', e.message));
    await p.goto('file:///home/user/middle-east-plateform/csca/index.html'); await p.waitForTimeout(1500);
    const stats = await p.evaluate((sid) => {
      const CTX = { math: 'math', physics: 'phys', chemistry: 'chem' };
      const S = CURRICULUM.subjects.find(s => s.id === sid), LS = window.LESSONS;
      const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const terms = (WORDBANK[sid] || []).map(w => ({ ar: w[0], en: w[1] })).filter(w => w.ar && w.en)
        .sort((a, b) => b.ar.length - a.ar.length);
      const AR = '\\u0600-\\u06FF';
      const rx = terms.map(t => {
        const base = t.ar.replace(/^ال/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return { t, re: new RegExp('(^|[^' + AR + '])((?:[وفبكل])?(?:ال|لل)?' + base + ')(?![' + AR + '])', 'u') };
      });
      let used;                      // terms already annotated in the current lesson
      let nTerms = 0;
      const annotate = txt => {      // only outside $math$
        return String(txt || '').replace(/\\subsetneq/g, '⊊').split(/(\$[^$]*\$)/).map((seg, i) => {
          if (i % 2) return seg;
          for (const { t, re } of rx) {
            if (used.has(t.ar)) continue;
            const m = seg.match(re);
            if (m) { used.add(t.ar); nTerms++; const at = m.index + m[1].length + m[2].length; seg = seg.slice(0, at) + ' ⟦' + t.en + '⟧' + seg.slice(at); }
          }
          return seg;
        }).join('');
      };
      const R = (txt, ctx) => MathR.renderText(annotate(txt), { lang: 'ar', digits: 'ea', ctx })
        .replace(/⟦([^⟧]*)⟧/g, '<span class="en">($1)</span>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const RP = (txt, ctx) => MathR.renderText(String(txt || '').replace(/\\subsetneq/g, '⊊'), { lang: 'ar', digits: 'ea', ctx }).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const ar = o => o && (o.ar || o.en) || '', en = o => o && o.en || '';
      const steps = (s, ctx) => '<ol class="steps">' + String(s || '').split('\n').filter(Boolean).map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ol>';
      const head = (o, tag, cls) => '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + RP(ar(o), 'math').replace(/<span class="en">.*?<\/span>/g, '') + (en(o) ? ' <span class="en-h">' + esc(en(o).replace(/\$/g, '')) + '</span>' : '') + '</' + tag + '>';
      const out = [];
      out.push('<section class="cover"><div class="cv-top">CSCA · ' + esc(en(S.name)) + '</div><h1>' + esc(ar(S.name)) + '</h1><h2>كتاب التحضير لاختبار CSCA</h2><p>شرح باللغة العربية مع المصطلحات العلمية باللغة الإنجليزية</p><div class="cv-bot">' + S.units.length + ' وحدات · ' + S.units.reduce((a, u) => a + u.lessons.length, 0) + ' درسًا</div></section>');
      out.push('<section class="btoc"><h2>المحتويات</h2>' + S.units.map((u, ui) => '<div class="btoc-u"><b>الوحدة ' + MathR.toEA(String(ui + 1)) + ': ' + esc(ar(u.title)) + '</b> <span class="en-h">' + esc(en(u.title)) + '</span><ol>' + u.lessons.map(l => '<li>' + esc(ar(l.title)) + ' <span class="en-h">' + esc(en(l.title)) + '</span></li>').join('') + '</ol></div>').join('') + '</section>');
      let ln = 0;
      S.units.forEach((u, ui) => {
        out.push('<section class="unit">' + '<div class="u-no">الوحدة ' + MathR.toEA(String(ui + 1)) + '</div>' + head(u.title, 'h1') + '</section>');
        u.lessons.forEach(l => {
          ln++; used = new Set();
          const c = LS[l.id] || {}, ctx = l.ctx || CTX[sid];
          const h = ['<section class="lesson"><div class="l-no">الدرس ' + MathR.toEA(String(ln)) + '</div>' + head(l.title, 'h1')];
          if (c.lead) h.push('<p class="lead">' + R(ar(c.lead), ctx) + '</p>');
          const ki = c.ki && (c.ki.ar || []);
          if (ki && ki.length) h.push('<div class="box ki"><h3>الأفكار الأساسية <span class="en-h">Key ideas</span></h3><ul>' + ki.map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ul></div>');
          if (c.f && c.f.length) h.push('<div class="box f"><h3>القوانين والصيغ <span class="en-h">Formulas</span></h3><div class="fl">' + c.f.map(f => '<div class="fi"><div class="fm">' + MathR.renderMath(f.m, { lang: 'ar', digits: 'ea', ctx: f.ctx || ctx }) + '</div>' + (f.l ? '<small>' + esc(ar(f.l)) + (en(f.l) && en(f.l) !== ar(f.l) ? ' <span class="en">(' + esc(en(f.l)) + ')</span>' : '') + '</small>' : '') + '</div>').join('') + '</div></div>');
          (c.sec || []).forEach((x, i) => {
            h.push('<div class="sec">' + head(x.t, 'h2') + (x.p || []).map(pp => '<p>' + R(ar(pp), ctx) + '</p>').join('') + (x.fig ? '<div class="fig">' + (typeof x.fig === 'function' ? x.fig() : x.fig) + '</div>' : '') +
              (x.ex || []).map(e => '<div class="ex"><div class="q"><b>مثال:</b> ' + R(ar(e.q), ctx) + '</div>' + steps(ar(e.s), ctx) + '</div>').join('') + '</div>');
          });
          if (typeof c.extra === 'function') { try { h.push('<div class="extra">' + c.extra('ar') + '</div>'); } catch (e) { } }
          if (c.ex) h.push('<div class="ex main"><div class="q"><b>مثال محلول <span class="en-h">Worked example</span>:</b> ' + R(ar(c.ex.q), ctx) + '</div>' + steps(ar(c.ex.s), ctx) + '</div>');
          if (c.tip) h.push('<div class="box tip"><b>💡 نصيحة الاختبار <span class="en-h">Exam tip</span>:</b> ' + R(ar(c.tip), ctx) + '</div>');
          if (c.trap) h.push('<div class="box trap"><b>⚠️ فخ شائع <span class="en-h">Common trap</span>:</b> ' + R(ar(c.trap), ctx) + '</div>');
          h.push('</section>'); out.push(h.join(''));
        });
      });
      const gl = (WORDBANK[sid] || []).concat(WORDBANK.exam || []);
      out.push('<section class="gloss"><h1>معجم المصطلحات <span class="en-h">Glossary</span></h1><table><tr><th>المصطلح بالعربية</th><th>English</th></tr>' + gl.map(w => '<tr><td>' + esc(w[0]) + '</td><td dir="ltr">' + esc(w[1]) + '</td></tr>').join('') + '</table></section>');
      document.title = ar(S.name) + ' — كتاب CSCA';
      document.body.className = 'book';
      document.body.innerHTML = '<div id="bk" dir="rtl">' + out.join('') + '</div>';
      document.documentElement.setAttribute('data-theme', 'light');
      const st = document.createElement('style');
      st.textContent = `@page{size:A4;margin:16mm 14mm 16mm 14mm}
        html,body.book{background:#fff!important;color:#1b1f2a;display:block!important;padding:0!important;margin:0}
        body.book{font-size:13.5px;line-height:1.9}
        #bk h1{font-size:26px;color:#7a1f2b;margin:0 0 10px}
        #bk h2{font-size:17px;color:#7a1f2b;margin:14px 0 6px;break-after:avoid}
        #bk h3{font-size:14.5px;margin:0 0 6px;color:#2f4a7a}
        .en-h{font-family:Manrope,Arial,sans-serif;font-size:.72em;color:#6b7183;font-weight:600;direction:ltr;unicode-bidi:isolate;margin-inline-start:6px}
        .en{font-family:Manrope,Arial,sans-serif;font-size:.86em;color:#2f5fb3;direction:ltr;unicode-bidi:isolate;font-weight:600}
        section{break-before:page}
        .cover{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:linear-gradient(160deg,#7a1f2b,#2b3a6f);color:#fff;border-radius:14px;break-before:auto}
        .cover h1{color:#fff!important;font-size:54px!important}.cover h2{color:#f1d58a!important;font-size:26px!important}.cover p{font-size:17px;opacity:.9}
        .cv-top{letter-spacing:3px;font-family:Manrope,sans-serif;opacity:.8;margin-bottom:30px}.cv-bot{margin-top:40px;opacity:.85}
        .btoc-u{margin:10px 0;break-inside:avoid}.btoc ol{margin:4px 0;padding-inline-start:26px}
        .unit{height:240mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
        .unit h1{font-size:40px!important}.u-no,.l-no{color:#c9a24a;font-weight:800;font-size:15px}
        .lead{font-size:15px;background:#f6f2ec;border-radius:10px;padding:8px 14px}
        .box{border-radius:10px;padding:8px 14px;margin:10px 0;break-inside:avoid}
        .ki{background:#eef3fb;border-inline-start:5px solid #2f5fb3}.f{background:#faf3df;border-inline-start:5px solid #c9a24a}
        .tip{background:#e6f5ed;border-inline-start:5px solid #1f8a5b}.trap{background:#fbe9e9;border-inline-start:5px solid #c43d3d}
        .fl{display:flex;flex-wrap:wrap;gap:8px}.fi{background:#fff;border:1px solid #e3d7b5;border-radius:8px;padding:6px 12px;text-align:center}.fi small{display:block;color:#666}
        .sec{margin:12px 0}.sec p{margin:5px 0}
        .ex{border:1.5px solid #bcc7dc;border-radius:10px;padding:8px 14px;margin:10px 0;break-inside:avoid}.ex.main{border-color:#7a1f2b}
        .steps{margin:6px 0 0;padding-inline-start:24px}.steps li{margin:2px 0}
        .fig{margin:10px auto;max-width:480px;break-inside:avoid}.fig svg{max-height:240px}
        .gloss table{width:100%;border-collapse:collapse}.gloss td,.gloss th{border:1px solid #c9cfdc;padding:4px 10px}.gloss th{background:#eef1f7}
        .gloss td[dir=ltr]{font-family:Manrope,Arial,sans-serif}
        ul{padding-inline-start:22px;margin:4px 0}`;
      document.head.appendChild(st);
      return { lessons: ln, terms: nTerms };
    }, sid);
    await p.waitForTimeout(1500);
    const names = { math: 'الرياضيات', physics: 'الفيزياء', chemistry: 'الكيمياء' };
    const file = OUT + '/كتاب-' + names[sid] + '-CSCA.pdf';
    await p.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;text-align:center;font-size:9px;color:#888"><span class="pageNumber"></span></div>', margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' } });
    console.log(sid, JSON.stringify(stats), file);
    await p.close();
  }
  await b.close();
})();
