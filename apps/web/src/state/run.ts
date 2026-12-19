import type { Calibration, Sample } from '@airlab/contracts';
import type { HandMark } from '../tracking/handPush';
import type { Settings } from './settings';

/** One recorded run, as handed from the Live screen to the Result screen. */
export type RecordedRun = {
  settings: Settings;
  calibration: Calibration;
  frame: { width: number; height: number }; // analysis frame the samples are in
  samples: Sample[];
  hands?: HandMark[]; // early looks for a hand on the bob, only when the push check is on
};

/** Analysis frame: 320 px on the long side, keeping the camera's aspect ratio. */
export function analysisSize(videoW: number, videoH: number): { width: number; height: number } {
  if (videoW <= 0 || videoH <= 0) return { width: 320, height: 240 };
  return videoW >= videoH
    ? { width: 320, height: Math.round((320 * videoH) / videoW) }
    : { width: Math.round((320 * videoW) / videoH), height: 320 };
}

/**
 * Analysis frame for a recorded video: fits inside 320x240 without stretching,
 * so 16:9 becomes 320x180. Same sizes as analysis/run_clips.py.
 */
export function fitAnalysisSize(videoW: number, videoH: number): { width: number; height: number } {
  if (videoW <= 0 || videoH <= 0) return { width: 320, height: 240 };
  const k = Math.min(320 / videoW, 240 / videoH);
  return { width: Math.round(videoW * k), height: Math.round(videoH * k) };
}
