import { loadSettings } from './settings';
import { loadTheme, saveTheme } from './theme';
import { loadDetail, saveDetail } from './detail';
import { setToggle, toggleOn } from './toggles';

const DONE = 'airlab.welcomeDone';
export const PENDULUM_TOUR = 'airlab.tourDone';

export function showWelcome(search: string): boolean {
  const params = new URLSearchParams(search);
  if (params.get('demo') || params.get('dev') === '1') return false;
  if (params.get('welcome') === '1') return true;
  try {
    return !localStorage.getItem(DONE) && !localStorage.getItem(PENDULUM_TOUR) && !loadSettings().lang;
  } catch {
    return false;
  }
}

export function finishWelcome() {
  try {
    localStorage.setItem(DONE, '1');
    // Avoid a second automatic tour on the first experiment. It stays available in Settings.
    localStorage.setItem(PENDULUM_TOUR, '1');
  } catch {
    // The current visit still works without storage.
  }
}

export const feedbackOptions = ['coachVoice', 'tickSound', 'tickBuzz'] as const;
export function getPreferences() {
  return {
    theme: loadTheme(),
    detail: loadDetail(),
    coachVoice: toggleOn('coachVoice'),
    tickSound: toggleOn('tickSound'),
    tickBuzz: toggleOn('tickBuzz'),
  };
}

export function savePreferences(p: ReturnType<typeof getPreferences>) {
  saveTheme(p.theme);
  saveDetail(p.detail);
  for (const key of feedbackOptions) setToggle(key, p[key]);
}
