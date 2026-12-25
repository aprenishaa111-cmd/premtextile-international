import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa2';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

async function capture(vp, prefix, mobile = false) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    hasTouch: mobile,
    isMobile: mobile,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const tops = await page.evaluate(() => {
    const o = {};
    for (const s of document.querySelectorAll('main section')) {
      const r = s.getBoundingClientRect();
      o[s.id] = { top: Math.round(r.top + scrollY), h: Math.round(r.height) };
    }
    o.total = document.documentElement.scrollHeight;
    o.clientW = document.documentElement.clientWidth;
    o.sw = document.documentElement.scrollWidth;
    return o;
  });
  console.log(prefix, JSON.stringify(tops));

  // force all lazy imgs to load
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; }));
  await page.waitForTimeout(700);

  const plan = {
    desktop: [
      ['hero', 0],
      ['about-1', 'about', 0],
      ['about-2', 'about', 560],
      ['about-3', 'about', 1050],
      ['products-1', 'products', 0],
      ['products-2', 'products', 760],
      ['products-3', 'products', 1560],
      ['products-4', 'products', 2400],
      ['products-5', 'products', 3200],
      ['products-6', 'products', 3900],
      ['infra-1', 'infrastructure', 0],
      ['infra-2', 'infrastructure', 650],
      ['infra-3', 'infrastructure', 1350],
      ['infra-4', 'infrastructure', 2100],
      ['infra-5', 'infrastructure', 2800],
      ['certs', 'certifications', 0],
      ['sustain-1', 'sustainability', 0],
      ['sustain-2', 'sustainability', 650],
      ['contact-1', 'contact', 0],
      ['contact-2', 'contact', 500],
      ['footer', 'TOTAL', -900],
    ],
    tablet: [
      ['hero', 0],
      ['about-1', 'about', 0],
      ['about-2', 'about', 700],
      ['products-1', 'products', 0],
      ['products-2', 'products', 900],
      ['infra-1', 'infrastructure', 0],
      ['infra-2', 'infrastructure', 1000],
      ['sustain-1', 'sustainability', 0],
      ['contact-1', 'contact', 0],
      ['contact-2', 'contact', 900],
      ['footer', 'TOTAL', -1000],
    ],
    mobile: [
      ['hero', 0],
      ['about-1', 'about', 0],
      ['about-2', 'about', 700],
      ['about-3', 'about', 1400],
      ['products-1', 'products', 0],
      ['products-2', 'products', 900],
      ['products-3', 'products', 1800],
      ['products-4', 'products', 2800],
      ['infra-1', 'infrastructure', 0],
      ['infra-2', 'infrastructure', 850],
      ['infra-3', 'infrastructure', 1800],
      ['certs', 'certifications', 0],
      ['sustain-1', 'sustainability', 0],
      ['sustain-2', 'sustainability', 700],
      ['sustain-3', 'sustainability', 1400],
      ['contact-1', 'contact', 0],
      ['contact-2', 'contact', 700],
      ['contact-3', 'contact', 1500],
      ['footer', 'TOTAL', -900],
    ],
  };

  for (const [name, key, delta] of plan[prefix]) {
    let y;
    if (typeof key === 'number') y = delta;
    else if (key === 'TOTAL') y = Math.max(0, tops.total - vp.height + delta);
    else y = tops[key].top + delta;
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(250);
    const actual = await page.evaluate(() => Math.round(window.scrollY));
    await page.screenshot({ path: `${out}/${prefix}-${name}.png` });
    if (prefix === 'desktop') console.log('shot', name, 'target', y, 'actual', actual);
  }
  if (errors.length) console.log(prefix, 'ERRORS', errors);
  await context.close();
}

await capture({ width: 1440, height: 900 }, 'desktop');
await capture({ width: 768, height: 1024 }, 'tablet');
await capture({ width: 390, height: 844 }, 'mobile', true);
await browser.close();
