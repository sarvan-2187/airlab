import type { VivaQuestion } from '@airlab/contracts';

/** 3 questions after a clean run (`none`), 2 for each rule, in the same order in every language. */
export type TubeQ = Pick<VivaQuestion, 'mistake' | 'question' | 'options' | 'correct' | 'reason'>;

export const viva: TubeQ[] = [
  {
    mistake: 'none',
    question: 'The room gets hotter. What happens to the speed of sound in air?',
    options: ['It goes down', 'It goes up', 'It stays the same'],
    correct: 1,
    reason: 'The air molecules move faster in warm air. The speed goes up by about 0.6 m/s for each °C.',
  },
  {
    mistake: 'none',
    question: 'Why is the second length about three times the first?',
    options: ['The tube holds a quarter wave, then three quarters', 'The tone is three times as loud', 'The water is three times as deep'],
    correct: 0,
    reason: 'There is a node at the water and an antinode just above the mouth. Only odd numbers of quarter waves fit.',
  },
  {
    mistake: 'none',
    question: 'Why do we use two loud points and not one?',
    options: ['To make the tone louder', 'To keep the water cold', 'To remove the end correction'],
    correct: 2,
    reason: 'The same end correction is in both lengths, so it cancels when we subtract them.',
  },
  {
    mistake: 'tone_not_heard',
    question: 'What is resonance?',
    options: ['A large vibration when the tone matches the natural frequency of the air column', 'An echo from the walls', 'A sound that slowly dies away'],
    correct: 0,
    reason: 'When the two frequencies match, each push adds to the motion, so the sound grows.',
  },
  {
    mistake: 'tone_not_heard',
    question: 'You use a real fork. How should you hold its prongs over the tube?',
    options: ['Touching the rim of the tube', 'Dipped in the water', 'Just above the mouth, without touching it'],
    correct: 2,
    reason: 'If the fork touches the tube, its vibration dies quickly and the tube may crack.',
  },
  {
    mistake: 'one_resonance',
    question: 'What is the end correction?',
    options: ['An error in the metre scale', 'The extra length because the antinode is just above the mouth', 'The length of tube under the water'],
    correct: 1,
    reason: 'It is about 0.3 times the width of the tube. With one loud point you have to add it yourself.',
  },
  {
    mistake: 'one_resonance',
    question: 'Your tube is too short for the second loud point. What can you change?',
    options: ['Use a higher frequency', 'Use a lower frequency', 'Make the tone louder'],
    correct: 0,
    reason: 'A higher frequency has a shorter wave, so both loud points move up the tube.',
  },
  {
    mistake: 'wrong_harmonic',
    question: 'The first loud point is at about 16 cm. Where do you expect the second?',
    options: ['At about 32 cm', 'At about 50 cm', 'At about 84 cm'],
    correct: 1,
    reason: 'The tube holds a quarter wave, then three quarters. So the second length is about three times the first.',
  },
  {
    mistake: 'wrong_harmonic',
    question: 'How far apart are two loud points next to each other?',
    options: ['A quarter of a wave', 'A full wave', 'Half a wave'],
    correct: 2,
    reason: 'Each new loud point adds half a wave, so v = 2 f (ℓ₂ − ℓ₁).',
  },
  {
    mistake: 'end_correction_odd',
    question: 'Which part of the curved water surface do we read?',
    options: ['The bottom of the curve, at eye level', 'The top of the curve, where it meets the tube', 'Any part, from above'],
    correct: 0,
    reason: 'Water curves up at the tube. Reading the bottom at eye level gives the same length every time.',
  },
  {
    mistake: 'end_correction_odd',
    question: 'Why must the tube be vertical?',
    options: ['So the water does not get warm', 'So the length on the scale is the length of the air column', 'So the tone has the right frequency'],
    correct: 1,
    reason: 'The water stays level. In a tilted tube its surface is slanted, so the length you read is wrong.',
  },
  {
    mistake: 'v_off',
    question: 'You type a frequency that is too high. What happens to your speed of sound?',
    options: ['It comes out too low', 'It does not change', 'It comes out too high'],
    correct: 2,
    reason: 'v = 2 f (ℓ₂ − ℓ₁), so a larger f gives a larger v.',
  },
  {
    mistake: 'v_off',
    question: 'About how fast does sound travel in air at 30 °C?',
    options: ['331 m/s', '349 m/s', '3 × 10⁸ m/s'],
    correct: 1,
    reason: '331 + 0.6 × 30 = 349 m/s. 331 m/s is the speed at 0 °C.',
  },
];
