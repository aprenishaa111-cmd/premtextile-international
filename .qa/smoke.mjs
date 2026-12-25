import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa2';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(350);
await page.screenshot({ path: `${out}/intro-0350.png` });
await page.waitForTimeout(850);
await page.screenshot({ path: `${out}/intro-1200.png` });
await page.waitForTimeout(1100);
await page.screenshot({ path: `${out}/intro-2300.png` });
await page.waitForTimeout(420);
await page.screenshot({ path: `${out}/intro-2720.png` });
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/intro-3220.png` });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/intro-3920-settled.png` });

const introState = await page.evaluate(() => ({
  intro: Boolean(document.querySelector('.intro')),
  introPhase: document.querySelector('.intro')?.className || null,
  bodyClass: document.body.className,
  siteInert: document.querySelector('.site')?.hasAttribute('inert'),
  focused: document.activeElement?.className || document.activeElement?.tagName,
}));
console.log('after 3.92s', introState);
console.log('logs', logs);

// Final desktop screenshot of hero at top & full page
await page.screenshot({ path: `${out}/hero-1440.png` });
const dims = await page.evaluate(() => ({
  sw: document.documentElement.scrollWidth,
  iw: window.innerWidth,
  sh: document.documentElement.scrollHeight,
  sections: Array.from(document.querySelectorAll('main section')).map((s) => {
    const r = s.getBoundingClientRect();
    return { id: s.id, top: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
  }),
}));
console.log(JSON.stringify(dims, null, 2));
await browser.close();
