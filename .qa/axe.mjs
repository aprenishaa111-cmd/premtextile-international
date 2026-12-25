import { chromium } from 'playwright-core';
import fs from 'node:fs';

const axeSource = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

async function runAxe(page, label) {
  await page.evaluate(axeSource);
  const result = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
  });
  console.log(`\n=== AXE ${label}: violations=${result.violations.length}, incomplete=${result.incomplete.length}, passes=${result.passes.length}`);
  for (const v of result.violations) {
    console.log(`VIOLATION [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
    for (const n of v.nodes.slice(0, 12)) {
      console.log('  TARGET', n.target.join(' '));
      console.log('  HTML  ', n.html.slice(0, 220));
      console.log('  WHY   ', n.failureSummary?.replace(/\n/g, ' | ').slice(0, 300));
    }
  }
  const incompleteContrast = result.incomplete.filter((i) => i.id === 'color-contrast');
  console.log(`incomplete color-contrast: ${incompleteContrast.reduce((n, i) => n + i.nodes.length, 0)}`);
  for (const v of incompleteContrast) {
    for (const n of v.nodes.slice(0, 10)) {
      console.log('  INCOMPLETE', n.target.join(' '), '::', (n.any?.[0]?.message || '').slice(0, 180));
    }
  }
  console.log('other incomplete:', result.incomplete.filter((i) => i.id !== 'color-contrast').map((i) => `${i.id}(${i.nodes.length})`).join(', '));
  return result;
}

// 1. Desktop static
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  // force lazy images loaded
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForTimeout(700);
  await runAxe(page, 'desktop static');
  await ctx.close();
}

// 2. Mobile static + drawer
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await runAxe(page, 'mobile static');
  await page.getByRole('button', { name: /menu/i }).click();
  await page.waitForTimeout(600);
  const state = await page.evaluate(() => ({
    toggleExpanded: document.querySelector('.nav-toggle')?.getAttribute('aria-expanded'),
    drawerClass: document.querySelector('.mobile-drawer')?.className,
    drawerInert: document.querySelector('.mobile-drawer')?.hasAttribute('inert'),
    drawerHidden: document.querySelector('.mobile-drawer')?.getAttribute('aria-hidden'),
    bodyLocked: document.body.classList.contains('is-locked'),
    headerTheme: document.querySelector('.site-header')?.dataset.theme,
    focus: document.activeElement?.className,
  }));
  console.log('\ndrawer open state', state);
  await runAxe(page, 'mobile drawer open');
  await ctx.close();
}

// 3. Intro open
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  // wait until the subtitle has started appearing, then run while intro is still up
  await page.waitForTimeout(1900);
  const intro = await page.evaluate(() => ({ intro: !!document.querySelector('.intro'), mode: document.querySelector('.intro')?.className, sub: getComputedStyle(document.querySelector('.intro__sub')).opacity }));
  console.log('\nintro open state at axe time', intro);
  if (intro.intro) await runAxe(page, 'intro open');
  await ctx.close();
}

await browser.close();
