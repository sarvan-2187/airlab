import type { MistakeId, RunResult } from '@airlab/contracts';

// Explanations built only from RunResult numbers. Each one says what happened
// and why it matters; the advice line (mistake.<id>.advice) is shown separately
// and is not repeated here.

/** The release limit printed in the copy; the rule itself lives in packages/physics. */
const RELEASE_LIMIT_DEG = 10;

/** Splits a high g from a low one. length_suspect fires only below 9.4 or above 10.2 m/s². */
const G_MIDDLE = 9.8;

/** A value in m/s², with a space that never breaks across lines. */
const g = (value: number) => `${value.toFixed(2)}\u00a0m/s²`;
const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

function releaseAngle(deg: number): string {
  // 10.2° rounds to 10°, which would contradict "release below 10°".
  return deg > RELEASE_LIMIT_DEG && Math.round(deg) === RELEASE_LIMIT_DEG
    ? `release of just over ${RELEASE_LIMIT_DEG}°`
    : `${Math.round(deg)}° release`;
}

/** `value` is the figure behind the mistake (Mistake.value). */
const TEMPLATES: Record<MistakeId, (result: RunResult, value: number) => string> = {
  bob_lost: (r, value) =>
    `The camera lost the bob in ${percent(value)} of the frames, so ` +
    (r.cycles > 0 ? 'the period and g may be wrong.' : 'AirLab could not work out g.'),

  too_few: (_r, value) => {
    const swings = Math.floor(value);
    if (swings < 1) return 'AirLab did not see one full swing, so it could not work out g.';
    return (
      `AirLab counted only ${swings} full swing${swings === 1 ? '' : 's'}. ` +
      'With so few swings, a small timing error can throw g off.'
    );
  },

  out_of_plane: (_r, value) =>
    `The pivot-to-bob distance changed by ${percent(value)} on screen. ` +
    'The bob circled or the phone was not square to the swing, so g may be off.',

  wide_release: (r, value) =>
    `Your ${releaseAngle(value)} explains a ${r.biasPercent.toFixed(1)}% low g. ` +
    'Wide swings run slower than the simple formula assumes. ' +
    `Corrected: ${g(r.gMeasured)} becomes ${g(r.gCorrected)}.`,

  length_suspect: (_r, value) => {
    const high = value > G_MIDDLE;
    return (
      `Corrected g is ${g(value)}, which is too ${high ? 'high' : 'low'}. ` +
      `The swing looked fine, so the length you typed may be too ${high ? 'long' : 'short'}.`
    );
  },
};

function noMistake(r: RunResult): string {
  return (
    `No mistakes. ${r.cycles} full swings, period ${r.periodS.toFixed(2)}\u00a0s, corrected g ${g(r.gCorrected)}.`
  );
}

/** The explanation for the main mistake, or for a run with none. */
export function explain(result: RunResult): string {
  const main = result.mistakes[0];
  return main ? TEMPLATES[main.id](result, main.value) : noMistake(result);
}
