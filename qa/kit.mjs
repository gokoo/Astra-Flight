import { chromium, webkit } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { strict as assert } from 'node:assert';
export { assert };
export const base = process.env.SITE_URL || 'http://127.0.0.1:6278/';
export const out = resolve(process.env.QA_OUTPUT || 'qa/output');
export const safari = !!process.env.WEBKIT;
const capture = !!process.env.CAPTURE;
export const problems = new Set();
export function fail(message) {
  if (!problems.has(message)) console.error(message);
  problems.add(message);
}
export async function photo(page, name, force = false) {
  if (!capture && !force) return;
  await mkdir(out, { recursive: true });
  await page.screenshot({ path: resolve(out, name + '.jpg'), quality: 94, timeout: 12500 });
}
export async function start(fn) {
  const browser = safari
    ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH, headless: true })
    : await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  try {
    await fn(browser);
  } finally {
    await browser.close();
  }
  if (problems.size) throw Error(problems.size + ' issues. See above.');
}
export async function instance(browser, width = 1440, height = 900, settings = {}) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width <= 740,
    deviceScaleFactor: 1,
    acceptDownloads: true,
    ...settings,
  });
  page.setDefaultTimeout(10500);
  page.on('pageerror', (e) => fail('Page error ' + page.url() + ': ' + e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) fail('HTTP ' + r.status() + ' ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') fail('Console ' + page.url() + ' ' + m.text().slice(0, 145));
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(base).origin)
      fail('External request ' + new URL(r.url()).origin);
  });
  return page;
}
export async function ready(page, path = '') {
  await page.goto(base + path, { waitUntil: 'load', timeout: 18000 });
  await page.waitForSelector('main h1', { state: 'attached' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  return page;
}
export const drag = async (page, selector, x, y, fx = 0.54, fy = 0.5) => {
  const b = await page.locator(selector).first().boundingBox();
  assert(b, selector + ' not in document');
  const start = [b.x + b.width * fx, b.y + b.height * fy];
  await page.mouse.move(...start);
  await page.mouse.down();
  await page.mouse.move(start[0] + x, start[1] + y, { steps: 12 });
  await page.mouse.up();
};
export const step = async (name, run) => {
  try {
    await run();
    console.log('✓ ' + name);
  } catch (e) {
    fail(name + ' · ' + e.stack.slice(0, 740));
  }
};
