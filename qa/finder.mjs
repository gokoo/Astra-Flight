import { start, instance, step, ready, photo, assert } from './kit.mjs';
await start(async (browser) => {
  for (const [width, height, lang] of [
    [1440, 900, 'zh'],
    [390, 844, 'zh'],
    [320, 655, 'en'],
    [768, 1024, 'en'],
  ]) {
    await step('Search ' + width, async () => {
      const p = await instance(browser, width, height);
      try {
        await ready(p, lang === 'en' ? '?lang=en' : '');
        await p.waitForTimeout(620);
        await photo(p, 'home-' + width);
        if (width === 1440) await p.keyboard.press('Meta+k');
        else await p.locator('.find-control').click();
        const input = p.locator('.finder input');
        await input.waitFor();
        await p.waitForTimeout(365);
        await photo(p, 'ask-' + width);
        assert.equal(await p.locator('.hit').count(), 10);
        await p.keyboard.press('ArrowDown');
        await p.keyboard.press('Enter');
        await p.locator('.response').waitFor();
        assert.equal(await p.locator('.hit').count(), 3);
        await p.waitForTimeout(390);
        await photo(p, 'answer-' + width);
        for (const [term, ref] of [
          ['灵枢', 'ihr'],
          ['被看见', 'film-seen'],
          ['宣传片', 'film-seen'],
          ['产品手册', 'ihr-brochure'],
          ['brochure', 'ihr-brochure'],
          ['炼丹', 'danlu'],
          ['如果那天', 'if-that-day'],
          ['卡诺', 'if-that-day'],
          ['借雷', 'jielei'],
          ['Borrowed Thunder', 'jielei'],
          ['游戏', 'if-that-day'],
          ['Agent Platform', 'agent'],
          ['简历', 'resume'],
          ['MIDI', 'chiproom'],
          ['zyxw', ''],
          ['谁做的游戏', 'danlu'],
          ['贪心算法', 'priority'],
          ['小满', 'tongxing'],
          ['二次开发', 'perf'],
          ['评聘智能体', 'interview-agent'],
          ['RRF', 'retrieval'],
          ['Jaccard', 'audit'],
          ['How do I reconnect?', 'agent'],
          ['联系', 'contact'],
          ['合作', 'contact'],
          ['咨询', 'contact'],
          ['邮箱', 'contact'],
          ['找你', 'contact'],
          ['能做什么', 'capabilities'],
          ['企业服务', 'capabilities'],
          ['项目开发', 'capabilities'],
          ['培训', 'try-tongxing'],
          ['产品体验', 'ihr-analysis'],
          ['演示', 'ihr-analysis'],
          ['试用', 'ihr-analysis'],
          ['How can I get in touch?', 'contact'],
          ['What can you do?', 'capabilities'],
          ['Enterprise services', 'capabilities'],
          ['AI training', 'try-tongxing'],
          ['Product demo', 'ihr-analysis'],
          ['Solpane', 'solpane'],
          ['系统实拍', 'screens-ihr'],
          ['灵枢截图', 'screens-ihr'],
          ['Skill map', 'screens-ihr'],
          ['评委签署结果', 'screens-signed'],
        ]) {
          await input.fill(term);
          if (!ref) {
            assert.equal(await p.locator('.hit').count(), 0);
            continue;
          }
          assert.equal(await p.locator('.hit').first().getAttribute('data-target'), ref, term);
        }
        await input.fill('email');
        assert.match(await p.locator('.response').innerText(), /\S+@\S+\.\w+/);
        await p.keyboard.press('Enter');
        await p.locator('.finder').waitFor({ state: 'detached' });
        await p.waitForURL((url) => url.hash === '#contact');
        await p.keyboard.press('/');
        await input.fill('Danlu');
        await p.keyboard.press('Enter');
        await p.locator('.read-danlu').waitFor();
        await p.waitForTimeout(650);
        await p.keyboard.press('/');
        await input.waitFor();
        await input.fill('screenshots');
        const firstScreens = p.locator('[data-target=screens-ihr]');
        assert.match(await firstScreens.locator('img').getAttribute('src'), /screens\/ihr\//);
        await firstScreens.click();
        await p.locator('.read-ihr #project-screens').waitFor();
        await p.waitForURL((url) => url.hash === '#project-screens');
        await p.keyboard.press('/');
        await input.fill('评委签署结果');
        await p.locator('[data-target=screens-signed]').click();
        await p.locator('#record-signed').waitFor();
        await p.waitForURL((url) => url.hash === '#record-signed');
        await p.keyboard.press('/');
        await input.fill('产品手册');
        await p.locator('[data-target=ihr-brochure]').click();
        await p.locator('.guide-reader').waitFor();
        await p.keyboard.press('Escape');
        await p.locator('dialog').waitFor({ state: 'detached' });
        await p.keyboard.press('/');
        await input.fill('film-ihr');
        await p.locator('[data-target=film-ihr]').click();
        await p.locator('.theatre video').waitFor();
        await p.keyboard.press('Escape');
        await p.locator('dialog').waitFor({ state: 'detached' });
        assert.equal(await p.evaluate(() => document.documentElement.style.overflow), '');
      } finally {
        await p.close();
      }
    });
  }
});
