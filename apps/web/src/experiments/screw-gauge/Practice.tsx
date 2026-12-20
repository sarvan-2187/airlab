// Mode 1, "Practise on a drawn screw gauge" (also the demo): pitch 0.5 mm,
// 50 circular divisions, so LC = 0.01 mm. Each round has a random wire and a
// random zero error. The student reads the zero error on the closed gauge,
// closes the screw on the wire (the ratchet stops there), enters zero error,
// PSR, CSR and the corrected reading, and checkTrial marks each part.
import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { screwGaugeT } from '@airlab/content/experiments/screw-gauge';
import type { ScrewGaugeKey } from '@airlab/content/experiments/screw-gauge';
import type { Lang } from '@airlab/contracts';
import { checkTrial, leastCountMm } from '@airlab/physics/experiments/screw-gauge';
import type { TrialCheck } from '@airlab/physics/experiments/screw-gauge';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { parseReading } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { useGaugeFeedback } from './haptics';
import './screw-gauge.css';

export const PITCH_MM = 0.5;
export const DIVISIONS = 50;
export const LC_MM = leastCountMm(PITCH_MM, DIVISIONS);
const MAX_OPEN_DIV = 600; // 6 mm
const PX_PER_MM = 24;
const X0 = 110; // sleeve zero
const REF_Y = 100;
const DIV_PX = 7; // vertical spacing of circular divisions on the drawing

export type Round = { wireDiv: number; zeroDiv: number };

/** A wire from 0.40 to 2.60 mm and a zero error from −5 to +5 divisions. */
export function newRound(rand: () => number = Math.random): Round {
  return { wireDiv: 40 + Math.floor(rand() * 221), zeroDiv: Math.floor(rand() * 11) - 5 };
}

/** What the instrument shows when the screw is opened by openDiv: PSR in mm and CSR in divisions. */
export function shownReading(openDiv: number, zeroDiv: number): { psrMm: number; csrDiv: number; shownDiv: number } {
  const shownDiv = openDiv + zeroDiv;
  const turns = Math.floor(shownDiv / DIVISIONS);
  return { psrMm: turns * PITCH_MM, csrDiv: shownDiv - turns * DIVISIONS, shownDiv };
}

/** Pointer and keyboard controls shared by practice and the instrument viewer. */
export function useGaugeControls(openDiv: number, turn: (value: number) => void,
  min = 0, max = MAX_OPEN_DIV) {
  const drag = useRef<{ x: number; start: number } | null>(null);
  return {
    onPointerDown(e: PointerEvent<SVGSVGElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, start: openDiv };
    },
    onPointerMove(e: PointerEvent<SVGSVGElement>) {
      // 1 screen pixel of drag turns the thimble by 1 circular division.
      if (drag.current) turn(drag.current.start + (e.clientX - drag.current.x));
    },
    onPointerUp() {
      drag.current = null;
    },
    onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') turn(openDiv - step);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') turn(openDiv + step);
      else if (e.key === 'PageDown') turn(openDiv - DIVISIONS);
      else if (e.key === 'PageUp') turn(openDiv + DIVISIONS);
      else if (e.key === 'Home') turn(min);
      else if (e.key === 'End') turn(max);
      else return;
      e.preventDefault();
    },
  };
}

export function GaugeSvg({ shownDiv, openDiv, wireDiv, viewBox, label, interactive, min = 0, max = MAX_OPEN_DIV, sheet = false }: {
  min?: number; max?: number; sheet?: boolean;
  shownDiv: number;
  openDiv: number;
  wireDiv: number | null;
  viewBox: string;
  label: string;
  interactive?: { onPointerDown(e: PointerEvent<SVGSVGElement>): void; onPointerMove(e: PointerEvent<SVGSVGElement>): void; onPointerUp(): void; onKeyDown(e: KeyboardEvent<SVGSVGElement>): void };
}) {
  const edge = X0 + shownDiv * LC_MM * PX_PER_MM;
  const csr = ((shownDiv % DIVISIONS) + DIVISIONS) % DIVISIONS;
  const mmMarks = Array.from({ length: 8 }, (_, i) => i);
  const circ = Array.from({ length: 13 }, (_, i) => i - 6);
  const anvil = 46;
  const gapPx = openDiv * LC_MM * 14;
  return (
    <svg
      viewBox={viewBox}
      role={interactive ? 'slider' : 'img'}
      aria-label={label}
      aria-valuemin={interactive ? min : undefined}
      aria-valuemax={interactive ? max : undefined}
      aria-valuenow={interactive ? openDiv : undefined}
      tabIndex={interactive ? 0 : undefined}
      onPointerDown={interactive?.onPointerDown}
      onPointerMove={interactive?.onPointerMove}
      onPointerUp={interactive?.onPointerUp}
      onPointerCancel={interactive?.onPointerUp}
      onLostPointerCapture={interactive?.onPointerUp}
      onKeyDown={interactive?.onKeyDown}
    >
      {/* U-frame, anvil and spindle, with the wire between them */}
      <path className="sg-frame" d={`M20 70 V160 Q20 180 40 180 H96 V150 H44 V70 Z`} />
      <rect className="sg-spindle" x={anvil} y={REF_Y - 6} width={4} height={12} />
      <rect className="sg-spindle" x={anvil + 4 + gapPx} y={REF_Y - 6} width={Math.max(0, X0 - anvil - 4 - gapPx)} height={12} />
      {wireDiv !== null && <rect className="sg-wire" x={anvil + 4} y={REF_Y - (sheet ? 24 : 14)} width={Math.max(2, wireDiv * LC_MM * 14)} height={sheet ? 48 : 28} rx={sheet ? 0 : 2} />}
      {/* sleeve with the linear scale: mm above the line, half mm below */}
      <rect className="sg-sleeve" x={X0 - 14} y={REF_Y - 14} width={230} height={28} />
      <line className="sg-ref" x1={X0} x2={X0 + 200} y1={REF_Y} y2={REF_Y} />
      {mmMarks.map((m) => (
        <g key={m}>
          <line className="sg-tick-major" x1={X0 + m * PX_PER_MM} x2={X0 + m * PX_PER_MM} y1={REF_Y} y2={REF_Y - 9} />
          <text className="sg-num" x={X0 + m * PX_PER_MM} y={REF_Y - 11} textAnchor="middle">{m}</text>
          <line className="sg-tick" x1={X0 + (m + 0.5) * PX_PER_MM} x2={X0 + (m + 0.5) * PX_PER_MM} y1={REF_Y} y2={REF_Y + 7} />
        </g>
      ))}
      {/* thimble, covering the sleeve from its edge; its circular scale at the edge */}
      <rect className="sg-thimble" x={edge} y={REF_Y - 44} width={70} height={88} rx={4} />
      {circ.map((k) => {
        const div = (((csr + k) % DIVISIONS) + DIVISIONS) % DIVISIONS;
        const yy = REF_Y - k * DIV_PX;
        const major = div % 5 === 0;
        return (
          <g key={k}>
            <line className={major ? 'sg-tick-major' : 'sg-tick'} x1={edge} x2={edge + (major ? 12 : 7)} y1={yy} y2={yy} />
            {major && <text className="sg-num" x={edge + 15} y={yy + 2.5}>{div}</text>}
          </g>
        );
      })}
      <rect className="sg-thimble" x={edge + 70} y={REF_Y - 20} width={24} height={40} rx={3} />
    </svg>
  );
}

const COLS: ReadingColumn[] = [
  { key: 'ze', label: screwGaugeT('partZero'), unit: 'mm', min: -1, max: 1 },
  { key: 'psr', label: screwGaugeT('partPsr'), unit: 'mm', min: 0, max: 25 },
  { key: 'csr', label: screwGaugeT('partCsr'), unit: 'div', min: 0, max: 49 },
  { key: 'corrected', label: screwGaugeT('partCorrected'), unit: 'mm', min: 0, max: 25 },
];

const MARK: Record<string, ScrewGaugeKey> = {
  ok: 'markOk',
  wrong: 'markWrong',
  sign: 'markSign',
  no_correction: 'markNoCorrection',
  follows: 'markFollows',
};

export function Practice({ lang, onMistake }: { lang: Lang; onMistake?(id: string | null): void }) {
  const say = (key: ScrewGaugeKey) => screwGaugeT(key, lang);
  const [round, setRound] = useState<Round>(() => newRound());
  const [openDiv, setOpenDiv] = useState(() => round.wireDiv + 120);
  const [entries, setEntries] = useState<Record<string, string>[]>([{}]);
  const [check, setCheck] = useState<TrialCheck | null>(null);

  const feedback = useGaugeFeedback();
  const contact = openDiv === round.wireDiv;
  function turn(to: number) {
    const next = Math.max(round.wireDiv, Math.min(MAX_OPEN_DIV, Math.round(to)));
    feedback.motion?.(openDiv, next, round.wireDiv, MAX_OPEN_DIV, DIVISIONS);
    setOpenDiv(next);
  }
  const shown = shownReading(openDiv, round.zeroDiv);
  const closed = shownReading(0, round.zeroDiv);
  const edge = X0 + shown.shownDiv * LC_MM * PX_PER_MM;

  function next() {
    const r = newRound();
    setRound(r);
    setOpenDiv(r.wireDiv + 120);
    setEntries([{}]);
    setCheck(null);
    onMistake?.(null);
  }

  function mark() {
    const row = entries[0] ?? {};
    const v = (k: string) => {
      const col = COLS.find((c) => c.key === k) as ReadingColumn;
      const c = parseReading(row[k] ?? '', col);
      return c.ok ? c.value : Number.NaN;
    };
    const result = checkTrial(
      { zeroErrorMm: v('ze'), psrMm: v('psr'), csrDiv: v('csr'), correctedMm: v('corrected') },
      { lcMm: LC_MM, zeroErrorMm: round.zeroDiv * LC_MM, psrMm: shown.psrMm, csrDiv: shown.csrDiv },
    );
    setCheck(result);
    onMistake?.(result.first);
  }

  const interactive = useGaugeControls(openDiv, turn);

  const parts = check
    ? ([
        ['partZero', check.parts.zeroError],
        ['partPsr', check.parts.psr],
        ['partCsr', check.parts.csr],
        ['partCorrected', check.parts.corrected],
      ] as const)
    : [];

  return (
    <>
      <section className="scard">
        <h2 className="card-title">{say('magnifier')}</h2>
        <p className="text-muted">{say('practiseClosed')}</p>
        <figure className="sg-figure">
          <GaugeSvg shownDiv={closed.shownDiv} openDiv={0} wireDiv={null} viewBox={`${X0 - 30} ${REF_Y - 40} 110 80`} label={say('magnifier')} />
        </figure>
      </section>
      <section className="scard">
        <h2 className="card-title">{say('practiseTitle')}</h2>
        <p className="text-muted sg-hint" aria-live="polite" data-contact={contact}>
          {say(contact ? 'wireContact' : 'practiseHint')}
        </p>
        <figure className="sg-figure">
          <GaugeSvg shownDiv={shown.shownDiv} openDiv={openDiv} wireDiv={round.wireDiv} viewBox="10 50 340 140" label={say('practiseTitle')} interactive={interactive} />
        </figure>
        <div className="sg-turns">
          <button type="button" className="btn btn-secondary" aria-label={say('turnRight')} onClick={() => turn(openDiv - 1)}>
            −
          </button>
          <button type="button" className="btn btn-secondary" aria-label={say('turnLeft')} onClick={() => turn(openDiv + 1)}>
            +
          </button>
        </div>
        <figure className="sg-figure">
          <GaugeSvg shownDiv={shown.shownDiv} openDiv={openDiv} wireDiv={round.wireDiv} viewBox={`${edge - 40} ${REF_Y - 40} 100 80`} label={say('magnifier')} />
        </figure>
        {feedback.control}
      </section>
      <section className="scard">
        <ReadingsTable
          columns={COLS}
          rows={entries}
          onChange={(r) => setEntries(r.slice(0, 1))}
          hint={(c) => say('rangeHint').replace('{min}', String(c.min)).replace('{max}', String(c.max)).replace('{unit}', c.unit)}
          addLabel={say('addRow')}
          minRows={1}
        />
        {check && (
          <ul className="sg-marks" aria-live="polite">
            {parts.map(([k, m]) => (
              <li key={k}>
                <span>{say(k)}</span>
                <span className={m === 'ok' ? 'sg-ok' : 'sg-bad'}>{say(MARK[m] ?? 'markWrong')}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="sg-turns">
          <button type="button" className="btn btn-primary" onClick={mark}>
            {say('practiseCheck')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={next}>
            {say('practiseNext')}
          </button>
        </div>
      </section>
    </>
  );
}
