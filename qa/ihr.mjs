import { start, instance, ready, photo, step, assert, base } from './kit.mjs';
import { readFile } from 'node:fs/promises';

const pdf = 'reading/Lingshu-iHR.pdf';
const close = async (p) => {
  await p.locator('dialog .exit').click();
  await p.locator('dialog').waitFor({ state: 'detached' });
};
const waitPage = (p, n) => p.waitForFunction((n) =>
  document.querySelector('.guide-reader .duration')?.textContent === n + ' / 8', n);

await start(async (browser) => {
  await step('The published brochure has eight pages and two personal destinations', async () => {
    const response = await fetch(new URL(pdf, base));
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/pdf/);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert(bytes.equals(await readFile('public/' + pdf)));
    const raw = bytes.toString('binary');
    assert.equal(raw.match(/\/Type\s*\/Page\b/g)?.length, 8);
    for (const target of ['/work/ihr-analysis/', '/#contact']) {
      assert(raw.includes('https://yifei.degotchi.com' + target));
    }
  });
  for (const [w, h, prefix] of [[1440, 930, ''], [390, 844, 'en/'], [320, 640, '']]) {
    await step('iHR film and reader · ' + w, async () => {
      const p = await instance(browser, w, h);
      try {
        const media = [];
        p.on('request', r => {
          if (/\.(mp4|pdf)$/.test(r.url())) media.push(new URL(r.url()).pathname);
        });
        await ready(p, prefix + 'work/ihr/');
        const cover = p.locator('.seen-film');
        await cover.waitFor();
        await photo(p, 'ihr-top-' + w);
        await p.evaluate(() => document.getElementById('ihr-media').scrollIntoView({ behavior: 'instant' }));
        await p.waitForTimeout(450);
        await photo(p, 'ihr-media-' + w);
        assert.equal(await p.locator('.guide-save').getAttribute('href'), '/' + pdf);
        assert.equal(await p.locator('.guide-fan img').count(), 3);
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        if (w > 1000) {
          const b = await cover.boundingBox();
          await p.mouse.move(b.x + b.width * 0.53, b.y + 60);
          await p.locator('.seen-film.previewing').waitFor();
          assert.notEqual(await cover.locator('.mono').innerText(), '01:00');
          await p.mouse.move(1, 1);
          assert.equal(await cover.locator('.mono').innerText(), '01:00');
        }
        assert.deepEqual(media, [], 'Do not preload videos or documents before opening them.');
        await cover.click();
        await p.waitForFunction(() => document.querySelector('video')?.videoWidth === 1920);
        const video = p.locator('dialog video');
        assert.equal(await video.getAttribute('src'), '/media/seen.mp4');
        assert.equal(await video.locator('track[default]').count(), prefix ? 1 : 0);
        if (prefix) {
          await p.waitForFunction(() => document.querySelector('video').textTracks[1].cues?.length > 0);
          assert.equal(await video.evaluate(v => v.textTracks[1].mode), 'showing');
        }
        await video.evaluate(v => { v.pause(); v.currentTime = 39.7; });
        await p.waitForFunction(() => {
          const v = document.querySelector('video');
          return !v.seeking && v.currentTime >= 39;
        });
        if (prefix) {
          assert.equal(await video.evaluate(v => v.textTracks[1].activeCues?.[0]?.line), 24);
        }
        await p.waitForTimeout(200);
        await photo(p, 'ihr-seen-' + w);
        if (prefix) {
          await video.evaluate(v => { v.textTracks[1].mode = 'disabled'; v.currentTime = 7.8; });
          await video.evaluate(v => v.play());
          await p.waitForFunction(() => document.querySelector('video').currentTime > 8);
          assert.equal(await video.evaluate(v => v.textTracks[1].mode), 'disabled');
        }
        await close(p);
        await p.locator('.guide-open').click();
        await waitPage(p, 1);
        assert.equal(await p.locator('.guide-reader .report-sheet').count(), 8);
        assert.equal(await p.locator('.guide-reader a[download]').getAttribute('href'), '/' + pdf);
        await p.locator('.guide-leaf img').first().evaluate(img => img.decode());
        await p.waitForTimeout(400);
        await photo(p, 'ihr-book-' + w);
        const controls = p.locator('.guide-reader .photo-controls button');
        await controls.nth(1).click();
        await waitPage(p, 2);
        await controls.last().click();
        await p.locator('.report-scroll.is-enlarged').waitFor();
        await controls.last().click();
        await p.keyboard.press('ArrowLeft');
        await waitPage(p, 1);
        if (w > 1000) await p.locator('.guide-chapters button').last().click();
        else for (let n = 2; n <= 8; n++) {
          await controls.nth(1).click();
          await waitPage(p, n);
        }
        await waitPage(p, 8);
        await p.locator('.guide-leaf img').last().evaluate(img => img.decode());
        await p.locator('.report-scroll').evaluate(el => el.scrollTo(0, el.scrollHeight));
        await photo(p, 'ihr-back-' + w);
        assert(await controls.nth(1).isDisabled());
        assert.equal(await p.locator('.guide-demo').getAttribute('href'), '/' + prefix + 'work/ihr-analysis/');
        assert.equal(await p.locator('.guide-contact').getAttribute('href'), '/' + prefix + '#contact');
        await p.locator('.guide-contact').click();
        await p.waitForURL(url => url.hash === '#contact');
        await p.locator('dialog').waitFor({ state: 'detached' });
        await p.locator('#case-ihr .experience-guide').click();
        await waitPage(p, 1);
        await close(p);
        await p.locator('#case-ihr .ihr-actions').scrollIntoViewIfNeeded();
        await photo(p, 'ihr-home-' + w);
        assert.equal(await p.evaluate(() => document.documentElement.style.overflow), '');
      } catch (e) {
        await photo(p, 'ihr-issue-' + w, true).catch(() => {});
        throw e;
      } finally {
        await p.close();
      }
    });
  }
});
