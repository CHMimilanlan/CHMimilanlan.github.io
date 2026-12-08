import { readFile, readdir, access, stat } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { build, root, dist } from './build.mjs';

const { profile, publications, photographs, news, portraits, photographyCategories } = await build({ quiet: true });
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };
for (const script of ['app.js', 'gallery.js', 'theme.js', 'i18n.js', 'data/content.js', 'data/translations.js']) {
  try { new vm.Script(await readFile(path.join(dist, script), 'utf8'), { filename: script }); }
  catch (error) { failures.push(`${script}: ${error.message}`); }
}
for (const name of ['index.html', 'photography.html']) {
  const html = await readFile(path.join(dist, name), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert(new Set(ids).size === ids.length, `Duplicate IDs in ${name}`);
  assert(html.includes('name="viewport"'), `Missing responsive viewport: ${name}`);
  assert(html.includes('class="skip-link"'), `Missing skip link: ${name}`);
  assert((html.match(/id="language-toggle"/g) || []).length === 1, `Missing or duplicate language switch: ${name}`);
  assert(html.includes('src="i18n.js"') && html.includes('href="i18n.css"'), `Missing language resources: ${name}`);
  assert(!/<(?:details|summary)\b/i.test(html), `Collapsed content is no longer supported: ${name}`);
  assert(!/<!-- (NEWS|PUBLICATIONS|EDUCATION|EXPERIENCE|AWARDS|SKILLS|PHOTO_[A-Z_]+) -->/.test(html), `Unrendered content in ${name}`);
  for (const match of html.matchAll(/(?:href|src)="([^"#]*)"/g)) {
    const value = match[1];
    if (!value || /^(https?:|mailto:|data:|blob:)/.test(value)) continue;
    const [resource, hash] = value.split('#');
    const file = resource.split('?')[0];
    const target = path.resolve(dist, file || name);
    try {
      const info = await stat(target);
      assert(info.isFile() || info.isDirectory(), `Missing asset: ${name} -> ${value}`);
      if (hash && info.isFile() && target.endsWith('.html')) assert((await readFile(target, 'utf8')).includes(`id="${hash}"`), `Missing anchor: ${value}`);
    } catch { failures.push(`Missing asset: ${name} -> ${value}`); }
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(match[1]), `Missing same-page anchor: ${name}#${match[1]}`);
  for (const match of html.matchAll(/<img\b[^>]*>/g)) assert(/\balt="[^"]*"/.test(match[0]), `Image without alternative text: ${name}`);
}
assert(publications.length >= 6, 'The six supplied publications must be present.');
assert(new Set(publications.map(paper => paper.id)).size === publications.length, 'Publication IDs must be unique.');
assert(Array.isArray(news) && news.length > 0, 'News updates must be present.');
assert(new Set(news.map(item => item.id)).size === news.length, 'News IDs must be unique.');
for (const item of news) {
  assert(/^\d{4}(?:-\d{2})?(?:-\d{2})?$/.test(item.date) && item.dateLabel, `Invalid news date: ${item.id}`);
  assert(item.category && item.parts?.length && item.parts.every(part => typeof part.text === 'string'), `Incomplete news: ${item.id}`);
  assert(/^#[a-z][a-z0-9-]*$/.test(item.target || '') && item.jumpLabel, `Missing news jump destination or label: ${item.id}`);
}
for (const paper of publications) {
  assert(paper.title && paper.authors?.includes('Hanmo Chen') && paper.year && paper.venue, `Incomplete metadata: ${paper.id}`);
  assert(/^https:\/\//.test(paper.paper), `Invalid paper link: ${paper.id}`);
  assert(paper.bibtex?.startsWith('@'), `Missing citation: ${paper.id}`);
  assert(Array.isArray(paper.keywords) && paper.keywords.length >= 2, `Missing research keywords: ${paper.id}`);
  assert(Boolean(paper.image), `Missing original paper figure: ${paper.id}`);
  if (paper.image) try { await access(path.join(dist, paper.image)); } catch { failures.push(`Missing figure file: ${paper.id}`); }
}
for (const institution of [...profile.education, ...profile.experience]) {
  assert(Boolean(institution.logo) || (institution.logoStatus === 'user-requested-placeholder' && Boolean(institution.logoText)), `Missing institution logo: ${institution.title}`);
  if (institution.logo) try { await access(path.join(dist, institution.logo)); } catch { failures.push(`Missing logo file: ${institution.title}`); }
}
const home = await readFile(path.join(dist, 'index.html'), 'utf8');
assert(!home.includes('FIGURE FROM THE ORIGINAL PAPER'), 'The obsolete paper figure label is still rendered.');
assert(home.indexOf('id="about"') < home.indexOf('id="news"') && home.indexOf('id="news"') < home.indexOf('id="publications"'), 'News must appear between About and Publications.');
assert(portraits.length === 3, 'The three selected personal photos must be available.');
assert(profile.portrait === portraits[0]?.src && !home.includes('assets/images/hanmo-chen.webp'), 'The homepage must use the supplied personal photos.');
for (const photo of portraits) {
  assert(photo.alt && photo.label && photo.width > 0 && photo.height > 0, `Incomplete personal photo: ${photo.id}`);
  for (const file of [photo.src, photo.thumbnail]) {
    assert(/^assets\/images\/portraits\/[a-z0-9-]+\.webp$/.test(file), `Invalid personal photo path: ${file}`);
    try { await access(path.join(dist, file)); } catch { failures.push(`Missing personal photo: ${file}`); }
  }
}
for (const photo of photographs) {
  assert(photo.id && photo.title && /^assets\/photography\//.test(photo.src), 'Invalid published photograph.');
  assert(photo.alt && photographyCategories.some(category => category.id === photo.category), `Unclassified photograph or missing alternative text: ${photo.id}`);
  assert(photo.width > 0 && photo.height > 0, `Missing photograph dimensions: ${photo.id}`);
  if (photo.thumbnail) {
    assert(/^assets\/photography\//.test(photo.thumbnail), `Invalid thumbnail path: ${photo.id}`);
    try { await access(path.join(dist, photo.thumbnail)); } catch { failures.push(`Missing photograph thumbnail: ${photo.id}`); }
  }
  try { await access(path.join(dist, photo.src)); } catch { failures.push(`Missing photograph: ${photo.src}`); }
}
assert(new Set(photographs.map(photo => photo.id)).size === photographs.length, 'Photograph IDs must be unique.');
assert(profile.email === 'hmc@stu.xidian.edu.cn', 'The contact address must match the requested email.');
const css = await readFile(path.join(dist, 'styles.css'), 'utf8');
for (const match of css.matchAll(/url\(\s*['"]?(assets\/[^)'"\s]+)['"]?\s*\)/g)) {
  try { await access(path.join(dist, match[1])); } catch { failures.push(`Missing CSS asset: ${match[1]}`); }
}
for (const privatePath of ['research', 'resume-text.txt', 'resume-page-1.png', 'assets/images/hanmo-chen.webp', 'assets/images/portraits/personal-01.webp', 'assets/images/portraits/personal-01-thumb.webp', '.git', 'qa']) {
  try { await access(path.join(dist, privatePath)); failures.push(`Private working material was included: ${privatePath}`); } catch { /* Expected. */ }
}
if (failures.length) { console.error(failures.map(message => `FAIL: ${message}`).join('\n')); process.exitCode = 1; }
else console.log(`PASS: both pages, complete visible content, News ordering, ${portraits.length} personal photos, ${photographs.length} classified photographs and thumbnails, local links, JavaScript syntax, ${news.length} news updates, ${publications.length} original paper figures, keywords, institution logos, citations, and private-file exclusion.`);
