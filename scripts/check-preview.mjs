// Regression check: editing a stylesheet must not remove pages or rebuild forever.
import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { root } from './build.mjs';
const cssPath = path.join(root, 'styles.css');
const original = await readFile(cssPath, 'utf8');
const child = spawn(process.execPath, ['scripts/serve.mjs', '--port=4174'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
let output = '', errors = '';
child.stdout.on('data', data => { output += data; });
child.stderr.on('data', data => { errors += data; });
async function until(predicate) {
  const deadline = Date.now() + 8000;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`Preview did not become ready. ${errors}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
try {
  await until(() => output.includes('Local:'));
  assert.equal((await fetch('http://127.0.0.1:4174/')).status, 200);
  await writeFile(cssPath, original + '\n/* local preview regression probe */\n');
  await until(() => output.includes('Updated.'));
  for (const route of ['/', '/photography.html', '/styles.css']) assert.equal((await fetch('http://127.0.0.1:4174' + route)).status, 200, route);
  await new Promise(resolve => setTimeout(resolve, 900));
  assert.equal((output.match(/Updated\./g) || []).length, 1, 'Generated output triggered another build.');
  assert.ok(!errors.includes('Build failed'), errors);
  console.log('PASS: live source rebuild preserves both pages and triggers no output-watch loop.');
} finally {
  child.kill();
  await new Promise(resolve => child.exitCode !== null ? resolve() : child.once('exit', resolve));
  await writeFile(cssPath, original);
}
