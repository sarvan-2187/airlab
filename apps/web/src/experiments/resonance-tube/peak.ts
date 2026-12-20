// Follows the loudness while the water moves, and says where the loud point was.
// Pure: levels in, states out.

/** quiet: nothing yet. louder: climbing. past: the loud point went by. at: back on it. */
export type SearchState = 'quiet' | 'louder' | 'past' | 'at';
export type Search = {
  state: SearchState;
  now: number; // dB, smoothed
  best: number | null;
  /** The usual level away from the loud point. */
  away: number | null;
  /** How far the loud point stands above `away`. Null until one has gone by. */
  riseDb: number | null;
};

const RISE_DB = 6; // tune: the same limit as tone_not_heard
const DROP_DB = 3; // tune: past it once the level has fallen this far
const NEAR_DB = 1.5; // tune: back on it within this much
const LOUDER_DB = 3; // tune
const SETTLE = 25; // blocks before anything counts
const MIDDLE = 15; // blocks; a bang is shorter than half of this
const MEAN = 5;
const FLOOR_DB = -120;

const middle = (a: number[]) => a[a.length >> 1]!;

export function tracker(): { add(t: number, db: number): Search; reset(): void } {
  let raw: number[] = [];
  let mids: number[] = [];
  let usual: number[] = []; // sorted
  let best: number | null = null;
  let passed = false;

  return {
    add(_t, db) {
      raw = [...raw, Math.max(FLOOR_DB, db)].slice(-MIDDLE);
      mids = [...mids, middle([...raw].sort((a, b) => a - b))].slice(-MEAN);
      const now = mids.reduce((a, b) => a + b, 0) / mids.length;

      // Only levels near the usual one count towards it, so resting at the loud point does not raise it.
      if (usual.length === 0 || now <= middle(usual) + LOUDER_DB) {
        const i = usual.findIndex((x) => x > now);
        usual.splice(i < 0 ? usual.length : i, 0, now);
      }
      const away = middle(usual);
      if (usual.length < SETTLE) return { state: 'quiet', now, best: null, away, riseDb: null };

      if (passed && now > best! + DROP_DB) passed = false; // a louder point than the one marked
      if (best === null || now > best) best = now;
      if (best - away >= RISE_DB && now <= best - DROP_DB) passed = true;
      const state = passed ? (now >= best - NEAR_DB ? 'at' : 'past') : now > away + LOUDER_DB ? 'louder' : 'quiet';
      return { state, now, best, away, riseDb: passed ? best - away : null };
    },
    reset() {
      raw = [];
      mids = [];
      usual = [];
      best = null;
      passed = false;
    },
  };
}
