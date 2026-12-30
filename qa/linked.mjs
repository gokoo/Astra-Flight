import { assert, base, instance, start, step, photo, ready } from './kit.mjs';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const hash = (data) => createHash('sha256').update(data).digest('hex');
async function asset(path, options = {}) {
  return fetch(new URL(path, base), options);
}
await start(async (browser) => {
  await step('Résumé follows language changes in navigation, contact and search', async () => {
    for (const [width, height, initial] of [[1440, 900, 'zh'], [390, 844, 'en']]) {
      const p = await instance(browser, width, height);
      try {
        await ready(p, initial === 'en' ? 'en/' : '');
        for (const lang of [initial, initial === 'en' ? 'zh' : 'en']) {
          if (lang !== initial) {
            await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await p.locator('header.top:not(.away) .language').click();
          }
          const path = 'Yifei-Zhang-' + lang.toUpperCase() + '.pdf';
          const links = p.locator('a.download-cv');
          await p.locator('#contact .download-cv[href="/' + path + '"]').waitFor({ state: 'attached' });
          const routes = await links.evaluateAll((items) => items.map((item) => item.pathname));
          assert(routes.length > 1 && routes.every((route) => route === '/' + path));
          const file = lang === 'zh'
            ? '张翼飞-企业AI应用与全栈开发.pdf'
            : 'Yifei-Zhang-Enterprise-AI-and-Full-Stack-Development.pdf';
          const checkDownload = async (trigger) => {
            const [download] = await Promise.all([p.waitForEvent('download'), trigger.click()]);
            assert.equal(download.suggestedFilename(), file);
            assert.equal(hash(await readFile(await download.path())), hash(await readFile('public/' + path)));
          };
          await checkDownload(p.locator('#contact .download-cv'));
          await p.keyboard.press('Meta+k');
          await p.locator('.finder input').fill(lang === 'zh' ? '简历' : 'resume');
          await checkDownload(p.locator('.hit[data-target="resume"]'));
        }
      } finally {
        await p.close();
      }
    }
  });
  await step('PDF résumé and local media', async () => {
    for (const code of ['ZH', 'EN']) {
      for (const prefix of ['Yifei-Zhang-', 'reading/Zhiqing-']) {
        const path = prefix + code + '.pdf';
        const response = await asset(path);
        assert.equal(response.status, 200);
        const bytes = Buffer.from(await response.arrayBuffer());
        assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
        assert.equal(hash(bytes), hash(await readFile('public/' + path)));
        assert.equal(
          bytes.toString('binary').match(/\/Type\s*\/Page\b/g)?.length,
          prefix.startsWith('reading/') ? 20 : 2
        );
      }
    }
    for (const item of [
      'assignment.py',
      'matching.py',
      'lingshu.sql',
      'audit.csv',
      'check_audit.py',
      'rounding.mjs',
    ]) {
      const path = 'reading/' + item;
      const r = await asset(path);
      assert.equal(r.status, 200);
      assert.equal(
        hash(Buffer.from(await r.arrayBuffer())),
        hash(await readFile('public/' + path))
      );
    }
    const films = ['seen', 'ihr', 'kiln', 'power', 'seals'];
    for (const file of films) {
      const path = 'media/' + file + '.mp4';
      const head = await asset(path, { method: 'HEAD' });
      const length = Number(head.headers.get('content-length'));
      assert.equal(head.status, 200);
      assert(length > 2000000);
      const bytes = await readFile('public/' + path);
      assert.equal(bytes.length, length);
      for (const [range, start, end] of [
        ['0-63', 0, 63],
        ['-300', length - 300, length - 1],
        [String(length - 2048) + '-', length - 2048, length - 1],
      ]) {
        const r = await asset(path, { headers: { Range: 'bytes=' + range } });
        assert.equal(r.status, 206);
        assert.equal(r.headers.get('content-range'), 'bytes ' + start + '-' + end + '/' + length);
        assert(bytes.subarray(start, end + 1).equals(Buffer.from(await r.arrayBuffer())));
      }
      const language = file === 'kiln' ? 'danlu' : file;
      for (const suffix of ['zh', 'en']) {
        const vtt = await asset('media/' + language + '-' + suffix + '.vtt');
        assert.equal(vtt.status, 200);
        assert((await vtt.text()).startsWith('WEBVTT'));
      }
    }
  });
  for (const slug of ['danlu', 'chiproom', 'gummy-pop', 'ink-riot', 'last-course', 'if-that-day', 'jielei']) {
    await step('Standalone · ' + slug, async () => {
      const page = await instance(browser, slug === 'chiproom' ? 1410 : 390, 844);
      try {
        await page.goto(new URL('play/' + slug + '/index.html', base).href, {
          waitUntil: 'load',
          timeout: 18000,
        });
        await page.waitForFunction(
          () =>
            document.body.innerText.trim().length > 6 || document.querySelector('canvas')?.width > 0
        );
        await page.waitForTimeout(740);
        assert((await page.title()).length > 0);
        await photo(page, 'standalone-' + slug);
      } finally {
        await page.close();
      }
    });
  }
});
