import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, loadTheme, saveTheme } from './theme';

// The web tests run in Node: small stand-ins for the two browser objects theme.ts touches.
const store = new Map<string, string>();
const attrs = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
});
vi.stubGlobal('document', {
  documentElement: {
    getAttribute: (k: string) => attrs.get(k) ?? null,
    setAttribute: (k: string, v: string) => void attrs.set(k, v),
    removeAttribute: (k: string) => void attrs.delete(k),
  },
});

describe('theme', () => {
  beforeEach(() => {
    store.clear();
    attrs.clear();
  });

  it('follows the phone until the student picks one', () => {
    expect(loadTheme()).toBe('auto');
    applyTheme(loadTheme());
    expect(attrs.has('data-theme')).toBe(false);
  });

  it('remembers a picked theme and sets it on the page', () => {
    saveTheme('dark');
    expect(loadTheme()).toBe('dark');
    expect(attrs.get('data-theme')).toBe('dark');
    saveTheme('auto');
    expect(loadTheme()).toBe('auto');
    expect(attrs.has('data-theme')).toBe(false);
  });
});
