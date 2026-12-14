import fs from 'node:fs';

// Worker layout: dist-worker/apps/** holds the pages, dist-worker/_redirects holds the redirect rules.
fs.rmSync('dist-worker', { recursive: true, force: true });
fs.mkdirSync('dist-worker');
fs.cpSync('dist', 'dist-worker/apps', { recursive: true });
fs.renameSync('dist-worker/apps/_redirects', 'dist-worker/_redirects');
console.log('dist-worker ready');
// Worker 404 page is looked up at the asset root.
fs.copyFileSync('dist-worker/apps/404.html', 'dist-worker/404.html');
