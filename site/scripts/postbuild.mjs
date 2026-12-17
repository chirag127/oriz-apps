import { execSync } from 'node:child_process';
import fs from 'node:fs';

// Worker layout: dist-worker/apps/** holds the pages, dist-worker/_redirects holds the redirect rules.
fs.rmSync('dist-worker', { recursive: true, force: true });
fs.mkdirSync('dist-worker');
fs.cpSync('dist', 'dist-worker/apps', { recursive: true });
fs.renameSync('dist-worker/apps/_redirects', 'dist-worker/_redirects');
console.log('dist-worker ready');
// Worker 404 page is looked up at the asset root.
fs.copyFileSync('dist-worker/apps/404.html', 'dist-worker/404.html');

// Screen watch is a child site (base /apps/screen-watch) served by this same Worker.
const sw = '../subs/oriz-apps-screen-watch/site';
if (!fs.existsSync(`${sw}/package.json`)) throw new Error(`missing ${sw}: run git submodule update --init`);
if (!fs.existsSync(`${sw}/node_modules`)) execSync('pnpm install --frozen-lockfile', { cwd: sw, stdio: 'inherit' });
execSync('pnpm build', { cwd: sw, stdio: 'inherit' });
fs.cpSync(`${sw}/dist`, 'dist-worker/apps/screen-watch', { recursive: true });
console.log('screen-watch copied');
