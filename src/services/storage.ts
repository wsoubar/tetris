export interface Settings {
  sound: boolean;
  theme: 'dark' | 'light';
  das: number;
  arr: number;
}

export interface Totals {
  games: number;
  lines: number;
  pieces: number;
  /** Total active play time in milliseconds. */
  time: number;
  best: number;
}

export interface SaveData { settings: Settings; totals: Totals }
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = 'block-rush.v1';

function defaults(): SaveData {
  return {
    settings: { sound: true, theme: 'dark', das: 150, arr: 40 },
    totals: { games: 0, lines: 0, pieces: 0, time: 0, best: 0 },
  };
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function number(value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.min(Math.floor(value), max) : fallback;
}

function sanitize(value: unknown): SaveData {
  const source = record(value);
  const settings = record(source.settings);
  const totals = record(source.totals);
  const result = defaults();
  result.settings.sound = typeof settings.sound === 'boolean' ? settings.sound : true;
  result.settings.theme = settings.theme === 'light' ? 'light' : 'dark';
  result.settings.das = Math.max(50, number(settings.das, 150, 500));
  result.settings.arr = Math.max(10, number(settings.arr, 40, 200));
  for (const key of ['games', 'lines', 'pieces', 'time', 'best'] as const) {
    result.totals[key] = number(totals[key], 0);
  }
  return result;
}

function browserStorage(): StorageLike | undefined {
  try { return typeof localStorage === 'undefined' ? undefined : localStorage; }
  catch { return undefined; }
}

export function loadData(storage?: StorageLike): SaveData {
  try {
    const raw = (storage ?? browserStorage())?.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : defaults();
  } catch { return defaults(); }
}

export function saveData(data: SaveData, storage?: StorageLike): void {
  try { (storage ?? browserStorage())?.setItem(STORAGE_KEY, JSON.stringify(sanitize(data))); }
  catch { /* Private browsing, quota limits and unavailable storage never stop a game. */ }
}
