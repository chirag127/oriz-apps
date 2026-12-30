import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { packageWorker } from '../scripts/postbuild.mjs';

test('worker layout contains the hub, root redirect rules and root 404', () => {
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/index.html', import.meta.url)));
  assert.equal(
    fs.readFileSync(new URL('../dist-worker/_redirects', import.meta.url), 'utf8'),
    fs.readFileSync(new URL('../dist/_redirects', import.meta.url), 'utf8'),
  );
  assert.equal(
    fs.readFileSync(new URL('../dist-worker/404.html', import.meta.url), 'utf8'),
    fs.readFileSync(new URL('../dist/404.html', import.meta.url), 'utf8'),
  );
  assert.ok(!fs.existsSync(new URL('../dist-worker/apps/_redirects', import.meta.url)));
});

test('screen watch child site is copied into the worker layout', () => {
  assert.equal(
    fs.readFileSync(new URL('../dist-worker/apps/screen-watch/index.html', import.meta.url), 'utf8'),
    fs.readFileSync(new URL('../../subs/oriz-apps-screen-watch/site/dist/index.html', import.meta.url), 'utf8'),
  );
  assert.equal(
    fs.readFileSync(new URL('../dist-worker/apps/screen-watch/data/stocks.json', import.meta.url), 'utf8'),
    fs.readFileSync(new URL('../../subs/oriz-apps-screen-watch/data/stocks.json', import.meta.url), 'utf8'),
  );
});

function put(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function tree(directory) {
  const entries = {};
  for (const name of fs.readdirSync(directory).sort()) {
    const file = path.join(directory, name);
    entries[name] = fs.lstatSync(file).isDirectory() ? tree(file) : fs.readFileSync(file, 'utf8');
  }
  return entries;
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'oriz-apps-package-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const siteDir = path.join(root, 'site');
  const child = path.join(root, 'subs', 'oriz-apps-screen-watch', 'site');
  const destination = path.join(siteDir, 'dist-worker');
  put(path.join(siteDir, 'dist', 'index.html'), '<h1>Apps</h1>');
  put(path.join(siteDir, 'dist', '404.html'), '<h1>Hub not found</h1>');
  put(path.join(siteDir, 'dist', '_redirects'), '/apps /apps/ 301\n');
  put(path.join(siteDir, 'dist', '_astro', 'hub.css'), 'body { color: black; }');
  put(path.join(destination, 'apps', 'index.html'), '<h1>Previous complete hub</h1>');
  put(path.join(destination, 'apps', 'screen-watch', 'index.html'), '<h1>Previous child</h1>');
  put(path.join(destination, '_redirects'), '/old /apps/ 301\n');
  put(path.join(destination, '404.html'), '<h1>Previous not found</h1>');
  put(path.join(child, 'package.json'), '{"type":"module"}');
  put(path.join(child, 'astro.config.mjs'), 'export default {};');
  put(path.join(child, '..', 'data', 'stocks.json'), '{"stocks":[{"symbol":"PUBLIC"}]}\n');
  // Tiny local CLI fixture exercises the real subprocess boundary without Astro,
  // a package manager, providers, or a build of any repository source.
  put(path.join(child, 'node_modules', 'astro', 'bin', 'astro.mjs'), `
import assert from 'node:assert/strict';
import fs from 'node:fs';
assert.deepEqual(process.argv.slice(2), ['build']);
assert.equal(process.env.ASTRO_TELEMETRY_DISABLED, '1');
assert.equal(process.env.CI, 'true');
assert.equal(process.env.ORIZ_TEST_SECRET, undefined);
assert.equal(process.env.NODE_OPTIONS, undefined);
fs.writeFileSync('build-ran', 'yes');
if (fs.existsSync('fail-build')) process.exit(7);
fs.mkdirSync('dist/_astro', { recursive: true });
fs.writeFileSync('dist/index.html', '<h1>Screen watch</h1>');
fs.writeFileSync('dist/_astro/child.css', 'body { color: blue; }');
`);
  put(path.join(child, 'scripts', 'copy-data.mjs'), `
import fs from 'node:fs';
fs.writeFileSync('copy-ran', 'yes');
if (fs.existsSync('fail-data')) process.exit(8);
fs.mkdirSync('dist/data', { recursive: true });
fs.copyFileSync('../data/stocks.json', 'dist/data/stocks.json');
`);
  const previous = tree(destination);
  const preserved = () => {
    assert.deepEqual(tree(destination), previous);
    assert.deepEqual(fs.readdirSync(siteDir).filter((name) => name.startsWith('.dist-worker-')), []);
  };
  return { root, siteDir, child, destination, previous, preserved };
}

test('packaging replaces the complete hub and child only after both build steps succeed', (t) => {
  const f = fixture(t);
  const inherited = { ORIZ_TEST_SECRET: process.env.ORIZ_TEST_SECRET, NODE_OPTIONS: process.env.NODE_OPTIONS };
  process.env.ORIZ_TEST_SECRET = 'synthetic-do-not-inherit';
  process.env.NODE_OPTIONS = '--invalid-packaging-test-option';
  try {
    assert.equal(packageWorker({ siteDir: f.siteDir }), f.destination);
  } finally {
    for (const [key, value] of Object.entries(inherited)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
  assert.deepEqual(tree(f.destination), {
    '404.html': '<h1>Hub not found</h1>',
    _redirects: '/apps /apps/ 301\n',
    apps: {
      '404.html': '<h1>Hub not found</h1>',
      _astro: { 'hub.css': 'body { color: black; }' },
      'index.html': '<h1>Apps</h1>',
      'screen-watch': {
        _astro: { 'child.css': 'body { color: blue; }' },
        data: { 'stocks.json': '{"stocks":[{"symbol":"PUBLIC"}]}\n' },
        'index.html': '<h1>Screen watch</h1>',
      },
    },
  });
  assert.equal(fs.readFileSync(path.join(f.child, 'build-ran'), 'utf8'), 'yes');
  assert.equal(fs.readFileSync(path.join(f.child, 'copy-ran'), 'utf8'), 'yes');
  assert.deepEqual(fs.readdirSync(f.siteDir).filter((name) => name.startsWith('.dist-worker-')), []);
});

test('packaging passes mixed-case allowed environment variables to the build', (t) => {
  const f = fixture(t);
  const key = 'TmPdIr';
  const previous = process.env[key];
  fs.appendFileSync(path.join(f.child, 'node_modules', 'astro', 'bin', 'astro.mjs'), `\nassert.equal(process.env.${key}, 'mixed-case-temp');\n`);
  process.env[key] = 'mixed-case-temp';
  try {
    packageWorker({ siteDir: f.siteDir });
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
  assert.equal(fs.readFileSync(path.join(f.destination, 'apps', 'screen-watch', 'index.html'), 'utf8'), '<h1>Screen watch</h1>');
});

for (const kind of ['node_modules', 'astro', 'CLI directory', 'CLI']) {
  test(`packaging rejects escaping ${kind} link before executing or replacing output`, (t) => {
    const f = fixture(t);
    const external = fs.mkdtempSync(path.join(os.tmpdir(), 'oriz-apps-external-'));
    t.after(() => fs.rmSync(external, { recursive: true, force: true }));
    const modules = path.join(f.child, 'node_modules');
    const link = kind === 'node_modules' ? modules : kind === 'astro' ? path.join(modules, 'astro') : kind === 'CLI directory' ? path.join(modules, 'astro', 'bin') : path.join(modules, 'astro', 'bin', 'astro.mjs');
    const target = path.join(external, kind === 'CLI' ? 'astro.mjs' : kind);
    const externalCli = kind === 'node_modules' ? path.join(target, 'astro', 'bin', 'astro.mjs') : kind === 'astro' ? path.join(target, 'bin', 'astro.mjs') : kind === 'CLI directory' ? path.join(target, 'astro.mjs') : target;
    const marker = path.join(external, 'executed');
    put(externalCli, `import fs from 'node:fs'; fs.writeFileSync(${JSON.stringify(marker)}, 'yes');`);
    fs.rmSync(link, { recursive: true, force: true });
    try {
      fs.symlinkSync(target, link, kind === 'CLI' ? 'file' : process.platform === 'win32' ? 'junction' : 'dir');
    } catch (error) {
      if (kind === 'CLI' && process.platform === 'win32' && ['EPERM', 'EACCES'].includes(error.code)) {
        t.skip('File symlinks require Windows permission');
        return;
      }
      throw error;
    }
    assert.throws(() => packageWorker({ siteDir: f.siteDir }), kind === 'node_modules' ? /Symlink in packaging path/ : /Astro CLI escapes node_modules/);
    assert.ok(!fs.existsSync(marker));
    assert.ok(!fs.existsSync(path.join(f.child, 'build-ran')));
    assert.ok(!fs.existsSync(path.join(f.child, 'copy-ran')));
    f.preserved();
  });
}

test('packaging accepts a contained pnpm-style Astro package junction', (t) => {
  const f = fixture(t);
  const modules = path.join(f.child, 'node_modules');
  const astro = path.join(modules, 'astro');
  const target = path.join(modules, '.pnpm', 'astro@fixture', 'node_modules', 'astro');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.renameSync(astro, target);
  fs.symlinkSync(target, astro, process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(packageWorker({ siteDir: f.siteDir }), f.destination);
  assert.equal(fs.readFileSync(path.join(f.child, 'build-ran'), 'utf8'), 'yes');
  assert.equal(fs.readFileSync(path.join(f.child, 'copy-ran'), 'utf8'), 'yes');
  assert.equal(fs.readFileSync(path.join(f.destination, 'apps', 'screen-watch', 'index.html'), 'utf8'), '<h1>Screen watch</h1>');
  assert.equal(fs.readFileSync(path.join(f.destination, 'apps', 'screen-watch', 'data', 'stocks.json'), 'utf8'), '{"stocks":[{"symbol":"PUBLIC"}]}\n');
});

for (const prerequisite of [
  ['hub entry', 'dist/index.html'],
  ['hub redirects', 'dist/_redirects'],
  ['hub 404', 'dist/404.html'],
  ['child manifest', '../subs/oriz-apps-screen-watch/site/package.json'],
  ['child config', '../subs/oriz-apps-screen-watch/site/astro.config.mjs'],
  ['installed CLI', '../subs/oriz-apps-screen-watch/site/node_modules/astro/bin/astro.mjs'],
  ['copy script', '../subs/oriz-apps-screen-watch/site/scripts/copy-data.mjs'],
  ['public snapshot', '../subs/oriz-apps-screen-watch/data/stocks.json'],
]) {
  test(`packaging preserves previous output when ${prerequisite[0]} is missing`, (t) => {
    const f = fixture(t);
    fs.rmSync(path.resolve(f.siteDir, prerequisite[1]));
    assert.throws(() => packageWorker({ siteDir: f.siteDir }), /ENOENT|Missing/);
    f.preserved();
    assert.ok(!fs.existsSync(path.join(f.child, 'build-ran')));
    assert.ok(!fs.existsSync(path.join(f.child, 'copy-ran')));
  });
}

for (const failure of ['fail-build', 'fail-data']) {
  test(`packaging preserves previous output after ${failure}`, (t) => {
    const f = fixture(t);
    put(path.join(f.child, failure), '');
    assert.throws(() => packageWorker({ siteDir: f.siteDir }), /Command failed/);
    f.preserved();
    assert.equal(fs.existsSync(path.join(f.child, 'copy-ran')), failure === 'fail-data');
  });
}

test('packaging preserves previous output after a partial staged copy fails', (t) => {
  const f = fixture(t);
  const copy = fs.cpSync;
  t.mock.method(fs, 'cpSync', (source, destination, options) => {
    if (source === path.join(f.child, 'dist', 'index.html')) {
      fs.writeFileSync(destination, 'partial child');
      throw new Error('injected copy failure');
    }
    return copy(source, destination, options);
  });
  assert.throws(() => packageWorker({ siteDir: f.siteDir }), /injected copy failure/);
  f.preserved();
});

test('packaging rolls back when installing the complete replacement fails', (t) => {
  const f = fixture(t);
  const rename = fs.renameSync;
  t.mock.method(fs, 'renameSync', (source, destination) => {
    if (path.basename(source) === 'next' && destination === f.destination) {
      throw new Error('injected install failure');
    }
    return rename(source, destination);
  });
  assert.throws(() => packageWorker({ siteDir: f.siteDir }), /injected install failure/);
  f.preserved();
});

test('packaging retains the previous tree for recovery if rollback itself fails', (t) => {
  const f = fixture(t);
  const rename = fs.renameSync;
  t.mock.method(fs, 'renameSync', (source, destination) => {
    if (destination === f.destination) throw new Error('injected rename failure');
    return rename(source, destination);
  });
  assert.throws(() => packageWorker({ siteDir: f.siteDir }), /injected rename failure/);
  const [transaction] = fs.readdirSync(f.siteDir).filter((name) => name.startsWith('.dist-worker-'));
  assert.ok(transaction);
  assert.deepEqual(tree(path.join(f.siteDir, transaction, 'previous')), f.previous);
  assert.ok(!fs.existsSync(f.destination));
});

for (const linkedPath of [
  'dist',
  'dist/assets',
  'dist-worker',
  'dist-worker/assets',
  '../subs/oriz-apps-screen-watch/site/dist',
  '../subs/oriz-apps-screen-watch/site/dist/assets',
  '../subs/oriz-apps-screen-watch/site/scripts',
]) {
  test(`packaging rejects a source or stage symlink at ${linkedPath}`, (t) => {
    const f = fixture(t);
    const link = path.resolve(f.siteDir, linkedPath);
    const external = path.join(f.root, 'external');
    fs.mkdirSync(external);
    put(path.join(external, 'sentinel'), 'untouched');
    const externalBefore = tree(external);
    fs.rmSync(link, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(external, link, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => packageWorker({ siteDir: f.siteDir }), /Symlink/);
    assert.deepEqual(tree(external), externalBefore);
    assert.ok(!fs.existsSync(path.join(f.child, 'build-ran')));
    assert.ok(fs.lstatSync(link).isSymbolicLink());
    if (linkedPath === 'dist-worker/assets') fs.unlinkSync(link);
    if (linkedPath !== 'dist-worker') f.preserved();
  });
}

test('packaging rejects a hub asset overlapping the mounted child path', (t) => {
  const f = fixture(t);
  put(path.join(f.siteDir, 'dist', 'screen-watch', 'index.html'), 'conflicting hub page');
  assert.throws(() => packageWorker({ siteDir: f.siteDir }), /overlaps the Screen watch mount/);
  f.preserved();
  assert.ok(!fs.existsSync(path.join(f.child, 'build-ran')));
});
