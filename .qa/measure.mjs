import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 800], [1280, 900], [1152, 900], [1121, 900], [1120, 900], [1024, 768], [900, 800], [768, 1024], [641, 900], [640, 900], [390, 844], [320, 700]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(250);
  const data = await page.evaluate(() => {
    const dossier = document.querySelector('.dossier');
    const wrap = document.querySelector('.dossier-wrap');
    const r = dossier.getBoundingClientRect();
    const cs = getComputedStyle(wrap);
    const grid = document.querySelector('.swatch-grid').getBoundingClientRect();
    return {
      dH: Math.round(r.height), dW: Math.round(r.width),
      wrapPos: cs.position,
      top: cs.top,
      gridW: Math.round(grid.width),
      fitsSticky: cs.position !== 'sticky' || r.height + 106 <= window.innerHeight,
    };
  });
  console.log(`${w}x${h}`, JSON.stringify(data));
}
await browser.close();
