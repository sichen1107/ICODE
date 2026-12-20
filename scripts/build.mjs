import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
const srcDir = path.join(root, 'src');
const publicDir = path.join(root, 'public');
const assetsDir = path.join(publicDir, 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

const hash = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);

const jsResult = await build({
  entryPoints: [path.join(srcDir, 'app.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['safari15', 'chrome100'],
  charset: 'utf8',
  legalComments: 'none',
  write: false
});
const jsBuf = Buffer.from(jsResult.outputFiles[0].contents);
const jsName = `app.${hash(jsBuf)}.js`;
fs.writeFileSync(path.join(assetsDir, jsName), jsBuf);

const cssResult = await build({
  entryPoints: [path.join(srcDir, 'style.css')],
  bundle: true,
  minify: true,
  loader: { '.css': 'css' },
  write: false
});
const cssBuf = Buffer.from(cssResult.outputFiles[0].contents);
const cssName = `app.${hash(cssBuf)}.css`;
fs.writeFileSync(path.join(assetsDir, cssName), cssBuf);

let swSource = fs.readFileSync(path.join(srcDir, 'sw.js'), 'utf8');
const cacheName = 'mykkcode-' + hash(Buffer.concat([jsBuf, cssBuf]));
const precache = ['/', `/assets/${jsName}`, `/assets/${cssName}`,
  '/icons/icon-180.png', '/icons/icon-192.png'];
swSource = swSource
  .replace('__CACHE_NAME__', cacheName)
  .replace('__PRECACHE__', JSON.stringify(precache));
const swResult = await build({
  stdin: { contents: swSource, resolveDir: srcDir, loader: 'js' },
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['safari15', 'chrome100'],
  write: false
});
const swBuf = Buffer.from(swResult.outputFiles[0].contents);
fs.writeFileSync(path.join(publicDir, 'sw.js'), swBuf);

let html = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
html = html.replace('__APP_CSS__', `/assets/${cssName}`).replace('__APP_JS__', `/assets/${jsName}`);
fs.writeFileSync(path.join(publicDir, 'index.html'), html, 'utf8');

// Clean old hashed assets
for (const f of fs.readdirSync(assetsDir)) {
  if ((f.startsWith('app.') && f.endsWith('.js') && f !== jsName) ||
      (f.startsWith('app.') && f.endsWith('.css') && f !== cssName)) {
    fs.rmSync(path.join(assetsDir, f), { force: true });
  }
}

console.log('Built:');
console.log('  index.html');
console.log('  sw.js', swBuf.length, 'bytes');
console.log('  assets/' + jsName, jsBuf.length, 'bytes');
console.log('  assets/' + cssName, cssBuf.length, 'bytes');
