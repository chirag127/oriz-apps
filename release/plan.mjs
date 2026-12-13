// CLI for the plan job. Reads git tags, decides, and writes GITHUB_OUTPUT.
// Env: FORCE, DRY_RUN (true or false), CHANNELS (comma separated forced channels).
// Run from the repository root: node release/plan.mjs

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { buildPlan, toOutputs } from './lib/plan.mjs';

const WATCHED = ['app', 'release', 'store', '.github'];

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

function listTags() {
  return git(['tag', '--list', 'v*', '--sort=-v:refname'])
    .split('\n')
    .map(t => t.trim())
    .filter(Boolean);
}

function changedSince(tag) {
  if (!tag) return true;
  try {
    git(['diff', '--quiet', tag, 'HEAD', '--', ...WATCHED]);
    return false;
  } catch (err) {
    if (err.status === 1) return true;
    throw err;
  }
}

const flag = name => process.env[name] === 'true';
const tags = listTags();
const plan = buildPlan({
  channelsText: fs.readFileSync('store/channels.yaml', 'utf8'),
  now: new Date(),
  tags,
  changed: changedSince(tags[0]),
  force: flag('FORCE'),
  dryRun: flag('DRY_RUN'),
  forcedChannels: (process.env.CHANNELS ?? '')
    .split(',')
    .map(c => c.trim())
    .filter(Boolean),
});

const outputs = toOutputs(plan);
console.log(JSON.stringify(outputs, null, 2));
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `${Object.entries(outputs)
      .map(([k, v]) => `${k}=${v}`)
      .join('\n')}\n`,
  );
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    '## Release plan',
    '',
    `- Version: ${plan.version}`,
    `- Release: ${plan.release} (${plan.reason})`,
    `- Dry run: ${plan.dryRun}`,
    `- Build: ${plan.build.join(', ') || 'none'}`,
    `- Publish: ${plan.publish.join(', ') || 'none'}`,
    '',
  ];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'));
}
