const { chromium } = require('playwright');
const path = require('path');
const parse = require('./parse');
const [subject, outFile] = process.argv.slice(2);
(async () => {
  const book = parse(path.join(__dirname, 'content', subject));
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(process.env.CSCA_INDEX || 'file:///home/user/middle-east-plateform/csca/index.html'); await p.waitForTimeout(1200);
  await p.click('#previewBtn'); await p.waitForTimeout(800);
  await p.addScriptTag({ path: path.join(__dirname, 'render.js') });
  const r = await p.evaluate(bk => window.renderBook(bk), book);
  await p.waitForTimeout(1500);
  if (outFile.endsWith('.html')) { require('fs').writeFileSync(outFile, await p.content()); }
  else await p.pdf({ path: outFile, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;font-size:8.5px;color:#999;text-align:center;font-family:Arial">' + book.meta.en + ' · <span class="pageNumber"></span></div>', margin: { top: '15mm', bottom: '16mm', left: '14mm', right: '14mm' } });
  console.log(JSON.stringify(r), errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors');
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
