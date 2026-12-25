import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = 'C:/Users/91866/AppData/Local/Temp/opencode/prem-qa2';
fs.mkdirSync(out, { recursive: true });
const URL = 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

const results = [];
function check(name, cond, detail = '') {
  const ok = Boolean(cond);
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== '' ? ` — ${detail}` : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function wireErrors(page, bag) {
  page.on('pageerror', (e) => bag.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') bag.push(`console: ${m.text()}`); });
}

// ============================================================================
// 1. First-load intro (skip with Escape) + hero rise
// ============================================================================
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  wireErrors(page, errors);
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.intro');
  await sleep(180);

  const s = await page.evaluate(() => {
    const intro = document.querySelector('.intro');
    const skip = intro.querySelector('.intro__skip');
    const site = document.querySelector('.site');
    const cs = getComputedStyle(intro);
    return {
      cls: intro.className,
      role: intro.getAttribute('role'),
      modal: intro.getAttribute('aria-modal'),
      label: intro.getAttribute('aria-label'),
      zIndex: cs.zIndex,
      bg: getComputedStyle(intro.querySelector('.intro__curtain')).backgroundColor,
      skipFocused: document.activeElement === skip,
      skipText: skip.textContent.trim(),
      threads: intro.querySelectorAll('.intro__thread').length,
      accentThreads: intro.querySelectorAll('.intro__thread--accent').length,
      name: intro.querySelector('.intro__name').textContent,
      sub: intro.querySelector('.intro__sub').textContent,
      logo: intro.querySelector('.intro__logo').getAttribute('src'),
      logoAlt: intro.querySelector('.intro__logo').getAttribute('alt'),
      siteInert: site.hasAttribute('inert'),
      siteHidden: site.getAttribute('aria-hidden'),
      bodyClass: document.body.className,
      htmlOverflow: getComputedStyle(document.body).overflow,
    };
  });
  check('Intro mounts in first mode as a labelled modal dialog', s.cls.includes('intro--first') && s.role === 'dialog' && s.modal === 'true' && /Prem Textiles International/.test(s.label), `${s.cls} | ${s.label}`);
  check('Intro canvas is charcoal and fixed above the page', s.zIndex === '200' && s.bg === 'rgb(18, 19, 19)', `${s.zIndex} / ${s.bg}`);
  check('Intro weaves threads, name and descriptor', s.threads >= 20 && s.accentThreads === 4 && s.name.replace(/\s+/g, '') === 'PREMTEXTILESINTERNATIONAL' && s.sub === 'Mfrs. & Exporters of Home Furnishings · Since 1977', `${s.threads} threads, ${s.accentThreads} accent`);
  check('Intro uses the real white transparent logo', s.logo === '/prem_logo_white_transparent.png' && s.logoAlt === '');
  check('Intro locks scroll and makes background inert/hidden', s.siteInert && s.siteHidden === 'true' && s.bodyClass.includes('is-locked') && s.htmlOverflow === 'hidden', `${s.bodyClass}`);
  check('Skip intro is focused on mount', s.skipFocused && s.skipText === 'Skip intro');

  await page.screenshot({ path: `${out}/qa-intro-early.png` });
  await page.keyboard.press('Shift+Tab');
  let f = await page.evaluate(() => document.activeElement?.className);
  check('Tab trap inside intro (Shift+Tab stays on Skip)', f.includes('intro__skip'), f);
  await page.keyboard.press('Tab');
  f = await page.evaluate(() => document.activeElement?.className);
  check('Tab trap inside intro (Tab stays on Skip)', f.includes('intro__skip'), f);

  const tEsc = Date.now();
  await page.keyboard.press('Escape');
  await page.waitForSelector('.intro', { state: 'detached', timeout: 1500 });
  const skipMs = Date.now() - tEsc;
  await sleep(120);
  const afterEsc = await page.evaluate(() => {
    const site = document.querySelector('.site');
    return {
      p: performance.now(),
      siteInert: site.hasAttribute('inert'),
      siteHidden: site.hasAttribute('aria-hidden'),
      bodyClass: document.body.className,
      homeRising: document.querySelector('[data-rise-scope="home"]').classList.contains('is-rising'),
      heroAnim: getComputedStyle(document.querySelector('#home-title .rise-char')).animationName,
      errors: window.__none || null,
    };
  });
  check('Escape skips intro instantly', skipMs < 900, `${skipMs}ms`);
  check('Skipping restores page interactivity and unlocks scroll', !afterEsc.siteInert && !afterEsc.siteHidden && afterEsc.bodyClass === '', `${afterEsc.bodyClass}`);
  check('Hero headline letter-rise starts after intro exits', afterEsc.homeRising && afterEsc.heroAnim === 'rise-char', `${afterEsc.homeRising} / ${afterEsc.heroAnim}`);
  await sleep(3200);
  const heroSettled = await page.evaluate(() => ({
    rising: document.querySelector('[data-rise-scope="home"]').classList.contains('is-rising'),
    firstOpacity: getComputedStyle(document.querySelector('#home-title .rise-char')).opacity,
    firstTransform: getComputedStyle(document.querySelector('#home-title .rise-char')).transform,
    sr: document.querySelector('#home-title .sr-only').textContent,
  }));
  check('Hero rise finishes and cleans its state class', !heroSettled.rising && heroSettled.firstOpacity === '1' && heroSettled.firstTransform === 'none', `${heroSettled.firstTransform}`);
  check('Hero has an accessible full-text headline', heroSettled.sr === 'Experience the tradition of excellence in home textile, established in 1977', heroSettled.sr);
  check('No console/page errors on skip flow', errors.length === 0, errors.join(' | '));

  // ---- Natural auto finish + replay ----
  const page2 = await ctx.newPage();
  const errors2 = [];
  wireErrors(page2, errors2);
  await page2.goto(URL, { waitUntil: 'domcontentloaded' });
  await page2.waitForSelector('.intro');
  const shownAt = Date.now();
  await sleep(1000);
  await page2.screenshot({ path: `${out}/qa-intro-mid.png` });
  await page2.waitForSelector('.intro', { state: 'detached', timeout: 7000 });
  const autoMs = Date.now() - shownAt;
  check('First intro auto-finishes on schedule (dock + curtain)', autoMs > 3000 && autoMs < 4600, `${autoMs}ms after mount`);
  await sleep(160);
  const autoRise = await page2.evaluate(() => ({
    ariaHidden: document.querySelector('.site').hasAttribute('aria-hidden'),
    inert: document.querySelector('.site').hasAttribute('inert'),
    body: document.body.className,
    rising: document.querySelector('[data-rise-scope="home"]').classList.contains('is-rising'),
    heroAnim: getComputedStyle(document.querySelector('#home-title .rise-char')).animationName,
  }));
  check('Auto finish leaves site interactive and triggers hero rise', !autoRise.inert && !autoRise.ariaHidden && autoRise.body === '' && autoRise.rising && autoRise.heroAnim === 'rise-char', JSON.stringify(autoRise));
  await sleep(3300);
  check('Auto-first hero rise cleans up', !(await page2.evaluate(() => document.querySelector('[data-rise-scope="home"]').classList.contains('is-rising'))));

  // scroll into About, then Home -> replay
  const tops = await page2.evaluate(() => {
    const o = {};
    for (const sec of document.querySelectorAll('main section')) o[sec.id] = Math.round(sec.getBoundingClientRect().top + scrollY);
    return o;
  });
  await page2.evaluate((y) => window.scrollTo(0, y), tops.about + 40);
  await sleep(350);
  const clickedAt = Date.now();
  await page2.locator('.nav-pill__link[href="#home"]').click();
  await page2.waitForSelector('.intro--replay');
  const replayStart = await page2.evaluate(() => ({
    mode: document.querySelector('.intro').className,
    body: document.body.className,
    inert: document.querySelector('.site').hasAttribute('inert'),
    y: Math.round(scrollY),
    hash: location.hash,
    brandOpacity: getComputedStyle(document.querySelector('.site-header__brand-img')).opacity,
  }));
  check('Home click restarts intro in replay mode (hash cleared, top of page)', replayStart.mode.includes('intro--replay') && replayStart.body.includes('is-locked') && replayStart.inert && replayStart.y === 0 && replayStart.hash === '', JSON.stringify(replayStart));
  check('Header brand is hidden while the intro is active', replayStart.brandOpacity === '0', replayStart.brandOpacity);
  await sleep(1050);
  await page2.screenshot({ path: `${out}/qa-replay-mid.png` });
  await page2.waitForSelector('.intro', { state: 'detached', timeout: 5000 });
  const replayMs = Date.now() - clickedAt;
  check('Replay intro finishes faster than first run', replayMs > 2450 && replayMs < 3900, `${replayMs}ms`);
  await sleep(180);
  const replayAfter = await page2.evaluate(() => ({
    rising: document.querySelector('[data-rise-scope="home"]').classList.contains('is-rising'),
    heroAnim: getComputedStyle(document.querySelector('#home-title .rise-char')).animationName,
    body: document.body.className,
    brandOpacity: getComputedStyle(document.querySelector('.site-header__brand-img')).opacity,
  }));
  check('Replay exit retriggers hero rise and reveals brand', replayAfter.rising && replayAfter.heroAnim === 'rise-char' && replayAfter.body === '' && replayAfter.brandOpacity === '1', JSON.stringify(replayAfter));
  await sleep(3100);

  // brand click at scrolled position
  await page2.evaluate(() => window.scrollTo(0, document.querySelector('#certifications').getBoundingClientRect().top + window.scrollY + 30));
  await sleep(300);
  await page2.locator('.site-header__brand').click();
  await page2.waitForSelector('.intro--replay');
  const brandReplay = await page2.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
  check('Header logo triggers the same replay from deep in the page', brandReplay.y === 0 && brandReplay.hash === '', JSON.stringify(brandReplay));
  await page2.waitForSelector('.intro', { state: 'detached', timeout: 5000 });
  check('No errors during natural intro / replay', errors2.length === 0, errors2.join(' | '));
  await page2.close();

  // ---- Deep links with intro ----
  const page3 = await ctx.newPage();
  const errors3 = [];
  wireErrors(page3, errors3);
  await page3.goto(`${URL}#products`, { waitUntil: 'domcontentloaded' });
  await page3.waitForSelector('.intro');
  await sleep(250);
  const deepBefore = await page3.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash, locked: document.body.classList.contains('is-locked') }));
  check('Deep link keeps page at top during intro with scroll locked', deepBefore.y === 0 && deepBefore.locked && deepBefore.hash === '#products', JSON.stringify(deepBefore));
  await page3.keyboard.press('Escape');
  await page3.waitForSelector('.intro', { state: 'detached', timeout: 1500 });
  await sleep(250);
  const deepAfter = await page3.evaluate(() => {
    const el = document.querySelector('#products');
    const r = el.getBoundingClientRect();
    return {
      delta: Math.round(r.top),
      y: Math.round(scrollY),
      hash: location.hash,
      active: document.querySelector('.nav-pill__link.is-active')?.getAttribute('href'),
      rising: document.querySelector('[data-rise-scope="products"]').classList.contains('is-rising'),
      anim: getComputedStyle(document.querySelector('#products-title .rise-char')).animationName,
    };
  });
  check('Skipping intro honours deep link to Products and rises its headline', Math.abs(deepAfter.delta) <= 2 && deepAfter.hash === '#products' && deepAfter.active === '#products' && deepAfter.rising && deepAfter.anim === 'rise-char', JSON.stringify(deepAfter));

  const page4 = await ctx.newPage();
  const errors4 = [];
  wireErrors(page4, errors4);
  await page4.goto(`${URL}#contact`, { waitUntil: 'domcontentloaded' });
  await page4.waitForSelector('.intro');
  await page4.waitForSelector('.intro', { state: 'detached', timeout: 7000 });
  await sleep(550);
  const autoDeep = await page4.evaluate(() => {
    const r = document.querySelector('#contact').getBoundingClientRect();
    return {
      delta: Math.round(r.top),
      hash: location.hash,
      active: document.querySelector('.nav-pill__link.is-active')?.getAttribute('href'),
      rising: document.querySelector('[data-rise-scope="contact"]').classList.contains('is-rising'),
      theme: document.querySelector('.site-header').dataset.theme,
    };
  });
  check('Auto-finished intro lands on deep link and rises Contact', Math.abs(autoDeep.delta) <= 2 && autoDeep.hash === '#contact' && autoDeep.active === '#contact' && autoDeep.rising && autoDeep.theme === 'light', JSON.stringify(autoDeep));
  check('No errors on deep-link pages', errors3.length === 0 && errors4.length === 0, [...errors3, ...errors4].join(' | '));
  await page3.close();
  await page4.close();
  await ctx.close();
}

// ============================================================================
// 2. Reduced motion: no intro, no curtain, no rising animation
// ============================================================================
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  wireErrors(page, errors);
  await page.goto(`${URL}#about`, { waitUntil: 'networkidle' });
  await sleep(350);
  const top = await page.evaluate(() => ({
    intro: document.querySelectorAll('.intro').length,
    inert: document.querySelector('.site').hasAttribute('inert'),
    body: document.body.className,
    delta: Math.round(document.querySelector('#about').getBoundingClientRect().top),
    hash: location.hash,
    rise: document.querySelector('[data-rise-scope="about"]').classList.contains('is-rising'),
    anim: getComputedStyle(document.querySelector('#about-title .rise-char')).animationName,
    curtain: document.querySelectorAll('.page-curtain').length,
  }));
  check('Reduced motion skips intro entirely', top.intro === 0 && !top.inert && top.body === '');
  check('Reduced motion jumps straight to deep link with no animation', Math.abs(top.delta) <= 2 && top.hash === '#about' && !top.rise && top.anim === 'none' && top.curtain === 0, JSON.stringify(top));
  await page.locator('.nav-pill__link[href="#products"]').click();
  await sleep(120);
  const navReduced = await page.evaluate(() => ({
    delta: Math.round(document.querySelector('#products').getBoundingClientRect().top),
    hash: location.hash,
    active: document.querySelector('.nav-pill__link.is-active')?.getAttribute('href'),
    rise: document.querySelector('[data-rise-scope="products"]').classList.contains('is-rising'),
    curtain: document.querySelectorAll('.page-curtain').length,
    locked: document.body.classList.contains('is-locked'),
  }));
  check('Reduced-motion nav jumps immediately without curtain', Math.abs(navReduced.delta) <= 2 && navReduced.hash === '#products' && navReduced.active === '#products' && !navReduced.rise && navReduced.curtain === 0 && !navReduced.locked, JSON.stringify(navReduced));
  await page.locator('.nav-pill__link[href="#home"]').click();
  await sleep(160);
  const homeReduced = await page.evaluate(() => ({
    y: Math.round(scrollY),
    intro: document.querySelectorAll('.intro').length,
    active: document.querySelector('.nav-pill__link.is-active')?.getAttribute('href'),
    hash: location.hash,
  }));
  check('Reduced-motion Home click scrolls to top without replay intro', homeReduced.y === 0 && homeReduced.intro === 0 && homeReduced.active === '#home' && homeReduced.hash === '', JSON.stringify(homeReduced));
  // drawer under reduced motion
  await page.setViewportSize({ width: 390, height: 844 });
  await sleep(150);
  await page.locator('.nav-toggle').click();
  await sleep(80);
  const drawerReduced = await page.evaluate(() => {
    const drawer = document.querySelector('.mobile-drawer');
    const link = drawer.querySelector('.drawer__link');
    return {
      open: drawer.classList.contains('is-open'),
      opacity: getComputedStyle(drawer).opacity,
      linkAnim: getComputedStyle(drawer.querySelector('.drawer__item')).animationName,
      linkOpacity: getComputedStyle(drawer.querySelector('.drawer__item')).opacity,
    };
  });
  check('Reduced-motion drawer opens fully without staggered animation', drawerReduced.open && drawerReduced.opacity === '1' && drawerReduced.linkOpacity === '1', JSON.stringify(drawerReduced));
  check('No errors in reduced-motion flow', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('\n=== PART 1 SUMMARY ===');
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
for (const f of failed) console.log('FAILED:', f.name, '—', f.detail);
await browser.close();
if (failed.length) process.exitCode = 1;

