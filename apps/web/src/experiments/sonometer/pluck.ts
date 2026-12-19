// Decides when the wire was plucked and what note it gave. Pure: it is fed the
// time, level and pitch of each block, from the microphone or the demo.
import type { Pitch } from '../../sensors/pitch';

/** Samples per pitch block; about 0.09 s at phone rates. */
export const BLOCK = 4096;

export type PluckEvent = { kind: 'start' } | { kind: 'clear'; hz: number } | { kind: 'unclear' };

export const OVER_ROOM_DB = 12; // tune: a pluck stands this far above the room
const JUMP_DB = 6; // tune: and rises this much within LOOK_BACK_S
const LOOK_BACK_S = 0.12;
const SETTLE_S = 0.25; // one pluck cannot start twice in this time
// The note is read from 0.1 s after the pluck, once the knock has died. Times
// are the end of a block, so the first whole block ends 0.1 s later still.
const FROM_S = 0.2;
const TO_S = 1.0;
export const CLARITY = 0.85; // tune
const MIN_CLEAR = 5; // tune: clear blocks needed for one pluck
// A wire holds its note; a voice slides about.
const SAME_NOTE = 0.02; // tune
const AGREE = 0.8; // tune: share of the blocks that must give the same note

export function createPluckCatcher(roomDb: number) {
  let levels: Array<{ t: number; db: number }> = [];
  let start: number | null = null;
  let blocks = 0;
  let notes: number[] = [];
  let owedStart = false;

  const verdict = (): PluckEvent => {
    notes.sort((a, b) => a - b);
    const hz = notes[notes.length >> 1] ?? 0;
    const agree = notes.filter((x) => Math.abs(x / hz - 1) <= SAME_NOTE).length;
    const clear = agree >= MIN_CLEAR && agree >= notes.length * AGREE && notes.length * 2 >= blocks;
    return clear ? { kind: 'clear', hz } : { kind: 'unclear' };
  };

  return {
    push(t: number, db: number, p: Pitch): PluckEvent | null {
      levels = levels.filter((l) => t - l.t <= LOOK_BACK_S);
      const before = levels.length ? Math.min(...levels.map((l) => l.db)) : db;
      levels.push({ t, db });

      const jumped = db >= roomDb + OVER_ROOM_DB && db >= before + JUMP_DB;
      if (jumped && (start === null || t - start > SETTLE_S)) {
        // Plucked again before the last note was finished: keep that note if it was already clear.
        const last = start === null ? null : verdict();
        start = t;
        blocks = 0;
        notes = [];
        if (last?.kind === 'clear') {
          owedStart = true;
          return last;
        }
        return { kind: 'start' };
      }
      if (owedStart) {
        owedStart = false;
        return { kind: 'start' };
      }
      if (start === null) return null;
      if (t - start > TO_S) {
        start = null;
        const last = verdict();
        blocks = 0;
        notes = [];
        return last;
      }
      if (t - start >= FROM_S) {
        blocks++;
        if (p.clarity >= CLARITY && p.hz > 0) notes.push(p.hz);
      }
      return null;
    },
  };
}
