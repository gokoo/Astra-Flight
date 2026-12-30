import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const manifest = JSON.parse(readFileSync('src/content/screens.generated.json', 'utf8'));
const check = name => {
  assert(name && !name.startsWith('/') && !name.split('/').some(s => s.startsWith('.')), name);
  const file = resolve('dist', name);
  assert(statSync(file).size > 0, name);
  return file;
};
const paths = new Set();
for (const product of Object.values(manifest)) {
  for (const { src, preview, thumb } of product.shots) {
    for (const media of [src, preview, thumb]) check(media);
    paths.add(src);
  }
  for (const doc of [product.pdf, product.workbook]) if (doc) check(doc);
}
for (const name of ['Yifei-Zhang-ZH.pdf', 'Yifei-Zhang-EN.pdf', 'media/ihr.mp4',
                    'media/phrase.zip', 'flight/swift.yfg', 'index.html',
                    'en/index.html', 'robots.txt', 'sitemap.xml', 'llms.txt',
                    'llms-full.txt', 'rss.xml', 'rss-en.xml',
                    'work/ihr/index.html', 'work/ihr/index.md']) check(name);
for (const suffix of ['.mp4', '-film.webp', '-strip.webp', '-zh.vtt', '-en.vtt']) check('media/seen' + suffix);
check('reading/Lingshu-iHR.pdf');
for (let i = 1; i <= 8; i++) {
  check('reading/ihr/0' + i + '.webp');
  if (i <= 3) check('reading/ihr/0' + i + '-small.webp');
}
for (const prefix of ['', 'en/']) {
  for (const ext of ['html', 'md']) {
    const story = readFileSync(check(prefix + 'work/ihr/index.' + ext), 'utf8');
    for (const path of ['media/seen.mp4', 'reading/Lingshu-iHR.pdf']) assert(story.includes(path), prefix + path);
  }
}
for (const id of ['if-that-day', 'jielei']) {
  assert(manifest[id]?.shots.length >= 3, id + ' gallery is incomplete');
  const page = readFileSync(check('play/' + id + '/index.html'), 'utf8');
  const original = readFileSync(check('play/' + id + '/original.html'));
  assert(original.equals(readFileSync('public/play/' + id + '/index.html')), id + ' standalone edition');
  const list = page.match(/<script id="game-files" type="application\/json">(.*?)<\/script>/);
  assert(list, id + ' loading manifest');
  const pieces = JSON.parse(list[1]).map(({ name, bytes, integrity }) => {
    assert(name.startsWith(id + '-') && name.endsWith('.bin'));
    const b = readFileSync(check('assets/' + name));
    assert.equal(bytes, b.length);
    assert.equal(integrity, 'sha256-' + createHash('sha256').update(b).digest('base64'));
    return b;
  });
  const program = gunzipSync(Buffer.concat(pieces));
  const begin = original.indexOf('<script>') + 8;
  assert(program.equals(original.subarray(begin, original.indexOf('</script>', begin))),
    id + ' must run the exact original game');
  assert(page.endsWith(original.subarray(original.indexOf('</script>', begin) + 9).toString()), id + ' notices');
  console.log(id, pieces.length, 'shared parts, verified against the original script');
}
for (const file of readdirSync('dist', { recursive: true })) {
  assert(!file.split('/').some(s => s.startsWith('.')), file);
  assert(!/\.(?:pem|key|map|sqlite|bak|log)$/i.test(file), file);
}
const html = readFileSync('dist/index.html', 'utf8');
assert.match(html, /https:\/\/yifei\.degotchi\.com\//);
for (const [,asset] of html.matchAll(/(?:href|src)="(?:\.\/|\/)(assets\/[^"]+)"/g)) check(asset);
assert.match(html, /(?:\.\/|\/)assets\/index-.*\.js/);
console.log('Verified', paths.size, 'full-size images, previews, reports, SEO/GEO files and linked assets.');
