import { labT } from '@airlab/content';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { Lang } from '@airlab/contracts';
import type { TubeResult, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { RecordPage, canPrintRecord } from '../../components/exp/RecordPage';
import type { Step } from '../../components/StepStrip';
import { Dim, Tube } from './Drawing';
import { runOf } from './tube';
import type { Readings } from './tube';
import { cm, plain, recordResult, working } from './working';

type Props = {
  id: string;
  lang: Lang;
  setup: TubeSetup;
  from: 'phone' | 'fork';
  readings: Readings;
  result: TubeResult;
  demo: boolean;
  note: string;
  onNote(text: string): void;
  onStep(step: Step): void;
  onBack(): void;
  onDone(): void;
};

/** The textbook's drawing of the two positions, not this run's lengths. */
function Diagram({ lang }: { lang: Lang }) {
  return (
    <svg viewBox="0 0 340 196" className="rt-draw" role="img" aria-label={T('waves.alt')}>
      <Tube x={68} top={20} cm={15.8} scale={2.7} height={150} quarters={1} />
      <Dim x={116} from={20} to={20 + 15.8 * 2.7}>
        ℓ₁
      </Dim>
      <Tube x={218} top={20} cm={49.9} scale={2.7} height={150} quarters={3} />
      <Dim x={266} from={20} to={20 + 49.9 * 2.7}>
        ℓ₂
      </Dim>
      <text x="85" y="190" textAnchor="middle">
        {T('diagram.first', lang)}
      </text>
      <text x="235" y="190" textAnchor="middle">
        {T('diagram.second', lang)}
      </text>
    </svg>
  );
}

export function Record({ id, lang, setup, from, readings, result: r, demo, note, onNote, onStep, onBack, onDone }: Props) {
  const run = runOf(readings);
  const row = (key: 'table.first' | 'table.second', at: 0 | 2, mean: number | null) => [
    plain(setup.hz),
    T(key, lang),
    ...[0, 1].map((i) => {
      const m = readings.marks[at + i];
      return m ? cm(m.lengthM) : '–';
    }),
    mean === null ? '–' : cm(mean),
  ];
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
          apparatus: T(from === 'fork' ? 'apparatusFork' : 'apparatus', lang).split(', '),
          formula: T(r.rough ? 'formulaOne' : 'formula', lang),
          table: {
            head: ['f (Hz)', T('table.length', lang), T('table.falling', lang), T('table.rising', lang), T('table.mean', lang)],
            rows: [row('table.first', 0, r.l1), row('table.second', 2, r.l2)],
          },
          working: working(r, run, setup, lang),
          result: recordResult(r, setup, lang),
          precautions: [T('precaution.1', lang), T('precaution.2', lang), T('precaution.3', lang), T(from === 'fork' ? 'precaution.4fork' : 'precaution.4', lang), T('precaution.5', lang)],
          errors: ([1, 2, 3] as const).map((i) => T(`error.${i}`, lang)),
        }}
      />
      <section className="sheet-paper print-keep" lang={lang}>
        <h2>{T('diagram.title', lang)}</h2>
        <Diagram lang={lang} />
      </section>
    </ExpScreen>
  );
}
