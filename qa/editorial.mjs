import { start, instance, photo, ready, step, assert, drag, safari } from './kit.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const source = join(process.cwd(), 'src/reading/texts');
const files = await readdir(source);
const library = JSON.parse(
  await readFile(join(process.cwd(), 'src/content/screens.generated.json'), 'utf8')
);
const work = files
  .filter((f) => f.endsWith('.zh.md'))
  .map((s) => s.split('.')[0])
  .sort();
const routes = (id) =>
  (['priority', 'retrieval', 'audit', 'workload', 'architecture'].includes(id) ? 'note=' : 'work=') + id;
const type = (s) =>
  s.startsWith('::') ? s : s.startsWith('## ') ? 'h2' : s.startsWith('> ') ? 'quote' : 'p';
const markers = new Set();
for (const id of work) {
  const [a, b] = await Promise.all(
    ['zh', 'en'].map(async (l) =>
      (await readFile(join(source, id + '.' + l + '.md'), 'utf8')).trim().split(/\n{2,}/)
    )
  );
  assert.deepEqual(a.map(type), b.map(type), id + ' translation drift');
  assert(a.length >= 16);
  assert(a.filter((l) => type(l) === 'h2').length >= 3);
  a.filter((s) => s.startsWith('::')).forEach((s) => markers.add(s));
}
assert.equal(work.length, 14);
console.log('Paired texts:', work.length, ' · illustrations and embeds:', markers.size);
const align = async (page, s) => {
  await page
    .locator(s)
    .first()
    .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(240);
};
const visible = async (p, s) => p.locator(s).first().waitFor();
const use = async (p, s) => p.locator(s).first().click();
const hide = async (p, s) => p.locator(s).first().waitFor({ state: 'detached' });
const label = async (p) =>
  p.evaluate(
    () =>
      Array.from(document.querySelectorAll('[data-reading-anchor]'))
        .filter((el) => el.getBoundingClientRect().top <= Math.min(180, innerHeight * 0.24))
        .pop()?.id
  );
const checks = {
  editions: async (p) => {
    const seen = new Set();
    for (const id of work) {
      await ready(p, '?' + routes(id));
      assert.equal(await p.locator('.monograph').count(), 1, id);
      assert.equal(await p.locator('.postscript').count(), 1);
      assert.equal(await p.locator('.study').count(), id === 'chiproom' ? 1 : 0);
      assert.equal(
        await p.locator('h2[id^="part"]').count(),
        await p.locator('.contents li a[href*="#part-"]').count()
      );
      const numbers = await p.locator('figcaption>span').allTextContents();
      assert(numbers.length > 0, id);
      assert.deepEqual(
        numbers.map((n) => parseInt(n.split(' ').at(-1))),
        numbers.map((_, j) => j + 1)
      );
      if (['ihr', 'priority', 'perf', 'workload'].includes(id)) {
        const legacy = await p
          .locator('.longform img, .longform source')
          .evaluateAll((items) =>
            items
              .map((el) => el.getAttribute('src') || el.getAttribute('srcset') || '')
              .filter((src) =>
                /\/reading\/(?:lingshu\/|ihr-(?:signal|radar)|team-(?:brief|high|first)|perf-weights)/.test(
                  src
                )
              )
          );
        assert.deepEqual(legacy, [], id + ' still renders staged UI');
      }
      if (id === 'perf') {
        assert.deepEqual(
          await p.locator('.block-formula-inputs tbody td:last-child').allTextContents(),
          ['—', '94', '—', '102']
        );
      }
      if (id === 'workload') {
        assert.deepEqual(
          await p.locator('.block-signal-check tbody td:last-child').allTextContents(),
          ['不饱和', '填报饱和']
        );
        assert.equal(await p.locator('.block-workload-periods tbody tr').count(), 3);
      }
      const failures = await p.evaluate(async () => {
        const missing = [];
        for (const img of document.images) {
          img.loading = 'eager';
          try {
            await img.decode();
          } catch {
            missing.push(img.src);
          }
          if (!img.naturalWidth) missing.push(img.src);
        }
        for (const node of document.querySelectorAll('a[href]')) {
          const u = new URL(node.href);
          if (
            u.origin === location.origin &&
            u.pathname === location.pathname &&
            u.search === location.search &&
            u.hash &&
            !document.getElementById(u.hash.slice(1))
          )
            missing.push(u.hash);
        }
        return missing;
      });
      assert.deepEqual(failures, [], id);
      for (const href of await p
        .locator('.reading-grid [download]')
        .evaluateAll((items) => items.map((a) => a.href))) {
        const resp = await p.request.get(href);
        assert(resp.ok());
        assert((await resp.body()).length > 350);
        seen.add(href.split('/').pop());
      }
    }
    for (const file of [
      'assignment.py',
      'matching.py',
      'lingshu.sql',
      'Zhiqing-ZH.pdf',
      'audit.csv',
      'check_audit.py',
      'rounding.mjs',
    ])
      assert(seen.has(file));
  },
  language: async (p) => {
    await ready(p, '?work=ihr#part-3');
    await p.waitForTimeout(360);
    assert.equal(
      await p.locator('.contents [aria-current]').getAttribute('href'),
      '/work/ihr/#part-3'
    );
    const top = await p.locator('#part-3').evaluate((el) => el.getBoundingClientRect().top);
    assert(top > 65 && top < 160, 'chapter start ' + top);
    await p.locator('#line-20').evaluate((el) => {
      el.scrollIntoView({ block: 'start' });
      scrollBy(0, -98);
    });
    await p.waitForTimeout(300);
    await p.mouse.wheel(0, -34);
    await p.waitForTimeout(460);
    const old = await label(p);
    const zhTitle = await p.locator('h1').innerText();
    assert(old);
    await use(p, '.language');
    await p.waitForTimeout(370);
    assert.equal(await label(p), old, 'language switched paragraph');
    assert.equal(await p.locator('html').getAttribute('lang'), 'en');
    assert.notEqual(await p.locator('h1').innerText(), zhTitle);
    assert.match(await p.locator('.block-drill-menu thead').innerText(), /Development/);
    await align(p, '.block-drill-sql');
    if (await p.locator('.block-drill-sql .evidence-summary').count()) {
      await use(p, '.block-drill-sql .evidence-summary');
    }
    await use(p, '.block-drill-sql .clip');
    await p.waitForFunction(() =>
      document.querySelector('.block-drill-sql .clip')?.innerText.includes('Copied')
    );
    const roster = await p
      .locator('.block-drill-swap tbody tr')
      .evaluateAll((rows) =>
        rows.map((row) => [...row.cells].slice(1).map((cell) => cell.textContent))
      );
    assert.deepEqual(roster, [
      ['A01, A02, A03', '3'],
      ['A01, A02, A03, A05', '4'],
      ['A01, A02, A05', '3'],
    ]);
    await use(p, '.reading-bar .return-link');
    await visible(p, '#read-priority');
    await p.waitForTimeout(650);
    await align(p, '#read-priority');
    const sourceY = await p.evaluate(() => scrollY);
    const row = await p.locator('#read-priority').boundingBox();
    assert(row && row.y > 100 && row.y < 800);
    await p.mouse.click(row.x + row.width / 2, row.y + row.height / 2);
    await visible(p, '.read-priority');
    assert.equal(await p.locator('.block-team-skills tbody tr').count(), 2);
    assert.deepEqual(await p.locator('.block-assignment .graph-pair + p').allTextContents(), [
      '86 points, one vacancy',
      '162 points',
    ]);
    for (const part of [2, 3]) {
      if (await p.locator('.toc-toggle').isVisible()) await use(p, '.toc-toggle');
      await use(p, '.contents a[href$="part-' + part + '"]');
      await p.waitForTimeout(750);
    }
    await use(p, '.reading-bar .return-link');
    await visible(p, '#read-priority');
    await p.waitForTimeout(600);
    const y = await p.evaluate(() => scrollY);
    assert(Math.abs(sourceY - y) < 3, 'back to article row ' + sourceY + ' vs ' + y);
  },
  series: async (p) => {
    for (const [id, lang] of [
      ['ihr', 'zh'],
      ['score', 'en'],
      ['perf', 'zh'],
      ['tongxing', 'en'],
    ]) {
      if (id === 'perf') await p.setViewportSize({ width: 390, height: 844 });
      await ready(p, '?lang=' + lang + '&work=' + id + '#project-screens');
      const { shots } = library[id];
      const series = p.locator('#project-screens [data-series="' + id + '"]');
      const strip = series.locator('.screen-strip button');
      assert(shots.length > 1, id);
      assert.equal(await strip.count(), shots.length, id);
      await strip.first().focus();
      for (const [index, shot] of shots.entries()) {
        if (index) await p.keyboard.press('ArrowRight');
        assert.equal(await strip.nth(index).getAttribute('aria-pressed'), 'true', shot.src);
        assert.equal(await series.locator('.screen-detail strong').innerText(), shot.label[lang]);
        const preview = series.locator('.screen-print img');
        assert((await preview.getAttribute('src')).endsWith('/' + shot.preview), shot.preview);
        const size = await preview.evaluate(async (img, src) => {
          await img.decode();
          const original = new Image();
          original.src = new URL(src, document.baseURI).href;
          await original.decode();
          return [original.naturalWidth, original.naturalHeight];
        }, shot.src);
        assert.deepEqual(size, [shot.width, shot.height], shot.src);
      }
      await p.keyboard.press('ArrowRight');
      assert.equal(await strip.first().getAttribute('aria-pressed'), 'true', id + ' wrap');
    }
  },
  gallery: async (p) => {
    await ready(p, '?work=tongxing');
    await use(p, '.block-course-front .glass-photo');
    for (const key of ['front', 'lesson', 'trace']) {
      if (key !== 'front') await p.keyboard.press('ArrowRight');
      await visible(p, '.zoom-picture img[src$="/xiaoman-' + key + '.webp"]');
      await p.locator('.zoom-picture img').evaluate((el) => el.decode());
    }
    await p.keyboard.press('Escape');
    await hide(p, 'dialog');
    // In portrait the full course homepage fits vertically at reading zoom.
    await p.setViewportSize({ width: 700, height: 1160 });
    await use(p, '.block-course-front .glass-photo');
    await visible(p, '.zoom-picture img[src$="/xiaoman-front.webp"]');
    const bounds = () =>
      p
        .locator('.photo-stage')
        .evaluate((el) => [
          el.scrollLeft,
          el.scrollTop,
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
        ]);
    const stage = await p.locator('.photo-stage').boundingBox();
    await p.locator('.zoom-picture img').evaluate((el) => el.decode());
    await p.mouse.click(stage.x + stage.width * 0.21, stage.y + stage.height * 0.5);
    await p.waitForTimeout(430);
    const [initial, , dx, dy] = await bounds();
    assert(
      dx > stage.width * 0.5 && Math.abs(initial / dx - 0.21) < 0.045 && dy < 2,
      'unexpected fit ' + (await bounds())
    );
    await p.mouse.wheel(0, 190);
    await p.waitForTimeout(260);
    const [scrolled] = await bounds();
    assert(scrolled >= initial + 20, 'wheel did not pan wide image ' + [scrolled, initial]);
    await p.mouse.down();
    await p.mouse.move(stage.x + stage.width * 0.41, stage.y + stage.height * 0.5, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(130);
    assert((await bounds())[0] < scrolled - 80);
    assert.equal(await p.locator('.zoom-in').count(), 1);
    await p.keyboard.press('Escape');
    await hide(p, '.zoom-in');
    await p.keyboard.press('Escape');
    await hide(p, 'dialog');
    await p.setViewportSize({ width: 390, height: 844 });
    await ready(p, '?work=tongxing');
    await use(p, '.photo-trace');
    await visible(p, '.zoom-picture img[src*="xiaoman-trace"]');
    await use(p, '.zoom-picture');
    await p.waitForTimeout(330);
    const [, y, , h] = await bounds();
    assert(h > 420 && y > 160, 'tall image ' + (await bounds()));
    await p.keyboard.press('ArrowDown');
    await p.waitForTimeout(160);
    assert((await bounds())[1] > y + 50);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
  },
  printing: async (p) => {
    const checked = new Set();
    for (const [id, locale] of [
      ['ihr', 'zh'],
      ['priority', 'en'],
      ['retrieval', 'zh'],
      ['workload', 'en'],
    ]) {
      await ready(p, '?lang=' + locale + '&' + routes(id));
      const expected = 'Zhiqing-' + locale.toUpperCase() + '.pdf';
      const link = await p.locator('.dossier-download').getAttribute('href');
      assert(link.endsWith(expected));
      assert.equal(await p.locator('.dossier-download').count(), 1);
      if (!checked.has(locale)) {
        const response = await p.request.get(new URL(link, p.url()).href);
        assert(response.ok(), expected);
        const bytes = (await response.body()).toString('latin1');
        const destinations = Array.from(bytes.matchAll(/\/Dest \/folio-(\d+)/g), (m) =>
          Number(m[1])
        );
        assert.deepEqual(destinations.slice(0, 4), [2, 8, 13, 17], expected + ' contents');
        const sizes = ['技能图谱', '分析记录', '六人小队', '忙闲雷达'].map((label) => {
          const shot = library.ihr.shots.find((s) => s.label.zh === label);
          assert(shot, label);
          return [shot.width, shot.height];
        });
        // Chromium also rasterises backgrounds and shadows. Count only native product frames.
        const photos = Array.from(
          bytes.matchAll(/\/Subtype \/Image\s+\/Width (\d+)\s+\/Height (\d+)/g),
          (m) => [Number(m[1]), Number(m[2])]
        ).filter(([width, height]) => sizes.some(([w, h]) => width === w && height === h));
        assert.deepEqual(photos, sizes, expected + ' source resolutions');
        checked.add(locale);
      }
      if (!safari) {
        const [dl] = await Promise.all([p.waitForEvent('download'), use(p, '.dossier-download')]);
        assert.equal(dl.suggestedFilename(), expected);
        assert.equal(await dl.failure(), null);
      }
    }
  },
  jumps: async (p) => {
    for (const [id, section] of [
      ['chiproom', 'text'],
      ['danlu', 'sounds'],
    ]) {
      await ready(p, '#studio');
      const c = p.locator('#studio a[href*="/work/' + id + '/#' + section + '"]');
      assert.equal(await c.count(), 1);
      await c.click();
      await p.waitForTimeout(650);
      const anchor = p.locator('#' + section);
      const rect = await anchor.boundingBox();
      assert(rect.y > 55 && rect.y < 200, 'link to ' + section + ' misplaced at ' + rect.y);
    }
  },
  lease: async (p) => {
    await ready(p, '?work=agent');
    await align(p, '.lease-page');
    await p.waitForFunction(() =>
      document.querySelector('.lease-play')?.innerText.includes('暂停')
    );
    await use(p, '.lease-play');
    await p.locator('.lease-bar button').nth(2).click();
    assert.equal(await p.locator('.lease-page').getAttribute('data-phase'), '2');
    await use(p, '.lease-play');
    await p.waitForFunction(() => document.querySelector('.lease-page')?.dataset.phase === '3');
    assert.match(await p.locator('.lease-legend').innerText(), /第 8 代/);
    await use(p, '.six-checks summary');
    assert.equal(await p.locator('.six-checks tbody tr').count(), 6);
    await use(p, '.lease-play');
    assert.equal(await p.locator('.lease-page').getAttribute('data-phase'), '0');
  },
  architecture: async (p) => {
    await ready(p, '?note=architecture');
    await align(p, '.block-auth-matrix');
    assert.equal(await p.locator('.block-auth-matrix .is-leak').count(), 1);
    await p.locator('.block-auth-matrix .arch-switch button').last().click();
    assert.equal(await p.locator('.block-auth-matrix .is-leak').count(), 0);
    assert.equal(await p.locator('.block-auth-matrix .is-block').count(), 1);
    await align(p, '.block-filter-order');
    assert.equal(await p.locator('.block-filter-order .is-missed').count(), 1);
    await p.locator('.block-filter-order .arch-switch button').last().click();
    assert.equal(await p.locator('.block-filter-order .is-missed').count(), 0);
    assert.equal(await p.locator('.block-filter-order .is-kept').count(), 3);
  },
  audit: async (p) => {
    await ready(p, '?note=audit');
    await align(p, '.audit-grid');
    assert.equal(await p.locator('.dot-set i').count(), 90);
    assert.equal(await p.locator('.dot-set .is-pass').count(), 68);
    await p.locator('#row-no').focus();
    await p.keyboard.press('End');
    assert.equal(await p.locator('#row-no').inputValue(), '30');
    await p.locator('.dot-set [data-n="15"]').first().hover();
    await p.waitForFunction(() => document.querySelector('#row-no')?.value === '16');
    assert.equal(await p.locator('.audit-output b').last().innerText(), '未通过');
    await p.keyboard.press('Home');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('#row-no').inputValue(), '2');
  },
  press: async (p) => {
    await ready(p, '?work=paper');
    await align(p, '.proof-screen');
    await drag(p, '.proof-screen input', 161, 0, 0.31, 0.59);
    assert(Number(await p.locator('.proof-screen input').inputValue()) > 49);
    await p.locator('.proof-controls button').last().click();
    assert.match(await p.locator('.proof-screen img').first().getAttribute('src'), /mono/);
    await p.locator('.proof-screen input').focus();
    await p.keyboard.press('End');
    assert.equal(await p.locator('.proof-screen input').inputValue(), '100');
    await p.locator('.triptych button').first().click();
    await visible(p, '.zoom-picture img[src*="continuous"]');
    await p.keyboard.press('ArrowRight');
    await visible(p, '.zoom-picture img[src*="color"]');
    await p.keyboard.press('Escape');
    await hide(p, 'dialog');
  },
  listening: async (p) => {
    await ready(p, '?work=chiproom');
    await use(p, '.listen-phrase');
    await p.waitForFunction(() => document.querySelector('.music-paper audio')?.currentTime > 0.15);
    await use(p, '.listen-phrase');
    assert(await p.locator('.music-paper audio').evaluate((a) => a.paused));
    await p.locator('.peaks input').focus();
    await p.keyboard.press('End');
    assert.match(await p.locator('.listen-phrase').innerText(), /再听/);
    await ready(p, '?work=danlu');
    for (const b of await p.locator('.listen button').all()) {
      const file = p.waitForResponse(
        (res) => res.url().includes('danlu-sfx/') && res.status() < 300
      );
      await b.click();
      await file;
    }
    await p.locator('.block-film-seals button').click();
    await visible(p, '.theatre video');
    await p.keyboard.press('Escape');
    await hide(p, 'dialog');
  },
  redirects: async (p) => {
    for (const [query, s] of [
      ['?work=xiaoman', '.read-tongxing'],
      ['?work=lingshu', '.read-ihr'],
      ['?note=trace', '.read-agent'],
      ['?note=timing', '.read-danlu'],
      ['?work=perfgrid', '.read-perf'],
      ['?work=kaiwu', '#record-kaiwu'],
    ]) {
      await ready(p, query);
      await visible(p, s);
    }
    await p.waitForTimeout(200);
    const y = await p.locator('#record-kaiwu').evaluate((el) => el.getBoundingClientRect().top);
    assert(y > 75 && y < 850, 'record not visible ' + y);
  },
};
await start(async (b) => {
  for (const [id, fn] of Object.entries(checks)) {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(id)) continue;
    await step((safari ? 'WebKit' : 'Chromium') + ' reading · ' + id, async () => {
      const p = await instance(b);
      if (!safari) await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      try {
        await fn(p);
      } catch (err) {
        await photo(p, 'case-' + id + '-error', true);
        throw err;
      } finally {
        await p.close();
      }
    });
  }
});
