// Builds or refreshes service pages (/<slug>/) from a data module.
// Usage: node scripts/content/build-service.js scripts/content/services-batch-01.js [--write]
// Layout comes from the hotel service page; content, metadata and schema come from the data.
// Data fields: name (short service name), serviceType, title, desc, h1, crumb, lead, image, imgW, imgH, imgAlt,
//   sections [[id,title,html]], price (html), faq [[q,a]], related [[url,text]], cta.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const write = process.argv.includes('--write');
const dataFile = process.argv.find(a => a.endsWith('.js') && a !== __filename && !a.endsWith('build-service.js'));
const data = require(path.resolve(dataFile));
const TEMPLATE = path.join(root, 'hotel-furniture-moving-in-jeddah/index.html');
const D = 'https://almontalaqmoving.com';
const MAPS = 'https://www.google.com/maps?cid=13228681801634727588';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const must = (s, re, to, label) => { if (!re.test(s)) throw new Error(label + ' not found'); return s.replace(re, to); };

for (const [slug, p] of Object.entries(data)) {
  const file = path.join(root, slug, 'index.html');
  const url = `${D}/${slug}/`;
  const img = `${D}/assets/img/${p.image}`;
  let s = fs.readFileSync(fs.existsSync(file) ? file : TEMPLATE, 'utf8');

  s = must(s, /<title>[^<]*<\/title>/, `<title>${p.title}</title>`, 'title');
  s = must(s, /<meta name="description"\s+content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`, 'description');
  s = must(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical');
  s = must(s, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`, 'og:title');
  s = must(s, /<meta property="og:description"\s+content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`, 'og:desc');
  s = must(s, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url');
  s = must(s, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${img}">`, 'og:image');
  s = must(s, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(p.title)}">`, 'tw:title');
  s = must(s, /<meta name="twitter:description"\s+content="[^"]*">/, `<meta name="twitter:description" content="${esc(p.desc)}">`, 'tw:desc');
  s = must(s, /<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${img}">`, 'tw:image');

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.desc, inLanguage: 'ar-SA',
        isPartOf: { '@id': `${D}/#website` }, primaryImageOfPage: { '@type': 'ImageObject', url: img } },
      { '@type': 'Service', '@id': `${url}#service`, name: p.name, serviceType: p.serviceType, description: p.desc,
        provider: { '@id': `${D}/#movingcompany` }, areaServed: { '@type': 'City', name: 'جدة' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${D}/` },
        { '@type': 'ListItem', position: 2, name: 'خدماتنا', item: `${D}/services/` },
        { '@type': 'ListItem', position: 3, name: p.crumb, item: url } ] },
      { '@type': 'FAQPage', '@id': `${url}#faq`,
        mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  let first = true;
  s = s.replace(/[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, () => {
    if (!first) return '';
    first = false;
    return `  <script type="application/ld+json">\n${JSON.stringify(graph, null, 2)}\n</script>\n`;
  });
  s = must(s, /(<li class="text-blue-700 font-bold" aria-current="page">\s*<span>)[^<]*(<\/span>)/, `$1${p.crumb}$2`, 'crumb');

  const toc = [...p.sections.map(([id, t]) => [id, t]), ['prices', 'الأسعار'], ['faq', 'الأسئلة الشائعة']]
    .map(([id, t]) => `            <li><a href="#${id}" class="block py-2 px-3 hover:bg-blue-50 rounded">${t}</a></li>`).join('\n');
  const sections = p.sections.map(([id, t, html]) => `
        <section id="${id}" class="bg-white rounded-2xl shadow-md p-8 text-gray-700 leading-relaxed">
          <h2 class="text-3xl font-bold mb-4 section-title">${t}</h2>${html}
        </section>`).join('\n');
  const faq = p.faq.map(([q, a]) => `
            <div class="border-b border-gray-100 pb-4">
              <h3 class="font-bold text-lg text-blue-900 mb-2"><i class="fas fa-question-circle text-blue-500 ml-2"></i>${q}</h3>
              <p class="text-gray-700">${a}</p>
            </div>`).join('');
  const body = `<!-- Hero -->
  <section class="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-16">
    <div class="container mx-auto px-4">
      <div class="max-w-4xl">
        <h1 class="text-4xl md:text-5xl font-bold mb-4 leading-tight">${p.h1}</h1>
        <p class="text-lg mb-6 text-gray-200">${p.lead}</p>
        <div class="flex flex-wrap gap-4">
          <a href="tel:+966563806459" class="bg-blue-600 hover:bg-blue-700 px-7 py-3 rounded-xl font-bold flex items-center"><i class="fas fa-phone ml-2"></i> اتصل الآن</a>
          <a href="https://wa.me/966563806459" target="_blank" class="bg-green-600 hover:bg-green-700 px-7 py-3 rounded-xl font-bold flex items-center"><i class="fab fa-whatsapp ml-2"></i> عرض سعر عبر واتساب</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Main Layout -->
  <div class="container mx-auto px-4 py-10">
    <div class="flex flex-col lg:flex-row gap-8">

      <!-- Sidebar -->
      <div class="lg:w-1/4">
        <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24 border border-gray-100">
          <h3 class="text-xl font-bold mb-4 text-blue-700">${p.crumb}</h3>
          <ul class="space-y-2 text-sm">
${toc}
          </ul>
          <div class="mt-6 bg-blue-50 p-4 rounded-xl">
            <p class="font-bold">زيارة موقع مجانية وعرض سعر مكتوب</p>
            <a href="tel:+966563806459" class="block mt-3 bg-blue-600 text-white text-center py-2.5 rounded-lg font-bold">اطلب زيارة</a>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="lg:w-3/4 space-y-10">
        <figure class="bg-white rounded-2xl shadow-md overflow-hidden">
          <img src="/assets/img/${p.image}" width="${p.imgW}" height="${p.imgH}" fetchpriority="high" decoding="async" class="w-full max-h-[420px] object-cover" alt="${esc(p.imgAlt)}">
        </figure>
${sections}

        <section id="prices" class="bg-white rounded-2xl shadow-md p-8 text-gray-700 leading-relaxed">
          <h2 class="text-3xl font-bold mb-4 section-title">أسعار ${p.name}</h2>${p.price}
        </section>

        <section id="testimonials" class="bg-white rounded-2xl shadow-md p-8">
          <h2 class="text-3xl font-bold mb-4 section-title">تقييمات عملائنا</h2>
          <p class="text-gray-700 leading-relaxed mb-5">نعرض تقييمات عملائنا كما كتبوها بأنفسهم على خرائط جوجل بعد انتهاء النقل، حتى تطلع عليها مباشرة من مصدرها.</p>
          <a href="${MAPS}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-xl font-bold shadow-sm transition"><i class="fab fa-google text-red-500"></i> شاهد تقييماتنا على جوجل</a>
        </section>

        <section id="faq" class="bg-white rounded-2xl shadow-md p-8">
          <h2 class="text-3xl font-bold mb-6 section-title">الأسئلة الشائعة عن ${p.name}</h2>
          <div class="space-y-4">${faq}
          </div>
        </section>

        <section class="bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-2xl shadow-2xl p-10 text-center">
          <h2 class="text-3xl md:text-4xl font-bold mb-4">${p.cta}</h2>
          <p class="text-lg mb-6 opacity-90">تواصل معنا لزيارة الموقع، ونرسل لك جدولاً مكتوباً وعرض سعر قبل البدء. <a href="${D}/" class="underline font-bold text-white">شركة المنطلق لنقل العفش بجدة</a> تخدم المنشآت والأفراد في جميع أحياء جدة.</p>
          <div class="flex flex-wrap justify-center gap-4">
            <a href="tel:+966563806459" class="bg-white text-blue-800 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition"><i class="fas fa-phone ml-2"></i>اتصل الآن: 0563806459</a>
            <a href="https://wa.me/966563806459" class="bg-green-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-600 transition"><i class="fab fa-whatsapp ml-2"></i>واتساب</a>
          </div>
        </section>

      </div>
    </div>
  </div>

  `;
  s = must(s, /<!-- Hero -->[\s\S]*?(?=<!-- خدمات مرتبطة -->)/, body, 'body');
  s = must(s, /(<section id="related-services-links"[\s\S]*?<div class="flex flex-wrap justify-center gap-3 text-sm">)[\s\S]*?(<\/div>)/,
    (m, a, b) => a + '\n' + p.related.map(([u, t]) => `              <a href="${u}" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition">${t}</a>`).join('\n') + '\n          ' + b, 'related');

  s = s.replace(/alt="المنطلق لنقل أثاث الفنادق"/g, 'alt="شركة المنطلق لنقل العفش بجدة"');
  s = s.replace(/(<p class="text-xs text-gray-400 hidden md:block">)[^<]*(<\/p>)/, `$1${p.crumb} بجدة$2`);
  const left = s.split('\n').filter(l => /فنادق|فندق/.test(l) && !p.related.some(([u]) => l.includes(u)));
  if (left.length && slug !== 'hotel-furniture-moving-in-jeddah') throw new Error('template leftovers in ' + slug + ': ' + left[0].trim().slice(0, 140));
  console.log((write ? 'wrote ' : 'checked ') + `/${slug}/`);
  if (write) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, s); }
}
