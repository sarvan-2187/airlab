// On/off choices from Settings. All start on; stored on the device only.

export type Toggle = 'tickSound' | 'tickBuzz' | 'coachVoice';
export const TOGGLES: readonly Toggle[] = ['tickSound', 'tickBuzz', 'coachVoice'];

const key = (k: Toggle) => `airlab.${k}`;

export function toggleOn(k: Toggle): boolean {
  try {
    return localStorage.getItem(key(k)) !== '0';
  } catch {
    return true;
  }
}

export function setToggle(k: Toggle, on: boolean): void {
  try {
    if (on) localStorage.removeItem(key(k));
    else localStorage.setItem(key(k), '0');
  } catch {
    // storage blocked: the choice lasts until the page reloads
  }
}
