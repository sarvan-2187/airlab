import { vernierT as t } from '@airlab/content/experiments/vernier';
import type { VernierKey } from '@airlab/content/experiments/vernier';
import type { Lang } from '@airlab/contracts';
import type { Entry, VernierMistake, VernierResult } from '@airlab/physics/experiments/vernier';

export const fields: Record<keyof Entry, VernierKey> = {
  zeroErrorMm: 'zero', lcMm: 'lc', msrMm: 'msr', vsc: 'vsc', vernierMm: 'fraction',
  observedMm: 'observed', correctedMm: 'corrected',
};

export const fixed = (valueMm: number, digits: number) => Number(valueMm.toPrecision(13)).toLocaleString('en-IN', {
  minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
});
export const mm = (valueMm: number, digits: number) => `${fixed(valueMm, digits)} ${t('unit')}`;
export const signed = (valueMm: number, digits: number) => `${valueMm > 0 ? '+' : ''}${mm(valueMm, digits)}`;
export const headline = (r: VernierResult) => `${fixed(r.meanMm, r.digits)} ± ${mm(r.errorMm, r.digits)}`;

export function figure(m: VernierMistake) {
  if (m.id === 'vsc_misread' || m.id === 'too_few_trials') return String(m.value);
  return `${m.value > 0 && m.id === 'zero_error_sign' ? '+' : ''}${m.value} ${t('unit')}`;
}

export function board(r: VernierResult, lang: Lang) {
  const say = (k: VernierKey) => t(k, lang);
  const unit = (k: VernierKey) => `${say(k)} (${t('unit')})`;
  const n = r.digits;
  const first = r.rows[0]!;
  const table = {
    head: [say('number'), unit('msr'), say('vsc'), unit('fraction'), unit('observedShort'), unit('correctedShort')],
    rows: r.rows.map((row, i) => [String(i + 1), String(row.msrMm), String(row.vsc),
      fixed(row.vernierMm, n), fixed(row.observedMm, n), fixed(row.correctedMm, n)]),
  };
  const working = [
    { label: say('lc'), line: `LC = 1 ${t('unit')} ÷ ${r.divisions} = ${mm(r.lcMm, n)}` },
    { label: say('zero'), line: `e = ${signed(r.zeroErrorMm, n)}` },
    { label: say('main'), line: `MSR₁ = ${mm(first.msrMm, 0)}` },
    { label: say('vernier'), line: `R₁ = ${first.msrMm} + ${first.vsc} × ${fixed(r.lcMm, n)} = ${mm(first.observedMm, n)}` },
    { label: say('correction'), line: `D₁ = ${fixed(first.observedMm, n)} − (${r.zeroErrorMm > 0 ? '+' : ''}${fixed(r.zeroErrorMm, n)}) = ${mm(first.correctedMm, n)}` },
    { label: say('resultLabel'), line: `D = ${mm(r.sumMm, n)} ÷ ${r.readings} ≈ ${mm(r.meanMm, n)}` },
  ];
  return { table, working, result: say('result').replace('{value}', headline(r)) };
}
