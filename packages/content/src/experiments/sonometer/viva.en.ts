import type { VivaQuestion } from '@airlab/contracts';

/** 3 questions after a clean run (`none`), 2 for each rule, in the same order in every language. */
export type SonometerQ = Pick<VivaQuestion, 'mistake' | 'question' | 'options' | 'correct' | 'reason'>;

export const viva: SonometerQ[] = [
  {
    mistake: 'none',
    question: 'You make the wire shorter and keep the same weight. What happens to the note?',
    options: ['It gets higher', 'It gets lower', 'It stays the same'],
    correct: 0,
    reason: 'n is proportional to 1/ℓ, so a shorter wire has a higher frequency.',
  },
  {
    mistake: 'none',
    question: 'A wire 60 cm long gives 180 Hz. What will 30 cm of the same wire give, at the same tension?',
    options: ['90 Hz', '180 Hz', '360 Hz'],
    correct: 2,
    reason: 'n × ℓ stays constant. Half the length gives twice the frequency.',
  },
  {
    mistake: 'none',
    question: 'What is resonance?',
    options: ['A sound dying away', 'A large vibration when the driving frequency equals the natural frequency', 'Two notes of different frequency played together'],
    correct: 1,
    reason: 'When the two frequencies match, each push adds to the motion, so it grows.',
  },
  {
    mistake: 'pitch_unclear',
    question: 'In the lab method, why does the paper rider jump off the wire?',
    options: ['The tuning fork blows air on it', 'The wire gets shorter', 'The wire vibrates strongly at resonance'],
    correct: 2,
    reason: 'When the wire has the same frequency as the fork, it vibrates most at the middle and throws the rider off.',
  },
  {
    mistake: 'pitch_unclear',
    question: 'Why does the sonometer have a hollow box?',
    options: ['To make the sound louder', 'To keep the wire straight', 'To raise the frequency'],
    correct: 0,
    reason: 'The box and the air in it vibrate with the wire and make the note louder.',
  },
  {
    mistake: 'too_few_lengths',
    question: 'Why do we measure five or more lengths?',
    options: ['To make the wire warm', 'To see whether the points lie on a straight line', 'To make the note louder'],
    correct: 1,
    reason: 'Two points always lie on a line. Five or more show whether the law is true.',
  },
  {
    mistake: 'too_few_lengths',
    question: 'Which graph is a straight line through the origin?',
    options: ['Length against frequency', 'Frequency times length against frequency', '1 over length against frequency'],
    correct: 2,
    reason: 'n is proportional to 1/ℓ. The graph of ℓ against n is a curve.',
  },
  {
    mistake: 'octave_jump',
    question: 'One reading gave twice the frequency you expected. How was the wire moving?',
    options: ['In one loop', 'In two loops', 'It was not moving'],
    correct: 1,
    reason: 'In two loops each wave is half as long, so the frequency is twice as high.',
  },
  {
    mistake: 'octave_jump',
    question: 'Why do we pluck the wire at its middle?',
    options: ['The wire moves most there when it vibrates in one loop', 'The wire is thinnest there', 'The tension is zero there'],
    correct: 0,
    reason: 'One loop gives the lowest note, the fundamental. Its middle moves the most.',
  },
  {
    mistake: 'outlier_length',
    question: 'Which length goes into the formula for the frequency?',
    options: ['The whole wire', 'The length of the box', 'The part of the wire between the two bridges'],
    correct: 2,
    reason: 'Only the part between the bridges vibrates to give the note.',
  },
  {
    mistake: 'outlier_length',
    question: 'You read one length too long. What happens to frequency times length for that reading?',
    options: ['It comes out too high', 'It comes out too low', 'It does not change'],
    correct: 0,
    reason: 'The frequency is right but ℓ is too big, so the product is too big.',
  },
  {
    mistake: 'narrow_range',
    question: 'Why should the lengths be spread out, and not all close together?',
    options: ['Short wires do not make a sound', 'Points close together cannot show the line clearly', 'The tension changes with length'],
    correct: 1,
    reason: 'When the points are bunched, a small error tilts the line a lot.',
  },
  {
    mistake: 'narrow_range',
    question: 'Frequency times length stays constant. Does that mean the frequency stays constant?',
    options: ['No, it falls when the length grows', 'Yes, it is always the same', 'No, it grows when the length grows'],
    correct: 0,
    reason: 'Only the product stays the same. When ℓ is larger, n is smaller.',
  },
  {
    mistake: 'tension_drift',
    question: 'The tension is made 4 times as large. What happens to the frequency at the same length?',
    options: ['It becomes 4 times', 'It stays the same', 'It becomes 2 times'],
    correct: 2,
    reason: 'n is proportional to √T, and the square root of 4 is 2.',
  },
  {
    mistake: 'tension_drift',
    question: 'What is m in the formula for the frequency?',
    options: ['The mass hung on the wire', 'The mass of each metre of the wire', 'The mass of the box'],
    correct: 1,
    reason: 'm is the mass per unit length of the wire. The hung mass M sets the tension, T = M g.',
  },
];
