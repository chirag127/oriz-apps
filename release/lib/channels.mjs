// Reads store/channels.yaml and decides which channels are built and published.
//   enabled       built and published by the release
//   experimental  built, kept as workflow artifacts, never published
//   parked, deferred, blocked, excluded   skipped, unless forced by name

import { parse } from 'yaml';

export const STATES = ['enabled', 'experimental', 'parked', 'deferred', 'blocked', 'excluded'];

export function parseChannels(text) {
  const doc = parse(text);
  const channels = doc?.channels;
  if (!channels || typeof channels !== 'object') throw new Error('channels.yaml: missing "channels" map');
  for (const [name, c] of Object.entries(channels)) {
    if (!STATES.includes(c?.state)) throw new Error(`channels.yaml: ${name} has invalid state "${c?.state}"`);
    if (typeof c.reason !== 'string' || c.reason.trim() === '') {
      throw new Error(`channels.yaml: ${name} needs a reason`);
    }
  }
  return channels;
}

// forced: channel names from a manual run. A forced channel is built and published.
export function selectChannels(channels, forced = []) {
  for (const name of forced) {
    if (!(name in channels)) throw new Error(`Unknown channel "${name}". Known: ${Object.keys(channels).join(', ')}`);
  }
  const build = [];
  const publish = [];
  for (const [name, c] of Object.entries(channels)) {
    const force = forced.includes(name);
    if (c.state === 'enabled' || force) {
      build.push(name);
      publish.push(name);
    } else if (c.state === 'experimental') {
      build.push(name);
    }
  }
  return { build, publish };
}
