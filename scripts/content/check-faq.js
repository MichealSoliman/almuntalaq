// Checks that every FAQ answer in the FAQPage schema also appears, word for word, in the visible page.
// Usage: node scripts/content/check-faq.js [--list]
const fs=require('fs');const {JSDOM}=require('jsdom');process.chdir(require("path").join(__dirname,"..",".."));
const norm=s=>s.replace(/<\/?(a|strong|b|em|span)(\s[^>]*)?>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[،,.؟?!:"«»“”'()\-–⭐✳️]/g,' ').replace(/[\s\u200f\u200e]+/g,' ').trim();
const locs=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/almontalaqmoving.com\/([^<]*)<\/loc>/g)].map(m=>m[1]);
const out=[];let n=0,bad=0;
for(const p of locs){const html=fs.readFileSync(p+'index.html','utf8');const d=new JSDOM(html).window.document;
 const visible=norm(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'').replace(/<head>[\s\S]*?<\/head>/,''));
 for(const s of d.querySelectorAll('script[type="application/ld+json"]')){const j=JSON.parse(s.textContent);for(const g of (j['@graph']||[j]))if(g['@type']==='FAQPage')for(const q of g.mainEntity){n++;const a=q.acceptedAnswer.text;
  if(!visible.includes(norm(a))){bad++;out.push(p+' | Q: '+q.name+'\n   A: '+a)}}}}
console.log('answers',n,'not matching visible',bad);if(process.argv.includes("--list"))console.log(out.join('\n'));
