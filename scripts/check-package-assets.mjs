#!/usr/bin/env node
/**
 * Fails when @leavittsoftware/web would carry brand artwork. The repo is public and the package is on npm, so logos,
 * brand marks and other artwork never belong here: sites provide their own.
 *
 * Checks:
 * 1. The files `npm pack` would publish from packages/web: no vector or document artwork (.svg, .ai, .eps, .pdf), and
 *    raster images only under the folders in IMAGE_FOLDERS.
 * 2. The text of those files and of packages/web's source: no inline SVG markup, SVG data URIs, Lit `svg` templates,
 *    or logo URLs other than the ones in ALLOWED_LOGO_URLS.
 *
 * Run from anywhere: `node scripts/check-package-assets.mjs`. Run it after `npm run build` to check the compiled files
 * too; the source is checked either way.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const packageDir = join(root, 'packages', 'web');

/** Artwork formats that may never ship. */
const FORBIDDEN_EXTENSIONS = new Set(['.svg', '.svgz', '.ai', '.eps', '.pdf']);
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.bmp', '.ico', '.tif', '.tiff']);
/** Package folders whose raster images are UI assets, not brand artwork. */
const IMAGE_FOLDERS = ['titanium/smart-attachment-input/images/'];
/** Logo URLs that predate this check (leavitt-app-logo and the company logo/mark fallbacks). Remove an entry once
 * nothing references it; never add one. */
const ALLOWED_LOGO_URLS = new Set([
  'https://cdn01.leavitt.com/public/files/4/logos/company-mark-57.svg',
  'https://cdn01.leavitt.com/public/files/4/logos/company-mark-57-dark.svg',
  'https://cdn01.leavitt.com/public/files/4/logos/lg-logo.svg',
  'https://cdn01.leavitt.com/public/files/4/logos/lg-logo-dark.svg',
  'https://cdn01.leavitt.com/public/files/4/logos/lg-mark.svg',
  'https://cdn01.leavitt.com/public/files/4/logos/lg-mark-dark.svg',
]);

const TEXT_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.css', '.scss', '.html']);
const CONTENT_RULES = [
  { name: 'inline SVG markup', pattern: /<svg[\s>/]/i },
  { name: 'SVG data URI', pattern: /data:image\/svg/i },
  { name: 'Lit svg template', pattern: /\bsvg`/ },
];
const LOGO_URL = /https?:\/\/[^\s'"`)]*\/logos\/[^\s'"`)]*/gi;

const toPosix = (path) => path.split(sep).join('/');

/** The paths (relative to packages/web) that `npm pack` would include. */
function packedFiles() {
  const output = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts', '--workspace', 'packages/web'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [result] = JSON.parse(output);
  return result.files.map((file) => file.path);
}

/** packages/web source files, skipping node_modules and generated declaration files. */
function sourceFiles(dir = packageDir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : sourceFiles(path);
    }
    const isSource = (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) || ['.css', '.scss', '.html'].includes(extname(entry.name));
    return isSource ? [toPosix(relative(packageDir, path))] : [];
  });
}

const problems = [];

const packed = packedFiles();
for (const path of packed) {
  const extension = extname(path).toLowerCase();
  if (FORBIDDEN_EXTENSIONS.has(extension)) {
    problems.push(`${path}: ${extension} files may not be published`);
  } else if (IMAGE_EXTENSIONS.has(extension) && !IMAGE_FOLDERS.some((folder) => path.startsWith(folder))) {
    problems.push(`${path}: images may only be published from ${IMAGE_FOLDERS.join(', ')}`);
  }
}

const textFiles = new Set([...packed.filter((path) => TEXT_EXTENSIONS.has(extname(path).toLowerCase())), ...sourceFiles()]);
for (const path of textFiles) {
  const file = join(packageDir, path);
  if (!existsSync(file)) {
    continue;
  }
  const text = readFileSync(file, 'utf8');
  for (const { name, pattern } of CONTENT_RULES) {
    if (pattern.test(text)) {
      problems.push(`${path}: contains ${name}`);
    }
  }
  for (const [url] of text.matchAll(LOGO_URL)) {
    if (!ALLOWED_LOGO_URLS.has(url)) {
      problems.push(`${path}: references logo URL ${url}`);
    }
  }
}

if (problems.length) {
  console.error(`Brand artwork check failed: @leavittsoftware/web must not contain logos or other brand artwork.\n`);
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  console.error(`\nSites provide their own logos. See "No brand artwork" in CLAUDE.md.`);
  process.exit(1);
}

console.log(`Brand artwork check passed: ${packed.length} packed files and ${textFiles.size} text files checked.`);
