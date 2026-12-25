import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const outDir = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

async function prep(page) {
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2200);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(500);
}

// Desktop details
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await prep(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  const shot = async (selector, name) => {
    const el = page.locator(selector).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await el.screenshot({ path: path.join(outDir, `${name}.png`) });
  };

  await shot('.craft', 'd-craft');
  await shot('.fabrics__intro', 'd-fabrics-intro');
  await shot('.swatch-grid', 'd-swatch-grid');
  await shot('.dossier', 'd-dossier');
  await shot('.heritage', 'd-heritage');
  await shot('.contact', 'd-contact');
  await shot('.site-footer', 'd-footer');

  // Hover state on Sateen
  await page.locator('.swatch--sateen').scrollIntoViewIfNeeded();
  await page.locator('.swatch--sateen').hover();
  await page.waitForTimeout(650);
  const grid = page.locator('.swatch-grid');
  await grid.screenshot({ path: path.join(outDir, 'd-swatch-hover-sateen.png') });

  await ctx.close();
}

// Mobile details
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  await prep(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const shot = async (selector, name) => {
    const el = page.locator(selector).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await el.screenshot({ path: path.join(outDir, `${name}.png`) });
  };
  await shot('.fabrics', 'm-fabrics');
  await shot('.heritage', 'm-heritage');
  await shot('.contact', 'm-contact');
  await shot('.site-footer', 'm-footer');
  await ctx.close();
}

await browser.close();
console.log('done');
