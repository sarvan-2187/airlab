import { describe, expect, it } from 'vitest';
import { findMistakes, RULE_ORDER, type RuleInput } from '../src/rules';

const clean: RuleInput = { lostFraction: 0, cycles: 10, radiusVariation: 0.01, releaseDeg: 5, gCorrected: 9.8 };
const ids = (r: RuleInput) => findMistakes(r).map((m) => m.id);

describe('mistake rules', () => {
  it('a clean run has no mistakes', () => {
    expect(findMistakes(clean)).toEqual([]);
  });

  it('bob_lost fires over 10% and not at 10%', () => {
    expect(ids({ ...clean, lostFraction: 0.11 })).toEqual(['bob_lost']);
    expect(ids({ ...clean, lostFraction: 0.1 })).toEqual([]);
  });

  it('too_few fires under 5 cycles and not at 5', () => {
    expect(ids({ ...clean, cycles: 4 })).toEqual(['too_few']);
    expect(ids({ ...clean, cycles: 5 })).toEqual([]);
  });

  it('out_of_plane fires over 5% and not at 5%', () => {
    expect(ids({ ...clean, radiusVariation: 0.051 })).toEqual(['out_of_plane']);
    expect(ids({ ...clean, radiusVariation: 0.05 })).toEqual([]);
  });

  it('wide_release fires over 10°, strong over 20°', () => {
    expect(findMistakes({ ...clean, releaseDeg: 10 })).toEqual([]);
    expect(findMistakes({ ...clean, releaseDeg: 15 })).toEqual([
      { id: 'wide_release', severity: 'warn', value: 15 },
    ]);
    expect(findMistakes({ ...clean, releaseDeg: 45 })[0]!.severity).toBe('strong');
    expect(findMistakes({ ...clean, releaseDeg: 20 })[0]!.severity).toBe('warn');
  });

  it('length_suspect fires outside 9.4 to 10.2 only with no other mistake', () => {
    expect(ids({ ...clean, gCorrected: 9.3 })).toEqual(['length_suspect']);
    expect(ids({ ...clean, gCorrected: 10.3 })).toEqual(['length_suspect']);
    expect(ids({ ...clean, gCorrected: 9.4 })).toEqual([]);
    expect(ids({ ...clean, gCorrected: 9.3, releaseDeg: 30 })).toEqual(['wide_release']);
  });

  it('reports mistakes in rule order', () => {
    const all: RuleInput = { lostFraction: 0.5, cycles: 2, radiusVariation: 0.2, releaseDeg: 40, gCorrected: 8 };
    expect(ids(all)).toEqual(['bob_lost', 'too_few', 'out_of_plane', 'wide_release']);
    expect(RULE_ORDER).toEqual(['bob_lost', 'too_few', 'out_of_plane', 'wide_release', 'length_suspect']);
  });

  it('skips checks it has no figure for', () => {
    expect(ids({ lostFraction: 1, cycles: 0, radiusVariation: null, releaseDeg: null, gCorrected: null }))
      .toEqual(['bob_lost', 'too_few']);
  });
});
