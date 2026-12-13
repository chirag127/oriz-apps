// Store listing text: the length limits, the prompt for the AI writer, and the checks on its answer.
// Limits: short 35 (Flathub summary), summary 78 (Snap summary; also used for winget, a safe bound).
// Description and release notes limits are conservative bounds under the Microsoft Store and Play limits.

export const LIMITS = {
  short: 35,
  summary: 78,
  descriptionMin: 80,
  descriptionMax: 4000,
  releaseNotesMax: 1500,
  keywordsMax: 7,
  keywordMax: 30,
};

const KEYWORD = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DASHES = /[‒-―−]/;
const EMOJI = /\p{Extended_Pictographic}/u;

export function validateListing(listing) {
  const errors = [];
  if (!listing || typeof listing !== 'object') return ['listing must be an object'];
  const text = key => {
    const v = listing[key];
    if (typeof v !== 'string' || v.trim() === '') {
      errors.push(`${key} is required`);
      return null;
    }
    if (v !== v.trim()) errors.push(`${key} has leading or trailing space`);
    if (DASHES.test(v)) errors.push(`${key} contains a long dash`);
    if (EMOJI.test(v)) errors.push(`${key} contains an emoji`);
    return v;
  };

  const short = text('short');
  if (short !== null && short.length > LIMITS.short) {
    errors.push(`short is ${short.length} characters, the limit is ${LIMITS.short}`);
  }
  const summary = text('summary');
  if (summary !== null && summary.length > LIMITS.summary) {
    errors.push(`summary is ${summary.length} characters, the limit is ${LIMITS.summary}`);
  }
  const description = text('description');
  if (description !== null) {
    if (description.length < LIMITS.descriptionMin) {
      errors.push(`description is ${description.length} characters, the minimum is ${LIMITS.descriptionMin}`);
    }
    if (description.length > LIMITS.descriptionMax) {
      errors.push(`description is ${description.length} characters, the limit is ${LIMITS.descriptionMax}`);
    }
  }
  const notes = text('release_notes');
  if (notes !== null && notes.length > LIMITS.releaseNotesMax) {
    errors.push(`release_notes is ${notes.length} characters, the limit is ${LIMITS.releaseNotesMax}`);
  }

  const kw = listing.keywords;
  if (!Array.isArray(kw) || kw.length === 0) {
    errors.push('keywords must be a non-empty list');
  } else {
    if (kw.length > LIMITS.keywordsMax)
      errors.push(`keywords has ${kw.length} items, the limit is ${LIMITS.keywordsMax}`);
    for (const k of kw) {
      if (typeof k !== 'string' || !KEYWORD.test(k) || k.length > LIMITS.keywordMax) {
        errors.push(
          `keyword "${k}" must be lowercase letters, digits and hyphens, at most ${LIMITS.keywordMax} characters`,
        );
      }
    }
  }
  return errors;
}

// Pulls the JSON object out of a model answer, which may be wrapped in a code fence or prose.
export function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('The answer has no JSON object');
  return JSON.parse(text.slice(start, end + 1));
}

export function parseListing(text) {
  const raw = extractJson(text);
  const listing = {
    short: raw.short,
    summary: raw.summary,
    description: raw.description,
    release_notes: raw.release_notes,
    keywords: raw.keywords,
  };
  const errors = validateListing(listing);
  if (errors.length > 0) {
    const err = new Error(`Listing is not valid: ${errors.join('; ')}`);
    err.errors = errors;
    throw err;
  }
  return listing;
}

export function buildMessages(seed, { version, changes }) {
  const system = [
    'You write app store listing text. Use plain, simple words and short sentences.',
    'Do not use long dashes, emoji, hype, or claims that are not in the facts.',
    'Answer with one JSON object and nothing else.',
  ].join(' ');
  const user = [
    `App name: ${seed.name}`,
    `Facts: ${seed.long.trim()}`,
    `Seed short line: ${seed.short}`,
    `Seed summary: ${seed.summary}`,
    `Version: ${version}`,
    `Recent changes (git subjects, may be empty):\n${changes.length > 0 ? changes.map(c => `- ${c}`).join('\n') : '- none'}`,
    '',
    'Write a JSON object with these keys:',
    `short: at most ${LIMITS.short} characters, a one line tagline.`,
    `summary: at most ${LIMITS.summary} characters.`,
    `description: ${LIMITS.descriptionMin} to ${LIMITS.descriptionMax} characters, plain paragraphs, no lists.`,
    `release_notes: at most ${LIMITS.releaseNotesMax} characters, what changed in version ${version}. If the changes are empty, say the release has small fixes.`,
    `keywords: a list of up to ${LIMITS.keywordsMax} lowercase words or hyphenated words, each at most ${LIMITS.keywordMax} characters.`,
  ].join('\n');
  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}

// Listing taken straight from store/listing.yaml. Used only when asked for with --seed-only.
export function seedListing(seed, version) {
  const listing = {
    short: seed.short,
    summary: seed.summary,
    description: seed.long.trim().replace(/\s+/g, ' '),
    release_notes: `Release ${version}.`,
    keywords: seed.keywords,
  };
  const errors = validateListing(listing);
  if (errors.length > 0) throw new Error(`store/listing.yaml is not valid: ${errors.join('; ')}`);
  return listing;
}
