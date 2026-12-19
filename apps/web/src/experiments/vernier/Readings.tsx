import { useState } from 'react';
import { vernierT as t } from '@airlab/content/experiments/vernier';
import type { Lang } from '@airlab/contracts';
import { analyseVernier, leastCountMm, maxDiameterMm, maxZeroMm, validMarks, validZero } from '@airlab/physics/experiments/vernier';
import type { VernierResult } from '@airlab/physics/experiments/vernier';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { completeRows, parseReading } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { board, headline } from './format';

export type CaptureProps = { lang: Lang; back(): void; finish(result: VernierResult): void };

export function SignedInput({ value, onChange, invalid }: { value: string; onChange(text: string): void; invalid: boolean }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor="v-zero">{t('zeroLabel')}</label>
      <div className="v-signed">
        <button type="button" aria-label={t('sign')} onClick={() => onChange(value.startsWith('-') ? value.slice(1) : '-' + value.replace(/^\+/, ''))}>
          {t('signSymbol')}
        </button>
        <input id="v-zero" className="input num" inputMode="decimal" value={value} onChange={e => onChange(e.target.value)} aria-invalid={invalid} />
      </div>
    </div>
  );
}

export function Observations({ result, lang }: { result: VernierResult; lang: Lang }) {
  const { table } = board(result, lang);
  return (
    <section className="scard">
      <h2 className="card-title">{t('calculated')}</h2>
      <div className="v-scroll">
        <table className="obs5">
          <thead><tr>{table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((cells, i) => <tr key={i}>{cells.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <strong className="num">{t('resultLabel', lang)} · {headline(result)}</strong>
    </section>
  );
}

export function Readings({ lang, back, finish }: CaptureProps) {
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}]);
  const [zero, setZero] = useState('0');
  const [divisions, setDivisions] = useState(10);
  const [lc, setLc] = useState(String(leastCountMm(1, divisions)));
  const [compare, setCompare] = useState(false);
  const lcMm = leastCountMm(1, divisions);
  const z = parseReading(zero, { min: -maxZeroMm, max: maxZeroMm });
  const l = parseReading(lc, { min: 0, max: 1 });
  const zeroOk = z.ok && validZero(z.value, lcMm);
  const lcOk = l.ok && l.value > 0;
  const columns: ReadingColumn[] = [
    { key: 'msrMm', label: t('msr'), unit: t('unit'), min: 0, max: maxDiameterMm },
    { key: 'vsc', label: t('vsc'), unit: t('line'), min: 0, max: divisions - 1 },
  ];
  if (compare) {
    columns.push(
      { key: 'vernierMm', label: t('fraction'), unit: t('unit'), min: 0, max: maxDiameterMm },
      { key: 'observedMm', label: t('observed'), unit: t('unit'), min: 0, max: maxDiameterMm + maxZeroMm },
      { key: 'correctedMm', label: t('corrected'), unit: t('unit'), min: 0, max: maxDiameterMm + maxZeroMm },
    );
  }
  // Ignore untouched rows only. Never silently discard a bad or incomplete trial.
  const started = rows.filter(row => columns.some(c => row[c.key]?.trim()));
  const values = completeRows(columns, started);
  const marksOk = values.length === started.length && z.ok &&
    values.every(v => validMarks(v.msrMm!, v.vsc!, divisions, z.value));
  const result = marksOk && values.length && zeroOk && lcOk
    ? analyseVernier(values.map(v => ({
        msrMm: v.msrMm!, vsc: v.vsc!,
        student: { lcMm: l.value, vernierMm: v.vernierMm, observedMm: v.observedMm, correctedMm: v.correctedMm },
      })), z.value, lcMm)
    : null;
  return (
    <ExpScreen lang={lang} title={t('manual')} onBack={back} topLine={t('title')}
      dock={<button className="btn btn-primary" disabled={!result} onClick={() => result && finish(result)}>{t('analyse')}</button>}>
      <section className="scard">
        <h2 className="card-title">{t('calibration')}</h2>
        <p className="text-muted">{t('scale')}</p>
        <div className="seg" role="group" aria-label={t('divisions')}>
          {[10, 20, 50].map(n => (
            <button key={n} aria-pressed={divisions === n} onClick={() => { setDivisions(n); setLc(String(leastCountMm(1, n))); }}>{n}</button>
          ))}
        </div>
        <div className="v-pair">
          <SignedInput value={zero} onChange={setZero} invalid={!zeroOk} />
          <label className="field"><span className="field-label">{t('lcLabel')}</span>
            <input className="input num" inputMode="decimal" value={lc} onChange={e => setLc(e.target.value)} aria-invalid={!lcOk} />
          </label>
        </div>
        <p className={zeroOk ? 'text-muted' : 'field-error'}>{t(zeroOk ? 'zeroHint' : 'invalidZero')}</p>
        {!lcOk && <p className="field-error">{t('lcHint')}</p>}
        {lcOk && l.value !== lcMm && <p className="field-error">{t('compareLC')}</p>}
      </section>
      <section className="scard">
        <h2 className="card-title">{t('raw')}</h2>
        <p className="text-muted">{t('guide')}</p>
        <label className="v-choice"><input type="checkbox" checked={compare} onChange={e => setCompare(e.target.checked)} />{t('compare')}</label>
        <p className="text-muted">{t(compare ? 'compareHint' : 'countHint')}</p>
      </section>
      <ReadingsTable columns={columns} rows={rows} onChange={setRows} addLabel={t('addRow')}
        hint={c => c.key === 'vsc' ? t('rangeVsc').replace('{max}', String(c.max)) : t(c.key === 'msrMm' ? 'rangeMsr' : 'inputHint')} />
      {!marksOk && started.length > 0 && <p className="field-error" role="alert">{t('badRow')}</p>}
      {result && <Observations result={result} lang={lang} />}
    </ExpScreen>
  );
}
