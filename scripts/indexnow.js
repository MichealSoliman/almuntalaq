// Tells IndexNow (Bing, Yandex and others) which pages changed, so they recrawl them soon.
// Usage: node scripts/indexnow.js --all              -> every URL in sitemap.xml
//        node scripts/indexnow.js <url-or-file> ...  -> given URLs, or site files such as areas/x/index.html
// The key is the public file <32 hex>.txt in the site root (it must be live on the server first).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const HOST = 'almontalaqmoving.com';
const SITE = `https://${HOST}/`;

const keyFile = fs.readdirSync(root).find(f => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('IndexNow key file not found in site root');
const key = keyFile.slice(0, 32);

// site file -> public URL; files that are not pages return null
function toUrl(arg) {
  if (/^https?:\/\//.test(arg)) return arg;
  const f = arg.replace(/\\/g, '/').replace(/^\.\//, '');
  if (f === 'index.html') return SITE;
  if (/^(components|assets|icons|dist|scripts|src|node_modules)\//.test(f)) return null;
  if (f === '404.html' || !/(^|\/)index\.html$/.test(f)) return null;
  return SITE + f.replace(/index\.html$/, '');
}

async function submit(urls) {
  urls = [...new Set(urls.filter(Boolean))];
  if (!urls.length) return console.log('IndexNow: no page URLs to submit');
  for (let i = 0; i < urls.length; i += 10000) {
    const urlList = urls.slice(i, i + 10000);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: SITE + keyFile, urlList }),
    });
    // 200 = accepted, 202 = received (key check pending); anything else is a failure
    if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    console.log(`IndexNow: HTTP ${res.status}, submitted ${urlList.length} URLs`);
  }
}

module.exports = { submit, toUrl };

if (require.main === module) {
  const args = process.argv.slice(2);
  const urls = args.includes('--all')
    ? [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1])
    : args.map(toUrl);
  submit(urls).catch(e => { console.error(e.message); process.exit(1); });
}
