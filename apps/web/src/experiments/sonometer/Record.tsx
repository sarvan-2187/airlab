import { labT } from '@airlab/content';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { Lang } from '@airlab/contracts';
import type { SonometerResult } from '@airlab/physics/experiments/sonometer';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { RecordPage, canPrintRecord } from '../../components/exp/RecordPage';
import type { Step } from '../../components/StepStrip';
import { Graph } from './Graph';
import { HEAD, cells } from './Readings';
import { recordResult, working } from './working';
import type { Wire } from './working';

type Props = {
  id: string;
  lang: Lang;
  result: SonometerResult;
  wire: Wire | undefined;
  demo: boolean;
  note: string;
  onNote(text: string): void;
  onStep(step: Step): void;
  onBack(): void;
  onDone(): void;
};

export function Record({ id, lang, result: r, wire, demo, note, onNote, onStep, onBack, onDone }: Props) {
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
          table: { head: HEAD, rows: r.rows.map(cells) },
          working: working(r, wire, lang),
          result: recordResult(r, lang),
          precautions: ([1, 2, 3, 4, 5] as const).map((i) => T(`precaution.${i}`, lang)),
          errors: ([1, 2, 3, 4] as const).map((i) => T(`error.${i}`, lang)),
        }}
      />
      {r.rows.length > 1 && (
        <section className="sheet-paper sono-record-graph print-keep" lang={lang}>
          <h2>{T('graph', lang)}</h2>
          <Graph result={r} />
        </section>
      )}
    </ExpScreen>
  );
}
