import { start, instance, step, ready, photo, out, assert, drag } from './kit.mjs';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
await start(async (b) => {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 665],
    [768, 1024],
  ]) {
    if (process.env.SIZES && !process.env.SIZES.split(',').includes('' + width)) continue;
    await step('Flight ' + width, async () => {
      const p = await instance(b, width, height, {
        reducedMotion: width === 390 ? 'reduce' : 'no-preference',
      });
      try {
        await ready(p, (width === 320 || width === 768 ? '?lang=en&' : '?') + 'note=flight');
        await p.locator('.negative.live').waitFor();
        const shot = (tag) => photo(p, tag + '-' + width);
        await p.waitForTimeout(480);
        await shot('inside');
        const overflow = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          ...Array.from(document.querySelectorAll('.negative button,.negative h1')).map(
            (el) => el.getBoundingClientRect().right
          ),
        ]);
        assert(Math.max(...overflow) <= width + 1, 'viewport overflow ' + Math.max(...overflow));
        if (width !== 390) await p.locator('.beat').click();
        const slider = p.locator('.separate input');
        await slider.press('End');
        await p.waitForTimeout(735);
        assert.equal(await slider.inputValue(), '100');
        await shot('spread');
        const angle = p.locator('.arc-scale .mono');
        const before = await angle.innerText();
        await drag(p, '.specimen canvas', width * 0.105, 17);
        await p.waitForTimeout(480);
        assert.notEqual(await angle.innerText(), before);
        await shot('revolve');
        await p.locator('.parts-list button').nth(1).click();
        await p.waitForTimeout(150);
        await shot('flight-feathers');
        const preview = p.locator('.specimen canvas');
        if (width === 1440) {
          const fg = await preview.screenshot();
          await p.locator('.parts-list button').nth(3).click();
          await p.waitForTimeout(150);
          const head = await preview.screenshot();
          assert(!fg.equals(head), 'Highlight selection should isolate a different group');
        }
        await p.locator('.parts-list button').first().click();
        await p.locator('.lens-modes button').nth(0).click();
        await p.locator('.specimen canvas').press('ArrowLeft');
        await p.waitForTimeout(260);
        await shot('solid');
        await p.locator('.centre').click();
        await p.waitForTimeout(530);
        await p.locator('.lens-modes button').nth(0).click();
        await shot('normal');
        await p.locator('.lens-modes button').last().click();
        await shot('mesh');
        await p.locator('.optics button').last().click();
        assert.equal(await p.locator('.optics .mono').innerText(), '115%');
        await p.locator('.centre').click();
        await p.waitForTimeout(480);
        const [file] = await Promise.all([
          p.waitForEvent('download'),
          p.locator('.contact-print').click(),
        ]);
        await mkdir(out, { recursive: true });
        const path = resolve(out, 'poster-' + width + '.png');
        await file.saveAs(path);
        const png = await readFile(path);
        assert.equal(png.readUInt32BE(16), 2000);
        assert.equal(png.readUInt32BE(20), 2500);
        assert(png.length > 260000, 'Empty print');
        await p.locator('.lens-intro a').click();
        await p.locator('#about').waitFor();
        await p.waitForTimeout(380);
        const delta = await p.evaluate(() => {
          const node = document.getElementById('about');
          return (
            node.getBoundingClientRect().top - parseFloat(getComputedStyle(node).scrollMarginTop)
          );
        });
        assert(delta >= -20 && delta <= Math.max(120, height - 600), 'Unexpected scroll ' + delta);
      } catch (e) {
        await photo(p, 'failed-lab-' + width, true);
        throw e;
      } finally {
        await p.close();
      }
    });
  }
});
