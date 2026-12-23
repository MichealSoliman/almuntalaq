// Inserts (or refreshes) the «الخلاصة» box right after the hero section (the section that holds the H1).
// Text comes from scripts/content/summaries.js. Safe to run again: an existing box is replaced, not duplicated.
// Usage: node scripts/content/add-summary.js
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const summaries = require('./summaries');
const root = path.join(__dirname, '..', '..');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const box = points => `<!-- page-summary:start -->
<section id="page-summary" aria-label="خلاصة الصفحة" class="container mx-auto px-4 max-w-5xl mt-8 mb-2">
    <div class="bg-blue-50 border-r-4 border-blue-600 rounded-xl p-5 md:p-6">
        <p class="text-lg font-bold text-slate-800 mb-3">الخلاصة</p>
        <ul class="list-disc pr-5 space-y-2 text-slate-700 leading-relaxed">
${points.map(p => `            <li>${esc(p)}</li>`).join('\n')}
        </ul>
    </div>
</section>
<!-- page-summary:end -->`;

let done = 0;
const missing = [];
for (const [p, points] of Object.entries(summaries)) {
  const file = path.join(root, p, 'index.html');
  if (!fs.existsSync(file)) { missing.push(p); continue; }
  let html = fs.readFileSync(file, 'utf8').replace(/\n?<!-- page-summary:start -->[\s\S]*?<!-- page-summary:end -->/, '');
  const dom = new JSDOM(html, { includeNodeLocations: true });
  const h1 = dom.window.document.querySelector('h1');
  const hero = h1 && h1.closest('section');
  if (!hero) throw new Error('no hero section with H1 in ' + p);
  const end = dom.nodeLocation(hero).endOffset;
  html = html.slice(0, end) + '\n\n' + box(points) + html.slice(end);
  fs.writeFileSync(file, html);
  done++;
}
console.log(`summary box written on ${done} pages`);
if (missing.length) console.log('pages not found: ' + missing.join(', '));
