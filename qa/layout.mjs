import { instance, start, ready, photo, fail, problems } from './kit.mjs';
const groups = (
  process.env.SIZES || '320x660,390x844,542x815,768x1024,1024x745,1440x900,1820x880,1920x1080'
)
  .split(',')
  .map((s) => s.split('x').map(Number));
const langs = (process.env.LANGUAGES || 'zh,en').split(',');
const activities = ['chiproom'];
const routes = [
  '',
  ...[
    'ihr',
    'agent',
    'danlu',
    'chiproom',
    'paper',
    'perf',
    'score',
    'tongxing',
    'interview-agent',
  ].map((w) => 'work=' + w),
  ...['architecture', 'audit', 'priority', 'retrieval', 'workload', 'flight'].map((n) => 'note=' + n),
];
const inspect = async (page, key) => {
  const results = await page.evaluate(async () => {
    const issues = [];
    if (document.documentElement.scrollWidth > innerWidth + 1)
      issues.push('scrollWidth=' + document.documentElement.scrollWidth);
    for (const el of document.querySelectorAll('.illustration'))
      if (!el.childElementCount || el.offsetHeight < 15) issues.push('blank plate ' + el.className);
    for (const table of document.querySelectorAll('.ledger'))
      if (table.offsetWidth - table.parentNode.clientWidth > 1)
        issues.push('wide table ' + table.getAttribute('aria-label'));
    for (const el of document.querySelectorAll('img')) {
      if (!el.loading || el.loading !== 'lazy' || el.complete) {
        if (!el.complete) await el.decode().catch(() => {});
        if (!el.naturalWidth) issues.push('image ' + el.getAttribute('src'));
      }
    }
    for (const rail of document.querySelectorAll('.screen-strip')) {
      const b = rail.getBoundingClientRect();
      if (b.left < -1 || b.right > innerWidth + 1 || getComputedStyle(rail).overflowX !== 'auto') {
        issues.push('thumbnail strip is outside the viewport or cannot scroll');
      }
      const active = rail.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
      if (!active || active.right < b.left || active.left > b.right) issues.push('selected thumbnail is hidden');
    }
    for (const el of document.querySelectorAll(
      'h1,h2,h3,dd,p,button,a,.ledger,figcaption,.case-flag,.illustration,pre,.specific,.topline,.menu-footer,.article-body,.hero-lead,.hero-links,.byline,.personal-actions'
    )) {
      const b = el.getBoundingClientRect(),
        style = getComputedStyle(el);
      if (
        !b.width ||
        !b.height ||
        style.visibility === 'hidden' ||
        el.closest(
          '[aria-hidden=true],.print-roll,.archive-cover,.sr-only,.skip,.bird-pins,.by-wrap,.screen-strip'
        ) ||
        !!el.querySelector('canvas')
      )
        continue;
      const id = el.id || el.className || el.innerText.slice(0, 10);
      if (b.x < -2 || b.right > innerWidth + 2)
        issues.push(id + ' viewport (' + Math.round(b.x) + ' .. ' + Math.round(b.right) + ')');
      if (
        el.scrollWidth - el.clientWidth > 3 &&
        !el.querySelector('svg,img,video,span,canvas,button,div,i,b') &&
        el.clientWidth &&
        style.overflowX === 'visible'
      )
        issues.push(id + ' text overflow ' + el.scrollWidth + ' / ' + el.clientWidth);
    }
    return issues;
  });
  if (results.length) fail(key + ' ' + [...new Set(results)].slice(0, 7).join(' | '));
};
async function check(browser, [width, height], lang) {
  const p = await instance(browser, width, height, {
    reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
  });
  let count = 0;
  for (const path of routes) {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(path)) continue;
    const id = path.split('=')[1] || 'hero',
      key = width + '-' + lang + '-' + id;
    const query =
      (lang === 'en' ? 'lang=en&' : '') + path + (activities.includes(id) ? '#try' : '');
    try {
      await ready(p, query ? '?' + query : '');
      if (id === 'flight') await p.locator('.negative:is(.live,.fallback)').waitFor();
      if (activities.includes(id)) await p.waitForSelector('.study > :not(.wait-study)');
      await p.waitForTimeout(id === 'hero' ? 390 : 85);
      await inspect(p, key);
      await photo(p, key);
      if (id === 'hero') {
        for (const where of ['works', 'capabilities', 'writing', 'studio', 'contact']) {
          await p.evaluate(
            (where) => document.getElementById(where).scrollIntoView({ block: 'start' }),
            where
          );
          await p.waitForTimeout(145);
          await photo(p, width + '-' + lang + '-' + where);
        }
      }
      count++;
    } catch (e) {
      fail(key + ' ' + e.message.slice(0, 208));
    }
  }
  await p.close();
  console.log(width + '×' + height + ' ' + lang + ' · ' + count + ' pages');
}
await start(async (browser) => {
  for (let i = 0; i < groups.length; i += 2) {
    const batch = groups.slice(i, i + 2).flatMap((d) => langs.map((l) => check(browser, d, l)));
    for (const result of await Promise.allSettled(batch))
      if (result.status === 'rejected') fail(result.reason.message);
  }
  console.log('Layout issues: ' + problems.size);
});
