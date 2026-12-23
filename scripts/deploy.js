// Uploads changed site files to the live server over SSH.
// Usage: node scripts/deploy.js            -> only lists what would change
//        node scripts/deploy.js --write    -> backs up public_html on the server, uploads, verifies,
//                                             then submits the changed pages to IndexNow
// Connection details live in ~/.ssh/config under the host alias "almontalaq" (not in this repo).
// Only files of this site are touched, and nothing is ever deleted on the server.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
process.chdir(root);
const write = process.argv.includes('--write');
const REMOTE = 'domains/almontalaqmoving.com/public_html';
const MAX = { maxBuffer: 256 * 1024 * 1024 };
const ssh = (cmd, input) => execFileSync('ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=20', 'almontalaq', cmd], { ...MAX, input });

// public files only: no node_modules, scripts, src or project config
const PUBLIC = /^(index\.html|404\.html|footer\.html|\.htaccess|robots\.txt|llms\.txt|[0-9a-f]{32}\.txt|sitemap\.xml|site\.webmanifest|favicon\.ico|(assets|icons|components|dist)\/.+|(?!node_modules\/|scripts\/|src\/).+\/index\.html)$/;
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '.', ':!node_modules'], MAX)
  .toString().split('\0').concat('dist/output.css')
  .filter((f, i, a) => f && PUBLIC.test(f) && a.indexOf(f) === i && fs.existsSync(f));

// line endings are ignored, so CRLF/LF differences do not count as changes
const hash = f => crypto.createHash('md5').update(Buffer.from(fs.readFileSync(f).filter(b => b !== 13))).digest('hex');
const PHP = `<?php chdir(getenv('HOME').'/${REMOTE}') or exit(1);
foreach (explode("\\0", base64_decode('${Buffer.from(files.join('\0')).toString('base64')}')) as $f)
  echo is_file($f) ? md5(str_replace("\\r", '', file_get_contents($f))) : '-', "\\n";`;
const changed = () => {
  const remote = ssh('php', PHP).toString().trim().split('\n');
  if (remote.length !== files.length) throw new Error('unexpected server reply: ' + remote.slice(0, 3).join(' | '));
  return files.filter((f, i) => hash(f) !== remote[i]).map(f => [remote[files.indexOf(f)] === '-' ? 'new' : 'changed', f]);
};

const list = changed();
console.log(`${files.length} public files, ${list.length} to upload`);
list.forEach(([k, f]) => console.log(`  ${k.padEnd(8)}${f}`));
if (write && list.length) {
  const name = `backups/almontalaq/${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.tar.gz`;
  console.log('backup: ~/' + ssh(`set -e; mkdir -p backups/almontalaq; tar -czf ${name} -C ${REMOTE} .; tar -tzf ${name} >/dev/null; du -h ${name}`).toString().trim().split(/\s+/).reverse().join(' '));
  const tar = execFileSync('tar', ['-cf', '-', '-T', '-'], { ...MAX, input: list.map(([, f]) => f).join('\n') + '\n' });
  ssh(`umask 022; tar -xf - --no-same-permissions -C ${REMOTE}`, tar);
  const left = changed();
  if (left.length) throw new Error('not uploaded correctly: ' + left.map(x => x[1]).join(', '));
  console.log(`uploaded and verified: ${list.length} files`);
  // tell Bing/Yandex about the changed pages (a failure here does not undo the upload)
  const { submit, toUrl } = require('./indexnow');
  submit(list.map(([, f]) => toUrl(f))).catch(e => console.error('IndexNow failed: ' + e.message));
}
