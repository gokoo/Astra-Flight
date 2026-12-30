import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = process.env.SITE_URL || 'http://127.0.0.1:6278/';
const out = resolve(process.env.QA_OUTPUT || 'qa/output');
const browser = await chromium.launch({channel: 'chrome', headless:true});
const errors = [];
const entry = { 'if-that-day': '?sample=kano', jielei: '?dojo' };
const photo = async (page, name) => {
  if (!process.env.CAPTURE) return;
  await mkdir(out,{recursive:true});
  await page.screenshot({path:resolve(out,name+'.jpg'),quality:94,timeout:12000});
};
try {
  for (const [width,height] of [[390,774],[1440,900]]) {
    const touch = width < 600;
    const context = await browser.newContext({
      viewport: {width,height}, isMobile:touch, hasTouch:touch,
      deviceScaleFactor: touch ? 2 : 1
    });
    context.setDefaultTimeout(root.startsWith('https:') ? 90000 : 35000);
    context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
    context.on('response', r => {
      if (r.status() >= 400 && r.url().startsWith(root)) errors.push([r.status(), r.url()]);
    });
    const home = await context.newPage();
    await home.goto(root+'#games', {waitUntil:'domcontentloaded'});
    await home.locator('#games').waitFor();
    await home.locator('.game-strip img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
    assert.equal(await home.locator('.game-feature').count(),2);
    assert.equal(await home.evaluate(()=>document.documentElement.scrollWidth),width);
    await home.waitForTimeout(850);
    const press = async loc => touch ? loc.tap() : loc.click();
    const loaded = async (page, id) => {
      await page.waitForSelector(id === 'jielei' ? 'body[data-ready=true] canvas' : 'canvas[data-ready=true]');
      await page.waitForTimeout(430);
    };
    for (const [id, query] of Object.entries(entry)) {
      const card = home.locator('#record-'+id);
      await press(card.locator('.game-strip button').nth(1));
      await home.locator('dialog[open] .zoom-picture img').evaluate(i=>i.decode());
      assert.equal(await home.locator('.album-select select').inputValue(), id);
      assert.deepEqual(await home.locator('.zoom-picture img').evaluate(i=>[i.naturalWidth,i.naturalHeight]),
        id==='if-that-day'?[780,1548]:[540,1170]);
      await press(home.locator('dialog[open] .exit'));
      await home.locator('dialog[open]').waitFor({state:'detached'});
      for(const sample of [false,true]){
        const target = card.locator(sample ? 'a.work-read' : 'a.play-entry');
        const [game] = await Promise.all([home.waitForEvent('popup'), press(target)]);
        try {
          const url = new URL('play/'+id+'/index.html'+(sample?query:''),root).href;
          await game.waitForURL(url,{waitUntil:'commit'});
          await loaded(game,id);
          assert.equal(await game.locator('#game-load').count(), 0);
          const canvas=game.locator('canvas').first();
          const box=await canvas.boundingBox();
          assert(box && box.width>200 && box.height>420);
          const at = (x,y) => [box.x+box.width*x,box.y+box.height*y];
          const tap = async (x,y) => touch ? game.touchscreen.tap(...at(x,y)) : game.mouse.click(...at(x,y));
          const key=id==='if-that-day'?'if-that-day.story.v1':'jielei.shier.4';
          const save=()=>game.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
          const original=await save();
          const label=width+'-'+id+'-'+(sample?'sample':'full');
          await photo(game,label);
          if(id==='if-that-day' && !sample) {
            await tap(.58,.94);
            await game.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.intro==='landing',key);
            await game.waitForTimeout(1550);
            await tap(.70,.94);
            await game.waitForTimeout(640);
            assert.equal((await save()).s.mode,'birth');
            await photo(game,label+'-birth');
          } else if(id==='if-that-day') {
            const later=game.getByRole('button',{name:'看重逢'});
            assert(await later.isDisabled());
            await tap(.47,.835);
            await later.evaluate(b=>b.scrollIntoView({block:'nearest'}));
            await press(later);
            await game.waitForURL('**at=return&pick=0',{waitUntil:'commit'});
            await loaded(game,id);
            await photo(game,label+'-return');
            assert.deepEqual(await save(),original);
          } else {
            if(touch) {
              const session = await context.newCDPSession(game);
              const [x,y]=at(.48,.68);
              await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
              await game.waitForTimeout(1250);
              await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
              await session.detach();
            } else {
              await game.mouse.move(...at(.48,.68));
              await game.mouse.down();
              await game.waitForTimeout(1200);
              await game.mouse.up();
            }
            await game.waitForTimeout(360);
            await photo(game,label+'-attack');
            await tap(.894,.067);
            await game.waitForTimeout(620);
            if(sample) {
              assert.deepEqual(await save(),original);
            } else {
              const saved=await save();
              assert.equal(saved.state.mode,'pause');
              assert(saved.state.a.t>0);
            }
          }
          console.log('OK',label);
        } catch(e){
          await photo(game,width+'-'+id+'-failed').catch(()=>{});
          throw e;
        } finally {await game.close();}
      }
    }
    await context.close();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
