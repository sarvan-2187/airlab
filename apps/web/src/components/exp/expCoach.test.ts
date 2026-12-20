// The professor's coach on each platform experiment, through that experiment's own demo and real analysis.
import { describe, expect, it } from 'vitest';
import { expCoachStep, dropsCoach, ohmsCoach, screwGaugeCoach, sonometerCoach, tangentCoach, tubeCoach, vernierCoach } from '@airlab/physics/expCoach';
import { analyseSonometer } from '@airlab/physics/experiments/sonometer';
import { analyseTube } from '@airlab/physics/experiments/resonance-tube';
import { analyseOhms } from '@airlab/physics/experiments/ohms-law';
import { analyseTangent } from '@airlab/physics/experiments/tangent-galvanometer';
import { analyseScrewGauge } from '@airlab/physics/experiments/screw-gauge';
import { analyseVernier } from '@airlab/physics/experiments/vernier';
import { demoReadings } from '../../experiments/sonometer/demo';
import { DEMO_SETUP, NO_FAULTS as TUBE_OK, demoRun as tubeRun } from '../../experiments/resonance-tube/demo';
import { readSetup as readTube } from '../../experiments/resonance-tube/tube';
import { NO_FAULTS as OHMS_OK, demoRun as ohmsRun, demoSetup, withFault } from '../../experiments/ohms-law/demo';
import { readSetup as readWire } from '../../experiments/ohms-law/wire';
import { readingsOf } from '../../experiments/ohms-law/table';
import { DEMO_BH_T, DEMO_COIL, NO_FAULTS as TG_OK, demoRun as tgRun } from '../../experiments/tangent-galvanometer/demo';
import { measured } from '../../experiments/tangent-galvanometer/session';
import { demoDefaults, runDemo } from '../../experiments/viscosity/demo';
import { parseTable } from '../../experiments/screw-gauge/App';
import { demoTable } from '../../experiments/screw-gauge/demo';
import { expCoachLines } from './ExpCoach';

let seed = 3;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('the professor coaches every platform experiment from its own engine', () => {
  it('sonometer: a clean demo moves to the viva; a misread length is taken again', () => {
    const clean = sonometerCoach(analyseSonometer(demoReadings({ touched: false, misread: false, slipping: false, noisy: false }, 48000, rnd)));
    expect(expCoachStep('sonometer', clean).action).toBe('start_viva');
    const step = expCoachStep('sonometer', sonometerCoach(analyseSonometer(demoReadings({ touched: false, misread: true, slipping: false, noisy: false }, 48000, rnd))));
    expect(step).toMatchObject({ action: 'ask_redo', reason: { id: 'outlier_length', kind: 'redo' } });
  });

  it('resonance tube: a clean demo moves to the viva; one loud point asks for the second', () => {
    const read = readTube(DEMO_SETUP);
    if (!read.ok) throw new Error('demo setup');
    const coach = (run: ReturnType<typeof tubeRun>) => expCoachStep('resonance-tube', tubeCoach(analyseTube(run, read.setup), run.first.length + run.second.length));
    expect(coach(tubeRun(TUBE_OK)).action).toBe('start_viva');
    expect(coach(tubeRun({ ...TUBE_OK, single: true }))).toMatchObject({ action: 'ask_reading', reason: { id: 'one_resonance' } });
  });

  it("Ohm's law: a clean circuit moves to the viva; a misread meter is read again; three readings ask for more", () => {
    const coach = (f: typeof OHMS_OK) => {
      const s = readWire(demoSetup(f));
      if (!s.ok) throw new Error('demo setup');
      return expCoachStep('ohms-law', ohmsCoach(analyseOhms(readingsOf(ohmsRun(f), 'A').readings, s.run.wire, s.run.lc)));
    };
    expect(coach(OHMS_OK).action).toBe('start_viva');
    expect(coach(withFault(OHMS_OK, 'misread', true))).toMatchObject({ action: 'ask_redo', reason: { id: 'outlier', kind: 'redo' } });
    expect(coach(withFault(OHMS_OK, 'few', true))).toMatchObject({ action: 'ask_reading', reason: { id: 'too_few' } });
    expect(coach(withFault(OHMS_OK, 'diameter', true))).toMatchObject({ action: 'ask_redo', reason: { id: 'rho_suspect', kind: 'check' } });
  });

  it('tangent galvanometer: a clean demo moves to the viva; a coil off the meridian is checked', () => {
    const coach = (f: typeof TG_OK) => {
      const m = measured(tgRun(f));
      return expCoachStep('tangent-galvanometer', tangentCoach(analyseTangent(m.readings, DEMO_COIL, { ...m, expectedT: DEMO_BH_T })));
    };
    expect(coach(TG_OK).action).toBe('start_viva');
    expect(coach({ ...TG_OK, meridian: true })).toMatchObject({ action: 'ask_redo', reason: { kind: 'check' } });
    expect(coach({ ...TG_OK, few: true })).toMatchObject({ action: 'ask_reading' });
  });

  it('viscosity: three steady balls move to the viva; a narrow jar is checked', () => {
    expect(expCoachStep('viscosity', dropsCoach(runDemo(demoDefaults))).action).toBe('start_viva');
    expect(expCoachStep('viscosity', dropsCoach(runDemo({ ...demoDefaults, narrow: true })))).toMatchObject({ action: 'ask_redo', reason: { id: 'wall_too_close', kind: 'check' } });
    expect(expCoachStep('viscosity', dropsCoach(runDemo({ ...demoDefaults, count: 2 })))).toMatchObject({ action: 'ask_reading', reason: { id: 'too_few_beads' } });
  });

  it('screw gauge: the clean table moves to the viva; the demo slip is read again', () => {
    const coach = (mistake: boolean) => {
      const d = demoTable(mistake);
      const p = parseTable(d.gauge, d.rows);
      return expCoachStep('screw-gauge', screwGaugeCoach(analyseScrewGauge(p.trials, p.zeroErrorMm, p.lcMm ?? Number.NaN, p.setup)));
    };
    expect(coach(false).action).toBe('start_viva');
    expect(coach(true)).toMatchObject({ action: 'ask_redo', reason: { kind: 'redo' } });
  });

  it('vernier: a misread vernier line is read again', () => {
    const r = analyseVernier([{ msrMm: 20, vsc: 3, student: { vsc: 5 } }, { msrMm: 20, vsc: 3, student: {} }, { msrMm: 20, vsc: 3, student: {} }], 0, 0.1);
    expect(expCoachStep('vernier', vernierCoach(r))).toMatchObject({ action: 'ask_redo', reason: { id: 'vsc_misread' } });
  });

  it('words each decision in the first person, in the student language, with the engine figure', () => {
    const point = { title: 'Reading off the line', figure: '0.41 V', advice: 'Read both meters again.' };
    const redo = expCoachLines('ohms-law', { action: 'ask_redo', reason: { id: 'outlier', value: 0.41, kind: 'redo', reading: 2 } }, 'en', { point });
    expect(redo).toEqual({ say: 'I am asking you to take reading 3 again.', why: 'Reading off the line · 0.41 V', advice: 'Read both meters again.' });
    expect(expCoachLines('sonometer', { action: 'ask_reading', reason: { id: 'count', value: 3, target: 5 } }, 'en', { thing: 'length' }))
      .toMatchObject({ say: 'I need another length.', why: '3 of 5 readings' });
    expect(expCoachLines('viscosity', { action: 'ask_reading', reason: { id: 'spread', value: 0.062, target: 0.05 } }, 'hi', { thing: 'ball' }))
      .toMatchObject({ say: 'मुझे एक और गेंद चाहिए।', why: 'सापेक्ष मानक त्रुटि 6.20% > 5.00%' });
    expect(expCoachLines('vernier', { action: 'start_viva', reason: { id: 'ready', value: 0.004, target: 0.005 } }, 'en', {}).say)
      .toBe('Your readings agree, so you are ready for the viva.');
  });
});
