import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const portraits = JSON.parse(await readFile(new URL('../data/portraits.json', import.meta.url), 'utf8'));
const photographs = JSON.parse(await readFile(new URL('../data/photographs.json', import.meta.url), 'utf8'));
const photoSamples = [...new Map(photographs.map(photo => [photo.category, photo])).values()];
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4173';
const versionedResources = new Set();
for (const page of ['index.html', 'photography.html']) {
  const html = await readFile(new URL(`../dist/${page}`, import.meta.url), 'utf8');
  for (const [, resource] of html.matchAll(/(?:src|href)="([^"\s]+\?v=[a-f0-9]+)"/g)) versionedResources.add(resource);
}
for (const resource of versionedResources) {
  assert.equal((await fetch(`${base}/${resource}`)).status, 200, `Versioned image viewer resource: ${resource}`);
}
for (const route of ['/', '/photography.html', '/data/content.js', '/data/translations.js', '/i18n.js', '/i18n.css', '/styles.css', '/reading.css', '/app.js', '/gallery.js', ...portraits.flatMap(photo => [`/${photo.src}`, `/${photo.thumbnail}`]), ...photoSamples.flatMap(photo => [`/${photo.src}`, `/${photo.thumbnail}`]), '/assets/papers/pst-overview.webp', '/assets/papers/astf-overview.webp', '/assets/papers/pafu-kv-overview.webp', '/assets/papers/earnet-overview.webp', '/assets/papers/viper-overview.webp', '/assets/papers/stereo-overview.webp', '/assets/brands/xidian.png', '/assets/brands/zjut.png', '/assets/brands/xinchen.png', '/assets/fonts/manrope-latin.woff2']) {
  const response = await fetch(base + route, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200, route);
  assert.ok((await response.arrayBuffer()).byteLength > 0, route);
  console.log(`200 ${route}`);
}
for (const route of ['/research/resume-text.txt', '/research/resume-page-1.png', '/assets/images/hanmo-chen.webp', '/assets/images/portraits/personal-01.webp', '/assets/images/portraits/personal-01-thumb.webp', '/assets/images/portraits/personal-03.webp', '/assets/images/portraits/personal-04.webp', '/.git/config', '/does-not-exist.html']) {
  const response = await fetch(base + route, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 404, `Private/missing file must not be served: ${route}`);
}
assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
const head = await fetch(base + '/', { method: 'HEAD' });
assert.equal(head.status, 200);
assert.equal((await head.arrayBuffer()).byteLength, 0);
console.log('PASS: both pages, all representative assets, private-source exclusion, HEAD and method handling.');
