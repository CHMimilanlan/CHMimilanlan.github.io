import { readFile, writeFile, mkdir, cp, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
export const dist = path.resolve(root, 'dist');
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const readJSON = async name => JSON.parse(await readFile(path.join(root, 'data', name), 'utf8'));
function externalLink(url, label, className = '') {
  if (!/^https:\/\//.test(url || '')) throw new Error(`Only verified HTTPS content links are supported: ${url}`);
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer"${className ? ` class="${className}"` : ''}>${escape(label)}</a>`;
}
function rankingBadge(ranking) {
  if (!['ccf', 'jcr'].includes(ranking.type) || !/^https:\/\//.test(ranking.source || '')) throw new Error('Publication rankings need a supported type and HTTPS source.');
  return `<a class="ranking-badge is-${ranking.type}" href="${escape(ranking.source)}" target="_blank" rel="noopener noreferrer" title="${escape(ranking.note)}" aria-label="${escape(`${ranking.label}: ${ranking.note}. View classification source`)}">${escape(ranking.label)}</a>`;
}
function publication(paper) {
  const feature = ['pst', 'stereo'].includes(paper.id);
  const topics = Array.isArray(paper.topic) ? paper.topic : [paper.topic];
  const image = paper.image ? `<button class="paper-figure-button" type="button" data-paper-id="${escape(paper.id)}" aria-label="Enlarge figure from ${escape(paper.title)}"><img src="${escape(paper.image)}" alt="${escape(paper.imageAlt || paper.imageCaption || `Research figure from ${paper.title}`)}" loading="lazy" width="720" height="440"><span class="figure-expand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg></span></button>` : `<div class="paper-fallback"><svg viewBox="0 0 80 80" aria-hidden="true"><rect x="15" y="10" width="50" height="60" rx="3"/><path d="M26 25h28M26 35h28M26 45h20M26 55h14"/></svg>Read the original paper</div>`;
  const spotlight = /spotlight/i.test(`${paper.venue} ${paper.distinction || ''}`);
  const venueLabel = `${paper.venue}${paper.distinction ? ` · ${paper.distinction}` : ''}`;
  const rankings = (paper.rankings || []).map(rankingBadge).join('');
  const links = [externalLink(paper.paper, 'Paper')];
  if (paper.pdf) links.push(externalLink(paper.pdf, 'PDF'));
  if (paper.conference) links.push(externalLink(paper.conference, 'Conference page'));
  if (paper.project) links.push(externalLink(paper.project, paper.projectLabel || (/icml\.cc/.test(paper.project) ? 'Conference page' : /github\.com/.test(paper.project) ? 'Results gallery' : 'Project page')));
  if (paper.code) links.push(externalLink(paper.code, 'Code'));
  if (paper.bibtex) links.push(`<button class="citation-button" type="button" data-paper-id="${escape(paper.id)}">BibTeX</button>`);
  const keywords = paper.keywords?.length ? `<div class="paper-keywords" aria-label="Paper keywords"><span class="keywords-label">Keywords</span><ul>${paper.keywords.map(keyword => `<li>${escape(keyword)}</li>`).join('')}</ul></div>` : '';
  const authors = paper.authors.map(author => { const equal = paper.equalContributionAuthors?.includes(author) ? '*' : ''; return author === 'Hanmo Chen' ? `<strong>Hanmo Chen${equal}</strong>` : `${escape(author)}${equal}`; }).join(', ');
  const title = externalLink(paper.paper, paper.title);
  return `<article class="publication-card${feature ? ' is-featured' : ''}" data-topics="${escape(topics.filter(Boolean).join(' '))}" id="paper-${escape(paper.id)}"><div class="paper-media">${image}</div><div class="paper-content"><div class="paper-meta"><div class="paper-identifiers"><span class="venue-badge${spotlight ? ' spotlight' : ''}">${escape(venueLabel)}</span>${rankings}</div><span class="paper-year">${escape(paper.year)}</span></div><h3>${title}</h3><div class="paper-details"><p class="paper-authors">${authors}${paper.equalContributionAuthors?.length ? '<span class="equal-contribution">* Equal contribution</span>' : ''}</p><p class="paper-description">${escape(paper.summary)}</p></div>${keywords}<div class="paper-links">${links.join('')}</div></div></article>`;
}
function publicationCollection(papers) {
  const featuredIds = ['pst', 'stereo'];
  const featured = featuredIds.map(id => papers.find(paper => paper.id === id)).filter(Boolean);
  const others = papers.filter(paper => !featuredIds.includes(paper.id));
  return `<div class="publication-highlights">${featured.map(publication).join('\n')}</div><div class="publication-archive" id="publication-archive"><div class="publication-group-heading"><h3>Further publications</h3><span data-archive-count>${others.length} papers</span></div><div class="publication-more-list">${others.map(publication).join('\n')}</div></div>`;
}
function timeline(items, category) {
  return items.map(item => {
    const mark = item.logo ? `<span class="institution-mark${item.logoVariant === 'wordmark' ? ' is-wordmark' : ''}"><img src="${escape(item.logo)}" alt="${escape(item.logoAlt || `${item.title} logo`)}" width="64" height="64" loading="lazy"></span>` : item.logoText ? `<span class="institution-mark is-text" aria-label="${escape(`${item.title} name placeholder`)}"><span>${escape(item.logoText)}</span><small lang="zh-CN">恒新研</small></span>` : '';
    return `<article class="timeline-item" id="${escape(`${category}-${item.id}`)}"><span class="timeline-marker" aria-hidden="true"></span><div class="timeline-identity${mark ? ' has-logo' : ''}">${mark}<div class="institution-heading"><p class="timeline-date">${escape(item.date)}</p><h4>${escape(item.title)}</h4></div></div><p class="timeline-subtitle">${escape(item.subtitle)}</p>${item.note ? `<p class="timeline-note">${escape(item.note)}</p>` : ''}<div class="timeline-details"><p class="timeline-description">${escape(item.description)}</p><div class="timeline-tags">${item.tags.map(tag => `<span>${escape(tag)}</span>`).join('')}</div>${item.url ? externalLink(item.url, item.linkLabel || 'Website', 'timeline-link') : ''}</div></article>`;
  }).join('\n');
}
function newsItem(item) {
  if (!['Experience', 'Publication', 'Education', 'Award'].includes(item.category)) throw new Error(`Unknown news category: ${item.category}`);
  if (!/^#[a-z][a-z0-9-]*$/.test(item.target || '')) throw new Error(`News needs a local destination: ${item.id}`);
  const content = item.parts.map(part => {
    if (part.href) {
      if (/^#[a-z][a-z0-9-]*$/.test(part.href)) {
        const short = { '#paper-pst': 'Beyond Global Alignment', '#paper-astf': 'AStF', '#paper-earnet': 'Multipath-resilient robotic-arm calibration' }[part.href];
        return `<a href="${escape(part.href)}"${short ? ` aria-label="${escape(part.text)}"` : ''}>${escape(short || part.text)}</a>`;
      }
      return externalLink(part.href, part.text);
    }
    return part.strong ? `<strong>${escape(part.text)}</strong>` : escape(part.text);
  }).join('');
  return `<li class="news-item" id="news-${escape(item.id)}" data-news-category="${escape(item.category.toLowerCase())}"><time class="news-date" datetime="${escape(item.date)}">${escape(item.dateLabel)}</time><div class="news-copy"><span class="news-category"><span class="news-category-square" aria-hidden="true"></span>${escape(item.category)}</span><p data-i18n-html="news.${escape(item.id)}">${content}</p></div><a class="news-jump" href="${escape(item.target)}" aria-label="${escape(item.jumpLabel)}">View details</a></li>`;
}
function newsTimeline(items) {
  return `<ol class="news-timeline">${items.map(newsItem).join('\n')}</ol>`;
}
function photograph(photo, labels) {
  const thumbnail = photo.thumbnail || photo.src;
  return `<figure class="photograph"><a class="photograph-button" href="${escape(photo.src)}" data-photo-id="${escape(photo.id)}" aria-label="View ${escape(photo.title)}"><img src="${escape(thumbnail)}" alt="${escape(photo.alt || photo.title)}" loading="lazy" decoding="async" width="${Number(photo.thumbnailWidth || photo.width)}" height="${Number(photo.thumbnailHeight || photo.height)}"></a><figcaption><div class="photograph-caption"><h3>${escape(photo.title)}</h3><span>${escape(photo.location || '')}</span></div><p class="photograph-category">${escape(labels[photo.category] || photo.category)}</p></figcaption></figure>`;
}
export async function build({ quiet = false, clean = true } = {}) {
  const [profile, publications, photographs, news, portraits, photographyCategories, localized] = await Promise.all([readJSON('profile.json'), readJSON('publications.json'), readJSON('photographs.json'), readJSON('news.json'), readJSON('portraits.json'), readJSON('photography-categories.json'), readJSON('translations.zh-CN.json')]);
  const translations = { strings: { ...localized.strings }, html: localized.html };
  for (const photo of photographs) {
    const translated = localized.photographs[photo.id];
    if (!translated?.title || !translated?.alt) throw new Error(`Missing Chinese photograph text: ${photo.id}`);
    translations.strings[photo.title] = translated.title;
    translations.strings[photo.alt] = translated.alt;
  }
  for (const item of news) if (!translations.html[`news.${item.id}`]) throw new Error(`Missing Chinese news: ${item.id}`);
  for (const paper of publications) {
    for (const value of [paper.title, paper.summary, paper.imageCaption, ...paper.keywords]) {
      if (!translations.strings[value]) throw new Error(`Missing Chinese publication text: ${paper.id}: ${value}`);
    }
  }
  // Delete only this project's resolved build directory; private research files never enter it.
  if (dist !== path.join(root, 'dist') || path.dirname(dist) !== root) throw new Error('Unexpected output directory.');
  if (clean) await rm(dist, { recursive: true, force: true });
  await mkdir(path.join(dist, 'data'), { recursive: true });
  const files = ['styles.css', 'reading.css', 'i18n.css', 'theme.js', 'app.js', 'gallery.js', 'i18n.js', '.nojekyll'];
  await Promise.all(files.map(file => cp(path.join(root, file), path.join(dist, file))));
  await cp(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
  let index = await readFile(path.join(root, 'index.html'), 'utf8');
  const slots = {
    '<!-- PORTRAIT_CHOICES -->': portraits.map((photo, index) => `<button class="portrait-thumbnail${index === 0 ? ' is-active' : ''}" type="button" data-portrait-index="${index}" aria-label="Show personal photo ${index + 1}: ${escape(photo.label)}" aria-pressed="${index === 0}"><img src="${escape(photo.thumbnail)}" alt="" width="80" height="100" loading="lazy"></button>`).join(''),
    '<!-- PHOTO_TEASER_COUNT -->': `${photographs.length} photographs · ${photographyCategories.filter(category => photographs.some(photo => photo.category === category.id)).length} collections`,
    '<!-- NEWS -->': newsTimeline(news),
    '<!-- PUBLICATIONS -->': publicationCollection(publications),
    '<!-- EDUCATION -->': timeline(profile.education, 'education'),
    '<!-- EXPERIENCE -->': timeline(profile.experience, 'experience'),
    '<!-- AWARDS -->': profile.awards.map(award => `<div class="award-item" id="award-${escape(award.id)}"><span class="award-year">${escape(award.year)}</span><span class="award-title">${escape(award.title)}${award.translation ? `<span class="award-translation" lang="zh-CN">（${escape(award.translation)}）</span>` : ''}</span></div>`).join('\n'),
    '<!-- SKILLS -->': profile.skills.map(skill => `<span>${escape(skill)}</span>`).join('')
  };
  for (const [slot, content] of Object.entries(slots)) {
    if (!index.includes(slot)) throw new Error(`Missing template slot: ${slot}`);
    index = index.replace(slot, content);
  }
  const sourceData = { profile, publications, photographs, news, portraits, photographyCategories };
  const serialized = JSON.stringify(sourceData).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  await writeFile(path.join(dist, 'data', 'content.js'), `window.SITE_DATA = ${serialized};\n`);
  await writeFile(path.join(dist, 'data', 'translations.js'), `window.SITE_TRANSLATIONS = ${JSON.stringify(translations).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')};\n`);
  const labels = Object.fromEntries(photographyCategories.map(category => [category.id, category.label]));
  const filterCategories = [{ id: 'All', label: 'All photographs', labelZh: '全部作品' }, ...photographyCategories];
  const filters = filterCategories.map(category => `<button class="filter-button${category.id === 'All' ? ' is-active' : ''}" data-photo-filter="${escape(category.id)}" type="button" aria-pressed="${category.id === 'All'}" title="${escape(category.label)}"><span>${escape(category.label)}</span><span class="filter-count">${category.id === 'All' ? photographs.length : photographs.filter(photo => photo.category === category.id).length}</span></button>`).join('');
  let photography = await readFile(path.join(root, 'photography.html'), 'utf8');
  for (const [slot, value] of Object.entries({
    '<!-- PHOTO_FILTERS -->': filters,
    '<!-- PHOTO_GRID -->': photographs.map(photo => photograph(photo, labels)).join('\n'),
    '<!-- PHOTO_COUNT -->': `${photographs.length} photographs · ${photographyCategories.filter(category => photographs.some(photo => photo.category === category.id)).length} collections`,
    '<!-- PHOTO_EDITOR_CATEGORIES -->': [...photographyCategories, { id: 'Unsorted', label: 'Unsorted' }].map(category => `<option value="${escape(category.id)}">${escape(category.label)}</option>`).join('')
  })) {
    if (!photography.includes(slot)) throw new Error(`Missing photography template slot: ${slot}`);
    photography = photography.replaceAll(slot, value);
  }
  // A fresh viewer must use the matching loading logic, styles, and messages,
  // even when a visitor still has the previous release in the browser cache.
  for (const file of ['app.js', 'gallery.js', 'reading.css', 'data/content.js', 'data/translations.js']) {
    const version = createHash('sha256').update(await readFile(path.join(dist, file))).digest('hex').slice(0, 12);
    index = index.replaceAll(`"${file}"`, `"${file}?v=${version}"`);
    photography = photography.replaceAll(`"${file}"`, `"${file}?v=${version}"`);
  }
  await writeFile(path.join(dist, 'index.html'), index);
  await writeFile(path.join(dist, 'photography.html'), photography);
  if (!quiet) console.log(`Built ${publications.length} publications, ${news.length} news updates, ${photographs.length} photographs.\nStatic website: ${dist}`);
  return { profile, publications, photographs, news, portraits, photographyCategories };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
