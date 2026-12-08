/* Parses the plain-text course format into the book object. */
const fs = require('fs'), path = require('path');
module.exports = function parse(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort();
  const book = { meta: { about: [] }, chs: [] };
  let ch = null, sec = null, last = null;
  const target = () => sec ? sec.blocks : (ch ? (ch.pre = ch.pre || []) : book.meta.about);
  const push = b => { target().push(b); last = b; };
  for (const f of files) {
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    lines.forEach((raw, i) => {
      const line = raw.replace(/\s+$/, ''); const where = f + ':' + (i + 1);
      if (!line.trim() || line.startsWith('//')) return;
      let m;
      if ((m = line.match(/^# (.+)$/))) { const [ar, en] = m[1].split(' | '); ch = { ar, en, secs: [], mcq: [], bank: [] }; book.chs.push(ch); sec = null; last = null; return; }
      if ((m = line.match(/^## (.+)$/))) { const [ar, en] = m[1].split(' | '); sec = { ar, en, blocks: [], ex: [] }; ch.secs.push(sec); last = null; return; }
      if ((m = line.match(/^- (.*)$/))) { if (!last || !(last.items || last.s)) throw new Error('item without list at ' + where); (last.items || last.s).push(m[1]); return; }
      if ((m = line.match(/^\| (.*)$/))) { if (!last || last.k !== 'tbl') throw new Error('row without table at ' + where); last.rows.push((m[1].endsWith(' |') ? m[1] + ' ' : m[1]).split(' | ').map(x => x.trim())); return; }
      if ((m = line.match(/^([a-zA-Z]+)(?:\[(.*?)\])?: ?(.*)$/))) {
        const [, k, arg, v] = m;
        switch (k) {
          case 'title': book.meta.ar = v; return; case 'titleEn': book.meta.en = v; return; case 'sub': book.meta.sub = v; return; case 'ctx': book.meta.ctx = v; return;
          case 'intro': ch.intro = v; return;
          case 'bank': ch.bank = v.split(/,\s*/); return; case 'bankN': ch.bankN = +v; return;
          case 'p': return push({ k: 'p', t: v });
          case 'h': return push({ k: 'h', t: v });
          case 'def': return push({ k: 'def', t: v, title: arg });
          case 'f': return push({ k: 'f', m: v.split(' ;; '), label: arg });
          case 'ul': push({ k: 'ul', items: v ? [v] : [] }); return;
          case 'ex': return push({ k: 'ex', q: v, s: [], title: arg });
          case 'note': return push({ k: 'note', t: v });
          case 'warn': return push({ k: 'warn', t: v });
          case 'tbl': return push({ k: 'tbl', h: v.split(' | '), rows: [] });
          case 'fig': { let o; try { o = Function('return (' + v + ')')(); } catch (e) { throw new Error('bad fig at ' + where + ': ' + e.message); } if (arg) o.cap = arg; return push({ k: 'fig', spec: o }); }
          case 'q': { const [q, a] = v.split(' => '); if (a == null) throw new Error('exercise without answer at ' + where); sec.ex.push([q, a]); last = null; return; }
          case 'mcq': { const mm = v.match(/^(.*?) => ([A-E]) :: (.*)$/); if (!mm) throw new Error('bad mcq at ' + where); const parts = mm[1].split(' ;; '); ch.mcq.push({ q: parts[0], o: parts.slice(1), a: 'ABCDE'.indexOf(mm[2]), e: mm[3] }); last = null; return; }
        }
        throw new Error('unknown key ' + k + ' at ' + where);
      }
      if (last && typeof last.t === 'string') { last.t += '\n' + line; return; }
      throw new Error('stray line at ' + where + ': ' + line.slice(0, 60));
    });
  }
  // glossary from {{ar|en}}
  const seen = new Map();
  JSON.stringify(book).replace(/\{\{([^|}]+)\|([^}]+)\}\}/g, (_, a, e) => { const k = e.toLowerCase(); if (!seen.has(k)) seen.set(k, [a, e]); });
  book.meta.gloss = [...seen.values()].sort((x, y) => x[0].localeCompare(y[0], 'ar'));
  return book;
};
