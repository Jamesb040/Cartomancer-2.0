/**
 * Arena verification harness (dev-only, not shipped).
 * ----------------------------------------------------------------------------
 * Audits the *production build* stylesheet against the class names actually
 * rendered by the jsdom captures: every utility the UI emits must have a rule.
 *
 *   node .arena/audit.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const distDir = 'dist/assets';
const cssFile = fs.readdirSync(distDir).find((f) => /^index-.*\.css$/.test(f));
const css = fs.readFileSync(path.join(distDir, cssFile), 'utf8');
console.log(`auditing dist/assets/${cssFile} (${(css.length / 1024).toFixed(1)} kB)`);

const escapeClass = (token) => '.' + token.replace(/([^A-Za-z0-9_-])/g, '\\$1');

const used = new Map();
const sourceOf = new Map();
const renderDir = '.arena/render';
for (const file of fs.readdirSync(renderDir).filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(renderDir, file), 'utf8');
  for (const match of html.matchAll(/class="([^"]*)"/g)) {
    for (const token of match[1].replace(/&amp;/g, '&').split(/\s+/)) {
      if (!token) continue;
      used.set(token, (used.get(token) ?? 0) + 1);
      if (!sourceOf.has(token)) sourceOf.set(token, file);
    }
  }
}

// Also scan every class token in source JSX (catches screens that were not
// captured in the jsdom pass, e.g. tool-specific drawers).
import { execSync } from 'node:child_process';
const files = execSync("ls src/components/*.tsx", { encoding: 'utf8' }).trim().split('\n').concat(['src/App.tsx']);
for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  // className="..." | className={`...`} | className={'...'} | ternaries inside template strings
  const chunks = [...src.matchAll(/(?:className=(?:"([^"]*)"|\{`([^`]*)`\}|\{["']([^"']*)["']\}))|(?:'(\s*(?:[a-z0-9:!\[\]/.#%_(),-]+\s){2,})'|"(\s*(?:[a-z0-9:!\[\]/.#%_(),-]+\s){2,})")/g)];
  for (const m of chunks) {
    const text = m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? '';
    for (const token of text.split(/\s+/)) {
      if (!/^[a-z!]/.test(token)) continue;
      // skip JS code fragments (property accesses, literal keys, keywords)
      if (/[.:=]$/.test(token) || token.includes('.') || /^(true|false|null|undefined|let|const|return|else|if)\b/.test(token)) continue;
      if (/^(label|title|name|val|key|mode|hex|desc|bg|color|border|width|height|style|text|tone|preset|prof|st|res|fmt|sz|choose|seamless|texture|the|n|int|p|g|c|m|s|t)\b/.test(token) && token.length < 20 && !/[\[\]\/]/.test(token)) continue;
      if (token.includes('${') || token.includes('{') || token.includes('}')) continue;
      if (!/^[a-z0-9:!\[\]/.#%_(),-]+$/.test(token)) continue;
      if (!used.has(token)) { used.set(token, 1); sourceOf.set(token, file); }
    }
  }
}

const IGNORE = /^(lucide|lucide-[\w-]+|group|peer|sr-only|divide-y|space-y-[\d.]+|space-x-[\d.]+|overflow-ellipsis)$/;
const missing = [];
for (const [token, count] of used) {
  if (IGNORE.test(token)) continue;
  if (css.includes(escapeClass(token))) continue;
  missing.push({ token, count, file: sourceOf.get(token) });
}

console.log(`distinct classes rendered: ${used.size}`);
console.log(`classes without a rule   : ${missing.length}`);
for (const { token, count, file } of missing.sort((a, b) => b.count - a.count)) {
  console.log(`  ${String(count).padStart(3)}×  ${token}  (${file})`);
}

// Sanity: core tokens present in the build
for (const probe of ['--surface-1', '--brass', 'Fraunces Variable', 'Alegreya Sans', '.cm-modal', '.cm-tool-btn', '.studio-viewport-grid']) {
  console.log(`${css.includes(probe) ? 'OK ' : 'MISSING'} ${probe}`);
}

process.exit(missing.length === 0 ? 0 : 1);
