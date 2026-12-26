import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');

function walkHtml(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function sha256Hex(relPath) {
  const full = resolve(publicDir, relPath.replace(/^\//, ''));
  assert.ok(existsSync(full), `missing asset file: ${relPath}`);
  return createHash('sha256').update(readFileSync(full)).digest('hex');
}

function assertPageAssetsStamped(html, pageLabel, digestFn = sha256Hex) {
  const refs = [];
  for (const m of html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi)) {
    refs.push(m[1]);
  }
  for (const m of html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi)) {
    refs.push(m[1]);
  }
  const localRefs = refs.filter((u) => !/^https?:\/\//i.test(u));
  for (const url of localRefs) {
    const [pathPart, query = ''] = url.split('?');
    const match = query.match(/(?:^|&)v=([0-9a-f]{8,64})(?:&|$)/);
    assert.ok(match, `${pageLabel}: ${url} is missing an 8-64 hex ?v= digest stamp`);
    const digest = digestFn(pathPart);
    assert.ok(
      digest.startsWith(match[1]),
      `${pageLabel}: ${url} stamp ${match[1]} does not match content sha256 ${digest.slice(0, 12)}`,
    );
  }
  return localRefs;
}

test('every served HTML page in public/ stamps all local CSS and JS with SHA-256 content digests', () => {
  const pages = walkHtml(publicDir);
  assert.ok(pages.length > 0, 'expected built HTML pages under public/');
  let total = 0;
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    total += assertPageAssetsStamped(html, relative(publicDir, page)).length;
  }
  assert.ok(total >= 100, `expected >= 100 stamped CSS/JS references, found ${total}`);
});

test('negative control: fails when asset content changes without matching ?v= stamp', () => {
  const sampleHtml = readFileSync(join(publicDir, 'index.html'), 'utf8');
  const staleHtml = sampleHtml.replace(/\?v=[0-9a-f]{8,64}/, '?v=' + '0'.repeat(12));
  assert.throws(() => assertPageAssetsStamped(staleHtml, 'index.html (stale)'), /does not match content sha256/);
  const unstampedHtml = sampleHtml.replace(/\?v=[0-9a-f]{8,64}/, '');
  assert.throws(() => assertPageAssetsStamped(unstampedHtml, 'index.html (unstamped)'), /missing an 8-64 hex/);
});
