(() => {
  'use strict';
  const $ = (s, parent = document) => parent.querySelector(s);
  const $$ = (s, parent = document) => [...parent.querySelectorAll(s)];
  const isLocal = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
  const state = window.SITE_DATA || { publications: [], profile: {}, photographs: [] };
  let toastTimer;
  function toast(message, { english = false } = {}) {
    const el = $('#toast');
    if (!el) return;
    if (english) { el.lang = 'en'; el.setAttribute('translate', 'no'); }
    else { el.removeAttribute('lang'); el.removeAttribute('translate'); }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 4200);
  }
  async function copy(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* Fall back for an offline file preview. */ }
    }
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(input);
    input.select();
    let success = false;
    try { success = document.execCommand('copy'); } catch { /* Report failure honestly below. */ }
    input.remove();
    return success;
  }
  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal !== 'function') { toast('Please use a current browser to view this detail.'); return; }
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }
  $$('dialog').forEach(dialog => {
    $$('.dialog-close', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) document.body.style.overflow = '';
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
  const themeButton = $('.theme-toggle');
  const syncThemeLabel = () => themeButton?.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  syncThemeLabel();
  themeButton?.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    $('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1B211E' : '#F6F5F1');
    try { localStorage.setItem('hanmo-theme', theme); } catch { /* The theme still works when storage is disabled. */ }
    syncThemeLabel();
  });
  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  function closeMenu() {
    if (!menuButton || !mobileNav) return;
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    mobileNav.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#mobile-nav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (mobileNav && !mobileNav.hidden && !mobileNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  const narrow = matchMedia('(max-width: 820px)');
  narrow.addEventListener?.('change', event => { if (!event.matches) closeMenu(); });
  $$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    toast(await copy(button.dataset.copy) ? 'Email address copied.' : `Please copy: ${button.dataset.copy}`);
  }));

  // Content is rendered during the build: it remains readable without JavaScript.
  const cards = $$('.publication-card');
  const paperButtons = $$('[data-paper-filter]');
  const publicationArchive = $('#publication-archive');
  const publicationHighlights = $('.publication-highlights');
  function filterPapers(value) {
    cards.forEach(card => { card.hidden = value !== 'all' && !card.dataset.topics.split(' ').includes(value); });
    paperButtons.forEach(button => {
      const active = button.dataset.paperFilter === value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const count = cards.filter(card => !card.hidden).length;
    if ($('#publication-count')) $('#publication-count').textContent = `${count} ${count === 1 ? 'paper' : 'papers'}`;
    if (publicationArchive) {
      const archived = cards.filter(card => publicationArchive.contains(card) && !card.hidden).length;
      publicationArchive.hidden = archived === 0;
      $('[data-archive-count]', publicationArchive).textContent = `${archived} ${archived === 1 ? 'paper' : 'papers'}`;
    }
    if (publicationHighlights) {
      const visibleHighlights = cards.filter(card => publicationHighlights.contains(card) && !card.hidden).length;
      publicationHighlights.classList.toggle('is-single', visibleHighlights === 1);
    }
  }
  if (cards.length) filterPapers('all');
  paperButtons.forEach(button => button.addEventListener('click', () => filterPapers(button.dataset.paperFilter)));
  // Reset an active topic filter when a news link targets another publication.
  function revealDestination(hash, scroll = false) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    const card = target.closest('.publication-card');
    if (card?.hidden) filterPapers('all');
    if (scroll) requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) revealDestination(link.getAttribute('href'));
  });
  window.addEventListener('hashchange', () => revealDestination(location.hash, true));
  revealDestination(location.hash, true);
  $$('.paper-figure-button').forEach(button => button.addEventListener('click', () => {
    const paper = state.publications.find(p => p.id === button.dataset.paperId);
    if (!paper?.image) return;
    $('#media-dialog-title').textContent = paper.title;
    $('#media-dialog-image').src = paper.image;
    $('#media-dialog-image').alt = paper.imageAlt || paper.imageCaption || `Figure from ${paper.title}`;
    $('#media-dialog-caption').textContent = `${paper.imageCaption || 'Original figure from the paper.'} Source: ${paper.paper}`;
    openDialog($('#media-dialog'));
  }));
  let currentCitation = '';
  $$('.citation-button').forEach(button => button.addEventListener('click', () => {
    const paper = state.publications.find(p => p.id === button.dataset.paperId);
    if (!paper?.bibtex) return;
    currentCitation = paper.bibtex;
    $('#citation-code').textContent = currentCitation;
    openDialog($('#citation-dialog'));
  }));
  $('#copy-citation')?.addEventListener('click', async () => toast(await copy(currentCitation) ? 'BibTeX copied.' : 'Select the citation text to copy it.', { english: true }));

  const portraits = state.portraits || [];
  let portraitImage = $('#portrait-image');
  const portraitWindow = $('#portrait-switch');
  const portraitStatus = $('#portrait-load-status');
  let portraitIndex = 0;
  let portraitRequest = 0;
  let cancelPortraitLoad = null;
  async function loadPortrait(photo, request) {
    const image = new Image();
    const isCurrent = () => request === portraitRequest;
    let rejectLoad;
    cancelPortraitLoad = () => {
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      rejectLoad?.(new Error('Portrait load cancelled.'));
    };
    try {
      image.id = 'portrait-image';
      image.alt = photo.alt;
      image.width = photo.width;
      image.height = photo.height;
      image.style.objectPosition = photo.position || '50% 50%';
      image.decoding = 'async';
      if (typeof image.decode === 'function') {
        image.src = photo.src;
        await image.decode();
      } else {
        await new Promise((resolve, reject) => {
          rejectLoad = reject;
          image.onload = resolve;
          image.onerror = reject;
          image.src = photo.src;
        });
      }
      if (!isCurrent()) return;
      image.onload = image.onerror = null;
      cancelPortraitLoad = null;
      portraitImage.replaceWith(image);
      portraitImage = image;
      portraitStatus.hidden = true;
      portraitWindow.setAttribute('aria-busy', 'false');
    } catch {
      if (!isCurrent()) return;
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      cancelPortraitLoad = null;
      portraitWindow.setAttribute('aria-busy', 'false');
      portraitStatus.textContent = 'Unable to load this photograph. Please try again.';
      portraitStatus.hidden = false;
    }
  }
  function showPortrait(index) {
    if (!portraitImage || !portraits.length) return;
    const request = ++portraitRequest;
    cancelPortraitLoad?.();
    cancelPortraitLoad = null;
    portraitImage.hidden = true;
    portraitImage.removeAttribute('src');
    portraitImage.alt = '';
    portraitWindow.setAttribute('aria-busy', 'true');
    portraitStatus.textContent = 'Loading photograph…';
    portraitStatus.hidden = false;
    portraitIndex = (index + portraits.length) % portraits.length;
    const photo = portraits[portraitIndex];
    $('#portrait-position').textContent = `${portraitIndex + 1} / ${portraits.length}`;
    $('#portrait-label').textContent = photo.label;
    $$('[data-portrait-index]').forEach(button => {
      const active = Number(button.dataset.portraitIndex) === portraitIndex;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    void loadPortrait(photo, request);
    // Warm the next image without ever displaying a pending or stale request.
    const next = new Image();
    next.src = portraits[(portraitIndex + 1) % portraits.length].src;
  }
  $('#portrait-switch')?.addEventListener('click', () => showPortrait(portraitIndex + 1));
  $('#portrait-next')?.addEventListener('click', () => showPortrait(portraitIndex + 1));
  $('#portrait-previous')?.addEventListener('click', () => showPortrait(portraitIndex - 1));
  $$('[data-portrait-index]').forEach(button => button.addEventListener('click', () => showPortrait(Number(button.dataset.portraitIndex))));
  $('.portrait-card')?.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPortrait(portraitIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  if (portraitImage) showPortrait(0);

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target); }
    }), { threshold: 0.06, rootMargin: '0px 0px 30px 0px' });
    $$('.reveal').forEach(el => observer.observe(el));
    document.documentElement.classList.add('motion-ready');
    // Keep navigation state aligned with the section that is actually in view.
    const navObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) $$('[data-section]').forEach(link => link.classList.toggle('is-current', link.dataset.section === visible.target.id));
    }, { rootMargin: '-10% 0px -45% 0px', threshold: [0, 0.1, 0.3] });
    ['about', 'news', 'experience', 'publications'].forEach(id => { if (document.getElementById(id)) navObserver.observe(document.getElementById(id)); });
  }
  window.HanmoSite = { toast, openDialog, isLocal, state };
})();
