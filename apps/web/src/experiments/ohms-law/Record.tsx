import { labT } from '@airlab/content';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { Lang } from '@airlab/contracts';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { RecordPage, canPrintRecord } from '../../components/exp/RecordPage';
import type { Step } from '../../components/StepStrip';
import { Circuit } from './Circuit';
import { Graph } from './Graph';
import { typed } from './wire';
import type { Run } from './wire';
import { cells, head, inUnit, recordResult, size, working } from './working';

type Props = {
  id: string;
  lang: Lang;
  run: Run;
  result: OhmsResult;
  demo: boolean;
  note: string;
  onNote(text: string): void;
  onStep(step: Step): void;
  onBack(): void;
  onDone(): void;
};

export function Record({ id, lang, run, result: r, demo, note, onNote, onStep, onBack, onDone }: Props) {
  const given = { label: T('w.given', lang), line: T('given', lang, { ...size(run.wire), lci: `${typed(inUnit(run.lc.i, run.unit))} ${run.unit}`, lcv: `${typed(run.lc.v)} V` }) };
  return (
    <ExpScreen
      lang="en"
      title={T('record.title')}
      step="record"
      onStep={onStep}
      onBack={onBack}
      demoNote={demo ? labT('lab.demo') : undefined}
      dock={
        <>
          {canPrintRecord() && (
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              {T('record.print')}
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onDone}>
            {T('record.done')}
          </button>
        </>
      }
    >
      <RecordPage
        key={id}
        lang={lang}
        note={note}
        onNote={onNote}
        hint={T('hint', lang)}
        content={{
          aim: T('aim', lang),
          apparatus: T('apparatus', lang).split(', '),
          formula: T('formula', lang),
          table: { head: head(run.unit), rows: cells(r, run.unit) },
          working: [given, ...working(r, run.wire, lang)],
          result: recordResult(r, run.wire, lang),
          precautions: ([1, 2, 3, 4] as const).map((i) => T(`precaution.${i}`, lang)),
          errors: ([1, 2, 3, 4] as const).map((i) => T(`error.${i}`, lang)),
        }}
      />
      <section className="sheet-paper print-keep" lang={lang}>
        <h2>{T('circuit', lang)}</h2>
        <Circuit lang={lang} />
      </section>
      {r.rows.length > 1 && (
        <section className="sheet-paper print-keep" lang={lang}>
          <h2>{T('graph', lang)}</h2>
          <Graph result={r} unit={run.unit} />
        </section>
      )}
    </ExpScreen>
  );
}
