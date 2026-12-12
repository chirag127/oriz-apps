// Google Drive appDataFolder client. One JSON file holds all synced data.
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
export const FILE_NAME = 'oriz-sync.json';

export class AuthExpired extends Error {
  constructor() {
    super('Google Drive access expired. Reconnect Google Drive.');
  }
}

async function call(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } });
  if (r.status === 401) throw new AuthExpired();
  if (!r.ok) throw new Error(`Google Drive error ${r.status}`);
  return r;
}

export async function readFile(token: string): Promise<{ id: string | null; data: unknown }> {
  const q = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name='${FILE_NAME}' and trashed=false`,
    fields: 'files(id)',
  });
  const list = (await (await call(token, `${API}/files?${q}`)).json()) as { files?: { id: string }[] };
  const f = list.files?.[0];
  if (!f) return { id: null, data: null };
  const r = await call(token, `${API}/files/${f.id}?alt=media`);
  return { id: f.id, data: await r.json() };
}

export async function writeFile(token: string, id: string | null, data: unknown): Promise<string> {
  const body = JSON.stringify(data);
  if (id) {
    await call(token, `${UPLOAD}/files/${id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    return id;
  }
  const boundary = `oriz${Math.random().toString(36).slice(2)}`;
  const meta = JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'], mimeType: 'application/json' });
  const multipart =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
  const r = await call(token, `${UPLOAD}/files?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipart,
  });
  return ((await r.json()) as { id: string }).id;
}
