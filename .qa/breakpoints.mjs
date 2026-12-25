import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const outDir = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa';
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

const cases = [
  { name: '1024', w: 1024, h: 768, shots: [['fold', 0], ['fabrics', '.fabrics'], ['dossier', '.dossier-wrap']] },
  { name: '1121', w: 1121, h: 900, shots: [['fabrics', '.fabrics'], ['heritage', '.heritage']] },
  { name: '900', w: 900, h: 800, shots: [['fold', 0]] },
  { name: '899', w: 899, h: 800, shots: [['fold', 0]] },
  { name: '640', w: 640, h: 900, shots: [['fabrics', '.fabrics'], ['contact', '.contact']] },
  { name: '360', w: 360, h: 780, shots: [['fabrics', '.fabrics'], ['heritage', '.heritage'], ['contact', '.contact']] },
  { name: '1366x768', w: 1366, h: 768, shots: [['fabrics', '.fabrics'], ['grid-bottom', '.swatch-note']] },
];

for (const c of cases) {
  const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += Math.floor(c.h * 0.75)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  for (const [label, target] of c.shots) {
    if (target === 0) {
      await page.evaluate(() => window.scrollTo(0, 0));
    } else {
      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        const y = el.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 78) - 8;
        window.scrollTo(0, Math.max(0, y));
      }, target);
    }
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(outDir, `bp-${c.name}-${label}.png`) });
  }
  await ctx.close();
  console.log('done', c.name);
}
await browser.close();
