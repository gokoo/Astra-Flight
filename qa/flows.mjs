import { instance, start, safari, step, ready, photo, out, assert, drag } from './kit.mjs';

const pressed = async (p, sel) => p.locator(sel).getAttribute('aria-pressed');

const click = async (p, sel) => p.locator(sel).first().click();
const aligned = async (page, id) => {
  await page.waitForFunction((id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const top = el.getBoundingClientRect().top;
    return Math.abs(top - parseFloat(getComputedStyle(el).scrollMarginTop)) < 2.5;
  }, id);
};
const idle = async (p) =>
  p.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(r));
    if (document.getAnimations)
      await Promise.allSettled(
        document
          .getAnimations()
          .filter(
            (a) =>
              a.effect?.getTiming().iterations === 1 &&
              a.playState === 'running' &&
              (a.effect?.getComputedTiming().endTime || 0) < 1500
          )
          .map((a) => a.finished)
      );
  });
const settle = async (p) => {
  await p.waitForTimeout(630);
  await idle(p);
};
const spot = async (p, id) => {
  await p.evaluate(
    (id) => document.getElementById(id).scrollIntoView({ block: 'start', behavior: 'instant' }),
    id
  );
  await p.waitForTimeout(260);
};
async function getFrame(p) {
  return p.locator('.flight-3d').evaluate((el) => [el.width, el.height, !!el.getContext('webgl2')]);
}
const scenarios = {
  bird: async (p) => {
    if (!safari) await p.locator('.three-ready').waitFor();
    const [w, h, gl] = await getFrame(p);
    if (gl) {
      assert(w > 600);
      assert(h > 400);
    }
    await photo(p, '01-hero');
    await drag(p, '.bird-hit', -160, 34, 0.6);
    assert.equal(await pressed(p, '.explode'), 'false');
    await p.locator('.bird-hit').click();
    await settle(p);
    assert.equal(await pressed(p, '.explode'), 'true');
    await photo(p, '02-reveal');
    await click(p, '#air-danlu');
    await p.locator('.read-danlu').waitFor();
    await settle(p);
    await p.goBack();
    await p.locator('.hero').waitFor();
    await settle(p);
    assert.equal(await pressed(p, '.explode'), 'true');
    assert.equal(await p.evaluate(() => scrollY), 0);
    await p.keyboard.press('Escape');
    assert.equal(await pressed(p, '.explode'), 'false');
    await p.mouse.move(132, 170);
    await p.mouse.wheel(0, 422);
    await p.waitForTimeout(350);
    await photo(p, '03-migration');
    assert.equal(await p.locator('.proof-strip li').count(), 4);
    await click(p, '.hero-links .quiet-link');
    await aligned(p, 'works');
  },
  capabilities: async (p) => {
    await click(p, '#main-nav a[href$="#capabilities"]');
    await aligned(p, 'capabilities');
    assert.equal(await p.locator('#capabilities .engage-card').count(), 3);
    assert.equal(await p.locator('#capabilities .stack-pills span').count(), 6);
    assert.equal(await p.locator('#capabilities .boundary-note').count(), 1);
    await click(p, '#capabilities a[href*="ihr"]');
    await p.locator('#overview').waitFor();
    assert.equal(await p.locator('#overview .visit-project').count(),0);
    assert((await p.locator('#overview .explore-data').getAttribute('href')).includes('ihr-analysis'));
    await click(p, '.reader-contact a, a.reader-contact');
    await p.locator('#contact').waitFor();
    assert.equal(await p.locator('#contact .contact-checklist').count(), 0);
    const address = await p.locator('#contact .contact-address').innerText();
    assert.equal(await p.locator('#contact .contact-address').getAttribute('href'), 'mailto:' + address.trim());
    assert.equal(await p.locator('#contact .download-cv').getAttribute('href'), '/Yifei-Zhang-ZH.pdf');
  },
  gallery: async (p) => {
    await spot(p, 'works');
    assert.equal(await p.locator('#works .case-entry').count(), 6);
    await click(p, '#case-ihr .work-title-link');
    await p.locator('.read-ihr').waitFor();
    await settle(p);
    await click(p, '.product-film');
    await p.locator('dialog video').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('dialog').waitFor({ state: 'detached' });
    await click(p, '.return-link');
    await aligned(p, 'works');
    await click(p, '#case-tongxing .work-title-link');
    await p.locator('.read-tongxing').waitFor();
    assert.equal(await p.locator('#overview .visit-project').getAttribute('href'), 'https://xiaoman.degotchi.com/');
    assert.equal(
      await p.locator('.block-course-link a').getAttribute('href'),
      'https://xiaoman.degotchi.com/c/brief/3/'
    );
    await p.goBack();
    await p.locator('#case-tongxing').waitFor();
    await settle(p);
    const rect = await p.locator('#case-tongxing').boundingBox();
    assert(rect.y < 900 && rect.y + rect.height > 0);
  },
  archive: async (p) => {
    await spot(p, 'studio');
    assert.equal(await p.locator('.archive-tabs [role="tab"]').count(), 2);
    await click(p, '#tab-systems');
    assert((await p.locator('#index .album-record').count()) >= 12);
    assert.equal(await p.locator('#record-solpane a').getAttribute('href'), 'https://apps.apple.com/us/app/id6848992464');
    await click(p, '#tab-creative');
    await click(p, '.archive-extras summary');
    await click(p, '#record-shiba');
    await p.locator('.still-viewer').waitFor();
    await p.keyboard.press('ArrowRight');
    await p.locator('img[src*="shiba-2"]').waitFor();
    await click(p, '.zoom-picture');
    await p.locator('.zoom-in').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('.zoom-in').waitFor({ state: 'detached' });
    await p.keyboard.press('Escape');
    await p.locator('dialog').waitFor({ state: 'detached' });
  },
  films: async (p) => {
    await click(p, '#case-ihr .experience-film');
    await p.locator('dialog[open]').waitFor();
    for (const src of ['seen', 'ihr', 'kiln', 'power', 'seals']) {
      await p.waitForFunction((src) => {
        const v = document.querySelector('dialog video');
        return (
          v?.currentSrc.endsWith(src + '.mp4') &&
          v.currentTime > 0.04 &&
          !v.paused &&
          v.videoWidth > 640
        );
      }, src);
      const stats = await p.locator('video').evaluate(async (v) => {
        for (const t of v.textTracks) t.mode = 'hidden';
        return [v.duration, v.videoWidth, v.textTracks.length];
      });
      assert.equal(stats[2], 2);
      await p.waitForFunction(() =>
        Array.from(document.querySelector('video').textTracks).every((t) => t.cues?.length > 0)
      );
      if (src === 'seen') {
        assert.equal(stats[1], 1920);
        assert(Math.abs(stats[0] - 60) < 0.1);
        assert.equal(await p.locator('dialog a[download]').getAttribute('href'), '/media/seen.mp4');
        await photo(p, '07-seen');
      }
      if (src === 'ihr') await photo(p, '07-movie');
      if (src !== 'seals') await click(p, 'dialog .player-foot button');
    }
    await p.keyboard.press('Escape');
    await p.locator('dialog').waitFor({ state: 'detached' });
    await spot(p, 'works');
    await click(p, '#case-ihr .experience-film');
    await p.locator('dialog video').waitFor();
    await p.locator('dialog .player-foot a').first().click();
    await p.locator('.read-ihr').waitFor();
    await settle(p);
    assert.equal(await p.locator('dialog').count(), 0);
    assert.equal(await p.evaluate(() => document.documentElement.style.overflow), '');
  },
  writing: async (p) => {
    await click(p, '#main-nav a[href$="#writing"]');
    await aligned(p, 'writing');
    assert.equal(await p.locator('.essay-row').count(), 5);
    await click(p, '.notes-more');
    assert.equal(await p.locator('.essay-row').count(), 10);
    await click(p, '.notes-more');
    assert.equal(await p.locator('.essay-row').count(), 5);
    await spot(p, 'writing');
    await settle(p);
    const preview = await p.locator('#read-audit').boundingBox();
    assert(preview && preview.y > 0 && preview.y < 600);
    const yAtClick = await p.evaluate(() => scrollY);
    await p.mouse.click(preview.x + 100, preview.y + preview.height / 2);
    await p.locator('.read-audit').waitFor();
    await settle(p);
    const entries = await p.evaluate(() => history.length);
    assert.equal(await p.locator('.text-jump,.read-forward').count(), 0);
    if (await p.locator('.toc-toggle').isVisible()) await click(p, '.toc-toggle');
    await click(p, '.contents ol a[href$="part-3"]');
    await aligned(p, 'part-3');
    assert.equal(await p.evaluate(() => history.length), entries);
    await p.goBack();
    await p.locator('#writing').waitFor();
    await settle(p);
    assert(Math.abs((await p.evaluate(() => scrollY)) - yAtClick) < 3);
    await aligned(p, 'writing');
    await click(p, '.notes-more');
    await click(p, '#read-interview-agent');
    await p.locator('.read-interview-agent').waitFor();
    await settle(p);
    await click(p, '.language');
    assert.match(await p.locator('h1').innerText(), /30-second/);
    await click(p, '.return-link');
    await aligned(p, 'read-interview-agent');
  },
  finale: async (p) => {
    await spot(p, 'contact');
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(230);
    const sign = p.locator('.flock canvas');
    const snapshot = () => sign.evaluate((c) => c.toDataURL().slice(-5000));
    const a = await snapshot();
    await photo(p, '10-signature');
    await click(p, '.flock');
    await p.waitForTimeout(690);
    assert.notEqual(await snapshot(), a);
    await photo(p, '11-signature-air');
    await click(p, '.flight-end .top-sound');
    await p.waitForFunction(
      () => document.querySelector('.flight-end .top-sound').getAttribute('aria-pressed') === 'true'
    );
    await click(p, '.flight-end .motion-switch');
    assert.equal(await p.evaluate(() => document.documentElement.dataset.motion), 'off');
    await click(p, '.return-top');
    await p.waitForFunction(() => scrollY === 0);
    assert(!(await p.locator('.three-ready').count()));
    await p.reload();
    await p.locator('.hero').waitFor();
    assert.equal(await p.evaluate(() => document.documentElement.dataset.motion), 'off');
    await p.locator('.bird-hit').click();
    assert(await p.locator('.hero-open').count());
  },
  mobile: async (p) => {
    await photo(p, '12-mobile');
    await p.locator('.bird-hit').tap();
    await settle(p);
    assert.equal(await pressed(p, '.explode'), 'true');
    await photo(p, '13-mobile-open');
    await p.locator('.menu-toggle').tap();
    await p.locator('.menu-on').waitFor();
    assert(await p.evaluate(() => document.querySelector('main').inert));
    await p.locator('#main-nav a[href$="#works"]').tap();
    await aligned(p, 'works');
    assert(!(await p.evaluate(() => document.querySelector('main').inert)));
    await p.locator('#case-agent .work-title-link').tap();
    await p.locator('.read-agent').waitFor();
    await settle(p);
    assert.equal(await p.locator('.text-jump').count(), 0);
    await p.locator('.toc-toggle').tap();
    await p.locator('.contents ol a[href$="#part-3"]').tap();
    await aligned(p, 'part-3');
    await p.locator('.language').tap();
    assert.match(await p.locator('h1').innerText(), /Who owns/);
    await p.locator('.reading-bar .return-link').tap();
    await p.locator('.menu-toggle').tap();
    await p.locator('#main-nav a[href$="#contact"]').tap();
    await aligned(p, 'contact');
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await photo(p, '14-mobile-end');
  },
  fallback: async (p) => {
    await p.locator('.hero').waitFor();
    assert.equal(await p.locator('.three-ready').count(), 0);
    assert.equal(await p.locator('.swift-photo').evaluate((n) => getComputedStyle(n).opacity), '1');
    await click(p, '.bird-hit');
    assert.equal(await pressed(p, '.explode'), 'true');
  },
};
await start(async (browser) => {
  for (const [name, run] of Object.entries(scenarios)) {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) continue;
    await step(name, async () => {
      const p = await (name === 'mobile'
        ? instance(browser, 390, 844, { isMobile: true })
        : instance(browser));
      try {
        if (name === 'fallback')
          await p.addInitScript(() => {
            const f = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (name, ...opts) {
              return name === 'webgl2' ? null : f.call(this, name, ...opts);
            };
          });
        await ready(p);
        await p.waitForTimeout(name === 'bird' || name === 'mobile' ? 1340 : 390);
        await run(p);
      } catch (e) {
        await photo(p, name + '-failure', true).catch(() => {});
        console.log(
          name,
          p.url(),
          await p
            .evaluate(() => [
              scrollY,
              document.querySelector('.print[aria-hidden=false]')?.id,
              document.querySelector('header').className,
            ])
            .catch(() => '-')
        );
        throw e;
      } finally {
        await p.close();
      }
    });
  }
});
