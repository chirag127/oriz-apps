import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDirectory = fileURLToPath(new URL('../', import.meta.url));
const inside = (root, directory) => {
  const relative = path.relative(root, directory);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
};

// Check each component, including dangling links, before a build or replacement.
function safeDirectory(root, directory) {
  if (!inside(root, directory)) throw new Error(`Path escapes Apps root: ${directory}`);
  const parts = path.relative(root, directory).split(path.sep).filter(Boolean);
  let current = root;
  const canonicalRoot = fs.realpathSync(root);
  for (let index = 0; index <= parts.length; index++) {
    let stat;
    try { stat = fs.lstatSync(current); } catch (error) {
      if (error.code === 'ENOENT') return false;
      throw error;
    }
    if (stat.isSymbolicLink()) throw new Error(`Symlink in packaging path: ${current}`);
    if (!stat.isDirectory()) throw new Error(`Expected a directory: ${current}`);
    if (!inside(canonicalRoot, fs.realpathSync(current))) throw new Error(`Path escapes Apps root: ${current}`);
    if (index < parts.length) current = path.join(current, parts[index]);
  }
  return true;
}

function requireFile(root, file) {
  if (!safeDirectory(root, path.dirname(file))) throw new Error(`Missing prerequisite directory: ${path.dirname(file)}`);
  const stat = fs.lstatSync(file);
  if (stat.isSymbolicLink()) throw new Error(`Symlink in packaging source: ${file}`);
  if (!stat.isFile()) throw new Error(`Expected a file: ${file}`);
}

function filesIn(directory, relative = '') {
  const files = [];
  for (const entry of fs.readdirSync(path.join(directory, relative), { withFileTypes: true })) {
    const file = path.join(relative, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symlink in packaging tree: ${path.join(directory, file)}`);
    if (entry.isDirectory()) files.push(...filesIn(directory, file));
    else if (entry.isFile()) files.push(file);
    else throw new Error(`Unsupported packaging asset: ${path.join(directory, file)}`);
  }
  return files;
}

function buildEnvironment() {
  const allowed = new Set(['SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATH', 'PATHEXT', 'TEMP', 'TMP', 'TMPDIR', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA']);
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (allowed.has(key.toUpperCase()) && value !== undefined) env[key] = value;
  }
  // Fixed build controls, never inherited provider credentials or Node hooks.
  env.CI = 'true';
  env.ASTRO_TELEMETRY_DISABLED = '1';
  return env;
}

export function packageWorker({ siteDir = siteDirectory } = {}) {
  siteDir = path.resolve(siteDir);
  const root = path.dirname(siteDir);
  const hub = path.join(siteDir, 'dist');
  const destination = path.join(siteDir, 'dist-worker');
  const child = path.join(root, 'subs', 'oriz-apps-screen-watch', 'site');
  const childOutput = path.join(child, 'dist');
  const modules = path.join(child, 'node_modules');
  const astro = path.join(modules, 'astro', 'bin', 'astro.mjs');
  const copyData = path.join(child, 'scripts', 'copy-data.mjs');

  // Validate every known prerequisite before invoking a build or touching output.
  for (const source of [hub, child]) {
    if (inside(source, destination) || inside(destination, source)) throw new Error(`Packaging destination overlaps source: ${source}`);
    if (!safeDirectory(root, source)) throw new Error(`Missing prerequisite directory: ${source}`);
  }
  for (const file of [path.join(hub, 'index.html'), path.join(hub, '_redirects'), path.join(hub, '404.html'), path.join(child, 'package.json'), path.join(child, 'astro.config.mjs'), copyData, path.join(child, '..', 'data', 'stocks.json')]) {
    requireFile(root, path.resolve(file));
  }
  if (!safeDirectory(root, modules)) throw new Error(`Missing prerequisite directory: ${modules}`);
  // Package-manager links are expected inside node_modules, but must not escape it.
  if (!fs.statSync(astro, { throwIfNoEntry: false })?.isFile()) throw new Error(`Missing installed Astro CLI: ${astro}; dependencies must already be installed`);
  if (!inside(fs.realpathSync(modules), fs.realpathSync(astro))) throw new Error(`Astro CLI escapes node_modules: ${astro}`);
  const hubFiles = filesIn(hub);
  if (hubFiles.some((file) => file === 'screen-watch' || file.startsWith(`screen-watch${path.sep}`))) throw new Error('Hub output overlaps the Screen watch mount');
  const hadDestination = safeDirectory(root, destination);
  if (hadDestination) filesIn(destination);
  if (safeDirectory(root, childOutput)) filesIn(childOutput);

  // Keep the native child contract, but never run package-manager lifecycle or
  // provider refresh scripts. copy-data copies only the public stocks snapshot.
  const options = { cwd: child, env: buildEnvironment(), stdio: 'inherit', shell: false };
  execFileSync(process.execPath, [astro, 'build'], options);
  if (!safeDirectory(root, childOutput)) throw new Error(`Missing child build output: ${childOutput}`);
  filesIn(childOutput);
  execFileSync(process.execPath, [copyData], options);
  for (const file of ['index.html', path.join('data', 'stocks.json')]) requireFile(root, path.join(childOutput, file));
  const childFiles = filesIn(childOutput);

  // Copy into a sibling transaction, then swap complete trees. A failed swap
  // restores the old tree; a failed restore retains its backup for recovery.
  const transaction = fs.mkdtempSync(path.join(siteDir, '.dist-worker-'));
  const next = path.join(transaction, 'next');
  const previous = path.join(transaction, 'previous');
  let backedUp = false;
  let installed = false;
  const copy = (sourceRoot, file, target) => {
    const source = path.join(sourceRoot, file);
    requireFile(root, source);
    const targetFile = path.join(next, target);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.cpSync(source, targetFile, { force: false, errorOnExist: true });
  };
  try {
    fs.mkdirSync(next);
    for (const file of hubFiles) copy(hub, file, file === '_redirects' ? file : path.join('apps', file));
    copy(hub, '404.html', '404.html');
    for (const file of childFiles) copy(childOutput, file, path.join('apps', 'screen-watch', file));
    // Recheck the replaceable tree after subprocesses have finished.
    if (safeDirectory(root, destination) !== hadDestination) throw new Error('Worker destination changed during packaging');
    if (hadDestination) {
      filesIn(destination);
      fs.renameSync(destination, previous);
      backedUp = true;
    }
    fs.renameSync(next, destination);
    installed = true;
  } catch (error) {
    if (backedUp && !installed) {
      fs.renameSync(previous, destination);
      backedUp = false;
    }
    throw error;
  } finally {
    if (!backedUp || installed) fs.rmSync(transaction, { recursive: true, force: true });
  }
  return destination;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  packageWorker();
  console.log('dist-worker ready (including screen-watch)');
}
