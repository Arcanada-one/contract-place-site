// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appSource = fs.readFileSync(path.join(root, 'src/site/app.js'), 'utf8');
const contentSource = fs.readFileSync(path.join(root, 'public/content.js'), 'utf8');
const cssSource = fs.readFileSync(path.join(root, 'src/site/style.css'), 'utf8');

function createHarness(pathname) {
  const rafQueue = [];
  const doc = {
    documentElement: { lang: 'en', dataset: { theme: 'light' } },
    title: '',
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        ownerDocument: doc,
        className: '',
        dataset: {},
        attrs: {},
        children: [],
        parentNode: null,
        scrollWidth: 900,
        clientWidth: 360,
        setAttribute(k, v) { this.attrs[k] = String(v); },
        getAttribute(k) { return Object.hasOwn(this.attrs, k) ? this.attrs[k] : null; },
        removeAttribute(k) { delete this.attrs[k]; },
        appendChild(child) {
          if (child.parentNode) {
            const idx = child.parentNode.children.indexOf(child);
            if (idx >= 0) child.parentNode.children.splice(idx, 1);
          }
          child.parentNode = this;
          this.children.push(child);
          return child;
        },
        insertBefore(node, ref) {
          const idx = this.children.indexOf(ref);
          node.parentNode = this;
          if (idx >= 0) this.children.splice(idx, 0, node);
          else this.children.push(node);
          return node;
        },
        closest(sel) {
          let cur = this;
          while (cur) {
            if (sel === '.table-scroll' && cur.className.split(/\s+/).includes('table-scroll')) return cur;
            cur = cur.parentNode;
          }
          return null;
        },
      };
    },
    querySelector(key) { return elements[key] || null; },
    querySelectorAll() { return []; },
    addEventListener() {},
  };

  const mainEl = {
    _html: '',
    tables: [],
    strongs: [],
    get innerHTML() { return this._html; },
    set innerHTML(val) {
      this._html = val;
      const body = doc.createElement('div');
      body.className = 'source-body';
      const tableCount = (val.match(/<table\b/g) || []).length;
      this.tables = [];
      for (let i = 0; i < tableCount; i++) {
        const tbl = doc.createElement('table');
        body.appendChild(tbl);
        this.tables.push(tbl);
      }
      const strong = doc.createElement('strong');
      strong.textContent = 'CTX-R001.';
      strong.classList = { add() {} };
      strong.ownerDocument = doc;
      this.strongs = [strong];
      this.body = body;
    },
    querySelectorAll(sel) {
      if (sel === '.source-body strong') return this.strongs;
      if (sel === '.source-body table') return this.tables;
      if (sel === '.source-body .table-scroll') {
        return (this.body?.children || []).filter(c => c.className.split(/\s+/).includes('table-scroll'));
      }
      if (sel === '.source-body pre') return [];
      return [];
    },
    querySelector() { return null; },
    addEventListener() {},
    focus() {},
  };

  const stub = () => ({ innerHTML: '', textContent: '', content: '', querySelector: () => null, addEventListener() {}, focus() {} });
  const elements = {
    '#header': stub(),
    '#main': mainEl,
    '#footer': stub(),
    '.skip': stub(),
    'meta[name="description"]': stub(),
  };

  const context = {
    document: doc,
    location: { pathname, search: '', hash: '' },
    URLSearchParams,
    Intl,
    Date,
    console,
    setTimeout,
    requestAnimationFrame: cb => { rafQueue.push(cb); return rafQueue.length; },
    history: { replaceState() {} },
    localStorage: { getItem() { return null; } },
    window: { addEventListener() {} },
  };
  context.window.document = doc;

  vm.createContext(context);
  vm.runInContext(contentSource, context);
  vm.runInContext(appSource, context);

  return {
    context,
    mainEl,
    flushRaf() {
      while (rafQueue.length) {
        const cb = rafQueue.shift();
        cb();
      }
    },
  };
}

test('a throwing marker decoration does not prevent wrapping all tables on /ru/engineering/specifications/status-model/', () => {
  const h = createHarness('/ru/engineering/specifications/status-model/');
  vm.runInContext('kcDecorateRequirementMarkers = () => { throw new Error("synthetic marker fault"); };', h.context);
  h.flushRaf();
  assert.equal(h.mainEl.tables.length, 7, 'expected 7 tables in status-model');
  const wrapped = h.mainEl.tables.filter(t => t.closest('.table-scroll') !== null);
  assert.equal(wrapped.length, 7, 'all 7 tables must be wrapped in .table-scroll even when marker decoration throws');
});

test('a throwing scrollable-region enhancer does not prevent marker decoration', () => {
  const h = createHarness('/ru/engineering/specifications/status-model/');
  vm.runInContext('enhanceScrollableRegions = () => { throw new Error("synthetic scroll fault"); };', h.context);
  h.flushRaf();
  assert.equal(h.mainEl.strongs[0].attrs['data-requirement-id'], 'CTX-R001');
});

test('CSS retains horizontal scroll fallback for unwrapped .source-body tables', () => {
  assert.match(cssSource, /\.source-body table,\.journal-body table\{[^}]*overflow-x:auto/);
  assert.match(cssSource, /\.source-body table,\.journal-body table\{[^}]*max-width:100%/);
});
