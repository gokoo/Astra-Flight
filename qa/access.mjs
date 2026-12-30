import { start, instance, ready, fail } from './kit.mjs';
import { fileURLToPath } from 'node:url';
const ids = [
  '',
  'note=flight',
  'note=audit',
  'note=priority',
  'note=workload',
  'note=retrieval',
  ...[
    'ihr',
    'ihr-analysis',
    'agent',
    'danlu',
    'chiproom',
    'score',
    'paper',
    'perf',
    'interview-agent',
    'tongxing',
  ].map((id) => 'work=' + id),
];
const axe = fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url));
const seen = new Set();
async function inspect(p, page) {
  const checks = await p.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return violations.flatMap((rule) =>
      rule.nodes.map((n) => ({
        name: rule.id,
        el: n.target.join(' '),
        reason: n.failureSummary.slice(0, 240),
      }))
    );
  });
  for (const { name, el, reason } of checks) {
    const id = name + el;
    if (seen.has(id)) continue;
    seen.add(id);
    fail([page, name, el, reason.replaceAll('\n', ' ')].join('  '));
  }
}
await start(async (browser) => {
  const review = async (mobile) => {
    const p = await (mobile
      ? instance(browser, 390, 844, { reducedMotion: 'reduce' })
      : instance(browser, 1440, 900, { reducedMotion: 'reduce' }));
    for (const id of ids) {
      if (process.env.ONLY && !new RegExp(process.env.ONLY).test(id)) continue;
      const suffix = mobile ? '?lang=en&' : '?';
      await ready(p, suffix + id);
      if (id === 'work=chiproom') await p.locator('.play-phrase').waitFor();
      if (id === 'note=flight') await p.locator('.negative.live').waitFor();
      await p.addScriptTag({ path: axe });
      await p.waitForTimeout(240);
      const key = (mobile ? 'small' : 'large') + ' ' + (id || 'home');
      await inspect(p, key);
      if (id === 'work=ihr-analysis') {
        for (const mode of ['scatter', 'skills']) {
          await p.locator('[data-view="' + mode + '"]').click();
          await inspect(p, key + ' ' + mode);
        }
      }
      if (!id) {
        await p.locator('.find-control').click();
        await p.locator('.finder').waitFor();
        await inspect(p, key + ' search');
        await p.keyboard.press('Escape');
        if (mobile) {
          await p.locator('.menu-toggle').tap();
          await p.locator('.menu-on').waitFor();
          await inspect(p, key + ' menu');
        } else {
          await p.locator('.reel-trigger').click();
          await p.locator('dialog[open]').waitFor();
          await inspect(p, key + ' player');
        }
      }
    }
    await p.close();
  };
  for (const result of await Promise.allSettled([review(false), review(true)]))
    if (result.status === 'rejected') fail(result.reason.message);
  console.log('Distinct findings across checks: ' + seen.size);
});
