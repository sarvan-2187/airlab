import { useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking } from '@airlab/ai';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { Lang } from '@airlab/contracts';
import { OHMS_MIN_READINGS, analyseOhms } from '@airlab/physics/experiments/ohms-law';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { toggleOn } from '../../state/toggles';
import { Graph } from './Graph';
import { Live } from './Live';
import { Problem } from './Problem';
import { Readings, focusCell } from './Readings';
import type { Cell } from './Readings';
import type { Run } from './wire';
import { firstGap, looksLikeAmperes, looksLikeMilliamps, readingsOf, table } from './table';
import type { Table, Unit } from './table';
import { MIN_TO_SEE, coach, countTitle } from './working';

type Props = {
  lang: Lang;
  run: Run;
  table: Table;
  onTable(t: Table): void;
  onUnit(unit: Unit): void;
  /** The row to correct, when the student comes back from the result. */
  fix: number | null;
  onSee(): void;
  onBack(): void;
};

function useOffline(): boolean {
  const [off, setOff] = useState(() => !navigator.onLine);
  useEffect(() => {
    const look = () => setOff(!navigator.onLine);
    window.addEventListener('online', look);
    window.addEventListener('offline', look);
    return () => {
      window.removeEventListener('online', look);
      window.removeEventListener('offline', look);
    };
  }, []);
  return off;
}

export function Capture({ lang, run, table: t, onTable, onUnit, fix, onSee, onBack }: Props) {
  const [active, setActive] = useState<number | null>(null);
  // The student says the unit is right: do not ask again.
  const [keepUnit, setKeepUnit] = useState(false);
  const [passed, setPassed] = useState<Cell | null>(null);
  const offline = useOffline();

  // A half-typed number is not a reading yet, so the row being typed waits.
  const finished = t.rows.map((r, k) => (k === active ? { v: '', i: '' } : r));
  const settled = readingsOf(finished, run.unit);
  const result = analyseOhms(settled.readings, run.wire, run.lc);
  const n = settled.readings.length;
  const odd = result.rows.flatMap((r, k) => (r.odd ? [settled.from[k]!] : []));
  const typedIn = readingsOf(t.rows, run.unit).readings.length;
  const asMilli = keepUnit ? null : looksLikeMilliamps(finished, run.unit);
  const asAmps = keepUnit ? null : looksLikeAmperes(finished, run.unit);

  // Start typing at once, or go straight to the reading being corrected.
  const open = useRef({ first: t.rows.length === 1, fix });
  useEffect(() => {
    if (open.current.fix !== null) focusCell('v', open.current.fix);
    else if (open.current.first) focusCell('v', 0);
    return () => stopSpeaking();
  }, []);

  // Say the next step once, when a new reading is finished.
  const said = useRef(n);
  const firstOdd = odd[0];
  const saidOdd = useRef(firstOdd);
  useEffect(() => {
    if (n <= said.current) {
      if (active === null) said.current = n;
      return;
    }
    said.current = n;
    const newOdd = firstOdd !== undefined && firstOdd !== saidOdd.current;
    saidOdd.current = firstOdd;
    if (!toggleOn('coachVoice')) return;
    const line =
      newOdd ? T('coach.odd', lang, { r: firstOdd + 1 }) : n >= OHMS_MIN_READINGS ? T('coach.enough', lang) : T('coach.more', lang, { n: OHMS_MIN_READINGS - n });
    void speak(line, lang);
  }, [n, firstOdd, active, lang]);

  // The question took the keyboard away: go on typing where the student was.
  const answer = (go: () => void) => () => {
    go();
    requestAnimationFrame(() => focusCell('v', t.rows.length - 1));
  };
  if (asMilli !== null) {
    return (
      <Problem
        title={T('mA.title')}
        text={T('mA.text', 'en', { x: asMilli })}
        main={[T('mA.change'), answer(() => onUnit('mA'))]}
        other={[T('mA.keep'), answer(() => setKeepUnit(true))]}
        onBack={onBack}
      />
    );
  }
  if (asAmps !== null) {
    return (
      <Problem
        title={T('A.title')}
        text={T('A.text', 'en', asAmps)}
        main={[T('A.change'), answer(() => onUnit('A'))]}
        other={[T('A.keep'), answer(() => setKeepUnit(true))]}
        onBack={onBack}
      />
    );
  }

  // A half-filled row would drop out of the result without a word, so finish it first.
  function seeResult() {
    const gap = firstGap(t.rows, run.unit);
    if (!gap) return onSee();
    setPassed(gap);
    focusCell(gap.col, gap.at);
  }

  const enough = typedIn >= OHMS_MIN_READINGS;
  return (
    <Live
      title={countTitle(n)}
      onBack={onBack}
      actions={
        <>
          <button type="button" className={`btn ${enough ? 'btn-primary' : 'btn-secondary'}`} disabled={typedIn < MIN_TO_SEE} onClick={seeResult}>
            {T('see')}
          </button>
          <button type="button" className={`btn ${enough ? 'btn-secondary' : 'btn-primary'}`} onClick={() => focusCell(t.rows[t.rows.length - 1]!.v.trim() === '' ? 'v' : 'i', t.rows.length - 1)}>
            {T('next')}
          </button>
        </>
      }
    >
      {offline && <Notice kind="info">{T('offline')}</Notice>}
      <p className="ohm-say" role="status">
        {coach(n)}
      </p>
      <section className="lcard ohm-card" aria-label={T('tableTitle')}>
        <Readings table={t} unit={run.unit} odd={odd} active={active} onActive={setActive} passed={passed} onPassed={setPassed} onAction={(a) => onTable(table(t, a))} />
        {odd.map((at) => (
          <p key={at} className="ohm-why">
            <Icon name="alert" className="" />
            {T('odd', 'en', { r: at + 1 })}
          </p>
        ))}
      </section>
      {t.removed && (
        <div className="ohm-undo" role="status">
          <span>{T('removed', 'en', { r: t.removed.at + 1 })}</span>
          <button type="button" onClick={() => onTable(table(t, { type: 'undo' }))}>
            {T('undo')}
          </button>
        </div>
      )}
      <section className="lcard ohm-card">{n < 2 ? <p className="lcard-note">{T('noGraph')}</p> : <Graph result={result} unit={run.unit} height={206} />}</section>
    </Live>
  );
}
