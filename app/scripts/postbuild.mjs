import fs from 'node:fs';
fs.rmSync('dist-worker', { recursive: true, force: true });
fs.mkdirSync('dist-worker');
fs.cpSync('dist', 'dist-worker/app', { recursive: true });
console.log('dist-worker/app ready');
