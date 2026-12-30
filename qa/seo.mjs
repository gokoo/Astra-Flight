import { assert, base, step } from './kit.mjs';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const dist = resolve(root, 'dist');
const textFiles = (await readdir(resolve(root, 'src/reading/texts')))
  .filter((f) => f.endsWith('.zh.md'))
  .map((f) => f.replace(/\.zh\.md$/, ''))
  .sort();

const issueSrc = await readFile(resolve(root, 'src/content/issue.ts'), 'utf8');
const noteIds = new Set(
  [...issueSrc.matchAll(/path:\s*\{\s*note:\s*'([^']+)'\s*\}/g)].map((m) => m[1])
);
const articlePaths = textFiles.map((id) => `/${noteIds.has(id) ? 'note' : 'work'}/${id}/`);
const allPaths = [
  '/',
  '/en/',
  ...articlePaths,
  ...articlePaths.map((p) => '/en' + p),
  '/note/flight/',
  '/en/note/flight/',
  '/work/ihr-analysis/',
  '/en/work/ihr-analysis/',
];

await step('SEO & GEO static build artifacts', async () => {
  for (const rel of [
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    'rss.xml',
    'rss-en.xml',
    '_headers',
    '_redirects',
  ]) {
    await access(resolve(dist, rel));
  }

  const robots = await readFile(resolve(dist, 'robots.txt'), 'utf8');
  assert(robots.includes('OAI-SearchBot') && robots.includes('PerplexityBot') && robots.includes('Sitemap:'));

  const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, allPaths.length, `sitemap count mismatch: ${locs.length} vs ${allPaths.length}`);

  const llms = await readFile(resolve(dist, 'llms.txt'), 'utf8');
  const llmsFull = await readFile(resolve(dist, 'llms-full.txt'), 'utf8');
  assert(llms.includes('474') && llms.includes('2,800'));
  assert(llmsFull.length > 30000, 'llms-full.txt seems unexpectedly short');
  assert(!/^::/m.test(llmsFull), 'llms-full.txt leaked raw :: widget markers');

  const rssZh = await readFile(resolve(dist, 'rss.xml'), 'utf8');
  const rssEn = await readFile(resolve(dist, 'rss-en.xml'), 'utf8');
  assert.equal((rssZh.match(/<item>/g) || []).length, textFiles.length);
  assert.equal((rssEn.match(/<item>/g) || []).length, textFiles.length);

  const seenTitles = new Set();
  for (const path of allPaths) {
    const file = resolve(dist, path.replace(/^\//, ''), 'index.html');
    const html = await readFile(file, 'utf8');
    const code = path.startsWith('/en/') ? 'EN' : 'ZH';
    const cvs = [...html.matchAll(/href="\/Yifei-Zhang-(ZH|EN)\.pdf"/g)].map((m) => m[1]);
    assert.deepEqual(cvs, [code], `expected one localized résumé on ${path}`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] || '';
    const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1] || '';
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || '';
    const ogImg = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] || '';
    const ldRaw = html.match(/<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];

    assert(title.length >= 10, `short title on ${path}`);
    assert(!seenTitles.has(title), `duplicate title on ${path}: ${title}`);
    seenTitles.add(title);
    assert(desc.length >= 40, `short description on ${path}`);
    assert(canonical.endsWith(path), `canonical mismatch on ${path}: ${canonical}`);
    assert(html.includes('hreflang="zh-CN"') && html.includes('hreflang="en"'), `missing hreflang on ${path}`);
    assert(ogImg.startsWith('https://'), `invalid og:image on ${path}`);
    const ogRel = new URL(ogImg).pathname.replace(/^\//, '');
    await access(resolve(dist, ogRel));
    assert(ldRaw, `missing JSON-LD on ${path}`);
    const ld = JSON.parse(ldRaw);
    assert.equal(ld['@context'], 'https://schema.org');
    assert(html.includes('<h1>'), `prerendered #root missing <h1> on ${path}`);
  }

  for (const p of [...articlePaths, ...articlePaths.map((x) => '/en' + x)]) {
    const mdFile = resolve(dist, p.replace(/^\//, ''), 'index.md');
    const md = await readFile(mdFile, 'utf8');
    assert(md.startsWith('---\n') && md.includes('# '), `invalid markdown mirror: ${p}index.md`);
    assert(!/^::/m.test(md), `raw :: marker leaked in ${p}index.md`);
  }
});

await step('SEO & GEO live HTTP endpoints', async () => {
  for (const [path, type] of [
    ['/robots.txt', 'text/plain'],
    ['/sitemap.xml', 'application/xml'],
    ['/llms.txt', 'text/plain'],
    ['/llms-full.txt', 'text/plain'],
    ['/rss.xml', 'application/xml'],
    ['/work/ihr/', 'text/html'],
    ['/work/ihr', 'text/html'],
    ['/en/note/audit/', 'text/html'],
    ['/work/ihr/index.md', 'text/markdown'],
  ]) {
    const res = await fetch(new URL(path, base));
    assert.equal(res.status, 200, `${path} -> HTTP ${res.status}`);
    assert((res.headers.get('content-type') || '').includes(type), `${path} content-type mismatch`);
  }
});
