// Date-based versions. The release version is YYYY.M.D (UTC), for example 2026.12.12.
// It is valid semver, so Tauri, Cargo, NSIS, winget and Scoop all accept it.
// One release per day: the plan step refuses a tag that already exists.
// MSI is not a target, because WiX needs a major version of 255 or less.

const PATTERN = /^(\d{4})\.(\d{1,2})\.(\d{1,2})$/;

export function dateVersion(now = new Date()) {
  return `${now.getUTCFullYear()}.${now.getUTCMonth() + 1}.${now.getUTCDate()}`;
}

export function isDateVersion(version) {
  const m = PATTERN.exec(version);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (String(mo) !== m[2] || String(d) !== m[3]) return false;
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function assertDateVersion(version) {
  if (!isDateVersion(version)) throw new Error(`Not a date version (YYYY.M.D): ${version}`);
}

// Microsoft Store packages use four parts and the last part must stay 0.
export function msixVersion(version) {
  assertDateVersion(version);
  return `${version}.0`;
}

// Android needs an integer that only goes up: YYYYMMDD stays below 2100000000.
export function versionCode(version) {
  assertDateVersion(version);
  const [y, mo, d] = version.split('.').map(Number);
  return y * 10000 + mo * 100 + d;
}

// The release date as YYYY-MM-DD for metainfo files.
export function isoDate(version) {
  assertDateVersion(version);
  const [y, mo, d] = version.split('.').map(Number);
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
