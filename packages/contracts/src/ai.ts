import type { RunResult } from './run';

export type AiTier = 'full' | 'lite' | 'basic';
export type Lang = 'en' | 'hi' | 'te' | 'ta' | 'kn';

export type TierReport = {
  tier: AiTier;
  reason: string;           // e.g. "WebGPU missing", "speed test 5.2 tok/s"
  tokensPerSec?: number;
};

export interface Explainer {
  tier: AiTier;
  explain(result: RunResult, lang: Lang): Promise<string>; // must resolve, never throw
}
