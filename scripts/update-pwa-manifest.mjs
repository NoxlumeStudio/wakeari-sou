import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const APP_ID = 'wakeari-sou';
const CACHE_PREFIX = 'wakeari-sou-';

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.aistudio',
  '.playwright-cli',
  'scripts',
  'dist'
]);

const EXCLUDED_ROOT_FILES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'bun.lock',
  'sw.js',
  'pwa-version.json',
  'README.md',
  'AI_DEVELOPMENT_GUIDE.md',
  '.nojekyll',
  '.gitignore',
  'metadata.json'
]);

const RUNTIME_EXTS = new Set([
  '.html',
  '.css',
  '.js',
  '.webmanifest',
  '.png',
  '.webp',
  '.jpg',
  '.jpeg',
  '.svg',
  '.ico',
  '.mp3',
  '.ogg',
  '.wav',
  '.woff2'
]);

function walkFiles(dir, relBase = '') {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...walkFiles(full, rel));
    } else if (entry.isFile()) {
      if (!relBase && EXCLUDED_ROOT_FILES.has(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!RUNTIME_EXTS.has(ext)) continue;
      results.push({ rel, full });
    }
  }
  return results;
}

function main() {
  const pkgPath = path.join(ROOT, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const baseVersion = pkg.version || '1.0.0';

  const files = walkFiles(ROOT).sort((a, b) => a.rel.localeCompare(b.rel));
  const hash = crypto.createHash('sha256');
  const coreAssets = ['./'];
  const mediaAssets = [];

  for (const file of files) {
    const buf = fs.readFileSync(file.full);
    hash.update(file.rel);
    hash.update('\0');
    hash.update(buf);
    hash.update('\0');

    const assetPath = `./${file.rel}`;
    // Large story CG illustrations are prefetched progressively in background to keep first install snappy
    if (file.rel.startsWith('assets/story/')) {
      mediaAssets.push(assetPath);
    } else {
      coreAssets.push(assetPath);
    }
  }

  const digest = hash.digest('hex').slice(0, 10);
  const appVersion = `${baseVersion}-${digest}`;

  const manifestBlock = [
    '/* PWA_MANIFEST_START */',
    `const APP_ID = ${JSON.stringify(APP_ID)};`,
    `const CACHE_PREFIX = ${JSON.stringify(CACHE_PREFIX)};`,
    `const APP_VERSION = ${JSON.stringify(appVersion)};`,
    `const CORE_ASSETS = ${JSON.stringify(coreAssets, null, 2)};`,
    `const MEDIA_ASSETS = ${JSON.stringify(mediaAssets, null, 2)};`,
    '/* PWA_MANIFEST_END */'
  ].join('\n');

  const swPath = path.join(ROOT, 'sw.js');
  const swSrc = fs.readFileSync(swPath, 'utf8');
  const pattern = /\/\* PWA_MANIFEST_START \*\/[\s\S]*?\/\* PWA_MANIFEST_END \*\//;
  if (!pattern.test(swSrc)) {
    throw new Error('Could not find PWA_MANIFEST_START/END markers in sw.js');
  }
  const updatedSw = swSrc.replace(pattern, manifestBlock);
  fs.writeFileSync(swPath, updatedSw, 'utf8');

  const versionInfo = {
    appId: APP_ID,
    version: appVersion,
    coreCount: coreAssets.length,
    mediaCount: mediaAssets.length
  };
  fs.writeFileSync(
    path.join(ROOT, 'pwa-version.json'),
    `${JSON.stringify(versionInfo, null, 2)}\n`,
    'utf8'
  );

  console.log(
    `[pwa-sync] Updated sw.js & pwa-version.json -> version=${appVersion} (core=${coreAssets.length}, media=${mediaAssets.length})`
  );
}

main();
