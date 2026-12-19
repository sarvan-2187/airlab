// Listens to a source: measures the room, then passes each block to the pluck
// catcher. Time is the sound clock, AudioContext.currentTime. No React here.
import { levelDb } from '../../sensors/audioInput';
import { pitch } from '../../sensors/pitch';
import { BLOCK, CLARITY, createPluckCatcher } from './pluck';
import type { PluckEvent } from './pluck';
import type { Source } from './source';

export const SPECTRUM_MAX_HZ = 1000;
export const SPECTRUM_POINTS = 168;
/** Levels from silence to full scale, for the meter. */
export const METER_MIN_DB = -80;
const ROOM_S = 1;
const LOUD_ROOM_DB = -35; // tune: above this a pluck hardly stands out
const QUIET_FLOOR_DB = -65; // a silent room would make any rustle look like a pluck
const BLOCK_GAP_S = 1 / 31;
const SHOW_GAP_S = 1 / 12;
const TIMEOUT_S = 20;
const SILENT_MS = 5000; // a muted microphone gives zeros, never a room

export type Live = { db: number; hz: number | null; spectrum: number[] };

type Handlers = {
  onRoom(roomDb: number, loud: boolean): void;
  onPluck(e: PluckEvent): void;
  onLive(l: Live): void;
  onTimeout(): void;
  /** Nothing but silence: the microphone is switched off, or the phone never started it. */
  onSilent(): void;
};

/** Starts listening; returns stop(). Give roomDb to skip measuring the room. */
export function listen(source: Source, h: Handlers, roomDb?: number): () => void {
  const { context, analyser, sampleRate } = source;
  const sound = new Float32Array(analyser.fftSize);
  const bins = new Float32Array(analyser.frequencyBinCount);
  const room: number[] = [];
  let catcher = roomDb === undefined ? null : createPluckCatcher(roomDb);
  let began = context.currentTime;
  let lastBlock = 0;
  let lastShown = 0;
  let frame = 0;
  let stopped = false;
  let opened: number | null = null;

  const spectrum = () => {
    analyser.getFloatFrequencyData(bins);
    const perBin = sampleRate / analyser.fftSize;
    const step = SPECTRUM_MAX_HZ / (SPECTRUM_POINTS - 1) / perBin;
    return Array.from({ length: SPECTRUM_POINTS }, (_, i) => {
      // The loudest bin in each step, so a thin peak is never missed.
      let top = -Infinity;
      for (let b = Math.round((i - 0.5) * step); b <= Math.round((i + 0.5) * step); b++) top = Math.max(top, bins[Math.max(0, b)] ?? -Infinity);
      return Math.max(0, Math.min(1, (top + 90) / 70));
    });
  };

  const tick = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    // By the screen's clock: the sound clock may be the thing that is stuck.
    opened ??= now;
    if (!catcher && room.length === 0 && now - opened > SILENT_MS) {
      h.onSilent();
      return stop();
    }
    const t = context.currentTime;
    if (t - lastBlock < BLOCK_GAP_S) return;
    lastBlock = t;
    source.read(sound);
    const block = sound.subarray(sound.length - BLOCK);
    const db = levelDb(block.subarray(BLOCK - 1024));
    const p = pitch(block, sampleRate);

    if (!catcher) {
      // The first blocks are the silence before the microphone starts.
      if (Number.isFinite(db)) room.push(db);
      if (t - began >= ROOM_S && room.length > 0) {
        room.sort((a, b) => a - b);
        const measured = Math.max(QUIET_FLOOR_DB, room[room.length >> 1]!);
        const loud = measured > LOUD_ROOM_DB;
        began = t;
        if (!loud) catcher = createPluckCatcher(measured);
        h.onRoom(measured, loud);
        if (loud) return stop();
      }
    } else {
      const e = catcher.push(t, db, p);
      if (e) {
        began = t;
        h.onPluck(e);
      } else if (t - began > TIMEOUT_S) {
        h.onTimeout();
        return stop();
      }
    }
    if (!stopped && t - lastShown >= SHOW_GAP_S) {
      lastShown = t;
      h.onLive({ db, hz: p.clarity >= CLARITY ? p.hz : null, spectrum: spectrum() });
    }
  };

  function stop() {
    stopped = true;
    cancelAnimationFrame(frame);
  }
  frame = requestAnimationFrame(tick);
  return stop;
}
