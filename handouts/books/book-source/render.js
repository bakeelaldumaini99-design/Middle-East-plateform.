(function(){const {book:BK,qs,F,L,home,pages,subj}=D,meta=BK.meta;window.BAD=[];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const M=(s,o)=>{let t=o&&o.b?MathR.toTex(s,{lang:'en'}):s;try{return '<span class="kx" dir="ltr">'+katex.renderToString(t,{displayMode:!!(o&&o.d),throwOnError:true,strict:false})+'</span>'}catch(e){BAD.push(s+' :: '+e.message.slice(0,120));return '<code>'+esc(s)+'</code>'}};
const tx=(s,b)=>String(s==null?'':s).split(/(\$[^$]+\$)/).map((g,i)=>i%2?M(g.slice(1,-1),{b}):esc(g).replace(/\{\{([^|}]+)\|([^}]+)\}\}/g,'<b class="term">$1</b> <span class="en">($2)</span>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')).join('')
 .replace(/\{\{([^|{}]*)\|([^{}]*?)\}\}/g,'<b class="term">$1</b> <span class="en">($2)</span>');
const AL='ABCDE';
  function plot(sp) {
    const W = sp.w || 440, Hh = sp.h || 300, [x0, x1] = sp.x || [-5, 5], [y0, y1] = sp.y || [-5, 5];
    const X = x => 30 + (x - x0) / (x1 - x0) * (W - 50), Y = y => Hh - 25 - (y - y0) / (y1 - y0) * (Hh - 45);
    let g = '';
    const st = sp.step || 1, xs = sp.xpi ? Math.PI / 2 : (sp.xstep || st), ys = sp.ystep || st;
    const piL = x => { const k = Math.round(x / (Math.PI / 2)); if (k === 0) return '0'; const n = k % 2 === 0 ? k / 2 : k, d = k % 2 === 0 ? '' : '/2'; return (n === 1 ? '' : n === -1 ? '−' : String(n).replace('-', '−')) + 'π' + d; };
    for (let x = Math.ceil(x0 / xs - 1e-9) * xs; x <= x1 + 1e-9; x += xs) g += '<line x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '" stroke="#e6e9f0"/>';
    for (let y = Math.ceil(y0 / ys - 1e-9) * ys; y <= y1 + 1e-9; y += ys) g += '<line x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '" stroke="#e6e9f0"/>';
    if (y0 <= 0 && y1 >= 0) g += '<line x1="' + X(x0) + '" y1="' + Y(0) + '" x2="' + X(x1) + '" y2="' + Y(0) + '" stroke="#333" marker-end="url(#ar)"/><text x="' + (X(x1) - 4) + '" y="' + (Y(0) - 6) + '" font-size="13" font-style="italic">x</text>';
    if (x0 <= 0 && x1 >= 0) g += '<line x1="' + X(0) + '" y1="' + Y(y0) + '" x2="' + X(0) + '" y2="' + Y(y1) + '" stroke="#333" marker-end="url(#ar)"/><text x="' + (X(0) + 6) + '" y="' + (Y(y1) + 12) + '" font-size="13" font-style="italic">y</text>';
    if (sp.ticks !== false) {
      const xt = sp.xpi ? xs : (sp.tick || xs), yt = sp.tick || ys;
      for (let x = Math.ceil(x0 / xt - 1e-9) * xt; x <= x1 + 1e-9; x += xt) if (Math.abs(x) > 1e-9 && y0 <= 0 && y1 >= 0) g += '<text x="' + X(x) + '" y="' + (Y(0) + 14) + '" font-size="10" text-anchor="middle" fill="#666">' + (sp.xpi ? piL(x) : String(+x.toFixed(2)).replace('-', '−')) + '</text>';
      for (let y = Math.ceil(y0 / yt - 1e-9) * yt; y <= y1 + 1e-9; y += yt) if (Math.abs(y) > 1e-9 && x0 <= 0 && x1 >= 0) g += '<text x="' + (X(0) - 5) + '" y="' + (Y(y) + 4) + '" font-size="10" text-anchor="end" fill="#666">' + String(+y.toFixed(2)).replace('-', '−') + '</text>';
    }
    const COL = ['#1f4ea8', '#c43d3d', '#1f8a5b', '#b07b12', '#7a3fc4'];
    (sp.asy || []).forEach(a => { if (a.x != null) g += '<line x1="' + X(a.x) + '" y1="' + Y(y0) + '" x2="' + X(a.x) + '" y2="' + Y(y1) + '" stroke="#999" stroke-dasharray="5 4"/>'; if (a.y != null) g += '<line x1="' + X(x0) + '" y1="' + Y(a.y) + '" x2="' + X(x1) + '" y2="' + Y(a.y) + '" stroke="#999" stroke-dasharray="5 4"/>'; });
    (sp.f || []).forEach((fn, i) => {
      const f = typeof fn.f === 'function' ? fn.f : new Function('x', 'return ' + fn.f);
      const a = fn.from != null ? fn.from : x0, b = fn.to != null ? fn.to : x1, n = 400; let d = '', pen = false, last = null;
      for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n, y = f(x); if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0) || (last != null && Math.abs(y - last) > (y1 - y0))) { pen = false; last = isFinite(y) ? y : null; continue; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true; last = y; }
      g += '<path d="' + d + '" fill="none" stroke="' + (fn.c || COL[i % 5]) + '" stroke-width="2.2"' + (fn.dash ? ' stroke-dasharray="6 4"' : '') + '/>';
      if (fn.lab) { const lx = fn.lx != null ? fn.lx : b - (b - a) * 0.15; g += '<text x="' + (X(lx) + 4) + '" y="' + (Y(f(lx)) - 6) + '" font-size="12" fill="' + (fn.c || COL[i % 5]) + '" font-style="italic">' + esc(fn.lab) + '</text>'; }
    });
    (sp.par || []).forEach((pc, i) => {
      const fx = new Function('t', 'return ' + pc.x), fy = new Function('t', 'return ' + pc.y), [a, b] = pc.t || [0, 2 * Math.PI]; let d = '';
      for (let k = 0; k <= 400; k++) { const t = a + (b - a) * k / 400; d += (k ? 'L' : 'M') + X(fx(t)).toFixed(1) + ' ' + Y(fy(t)).toFixed(1); }
      g += '<path d="' + d + '" fill="none" stroke="' + (pc.c || COL[i % 5]) + '" stroke-width="2.2"/>';
    });
    (sp.seg || []).forEach(s => { g += '<line x1="' + X(s[0]) + '" y1="' + Y(s[1]) + '" x2="' + X(s[2]) + '" y2="' + Y(s[3]) + '" stroke="' + (s[4] || '#c43d3d') + '" stroke-width="2"' + (s[5] ? ' marker-end="url(#ar2)"' : '') + '/>'; });
    (sp.pt || []).forEach(p => { g += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4" fill="' + (p[3] === 'o' ? '#fff' : '#c43d3d') + '" stroke="#c43d3d" stroke-width="2"/>' + (p[2] ? '<text x="' + (X(p[0]) + 6) + '" y="' + (Y(p[1]) - 6) + '" font-size="12">' + esc(p[2]) + '</text>' : ''); });
    return svgWrap(W, Hh, g);
  }
  function svgWrap(W, Hh, g) { return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;max-width:' + W + 'px;height:auto" font-family="Plex,Arial,sans-serif" direction="ltr"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#333"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c43d3d"/></marker></defs>' + g + '</svg>'; }
  function venn(sp) {
    const shade = sp.shade || '', W = 360, Hh = 220;
    const A = 'M135 110 m-75 0 a75 75 0 1 0 150 0 a75 75 0 1 0 -150 0', B = 'M225 110 m-75 0 a75 75 0 1 0 150 0 a75 75 0 1 0 -150 0';
    let g = '<defs><clipPath id="cA"><path d="' + A + '"/></clipPath><clipPath id="cB"><path d="' + B + '"/></clipPath><mask id="nB"><rect width="360" height="220" fill="#fff"/><path d="' + B + '" fill="#000"/></mask><mask id="nA"><rect width="360" height="220" fill="#fff"/><path d="' + A + '" fill="#000"/></mask><mask id="nAB"><rect width="360" height="220" fill="#fff"/><path d="' + A + '" fill="#000"/><path d="' + B + '" fill="#000"/></mask></defs>';
    const C = '#9db8e8';
    if (shade === 'AnB') g += '<path d="' + B + '" fill="' + C + '" clip-path="url(#cA)"/>';
    if (shade === 'AuB') g += '<path d="' + A + '" fill="' + C + '"/><path d="' + B + '" fill="' + C + '"/>';
    if (shade === 'A-B') g += '<path d="' + A + '" fill="' + C + '" mask="url(#nB)"/>';
    if (shade === 'B-A') g += '<path d="' + B + '" fill="' + C + '" mask="url(#nA)"/>';
    if (shade === 'cA') g += '<rect x="10" y="10" width="340" height="200" fill="' + C + '" mask="url(#nA)"/>';
    if (shade === 'cAuB') g += '<rect x="10" y="10" width="340" height="200" fill="' + C + '" mask="url(#nAB)"/>';
    g += '<rect x="10" y="10" width="340" height="200" fill="none" stroke="#333"/><text x="22" y="30" font-size="14" font-style="italic">U</text><path d="' + A + '" fill="none" stroke="#1f4ea8" stroke-width="2"/><path d="' + B + '" fill="none" stroke="#c43d3d" stroke-width="2"/><text x="96" y="80" font-size="15" font-style="italic" fill="#1f4ea8">A</text><text x="254" y="80" font-size="15" font-style="italic" fill="#c43d3d">B</text>';
    (sp.labels || []).forEach(l => { g += '<text x="' + l[0] + '" y="' + l[1] + '" font-size="13" text-anchor="middle">' + esc(l[2]) + '</text>'; });
    return svgWrap(W, Hh, g);
  }
  function numline(sp) {
    const [a, b] = sp.r || [-5, 5], W = 440, Hh = 70 + 22 * ((sp.segs || []).length > 1 ? (sp.segs.length - 1) : 0), X = x => 25 + (x - a) / (b - a) * (W - 50), y0 = 40;
    let g = '<line x1="8" y1="' + y0 + '" x2="' + (W - 8) + '" y2="' + y0 + '" stroke="#333" stroke-width="1.5" marker-end="url(#ar)"/>';
    const st = sp.step || 1;
    for (let x = Math.ceil(a / st) * st; x <= b + 1e-9; x += st) g += '<line x1="' + X(x) + '" y1="' + (y0 - 5) + '" x2="' + X(x) + '" y2="' + (y0 + 5) + '" stroke="#333"/><text x="' + X(x) + '" y="' + (y0 + 20) + '" font-size="12" text-anchor="middle">' + (+x.toFixed(2)) + '</text>';
    (sp.segs || []).forEach((s, i) => {
      const y = y0 - 14 - i * 16, c = ['#1f4ea8', '#c43d3d', '#1f8a5b'][i % 3];
      const L = s[0] == null ? 8 : X(s[0]), R = s[1] == null ? W - 8 : X(s[1]);
      g += '<line x1="' + L + '" y1="' + y + '" x2="' + R + '" y2="' + y + '" stroke="' + c + '" stroke-width="4"' + '/>';
      if (s[0] == null) g += '<path d="M' + (L + 2) + ' ' + y + ' l8 -6 v12z" fill="' + c + '"/>';
      if (s[1] == null) g += '<path d="M' + (R - 2) + ' ' + y + ' l-8 -6 v12z" fill="' + c + '"/>';
      if (s[0] != null) g += '<circle cx="' + L + '" cy="' + y + '" r="5" fill="' + (s[2] ? c : '#fff') + '" stroke="' + c + '" stroke-width="2"/>';
      if (s[1] != null && s[1] !== s[0]) g += '<circle cx="' + R + '" cy="' + y + '" r="5" fill="' + (s[3] ? c : '#fff') + '" stroke="' + c + '" stroke-width="2"/>';
    });
    return svgWrap(W, Hh, '<g transform="translate(0,' + (Hh - 70) + ')">' + g + '</g>');
  }
  function fig(sp) {
    let s = '';
    if (sp.svg) s = svgWrap(sp.w || 440, sp.h || 260, sp.svg);
    else if (sp.venn) s = venn(sp.venn);
    else if (sp.nl) s = numline(sp.nl);
    else s = plot(sp);
    return '<figure class="fig">' + s + (sp.cap ? '<figcaption>' + tx(sp.cap) + '</figcaption>' : '') + '</figure>';
  }

const block=(b,st)=>{switch(b.k){
case 'p':return '<p>'+tx(b.t)+'</p>';case 'h':return '<h4 class="sub">'+tx(b.t)+'</h4>';
case 'def':return '<div class="box def"><div class="bt">'+(b.title?tx(b.title):'تعريف <span class="en">(Definition)</span>')+'</div>'+tx(b.t)+'</div>';
case 'f':return '<div class="box fml">'+(b.label?'<div class="bt">'+tx(b.label)+'</div>':'')+b.m.map(m=>'<div class="fm">'+M(m,{d:1})+'</div>').join('')+'</div>';
case 'ul':return '<ul>'+b.items.map(i=>'<li>'+tx(i)+'</li>').join('')+'</ul>';
case 'ex':st.ex++;return '<div class="box exm"><div class="bt">مثال '+st.ex+(b.title?': '+tx(b.title):'')+'</div><div class="q">'+tx(b.q)+'</div><div class="sol"><b>الحل</b><ol>'+b.s.map(x=>'<li>'+tx(x)+'</li>').join('')+'</ol></div></div>';
case 'note':return '<div class="box note"><b class="tg">ملاحظة</b> '+tx(b.t)+'</div>';
case 'warn':return '<div class="box warn"><b class="tg">خطأ شائع</b> '+tx(b.t)+'</div>';
case 'tbl':return '<table class="tb'+(b.h.length>9?' wide':'')+'"><tr>'+b.h.map(h=>'<th>'+tx(h)+'</th>').join('')+'</tr>'+b.rows.map(r=>'<tr>'+r.map(c=>'<td>'+tx(c)+'</td>').join('')+'</tr>').join('')+'</table>';
case 'fig':return fig(b.spec);}return ''};
const out=[],nS=BK.chs.reduce((a,c)=>a+c.secs.length,0),name=meta.ar.replace(/^كتاب /,''),en={math:'Mathematics',physics:'Physics',chemistry:'Chemistry'}[subj];
const hex=(x,y,r)=>'M'+[0,1,2,3,4,5].map(i=>{const t=Math.PI/3*i+Math.PI/6;return (x+r*Math.cos(t)).toFixed(1)+' '+(y+r*Math.sin(t)).toFixed(1)}).join('L')+'Z';
const wave=(y,a,k,ph)=>{let d='';for(let x=0;x<=600;x+=5)d+=(x?'L':'M')+x+' '+(y+a*Math.sin(x/k+ph)).toFixed(1);return d};
const ART={math:'<path d="M0 210H600M300 0V400"/><circle cx="300" cy="210" r="120"/><path d="M300 210L385 125V210"/><path d="'+wave(210,70,48,0)+'"/><path d="M120 20Q300 640 480 20"/><path d="M325 210a25 25 0 0 0-7-18"/>',
physics:'<ellipse cx="300" cy="200" rx="190" ry="62"/><ellipse cx="300" cy="200" rx="190" ry="62" transform="rotate(60 300 200)"/><ellipse cx="300" cy="200" rx="190" ry="62" transform="rotate(120 300 200)"/><circle cx="300" cy="200" r="16"/><circle cx="490" cy="200" r="7"/><path d="'+wave(340,26,30,0)+'"/><path d="'+wave(340,26,30,1.6)+'"/>',
chemistry:(()=>{const r=52,w=r*Math.sqrt(3);let d='';[[0,0],[1,0],[2,0],[.5,1],[1.5,1],[1,2],[-.5,1],[2.5,1]].forEach(([a,b])=>d+=hex(212+a*w,95+b*r*1.5,r));return '<path d="'+d+'"/><circle cx="'+(212+w)+'" cy="95" r="31"/><circle cx="'+(212+.5*w)+'" cy="'+(95+r*1.5)+'" r="31"/><circle cx="'+(212+1.5*w)+'" cy="'+(95+r*1.5)+'" r="31"/><circle cx="'+(212+w)+'" cy="'+(95+r*3)+'" r="31"/>'})()}[subj];
out.push('<section class="cover"><div class="cv-frame"></div><header><img src="'+SEAL+'" alt=""><div><b>'+esc(F.ac.ar)+'</b><span dir="ltr">'+esc(F.ac.en)+'</span></div></header><svg class="art" viewBox="0 0 600 400" fill="none" stroke="#e3c272" stroke-width="1.6">'+ART+'</svg><div class="cv-t"><div class="cv-k">كتاب التحضير لاختبار CSCA</div><div class="cv-h">'+esc(name)+'</div><div class="cv-e" dir="ltr">'+en+'</div><p>شرح بالعربية ومصطلحات بالإنجليزية<br>'+BK.chs.length+' فصول، '+nS+' درسًا، أمثلة محلولة وتمارين واختبار لكل فصل</p></div><footer><div><small>'+esc(F.title.ar)+'</small><b>'+esc(F.ar)+'</b></div><div dir="ltr"><small>إصدار ديسمبر 2026</small><b>middleeast.stream</b></div></footer></section>');
const lk='<div class="lks">'+L.map(l=>'<a href="'+l[0]+'">'+l[3]+'<b>'+l[1]+'</b><span dir="ltr">'+l[2]+'</span></a>').join('')+'</div>';
out.push('<section class="imp"><h1>عن المنصة وهذا الكتاب</h1><p>هذا الكتاب من إصدارات <b>'+esc(F.ac.ar)+'</b>، وهي قسم التحضير لاختبار CSCA في <b>منصة الشرق الأوسط</b> التعليمية. على المنصة تجد الدروس نفسها مع أسئلة تدريبية واختبارات محاكية تصحَّح فورًا.</p><table class="id"><tr><th>الكتاب</th><td>'+esc(meta.ar)+' لاختبار CSCA</td></tr><tr><th>الناشر</th><td>'+esc(F.ac.ar)+'<br><span dir="ltr">'+esc(F.ac.en)+'</span></td></tr><tr><th>مؤسس المنصة</th><td>'+esc(F.ar)+'<br><span dir="ltr">'+esc(F.en)+'</span></td></tr><tr><th>الموقع</th><td><a href="https://middleeast.stream/" dir="ltr">middleeast.stream</a></td></tr><tr><th>الإصدار</th><td>ديسمبر 2026</td></tr></table><h3>تواصل معنا وتابعنا</h3>'+lk+'<div class="legal"><p>© أكاديمية الشرق الأوسط لاختبار CSCA. يُسمح للطلاب باستخدام الكتاب في دراستهم الشخصية.</p><p>كتاب تحضيري مستقل، غير صادر عن الجهة المنظمة لاختبار CSCA. المرجع في مواعيد الاختبار وشروطه ومنهجه هو الموقع الرسمي <span dir="ltr">csca.cn</span>.</p><p>وجدت خطأ؟ أرسل رقم الصفحة عبر واتساب المنصة لنصححه في الإصدار القادم.</p></div></section>');
if(meta.about.length)out.push('<section class="about"><h1>عن الاختبار وطريقة استخدام الكتاب</h1>'+meta.about.map(b=>block(b,{ex:0})).join('')+'</section>');
const pg=k=>'<i class="pg">'+(pages[k]||'')+'</i>';
out.push('<section class="toc"><h1>المحتويات</h1>'+BK.chs.map((c,ci)=>'<div class="toc-c"><a class="toc-ch" href="#c'+(ci+1)+'"><span class="no">'+(ci+1)+'</span><span>'+esc(c.ar)+' <span class="en-h">'+esc(c.en)+'</span></span>'+pg('c'+(ci+1))+'</a><div class="toc-s">'+c.secs.map((s,si)=>'<a href="#s'+(ci+1)+'-'+(si+1)+'"><span class="sn">'+(ci+1)+'.'+(si+1)+'</span><span>'+esc(s.ar)+'</span>'+pg('s'+(ci+1)+'-'+(si+1))+'</a>').join('')+'</div></div>').join('')+'</section>');
BK.chs.forEach((c,ci)=>{const n=ci+1,ans=[];
out.push('<section class="chap" id="c'+n+'"><div class="ch-k">الفصل '+n+'</div><h1>'+esc(c.ar)+'</h1><div class="ch-en">'+esc(c.en)+'</div>'+(c.intro?'<p class="ch-in">'+tx(c.intro)+'</p>':'')+(c.pre||[]).map(b=>block(b,{ex:0})).join('')+'<div class="ch-list">'+c.secs.map((s,si)=>'<div><span class="sn">'+n+'.'+(si+1)+'</span><span>'+esc(s.ar)+'<br><small dir="ltr">'+esc(s.en)+'</small></span></div>').join('')+'</div></section>');
c.secs.forEach((s,si)=>{const st={ex:0},id=n+'.'+(si+1);let h='<div class="sec" id="s'+n+'-'+(si+1)+'"><div class="sec-h"><span class="sn">'+id+'</span><div><h2>'+esc(s.ar)+'</h2><div class="sec-en" dir="ltr">'+esc(s.en)+'</div></div></div>'+s.blocks.map(b=>block(b,st)).join('');
if(s.ex.length){h+='<div class="box exr"><div class="bt">تمارين '+id+'</div><ol>'+s.ex.map(x=>'<li>'+tx(x[0])+'</li>').join('')+'</ol></div>';ans.push([id,s.ex])}out.push(h+'</div>')});
if(ans.length)out.push('<div class="ans"><h3 class="bh">إجابات تمارين الفصل '+n+'</h3><div class="ac">'+ans.map(([id,ex])=>'<div class="ans-g"><b>'+id+'</b><ol>'+ex.map(x=>'<li>'+tx(x[1])+'</li>').join('')+'</ol></div>').join('')+'</div></div>');
const Q=(c.mcq||[]).map(m=>({q:m.q,o:m.o,a:m.a,e:m.e})).concat(qs[ci]||[]),rec=Q.some(q=>q.src);
if(Q.length)out.push('<div class="bank" id="t'+n+'"><h3 class="bh">اختبار الفصل '+n+'</h3><p class="muted2">اختيار من متعدد بإجابة واحدة صحيحة. خصّص دقيقة وربعًا لكل سؤال، ثم راجع المفتاح.'+(rec?' الأسئلة المعلّمة «مسترجع» نقلها طلاب بعد الاختبار وأعادت المنصة صياغتها وحلها، وليست أوراقًا رسمية.':'')+'</p>'+Q.map((q,i)=>'<div class="mcq"><div class="mq"><b class="qn">'+(i+1)+'</b> '+tx(q.q,q.b)+(q.src?' <span class="src">'+esc(q.src)+'</span>':'')+'</div><div class="opts">'+q.o.map((o,k)=>'<span><b>'+AL[k]+'</b> '+tx(o,q.b)+'</span>').join('')+'</div></div>').join('')+'<div class="key"><h3 class="bh">مفتاح الإجابات والحلول</h3><ol>'+Q.map(q=>'<li><b>'+AL[q.a]+'</b> '+tx(q.e,q.b)+'</li>').join('')+'</ol></div></div>')});
if(meta.gloss)out.push('<section class="gloss" id="gl"><h1>معجم المصطلحات</h1><div class="gl">'+meta.gloss.map(w=>'<div><span>'+tx(w[0])+'</span><span dir="ltr">'+esc(w[1])+'</span></div>').join('')+'</div></section>');
out.push('<section class="back"><div class="cv-frame"></div><img src="'+SEAL+'" alt=""><b class="bk-n">'+esc(F.ac.ar)+'</b><span dir="ltr">'+esc(F.ac.en)+'</span><p class="motto">'+esc(F.motto.ar)+'</p>'+lk+'<footer><small>'+esc(F.title.ar)+'</small><b>'+esc(F.ar)+'</b><span dir="ltr">'+esc(F.en)+'</span></footer></section>');
document.body.insertAdjacentHTML('afterbegin','<main id="bk">'+out.join('')+'</main>');
})();
