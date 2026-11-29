// The Content-Security-Policy meta tags must keep matching the pages they protect.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const cspOf = (html) => html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];

test('every page has a Content-Security-Policy meta tag', () => {
  for (const f of ['index.html', 'privacy.html', 'terms.html', '404.html']) assert.ok(cspOf(read(f)), `${f} has no CSP`);
});

test('the game page and the code it builds use no inline scripts or style attributes', () => {
  const csp = cspOf(read('index.html'));
  assert.ok(!csp.includes('unsafe-inline'));
  const html = read('index.html');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'inline <script> in index.html');
  assert.ok(!/style="/.test(html), 'style attribute in index.html');
  for (const f of readdirSync(new URL('../src/', import.meta.url))) {
    assert.ok(!/style="/.test(read('src/' + f)), `style attribute in HTML built by src/${f}`);
  }
});

test("each static page's CSP hash matches its <style> block", () => {
  for (const f of ['privacy.html', 'terms.html', '404.html']) {
    const html = read(f);
    const body = html.match(/<style>([\s\S]*?)<\/style>/)[1];
    const hash = createHash('sha256').update(body).digest('base64');
    assert.ok(cspOf(html).includes(`'sha256-${hash}'`), `${f}: recompute the style hash in its CSP`);
  }
});

test('the game loads nothing from other sites, and every self-hosted font file exists', () => {
  const html = read('index.html');
  const loads = [...html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const u of loads) assert.ok(!/^(https?:)?\/\//.test(u), `index.html loads ${u} from another site`);
  assert.ok(!/https?:/.test(cspOf(html)), 'the game CSP should allow no outside hosts');
  const css = read('css/fonts.css');
  const files = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(files.length > 0);
  for (const f of files) {
    assert.ok(!/^(https?:)?\/\//.test(f), `fonts.css loads ${f} from another site`);
    assert.ok(readFileSync(new URL('../css/' + f, import.meta.url)).length > 1000, `missing font ${f}`);
  }
  assert.match(read('css/fonts/OFL.txt'), /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('pinch-zoom is not disabled for the page (WCAG 1.4.4)', () => {
  for (const f of ['index.html', 'privacy.html', 'terms.html', '404.html']) {
    const vp = read(f).match(/<meta name="viewport" content="([^"]+)"/)[1];
    assert.ok(!/user-scalable\s*=\s*(no|0)/.test(vp) && !/maximum-scale\s*=\s*1(\.0*)?\b/.test(vp), `${f} blocks zoom: ${vp}`);
  }
});

test('the social preview tags point at an image that ships with the site', () => {
  const html = read('index.html');
  const img = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(img && /^https:\/\//.test(img), 'og:image must be an absolute https URL');
  const file = img.split('/').pop();
  assert.ok(readFileSync(new URL('../' + file, import.meta.url)).length > 10000, `${file} is missing`);
  assert.match(read('.github/workflows/pages.yml'), new RegExp(`\\b${file.replace('.', '\\.')}\\b`), `${file} is not deployed`);
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image:alt']) assert.match(html, new RegExp(`property="${p}"`));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});

test('the sitemap lists only pages that exist and ship, and robots.txt points at it', () => {
  const sm = read('sitemap.xml');
  const deploy = read('.github/workflows/pages.yml');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 3);
  const base = 'https://play.tanilancc.com/';
  for (const u of locs) {
    assert.ok(u.startsWith(base), `${u} is outside the site`);
    const file = u.slice(base.length) || 'index.html';
    assert.ok(read(file).length > 0, `${file} is missing`);
    assert.ok(deploy.includes(file), `${file} is not deployed`);
  }
  for (const f of ['sitemap.xml', 'robots.txt']) assert.ok(deploy.includes(f), `${f} is not deployed`);
  assert.match(read('robots.txt'), new RegExp(`^Sitemap: ${base}sitemap\\.xml$`, 'm'));
});

test('shipped pages use the play.tanilancc.com address, not the old github.io path', () => {
  for (const f of ['index.html', 'privacy.html', 'terms.html', '404.html', 'sitemap.xml', 'robots.txt']) {
    const s = read(f);
    assert.ok(!s.includes('tanilancc.github.io/stickgirlrun'), `${f} still uses the old address`);
    assert.ok(!/href="\/stickgirlrun\//.test(s), `${f} links to the old /stickgirlrun/ path`);
  }
});
