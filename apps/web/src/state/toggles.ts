// On/off choices from Settings, stored on the device only. Most start on; the
// pushed-release check starts off, because its hand tracking costs frame time.

export type Toggle = 'tickSound' | 'tickBuzz' | 'coachVoice' | 'pushCheck';
export const TOGGLES: readonly Toggle[] = ['tickSound', 'tickBuzz', 'coachVoice', 'pushCheck'];
const OFF_BY_DEFAULT: ReadonlySet<Toggle> = new Set(['pushCheck']);

const key = (k: Toggle) => `airlab.${k}`;

export function toggleOn(k: Toggle): boolean {
  const def = !OFF_BY_DEFAULT.has(k);
  try {
    const v = localStorage.getItem(key(k));
    return v === null ? def : v === '1';
  } catch {
    return def;
  }
}

export function setToggle(k: Toggle, on: boolean): void {
  try {
    if (on === !OFF_BY_DEFAULT.has(k)) localStorage.removeItem(key(k));
    else localStorage.setItem(key(k), on ? '1' : '0');
  } catch {
    // storage blocked: the choice lasts until the page reloads
  }
}
