import { describe, expect, it } from 'vitest';
import { tubeLevel } from './model';
import { tracker } from './peak';
import type { Search } from './peak';

const ROOM = { tempC: 30, diameterM: 0.04 };
const DT = 0.02;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 2 ** 32) * 2 - 1;
  };
}

/** Moves the water at `speed` m/s through the given lengths, feeding the tracker. */
function bench(seed = 1) {
  const k = tracker();
  const rnd = seeded(seed);
  let t = 0;
  let l = 0.08;
  const log: Array<{ l: number; s: Search }> = [];
  const put = (db: number) => {
    t += DT;
    const s = k.add(t, db + 0.7 * rnd());
    log.push({ l, s });
    return s;
  };
  return {
    k,
    log,
    put,
    level: () => -32 + tubeLevel(512, l, ROOM),
    move(to: number, speed: number, until?: (s: Search) => boolean) {
      const step = Math.sign(to - l) * speed * DT;
      while (Math.abs(to - l) > Math.abs(step)) {
        l += step;
        const s = put(-32 + tubeLevel(512, l, ROOM));
        if (until?.(s)) return;
      }
    },
    rest(seconds: number) {
      let s!: Search;
      for (let i = 0; i < seconds / DT; i++) s = put(-32 + tubeLevel(512, l, ROOM));
      return s;
    },
    at: () => l,
  };
}

describe('tracker', () => {
  it('says louder, then past it, then at the loud point when the water comes back', () => {
    const b = bench();
    b.move(0.2, 0.01);
    const states = [...new Set(b.log.map((x) => x.s.state))];
    expect(states).toEqual(['quiet', 'louder', 'past']);
    b.move(0.1, 0.004, (s) => s.state === 'at');
    expect(b.log.at(-1)!.s.state).toBe('at');
    expect(Math.abs(b.at() - 0.158)).toBeLessThan(0.004);
    expect(b.rest(0.5).riseDb).toBeGreaterThan(12);
  });

  it('finds the fainter second point too', () => {
    const b = bench(2);
    b.move(0.42, 0.2);
    b.k.reset();
    b.move(0.54, 0.01);
    expect(b.log.at(-1)!.s).toMatchObject({ state: 'past' });
    expect(b.log.at(-1)!.s.riseDb!).toBeGreaterThan(8);
  });

  it('keeps the peak when the student rests at it for 20 s', () => {
    const b = bench();
    b.move(0.2, 0.01);
    b.move(0.1, 0.004, (s) => s.state === 'at');
    b.move(0.158, 0.002);
    const s = b.rest(20);
    expect(s.state).toBe('at');
    expect(s.riseDb!).toBeGreaterThan(6);
  });

  it('is not fooled by a door slam', () => {
    const b = bench();
    b.rest(2);
    const before = b.log.at(-1)!.s.best!;
    for (let i = 0; i < 6; i++) b.put(b.level() + 25);
    b.rest(1);
    const s = b.log.at(-1)!.s;
    expect(s.state).toBe('quiet');
    expect(s.riseDb).toBeNull();
    expect(s.best! - before).toBeLessThan(2);
  });

  it('marks nothing when there is no tube, or the tone is lost in noise', () => {
    const k = tracker();
    const rnd = seeded(5);
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) seen.add(k.add(i * DT, -40 + 2 * rnd()).state);
    expect([...seen]).toEqual(['quiet']);
  });

  it('starts climbing again when a louder point turns up after a small one', () => {
    const k = tracker();
    const feed = (db: number, n: number, from = 0) => {
      let s!: Search;
      for (let i = 0; i < n; i++) s = k.add(from + i * DT, db);
      return s;
    };
    feed(-40, 100);
    feed(-32, 40);
    expect(feed(-40, 40).state).toBe('past');
    expect(feed(-24, 40).state).toBe('louder');
    const s = feed(-40, 40);
    expect(s.state).toBe('past');
    expect(s.riseDb).toBeCloseTo(16, 0);
  });

  it('forgets everything on reset', () => {
    const b = bench();
    b.move(0.2, 0.01);
    b.k.reset();
    expect(b.put(-40)).toMatchObject({ state: 'quiet', riseDb: null });
  });

  it('survives silence from the microphone', () => {
    const k = tracker();
    const s = k.add(0, -Infinity);
    expect(Number.isFinite(s.now)).toBe(true);
  });
});
