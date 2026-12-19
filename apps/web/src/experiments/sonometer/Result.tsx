import { useMemo, useState } from 'react';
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
import { figure, fixed, mistakeAdvice, mistakeTitle, readingNo, reel, signed, working } from './working';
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
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={redo !== undefined ? () => onRedo(redo) : main ? onMore : onNew}>
            {main && redo !== undefined ? T('res.redo', 'en', readingNo(main)) : T(main ? 'res.add' : 'res.new')}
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
        mistake={main ? { title: mistakeTitle(main, 'en'), figure: figure(main), severity: main.severity, advice: mistakeAdvice(main, 'en') } : null}
        adviceLocal={main ? (lang === 'en' ? undefined : mistakeAdvice(main, lang)) : T('cleanWhy', lang)}
      />

      {r.rows.length > 1 && (
        <section className="scard">
          <h2 className="card-title">{T('graph')}</h2>
          <Graph result={r} />
          {r.missesOrigin && <Notice kind="warn">{T('res.origin')}</Notice>}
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
