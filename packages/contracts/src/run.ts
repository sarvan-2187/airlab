export type Sample = {
  t: number;      // seconds, from requestVideoFrameCallback media time
  x: number;      // bob centre, pixels in the 320x240 analysis frame
  y: number;
  found: boolean; // false if no bob was found in this frame
};

export type Calibration = {
  pivot: { x: number; y: number }; // pixels, same frame as Sample
  lengthM: number;                  // string length to bob centre, metres
};

export type MistakeId =
  | 'bob_lost' | 'too_few' | 'out_of_plane' | 'wide_release' | 'length_suspect';

export type Mistake = {
  id: MistakeId;
  severity: 'warn' | 'strong';
  value: number;  // the figure behind it, e.g. release angle in degrees
};

export type RunResult = {
  periodS: number;
  cycles: number;
  theta0Deg: number;       // mean peak angle across cycles
  gMeasured: number;       // m/s^2
  gCorrected: number;      // m/s^2
  gUncertainty: number;    // ± on gCorrected, m/s^2: δL/L + 2δT/T, with δL = 1 mm
  agmSquared: number;      // correction factor
  biasPercent: number;     // (1 - agmSquared) * 100
  radiusVariation: number; // (max - min) / mean
  lostFraction: number;
  mistakes: Mistake[];     // in rule order; mistakes[0] is the main mistake
};
