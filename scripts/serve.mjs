import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { build, root, dist } from './build.mjs';

await build({ quiet: true });
const portArg = process.argv.find(arg => arg.startsWith('--port='));
const port = Number(portArg?.split('=')[1] || process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port between 1024 and 65535.');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const server = http.createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
  try {
    const url = new URL(req.url, `http://localhost:${port}`);
    const pathname = decodeURIComponent(url.pathname);
    const requested = path.resolve(dist, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
    if (requested !== dist && !requested.startsWith(dist + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
    const info = await stat(requested);
    if (!info.isFile()) { res.writeHead(404); res.end('Not found'); return; }
    const body = await readFile(requested);
    res.writeHead(200, { 'Content-Type': types[path.extname(requested)] || 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); }
});
server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? `Port ${port} is busy. Try npm start -- --port=4174` : error.message); process.exitCode = 1; for (const watcher of watchers) watcher.close(); });
server.listen(port, '127.0.0.1', () => console.log(`\nHanmo’s Personal Observatory\nLocal: http://localhost:${port}\nPhotography: http://localhost:${port}/photography.html\n\nWatching source files. Press Ctrl+C to stop.\n`));
let timer, rebuilding = false, again = false;
async function rebuild() {
  if (rebuilding) { again = true; return; }
  rebuilding = true;
  try { await build({ quiet: true, clean: false }); console.log('Updated. Refresh the page to see changes.'); }
  catch (error) { console.error('Build failed:', error.message); }
  finally { rebuilding = false; if (again) { again = false; await rebuild(); } }
}
function queueRebuild() {
  clearTimeout(timer);
  timer = setTimeout(rebuild, 180);
}
// Watch source trees explicitly: generated output and private working files must
// never trigger another build. In-place dev copies also keep open pages available.
const sourceFiles = new Set(['index.html', 'photography.html', 'styles.css', 'reading.css', 'i18n.css', 'theme.js', 'app.js', 'gallery.js', 'i18n.js']);
const watchers = [
  watch(root, (event, filename) => { if (sourceFiles.has(String(filename))) queueRebuild(); }),
  watch(path.join(root, 'data'), { recursive: true }, queueRebuild),
  watch(path.join(root, 'assets'), { recursive: true }, queueRebuild)
];
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { clearTimeout(timer); for (const watcher of watchers) watcher.close(); server.close(() => process.exit(0)); });
