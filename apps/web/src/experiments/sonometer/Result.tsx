import { useMemo, useState } from 'react';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { sonometerCoach } from '@airlab/physics/expCoach';
import { labT } from '@airlab/content';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { Lang } from '@airlab/contracts';
import type { SonometerResult } from '@airlab/physics/experiments/sonometer';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ResultHero } from '../../components/exp/ResultHero';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import { Notice } from '../../components/Notice';
import { PlayWorking } from '../../components/PlayWorking';
import type { Step } from '../../components/StepStrip';
import { Graph } from './Graph';
import { Readings } from './Readings';
import { fixed, mainPoint, readingNo, reel, signed, working } from './working';
import type { Wire } from './working';

type Props = {
  lang: Lang;
  result: SonometerResult;
  wire: Wire | undefined;
  demo: boolean;
  onStep(step: Step): void;
  onBack(): void;
  onRedo(index: number): void;
  onMore(): void;
  onNew(): void;
};

function titleOf(r: SonometerResult): string {
  if (r.nl === null) return T('res.none');
  const marked = r.rows.length - r.used;
  if (marked > 0) return T(marked === 1 ? 'res.one' : 'res.some');
  return T(r.mistakes.length > 0 || r.missesOrigin ? 'res.check' : 'res.clean');
}

export function Result({ lang, result: r, wire, demo, onStep, onBack, onRedo, onMore, onNew }: Props) {
  const [playing, setPlaying] = useState(false);
  const main = r.mistakes[0];
  const redo = main?.reading;
  const point = mainPoint(r, 'en');
  // More readings cannot mend these: the old ones were taken at another tension, or measured the same wrong way.
  const restart = main ? main.id === 'tension_drift' : true;
  const film = useMemo(() => (r.nl === null ? null : reel(r, lang)), [r, lang]);
  const marked = r.rows.some((x) => x.mark);

  const stats: Array<[string, string]> = [];
  if (r.theoryNl !== null) stats.push([T('res.theory'), fixed(r.theoryNl)]);
  if (r.diffPercent !== null) stats.push([T('res.diff'), `${signed(r.diffPercent, 1)}%`]);
  stats.push([T('res.used'), marked ? T('res.of', 'en', { used: r.used, count: r.rows.length }) : String(r.used)]);

  return (
    <ExpScreen
      lang="en"
      title={titleOf(r)}
      topLine={T('res.lengths', 'en', { n: r.lengths })}
      step="result"
      onStep={onStep}
      onBack={onBack}
      demoNote={demo ? labT('lab.demo') : undefined}
      coach={<ExpCoach id="sonometer" lang={lang} summary={sonometerCoach(r)} thing="length" point={mainPoint(r, lang)}
        onRedo={(i) => (i !== undefined ? onRedo(i) : onMore())} onCheck={onNew} onMore={onMore} onViva={() => onStep('viva')} />}
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={redo !== undefined ? () => onRedo(redo) : restart ? onNew : onMore}>
            {main && redo !== undefined ? T('res.redo', 'en', readingNo(main)) : T(restart ? 'res.new' : 'res.add')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onStep('viva')}>
            {T('res.viva')}
          </button>
        </>
      }
    >
      <ResultHero label={T('res.hero')} value={r.nl === null ? '–' : fixed(r.nl)} error={r.nlSd === null ? undefined : `± ${fixed(r.nlSd)}`} unit="Hz m" stats={stats} />

      <MistakeCard
        lang={lang}
        cleanText={T('clean')}
        mistake={point}
        adviceLocal={point ? (lang === 'en' ? undefined : mainPoint(r, lang)?.advice) : T('cleanWhy', lang)}
      />

      {r.rows.length > 1 && (
        <section className="scard">
          <h2 className="card-title">{T('graph')}</h2>
          <Graph result={r} />
          {r.missesOrigin && main && <Notice kind="warn">{T('origin.advice')}</Notice>}
        </section>
      )}
      {r.rows.length > 0 && (
        <section className="scard">
          <h2 className="card-title">{T('tableTitle')}</h2>
          <Readings rows={r.rows} marks />
          {marked && <p className="text-muted">{T('res.leftOut')}</p>}
        </section>
      )}
      <WorkingSteps steps={working(r, wire, 'en')} onPlay={film ? () => setPlaying(true) : undefined} />
      {playing && film && <PlayWorking lang={lang} steps={film.steps} narration={film.narration} poses={film.poses} meaning={film.meaning} onClose={() => setPlaying(false)} />}
    </ExpScreen>
  );
}
