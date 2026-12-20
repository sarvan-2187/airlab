import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { showWelcome, finishWelcome, getPreferences, savePreferences } from './welcome';
import { saveSettings, loadSettings } from './settings';
import { setToggle, toggleOn } from './toggles';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  vi.stubGlobal('document', { documentElement: { setAttribute: vi.fn(), removeAttribute: vi.fn() } });
});
afterEach(() => vi.unstubAllGlobals());

it('shows setup once and still allows an explicit replay', () => {
  expect(showWelcome('')).toBe(true);
  finishWelcome();
  expect(showWelcome('')).toBe(false);
  expect(showWelcome('?welcome=1')).toBe(true);
  expect(store.get('airlab.tourDone')).toBe('1');
});
it('leaves demo links, developer mode and returning students alone', () => {
  for (const query of ['?demo=wide', '?demo=careful', '?dev=1']) expect(showWelcome(query)).toBe(false);
  store.set('airlab.tourDone','1');
  expect(showWelcome('')).toBe(false);
  store.clear();
  saveSettings({ lang: 'te', lengthM: 1.2 });
  expect(showWelcome('')).toBe(false);
});
it('stores the same choices as Settings without changing unrelated preferences', () => {
  setToggle('pushCheck', true);
  saveSettings({ lang: 'en', lengthM: 1.4, massG: 350 });
  const next = { ...getPreferences(), theme: 'dark', detail: 'detailed', tickBuzz: false, tickSound: false, coachVoice: false } as const;
  savePreferences(next);
  expect(getPreferences()).toEqual(next);
  expect(toggleOn('pushCheck')).toBe(true);
  expect(loadSettings()).toEqual({ lang: 'en', lengthM: 1.4, massG: 350 });
});
it('does not trap students when local storage is blocked', () => {
  vi.stubGlobal('localStorage', undefined);
  expect(showWelcome('')).toBe(false);
  expect(() => finishWelcome()).not.toThrow();
});
