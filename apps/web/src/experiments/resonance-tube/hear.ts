// Listens to a source: the room first, then sets the tone's loudness, then
// follows the level at that one frequency. Time is the sound clock,
// AudioContext.currentTime. No React here.
import { BLOCK, toneDb, toneGain } from './level';
import { tracker } from './peak';
import type { Search } from './peak';
import type { Source } from './source';

const ROOM_S = 0.8;
const SET_S = 0.45; // the tone starts, then 85 ms of it fills the block
const SETS = 2;
const FIRST_GAIN = 0.05;
const BLOCK_GAP_S = 0.018;
const SHOW_GAP_S = 1 / 12;
export const OVER_ROOM_DB = 6; // tune: the tone must stand this far above the room
const FAINT_S = 3;
const OVERLOAD_DB = -3;
const LESS = 0.25; // 12 dB down
const ROOM_CLEAR_DB = 3; // noise under this never looks like a loud point
const SILENT_MS = 5000; // a muted microphone gives zeros, never a room

export type Heard = { search: Search; roomDb: number; faint: boolean };

type Handlers = {
  onSetting(): void;
  onListening(): void;
  onHeard(h: Heard): void;
  /** Nothing but silence: the microphone is switched off, or the phone never started it. */
  onSilent(): void;
};

/** Starts listening. `tone` false: the student's own fork makes the sound. */
export function hear(source: Source, hz: number, tone: boolean, h: Handlers): { stop(): void; again(): void } {
  const { context, sampleRate } = source;
  const x = new Float32Array(BLOCK);
  const found = tracker();
  let levels: number[] = [];
  let roomDb: number | null = null;
  let sets = tone ? SETS : 0;
  let gain = FIRST_GAIN;
  let began = context.currentTime;
  let faintFrom: number | null = null;
  let lastBlock = 0;
  let lastShown = 0;
  let frame = 0;
  let stopped = false;
  let opened: number | null = null;

  const middle = () => {
    levels.sort((a, b) => a - b);
    return levels[levels.length >> 1] ?? -Infinity;
  };
  const next = (t: number) => {
    levels = [];
    began = t;
  };

  const tick = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    // By the screen's clock: the sound clock may be the thing that is stuck.
    opened ??= now;
    const t = context.currentTime;
    if (t - lastBlock >= BLOCK_GAP_S) {
      lastBlock = t;
      source.read(x);
      const db = toneDb(x, hz, sampleRate);

      if (roomDb === null) {
        // The first blocks are the silence before the microphone starts.
        if (Number.isFinite(db)) levels.push(db);
        else began = t;
        if (levels.length > 0 && t - began >= ROOM_S) {
          roomDb = middle();
          next(t);
          if (tone) {
            source.tone(hz, gain);
            h.onSetting();
          } else h.onListening();
        }
      } else if (sets > 0) {
        if (t - began > SET_S / 2) levels.push(db);
        if (t - began >= SET_S) {
          gain = toneGain(gain, middle());
          source.tone(hz, gain);
          next(t);
          if (--sets === 0) h.onListening();
        }
      } else if (tone && t - began < SET_S / 2) {
        // the last change of loudness is still arriving
      } else if (tone && db > OVERLOAD_DB) {
        gain = Math.max(gain * LESS, 0.005);
        source.tone(hz, gain);
        found.reset();
        next(t);
      } else {
        const search = found.add(t, Math.max(db, roomDb + ROOM_CLEAR_DB));
        if (search.now >= roomDb + OVER_ROOM_DB) faintFrom = null;
        else faintFrom ??= t;
        if (t - lastShown >= SHOW_GAP_S) {
          lastShown = t;
          h.onHeard({ search, roomDb, faint: tone && faintFrom !== null && t - faintFrom > FAINT_S });
        }
      }
    }
    if (roomDb === null && levels.length === 0 && now - opened > SILENT_MS) {
      stop();
      h.onSilent();
    }
  };

  function stop() {
    stopped = true;
    cancelAnimationFrame(frame);
  }
  frame = requestAnimationFrame(tick);
  return { stop, again: () => found.reset() };
}
