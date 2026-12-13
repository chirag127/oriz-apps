// Renders the store manifests (winget, Scoop, Flathub, Snap, itch.io, Bubblewrap TWA) from
// store/templates/<channel>/ into <out>/<channel>/. File names are rendered too.
// Installer links and hashes come from the real files built by the desktop job.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { renderTemplate } from './template.mjs';
import { isoDate, msixVersion, versionCode } from './version.mjs';

// Names Tauri 2 gives the bundles. A missing or doubled file is an error.
export const ASSET_PATTERNS = {
  nsis: /_x64-setup\.exe$/,
  deb: /_amd64\.deb$/,
  appimage: /_amd64\.AppImage$/,
  dmg_arm: /_aarch64\.dmg$/,
  dmg_x64: /_x64\.dmg$/,
};

// Flathub supports one current GNOME runtime. Check it before the first Flathub pull request.
export const FLATPAK_RUNTIME = '51';

export function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function listFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

export function findAssets(dir, names = Object.keys(ASSET_PATTERNS)) {
  const files = listFiles(dir);
  const found = {};
  for (const name of names) {
    const matches = files.filter(f => ASSET_PATTERNS[name].test(path.basename(f)));
    if (matches.length !== 1) {
      throw new Error(`Expected one ${name} file in ${dir} matching ${ASSET_PATTERNS[name]}, found ${matches.length}`);
    }
    found[name] = matches[0];
  }
  return found;
}

export function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

export function releaseUrl(repo, tag, file) {
  return `https://github.com/${repo}/releases/download/${tag}/${path.basename(file)}`;
}

function paragraphs(text) {
  return text
    .split(/\n\s*\n/)
    .map(p => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function buildVars({ seed, listing, version, tag, assets = {}, runtimeVersion = FLATPAK_RUNTIME }) {
  const vars = {
    version,
    tag,
    release_date: isoDate(version),
    msix_version: msixVersion(version),
    version_code: versionCode(version),
    runtime_version: runtimeVersion,
    app_id: seed.app_id,
    package_id: seed.package_id,
    name: seed.name,
    publisher: seed.publisher,
    publisher_url: seed.publisher_url,
    homepage: seed.homepage,
    repo: seed.repo,
    license: seed.license,
    category: seed.category,
    short: listing.short,
    summary: listing.summary,
    description: listing.description,
    release_notes: listing.release_notes,
    description_xml: paragraphs(listing.description)
      .map(p => `<p>${escapeXml(p)}</p>`)
      .join('\n      '),
    release_notes_xml: paragraphs(listing.release_notes)
      .map(p => `<p>${escapeXml(p)}</p>`)
      .join(''),
    keywords_yaml: listing.keywords.map(k => `- ${k}`).join('\n'),
  };
  for (const [name, file] of Object.entries(assets)) {
    const hash = sha256File(file);
    vars[`${name}_name`] = path.basename(file);
    vars[`${name}_url`] = releaseUrl(seed.repo, tag, file);
    vars[`${name}_sha256`] = hash;
    vars[`${name}_sha256_upper`] = hash.toUpperCase();
  }
  return vars;
}

export function renderTree(srcDir, outDir, vars, rel = '') {
  const written = [];
  for (const entry of fs.readdirSync(path.join(srcDir, rel), { withFileTypes: true })) {
    const relPath = path.join(rel, entry.name);
    if (entry.isDirectory()) {
      written.push(...renderTree(srcDir, outDir, vars, relPath));
      continue;
    }
    const text = fs.readFileSync(path.join(srcDir, relPath), 'utf8');
    const target = path.join(
      outDir,
      ...relPath.split(path.sep).map(part => renderTemplate(part, vars, `name of ${relPath}`)),
    );
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, renderTemplate(text, vars, relPath));
    written.push(target);
  }
  return written;
}

export function renderChannels({ templatesDir, outDir, vars, channels }) {
  const available = fs
    .readdirSync(templatesDir, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name);
  const wanted = channels && channels.length > 0 ? channels : available;
  for (const c of wanted) {
    if (!available.includes(c)) throw new Error(`No template for channel "${c}". Available: ${available.join(', ')}`);
  }
  const written = [];
  for (const c of wanted) {
    written.push(...renderTree(path.join(templatesDir, c), path.join(outDir, c), vars));
  }
  return written;
}
