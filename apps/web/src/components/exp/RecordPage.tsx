import { useEffect, useId, useRef, useState } from 'react';
import { recordHeading, recordT } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { isNativeApp } from '../../state/platform';
import type { WorkingLine } from './WorkingSteps';

export type RecordContent = {
  aim: string;
  apparatus: string[];
  formula: string;
  /** Header row, then one row per reading, already formatted. */
  table: { head: string[]; rows: string[][] };
  working: WorkingLine[];
  result: string;
  precautions: string[];
  errors: string[];
};

type Props = {
  lang: Lang;
  content: RecordContent;
  /** The interpretation the student wrote before, if any. */
  note: string;
  onNote(text: string): void;
  /** What to think about in the interpretation; the pendulum's hint talks about g. */
  hint: string;
};

const SAVE_DELAY_MS = 400;

/** The practical record in the lab manual's order (give it key={run id}, so a new run starts a fresh note). Headings follow the student's language; the student writes the interpretation. */
export function RecordPage({ lang, content, note: initial, onNote, hint }: Props) {
  const [note, setNote] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const noteId = useId();
  const hintId = useId();
  useEffect(() => () => clearTimeout(timer.current), []);

  function change(text: string) {
    setNote(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onNote(text), SAVE_DELAY_MS);
  }

  const today = new Date().toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`);
  return (
    <>
      <p className="print-only print-meta">
        {recordT('record.name', lang)}: ____________ · {recordT('record.date', lang)}: {today}
      </p>
      <article className="sheet-paper" lang={lang}>
        <section>
          <h2>{recordT('record.aim', lang)}</h2>
          <p>{content.aim}</p>
        </section>
        <section>
          <h2>{recordT('record.apparatus', lang)}</h2>
          <p>{content.apparatus.join(', ')}</p>
        </section>
        <section>
          <h2>{recordHeading('formula', lang)}</h2>
          <p className="num">{content.formula}</p>
        </section>
        <section className="print-keep">
          <h2>{recordT('record.observations', lang)}</h2>
          <table className="obs5">
            <thead>
              <tr>
                {content.table.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="num">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        {content.working.length > 0 && (
          <section className="print-keep">
            <h2>{recordHeading('working', lang)}</h2>
            <ol className="working">
              {content.working.map((s) => (
                <li key={s.label}>
                  <span className="text-muted">{s.label}</span>
                  <span className="num">{s.line}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section>
          <h2>{recordT('record.result', lang)}</h2>
          <p className="num">{content.result}</p>
        </section>
        <section>
          <h2>{recordHeading('precautions', lang)}</h2>
          <ol>
            {content.precautions.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>{recordHeading('errors', lang)}</h2>
          <ol>
            {content.errors.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>
            <label htmlFor={noteId}>{recordT('record.interpretation', lang)}</label>
          </h2>
          <p id={hintId} className="text-muted no-print">
            {hint}
          </p>
          <textarea id={noteId} className="note-box no-print" aria-describedby={hintId} rows={4} value={note} onChange={(e) => change(e.target.value)} />
          <p className="print-only print-note">{note}</p>
        </section>
      </article>
    </>
  );
}

/** Print works in the browser; the Android app has no print dialog. */
export const canPrintRecord = (): boolean => !isNativeApp();
