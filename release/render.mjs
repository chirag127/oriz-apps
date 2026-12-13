// Renders store manifests from store/templates.
// Usage: node release/render.mjs --version 2026.12.12 --listing store/generated/listing.json
//          [--assets dir] [--out store/generated] [--channels winget,scoop] [--tag v2026.12.12]
// --assets is the folder with the built installers. It is needed by channels that link or hash them.

import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { isMain } from './lib/cli.mjs';
import { buildVars, findAssets, renderChannels } from './lib/render.mjs';

if (isMain(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      version: { type: 'string' },
      tag: { type: 'string' },
      listing: { type: 'string', default: 'store/generated/listing.json' },
      seed: { type: 'string', default: 'store/listing.yaml' },
      assets: { type: 'string' },
      out: { type: 'string', default: 'store/generated' },
      templates: { type: 'string', default: 'store/templates' },
      channels: { type: 'string', default: '' },
    },
  });
  if (!values.version) throw new Error('--version is required');
  const seed = parse(fs.readFileSync(values.seed, 'utf8'));
  const listing = JSON.parse(fs.readFileSync(values.listing, 'utf8'));
  const vars = buildVars({
    seed,
    listing,
    version: values.version,
    tag: values.tag ?? `v${values.version}`,
    assets: values.assets ? findAssets(values.assets) : {},
  });
  const channels = values.channels
    .split(',')
    .map(c => c.trim())
    .filter(Boolean);
  const written = renderChannels({ templatesDir: values.templates, outDir: values.out, vars, channels });
  for (const f of written) console.log(f);
}
