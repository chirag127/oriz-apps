// Writes the store listing text with GitHub Models, then checks the length limits.
// Usage: node release/listing-ai.mjs --version 2026.12.12 --out store/generated/listing.json
//          [--last-tag v2026.12.5] [--seed store/listing.yaml] [--seed-only]
// Env: GITHUB_TOKEN (needs the models: read permission), LISTING_MODEL (default openai/gpt-4.1).
// A failed call is an error. Only --seed-only uses the plain seed text.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { parse } from 'yaml';
import { isMain } from './lib/cli.mjs';
import { buildMessages, parseListing, seedListing } from './lib/listing.mjs';

export const ENDPOINT = 'https://models.github.ai/inference/chat/completions';
export const DEFAULT_MODEL = 'openai/gpt-4.1';
const ATTEMPTS = 3;

export async function generateListing({ seed, version, changes, token, model = DEFAULT_MODEL, fetchFn = fetch }) {
  if (!token) throw new Error('GITHUB_TOKEN is not set. Give the job models: read, or pass --seed-only.');
  const messages = buildMessages(seed, { version, changes });
  let lastError = null;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    const res = await fetchFn(ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, messages, temperature: 0.4 }),
    });
    if (!res.ok) throw new Error(`GitHub Models answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const body = await res.json();
    const content = body?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('GitHub Models answer has no message content');
    try {
      return parseListing(content);
    } catch (err) {
      lastError = err;
      messages.push({ role: 'assistant', content });
      messages.push({
        role: 'user',
        content: `That answer was rejected: ${err.message}. Fix every problem and answer with the JSON object only.`,
      });
    }
  }
  throw new Error(`No valid listing after ${ATTEMPTS} attempts. Last problem: ${lastError.message}`);
}

function gitSubjects(lastTag) {
  const range = lastTag ? [`${lastTag}..HEAD`] : ['-n', '40'];
  const out = execFileSync('git', ['log', '--no-merges', '--format=%s', ...range, '--', 'app', 'release', 'store'], {
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 40);
}

if (isMain(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      version: { type: 'string' },
      out: { type: 'string', default: 'store/generated/listing.json' },
      'last-tag': { type: 'string', default: '' },
      seed: { type: 'string', default: 'store/listing.yaml' },
      'seed-only': { type: 'boolean', default: false },
    },
  });
  if (!values.version) throw new Error('--version is required');
  const seed = parse(fs.readFileSync(values.seed, 'utf8'));
  const listing = values['seed-only']
    ? seedListing(seed, values.version)
    : await generateListing({
        seed,
        version: values.version,
        changes: gitSubjects(values['last-tag']),
        token: process.env.GITHUB_TOKEN,
        model: process.env.LISTING_MODEL || DEFAULT_MODEL,
      });
  fs.mkdirSync(path.dirname(values.out), { recursive: true });
  fs.writeFileSync(values.out, `${JSON.stringify(listing, null, 2)}\n`);
  console.log(`Wrote ${values.out}`);
}
