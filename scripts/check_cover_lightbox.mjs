// SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
// SPDX-License-Identifier: Apache-2.0
// Browser verification for CF-01 cover lightbox, localized alt/figcaption, focus return,
// progressive enhancement (no-JS), touch targets, and .journal-body pre light-mode contrast.
// Usage: PLAYWRIGHT_CORE_DIR=<dir> node scripts/check_cover_lightbox.mjs <public-dir> [--screenshots <dir>]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(path.join(process.env.PLAYWRIGHT_CORE_DIR || process.cwd(), '/'));
const { chromium } = require('playwright-core');

const args = process.argv.slice(2);
const root = args[0];
if (!root) {
  console.error('Usage: node scripts/check_cover_lightbox.mjs <public-dir> [--screenshots <dir>]');
  process.exit(2);
}
let shotDir = '';
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--screenshots' && args[i + 1]) shotDir = args[++i];
}
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

const manifestPath = path.resolve(root, '..', 'src', 'content', 'journal', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const covered = manifest.issues.filter(i => i.cover);
if (!covered.length) {
  console.error('No covered issues found in manifest.json');
  process.exit(2);
}
const primaryIssue = covered[0];
const LOCALES = ['en', 'ru', 'zh-Hans'];

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function parseRgb(str) {
  const m = String(str).match(/rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/);
  return m ? [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255] : null;
}
function luminance([r, g, b]) {
  const ch = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}
function contrast(fgStr, bgStr) {
  const fg = parseRgb(fgStr), bg = parseRgb(bgStr);
  if (!fg || !bg) return 0;
  const l1 = luminance(fg), l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

async function installRoute(ctx) {
  await ctx.route('**/*', async r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'contract.place') return r.abort();
    let f = path.join(root, decodeURIComponent(u.pathname));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'not found' });
    r.fulfill({
      status: 200,
      contentType: TYPES[path.extname(f)] || 'application/octet-stream',
      body: fs.readFileSync(f),
    });
  });
}

async function dismissConsent(pg) {
  const nb = pg.getByRole('button', { name: /Necessary only|Только необходимые|仅必要/ });
  if (await nb.count()) {
    await nb.first().click();
    await pg.waitForTimeout(80);
  }
}

const failures = [];
const records = [];
function record(ok, name, details) {
  records.push({ ok, name, ...details });
  if (!ok) failures.push({ name, ...details });
}

const browser = await chromium.launch();

try {
  // 1. Journal list lightbox, localized alt/caption, zoom, keyboard, backdrop guard, focus return across en/ru/zh-Hans
  for (const locale of LOCALES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' });
    await installRoute(ctx);
    const pg = await ctx.newPage();
    const route = `/${locale}/journal/`;
    await pg.goto('https://contract.place' + route, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);

    // Check consent banner aria-modal="false" and .button-quiet border contrast BEFORE dismissing
    const consentCheck = await pg.evaluate(() => {
      const b = document.querySelector('.consent-banner');
      const q = document.querySelector('.consent-banner .button-quiet');
      const csB = b ? getComputedStyle(b) : null;
      const csQ = q ? getComputedStyle(q) : null;
      return {
        exists: !!b,
        ariaModal: b?.getAttribute('aria-modal') ?? null,
        qBorder: csQ?.borderTopColor ?? null,
        bBg: csB?.backgroundColor ?? null,
      };
    });
    const qBorderRatio = consentCheck.exists ? contrast(consentCheck.qBorder, consentCheck.bBg) : 0;
    record(
      consentCheck.exists && consentCheck.ariaModal === 'false' && qBorderRatio >= 3.0,
      `consent-banner-${locale}`,
      { ...consentCheck, qBorderRatio: Math.round(qBorderRatio * 100) / 100 },
    );

    await dismissConsent(pg);

    if (shotDir) {
      await pg.screenshot({ path: path.join(shotDir, `${locale}-journal-1280-light.png`) });
    }

    // Verify all covered thumbnails carry localized alt and aria-label
    const expectedAlt = primaryIssue.image_alt[locale];
    const thumbSel = `a.journal-thumb[href="/assets/${primaryIssue.cover}"]`;
    const thumbMeta = await pg.evaluate((sel) => {
      const a = document.querySelector(sel);
      const img = a?.querySelector('img');
      const brand = document.querySelector('.header-inner .brand-v2');
      const br = brand ? brand.getBoundingClientRect() : { width: 0, height: 0 };
      return {
        found: !!a,
        href: a?.getAttribute('href') ?? null,
        ariaLabel: a?.getAttribute('aria-label') ?? '',
        imgAlt: img?.getAttribute('alt') ?? '',
        brandW: Math.round(br.width),
        brandH: Math.round(br.height),
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    }, thumbSel);
    record(
      thumbMeta.found &&
        thumbMeta.imgAlt === expectedAlt &&
        thumbMeta.ariaLabel.includes(expectedAlt) &&
        thumbMeta.brandW >= 44 &&
        thumbMeta.brandH >= 44 &&
        !thumbMeta.overflowX,
      `journal-list-thumb-and-brand-${locale}`,
      { expectedAlt, ...thumbMeta },
    );

    // Click thumbnail -> open lightbox
    const thumb = pg.locator(thumbSel).first();
    await thumb.click();
    await pg.waitForTimeout(150);

    const openState = await pg.evaluate(() => {
      const d = document.querySelector('#cover-lightbox');
      const img = d?.querySelector('.lightbox-img');
      const head = d?.querySelector('.lightbox-chrome');
      const title = d?.querySelector('#lightbox-title');
      const foot = d?.querySelector('.lightbox-footer');
      const cap = d?.querySelector('#lightbox-caption');
      const closeBtn = d?.querySelector('.lightbox-close');
      const stage = d?.querySelector('.lightbox-stage');
      const inlineStyles = d ? [...d.querySelectorAll('[style]')].length + (d.hasAttribute('style') ? 1 : 0) : -1;
      return {
        dialogExists: !!d,
        open: !!d?.open,
        imgSrc: img?.getAttribute('src') ?? '',
        imgNaturalWidth: img?.naturalWidth ?? 0,
        caption: cap?.textContent ?? '',
        zoom: stage?.getAttribute('data-zoom') ?? '',
        activeIsClose: !!closeBtn && document.activeElement === closeBtn,
        inlineStyles,
        titleColor: title ? getComputedStyle(title).color : '',
        headBg: head ? getComputedStyle(head).backgroundColor : '',
        capColor: cap ? getComputedStyle(cap).color : '',
        footBg: foot ? getComputedStyle(foot).backgroundColor : '',
      };
    });
    const titleContrast = contrast(openState.titleColor, openState.headBg);
    const capContrast = contrast(openState.capColor, openState.footBg);
    record(
      openState.dialogExists &&
        openState.open &&
        openState.imgSrc.endsWith(primaryIssue.cover) &&
        openState.imgNaturalWidth > 0 &&
        openState.caption.includes(expectedAlt) &&
        openState.zoom === '1' &&
        openState.activeIsClose &&
        openState.inlineStyles === 0 &&
        titleContrast >= 4.5 &&
        capContrast >= 4.5,
      `journal-list-lightbox-open-${locale}`,
      {
        ...openState,
        titleContrast: Math.round(titleContrast * 100) / 100,
        capContrast: Math.round(capContrast * 100) / 100,
      },
    );

    if (shotDir && locale === 'en') {
      await pg.screenshot({ path: path.join(shotDir, 'lightbox-1280-light.png') });
    }

    // Zoom button + keyboard shortcuts + zero inline style
    const zoom150 = pg.locator('#cover-lightbox [data-lightbox-zoom="1.5"]');
    await zoom150.click();
    await pg.waitForTimeout(80);
    const zoomAfterClick = await pg.evaluate(() => ({
      zoom: document.querySelector('#cover-lightbox .lightbox-stage')?.getAttribute('data-zoom'),
      pressed150: document.querySelector('#cover-lightbox [data-lightbox-zoom="1.5"]')?.getAttribute('aria-pressed'),
      inlineStyles: [...document.querySelectorAll('#cover-lightbox [style]')].length,
    }));
    await pg.keyboard.press('+');
    await pg.waitForTimeout(60);
    const zoomAfterPlus = await pg.evaluate(() =>
      document.querySelector('#cover-lightbox .lightbox-stage')?.getAttribute('data-zoom'),
    );
    await pg.keyboard.press('0');
    await pg.waitForTimeout(60);
    const zoomAfterReset = await pg.evaluate(() =>
      document.querySelector('#cover-lightbox .lightbox-stage')?.getAttribute('data-zoom'),
    );
    record(
      zoomAfterClick.zoom === '1.5' &&
        zoomAfterClick.pressed150 === 'true' &&
        zoomAfterClick.inlineStyles === 0 &&
        zoomAfterPlus === '2' &&
        zoomAfterReset === '1',
      `lightbox-zoom-controls-${locale}`,
      { zoomAfterClick, zoomAfterPlus, zoomAfterReset },
    );

    // Synthetic click with detail=0 on dialog must NOT close it
    const stayedOpenOnDetail0 = await pg.evaluate(() => {
      const d = document.querySelector('#cover-lightbox');
      d?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0, clientX: 0, clientY: 0 }));
      return !!d?.open;
    });
    record(stayedOpenOnDetail0 === true, `lightbox-backdrop-detail0-guard-${locale}`, { stayedOpenOnDetail0 });

    // Real pointer backdrop click (outside .lightbox-frame, detail > 0) DOES close and restores focus to trigger
    await pg.mouse.click(2, 2);
    await pg.waitForTimeout(100);
    const afterBackdrop = await pg.evaluate((sel) => {
      const d = document.querySelector('#cover-lightbox');
      const trigger = document.querySelector(sel);
      return {
        open: !!d?.open,
        focusRestored: document.activeElement === trigger,
      };
    }, thumbSel);
    record(
      afterBackdrop.open === false && afterBackdrop.focusRestored === true,
      `lightbox-backdrop-pointer-close-and-focus-${locale}`,
      afterBackdrop,
    );

    // Reopen and close via close button -> restores focus
    await thumb.click();
    await pg.waitForTimeout(100);
    await pg.locator('#cover-lightbox .lightbox-close').click();
    await pg.waitForTimeout(100);
    const afterCloseBtn = await pg.evaluate((sel) => ({
      open: !!document.querySelector('#cover-lightbox')?.open,
      focusRestored: document.activeElement === document.querySelector(sel),
    }), thumbSel);
    record(
      afterCloseBtn.open === false && afterCloseBtn.focusRestored === true,
      `lightbox-close-button-and-focus-${locale}`,
      afterCloseBtn,
    );

    // Reopen and close via Escape -> restores focus
    await thumb.click();
    await pg.waitForTimeout(100);
    await pg.keyboard.press('Escape');
    await pg.waitForTimeout(100);
    const afterEsc = await pg.evaluate((sel) => ({
      open: !!document.querySelector('#cover-lightbox')?.open,
      focusRestored: document.activeElement === document.querySelector(sel),
    }), thumbSel);
    record(
      afterEsc.open === false && afterEsc.focusRestored === true,
      `lightbox-escape-and-focus-${locale}`,
      afterEsc,
    );

    // 2. Covered article page: localized <figcaption>, hero cover click opens lightbox, Escape restores focus, .journal-body pre contrast >= 4.5:1
    const articleRoute = `/${locale}/journal/${primaryIssue.slug}/`;
    await pg.goto('https://contract.place' + articleRoute, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);

    const articleCheck = await pg.evaluate((expAlt) => {
      const fig = document.querySelector('.journal-cover-figure');
      const cap = fig?.querySelector('figcaption');
      const trig = fig?.querySelector('.journal-cover-trigger');
      const img = fig?.querySelector('img');
      return {
        hasFigure: !!fig,
        hasCaption: !!cap,
        captionHasAlt: (cap?.textContent || '').includes(expAlt),
        hasTrigger: !!trig,
        imgAltMatches: img?.getAttribute('alt') === expAlt,
      };
    }, expectedAlt);
    record(
      articleCheck.hasFigure &&
        articleCheck.hasCaption &&
        articleCheck.captionHasAlt &&
        articleCheck.hasTrigger &&
        articleCheck.imgAltMatches,
      `article-cover-figcaption-${locale}`,
      articleCheck,
    );

    await pg.locator('.journal-cover-trigger').first().click();
    await pg.waitForTimeout(120);
    const heroOpen = await pg.evaluate((expAlt) => {
      const d = document.querySelector('#cover-lightbox');
      return {
        open: !!d?.open,
        captionHasAlt: (d?.querySelector('#lightbox-caption')?.textContent || '').includes(expAlt),
      };
    }, expectedAlt);
    await pg.keyboard.press('Escape');
    await pg.waitForTimeout(100);
    const heroFocus = await pg.evaluate(() => ({
      open: !!document.querySelector('#cover-lightbox')?.open,
      focusRestored: document.activeElement === document.querySelector('.journal-cover-trigger'),
    }));
    record(
      heroOpen.open && heroOpen.captionHasAlt && !heroFocus.open && heroFocus.focusRestored,
      `article-hero-lightbox-and-focus-${locale}`,
      { heroOpen, heroFocus },
    );

    // Light-mode .journal-body pre contrast check
    const preColors = await pg.evaluate(() => {
      const jb = document.querySelector('.journal-body');
      const pre = document.createElement('pre');
      pre.id = 'cf01-pre-contrast-probe';
      const code = document.createElement('code');
      code.textContent = 'const guard = verify(contract); // light-mode contrast probe';
      pre.appendChild(code);
      jb.insertBefore(pre, jb.children[1] || null);
      const cs = getComputedStyle(pre);
      return { color: cs.color, backgroundColor: cs.backgroundColor };
    });
    const preRatio = contrast(preColors.color, preColors.backgroundColor);
    record(
      preRatio >= 4.5,
      `journal-body-pre-light-contrast-${locale}`,
      { ...preColors, ratio: Math.round(preRatio * 100) / 100 },
    );

    if (shotDir && locale === 'en') {
      await pg.evaluate(() => {
        document.querySelector('.journal-cover-figure')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        window.scrollBy(0, -90);
      });
      await pg.waitForTimeout(100);
      await pg.screenshot({ path: path.join(shotDir, 'article-cover-and-pre-1280-light.png') });
    }

    await ctx.close();
  }

  // 3. Responsive mobile (390x844) & dark theme (390x844 + 1280x800) checks + screenshots
  for (const [vp, theme] of [
    [{ width: 390, height: 844 }, 'light'],
    [{ width: 390, height: 844 }, 'dark'],
    [{ width: 1280, height: 800 }, 'dark'],
  ]) {
    const ctx = await browser.newContext({ viewport: vp, colorScheme: theme, hasTouch: vp.width < 640 });
    await installRoute(ctx);
    const pg = await ctx.newPage();
    await pg.goto('https://contract.place/en/journal/', { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await dismissConsent(pg);

    const layoutCheck = await pg.evaluate(() => {
      const brand = document.querySelector('.header-inner .brand-v2');
      const br = brand ? brand.getBoundingClientRect() : { width: 0, height: 0 };
      return {
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        brandW: Math.round(br.width),
        brandH: Math.round(br.height),
      };
    });
    record(
      layoutCheck.sw <= layoutCheck.iw && layoutCheck.brandW >= 44 && layoutCheck.brandH >= 44,
      `responsive-brand-overflow-${vp.width}-${theme}`,
      layoutCheck,
    );

    const thumb = pg.locator(`a.journal-thumb[href="/assets/${primaryIssue.cover}"]`).first();
    await thumb.click();
    await pg.waitForTimeout(150);
    const lbBounds = await pg.evaluate(() => {
      const d = document.querySelector('#cover-lightbox');
      const r = d ? d.getBoundingClientRect() : { left: 0, right: 9999, top: 0, bottom: 9999 };
      const closeBtn = d?.querySelector('.lightbox-close');
      const cr = closeBtn ? closeBtn.getBoundingClientRect() : { width: 0, height: 0 };
      const stage = d?.querySelector('.lightbox-stage');
      const sr = stage ? stage.getBoundingClientRect() : { left: 0, right: 0 };
      const img = d?.querySelector('.lightbox-img');
      const ir = img ? img.getBoundingClientRect() : { left: -999, right: 9999 };
      const cap = d?.querySelector('#lightbox-caption');
      const capR = cap ? cap.getBoundingClientRect() : { left: -999, right: 9999 };
      const head = d?.querySelector('.lightbox-chrome');
      const title = d?.querySelector('#lightbox-title');
      const foot = d?.querySelector('.lightbox-footer');
      return {
        open: !!d?.open,
        fitsX: r.left >= -1 && r.right <= window.innerWidth + 1,
        fitsY: r.top >= -1 && r.bottom <= window.innerHeight + 1,
        imgFitsStage: ir.left >= sr.left - 1 && ir.right <= sr.right + 1,
        capInsideDialog: capR.left >= r.left - 1 && capR.right <= r.right + 1,
        closeW: Math.round(cr.width),
        closeH: Math.round(cr.height),
        titleColor: title ? getComputedStyle(title).color : '',
        headBg: head ? getComputedStyle(head).backgroundColor : '',
        capColor: cap ? getComputedStyle(cap).color : '',
        footBg: foot ? getComputedStyle(foot).backgroundColor : '',
      };
    });
    const tCr = contrast(lbBounds.titleColor, lbBounds.headBg);
    const cCr = contrast(lbBounds.capColor, lbBounds.footBg);
    record(
      lbBounds.open &&
        lbBounds.fitsX &&
        lbBounds.fitsY &&
        lbBounds.imgFitsStage &&
        lbBounds.capInsideDialog &&
        lbBounds.closeW >= 44 &&
        lbBounds.closeH >= 44 &&
        tCr >= 4.5 &&
        cCr >= 4.5,
      `lightbox-viewport-${vp.width}-${theme}`,
      { ...lbBounds, titleContrast: Math.round(tCr * 100) / 100, capContrast: Math.round(cCr * 100) / 100 },
    );
    if (shotDir) {
      await pg.screenshot({ path: path.join(shotDir, `lightbox-${vp.width}-${theme}.png`) });
    }
    await ctx.close();
  }

  // 4. Progressive enhancement: JavaScript disabled -> <a class="journal-thumb" href="/assets/<cover>"> opens image directly
  const noJsCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  await installRoute(noJsCtx);
  const noJsPage = await noJsCtx.newPage();
  for (const locale of LOCALES) {
    await noJsPage.goto(`https://contract.place/${locale}/journal/`, { waitUntil: 'domcontentloaded' });
    const href = await noJsPage.locator(`a.journal-thumb[href="/assets/${primaryIssue.cover}"]`).first().getAttribute('href');
    const resp = href ? await noJsPage.goto('https://contract.place' + href) : null;
    const ct = resp ? resp.headers()['content-type'] || '' : '';
    const ok = !!resp && resp.status() === 200 && ct.includes('image/webp');
    record(ok, `progressive-enhancement-nojs-${locale}`, { href, status: resp?.status() ?? null, contentType: ct });
  }
  await noJsCtx.close();
} finally {
  await browser.close();
}

for (const r of records) console.log(JSON.stringify(r));
if (failures.length) {
  console.error(`FAIL (${failures.length} check(s) failed)`);
  process.exit(1);
}
console.log(`PASS (${records.length} checks passed)`);
