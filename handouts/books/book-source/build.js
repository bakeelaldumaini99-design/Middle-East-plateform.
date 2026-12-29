const { chromium }=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const parse0=require('../course/parse'),qr=require('./qr/package/qrcode.js');
const R='/home/user/middle-east-plateform/',SUBJ=process.argv[2],OUT=process.argv[3];
/* [[H2O]] -> $\ce{H2O}$, done before parsing */
const tmp=path.join(__dirname,'tmp-'+SUBJ);fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);
for(const f of fs.readdirSync(path.join(__dirname,'content',SUBJ)))fs.writeFileSync(path.join(tmp,f),fs.readFileSync(path.join(__dirname,'content',SUBJ,f),'utf8').split('\n').map(l=>SUBJ!=='chemistry'||/^fig/.test(l)?l:l.replace(/\[\[(.+?)\]\]/g,(_,x)=>'$\\ce{'+x+'}$')).join('\n'));
const book=parse0(tmp);fs.rmSync(tmp,{recursive:true});
const F=require(R+'csca/js/founder.js'),FD=(F&&F.ar)?F:global.MEEP_FOUNDER;
const W=require('./why.js'),BANK=JSON.parse(fs.readFileSync(__dirname+'/bank.json')).filter(q=>!W.drop.includes(q.id)).map(q=>W.e[q.id]?{...q,e:{...q.e,ar:W.e[q.id]}}:q),by=Object.fromEntries(BANK.map(q=>[q.id,q]));
const clean=s=>String(s).replace(/[✓✔✗]/g,'').replace(/\s*(الإجابة|الجواب|الاختيار)\s*:?\s*[A-E]\s*\.?\s*$/,'').replace(/^\s*[A-E]\s*\.\s*$/,'').trim();
/* questions of each chapter test */
const PK=JSON.parse(fs.readFileSync(__dirname+'/picks.json')),used=new Set(),ok=q=>q.q.ar&&q.o&&q.o.length===4&&!q.fig&&!q.img&&!q.passage&&!/<|\\ce\{\$|الشكل|الرسم|المخطط|الجدول التالي/.test(JSON.stringify([q.q.ar,q.o.map(o=>o.ar||o)]))&&q.e&&clean(q.e.ar).length>=14;
const qs={};
if(PK[SUBJ]){const left=PK[SUBJ].p.map(q=>by[q.id]).filter(Boolean);book.chs.forEach((c,i)=>{qs[i]=left.filter(q=>c.bank.includes(q.l)&&!used.has(q.id)).slice(0,c.bankN||10);qs[i].forEach(q=>used.add(q.id))})}
else{const all=BANK.filter(q=>q.s===SUBJ&&q.src.k==='exam'&&ok(q)),lab=/يُجمع|جمع غاز|تجفيف|لتجفيف|فصل|ترشيح|تقطير|استخلاص|تنقية|جهاز|أداة|المختبر|هابر|صناع/;
 const take=(pool,ids,n)=>{const r=[],seen=[];let more=true;while(r.length<n&&more){more=false;for(const l of ids){const q=pool.find(q=>q.l===l&&!used.has(q.id)&&!seen.includes(q.q.ar));if(q&&r.length<n){r.push(q);seen.push(q.q.ar);used.add(q.id);more=true}}}return r};
 const last=book.chs.length-1;const L=all.filter(q=>lab.test(q.q.ar));qs[last]=L.slice(0,book.chs[last].bankN);qs[last].forEach(q=>used.add(q.id));
 book.chs.forEach((c,i)=>{if(i!==last)qs[i]=take(all,c.bank,c.bankN||10)})}
const EX=JSON.parse(fs.readFileSync(__dirname+'/exams.json'));
const srcName=q=>{const e=EX[q.src.exam]||{name:{ar:''}};return e.kind==='recalled'?'مسترجع، '+e.name.ar.split('—')[1].trim():e.kind==='mock'?'نموذج تجريبي ١٥/٠٣/٢٠٢٦':q.src.exam==='2026-04-phys'?'ورقة فيزياء ٢٥/٠٤/٢٠٢٦':e.name.ar.split('—')[0].trim()};
const QR=t=>{const q=qr(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+='M'+x+' '+y+'h1v1h-1z';return '<svg class="qr" viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" shape-rendering="crispEdges"><rect x="-2" y="-2" width="'+(n+4)+'" height="'+(n+4)+'" fill="#fff"/><path d="'+d+'" fill="#0b1f4b"/></svg>'};
const LINKS=[['https://middleeast.stream/csca/','أكاديمية CSCA','middleeast.stream/csca'],['https://t.me/mideast99','قناة تيليجرام','t.me/mideast99'],['https://wa.me/967716621214','واتساب المنصة','+967 716 621 214'],['https://middleeast.stream/founder/','صفحة المؤسس','middleeast.stream/founder']];
const pages=fs.existsSync(__dirname+'/pages-'+SUBJ+'.json')?JSON.parse(fs.readFileSync(__dirname+'/pages-'+SUBJ+'.json')):{};
const data={book,qs:Object.values(qs).length?book.chs.map((_,i)=>(qs[i]||[]).map(q=>({q:q.q.ar,o:q.o.map(o=>typeof o==='string'?o:(o.ar||o.en)),a:q.a,e:clean(q.e.ar)||('الإجابة الصحيحة: '+(typeof q.o[q.a]==='string'?q.o[q.a]:q.o[q.a].ar)),src:srcName(q),b:1}))):[],F:{ar:FD.ar,en:FD.en,ac:FD.academy,motto:FD.motto,title:FD.title},L:LINKS.map(l=>[...l,QR(l[0])]),home:QR('https://middleeast.stream/'),pages,subj:SUBJ};
const font=(fam,file,w)=>`@font-face{font-family:'${fam}';font-weight:${w};src:url('file://${R}fonts/${file}.woff2')}`;
const U={a:'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F;'};
let ff='';for(const w of [400,500,600,700])ff+=font('Plex','ibm-plex-sans-arabic-latin-'+w+'-normal',w)+font('Plex','ibm-plex-sans-arabic-arabic-'+w+'-normal',w).replace('}',';'+U.a+'}');
for(const w of [700,800])ff+=font('Kufi','noto-kufi-arabic-latin-'+w+'-normal',w)+font('Kufi','noto-kufi-arabic-arabic-'+w+'-normal',w).replace('}',';'+U.a+'}');
const html=`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${book.meta.ar} لاختبار CSCA | منصة الشرق الأوسط</title><meta name="author" content="${FD.academy.en}">
<link rel="stylesheet" href="file://${R}csca/vendor/katex/katex.css"><style>${ff}${fs.readFileSync(__dirname+'/book.css','utf8').replace(/%BOOK%/g,book.meta.ar+' لاختبار CSCA')}</style></head><body>
<script src="file://${R}csca/vendor/katex/katex.js"></script><script src="file://${__dirname}/mathr_new.js"></script><script>window.D=${JSON.stringify(data).replace(/</g,'\\u003c')};window.SEAL='file://${R}assets/brand/seal-480.png'</script><script src="file://${__dirname}/render.js"></script></body></html>`;
const hf=__dirname+'/'+SUBJ+'.html';fs.writeFileSync(hf,html);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123}});const er=[];const em=book.chs.map((_,i)=>(qs[i]||[]).filter(q=>!clean(q.e.ar)).length);console.log('no explanation',em.join());p.on('pageerror',e=>er.push(e.message));p.on('requestfailed',r=>er.push('load '+r.url()));
await p.goto('file://'+hf);await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>({bad:window.BAD,ov:[...document.querySelectorAll('.box,.fm,.tb,.mcq,li,p')].filter(e=>e.scrollWidth>e.clientWidth+3).slice(0,12).map(e=>e.className+' '+e.scrollWidth+'>'+e.clientWidth+' '+e.textContent.slice(0,60)),n:document.querySelectorAll('.katex').length}));
await p.pdf({path:OUT,preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});
console.log(SUBJ,'formulas',r.n,'bad',JSON.stringify(r.bad.slice(0,12)),r.bad.length,'overflow',JSON.stringify(r.ov),er.join('|').slice(0,400));await b.close()})();
