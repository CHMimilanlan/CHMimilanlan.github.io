// Apply the remembered theme before the first paint. Storage may be disabled.
try {
  const theme = localStorage.getItem('hanmo-theme');
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
} catch {
  document.documentElement.dataset.theme = 'light';
}

document.querySelector('meta[name="theme-color"]')?.setAttribute('content', document.documentElement.dataset.theme === 'dark' ? '#1B211E' : '#F6F5F1');
