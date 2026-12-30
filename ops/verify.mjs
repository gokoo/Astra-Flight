import assert from 'node:assert/strict';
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
                    'media/phrase.zip', 'flight/swift.yfg', 'index.html']) check(name);
for (const id of ['if-that-day', 'jielei']) {
  assert(manifest[id]?.shots.length >= 3, id + ' gallery is incomplete');
  check('play/' + id + '/index.html');
}
for (const file of readdirSync('dist', { recursive: true })) {
  assert(!file.split('/').some(s => s.startsWith('.')), file);
  assert(!/\.(?:pem|key|map|sqlite|bak|log)$/i.test(file), file);
}
const html = readFileSync('dist/index.html', 'utf8');
assert.match(html, /https:\/\/yifei\.degotchi\.com\//);
for (const [,asset] of html.matchAll(/(?:href|src)="\.\/(assets\/[^"]+)"/g)) check(asset);
assert.match(html, /\.\/assets\/index-.*\.js/);
console.log('Verified', paths.size, 'full-size images, previews, reports and linked assets.');
