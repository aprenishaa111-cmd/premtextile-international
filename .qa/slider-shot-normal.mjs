import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-slider-qa';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const el = document.querySelector('.ps3d');
    const r = el.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + r.top - (window.innerHeight - r.height) / 2);
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${name}-coverflow.png` });

  // move one step via ArrowRight
  await page.locator('.ps3d').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-coverflow-2.png` });
  console.log(name, 'errors', errors, 'counter', await page.locator('.ps3d-counter').innerText());
  await ctx.close();
}

await browser.close();
