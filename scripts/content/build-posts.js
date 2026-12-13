// Builds new blog posts from blogs/how-to-pack-furniture/index.html as a layout template.
const fs = require('fs');
const path = require('path');
const root = require('path').join(__dirname, '..', '..');
const D = 'https://almontalaqmoving.com';
const args = process.argv.slice(2);
const posts = (args.length ? args : ['./post-checklist.js', './post-besttime.js']).map(p => require(require('path').resolve(p)));
const allPosts = [
  ['/blogs/restaurant-relocation-checklist-jeddah/', 'قائمة نقل مطعم أو كافيه'],
  ['/blogs/shop-relocation-keep-customers-jeddah/', 'نقل المحل دون خسارة العملاء'],
  ['/blogs/clinic-relocation-plan-jeddah/', 'خطة نقل عيادة أو مركز طبي'],
  ['/blogs/school-furniture-moving-summer-jeddah/', 'نقل أثاث المدرسة في الإجازة'],
  ['/blogs/moving-furniture-towers-compounds-jeddah/', 'النقل في الأبراج والمجمعات'],
  ['/blogs/prepare-new-home-before-moving-jeddah/', 'تجهيز البيت الجديد قبل النقل'],
  ['/blogs/furniture-moving-checklist/', 'قائمة تجهيز نقل العفش'],
  ['/blogs/best-time-to-move-furniture-jeddah/', 'أفضل وقت لنقل العفش في جدة'],
  ['/blogs/furniture-moving-prices-in-jeddah/', 'اسعار نقل العفش في جدة'],
  ['/blogs/how-to-choose-furniture-moving-company/', 'كيف تختار شركة نقل عفش موثوقة'],
  ['/blogs/how-to-pack-furniture/', 'خطوات تغليف الأثاث'],
  ['/blogs/furniture-moving-mistakes-in-jeddah/', 'أخطاء شائعة عند نقل العفش'],
  ['/blogs/villa-furniture-moving-prices-jeddah/', 'اسعار نقل عفش الفلل بجدة'],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const tpl = fs.readFileSync(path.join(root, 'blogs/how-to-pack-furniture/index.html'), 'utf8');

function must(s, re, to, label) {
  if (!re.test(s)) throw new Error('template marker not found: ' + label);
  return s.replace(re, to);
}

for (const p of posts) {
  const url = `${D}/blogs/${p.slug}/`;
  const img = `${D}/assets/img/${p.image}`;
  let s = tpl;
  s = must(s, /<title>[^<]*<\/title>/, `<title>${p.title}</title>`, 'title');
  s = must(s, /<meta name="description"\s+content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`, 'description');
  s = must(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical');
  s = must(s, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`, 'og:title');
  s = must(s, /<meta property="og:description"\s+content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`, 'og:description');
  s = must(s, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${img}">`, 'og:image');
  s = must(s, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url');
  s = must(s, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(p.title)}">\n    <meta name="twitter:image" content="${img}">`, 'twitter:title');
  s = must(s, /<meta name="twitter:description"\s+content="[^"]*">/, `<meta name="twitter:description" content="${esc(p.desc)}">`, 'twitter:description');

  // schema: drop all template JSON-LD blocks, insert one graph where the first one was
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${url}#article`, headline: p.h1, description: p.desc,
        image: { '@type': 'ImageObject', url: img, width: p.imgW, height: p.imgH },
        datePublished: p.datePublished, dateModified: p.datePublished, inLanguage: 'ar-SA',
        author: { '@id': `${D}/#organization` }, publisher: { '@id': `${D}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      },
      {
        '@type': 'Organization', '@id': `${D}/#organization`, name: 'شركة المنطلق لنقل العفش بجدة', url: `${D}/`,
        logo: { '@type': 'ImageObject', url: `${D}/assets/img/logo.webp` },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${D}/` },
          { '@type': 'ListItem', position: 2, name: 'المقالات', item: `${D}/blogs/` },
          { '@type': 'ListItem', position: 3, name: p.crumb, item: url },
        ],
      },
      {
        '@type': 'FAQPage', '@id': `${url}#faq`,
        mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
  let first = true;
  s = s.replace(/[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, () => {
    if (!first) return '';
    first = false;
    return `    <script type="application/ld+json">\n${JSON.stringify(graph, null, 2)}\n</script>\n`;
  });
  if (first) throw new Error('no JSON-LD in template');

  s = must(s, /دليل تغليف الأثاث بجدة<\/p>/, `${p.headerTag}</p>`, 'header tag');
  s = must(s, /<span>كيفية تغليف الأثاث بجدة لحمايته من\.\.\.<\/span>/, `<span>${p.crumb}</span>`, 'breadcrumb');

  const toc = p.toc.map(([id, t], i) => `                        <li><a href="#${id}" class="block py-2 px-3 hover:bg-gray-100 rounded">${i + 1}. ${t}</a></li>`).join('\n');
  const faqHtml = p.faq.map(([q, a]) => `
                        <div class="border-b border-gray-100 pb-4">
                            <h3 class="font-bold text-lg text-blue-900 mb-2"><i class="fas fa-question-circle text-blue-500 ml-2"></i>${q}</h3>
                            <p class="text-gray-700">${a}</p>
                        </div>`).join('');
  const main = `<!-- Hero Section -->
    <section class="hero-pattern text-white py-12">
        <div class="container mx-auto px-4">
            <div class="max-w-4xl">
                <h1 class="text-4xl md:text-5xl font-bold mb-4">${p.h1}</h1>
                <p class="text-lg mb-6 text-gray-200">${p.intro}</p>
                <div class="flex flex-wrap gap-3 text-sm text-gray-300">
                    <span><i class="fas fa-calendar-alt ml-1"></i> <time datetime="${p.datePublished}">${p.datePublished}</time></span>
                    <span><i class="fas fa-user-edit ml-1"></i> فريق <a href="${D}/" class="underline">شركة المنطلق</a></span>
                </div>
            </div>
        </div>
    </section>

    <div class="container mx-auto px-4 py-12">
        <div class="flex flex-col lg:flex-row gap-8">
            <!-- Sidebar -->
            <div class="lg:w-1/4">
                <div class="bg-white rounded-2xl shadow-md p-6 sticky top-24">
                    <h3 class="text-xl font-bold mb-4 text-blue-600">محتويات المقال</h3>
                    <ul class="space-y-2 text-sm">
${toc}
                    </ul>
                    <div class="mt-6 bg-blue-50 p-4 rounded-xl">
                        <h4 class="font-bold">معاينة مجانية</h4>
                        <p class="text-sm">نحدد معك الموعد وحجم السيارة والسعر قبل يوم النقل</p><a href="tel:+966563806459"
                            class="block mt-3 bg-blue-600 text-white text-center py-2 rounded-lg">اتصل الآن</a>
                    </div>
                </div>
            </div>

            <!-- Main Content -->
            <article class="lg:w-3/4 space-y-10">
                <figure class="bg-white rounded-2xl shadow-md overflow-hidden">
                    <img src="/assets/img/${p.image}" width="${p.imgW}" height="${p.imgH}" fetchpriority="high" decoding="async" class="w-full max-h-[460px] object-cover" alt="${esc(p.imageAlt)}">
                    <figcaption class="text-xs text-center p-2 text-gray-500">${p.imageAlt}</figcaption>
                </figure>
${p.body}
                <section id="faq" class="bg-white rounded-2xl shadow-md p-8">
                    <h2 class="text-3xl font-bold mb-6 section-title">الأسئلة الشائعة</h2>
                    <div class="space-y-4">${faqHtml}
                    </div>
                </section>

                <!-- CTA ختامية -->
                <section class="bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-2xl shadow-lg p-10 text-center">
                    <h2 class="text-3xl font-bold mb-4">${p.cta}</h2>
                    <p class="text-xl mb-6"><a href="${D}/" class="text-blue-200 underline font-bold">شركة المنطلق</a> تتولى نقل عفشك داخل جدة ومنها إلى مدن المملكة، مع معاينة مجانية وسعر واضح قبل البدء.</p>
                    <div class="flex flex-col sm:flex-row gap-4 justify-center"><a href="tel:+966563806459"
                            class="bg-white text-blue-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition">اتصل:
                            0563806459</a><a href="https://wa.me/966563806459"
                            class="bg-green-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-600 transition">واتساب:
                            0563806459</a></div>
                </section>
            </article>
        </div>
    </div>


    `;
  s = must(s, /<!-- Hero Section -->[\s\S]*?(?=<!-- مقالات ذات صلة -->)/, main, 'hero..main');

  const related = allPosts.filter(([u]) => u !== `/blogs/${p.slug}/`).slice(0, 5)
    .map(([u, t]) => `            <a href="${u}" class="px-3.5 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 rounded-lg border border-slate-200 transition text-xs md:text-sm">${t}</a>`).join('\n');
  s = must(s, /(<section id="related-blog-posts"[\s\S]*?<div class="flex flex-wrap gap-2\.5">)[\s\S]*?(<\/div>\s*<\/section>)/, `$1\n${related}\n        $2`, 'related');

  const dir = path.join(root, 'blogs', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), s);
  console.log('built', `/blogs/${p.slug}/`, Math.round(s.length / 1024) + 'KB');
}
