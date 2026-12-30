// Compare the live full-resolution reader with the selected original inventory.
import { assert, base, instance, photo, ready, safari, start, step } from './kit.mjs';
import { readFile } from 'node:fs/promises';

const library = JSON.parse(await readFile('src/content/screens.generated.json', 'utf8'));
const reports = Object.values(library).filter((g) => g.reading);
const products = Object.values(library).filter((g) => !g.reading);
const sizes = process.env.SCREEN_SIZES?.split(',').map((s) => s.split('x').map(Number))
  ?? [[1536, 960], [390, 844]];
const settle = async (p) => {
  await p.evaluate(async () => {
    await document.fonts.ready;
    // A horizontal filmstrip may have off-canvas lazy images that never start fetching.
    await Promise.all([...document.images].filter((im) => {
      const r = im.getBoundingClientRect();
      const clip = im.closest('.screen-strip')?.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight && r.right > (clip?.left ?? 0)
        && r.left < (clip?.right ?? innerWidth);
    }).map((im) => im.decode()));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await p.waitForTimeout(520);
};
async function inspectFrames(p) {
  const failures = await p.evaluate(() => {
    const issues = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('outer width');
    const candidates = document.querySelectorAll(
      'dialog[open] .player-cap,dialog[open] .player-foot,dialog[open] .photo-stage,dialog[open] .report-scroll,.report-link,.album-record,.case-entry,.screen-print'
    );
    for (const el of candidates) {
      const b = el.getBoundingClientRect();
      if (b.left < -1 || b.right > innerWidth + 1) issues.push(el.className + ' width');
      if (el.closest('dialog') && (b.bottom > innerHeight + 1 || b.top < -1))
        issues.push(el.className + ' height ' + b.top + '/' + b.bottom + '/' + innerHeight);
    }
    return issues;
  });
  assert.deepEqual(failures, []);
}
async function at(p, sel, inset) {
  await p.locator(sel).first().evaluate((el, y) => {
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - y, behavior: 'instant' });
  }, inset);
  await settle(p);
  await inspectFrames(p);
}
async function imageIs(p, sel, shot) {
  const info = await p.locator(sel).evaluate(async (el) => {
    await el.decode();
    return [el.naturalWidth, el.naturalHeight, new URL(el.currentSrc).pathname];
  });
  assert.deepEqual(info, [shot.width, shot.height, new URL(shot.src, base).pathname]);
}
await start(async (browser) => {
  for (const [w,h] of sizes) {
    const mobile = w <= 740;
    const prefix = (safari ? 'Safari-' : '') + w + '-';
    const capture = (p,n) => {
      if (process.env.CAPTURE) console.log(prefix + n);
      return photo(p,prefix + n);
    };
    const p = await instance(browser, w, h, {
      reducedMotion: 'no-preference',
      deviceScaleFactor: process.env.CAPTURE ? (mobile ? 3 : 2) : 1,
      isMobile: mobile,
    });
    try {
      if (!process.env.REPORTS_ONLY) await step(prefix + 'gallery, paging and image fidelity', async () => {
        await ready(p);
        await p.locator('.reel-trigger').click();
        await p.locator('.theatre-system .zoom-picture').waitFor();
        await imageIs(p, '.zoom-picture img', library.ihr.shots[0]);
        await settle(p);
        await inspectFrames(p);
        await capture(p,'01-系统实拍');
        assert.equal(await p.locator('.album-select option').count(),products.length + reports.length);
        await p.keyboard.press('ArrowRight');
        await imageIs(p,'.zoom-picture img',library.ihr.shots[1]);
        await p.locator('.photo-controls button').first().click();
        await p.locator('.zoom-in').waitFor();
        await p.keyboard.press('Escape');
        await p.locator('.zoom-in').waitFor({state:'detached'});
        await p.locator('.album-select select').selectOption('daily');
        await imageIs(p,'.zoom-picture img',library.daily.shots[0]);
        await p.locator('.exit').click();
        await p.locator('dialog').waitFor({state:'detached'});

        await at(p,'#works-title',mobile ? 23 : 56);
        await capture(p,'02-灵枢');
        await at(p,'#case-interview-agent',mobile ? 21 : 51);
        await capture(p,'03-评聘和评分');
        for (const project of ['ihr','score','tongxing']) {
          const series = p.locator('#case-' + project + ' .screens');
          const item = library[project];
          for (const [idx,n] of item.pair.entries()) {
            await series.locator('.screen-pair button').nth(idx).click();
            assert.equal(await series.locator('.screen-detail strong').innerText(),item.shots[n].label.zh);
            const url = await series.locator('.screen-print img').getAttribute('src');
            assert(url.endsWith(item.shots[n].preview),url);
          }
        }
        await at(p,'#case-tongxing',mobile ? 18 : 85);
        await capture(p,'04-同行小满');
        await at(p,'#case-perf',mobile ? 18 : 50);
        await capture(p,'05-单元绩效');
      });
      await step(prefix + 'uncropped documents, zoom and last page', async () => {
        await ready(p,'#case-interview-agent');
        await at(p,'#case-interview-agent',mobile ? 8 : 70);
        await capture(p,'06-评聘报告原件');
        assert.equal(await p.locator('#record-judge, #record-feedback, #record-post, #record-signed').count(),reports.filter((item) => item.collection !== 'analysis').length);
        await p.locator('#record-judge').click();
        for (const doc of reports) {
          if (doc.id !== 'judge') await p.locator('.album-select select').selectOption(doc.id);
          const region = p.locator('.report-scroll');
          await region.waitFor();
          assert.equal(await region.locator('img').count(),doc.shots.length);
          await region.locator('img').evaluateAll(async (imgs) => {
            await Promise.all(imgs.map((im) => im.decode()));
          });
          const sizes = await region.locator('img').evaluateAll((imgs) =>
            imgs.map((el) => {
              // Integer CSS widths lose up to 3.8px of height on the seven-panel report.
              const { width, height } = el.getBoundingClientRect();
              return [el.naturalWidth, el.naturalHeight, width, height];
            }));
          sizes.forEach(([nw,nh,rw,rh],i) => {
            assert.deepEqual([nw,nh],[doc.shots[i].width, doc.shots[i].height]);
            assert(Math.abs(rh - rw * nh / nw) < 0.6, 'aspect ratio · ' + doc.id + ' ' + rw + ' × ' + rh);
          });
          assert.equal(await region.evaluate(el=>el.scrollTop),0);
          await settle(p);
          await inspectFrames(p);
          if (doc.shots.length===1) {
            const href = await p.locator('.report-original').getAttribute('href');
            assert(href.endsWith(doc.shots[0].src));
          }
          if (doc.pdf) {
            const pdf = p.locator('.report-download[href$=".pdf"]');
            assert((await pdf.getAttribute('href')).endsWith(doc.pdf));
            const binary = await (await fetch(new URL(doc.pdf,base))).arrayBuffer();
            assert.deepEqual(Buffer.from(binary),await readFile('public/'+doc.pdf));
          }
          if (doc.id === 'talent-report') {
            assert.equal(await p.locator('.report-download').count(),2);
            await capture(p,'20-灵枢报告');
          }
          if (doc.id === 'feedback') await capture(p,'21-面试前报告');
          if (doc.id === 'post') await capture(p,'22-面试后报告');
          if (doc.id==='judge') {
            await capture(p,'07-岗位能力匹配报告');
            await region.locator('button').first().click({position:{ x: 110, y: 89 }});
            const zoomed = await region.evaluate((e)=>e.scrollWidth>e.clientWidth);
            assert(zoomed,'report zoom');
            await p.locator('.report-reader .photo-controls button').first().click();
            await p.locator('.report-scroll.is-enlarged').waitFor({state:'detached'});
          }
          if (doc.id === 'signed') {
            const file = await p.locator('.report-download').getAttribute('href');
            const response = await fetch(new URL(file,base));
            assert.equal(response.status,200);
            assert.equal(Buffer.from(await response.arrayBuffer()).toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,5);
            const forward=p.locator('.report-reader').getByRole('button',{name:'下一页',exact:true});
            for (let n=1; n<5; n++) {
              await forward.click();
              await p.waitForFunction((n)=>document.querySelector('.report-reader .duration')?.textContent.startsWith(String(n)+' /'),n+1);
            }
            assert(await forward.isDisabled());
            const back = p.locator('.report-reader').getByRole('button',{name:'上一页',exact:true});
            await back.click();
            await p.waitForFunction(()=>document.querySelector('.report-reader .duration')?.textContent.startsWith('4 /'));
            await forward.click();
            await p.waitForFunction(()=>document.querySelector('.report-reader .duration')?.textContent.startsWith('5 /'));
          }
          await region.evaluate((e) => e.scrollTo({top:e.scrollHeight,behavior:'instant'}));
          await settle(p);
          const distance = await region.evaluate((e) =>
            e.querySelector('button:last-of-type img').getBoundingClientRect().bottom - e.getBoundingClientRect().bottom);
          assert(distance < 2,doc.id + ' last page offset ' + distance);
          if (doc.id==='judge') await capture(p,'08-考察依据与页尾');
          if (doc.id==='signed') await capture(p,'09-签署结果第五页');
          if (doc.id==='talent-report') await capture(p,'23-灵枢报告与表格页尾');
        }
        await p.locator('.exit').click();
        await p.locator('dialog').waitFor({state:'detached'});
      });
      if (!process.env.REPORTS_ONLY) await step(prefix + 'product index and full-screen covers',async()=>{
        await ready(p,'#index');
        await p.locator('#record-daily').waitFor();
        await at(p, '#archive-title', mobile ? 86 : 105);
        await capture(p,'10-更多系统');
        const ids = await p.locator('.album-record').evaluateAll((els) => els.map(e=>e.id.slice(7)));
        const featured = ['ihr','interview-agent','score','agent','perf','tongxing','chiproom','danlu','if-that-day','jielei'];
        assert.deepEqual([...featured,...ids].sort(),products.map(e=>e.id).sort());
        await p.locator('#record-daily .album-name').click();
        for (const item of products) {
          await p.locator('.album-select select').selectOption(item.id);
          await imageIs(p,'.zoom-picture img',item.shots[0]);
          await inspectFrames(p);
          if (['salary','daily'].includes(item.id)) {
            await settle(p);
            await capture(p,item.id==='salary'?'11-薪酬测算':'12-日报统稿');
          }
        }
        await p.locator('.exit').click();
        await p.locator('dialog').waitFor({state:'detached'});
        await ready(p, '?work=interview-agent#project-screens');
        await p.locator('#project-screens .screen-print').waitFor();
        await at(p,'#project-screens', mobile ? 90 : 120);
        await capture(p,'13-评聘工作台');
        await p.locator('#project-screens .screen-print').click();
        await imageIs(p,'.report-scroll img',library.judge.shots[0]);
        await p.locator('.exit').click();
      });
    } finally {
      await p.close();
    }
  }
});
