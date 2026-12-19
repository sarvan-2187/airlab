import { useState } from 'react';
import type { Lang } from '@airlab/contracts';
import { vernierT as t } from '@airlab/content/experiments/vernier';
import { maxGapMm, maxZeroMm, practiceAttempt, practiceDivisions, practiceLcMm, RULE_ORDER } from '@airlab/physics/experiments/vernier';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { parseReading } from '../../components/exp/readings';
import { SignedInput } from './Readings';
import type { VernierResult } from '@airlab/physics/experiments/vernier';
import { Viewer } from './Viewer';
import type { Shape } from './camera';
import { Loupe } from './Instrument';
import { newRound } from './demo';
import { mm } from './format';
import { useJawFeedback } from './haptics';

type Props = {
  lang: Lang;
  back(): void;
  finish(result: VernierResult, shape: Shape): void;
  watch(result: VernierResult, shape: Shape): void;
};

export function Practice({ lang, back, finish, watch }: Props) {
  const [round] = useState(newRound);
  const [shape, setShape] = useState<Shape>('sphere');
  const [closed, setClosed] = useState(true);
  const [gapMm, setGap] = useState(maxGapMm);
  const feedback = useJawFeedback();
  function move(nextMm: number) {
    feedback.motion?.(gapMm, nextMm, round.diameterMm);
    setGap(nextMm);
  }
  const [zero, setZero] = useState('');
  const [msr, setMsr] = useState('');
  const [vsc, setVsc] = useState('');
  const [answer, setAnswer] = useState('');
  const z = parseReading(zero, { min: -maxZeroMm, max: maxZeroMm });
  const m = parseReading(msr, { min: 0, max: maxGapMm });
  const v = parseReading(vsc, { min: 0, max: practiceDivisions - 1 });
  const d = parseReading(answer, { min: 0, max: maxGapMm });
  const msrOk = m.ok && Number.isInteger(m.value);
  const vscOk = v.ok && Number.isInteger(v.value);
  const contact = gapMm === round.diameterMm;
  const entry = msrOk && vscOk && z.ok && d.ok
    ? { zeroErrorMm: z.value, msrMm: m.value, vsc: v.value, correctedMm: d.value }
    : undefined;
  const inspect = (showClosed: boolean, next = shape) => {
    setShape(next);
    setClosed(showClosed);
    window.scrollTo(0, 0);
  };
  const dock = closed
    ? <button className="btn btn-primary" onClick={() => inspect(false)}>{t(shape === 'sphere' ? 'object' : 'withCylinder')}</button>
    : !contact
      ? <button className="btn btn-primary" onClick={() => move(round.diameterMm)}>{t('close')}</button>
      : <button className="btn btn-primary" disabled={!entry} onClick={() => entry && finish(practiceAttempt(round, entry), shape)}>{t('practiceCheck')}</button>;
  return (
    <ExpScreen lang={lang} title={t('practice')} topLine={t('demoNote')} onBack={back} dock={dock}>
      <section className="scard">
        <div className="seg" role="group" aria-label={t('title')}>
          <button aria-pressed={closed} onClick={() => inspect(true)}>{t('closed')}</button>
          {(['sphere', 'cylinder'] as const).map(kind => (
            <button key={kind} aria-pressed={!closed && shape === kind} onClick={() => inspect(false, kind)}>{t(kind)}</button>
          ))}
        </div>
        <Viewer round={round} gapMm={gapMm} closed={closed} shape={shape} move={move} />
        <div className="v-sticky" data-contact={!closed && contact}>
          <div className="card-head">
            <strong>{t('zoom')}</strong>
            <span className="num">{t('lc')} · {mm(practiceLcMm, 1)}</span>
          </div>
          <Loupe gapMm={closed ? 0 : gapMm} zeroErrorMm={round.zeroErrorMm} />
        </div>
        {feedback.supported && (
          <label className="set-row set-toggle v-vibration">
            <span>{t('vibration')}<small>{t('vibrationHint')}</small></span>
            <input type="checkbox" className="switch" role="switch" aria-label={t('vibration')}
              checked={feedback.enabled} onChange={e => feedback.change(e.currentTarget.checked)} />
          </label>
        )}
        {closed && <p className="text-muted">{t('closedGuide')}</p>}
        <SignedInput value={zero} onChange={setZero} invalid={!!zero && !z.ok} />
        {!!zero && !z.ok && <span className="field-error">{t('signedRange')}</span>}
        {!closed && <>
          <p className="text-muted">{t('guide')}</p>
          <div className="v-pair">
            <label className="field"><span className="field-label">{t('msr')} ({t('unit')})</span>
              <input className="input num" value={msr} onChange={e => setMsr(e.target.value)} inputMode="numeric" aria-invalid={!!msr && !msrOk} />
            </label>
            <label className="field"><span className="field-label">{t('vsc')}</span>
              <input className="input num" value={vsc} onChange={e => setVsc(e.target.value)} inputMode="numeric" aria-invalid={!!vsc && !vscOk} />
            </label>
          </div>
          <label className="field"><span className="field-label">{t('correction')} ({t('unit')})</span>
            <input className="input num" value={answer} onChange={e => setAnswer(e.target.value)} inputMode="decimal" aria-invalid={!!answer && !d.ok} />
          </label>
          <p className={entry ? 'text-muted' : 'field-hint'}>{t('practiceHint')}</p>
        </>}
      </section>
      <button className="btn btn-secondary" onClick={() => watch(practiceAttempt(round), shape)}>{t('watch')}</button>
      <details className="scard details">
        <summary>{t('demoTools')}</summary>
        <p className="text-muted">{t('trySlip')}</p>
        {RULE_ORDER.map(id => id !== 'too_few_trials' && (
          <button key={id} className="btn btn-secondary"
            disabled={round.zeroErrorMm === 0 && (id === 'zero_error_sign' || id === 'no_zero_correction')}
            onClick={() => finish(practiceAttempt(round, id), shape)}>{t(`${id}.title`)}</button>
        ))}
      </details>
    </ExpScreen>
  );
}
