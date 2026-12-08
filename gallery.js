(async () => {
  'use strict';
  const { toast, openDialog, isLocal, state } = window.HanmoSite;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const safeSrc = value => typeof value === 'string' && /^(?:assets\/|blob:)/.test(value) ? value : '';
  const published = (state.photographs || []).map(photo => ({ ...photo, local: false }));
  const categories = state.photographyCategories || [];
  const categoryLabel = value => categories.find(category => category.id === value)?.label || 'Unsorted';
  const filterBindings = new WeakSet();
  let localPhotos = [];
  let selectedCategory = 'All';
  let visible = [];
  let currentId = null;
  let photoRequest = 0;
  let cancelPhotoLoad = null;
  let db;
  const dialog = $('#photo-dialog');
  const photoStage = $('#photo-dialog-stage');
  const photoStatus = $('#photo-load-status');
  if (isLocal) document.querySelectorAll('[data-local-control]').forEach(el => { el.hidden = false; });
  async function getDatabase() {
    if (!isLocal || !('indexedDB' in window)) return null;
    if (db) return db;
    db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('hanmo-observatory-photos', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('photographs', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Photo storage is unavailable in this browser.'));
    });
    return db;
  }
  async function stored(action, value) {
    const database = await getDatabase();
    if (!database) throw new Error('Local photo storage is unavailable.');
    return new Promise((resolve, reject) => {
      const transaction = database.transaction('photographs', action === 'all' ? 'readonly' : 'readwrite');
      const store = transaction.objectStore('photographs');
      const request = action === 'all' ? store.getAll() : action === 'delete' ? store.delete(value) : store.put(value);
      let result;
      request.onsuccess = () => { result = request.result; };
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('Storage operation was cancelled.'));
    });
  }
  const allPhotos = () => [...published, ...localPhotos];
  function renderFilters(all) {
    const choices = [{ id: 'All', label: 'All photographs', labelZh: '全部作品' }, ...categories];
    if (all.some(photo => !categories.some(category => category.id === photo.category))) choices.push({ id: 'Unsorted', label: 'Unsorted', labelZh: '未分类' });
    const filters = $('#gallery-filters');
    const current = [...filters.querySelectorAll('[data-photo-filter]')].map(button => button.dataset.photoFilter);
    if (choices.map(category => category.id).join('|') !== current.join('|')) filters.innerHTML = choices.map(category => `<button class="filter-button" data-photo-filter="${escape(category.id)}" type="button" aria-pressed="false" title="${escape(category.label)}"><span>${escape(category.label)}</span><span class="filter-count"></span></button>`).join('');
    filters.querySelectorAll('[data-photo-filter]').forEach(button => {
      const category = button.dataset.photoFilter;
      const count = category === 'All' ? all.length : all.filter(photo => photo.category === category).length;
      button.querySelector('.filter-count').textContent = String(count);
      button.setAttribute('aria-label', `${category === 'All' ? 'All photographs' : categoryLabel(category)}, ${count} ${count === 1 ? 'photograph' : 'photographs'}`);
      const active = category === selectedCategory;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      if (!filterBindings.has(button)) {
        button.addEventListener('click', () => { selectedCategory = category; render(); });
        filterBindings.add(button);
      }
    });
  }
  function render() {
    const all = allPhotos();
    visible = all.filter(photo => selectedCategory === 'All' || photo.category === selectedCategory);
    $('#gallery-empty').hidden = all.length > 0;
    $('#gallery-grid').hidden = all.length === 0;
    $('#gallery-no-results').hidden = all.length === 0 || visible.length > 0;
    const collections = new Set(all.map(photo => photo.category)).size;
    $('#gallery-total').textContent = all.length ? `${all.length} ${all.length === 1 ? 'photograph' : 'photographs'} · ${collections} ${collections === 1 ? 'collection' : 'collections'}` : 'A collection, in the making';
    if (localPhotos.length) $('#gallery-total').textContent += ` · ${localPhotos.length} local ${localPhotos.length === 1 ? 'preview' : 'previews'}`;
    $('#gallery-results').textContent = selectedCategory === 'All' ? 'The complete collection' : `${categoryLabel(selectedCategory)} · ${visible.length} ${visible.length === 1 ? 'photograph' : 'photographs'}`;
    $('#gallery-owner-note').hidden = !isLocal || localPhotos.length === 0;
    $('#gallery-grid').innerHTML = visible.map(photo => `<figure class="photograph"><a class="photograph-button" href="${escape(safeSrc(photo.src))}" data-photo-id="${escape(photo.id)}" aria-label="View ${escape(photo.title)}"><img src="${escape(safeSrc(photo.thumbnail || photo.src))}" alt="${escape(photo.alt || photo.title)}" loading="lazy" decoding="async"${photo.width && photo.height ? ` width="${Number(photo.thumbnailWidth || photo.width)}" height="${Number(photo.thumbnailHeight || photo.height)}"` : ''}></a><figcaption><div class="photograph-caption"><h3>${escape(photo.title)}</h3><span>${escape(photo.location || '')}</span></div><p class="photograph-category">${escape(categoryLabel(photo.category))}</p></figcaption></figure>`).join('');
    document.querySelectorAll('[data-photo-id]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(link.dataset.photoId);
    }));
    renderFilters(all);
  }
  function clearPhotoImage() {
    photoRequest++;
    cancelPhotoLoad?.();
    cancelPhotoLoad = null;
    const image = $('#photo-dialog-image');
    image.hidden = true;
    image.removeAttribute('src');
    image.alt = '';
    photoStatus.hidden = true;
    photoStage.setAttribute('aria-busy', 'false');
  }
  async function loadPhotoImage(photo, request) {
    const image = new Image();
    const isCurrent = () => request === photoRequest && currentId === photo.id && dialog.open;
    let rejectLoad;
    cancelPhotoLoad = () => {
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      rejectLoad?.(new Error('Photo load cancelled.'));
    };
    photoStage.setAttribute('aria-busy', 'true');
    photoStatus.textContent = 'Loading photograph…';
    photoStatus.hidden = false;
    try {
      const source = safeSrc(photo.src);
      if (!source) throw new Error('Invalid photograph source.');
      image.id = 'photo-dialog-image';
      image.className = 'photo-dialog-image';
      image.alt = photo.alt || photo.title;
      image.decoding = 'async';
      if (photo.width && photo.height) { image.width = photo.width; image.height = photo.height; }
      if (typeof image.decode === 'function') {
        image.src = source;
        await image.decode();
      } else {
        await new Promise((resolve, reject) => {
          rejectLoad = reject;
          image.onload = resolve;
          image.onerror = reject;
          image.src = source;
        });
      }
      if (!isCurrent()) return;
      image.onload = image.onerror = null;
      cancelPhotoLoad = null;
      image.hidden = false;
      $('#photo-dialog-image').replaceWith(image);
      photoStatus.hidden = true;
      photoStage.setAttribute('aria-busy', 'false');
    } catch {
      if (!isCurrent()) return;
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      cancelPhotoLoad = null;
      photoStage.setAttribute('aria-busy', 'false');
      photoStatus.textContent = 'Unable to load this photograph. Please try again.';
      photoStatus.hidden = false;
    }
  }
  dialog.addEventListener('close', () => { if (!dialog.open) clearPhotoImage(); });
  function showPhoto(id) {
    const photo = visible.find(item => item.id === id);
    if (!photo) return;
    clearPhotoImage();
    currentId = id;
    $('#photo-dialog-title').textContent = photo.title;
    $('#photo-title').textContent = photo.title;
    $('#photo-description').textContent = [categoryLabel(photo.category), photo.location, photo.caption, photo.date].filter(Boolean).join(' · ');
    $('#photo-position').textContent = `${visible.indexOf(photo) + 1} / ${visible.length}`;
    $('#photo-previous').disabled = visible.length < 2;
    $('#photo-next').disabled = visible.length < 2;
    $('#photo-editor').hidden = !photo.local;
    if (photo.local) {
      $('#edit-title').value = photo.title;
      $('#edit-description').value = photo.caption || '';
      $('#edit-category').value = photo.category || 'Unsorted';
    }
    openDialog(dialog);
    if (dialog.open) void loadPhotoImage(photo, photoRequest);
  }
  function movePhoto(step) {
    if (visible.length < 2) return;
    const index = visible.findIndex(photo => photo.id === currentId);
    showPhoto(visible[(index + step + visible.length) % visible.length].id);
  }
  $('#photo-previous').addEventListener('click', () => movePhoto(-1));
  $('#photo-next').addEventListener('click', () => movePhoto(1));
  dialog.addEventListener('keydown', event => {
    if (event.target.closest('input,textarea,select')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); movePhoto(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); movePhoto(-1); }
  });
  $('#add-photographs')?.addEventListener('click', () => $('#photograph-input').click());
  async function dimensions(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
      return { width: img.naturalWidth, height: img.naturalHeight };
    } finally { URL.revokeObjectURL(url); }
  }
  $('#photograph-input')?.addEventListener('change', async event => {
    const files = [...event.target.files];
    event.target.value = '';
    let added = 0;
    let rejected = 0;
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type) || file.size > 16 * 1024 * 1024) { rejected++; continue; }
      try {
        const size = await dimensions(file);
        const record = { id: `local-${crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`, title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), caption: '', category: 'Unsorted', blob: file, ...size };
        await stored('put', record);
        localPhotos.push({ ...record, src: URL.createObjectURL(file), local: true });
        added++;
      } catch { rejected++; }
    }
    selectedCategory = 'All';
    render();
    toast(added ? `${added} local ${added === 1 ? 'preview' : 'previews'} added.${rejected ? ` ${rejected} ${rejected === 1 ? 'file could' : 'files could'} not be added.` : ''}` : 'No images added. Choose JPEG, PNG, WebP, AVIF, or GIF files under 16 MB.');
  });
  $('#photo-edit-form').addEventListener('submit', async event => {
    event.preventDefault();
    const photo = localPhotos.find(item => item.id === currentId);
    if (!photo) return;
    const updated = { ...photo, title: $('#edit-title').value.trim(), caption: $('#edit-description').value.trim(), category: $('#edit-category').value };
    if (!updated.title) { toast('Please give this photograph a title.'); return; }
    const { src, local, ...record } = updated;
    try {
      await stored('put', record);
      Object.assign(photo, updated);
      selectedCategory = 'All';
      render();
      showPhoto(photo.id);
      toast('Photograph details saved in this browser.');
    } catch { toast('Unable to save. Local storage may be full.'); }
  });
  $('#delete-local-photo').addEventListener('click', async () => {
    const photo = localPhotos.find(item => item.id === currentId);
    if (!photo) return;
    try {
      await stored('delete', photo.id);
      URL.revokeObjectURL(photo.src);
      localPhotos = localPhotos.filter(item => item.id !== photo.id);
      dialog.close();
      render();
      toast('Local preview removed. The original file is unchanged.');
    } catch { toast('Unable to remove this preview.'); }
  });
  render();
  if (isLocal) {
    try {
      const records = await stored('all');
      localPhotos = records.filter(record => record.blob instanceof Blob).map(record => ({ ...record, src: URL.createObjectURL(record.blob), local: true }));
      render();
    } catch { /* The empty gallery and published photographs remain fully usable. */ }
  }
})();
