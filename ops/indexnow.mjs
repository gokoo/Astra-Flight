/**
 * Notify IndexNow (Bing, ChatGPT Search index, Yandex, Seznam) after deploying to Cloudflare.
 * Usage:
 *   1. Create a 32-char hex key (e.g. `openssl rand -hex 16`)
 *   2. Save the key to `public/<KEY>.txt` (content is just the key) and deploy once
 *   3. Run: `INDEXNOW_KEY=<KEY> npm run ping:indexnow`
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const key = process.env.INDEXNOW_KEY?.trim();
if (!key) {
  console.error('Missing INDEXNOW_KEY. Example: INDEXNOW_KEY=<32-char-key> npm run ping:indexnow');
  process.exit(1);
}

const sitemap = await readFile(resolve(root, 'dist/sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('dist/sitemap.xml has no URLs. Run npm run build first.');

const host = new URL(urlList[0]).host;
const keyLocation = `https://${host}/${key}.txt`;

const response = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});

console.log(`IndexNow -> HTTP ${response.status} (${urlList.length} URLs submitted for ${host})`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
