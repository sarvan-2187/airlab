import type { VivaQuestion } from '@airlab/contracts';

/** 3 questions after a clean run (`none`), 2 for each rule, in the same order in every language. */
export type OhmsLawQ = Pick<VivaQuestion, 'mistake' | 'question' | 'options' | 'correct' | 'reason'>;

export const viva: OhmsLawQ[] = [
  {
    mistake: 'none',
    question: 'You use a wire of the same material and thickness, but twice as long. What happens to its resistance?',
    options: ['It halves', 'It doubles', 'It stays the same'],
    correct: 1,
    reason: 'R = ρ ℓ ÷ A, so resistance grows in step with length.',
  },
  {
    mistake: 'none',
    question: 'You now use a longer wire of the same material. What happens to its resistivity?',
    options: ['It stays the same', 'It goes up', 'It goes down'],
    correct: 0,
    reason: 'At one temperature, resistivity depends only on the material, not on length or thickness.',
  },
  {
    mistake: 'none',
    question: 'What does the rheostat do in this circuit?',
    options: ['It measures the current', 'It stores charge', 'It changes the current'],
    correct: 2,
    reason: 'A rheostat is a variable resistor. Moving its slider changes the total resistance, so the current changes.',
  },
  {
    mistake: 'too_few',
    question: 'Why do we draw a graph from many readings instead of using one reading of V ÷ I?',
    options: ['The graph makes the resistance smaller', 'The best line evens out small reading errors', 'One reading gives no resistance at all'],
    correct: 1,
    reason: 'Some readings are a little high and some a little low. The line runs between them.',
  },
  {
    mistake: 'too_few',
    question: 'What does the slope of the graph of V against I give?',
    options: ['The resistance of the wire', 'The power used', 'The resistivity of the material'],
    correct: 0,
    reason: 'V = I R, so each extra ampere needs R more volts.',
  },
  {
    mistake: 'narrow_range',
    question: 'Why should the currents be spread far apart?',
    options: ['To use up the battery', 'To warm the wire', 'To fix the slope of the line well'],
    correct: 2,
    reason: 'When the points are bunched, a small reading error tilts the line a lot.',
  },
  {
    mistake: 'narrow_range',
    question: 'Why do we choose a long, thin wire for this experiment?',
    options: ['It has enough resistance to measure well', 'It costs less', 'It stays at zero volts'],
    correct: 0,
    reason: 'A long, thin wire has more resistance, so the voltmeter moves enough to read.',
  },
  {
    mistake: 'outlier',
    question: 'Why is the voltmeter connected in parallel with the wire?',
    options: ['So that all the current goes through it', 'To read the potential difference across the wire', 'To protect the battery'],
    correct: 1,
    reason: 'It compares the two ends of the wire. Its high resistance lets very little current through it.',
  },
  {
    mistake: 'outlier',
    question: 'Why is the ammeter connected in series?',
    options: ['Its resistance is very high', 'It needs its own battery', 'The same current must pass through it and the wire'],
    correct: 2,
    reason: 'In a series loop the current is the same everywhere, so the ammeter reads the current in the wire.',
  },
  {
    mistake: 'not_through_origin',
    question: 'Your voltmeter reads a little high even with no current. What does that do to the slope of your graph?',
    options: ['It makes the line steeper', 'It makes the line flatter', 'Nothing, the line only shifts up'],
    correct: 2,
    reason: 'Every point moves up by the same amount. The line shifts but does not tilt.',
  },
  {
    mistake: 'not_through_origin',
    question: 'What should you check before closing the key for the first time?',
    options: ['Both needles rest at zero', 'The wire is warm', 'The rheostat is disconnected'],
    correct: 0,
    reason: 'A needle that does not rest at zero adds the same error to every reading.',
  },
  {
    mistake: 'heating',
    question: 'Why do we open the key between readings?',
    options: ['To reset the ammeter', 'To keep the wire cool', 'To make the wire longer'],
    correct: 1,
    reason: 'Current warms the wire, and the resistance of a metal rises as it gets hotter.',
  },
  {
    mistake: 'heating',
    question: "Which of these does not follow Ohm's law?",
    options: ['A semiconductor diode', 'A constantan wire kept cool', 'A short nichrome wire kept cool'],
    correct: 0,
    reason: 'The graph of V against I for a diode is a curve, so V ÷ I is not constant.',
  },
  {
    mistake: 'rho_suspect',
    question: 'You use a wire of the same material and length, but twice as thick. What happens to its resistance?',
    options: ['It doubles', 'It becomes half', 'It becomes one quarter'],
    correct: 2,
    reason: 'Twice the diameter gives four times the area, and R = ρ ℓ ÷ A.',
  },
  {
    mistake: 'rho_suspect',
    question: 'Why must the diameter be measured so carefully?',
    options: ['It is squared in the formula', 'It is always in metres', 'It changes the current'],
    correct: 0,
    reason: 'The area is π d² ÷ 4, so a 5% error in d makes an error of about 10% in ρ.',
  },
];
