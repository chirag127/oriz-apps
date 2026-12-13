// Writes the release version into the Tauri config and Cargo.toml.
// Usage: node release/set-version.mjs --version 2026.12.12 [--root site/src-tauri]

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { isMain } from './lib/cli.mjs';
import { isDateVersion } from './lib/version.mjs';

export function setVersion({ root, version }) {
  if (!isDateVersion(version)) throw new Error(`Not a date version (YYYY.M.D): ${version}`);

  const confPath = path.join(root, 'tauri.conf.json');
  const conf = JSON.parse(fs.readFileSync(confPath, 'utf8'));
  conf.version = version;
  fs.writeFileSync(confPath, `${JSON.stringify(conf, null, 2)}\n`);

  const cargoPath = path.join(root, 'Cargo.toml');
  const cargo = fs.readFileSync(cargoPath, 'utf8');
  // Only the first version line, which belongs to [package].
  const next = cargo.replace(/^version\s*=\s*"[^"]*"/m, `version = "${version}"`);
  if (!next.includes(`version = "${version}"`)) throw new Error('Cargo.toml: no [package] version line found');
  fs.writeFileSync(cargoPath, next);
}

if (isMain(import.meta.url)) {
  const { values } = parseArgs({
    options: { version: { type: 'string' }, root: { type: 'string', default: 'site/src-tauri' } },
  });
  if (!values.version) throw new Error('--version is required');
  setVersion({ root: values.root, version: values.version });
  console.log(`Version set to ${values.version} in ${values.root}`);
}

