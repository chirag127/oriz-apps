// Asks the PWABuilder Windows packaging service for a Store-ready MSIX bundle (a zip).
// Usage: node release/pwabuilder-msix.mjs --version 2026.12.12 --manifest site/dist/manifest.webmanifest --out store/generated/msix.zip
// Env: MSIX_PACKAGE_ID, MSIX_PUBLISHER_DISPLAY_NAME, MSIX_PUBLISHER_COMMON_NAME (from Partner Center),
//      PWABUILDER_MSIX_ENDPOINT (optional). The site must be live, because the service fetches the manifest URL.

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { isMain } from './lib/cli.mjs';
import { buildMsixRequest, DEFAULT_ENDPOINT } from './lib/msix.mjs';

if (isMain(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      version: { type: 'string' },
      manifest: { type: 'string', default: 'site/dist/manifest.webmanifest' },
      seed: { type: 'string', default: 'store/listing.yaml' },
      out: { type: 'string', default: 'store/generated/msix.zip' },
    },
  });
  if (!values.version) throw new Error('--version is required');
  const seed = parse(fs.readFileSync(values.seed, 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(values.manifest, 'utf8'));
  const body = buildMsixRequest({ seed, version: values.version, manifest, env: process.env });
  const res = await fetch(process.env.PWABUILDER_MSIX_ENDPOINT || DEFAULT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PWABuilder answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  fs.mkdirSync(path.dirname(values.out), { recursive: true });
  fs.writeFileSync(values.out, Buffer.from(await res.arrayBuffer()));
  console.log(`Wrote ${values.out}`);
}

