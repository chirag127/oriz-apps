// True when the module is the entry point (node file.mjs), false when it is imported by a test.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function isMain(metaUrl) {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(metaUrl));
}
