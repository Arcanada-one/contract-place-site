// SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
// SPDX-License-Identifier: Apache-2.0
// Inline and block MathML layout verification for contract.place.
// Usage: PLAYWRIGHT_CORE_DIR=<dir holding node_modules/playwright-core> node scripts/check_inline_math_layout.mjs \
//          <public dir> [--browsers chromium,webkit] [--webkit-bin /path/to/launcher] [--screenshots <dir>]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(path.join(process.env.PLAYWRIGHT_CORE_DIR || process.cwd(), '/'));
const pw = require('playwright-core');

const args = process.argv.slice(2);
const root = args[0];
if (!root) {
  console.error('Usage: node scripts/check_inline_math_layout.mjs <public-dir> [--browsers chromium,webkit] [--webkit-bin <path>] [--screenshots <dir>]');
  process.exit(2);
}

let browsersArg = 'chromium,webkit';
let webkitBin = process.env.WEBKIT_EXECUTABLE_PATH || '';
let shotDir = '';
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--browsers' && args[i + 1]) browsersArg = args[++i];
  else if (args[i] === '--webkit-bin' && args[i + 1]) webkitBin = args[++i];
  else if (args[i] === '--screenshots' && args[i + 1]) shotDir = args[++i];
}
const browserNames = browsersArg.split(',').map(s => s.trim()).filter(Boolean);
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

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

const SHORT_MATH_PAGES = [
  { locale: 'en', route: '/en/engineering/studies/source-transcription-and-uncertainty/' },
  { locale: 'ru', route: '/ru/engineering/studies/source-transcription-and-uncertainty/' },
  { locale: 'zh-Hans', route: '/zh-Hans/engineering/studies/source-transcription-and-uncertainty/' },
];

const LONG_AND_BLOCK_MATH_PAGES = [
  { locale: 'en', route: '/en/science/controlled-knowledge-reuse/' },
  { locale: 'ru', route: '/ru/science/controlled-knowledge-reuse/' },
  { locale: 'zh-Hans', route: '/zh-Hans/science/controlled-knowledge-reuse/' },
  { locale: 'en', route: '/en/science/geometry-of-semantic-representations/' },
  { locale: 'en', route: '/en/engineering/studies/reuse-admission-and-cost-controls/' },
];

const VIEWPORTS = [
  { width: 390, height: 844, label: '390' },
  { width: 1280, height: 800, label: '1280' },
];

const SYNTHETIC_LONG_INLINE_MATH =
  '<p id="synthetic-long-math-probe">Probe text before ' +
  '<math id="synthetic-long-inline" display="inline" xmlns="http://www.w3.org/1998/Math/MathML">' +
  '<mrow>' +
  '<msub><mi>P</mi><mn>1</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo><mo>+</mo>' +
  '<msub><mi>P</mi><mn>2</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo><mo>+</mo>' +
  '<msub><mi>P</mi><mn>3</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo><mo>+</mo>' +
  '<msub><mi>P</mi><mn>4</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo><mo>=</mo>' +
  '<msub><mi>Q</mi><mn>1</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo><mo>+</mo>' +
  '<msub><mi>Q</mi><mn>2</mn></msub><mo>(</mo><mi>x</mi><mo>,</mo><mi>q</mi><mo>,</mo><mi>s</mi><mo>)</mo>' +
  '</mrow></math> and probe text after.</p>';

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
    await pg.waitForTimeout(100);
  }
}

const failures = [];
const records = [];

for (const browserName of browserNames) {
  const browserType = pw[browserName];
  if (!browserType) {
    console.error(`Unknown browser: ${browserName}`);
    process.exit(2);
  }
  const launchOpts = browserName === 'webkit' && webkitBin ? { executablePath: webkitBin } : {};
  const browser = await browserType.launch(launchOpts);
  const version = browser.version();

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    await installRoute(ctx);
    const pg = await ctx.newPage();

    // 1. Short inline math pages (en, ru, zh-Hans)
    for (const item of SHORT_MATH_PAGES) {
      await pg.goto('https://contract.place' + item.route, { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      await dismissConsent(pg);

      const m = await pg.evaluate(() => {
        const docSW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;
        const sb = document.querySelector('.source-body');
        const inlines = [...document.querySelectorAll('.source-body math:not([display=block])')];
        const items = inlines.map(el => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const pr = el.parentElement.getBoundingClientRect();
          const tex = el.querySelector('annotation')?.textContent || el.textContent.trim();
          const isScrollContainer = /(auto|scroll)/.test(cs.overflowX) || /(auto|scroll)/.test(cs.overflowY);
          return {
            tex,
            display: cs.display,
            overflowX: cs.overflowX,
            overflowY: cs.overflowY,
            verticalAlign: cs.verticalAlign,
            isScrollContainer,
            scrollX: isScrollContainer && el.scrollWidth > el.clientWidth,
            scrollY: isScrollContainer && el.scrollHeight > el.clientHeight,
            rw: Math.round(r.width * 10) / 10,
            rh: Math.round(r.height * 10) / 10,
            pw: Math.round(pr.width * 10) / 10,
            withinParentX: r.left >= pr.left - 1 && r.right <= pr.right + 1,
          };
        });
        return {
          docSW,
          innerW,
          sbScrollY: sb ? sb.scrollHeight > sb.clientHeight + 1 : false,
          count: items.length,
          items,
        };
      });

      const bad = [];
      if (m.count < 2) bad.push(`expected >=2 inline math, got ${m.count}`);
      if (m.docSW > m.innerW) bad.push(`page horizontal overflow: scrollWidth=${m.docSW} > innerWidth=${m.innerW}`);
      for (const it of m.items) {
        if (it.isScrollContainer) bad.push(`inline math "${it.tex}" has scroll container overflow (${it.overflowX}/${it.overflowY})`);
        if (it.display === 'inline-block' || it.display === 'block') bad.push(`inline math "${it.tex}" display=${it.display}`);
        if (it.verticalAlign !== 'baseline') bad.push(`inline math "${it.tex}" vertical-align=${it.verticalAlign}`);
        if (it.rw >= it.pw * 0.9) bad.push(`inline math "${it.tex}" broke inline flow (rw=${it.rw} vs pw=${it.pw})`);
        if (!it.withinParentX) bad.push(`inline math "${it.tex}" outside parent bounds`);
      }

      if (shotDir) {
        const firstMath = pg.locator('.source-body math:not([display=block])').first();
        await firstMath.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(100);
        await pg.screenshot({ path: path.join(shotDir, `${browserName}-${vp.label}-${item.locale}-short-inline.png`) });
      }

      const ok = bad.length === 0;
      if (!ok) failures.push({ browser: browserName, vp: vp.label, route: item.route, kind: 'short-inline', errors: bad });
      records.push({ ok, browser: browserName, version, vp: vp.label, route: item.route, kind: 'short-inline', docSW: m.docSW, innerW: m.innerW, count: m.count, sbScrollY: m.sbScrollY, items: m.items });
    }

    // 2. Long inline math + block math pages
    for (const item of LONG_AND_BLOCK_MATH_PAGES) {
      await pg.goto('https://contract.place' + item.route, { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      await dismissConsent(pg);

      const m = await pg.evaluate(() => {
        const docSW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;
        const sb = document.querySelector('.source-body');
        const inlines = [...document.querySelectorAll('.source-body math:not([display=block])')];
        const blocks = [...document.querySelectorAll('.source-body math[display=block]')];
        const badInlines = [];
        let maxInlineRW = 0;
        for (const el of inlines) {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (r.width > maxInlineRW) maxInlineRW = r.width;
          const isScrollContainer = /(auto|scroll)/.test(cs.overflowX) || /(auto|scroll)/.test(cs.overflowY);
          if (isScrollContainer || cs.display === 'inline-block' || cs.display === 'block' || cs.verticalAlign !== 'baseline') {
            badInlines.push({
              tex: (el.querySelector('annotation')?.textContent || el.textContent.trim()).slice(0, 40),
              display: cs.display,
              ox: cs.overflowX,
              oy: cs.overflowY,
              va: cs.verticalAlign,
            });
          }
        }
        const blockStats = blocks.map(el => {
          const cs = getComputedStyle(el);
          return {
            display: cs.display,
            overflowX: cs.overflowX,
            cw: el.clientWidth,
            sw: el.scrollWidth,
          };
        });
        return {
          docSW,
          innerW,
          sbScrollX: sb ? sb.scrollWidth > sb.clientWidth : false,
          sbScrollY: sb ? sb.scrollHeight > sb.clientHeight + 1 : false,
          inlineCount: inlines.length,
          maxInlineRW: Math.round(maxInlineRW * 10) / 10,
          badInlineCount: badInlines.length,
          badInlineSample: badInlines.slice(0, 3),
          blockCount: blocks.length,
          badBlocks: blockStats.filter(b => !/^block(\s+math)?$/.test(b.display) || b.overflowX !== 'auto'),
        };
      });

      const bad = [];
      if (m.docSW > m.innerW) bad.push(`page horizontal overflow: scrollWidth=${m.docSW} > innerWidth=${m.innerW}`);
      if (m.badInlineCount > 0) bad.push(`${m.badInlineCount} inline math elements failed inline/no-scroll check: ${JSON.stringify(m.badInlineSample)}`);
      if (m.blockCount === 0) bad.push('expected >=1 block math element');
      if (m.badBlocks.length > 0) bad.push(`block math rule regression: ${JSON.stringify(m.badBlocks.slice(0, 2))}`);

      if (shotDir && item.route === '/en/science/controlled-knowledge-reuse/') {
        // Scroll to the widest inline math on the page
        await pg.evaluate(() => {
          const inlines = [...document.querySelectorAll('.source-body math:not([display=block])')];
          inlines.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width);
          if (inlines[0]) inlines[0].scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await pg.waitForTimeout(100);
        await pg.screenshot({ path: path.join(shotDir, `${browserName}-${vp.label}-en-long-inline-and-block.png`) });
      }

      const ok = bad.length === 0;
      if (!ok) failures.push({ browser: browserName, vp: vp.label, route: item.route, kind: 'long-and-block', errors: bad });
      records.push({ ok, browser: browserName, version, vp: vp.label, route: item.route, kind: 'long-and-block', docSW: m.docSW, innerW: m.innerW, inlineCount: m.inlineCount, maxInlineRW: m.maxInlineRW, badInlineCount: m.badInlineCount, blockCount: m.blockCount, sbScrollY: m.sbScrollY });
    }

    // 3. Synthetic >500px long inline formula probe at 390px (proves Acceptance #2 even when a formula exceeds column width)
    if (vp.width === 390) {
      await pg.goto('https://contract.place/en/engineering/studies/source-transcription-and-uncertainty/', { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      await dismissConsent(pg);
      const probe = await pg.evaluate(markup => {
        const sb = document.querySelector('.source-body');
        sb.insertAdjacentHTML('afterbegin', markup);
        const p = document.getElementById('synthetic-long-math-probe');
        const m = document.getElementById('synthetic-long-inline');
        const csSb = getComputedStyle(sb);
        const csM = getComputedStyle(m);
        const mr = m.getBoundingClientRect();
        return {
          docSW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          sbCW: sb.clientWidth,
          sbSW: sb.scrollWidth,
          sbOX: csSb.overflowX,
          pCW: p.clientWidth,
          mathRW: Math.round(mr.width * 10) / 10,
          mathOX: csM.overflowX,
          mathSW: m.scrollWidth,
          mathCW: m.clientWidth,
        };
      }, SYNTHETIC_LONG_INLINE_MATH);

      const bad = [];
      if (probe.docSW > probe.innerW) bad.push(`synthetic long inline math widened page: scrollWidth=${probe.docSW} > innerWidth=${probe.innerW}`);
      if (probe.mathRW <= probe.sbCW && probe.mathSW <= probe.sbCW) bad.push(`synthetic probe formula was not wider than column (mathRW=${probe.mathRW}, mathSW=${probe.mathSW}, sbCW=${probe.sbCW})`);
      const scrollableContainer = (/(auto|scroll)/.test(probe.sbOX) && probe.sbSW > probe.sbCW) || (/(auto|scroll)/.test(probe.mathOX) && probe.mathSW > probe.mathCW);
      if (!scrollableContainer) bad.push(`long inline formula is neither scrollable in .source-body nor in element (sbOX=${probe.sbOX}, sbSW=${probe.sbSW}/${probe.sbCW})`);

      if (shotDir) {
        await pg.locator('#synthetic-long-math-probe').scrollIntoViewIfNeeded();
        await pg.waitForTimeout(100);
        await pg.screenshot({ path: path.join(shotDir, `${browserName}-${vp.label}-synthetic-long-inline.png`) });
      }

      const ok = bad.length === 0;
      if (!ok) failures.push({ browser: browserName, vp: vp.label, route: 'synthetic-long-inline', kind: 'synthetic-long', errors: bad });
      records.push({ ok, browser: browserName, version, vp: vp.label, route: 'synthetic-long-inline', kind: 'synthetic-long', ...probe });
    }

    await ctx.close();
  }
  await browser.close();
}

for (const r of records) console.log(JSON.stringify(r));
if (failures.length) {
  console.error(`FAIL (${failures.length} check(s) failed):`);
  for (const f of failures) console.error(JSON.stringify(f));
  process.exit(1);
}
console.log(`PASS (${records.length} checks passed across ${browserNames.join(', ')})`);
