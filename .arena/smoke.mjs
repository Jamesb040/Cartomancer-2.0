/**
 * Arena verification harness (dev-only, not shipped).
 * ----------------------------------------------------------------------------
 * Mounts the real application inside jsdom, stubs the browser APIs that jsdom
 * lacks (canvas 2D contexts, IndexedDB, matchMedia), then exercises the UI:
 * boot render, tool switching, theme toggle + persistence, template gallery,
 * layers drawer, escape handling and a simulated paint stroke on the canvas.
 *
 * Run: node .arena/smoke.mjs
 */

import { createRequire } from 'node:module';
const require = createRequire('/tmp/shot/');
const { JSDOM } = require('jsdom');
import fs from 'node:fs';
import path from 'node:path';

const dom = new JSDOM(
  `<!doctype html><html data-theme="guildhall"><head></head><body class="overflow-hidden"><div id="root"></div></body></html>`,
  { url: 'http://localhost:3000/', pretendToBeVisual: true, runScripts: 'outside-only' }
);

const { window } = dom;

// ---- Global bridge ---------------------------------------------------------
global.window = window;
global.document = window.document;
try { Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true }); } catch { /* Node owns navigator in v22 */ }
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
global.IDBKeyRange = undefined;
global.Blob = window.Blob;
global.File = window.File;
global.FileReader = window.FileReader;
global.FormData = window.FormData;
global.performance = globalThis.performance;
global.location = window.location;
global.document = window.document;
global.IS_REACT_ACT_ENVIRONMENT = false;

// matchMedia stub
window.matchMedia = window.matchMedia || ((query) => ({
  matches: query.includes('dark'),
  media: query,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return false; },
}));
global.matchMedia = window.matchMedia;

// ---- Canvas 2D stub --------------------------------------------------------
const makeGradient = {
  addColorStop() {},
};
function makeContext(canvas) {
  const handler = {
    get(target, prop) {
      if (prop in target) return target[prop];
      // Methods commonly used by the render pipeline — all no-ops.
      return () => undefined;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  };
  const base = {
    canvas,
    createLinearGradient: () => makeGradient,
    createRadialGradient: () => makeGradient,
    createPattern: () => ({}),
    measureText: (text) => ({ width: (text?.length ?? 0) * 6, actualBoundingBoxAscent: 6 }),
    getImageData: (x, y, w, h) => ({
      data: new Uint8ClampedArray(Math.max(1, w * h * 4)),
      width: w,
      height: h,
    }),
    putImageData() {},
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    setTransform() {},
    save() {},
    restore() {},
    drawImage() {},
  };
  return new Proxy(base, handler);
}
window.HTMLCanvasElement.prototype.getContext = function getContext(type) {
  if (!this.__ctx) this.__ctx = makeContext(this);
  return type === '2d' ? this.__ctx : null;
};
Object.defineProperty(window.HTMLCanvasElement.prototype, 'toDataURL', {
  value: () => 'data:image/png;base64,',
  writable: true,
});
window.HTMLCanvasElement.prototype.toBlob = function (cb) {
  cb(new window.Blob([''], { type: 'image/png' }));
};
window.Element.prototype.scrollIntoView = () => {};

// getBoundingClientRect — pretend every canvas is 1200x800 on screen.
window.Element.prototype.getBoundingClientRect = function () {
  return {
    x: 0, y: 0, top: 0, left: 0, right: 1200, bottom: 800,
    width: 1200, height: 800, toJSON() { return this; },
  };
};
Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get: () => 1200, configurable: true });
Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { get: () => 800, configurable: true });
Object.defineProperty(window.HTMLElement.prototype, 'offsetWidth', { get: () => 1200, configurable: true });
Object.defineProperty(window.HTMLElement.prototype, 'offsetHeight', { get: () => 800, configurable: true });

window.Image.prototype.decode = () => Promise.resolve();
Object.defineProperty(window.Image.prototype, 'src', {
  set(value) {
    this._src = value;
    setTimeout(() => this.onload && this.onload(), 0);
  },
  get() { return this._src; },
});

// IndexedDB / URL / misc
window.indexedDB = undefined;
window.URL.createObjectURL = () => 'blob:stub';
window.URL.revokeObjectURL = () => {};
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
global.ResizeObserver = window.ResizeObserver;
window.OffscreenCanvas = undefined;
window.localStorage.clear();

// ---- Load & boot -----------------------------------------------------------
// Load the app through Vite's SSR pipeline so `import.meta.glob` and the
// stylesheet imports behave exactly as they do in the real build.
const { createServer } = await import('vite');
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  configFile: false,
  root: process.cwd(),
  plugins: [(await import('@vitejs/plugin-react')).default(), (await import('@tailwindcss/vite')).default()],
  resolve: { alias: { '@': process.cwd() } },
  css: { postcss: {} },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});
const { createRoot } = await import('react-dom/client');
const React = (await import('react')).default;
const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
const { applyTheme } = await vite.ssrLoadModule('/src/utils/themeManager.ts');

applyTheme('guildhall');

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const container = window.document.getElementById('root');
const root = createRoot(container);
const tick = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const click = (el) => {
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
};
const byId = (id) => window.document.getElementById(id);
const $ = (sel) => window.document.querySelector(sel);

// Silence expected canvas/network noise but surface real errors.
const realErrors = [];
const originalError = console.error;
console.error = (...args) => {
  const msg = String(args[0] ?? '');
  if (/not implemented|Could not parse CSS|Failed to load resource|act\(/.test(msg)) return;
  realErrors.push(msg);
  originalError(...args);
};

root.render(React.createElement(App));
await tick(400);

check('App mounts without throwing', byId('cartomancer-app') !== null);
check('Navbar renders with crafted brand', byId('main-navbar') !== null && !!$('.cm-brand-wordmark'));
// Regression guard: the three navbar groups must not all be shrink-0, or they
// overlap each other on narrower windows. Below 1200px the centre group is
// hidden and its controls are available inside the Map Menu.
check('Navbar centre controls collapse instead of overflowing',
  byId('main-navbar').querySelectorAll('.min-\\[1200px\\]\\:flex').length === 1 ||
  !!byId('main-navbar').innerHTML.includes('min-[1200px]:flex'),
  'centre group responsive class');
click(byId('btn-map-menu-dropdown'));
await tick(80);
check('Map Menu carries view controls for narrow windows',
  byId('menu-item-zoom-in') !== null && byId('menu-item-undo') !== null &&
  byId('menu-item-topography') !== null);
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await tick(80);
check('Tool rail renders all tools', window.document.querySelectorAll('[id^="tool-btn-"]').length === 10,
  `${window.document.querySelectorAll('[id^="tool-btn-"]').length} buttons`);
check('Active tool carries pressed-stamp state', $('.cm-tool-btn[data-active="true"]') !== null);
check('Map stage + sheet frame both mounted', byId('map-stage') !== null && byId('map-sheet-frame') !== null);

// Regression guard: the decorative paper frame must never take part in
// layout or paint above the artwork. It once declared `position: relative`
// in unlayered CSS, which defeated Tailwind's `absolute` utility and dropped
// an opaque sheet on top of the whole canvas.
{
  const frameStyle = byId('map-sheet-frame').getAttribute('style') ?? '';
  const frameClass = byId('map-sheet-frame').className;
  const stageClass = byId('map-stage').className;
  check('Sheet frame is absolutely positioned (never in flow)',
    /(^|\s)absolute(\s|$)/.test(frameClass) && !/(^|\s)relative(\s|$)/.test(frameClass),
    frameClass);
  check('Sheet frame is free of inline layout offsets',
    !/\b(top|left|margin|padding)\s*:/.test(frameStyle.replace(/translate3d|scale/g, '')),
    frameStyle.slice(0, 80));
  check('Canvas stage stacks above the decorative sheet',
    /z-\[2\]/.test(stageClass) && /z-\[1\]/.test(frameClass),
    `stage="${stageClass}" frame="${frameClass}"`);
}
check('Canvas keeps its original dimensions', byId('main-map-canvas').width === 2200 && byId('main-map-canvas').height === 1400,
  `${byId('main-map-canvas').width}×${byId('main-map-canvas').height}`);
check('Telemetry HUD dock rendered', byId('hud-telemetry') !== null);
check('Minimap navigator rendered', byId('minimap-navigator') !== null);
check('Theme swatches rendered', window.document.querySelectorAll('[id^="theme-swatch-"]').length === 2);

// --- Tool switching ---------------------------------------------------------
click(byId('tool-btn-stamp'));
await tick(120);
check('Switching to Stamp tool updates active state',
  byId('tool-btn-stamp').getAttribute('data-active') === 'true');
const panel = byId('left-tool-settings-panel');
check('Tool options drawer is present', panel !== null);
const panelTitle = panel?.querySelector('h3')?.textContent ?? '';
check('Tool options drawer reflects new tool', panelTitle.toLowerCase().includes('stamp'), panelTitle.trim());

click(byId('tool-btn-mask'));
await tick(120);
check('Switching to Landmass Sculptor works', byId('tool-btn-mask').getAttribute('data-active') === 'true');

// --- Theme toggle ----------------------------------------------------------
click(byId('theme-swatch-parchment'));
await tick(120);
check('Theme toggle paints <html data-theme="parchment">',
  window.document.documentElement.getAttribute('data-theme') === 'parchment');
check('Theme choice persists to localStorage',
  window.localStorage.getItem('cartomancer_ui_theme') === 'parchment');
click(byId('theme-swatch-guildhall'));
await tick(120);
check('Theme toggles back to guild hall',
  window.document.documentElement.getAttribute('data-theme') === 'guildhall');

// --- Keyboard: Shift+L flips theme ----------------------------------------
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'L', shiftKey: true, bubbles: true }));
await tick(120);
check('Shift+L flips the workshop lighting',
  window.document.documentElement.getAttribute('data-theme') === 'parchment');
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'L', shiftKey: true, bubbles: true }));
await tick(120);

// --- Template gallery -----------------------------------------------------
click(byId('btn-map-menu-dropdown'));
await tick(80);
click(byId('menu-item-templates'));
await tick(150);
check('Template gallery opens', byId('templates-modal') !== null);
check('Gallery shows four illustrated realms',
  window.document.querySelectorAll('[id^="template-card-"]').length === 4,
  `${window.document.querySelectorAll('[id^="template-card-"]').length} cards`);
check('Template thumbnails render as SVG scenes',
  window.document.querySelectorAll('#templates-modal svg').length >= 4);
check('Gallery has storybook copy', ($('#templates-modal .cm-modal-title')?.textContent ?? '').includes('Choose Your Realm'));

// Apply the Verdant Reach template
click(byId('template-card-verdant_reach'));
await tick(250);
check('Gallery closes after choosing a realm', byId('templates-modal') === null);
const nameInput = byId('project-name-input');
check('Chosen template renames the project', nameInput.value === 'The Verdant Reach', nameInput.value);

// Escape closes the gallery
click(byId('btn-map-menu-dropdown'));
await tick(80);
click(byId('menu-item-templates'));
await tick(150);
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await tick(120);
check('Escape closes the template gallery', byId('templates-modal') === null);

// --- Layers drawer --------------------------------------------------------
click(byId('btn-toggle-layers-panel'));
await tick(120);
check('Layers drawer opens', byId('layers-inspector-drawer') !== null);
const eyeBtn = byId('btn-layer-visibility-terrain');
click(eyeBtn);
await tick(120);
check('Layer visibility toggle is responsive (aria-pressed flips)',
  eyeBtn.getAttribute('aria-pressed') === 'false', `aria-pressed=${eyeBtn.getAttribute('aria-pressed')}`);
click(eyeBtn);
await tick(80);
click(byId('btn-toggle-layers-panel'));
await tick(120);
check('Layers drawer closes', byId('layers-inspector-drawer') === null);

// --- Guided paint stroke on the viewport --------------------------------
click(byId('tool-btn-brush'));
await tick(120);
const viewport = byId('map-viewport');
const stroke = (type, x, y) => viewport.dispatchEvent(new window.MouseEvent(type, {
  bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, buttons: 1,
}));
stroke('mousedown', 400, 300);
for (let i = 0; i < 6; i++) stroke('mousemove', 400 + i * 12, 300 + i * 5);
stroke('mouseup', 472, 330);
await tick(150);
check('Brush stroke runs without throwing', realErrors.length === 0, realErrors[0] ?? '');

// --- Help modal -----------------------------------------------------------
click(byId('btn-help-shortcuts'));
await tick(150);
check('Shortcuts codex opens', byId('help-shortcuts-modal') !== null);
check('Codex uses warm shell classes', ($('#help-shortcuts-modal')?.className ?? '').includes('cm-modal'));
window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await tick(120);
check('Escape closes the codex', byId('help-shortcuts-modal') === null);

// --- Export modal ---------------------------------------------------------
click(byId('btn-export-map'));
await tick(200);
check('Export dialog opens', byId('export-modal') !== null);
check('Export dialog is a warm modal', ($('#export-modal')?.className ?? '').includes('cm-modal'));
click($('#export-modal .cm-modal-close'));
await tick(120);
check('Export dialog closes', byId('export-modal') === null);

// --- Undo / redo ----------------------------------------------------------
const undoBtn = byId('btn-undo');
const wasEnabled = !undoBtn.disabled;
click(undoBtn);
await tick(150);
check('Undo is wired', !wasEnabled || !byId('btn-redo').disabled, `wasEnabled=${wasEnabled}`);

// --- Console hygiene ------------------------------------------------------
check('No unexpected console errors during the session', realErrors.length === 0,
  realErrors.slice(0, 2).join(' | '));

const passed = results.filter((r) => r.ok).length;
console.log(`\n${passed}/${results.length} checks passed`);
if (passed !== results.length) process.exitCode = 1;
process.exit(passed === results.length ? 0 : 1);
