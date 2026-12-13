// Takes store screenshots of the built app with Playwright on localhost. Nothing is deployed.
// Usage: node release/screenshots.mjs --dist site/dist --out store/screenshots [--base /app]
// Env: BROWSER_CHANNEL (for example msedge). Without it Playwright uses its own Chromium.
// Sizes follow the store rules: Microsoft Store wants 1366x768 or larger, Play wants 1080x1920 phone.

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { isMain } from './lib/cli.mjs';
import { serveDir } from './lib/static-server.mjs';

export const SIZES = [
  { name: 'desktop', width: 1920, height: 1080, scale: 1 },
  { name: 'phone', width: 540, height: 960, scale: 2 },
];

export const SHOTS = [
  { name: 'dashboard', hash: '#/' },
  { name: 'favorites', hash: '#/favorites' },
  { name: 'history', hash: '#/history' },
  { name: 'settings', hash: '#/settings' },
];

const MIN_BYTES = 5000;

export async function takeScreenshots({ dist, out, base = '/app' }) {
  fs.rmSync(out, { recursive: true, force: true });
  const site = await serveDir(dist, base);
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
  const written = [];
  try {
    for (const size of SIZES) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: size.scale,
        serviceWorkers: 'block',
        colorScheme: 'light',
      });
      const page = await context.newPage();
      let index = 1;
      for (const shot of SHOTS) {
        await page.goto(`http://127.0.0.1:${site.port}${base}/${shot.hash}`, { waitUntil: 'load' });
        await page.waitForSelector('h1');
        await page.waitForLoadState('networkidle');
        const file = path.join(out, size.name, `${String(index).padStart(2, '0')}-${shot.name}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file });
        const bytes = fs.statSync(file).size;
        if (bytes < MIN_BYTES) throw new Error(`${file} is only ${bytes} bytes; the page is probably blank`);
        written.push(file);
        index += 1;
      }
      await context.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
  return written;
}

if (isMain(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      dist: { type: 'string', default: 'site/dist' },
      out: { type: 'string', default: 'store/screenshots' },
      base: { type: 'string', default: '/app' },
    },
  });
  const files = await takeScreenshots(values);
  for (const f of files) console.log(f);
}

