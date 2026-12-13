// Tiny template engine for the store manifests.
//   {{name}}     plain value
//   {{x:name}}   XML escaped
//   {{j:name}}   JSON string body escaped (no outer quotes)
//   {{y:name}}   YAML single quoted scalar
//   {{b:name}}   YAML block scalar body (continuation lines indented by two spaces)
// A missing or empty value is an error, so a manifest never ships with a hole in it.

const FILTERS = {
  x: s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  j: s => JSON.stringify(s).slice(1, -1),
  y: s => `'${s.replace(/'/g, "''")}'`,
  b: s => s.split('\n').join('\n  '),
};

const TOKEN = /\{\{(?:([a-z]):)?([A-Za-z0-9_]+)\}\}/g;

export function renderTemplate(text, vars, where = 'template') {
  return text.replace(TOKEN, (_match, filter, key) => {
    const value = vars[key];
    if (value === undefined || value === null || value === '') {
      throw new Error(`${where}: missing value for {{${key}}}`);
    }
    const s = String(value);
    if (!filter) return s;
    const fn = FILTERS[filter];
    if (!fn) throw new Error(`${where}: unknown filter "${filter}" in {{${filter}:${key}}}`);
    return fn(s);
  });
}
