import { useMemo } from 'react';
import { t } from '@airlab/content';
import { analyseRun } from '@airlab/physics';
import { buildRunExport, downloadJson, runFileName } from '../state/exportRun';
import type { RecordedRun } from '../state/run';

type Props = {
  run: RecordedRun;
  onAgain(): void;
  onSetup(): void;
};

// Raw result for the tracking build: the numbers as analyseRun returns them.
// The designed Result screen replaces this on Dec 18.
export function Result({ run, onAgain, onSetup }: Props) {
  const { lang } = run.settings;
  const result = useMemo(() => analyseRun(run.samples, run.calibration), [run]);
  const found = run.samples.filter((s) => s.found).length;
  const durationS = run.samples.length > 0 ? run.samples[run.samples.length - 1]!.t : 0;

  function save() {
    const now = new Date();
    downloadJson(runFileName(now, run.settings.lengthM), buildRunExport(run, result, now));
  }

  return (
    <main>
      <h1>{t('result.title', lang)}</h1>
      <dl className="stats">
        <dt>{t('result.gMeasured', lang)}</dt>
        <dd>{result.gMeasured.toFixed(2)} m/s²</dd>
        <dt>{t('result.gCorrected', lang)}</dt>
        <dd>{result.gCorrected.toFixed(2)} m/s²</dd>
        <dt>{t('result.period', lang)}</dt>
        <dd>{result.periodS.toFixed(3)} s</dd>
        <dt>{t('result.releaseAngle', lang)}</dt>
        <dd>{result.theta0Deg.toFixed(1)}°</dd>
        <dt>{t('result.cycles', lang)}</dt>
        <dd>{result.cycles}</dd>
        <dt>{t('cameraTest.frames', lang)}</dt>
        <dd>
          {found} / {run.samples.length} ({durationS.toFixed(1)} s)
        </dd>
      </dl>

      <pre className="raw">{JSON.stringify(result, null, 2)}</pre>

      <div className="actions">
        <button type="button" onClick={save}>
          {t('result.saveSamples', lang)}
        </button>
        <button type="button" className="secondary" onClick={onAgain}>
          {t('result.tryAgain', lang)}
        </button>
        <button type="button" className="secondary" onClick={onSetup}>
          {t('common.back', lang)}
        </button>
      </div>
    </main>
  );
}
