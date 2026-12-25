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

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

await page.goto(URL, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.intro');
await sleep(160);
await page.locator('.intro__skip').click();
await page.waitForSelector('.intro', { state: 'detached', timeout: 1500 });
await sleep(3300);

// ============================================================================
// Header glass pill geometry + themes
// ============================================================================
const header = await page.evaluate(() => {
  const headerEl = document.querySelector('.site-header');
  const pill = document.querySelector('.nav-pill');
  const brandLink = document.querySelector('.site-header__brand');
  const brandImg = document.querySelector('.site-header__brand-img');
  const cs = getComputedStyle(pill);
  const r = pill.getBoundingClientRect();
  const hr = headerEl.getBoundingClientRect();
  const br = brandImg.getBoundingClientRect();
  return {
    theme: headerEl.dataset.theme,
    position: cs.position,
    top: cs.top,
    left: cs.left,
    transform: cs.transform,
    radius: cs.borderTopLeftRadius,
    backdrop: cs.backdropFilter || cs.webkitBackdropFilter,
    bg: cs.backgroundColor,
    border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
    shadow: cs.boxShadow,
    color: cs.color,
    pillRect: { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height },
    centerX: r.left + r.width / 2,
    headerWidth: hr.width,
    headerLeft: hr.left,
    rightEdgeGap: hr.right - r.right,
    headerLinkTop: headerEl.style.top,
    brandFilter: getComputedStyle(brandImg).filter,
    brandBg: getComputedStyle(brandLink).backgroundColor,
    brandRect: { l: br.left, r: br.right, t: br.top, b: br.bottom },
    headerZ: getComputedStyle(headerEl).zIndex,
  };
});
check('Header is fixed at top: 2rem', header.position === 'fixed' && header.top === '32px', `${header.position} top ${header.top}`);
check('Nav pill is centered via left 50% + translateX(-50%)', Math.abs(parseFloat(header.left) - header.headerWidth / 2) <= 1 && /^matrix\(1, 0, 0, 1, -/.test(header.transform) && Math.abs(header.centerX - header.headerWidth / 2) <= 1, `left ${header.left}; center ${header.centerX.toFixed(1)} vs ${(header.headerWidth / 2).toFixed(1)}; transform ${header.transform}`);
check('Nav pill has 30px radius, 10px backdrop blur, soft shadow', header.radius === '30px' && header.backdrop === 'blur(10px)' && header.shadow !== 'none', `${header.radius} / ${header.backdrop}`);
check('Dark hero glass uses rgba(18,19,19,0.45) + cotton hairline', header.theme === 'dark' && header.bg === 'rgba(18, 19, 19, 0.45)' && header.border === '1px solid rgba(247, 244, 238, 0.25)' && header.color === 'rgb(247, 244, 238)', `${header.bg} | ${header.border}`);
check('Dark header brand is undyed white logo with no plate', header.brandFilter === 'drop-shadow(rgba(18, 19, 19, 0.55) 0px 1px 6px)' || (header.brandFilter.includes('drop-shadow') && !header.brandFilter.includes('brightness')), header.brandFilter);
check('Brand sits at the content gutter, clear of the pill', header.brandRect.l >= 63 && header.brandRect.r < header.pillRect.l - 200, `brand ${header.brandRect.l}-${header.brandRect.r}, pill ${header.pillRect.l.toFixed(1)}-${header.pillRect.r.toFixed(1)}`);

const tops = await page.evaluate(() => {
  const o = {};
  for (const sec of document.querySelectorAll('main section')) o[sec.id] = Math.round(sec.getBoundingClientRect().top + scrollY);
  o.total = document.documentElement.scrollHeight;
  return o;
});

// ============================================================================
// Theme switching across the header probe
// ============================================================================
await page.evaluate((y) => window.scrollTo(0, y), tops.about - 70);
await sleep(180);
const justBefore = await page.evaluate(() => ({ theme: document.querySelector('.site-header').dataset.theme, y: Math.round(scrollY) }));
check('Header stays dark while the pill sits over the hero', justBefore.theme === 'dark', JSON.stringify(justBefore));
await page.evaluate((y) => window.scrollTo(0, y), tops.about - 45);
await sleep(620);
const justAfter = await page.evaluate(() => {
  const headerEl = document.querySelector('.site-header');
  const pill = document.querySelector('.nav-pill');
  const cs = getComputedStyle(pill);
  const img = document.querySelector('.site-header__brand-img');
  return {
    theme: headerEl.dataset.theme,
    bg: cs.backgroundColor,
    borderColor: cs.borderTopColor,
    color: cs.color,
    brandFilter: getComputedStyle(img).filter,
    brandOpacity: getComputedStyle(img).opacity,
  };
});
check('Header adapts to cotton glass over light sections', justAfter.theme === 'light' && justAfter.bg === 'rgba(247, 244, 238, 0.88)' && justAfter.borderColor === 'rgba(18, 19, 19, 0.16)' && justAfter.color === 'rgb(18, 19, 19)', JSON.stringify({ ...justAfter, brandFilter: undefined }));
check('Light header brand inverts via brightness(0) with cotton halo', justAfter.brandFilter.includes('brightness(0)') && justAfter.brandFilter.includes('drop-shadow'), justAfter.brandFilter);

// ============================================================================
// Letter-roll nav hover + focus
// ============================================================================
await page.mouse.move(10, 420);
await sleep(700);
const rollInfo = await page.evaluate(() => {
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  const chars = [...link.querySelectorAll('.roll__char')];
  const roll = link.querySelector('.roll');
  const sr = link.querySelector('.sr-only');
  const faces = chars.map((c) => [...c.querySelectorAll('.roll__face')]);
  return {
    chars: chars.length,
    top: chars.map((c) => c.querySelectorAll('.roll__face')[0].textContent).join(''),
    bottom: chars.map((c) => c.querySelectorAll('.roll__face')[1].textContent).join(''),
    sr: sr?.textContent,
    srClass: sr?.className,
    rollHidden: roll?.getAttribute('aria-hidden'),
    rollOverflow: getComputedStyle(roll).overflow,
    delays: faces.map((f) => getComputedStyle(f[0]).transitionDelay),
    durations: faces.map((f) => getComputedStyle(f[0]).transitionDuration),
    topColor: getComputedStyle(faces[0][0]).color,
    bottomColor: getComputedStyle(faces[0][1]).color,
    linkAria: link.getAttribute('aria-label'),
    activeAttr: link.getAttribute('aria-current'),
  };
});
check('Nav link exposes one sr-only label while visual roll is aria-hidden', rollInfo.sr === 'Products' && /sr-only/.test(rollInfo.srClass) && rollInfo.rollHidden === 'true' && rollInfo.linkAria === null, `${rollInfo.sr} | ${rollInfo.rollHidden}`);
check('Roll splits Products into 8 dual-face characters with 28ms stagger', rollInfo.chars === 8 && rollInfo.top === 'Products' && rollInfo.bottom === 'Products' && rollInfo.delays.every((d, i) => Math.abs(parseFloat(d) - i * 0.028) < 0.0011), rollInfo.delays.join(', '));
check('Rolling letters land on Terracotta', rollInfo.bottomColor === 'rgb(168, 84, 52)', rollInfo.bottomColor);

await page.hover('.nav-pill__link[href="#products"]');
await sleep(95);
const midRoll = await page.evaluate(() => {
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  const chars = [...link.querySelectorAll('.roll__char')];
  const y = (c, idx) => {
    const t = getComputedStyle(c.querySelectorAll('.roll__face')[idx]).transform;
    if (t === 'none') return 0;
    return parseFloat(t.split(',')[5]);
  };
  const charHeight = chars[0].getBoundingClientRect().height;
  return { ys: chars.map((c) => y(c, 0)), charHeight };
});
const firstMoved = midRoll.ys[0];
const lastMoved = midRoll.ys[midRoll.ys.length - 1];
check('Hover roll starts on the first character before the last (staggered)', firstMoved < -0.5 && Math.abs(lastMoved) < Math.abs(firstMoved), `first ${firstMoved.toFixed(2)}, last ${lastMoved.toFixed(2)} at ~95ms`);
await sleep(720);
const fullRoll = await page.evaluate(() => {
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  const chars = [...link.querySelectorAll('.roll__char')];
  const t = getComputedStyle(chars[0].querySelectorAll('.roll__face')[0]).transform;
  const h = chars[0].getBoundingClientRect().height;
  return { t, h, y: t === 'none' ? 0 : parseFloat(t.split(',')[5]) };
});
check('Hover completes a full one-line roll upward', Math.abs(fullRoll.y + fullRoll.h) < 0.8, `translateY ${fullRoll.y.toFixed(2)} on ${fullRoll.h.toFixed(2)}px line`);
await page.screenshot({ path: `${out}/qa-nav-hover.png`, clip: { x: header.pillRect.l - 20, y: 20, width: header.pillRect.w + 40, height: 90 } });
await page.mouse.move(10, 420);
await sleep(780);
const restRoll = await page.evaluate(() => {
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  const chars = [...link.querySelectorAll('.roll__char')];
  return chars.map((c) => getComputedStyle(c.querySelectorAll('.roll__face')[0]).transform);
});
check('Hover-out rolls every character back to rest', restRoll.every((t) => t === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(t)), restRoll[0]);

// keyboard focus-visible roll
await page.evaluate(() => document.activeElement?.blur());
const tabTrace = [];
for (let i = 0; i < 9; i += 1) {
  await page.keyboard.press('Tab');
  const trace = await page.evaluate(() => `${document.activeElement?.tagName}:${document.activeElement?.getAttribute('href') || document.activeElement?.getAttribute('class')?.slice(0, 24)}:${document.activeElement?.classList.contains('nav-pill__link') ? 'pill' : 'other'}`);
  tabTrace.push(trace);
  if (trace.endsWith(':pill') && trace.includes('#products')) break;
}
const focusRoll = await page.evaluate(() => {
  const el = document.activeElement;
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  return {
    isProducts: el === link,
    focusVisible: el?.matches(':focus-visible'),
    outline: el ? getComputedStyle(el).outlineStyle : null,
    trace: null,
  };
});
await sleep(760);
const focusRollMoved = await page.evaluate(() => {
  const link = document.querySelector('.nav-pill__link[href="#products"]');
  const c = link.querySelector('.roll__char');
  const t = getComputedStyle(c.querySelectorAll('.roll__face')[0]).transform;
  return { t, y: t === 'none' ? 0 : parseFloat(t.split(',')[5]), h: c.getBoundingClientRect().height };
});
check('Keyboard focus reaches nav links and triggers the same letter roll', focusRoll.isProducts && focusRoll.focusVisible && focusRoll.outline !== 'none' && Math.abs(focusRollMoved.y + focusRollMoved.h) < 0.8, `${tabTrace.join(' > ')} | y ${focusRollMoved.y.toFixed(2)} / h ${focusRollMoved.h.toFixed(2)}`);
await page.evaluate(() => document.activeElement?.blur());
await page.mouse.move(10, 420);

// active underline style
const activeLine = await page.evaluate(() => {
  const a = document.querySelector('.nav-pill__link.is-active');
  const after = getComputedStyle(a, '::after');
  return { href: a.getAttribute('href'), aria: a.getAttribute('aria-current'), width: after.width, bg: after.backgroundColor, height: after.height };
});
check('Active nav link has aria-current and a Terracotta underline', activeLine.href === '#about' && activeLine.aria === 'location' && parseFloat(activeLine.width) > 20 && activeLine.bg === 'rgb(168, 84, 52)', JSON.stringify(activeLine));

// ============================================================================
// Active section + theme mapping while scrolling
// ============================================================================
const mapping = [];
const cases = [
  ['home', 0, 'home', 'dark'],
  ['about', tops.about + 100, 'about', 'light'],
  ['products', tops.products + 100, 'products', 'light'],
  ['infrastructure', tops.infrastructure + 100, 'infrastructure', 'dark'],
  ['certifications', tops.certifications + 50, null, 'light'],
  ['sustainability', tops.sustainability + 120, null, 'light'],
  ['contact', tops.contact + 50, 'contact', 'light'],
  ['bottom', 999999, 'contact', 'light'],
];
for (const [label, y, expectedActive, expectedTheme] of cases) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await sleep(170);
  const m = await page.evaluate(() => {
    const active = [...document.querySelectorAll('.nav-pill__link.is-active')].map((a) => a.getAttribute('href'));
    return { y: Math.round(scrollY), active, theme: document.querySelector('.site-header').dataset.theme };
  });
  mapping.push({ label, ...m });
  const activeOk = expectedActive === null ? m.active.length === 0 : m.active.length === 1 && m.active[0] === `#${expectedActive}`;
  check(`Scroll state ${label} → active ${expectedActive ?? 'none'}, theme ${expectedTheme}`, activeOk && m.theme === expectedTheme, JSON.stringify(m));
}

// ============================================================================
// Curtain navigation to Products: timeline + reveal + hash
// ============================================================================
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(250);
await page.mouse.move(10, 500);
const t0 = Date.now();
await page.evaluate(() => document.querySelector('.nav-pill__link[href="#products"]').click());
const clickReturned = Date.now() - t0;
const samples = [];
while (Date.now() - t0 < 1420) {
  const s = await page.evaluate(() => {
    const curtain = document.querySelector('.page-curtain');
    const sheet = curtain?.querySelector('.page-curtain__sheet');
    let full = false;
    let rect = null;
    if (sheet) {
      const r = sheet.getBoundingClientRect();
      rect = { l: +r.left.toFixed(1), r: +r.right.toFixed(1) };
      full = r.left <= 0.5 && r.right >= document.querySelector('.site-header').getBoundingClientRect().width - 0.5;
    }
    const selvedge = sheet?.querySelector('.page-curtain__selvedge');
    return {
      y: Math.round(scrollY),
      curtain: !!curtain,
      full,
      rect,
      selvedge: selvedge ? getComputedStyle(selvedge).backgroundColor : null,
      locked: document.body.classList.contains('is-locked'),
      hash: location.hash,
      active: [...document.querySelectorAll('.nav-pill__link.is-active')].map((a) => a.getAttribute('href')),
      rise: document.querySelector('[data-rise-scope="products"]').classList.contains('is-rising'),
      anim: getComputedStyle(document.querySelector('#products-title .rise-char')).animationName,
      theme: document.querySelector('.site-header').dataset.theme,
    };
  });
  samples.push({ t: Date.now() - t0, ...s });
  await sleep(18);
}
const jumpIndex = samples.findIndex((s) => s.y > 200);
const jumpSample = samples[jumpIndex];
const preJump = samples[Math.max(0, jumpIndex - 1)];
check('Curtain appears immediately and locks scroll', samples[0].curtain && samples[0].locked && samples.slice(0, 6).some((s) => s.curtain), `first sample t=${samples[0].t}, curtain=${samples[0].curtain}`);
check('Linen curtain uses warm sheet with Terracotta selvedge', samples.some((s) => s.curtain && s.selvedge === 'rgb(168, 84, 52)'), `selvedge ${samples.find((s) => s.selvedge)?.selvedge}`);
check('Viewport jumps only while the sheet fully covers it (window ~386-534ms)', jumpSample && jumpSample.t > 360 && jumpSample.t < 600 && jumpSample.full && jumpSample.curtain, jumpSample ? `jump at t=${jumpSample.t}ms, sheet ${JSON.stringify(jumpSample.rect)}, covered=${jumpSample.full}` : 'no jump found');
check('Jump lands on Products section top', jumpSample && Math.abs(jumpSample.y - tops.products) <= 2, jumpSample ? `${jumpSample.y} vs ${tops.products}` : '');
check('Hash and active link update at the hidden jump', jumpSample && jumpSample.hash === '#products' && jumpSample.active.includes('#products'), jumpSample ? `${jumpSample.hash} / ${jumpSample.active.join(',')}` : '');
check('Destination headline rises as the curtain leaves', jumpSample && jumpSample.rise && jumpSample.anim === 'rise-char', jumpSample ? `${jumpSample.rise} / ${jumpSample.anim}` : '');
check('Curtain is gone by ~960ms and scroll unlocks', samples.some((s) => s.t > 900 && s.t < 1150 && !s.curtain && !s.locked), `click returned ${clickReturned}ms; ` + (() => { const s = samples.find((x) => x.t > 990 && !x.curtain); return s ? `t=${s.t}ms first sample after curtain gone` : 'curtain still present in all later samples'; })());
const final = samples[samples.length - 1];
check('After navigation: Products active, hash set, page unlocked', final.active.length === 1 && final.active[0] === '#products' && final.hash === '#products' && !final.curtain && !final.locked && Math.abs(final.y - tops.products) <= 2, JSON.stringify({ y: final.y, hash: final.hash, active: final.active, locked: final.locked }));

await sleep(380);
const riseDetail = await page.evaluate(() => {
  const title = document.querySelector('#products-title');
  const chars = [...title.querySelectorAll('.rise-char')];
  const c0 = getComputedStyle(chars[0]);
  const c3 = getComputedStyle(chars[3]);
  const meta = document.querySelector('[data-rise-scope="products"] .rise-meta');
  return {
    sr: title.querySelector('.sr-only').textContent,
    count: chars.length,
    delay0: c0.animationDelay,
    delay3: c3.animationDelay,
    name: c0.animationName,
    metaName: meta ? getComputedStyle(meta).animationName : null,
    metaDelay: meta ? getComputedStyle(meta).animationDelay : null,
  };
});
check('Products headline splits letters with 22ms rise and accessible sr-only text', riseDetail.sr === 'Explore Our Exquisite Collection of Home Textiles' && riseDetail.count > 30 && Math.abs(parseFloat(riseDetail.delay0)) < 0.001 && Math.abs(parseFloat(riseDetail.delay3) - 0.066) < 0.002 && riseDetail.name === 'rise-char', JSON.stringify(riseDetail));
check('Products eyebrow uses delayed meta rise', riseDetail.metaName === 'rise-meta' && parseFloat(riseDetail.metaDelay) > 0.1, `${riseDetail.metaName} @ ${riseDetail.metaDelay}`);
await sleep(2850);
const settled = await page.evaluate(() => ({
  rising: document.querySelector('[data-rise-scope="products"]').classList.contains('is-rising'),
  opacity: getComputedStyle(document.querySelector('#products-title .rise-char')).opacity,
  transform: getComputedStyle(document.querySelector('#products-title .rise-char')).transform,
}));
check('Rise animation class is cleaned up after ~2.8s', !settled.rising && settled.opacity === '1' && settled.transform === 'none', JSON.stringify(settled));

// ============================================================================
// Rapid double navigation is ignored while the curtain is running
// ============================================================================
await page.evaluate(() => {
  document.querySelector('.nav-pill__link[href="#about"]').click();
  setTimeout(() => document.querySelector('.nav-pill__link[href="#infrastructure"]').click(), 70);
});
await sleep(1250);
const dbl = await page.evaluate(() => ({
  y: Math.round(scrollY),
  hash: location.hash,
  active: [...document.querySelectorAll('.nav-pill__link.is-active')].map((a) => a.getAttribute('href')),
  locked: document.body.classList.contains('is-locked'),
  curtain: !!document.querySelector('.page-curtain'),
  delta: Math.round(document.querySelector('#about').getBoundingClientRect().top),
}));
check('Second nav click during curtain is ignored (single jump to About)', Math.abs(dbl.delta) <= 2 && dbl.hash === '#about' && dbl.active.length === 1 && dbl.active[0] === '#about' && !dbl.locked && !dbl.curtain, JSON.stringify(dbl));

// ============================================================================
// Footer quick link → certifications; then nav → contact
// ============================================================================
await page.locator('.footer__links a[href="#certifications"]').click();
await sleep(1160);
const certNav = await page.evaluate(() => {
  const c = document.querySelector('#certifications');
  return {
    delta: Math.round(c.getBoundingClientRect().top),
    hash: location.hash,
    active: [...document.querySelectorAll('.nav-pill__link.is-active')].map((a) => a.getAttribute('href')),
    rising: c.classList.contains('is-rising'),
    anim: getComputedStyle(document.querySelector('#certs-title .rise-char')).animationName,
    theme: document.querySelector('.site-header').dataset.theme,
    sr: document.querySelector('#certs-title .sr-only').textContent,
    locked: document.body.classList.contains('is-locked'),
  };
});
check('Footer quick link curtains to Certifications with no nav link active', Math.abs(certNav.delta) <= 2 && certNav.hash === '#certifications' && certNav.active.length === 0 && certNav.rising && certNav.anim === 'rise-char' && certNav.theme === 'light' && !certNav.locked, JSON.stringify(certNav));
check('Certifications headline text is complete for assistive tech', certNav.sr === 'Certifications', certNav.sr);

await page.locator('.nav-pill__link[href="#contact"]').click();
await sleep(1150);
const contactNav = await page.evaluate(() => {
  const c = document.querySelector('#contact');
  return {
    delta: Math.round(c.getBoundingClientRect().top),
    hash: location.hash,
    active: [...document.querySelectorAll('.nav-pill__link.is-active')].map((a) => a.getAttribute('href')),
    rising: c.classList.contains('is-rising'),
    anim: getComputedStyle(document.querySelector('#contact-title .rise-char')).animationName,
    theme: document.querySelector('.site-header').dataset.theme,
    locked: document.body.classList.contains('is-locked'),
  };
});
check('Header nav Contact curtains to the contact section', Math.abs(contactNav.delta) <= 2 && contactNav.hash === '#contact' && contactNav.active.includes('#contact') && contactNav.rising && contactNav.anim === 'rise-char' && contactNav.theme === 'light' && !contactNav.locked, JSON.stringify(contactNav));

await sleep(2900);
const tail = await page.evaluate(() => ({
  risingAny: document.querySelectorAll('.is-rising').length,
  locked: document.body.classList.contains('is-locked'),
  curtains: document.querySelectorAll('.page-curtain').length,
}));
check('No rise classes, lock classes or curtains linger at the end', tail.risingAny === 0 && !tail.locked && tail.curtains === 0, JSON.stringify(tail));
check('No console or page errors during header/nav tests', errors.length === 0, errors.join(' | '));

console.log('\n=== PART 2 SUMMARY ===');
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
for (const f of failed) console.log('FAILED:', f.name, '—', f.detail);
await browser.close();
if (failed.length) process.exitCode = 1;


