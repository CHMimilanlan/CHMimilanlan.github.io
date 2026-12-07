(() => {
  'use strict';
  const catalog = window.SITE_TRANSLATIONS;
  const button = document.getElementById('language-toggle');
  if (!catalog || !button) return;
  const root = document.documentElement;
  const storageKey = 'hanmo-language';
  const textCache = new WeakMap();
  const attributeCache = new WeakMap();
  const richCache = new WeakMap();
  const skip = 'script,style,pre,code,textarea,[translate="no"],[data-i18n-html]';
  const attributeNames = ['aria-label', 'title', 'alt', 'placeholder'];
  const monthNumbers = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  let language = root.lang === 'zh-CN' ? 'zh' : 'en';
  try { language = localStorage.getItem(storageKey) === 'zh' ? 'zh' : 'en'; } catch { /* Use the initial document language when storage is blocked. */ }

  function chinese(value) {
    if (Object.hasOwn(catalog.strings, value)) return catalog.strings[value];
    let match;
    if ((match = value.match(/^(\d+) papers?$/))) return `${match[1]} 篇论文`;
    if ((match = value.match(/^(\d+) photographs?$/))) return `${match[1]} 张照片`;
    if ((match = value.match(/^(\d+) collections?$/))) return `${match[1]} 个分类`;
    if ((match = value.match(/^(\d+) local previews?$/))) return `${match[1]} 张本地预览`;
    if ((match = value.match(/^(.+), (\d+) photographs?$/))) return `${chinese(match[1])}，${match[2]} 张照片`;
    if ((match = value.match(/^Show personal photo (\d+): (.+)$/))) return `显示第 ${match[1]} 张个人照片：${chinese(match[2])}`;
    if ((match = value.match(/^Enlarge figure from (.+)$/))) return `放大论文配图：${chinese(match[1])}`;
    if ((match = value.match(/^(?:Research figure|Figure) from (.+)$/))) return `论文配图：${chinese(match[1])}`;
    if ((match = value.match(/^View (.+)$/))) return `查看${chinese(match[1])}`;
    if ((match = value.match(/^Please copy: (.+)$/))) return `请复制：${match[1]}`;
    if ((match = value.match(/^(.+) Source: (https:\/\/\S+)$/))) return `${chinese(match[1])} 来源：${match[2]}`;
    if ((match = value.match(/^(\d+) local previews? added\.(?: (\d+) files? could not be added\.)?$/))) return `已添加 ${match[1]} 张本地预览。${match[2] ? `另有 ${match[2]} 个文件未能添加。` : ''}`;
    if ((match = value.match(/^([A-Z][a-z]{2})\. (\d{4})$/)) && monthNumbers[match[1]]) return `${match[2]} 年 ${monthNumbers[match[1]]} 月`;
    if (value.includes(' — ')) return value.split(' — ').map(chinese).join(' — ');
    if (value.includes(' · ')) return value.split(' · ').map(chinese).join(' · ');
    return value;
  }

  function translate(value) {
    if (language === 'en' || !value.trim()) return value;
    const body = value.trim();
    const index = value.indexOf(body);
    return value.slice(0, index) + chinese(body) + value.slice(index + body.length);
  }

  function updateText(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const value = node.nodeValue;
    let cached = textCache.get(node);
    if (!cached || value !== cached.rendered) cached = { source: value };
    const rendered = translate(cached.source);
    cached.rendered = rendered;
    textCache.set(node, cached);
    if (value !== rendered) node.nodeValue = rendered;
  }

  function updateAttributes(element) {
    if (element.closest('[translate="no"]')) return;
    let cached = attributeCache.get(element);
    if (!cached) { cached = new Map(); attributeCache.set(element, cached); }
    for (const name of attributeNames) {
      if (!element.hasAttribute(name)) continue;
      const value = element.getAttribute(name);
      let item = cached.get(name);
      if (!item || value !== item.rendered) item = { source: value };
      item.rendered = translate(item.source);
      cached.set(name, item);
      if (value !== item.rendered) element.setAttribute(name, item.rendered);
    }
  }

  function updateRich(element) {
    const translated = catalog.html[element.dataset.i18nHtml];
    if (typeof translated !== 'string') return;
    let item = richCache.get(element);
    if (!item) { item = { english: element.innerHTML, language: 'en' }; richCache.set(element, item); }
    if (item.language === language) return;
    element.innerHTML = language === 'zh' ? translated : item.english;
    item.language = language;
  }

  function updateScope(scope) {
    if (scope.nodeType === Node.TEXT_NODE) { updateText(scope); return; }
    if (!(scope instanceof Element)) return;
    if (scope.matches('[data-i18n-html]')) updateRich(scope);
    scope.querySelectorAll('[data-i18n-html]').forEach(updateRich);
    updateAttributes(scope);
    scope.querySelectorAll('[aria-label],[title],[alt],[placeholder]').forEach(updateAttributes);
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) updateText(node);
  }

  const observerOptions = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attributeNames };
  const observer = new MutationObserver(records => {
    observer.disconnect();
    const scopes = new Set();
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(node => scopes.add(node));
      else if (record.type === 'attributes') updateAttributes(record.target);
      else updateText(record.target);
    }
    scopes.forEach(updateScope);
    observer.observe(document.body, observerOptions);
  });

  function readingAnchor() {
    if (document.querySelector('dialog[open]')) return null;
    const boundary = (document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0) + 12;
    for (const element of document.querySelectorAll('main h1,main h2,main h3,main p,main figure')) {
      const rect = element.getBoundingClientRect();
      if (rect.width && rect.bottom > boundary && rect.top < innerHeight) return { element, top: rect.top };
    }
    return null;
  }

  function setLanguage(next, { persist = true, preservePosition = true } = {}) {
    const anchor = preservePosition ? readingAnchor() : null;
    language = next === 'zh' ? 'zh' : 'en';
    observer.disconnect();
    root.lang = language === 'zh' ? 'zh-CN' : 'en';
    updateScope(document.body);
    updateScope(document.querySelector('title'));
    document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').forEach(meta => {
      let cached = attributeCache.get(meta);
      if (!cached) { cached = new Map(); attributeCache.set(meta, cached); }
      let item = cached.get('content');
      if (!item) item = { source: meta.content };
      item.rendered = translate(item.source);
      cached.set('content', item);
      meta.content = item.rendered;
    });
    const label = language === 'zh' ? '切换为英文' : 'Switch to Chinese';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.hidden = false;
    if (persist) {
      try { localStorage.setItem(storageKey, language); } catch { /* Switching still works without persistent storage. */ }
    }
    if (anchor?.element.isConnected) {
      const delta = anchor.element.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) > 1) {
        const previous = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollBy(0, delta);
        root.style.scrollBehavior = previous;
      }
    }
    observer.observe(document.body, observerOptions);
  }

  button.addEventListener('click', () => setLanguage(language === 'en' ? 'zh' : 'en'));
  window.addEventListener('storage', event => {
    if (event.key === storageKey) setLanguage(event.newValue, { persist: false });
  });
  setLanguage(language, { persist: false, preservePosition: false });
  window.HanmoI18n = { setLanguage, translate, get language() { return language; } };
})();
