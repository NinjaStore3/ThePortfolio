// Puts the Google tag (scripts/google-tag.html) at the top of the <head> of every page.
//
//   npm run tag
//
// The site is plain HTML with no shared layout, so this is the one place the tag lives:
// edit scripts/google-tag.html and run this again. It replaces the block between the
// google-tag markers, or adds it right after <meta charset> (the top of the <head>).
// The service and content page generators run it after writing their pages.
// tools/ (internal build pages) and scripts/ are skipped.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'tools', 'scripts']);
const START = '<!-- google-tag:start (from scripts/google-tag.html, added by `npm run tag`: edit it there) -->';
const END = '<!-- google-tag:end -->';

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name) || entry.name.startsWith('.')) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await htmlFiles(p));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const snippet = (await readFile(path.join(root, 'scripts', 'google-tag.html'), 'utf8')).trim();
const block = (indent) => [START, ...snippet.split('\n'), END].map((l) => indent + l).join('\n');
const existing = /^([ \t]*)<!-- google-tag:start[^\n]*-->[\s\S]*?<!-- google-tag:end -->/m;
const anchor = /^([ \t]*)<meta charset="[^"]*">/m;

let changed = 0;
for (const file of await htmlFiles(root)) {
  const html = await readFile(file, 'utf8');
  let next;
  if (existing.test(html)) next = html.replace(existing, (_, indent) => block(indent));
  else {
    const m = html.match(anchor);
    if (!m) { console.warn('no <meta charset> in', path.relative(root, file)); continue; }
    const indent = m[1];
    next = html.replace(anchor, (line) => line + '\n' + block(indent));
  }
  if (next !== html) { await writeFile(file, next); changed++; }
}
console.log(`google tag: ${changed} page(s) updated`);
