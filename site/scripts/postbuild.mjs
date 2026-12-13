import fs from 'node:fs';
// vite-pwa generateSW has no importScripts option here, so add the push handler to sw.js.
const sw = fs.readFileSync('dist/sw.js', 'utf8');
if (!sw.includes("importScripts('/app/push-sw.js')")) fs.writeFileSync('dist/sw.js', `${sw}\nimportScripts('/app/push-sw.js');\n`);
fs.rmSync('dist-worker', { recursive: true, force: true });
fs.mkdirSync('dist-worker');
fs.cpSync('dist', 'dist-worker/app', { recursive: true });
console.log('dist-worker/app ready');
