import { useEffect, useState } from 'react';
import { detectTier } from '@airlab/ai';
import { t } from '@airlab/content';
import { MOCK_CALIBRATION, mockSamples } from '@airlab/contracts';
import type { RunResult, TierReport } from '@airlab/contracts';
import { analyseRun } from '@airlab/physics';

// Day-zero home: proves the three packages are wired through their index
// files. The real Setup screen replaces this on Dec 17.
export function Home() {
  const [result] = useState<RunResult>(() => analyseRun(mockSamples(), MOCK_CALIBRATION));
  const [tier, setTier] = useState<TierReport | null>(null);

  useEffect(() => {
    let alive = true;
    void detectTier().then((r) => {
      if (alive) setTier(r);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main>
      <h1>{t('app.name')}</h1>
      <p>
        <a href="/camera-test">{t('cameraTest.title')}</a>
      </p>
      <dl className="stats">
        <dt>{t('result.gMeasured')}</dt>
        <dd>{result.gMeasured.toFixed(2)} m/s²</dd>
        <dt>{t('result.gCorrected')}</dt>
        <dd>{result.gCorrected.toFixed(2)} m/s²</dd>
        <dt>{t('settings.aiTier')}</dt>
        <dd>{tier ? tier.tier : t('common.loading')}</dd>
      </dl>
    </main>
  );
}
