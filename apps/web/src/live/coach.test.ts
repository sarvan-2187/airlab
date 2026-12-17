import { WIDE_RELEASE_DEG } from '@airlab/physics';
import { describe, expect, it } from 'vitest';
import { createCoach, GAP_S, HOLD_S } from './coach';
import type { CoachLine } from './coach';

const FPS = 30;

/** Holds each [angle, seconds] in turn at 30 fps. Returns every spoken line with its time, and the line on screen at the end. */
function hold(steps: [angleDeg: number | null, seconds: number][], coach = createCoach()) {
  const said: { line: CoachLine; t: number }[] = [];
  let frame = 0;
  let show: CoachLine | null = null;
  for (const [angleDeg, seconds] of steps) {
    for (let i = 0; i < Math.round(seconds * FPS); i++) {
      const t = frame++ / FPS;
      const out = coach.push(angleDeg, t);
      show = out.show;
      if (out.say) said.push({ line: out.say, t });
    }
  }
  return { said, lines: said.map((s) => s.line), show };
}

describe('createCoach', () => {
  it('says nothing for a release inside the limit', () => {
    const r = hold([[8, 20]]);
    expect(r.lines).toEqual([]);
    expect(r.show).toBeNull();
  });

  it('treats the limit itself as fine, as the wide_release rule does', () => {
    expect(hold([[WIDE_RELEASE_DEG, 5]]).lines).toEqual([]);
  });

  it('warns only after the bob is held wide for the hold time', () => {
    expect(hold([[15, HOLD_S - 0.1]]).lines).toEqual([]);
    const { said } = hold([[15, 1]]);
    expect(said).toHaveLength(1);
    expect(said[0]!.line).toBe('lower');
    expect(said[0]!.t).toBeCloseTo(HOLD_S, 1);
  });

  it('stays silent when the angle flickers around the limit', () => {
    const steps = Array.from({ length: 100 }, (_, i): [number, number] => [i % 2 ? 9.8 : 10.2, 0.1]);
    const r = hold(steps);
    expect(r.lines).toEqual([]);
    expect(r.show).toBeNull();
  });

  it('warns three times at most, at least 4 s apart, and keeps the line on screen', () => {
    const r = hold([[45, 60]]);
    expect(r.lines).toEqual(['lower', 'lower', 'lower']);
    for (let i = 1; i < r.said.length; i++) expect(r.said[i]!.t - r.said[i - 1]!.t).toBeGreaterThanOrEqual(GAP_S);
    expect(r.show).toBe('lower');
  });

  it('says ready once when the bob comes back under the limit', () => {
    const r = hold([[20, 1], [8, 30]]);
    expect(r.lines).toEqual(['lower', 'ready']);
    expect(r.said[1]!.t - r.said[0]!.t).toBeGreaterThanOrEqual(GAP_S);
    expect(r.show).toBe('ready');
  });

  it('shows ready on screen at once, without waiting for the voice', () => {
    const r = hold([[20, 1], [8, HOLD_S + 0.1]]);
    expect(r.lines).toEqual(['lower']);
    expect(r.show).toBe('ready');
  });

  it('warns again if the bob goes wide again', () => {
    expect(hold([[20, 1], [8, 6], [20, 3]]).lines).toEqual(['lower', 'ready', 'lower']);
  });

  it('clears the line and starts the hold again when the bob is lost', () => {
    expect(hold([[20, 2], [null, 0.1]]).show).toBeNull();
    expect(hold([[20, 0.5], [null, 0.1], [20, 0.5]]).lines).toEqual([]);
  });

  it('starts afresh after a reset', () => {
    const coach = createCoach();
    for (let i = 0; i < 60 * FPS; i++) coach.push(45, i / FPS);
    coach.reset();
    let said = 0;
    for (let i = 60 * FPS; i < 62 * FPS; i++) if (coach.push(45, i / FPS).say) said++;
    expect(said).toBe(1);
  });

  it('takes a smaller number of warnings for the demo', () => {
    expect(hold([[45, 60]], createCoach(1)).lines).toEqual(['lower']);
  });
});
