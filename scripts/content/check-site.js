// Site checks to run after every content batch:
// broken internal links/images, invalid JSON-LD, FAQ schema questions that are not visible on the page.
// Usage: node scripts/content/check-site.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));

function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    if (['node_modules', '.git', 'scripts', 'src', 'dist', 'assets', 'icons', 'components'].includes(f)) continue;
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (f === 'index.html') out.push(p);
  }
  return out;
}
const files = walk(root).concat(path.join(root, '404.html'));
const norm = t => t.replace(/[\s‏‎]+/g, ' ').replace(/[؟?.:،,"«»]/g, '').replace(/^\d+\s*/, '').trim();
const broken = {}, badJson = [], faqBad = [];

for (const f of files) {
  const rel = path.relative(root, f).split(path.sep).join('/');
  const s = fs.readFileSync(f, 'utf8');
  // links and images
  for (const m of s.matchAll(/(?:src|href)\s*=\s*"([^"#?]+)/g)) {
    let u = m[1].replace('https://almontalaqmoving.com', '');
    if (/^(https?:|tel:|mailto:|data:|javascript:|\/\/|\$\{|whatsapp:)/.test(u) || !u) continue;
    u = decodeURIComponent(u);
    let p = u.startsWith('/') ? path.join(root, u) : path.join(path.dirname(f), u);
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) (broken[u] = broken[u] || new Set()).add(rel);
  }
  // JSON-LD + FAQ visibility
  const qs = [];
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let j;
    try { j = JSON.parse(m[1]); } catch { badJson.push(rel); continue; }
    for (const n of (j['@graph'] || [j])) if (n['@type'] === 'FAQPage') n.mainEntity.forEach(q => qs.push(q.name));
  }
  if (qs.length) {
    const htmlOnly = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    const targets = [...s.matchAll(/getElementById\('([A-Za-z]+)'\)/g)].map(m => m[1]).filter(id => /faq/i.test(id));
    const rendered = targets.some(id => htmlOnly.includes('id="' + id + '"'));
    const jsQs = rendered ? [...s.matchAll(/\bq\s*:\s*"([^"]+)"/g)].map(x => norm(x[1])) : [];
    const d = new JSDOM(s).window.document;
    d.querySelectorAll('script,style,noscript').forEach(x => x.remove());
    const vis = norm(d.body.textContent);
    const missing = qs.filter(q => !vis.includes(norm(q)) && !jsQs.includes(norm(q)));
    if (missing.length) faqBad.push(`${rel}: ${missing.length}/${qs.length} not visible`);
  }
}
const b = Object.entries(broken);
console.log(`pages: ${files.length}`);
console.log(b.length ? 'BROKEN:\n' + b.map(([u, fs2]) => `  ${u} <- ${[...fs2].slice(0, 3).join(', ')}`).join('\n') : 'broken links: none');
console.log(badJson.length ? 'INVALID JSON-LD: ' + badJson.join(', ') : 'json-ld: all valid');
console.log(faqBad.length ? 'FAQ MISMATCH:\n  ' + faqBad.join('\n  ') : 'faq schema: matches visible content');
