import { useCallback, useEffect, useRef, useState } from 'react';
import { type Items, KEYS, type Key } from './merge';

export type { Key };

const LS: Record<Key, string> = {
  settings: 'oriz-settings',
  favs: 'oriz-favs',
  recent: 'oriz-recent',
  scenarios: 'oriz-scenarios',
  aiKeys: 'oriz-ai-keys',
  topics: 'oriz-push-topics',
};
const META = 'oriz-sync-meta';
export const EVT = 'oriz-store';
export type StoreEvent = CustomEvent<{ key: Key; remote: boolean }>;

const rd = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const wr = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const meta = (): Partial<Record<Key, number>> => {
  try {
    return JSON.parse(rd(META) ?? '{}');
  } catch {
    return {};
  }
};

export function read<T>(key: Key, fallback: T): T {
  const raw = rd(LS[key]);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function write(key: Key, value: unknown, opts: { at?: number; remote?: boolean } = {}) {
  wr(LS[key], JSON.stringify(value));
  wr(META, JSON.stringify({ ...meta(), [key]: opts.at ?? Date.now() }));
  window.dispatchEvent(new CustomEvent(EVT, { detail: { key, remote: !!opts.remote } }));
}

export function localItems(): Items {
  const m = meta();
  const out: Items = {};
  for (const k of KEYS) {
    const raw = rd(LS[k]);
    if (raw === null) continue;
    try {
      out[k] = { value: JSON.parse(raw), at: m[k] ?? 1 };
    } catch {}
  }
  return out;
}

export function useStored<T>(key: Key, fallback: T): [T, (v: T | ((p: T) => T)) => void] {
  const fb = useRef(fallback);
  const [v, setV] = useState<T>(fallback);
  useEffect(() => {
    setV(read(key, fb.current));
    const h = (e: Event) => {
      if ((e as StoreEvent).detail.key === key) setV(read(key, fb.current));
    };
    window.addEventListener(EVT, h);
    return () => window.removeEventListener(EVT, h);
  }, [key]);
  const set = useCallback(
    (n: T | ((p: T) => T)) => {
      const cur = read(key, fb.current);
      write(key, typeof n === 'function' ? (n as (p: T) => T)(cur) : n);
    },
    [key],
  );
  return [v, set];
}

const NONE: string[] = [];
export function useFavs() {
  const [favs, setFavs] = useStored<string[]>('favs', NONE);
  const toggle = (href: string) =>
    setFavs((p) => (p.includes(href) ? p.filter((f) => f !== href) : [href, ...p]));
  return { favs, toggle };
}
export function useHistory() {
  const [recent, setRecent] = useStored<string[]>('recent', NONE);
  const open = (href: string) => setRecent((p) => [href, ...p.filter((r) => r !== href)].slice(0, 50));
  return { recent, open, clear: () => setRecent([]) };
}

export type Settings = { theme: 'system' | 'light' | 'dark' };
export const DEFAULT_SETTINGS: Settings = { theme: 'system' };
export type Scenario = { id: string; name: string; tool: string; notes: string; at: number };
export const AI_PROVIDERS = [
  { id: 'gemini', label: 'Google Gemini' },
  { id: 'groq', label: 'Groq' },
  { id: 'openrouter', label: 'OpenRouter' },
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'mistral', label: 'Mistral' },
] as const;
export const TOPICS = [
  { id: 'tools-updates', label: 'New and updated tools' },
  { id: 'guides', label: 'New guides' },
  { id: 'money-data', label: 'Money data updates' },
  { id: 'app-releases', label: 'App releases' },
] as const;
