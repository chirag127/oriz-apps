// Decides whether the weekly run releases, and which channels it builds and publishes.

import { parseChannels, selectChannels } from './channels.mjs';
import { dateVersion } from './version.mjs';

// tags: existing release tags, newest first. changed: true when release inputs changed since tags[0].
export function buildPlan({ channelsText, now, tags, changed, force = false, dryRun = false, forcedChannels = [] }) {
  const version = dateVersion(now);
  const tag = `v${version}`;
  const lastTag = tags[0] ?? null;
  const selection = selectChannels(parseChannels(channelsText), forcedChannels);

  let release;
  let reason;
  if (!dryRun && tags.includes(tag)) {
    release = false;
    reason = `${tag} already exists; one release per day`;
  } else if (force) {
    release = true;
    reason = 'forced';
  } else if (lastTag === null) {
    release = true;
    reason = 'first release';
  } else if (changed) {
    release = true;
    reason = `changes since ${lastTag}`;
  } else {
    release = false;
    reason = `no changes since ${lastTag}`;
  }

  return {
    version,
    tag,
    lastTag,
    release,
    reason,
    dryRun,
    build: release ? selection.build : [],
    publish: release && !dryRun ? selection.publish : [],
  };
}

export function toOutputs(plan) {
  return {
    version: plan.version,
    tag: plan.tag,
    last_tag: plan.lastTag ?? '',
    release: String(plan.release),
    reason: plan.reason,
    dry_run: String(plan.dryRun),
    build: JSON.stringify(plan.build),
    publish: JSON.stringify(plan.publish),
  };
}
