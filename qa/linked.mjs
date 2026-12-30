import { assert, base, instance, start, step, photo } from './kit.mjs';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const hash = (data) => createHash('sha256').update(data).digest('hex');
async function asset(path, options = {}) {
  return fetch(new URL(path, base), options);
}
await start(async (browser) => {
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
          bytes.toString('binary').match(/\/Type \/Page\b/g)?.length,
          prefix.startsWith('reading/') ? 20 : 1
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
    const films = ['ihr', 'kiln', 'power', 'seals'];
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
