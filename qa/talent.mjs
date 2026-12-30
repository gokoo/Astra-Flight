// Exercise linked selection on the same cohort as the downloaded workbook.
import { assert, instance, photo, ready, start, step, out } from './kit.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const { rows } = JSON.parse(await readFile('src/studies/talent/cohort.generated.json', 'utf8'));
const lib = JSON.parse(await readFile('src/content/screens.generated.json', 'utf8'));
const report = lib['talent-report'];
const sizes = process.env.SCREEN_SIZES?.split(',').map((s) => s.split('x').map(Number)) ?? [[1536,980],[390,844]];
const cases = ['人员流向','投入与评审','技能矩阵'];
const metrics = (page) => page.locator('.ta-stats dd').evaluateAll((nodes) => nodes.map((el) => Number(el.textContent.replace(/[,%]/g,''))));
const click = (page, view) => page.locator('[data-view="' + view + '"]').click();
const checkSize = async (p) => {
  const findings = await p.evaluate(() => {
    const found = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) found.push('overflow ' + document.documentElement.scrollWidth);
    for (const el of document.querySelectorAll('.ta-bar > *, .ta-bar a, .ta-downloads button, .ta-pager > *, .ta-stats > *, .ta-flow text, .ta-views button')) {
      const box = el.getBoundingClientRect();
      if (box.width && (box.right > innerWidth + 1 || box.left < -1)) found.push(el.textContent + ' outside viewport');
    }
    return found;
  });
  assert.deepEqual(findings,[]);
};
await start(async (browser) => {
  for (const [w,h] of sizes) {
    const compact = w <= 800, highres = !!process.env.CAPTURE;
    const p = await instance(browser,w,h,{deviceScaleFactor:highres ? (compact ? 3 : 2) : 1, isMobile:compact});
    const capture = async (i, name) => {
      await p.mouse.move(0,0);
      await p.waitForTimeout(310);
      await photo(p, w + '-' + (16+i) + '-' + (name || cases[i]));
      if(highres && !compact && i===2) {
        await p.locator('.ta-dark').screenshot({path:resolve(out,w+'-18-完整技能矩阵.jpg'),quality:95});
      }
    };
    try {
      await step(w + ' · native report, XLSX and product entry', async () => {
        await ready(p, '#case-ihr');
        await p.locator('#case-ihr .explore-data').click();
        await p.locator('.ta-band').first().waitFor();
        await checkSize(p);
        assert.deepEqual(await metrics(p),[1119,42,152392,72.4]);
        await capture(0);
        await p.locator('.ta-downloads button').first().click();
        const pic = p.locator('.report-sheet img');
        await pic.evaluate(el=>el.decode());
        assert((await pic.getAttribute('src')).endsWith(report.shots[0].src));
        assert.equal(await p.locator('.report-download').count(),2);
        for(const ext of ['pdf','xlsx']) {
          const download = p.waitForEvent('download');
          await p.locator('.report-download[href$=".' + ext + '"]').click();
          const bytes = await readFile(await (await download).path());
          assert.deepEqual(bytes,await readFile('public/'+report[ext==='pdf'?'pdf':'workbook']));
        }
        await p.locator('.exit').click();
        await p.locator('dialog').waitFor({state:'detached'});
        assert.equal(await p.locator('.ta-band').count(),55);
        if(compact) {
          for(const i of [1,2,0]){
            await p.locator('.ta-pager button').nth(i).click();
            await checkSize(p);
          }
        } else assert.equal(await p.locator('.ta-stop').count(),32);
      });
      await step(w+' · scatter, attendance and all 242 matrix cells',async()=>{
        await click(p, 'scatter');
        assert.equal(await p.locator('.ta-scatter circle').count(),1119);
        const counts = await p.locator('.ta-quads b').allTextContents();
        assert.deepEqual(counts.map(Number),[264,298,275,282]);
        await checkSize(p);
        await capture(1);
        await click(p, 'skills');
        assert.equal(await p.locator('.ta-matrix tbody tr').count(),22);
        const cells = await p.locator('.ta-matrix tbody tr').evaluateAll((trs)=>trs.map(tr=>[...tr.children].slice(1,12).map(td=>Number(td.textContent)||0)));
        for(const [s,row] of cells.entries())for (const [d,n] of row.entries()) {
          assert.equal(n,rows.filter(r=>r[0]===d&&r.slice(10).includes(s)).length);
        }
        await checkSize(p);
        await capture(2);
        await p.locator('.ta-check').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
        await capture(3,'负荷与小组');
        const summaries=await p.locator('.ta-coverage button').allTextContents();
        assert(summaries[0].includes('959 / 960')&&summaries[1].includes('4 / 159'));
        await p.locator('.ta-coverage button').last().click();
        assert.equal((await metrics(p))[0],159);
        await p.locator('.ta-clear').click();
        await p.locator('.ta-matrix-tools button').click();
        await p.locator('.ta-matrix-tools button').click();
        await p.locator('.ta-matrix tbody tr').first().locator('td button').first().click();
        assert.equal((await metrics(p))[0],52);
        await click(p,'flow');
        assert.equal((await metrics(p))[0],52);
        await p.locator('.ta-clear').click();
      });
      await step(w+' · route, subgroup, team totals and CSV',async()=>{
        const group = p.locator('.ta-stop[aria-label^="平台研发"]');
        await group.focus();
        await p.keyboard.press('Enter');
        assert.equal((await metrics(p))[0],220);
        const activeCounts = await p.locator('.ta-stop .ta-quantity').allTextContents();
        assert.equal(activeCounts.reduce((sum,x)=>sum+Number(x.replace(',','')),0),220*(compact?2:4));
        await click(p,'scatter');
        assert.equal(await p.locator('.ta-scatter circle').count(),220);
        await p.locator('.ta-quads button').first().click();
        const subset=rows.filter(r=>r[0]===1&&r[4]<138&&r[5]>=724);
        assert.equal((await metrics(p))[0],subset.length);
        const download = p.waitForEvent('download');
        await p.locator('.ta-section-head button').click();
        const lines=(await readFile(await (await download).path(),'utf8')).trim().split('\r\n');
        assert.equal(lines.length-1,new Set(subset.map(r=>r[8])).size);
        assert(lines.every(l=>l.split(',').length===15));
        assert.equal(lines.slice(1).reduce((v,l)=>v+Number(l.split(',')[2]),0),subset.length);
        assert.equal(lines.slice(1).reduce((v,l)=>v+Number(l.split(',')[4]),0),subset.reduce((v,r)=>v+r[4],0));
        await p.locator('.ta-clear').click();
        await click(p,'flow');
        await p.locator('.ta-select select').selectOption('0');
        const most = Math.max(...Object.values(rows.reduce((m,r)=>{const k=r.slice(0,4).join('-');m[k]=(m[k]||0)+1;return m},{})));
        assert.equal((await metrics(p))[0],most);
        await p.locator('.ta-clear').click();
        await p.locator('.ta-detail-note button').click();
        assert.equal(await p.locator('.ta-detail tbody tr').count(),42);
        await p.locator('.ta-detail th button').first().click();
        const first = p.locator('.ta-detail tbody th button').first();
        await first.click();
        assert.equal((await metrics(p))[1],1);
        await p.locator('.ta-clear').click();
        await click(p,'scatter');
        const plot = p.locator('.ta-scatter rect[fill=transparent]');
        await plot.scrollIntoViewIfNeeded();
        const b = await plot.boundingBox();
        await p.mouse.move(b.x+b.width*.25,b.y+b.height*.31);
        await p.mouse.down();
        await p.mouse.move(b.x+b.width*.69,b.y+b.height*.68,{steps:8});
        await p.mouse.up();
        const selection = await metrics(p);
        assert(selection[0]>50 && selection[0]<1119);
        await checkSize(p);
        await click(p,'skills');
        assert.deepEqual(await metrics(p),selection);
        await p.locator('.ta-lang').click();
        await p.locator('html[lang=en]').waitFor({state:'attached'});
        assert.deepEqual(await metrics(p),selection);
        await checkSize(p);
      });
    } finally { await p.close(); }
  }
  await step('Compact bilingual layout and deep links',async()=>{
    const p = await instance(browser,360,812);
    await ready(p,'?lang=en&work=ihr-analysis#skills');
    await p.locator('.ta-matrix').waitFor();
    for(const w of [320,360,390,430,768,930,1024]){
      await p.setViewportSize({width:w,height:844});
      for(const view of ['flow','scatter','skills']){
        await click(p,view);
        await p.waitForTimeout(90);
        await checkSize(p);
      }
    }
    await p.close();
  });
});
