import type { Lang } from '@airlab/contracts';
import type { DemoKind } from '../camera/demoPendulum';

/** demo: the run uses the simulated pendulum instead of the camera. Never saved. */
/** demoDeg: the release angle the student picked on the demo slider. */
export type Settings = { lengthM: number; lang: Lang; demo?: DemoKind; demoDeg?: number };

export const LANGS: readonly Lang[] = ['en', 'hi', 'te', 'ta'];
export const LENGTH_MIN_M = 0.2;
export const LENGTH_MAX_M = 3.0;

const STORAGE_KEY = 'airlab.settings';

/** Parses a string length in metres; null if missing or outside 0.2 to 3.0 m. */
export function parseLengthM(text: string): number | null {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d*\.?\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < LENGTH_MIN_M || value > LENGTH_MAX_M) return null;
  return value;
}

export function loadSettings(): Partial<Settings> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const out: Partial<Settings> = {};
    const p = parsed as Record<string, unknown>;
    if (typeof p.lengthM === 'number' && p.lengthM >= LENGTH_MIN_M && p.lengthM <= LENGTH_MAX_M) out.lengthM = p.lengthM;
    if (typeof p.lang === 'string' && (LANGS as readonly string[]).includes(p.lang)) out.lang = p.lang as Lang;
    return out;
  } catch {
    return {};
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lengthM: settings.lengthM, lang: settings.lang }));
  } catch {
    // Private mode or storage full: the run still works, the settings are just not remembered.
  }
}
