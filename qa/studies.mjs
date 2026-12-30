import { instance, start, step, ready, photo, out, assert, drag } from './kit.mjs';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';

const button = (p, label) => p.getByRole('button', { name: label, exact: true }).first();
const click = (p, label) => button(p, label).click();
const printed = async (page, selector, suffix, minimum = 33) => {
  const [d] = await Promise.all([
    page.waitForEvent('download', { timeout: 14500 }),
    selector.click(),
  ]);
  const name = d.suggestedFilename();
  assert.ok(name.endsWith(suffix), 'Unexpected file ' + name);
  await mkdir(out, { recursive: true });
  const path = resolve(out, name);
  await d.saveAs(path);
  const bytes = await readFile(path);
  assert.ok(bytes.length > minimum, 'Too small: ' + name + ' ' + bytes.length);
  return bytes;
};
async function parseSong(json, midi) {
  const output = await build({
    stdin: {
      contents:
        "export {parseProject} from './src/original/chiproom/model'; export {importMidi} from './src/original/chiproom/midi';",
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'esm',
    write: false,
  });
  const { importMidi, parseProject } = await import(
    'data:text/javascript;base64,' + Buffer.from(output.outputFiles[0].text).toString('base64')
  );
  const project = parseProject(json.toString());
  assert.equal(project.tracks.length, 4);
  assert.notEqual(project.tracks[0].slots[1], project.tracks[0].slots[0]);
  const note = project.tracks[0].patterns.find((p) => p.id === project.tracks[0].slots[1]).notes[0];
  assert.equal(note.pitch, 60);
  const round = importMidi(midi.buffer.slice(midi.byteOffset, midi.byteOffset + midi.byteLength));
  assert.ok(round);
}
const tests = {
  chiproom: async (p) => {
    await p.locator('.fork').click();
    await click(p, '写入');
    await p.keyboard.press('a');
    const step = p.locator('.step-keys button');
    assert.equal(await step.nth(0).innerText(), 'C4');
    await p.locator('[data-voice=key3]').click({ position: { x: 27, y: 66 } });
    await p.keyboard.press('w');
    assert.equal(await step.nth(1).innerText(), 'D♯4');
    assert.equal(await step.nth(2).innerText(), 'C♯4');
    await click(p, '写入休止');
    assert((await step.nth(3).innerText()).includes('—'));
    await p.locator('.phrase-switch button').first().click();
    assert.equal(await step.nth(0).innerText(), 'A4');
    await p.locator('.phrase-switch button').last().click();
    await drag(p, '[data-voice=speed]', 25, -7);
    assert(Number(await p.locator('.speed-control input').inputValue()) > 120);
    await click(p, '玻璃铃音');
    await p.locator('.play-phrase').click();
    await p.waitForTimeout(610);
    assert.equal(await p.locator('.play-phrase').getAttribute('aria-pressed'), 'true');
    await photo(p, 'synth-playing');
    await p.locator('.play-phrase').click();
    const midi = await printed(p, button(p, 'MIDI'), '.mid', 160);
    const json = await printed(p, button(p, '工程'), '.json', 300);
    const wav = await printed(p, button(p, 'WAV'), '.wav', 180000);
    assert.equal(midi.subarray(0, 4).toString(), 'MThd');
    assert.equal(wav.subarray(0, 4).toString(), 'RIFF');
    assert(wav.subarray(1600, 30000).some((value) => value > 54));
    await parseSong(json, midi);
    assert.equal(await p.locator('.sound-error').count(), 0);
  },
};
await start(async (browser) => {
  for (const [name, run] of Object.entries(tests)) {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) continue;
    await step(name, async () => {
      const p = await instance(browser);
      try {
        await ready(p, '?work=chiproom#try');
        await p.waitForSelector('.study > div:not(.wait-study)');
        await p.waitForTimeout(190);
        await run(p);
      } catch (e) {
        await photo(p, name + '-failure', true);
        console.log(
          name,
          await p
            .locator('.study')
            .innerText({ timeout: 1500 })
            .then((v) => v.slice(0, 260))
            .catch(() => '-')
        );
        throw e;
      } finally {
        await p.close();
      }
    });
  }
});
