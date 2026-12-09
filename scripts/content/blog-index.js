// Adds the new posts to blogs/index.html and removes fake view counters.
const path = require('path'); const root = path.join(__dirname, '..', '..');
const fs = require('fs');
const f = path.join(root, 'blogs/index.html');
let s = fs.readFileSync(f, 'utf8');
const args = process.argv.slice(2);
const posts = (args.length ? args : ['./post-checklist.js', './post-besttime.js']).map(p => require(require('path').resolve(p)));

const card = p => `                    <!-- المقال - ${p.crumb} -->
                    <div class="group relative bg-white rounded-2xl shadow-sm border border-slate-100 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 overflow-hidden"
                        data-aos="fade-up" data-aos-delay="100">
                        <div class="relative overflow-hidden h-90">
                            <img width="${p.imgW}" height="${p.imgH}" src="/assets/img/${p.image}" alt="${p.imageAlt}"
                                class="w-full h-full object-cover transition-all duration-700 group-hover:scale-110" loading="lazy" decoding="async">
                            <div class="absolute top-3 right-3 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                                ${p.badge}
                            </div>
                        </div>
                        <div class="p-5">
                            <h3 class="text-xl font-bold text-slate-800 mb-2 line-clamp-2">
                                <a href="/blogs/${p.slug}/" class="hover:text-blue-600">${p.h1}</a>
                            </h3>
                            <p class="text-slate-500 text-sm mb-4 line-clamp-2">${p.cardDesc}</p>
                            <a href="/blogs/${p.slug}/"
                                class="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-indigo-600 transition-colors">
                                اقرأ المقال <i class="fas fa-arrow-left text-xs"></i>
                            </a>
                        </div>
                    </div>
`;

if (!s.includes('/blogs/' + posts[0].slug + '/')) {
  const marker = '                    <!-- المقال - فك وتركيب العفش في جدة -->';
  if (!s.includes(marker)) throw new Error('first card marker not found');
  s = s.replace(marker, posts.map(card).join('') + marker);

  const dirMarker = /(<section id="static-blogs-directory"[\s\S]*?<div class="grid[^"]*">)/;
  if (!dirMarker.test(s)) throw new Error('directory marker not found');
  s = s.replace(dirMarker, `$1\n${posts.map(p => `                <a href="/blogs/${p.slug}/" class="p-3 bg-white hover:bg-blue-50 border border-slate-200 rounded-lg transition font-medium">${p.crumb}</a>`).join('\n')}`);
}

// fake view counters ("4.8k مشاهدة")
const before = (s.match(/مشاهدة<\/span>/g) || []).length;
s = s.replace(/\s*<span><i class="fas fa-eye ml-1"><\/i>[^<]*مشاهدة<\/span>/g, '');
const after = (s.match(/مشاهدة<\/span>/g) || []).length;
fs.writeFileSync(f, s);
console.log('view counters removed:', before - after, 'remaining:', after);
