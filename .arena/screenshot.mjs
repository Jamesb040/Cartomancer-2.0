/**
 * Arena verification harness (dev-only, not shipped).
 * ----------------------------------------------------------------------------
 * Renders the real application in jsdom (through Vite's transform pipeline)
 * with the real compiled Tailwind/CSS, then serialises each key surface to a
 * standalone HTML file under .arena/render/ for visual review.
 *
 *   node .arena/screenshot.mjs
 */

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const require = createRequire('/tmp/shot/');
const { JSDOM } = require('jsdom');

// ---- Use the production stylesheet (same bytes the browser gets) -----------
// Reading dist/assets/index-*.css is deterministic and includes every Tailwind
// utility, unlike transformRequest('/src/styles/index.css') which returns the
// unprocessed module graph.
const distAssets = path.resolve('dist/assets');
const cssFile = fs.existsSync(distAssets)
  ? fs.readdirSync(distAssets).filter((f) => /^index-.*\.css$/.test(f)).sort().pop()
  : null;
if (!cssFile) {
  console.error('No built stylesheet found — run `npx vite build` first.');
  process.exit(1);
}
const cssText = fs.readFileSync(path.join(distAssets, cssFile), 'utf8');
console.log('compiled css:', cssFile, cssText.length, 'bytes');

// ---- jsdom environment -----------------------------------------------------
const dom = new JSDOM(
  `<!doctype html><html data-theme="guildhall"><head><style>${cssText}</style></head>
   <body class="overflow-hidden"><div id="root"></div></body></html>`,
  { url: 'http://localhost:3000/', pretendToBeVisual: true, runScripts: 'outside-only' }
);
const { window } = dom;
global.window = window;
global.document = window.document;
try { Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true }); } catch {}
global.HTMLElement = window.HTMLElement;
global.HTMLCanvasElement = window.HTMLCanvasElement;
global.HTMLImageElement = window.HTMLImageElement;
global.Element = window.Element;
global.Node = window.Node;
global.Event = window.Event;
global.MouseEvent = window.MouseEvent;
global.KeyboardEvent = window.KeyboardEvent;
global.CustomEvent = window.CustomEvent;
global.DOMRect = window.DOMRect;
global.getComputedStyle = window.getComputedStyle.bind(window);
global.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
global.cancelAnimationFrame = (id) => clearTimeout(id);
global.devicePixelRatio = 1;
global.localStorage = window.localStorage;
global.sessionStorage = window.sessionStorage;
global.indexedDB = undefined;
global.Blob = window.Blob;
global.File = window.File;
global.FileReader = window.FileReader;
window.matchMedia = (q) => ({ matches: q.includes('dark'), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } });
global.matchMedia = window.matchMedia;

// Canvas stub
const gradient = { addColorStop() {} };
window.HTMLCanvasElement.prototype.getContext = function () {
  if (!this.__ctx) {
    this.__ctx = new Proxy({
      canvas: this,
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      createPattern: () => ({}),
      measureText: (t) => ({ width: (t?.length ?? 0) * 6 }),
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }),
    }, { get: (t, p) => (p in t ? t[p] : () => undefined), set: (t, p, v) => ((t[p] = v), true) });
  }
  return this.__ctx;
};
window.Element.prototype.getBoundingClientRect = function () {
  return { x: 0, y: 0, top: 0, left: 0, right: 1200, bottom: 800, width: 1200, height: 800, toJSON() { return this; } };
};
for (const prop of ['clientWidth', 'offsetWidth']) Object.defineProperty(window.HTMLElement.prototype, prop, { get: () => 1200, configurable: true });
for (const prop of ['clientHeight', 'offsetHeight']) Object.defineProperty(window.HTMLElement.prototype, prop, { get: () => 800, configurable: true });
window.URL.createObjectURL = () => 'blob:stub';
// jsdom has no Path2D. The app uses it for the opening scene's geometry, so
// provide a faithful no-op recorder — matching the real browser contract is
// what matters for these assertions.
class Path2DStub {
  constructor() { this.ops = 0; }
  moveTo() { this.ops++; }
  lineTo() { this.ops++; }
  closePath() { this.ops++; }
  arc() { this.ops++; }
  ellipse() { this.ops++; }
  rect() { this.ops++; }
}
window.Path2D = Path2DStub;
global.Path2D = Path2DStub;

window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
global.ResizeObserver = window.ResizeObserver;

// ---- Mount ----------------------------------------------------------------
const vite = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, plugins: [react(), tailwindcss()] });
const { createRoot } = await import('react-dom/client');
const React = (await import('react')).default;
const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
const { applyTheme } = await vite.ssrLoadModule('/src/utils/themeManager.ts');
applyTheme('guildhall');
createRoot(window.document.getElementById('root')).render(React.createElement(App));

const tick = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const byId = (id) => window.document.getElementById(id);
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

const outDir = path.resolve('.arena/render');
fs.mkdirSync(outDir, { recursive: true });

function snapshot(name) {
  const panelEl = window.document.getElementById('left-tool-settings-panel');
  console.log(`  [${name}] tool panel:`, panelEl ? panelEl.className.slice(0, 40) : 'MISSING',
    '| open flag path:', window.document.querySelectorAll('aside').length, 'asides');
  const html = window.document.documentElement.outerHTML
    .replace('<head>', `<head><meta charset="utf-8"><link rel="stylesheet" href="./compiled.css">`)
    .replace(/<style>[\s\S]*?<\/style>/, '');
  fs.writeFileSync(path.join(outDir, `${name}.html`), html);
  console.log('captured', name, html.length, 'bytes');
}

await tick(600);
snapshot('01-studio-guildhall');

// Sunlit parchment
click(byId('theme-swatch-parchment'));
await tick(250);
snapshot('02-studio-parchment');
click(byId('theme-swatch-guildhall'));
await tick(200);

// Tool drawer on the biome brush (already active → click toggles it; ensure open)
if (!window.document.getElementById('left-tool-settings-panel')) click(byId('tool-btn-brush'));
await tick(300);
snapshot('03-brush-drawer');

// Template gallery
click(byId('btn-map-menu-dropdown'));
await tick(120);
click(byId('menu-item-templates'));
await tick(400);
snapshot('04-template-gallery');
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await tick(150);

// Layers drawer open
click(byId('btn-toggle-layers-panel'));
await tick(300);
snapshot('05-layers-drawer');
click(byId('btn-toggle-layers-panel'));
await tick(120);

// Help codex
click(byId('btn-help-shortcuts'));
await tick(300);
snapshot('06-codex');
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await tick(120);

// Map menu popover
click(byId('btn-map-menu-dropdown'));
await tick(250);
snapshot('07-map-menu');

fs.writeFileSync(path.join(outDir, 'compiled.css'), cssText);
await vite.close();
console.log('done');
process.exit(0);
