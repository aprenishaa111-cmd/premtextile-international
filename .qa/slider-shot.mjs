import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-slider-qa';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

async function ready(page) {
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page);

  // header at top
  await page.screenshot({ path: `${out}/${name}-hero.png` });

  // products section top
  await page.evaluate(() => document.querySelector('#products').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${out}/${name}-products-top.png` });

  // slider caption bottom
  await page.evaluate(() => document.querySelector('.ps3d').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${out}/${name}-slider.png` });

  // inspection overlay
  await page.locator('.ps3d-card[data-active="true"]').click();
  await page.waitForTimeout(700);
  const dialog = await page.locator('.ps3d-inspect__dialog').count();
  console.log(name, 'dialog', dialog, 'errors', errors);
  if (dialog) {
    await page.screenshot({ path: `${out}/${name}-inspect.png` });
  }
  await ctx.close();
}

await browser.close();
