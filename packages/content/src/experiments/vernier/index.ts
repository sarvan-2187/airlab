// NEEDS NATIVE REVIEW (hi, te, ta, kn)
import type { AgentHooks, Lang } from '@airlab/contracts';
import { word } from './viva';
import type { Words } from './viva';
export { vernierVivaFor } from './viva';

// Interface in English. Record, advice, voice and viva follow the selected language.
const ui = {
  title: 'Vernier calipers', unit: 'mm', inputHint: 'Enter a reading in mm.',
  addRow: 'Add a reading', analyse: 'Check readings',
  manual: 'Check my readings', practice: 'Practise on a drawn vernier', watch: 'Watch a round',
  labIntro: 'Use your own calipers. Enter the marks you see. AirLab checks the sums.',
  practiceIntro: 'Turn the calipers in 3D or read them in 2D. Try a sphere or a cylinder.',
  phone: 'Lay the phone flat beside your notebook. Keep both hands free for the calipers.',
  kit: 'What you need', setup: 'Before you measure',
  intro: 'Close the jaws first and check the zeros. Hold the object gently. Turn it between readings.',
  guide: 'MSR is the last whole millimetre at or before vernier zero. VSC is the number of the matching line.',
  divisions: 'Vernier divisions', scale: 'One main division is 1 mm. Choose the number of vernier divisions.',
  zeroLabel: 'Zero error (± mm)', lcLabel: 'Least count (mm)', sign: 'Change sign', signSymbol: '±', calibration: 'Check the scale', raw: 'Your readings', compareLC: 'Check LC against the number of divisions.',
  zeroHint: 'Right of the main zero is positive. Left is negative. Use 0 mm if the zeros match.',
  lcHint: 'Enter a least count above 0 mm and up to 1 mm.',
  invalidZero: 'Use a multiple of the scale’s least count between −1 mm and +1 mm.',
  rangeMsr: 'Use whole mm from 0 to 150.', rangeVsc: 'Use a whole line number from 0 to {max}.',
  badRow: 'Finish each started row. Check whole marks and a positive diameter up to 150 mm.',
  countHint: 'Take at least 3 readings. For the full record, take 6 readings in different directions.',
  compare: 'Check my sums too', compareHint: 'Enter VSC × LC, the observed reading and the corrected diameter. Scroll across to see all columns.',
  calculated: 'Calculated readings', fromScale: 'Check the scale marks on your calipers. AirLab checked the arithmetic.',
  checking: 'Your steps', right: 'Correct', wrong: 'Check', expected: 'Expected',
  savedError: 'Storage is full or unavailable. Keep this result open to copy it.',
  checkAgain: 'Check the marked step', next: 'New object', close: 'Close jaws',
  grip: 'Move the sliding jaw', touching: 'Jaws in contact. Read the scale.',
  drag: 'Slide the right jaw left until it touches the object. You can also use the arrow keys.',
  closed: 'Closed jaws', object: 'With the sphere', zoom: 'Magnified scale', match: 'Matching line',
  vibration: 'Vibration', vibrationHint: 'Feel the marks and a firm tap when the jaws touch.',
  demoTools: 'Try a mistake',
  sphere: 'Sphere', cylinder: 'Cylinder', withCylinder: 'With the cylinder',
  view: 'Instrument view', view2d: '2D', view3d: '3D', turnLeft: 'Turn left', turnRight: 'Turn right',
  resetView: 'Reset view', modelLabel: 'Turn the 3D vernier calipers with the arrow keys',
  grip3d: 'Arrow keys move the sliding jaw. Hold Shift and use the arrows to turn the view.',
  drag3d: 'Drag the blue slide towards the object. Drag elsewhere to turn the view.',
  orbitHint: 'Drag to rotate.',
  demoNote: 'Vernier calipers · Demo', line: 'line', msr: 'MSR', vsc: 'VSC', fraction: 'VSC × LC',
  observed: 'Observed', corrected: 'Corrected', number: '#',
  practiceHint: 'Enter all four values. MSR is a whole mark from 0 to 20 mm. VSC runs from 0 to 9. Use 0 to 20 mm for the answer.',
  closedGuide: 'Count from 0 for a shift to the right. For a shift to the left, count back from 10. Multiply by the least count.',
  signedRange: 'Enter a number between −1 mm and +1 mm.',
  trySlip: 'Pick a step to see a worked mistake. Sign and correction need a non-zero error.',
  practiceCheck: 'Check my steps',
  'zero_error_sign.title': 'Sign of the zero error', 'lc_wrong.title': 'Least count',
  'msr_misread.title': 'Main scale mark', 'vsc_misread.title': 'Matching line',
  'no_zero_correction.title': 'Missing zero correction', 'too_few_trials.title': 'Too few readings',
};

const local = {
  aim: ['Use of Vernier Callipers to measure diameter of a small spherical/cylindrical body.', 'वर्नियर कैलिपर्स से छोटी गोलाकार या बेलनाकार वस्तु का व्यास मापना।', 'వెర్నియర్ కాలిపర్స్‌తో చిన్న గోళం లేదా స్థూపం వ్యాసం కొలవడం.', 'வெர்னியர் அளவியால் சிறிய கோளம் அல்லது உருளையின் விட்டத்தை அளத்தல்.', 'ವರ್ನಿಯರ್ ಕ್ಯಾಲಿಪರ್ ಬಳಸಿ ಸಣ್ಣ ಗೋಳ ಅಥವಾ ಉರುಳೆಯ ವ್ಯಾಸ ಅಳೆಯುವುದು.'],
  tool: ['Vernier calipers','वर्नियर कैलिपर्स','వెర్నియర్ కాలిపర్స్','வெர்னியர் அளவி','ವರ್ನಿಯರ್ ಕ್ಯಾಲಿಪರ್'],
  toolHome: ['Use the drawing for practice.','अभ्यास के लिए चित्र का उपयोग करें।','సాధనకు బొమ్మ వాడండి.','பயிற்சிக்குப் படத்தைப் பயன்படுத்தவும்.','ಅಭ್ಯಾಸಕ್ಕೆ ಚಿತ್ರ ಬಳಸಿ.'],
  body: ['Small sphere or cylinder','छोटी गोली या बेलन','చిన్న గోళం లేదా స్థూపం','சிறு கோளம் அல்லது உருளை','ಸಣ್ಣ ಗೋಳ ಅಥವಾ ಉರುಳೆ'],
  bodyHome: ['A glass marble or a round pencil','काँच का कंचा या गोल पेंसिल','గోళీ లేదా గుండ్రని పెన్సిల్','கண்ணாடிக் கோலி அல்லது வட்டப் பென்சில்','ಗಾಜಿನ ಗೋಲಿ ಅಥವಾ ದುಂಡು ಪೆನ್ಸಿಲ್'],
  lens: ['Magnifying glass','आवर्धक लेंस','భూతద్దం','உருப்பெருக்கி','ಭೂತಗನ್ನಡಿ'],
  lensHome: ['Use the magnified scale in practice.','अभ्यास में बड़ा पैमाना देखें।','సాధనలో పెద్ద స్కేలు చూడండి.','பயிற்சியில் பெரிதாக்கிய அளவுகோலைப் பார்க்கவும்.','ಅಭ್ಯಾಸದಲ್ಲಿ ದೊಡ್ಡ ಮಾಪಕ ನೋಡಿ.'],
  resultLabel: ['Mean diameter','औसत व्यास','సగటు వ్యాసం','சராசரி விட்டம்','ಸರಾಸರಿ ವ್ಯಾಸ'],
  result: ['The diameter of the given body is {value}.','दी गई वस्तु का व्यास {value} है।','ఇచ్చిన వస్తువు వ్యాసం {value}.','கொடுக்கப்பட்ட பொருளின் விட்டம் {value}.','ಕೊಟ್ಟ ವಸ್ತುವಿನ ವ್ಯಾಸ {value}.'],
  precaution1: ['Look straight down at the marks. A sideways view shifts the lines.', 'रेखाओं को ठीक ऊपर से देखें। तिरछा देखने पर वे खिसकी लगती हैं।', 'గీతలను నేరుగా పైనుంచి చూడండి. పక్క నుంచి గీతలు మారినట్లు కనిపిస్తాయి.', 'கோடுகளை நேரே மேலிருந்து பார்க்கவும். பக்கவாட்டில் அவை நகர்ந்தது போல் தெரியும்.', 'ಗೆರೆಗಳನ್ನು ನೇರವಾಗಿ ಮೇಲಿನಿಂದ ನೋಡಿ. ಓರೆಯಾಗಿ ನೋಡಿದರೆ ಸರಿದಂತೆ ಕಾಣುತ್ತವೆ.'],
  precaution2: ['Keep the jaws square to the diameter. Tighten the screw gently so the object stays in place.', 'जबड़े व्यास पर लंबवत रखें। वस्तु को स्थिर रखने के लिए पेंच हल्का कसें।', 'దవడలు వ్యాసానికి లంబంగా ఉంచండి. వస్తువు కదలకుండా స్క్రూ మెల్లగా బిగించండి.', 'தாடைகளை விட்டத்திற்குச் செங்குத்தாக வைக்கவும். பொருள் நகராமல் திருகை மெதுவாக இறுக்கவும்.', 'ದವಡೆಗಳನ್ನು ವ್ಯಾಸಕ್ಕೆ ಲಂಬವಾಗಿ ಇಡಿ. ವಸ್ತು ಸರಿಯದಂತೆ ತಿರುಪನ್ನು ನಿಧಾನವಾಗಿ ಬಿಗಿಸಿ.'],
  error1: ['An uncorrected zero error shifts every reading. A gap or excess pressure changes the diameter you read.', 'शून्य त्रुटि छोड़ने से हर पाठ्यांक बदलता है। खाली जगह या अधिक दबाव से व्यास गलत आता है।', 'సున్నా దోషం సవరించకపోతే ప్రతి రీడింగ్ మారుతుంది. ఖాళీ లేదా ఎక్కువ ఒత్తిడితో వ్యాసం తప్పుతుంది.', 'பூஜ்ஜியப் பிழை எல்லா அளவுகளையும் மாற்றும். இடைவெளி அல்லது அதிக அழுத்தம் அளவை மாற்றும்.', 'ಸೊನ್ನೆ ದೋಷ ಸರಿಪಡಿಸದಿದ್ದರೆ ಎಲ್ಲ ಓದುಗಳೂ ಬದಲಾಗುತ್ತವೆ. ಅಂತರ ಅಥವಾ ಹೆಚ್ಚು ಒತ್ತಡದಿಂದ ವ್ಯಾಸ ತಪ್ಪುತ್ತದೆ.'],
  interpretationHint: ['How did the zero correction change your diameter?', 'शून्य सुधार से व्यास कैसे बदला?', 'సున్నా సవరణ వల్ల వ్యాసం ఎలా మారింది?', 'பூஜ்ஜியத் திருத்தம் விட்டத்தை எப்படி மாற்றியது?', 'ಸೊನ್ನೆ ತಿದ್ದುಪಡಿಯಿಂದ ವ್ಯಾಸ ಹೇಗೆ ಬದಲಾಯಿತು?'],
  clean: ['Your calculations check out.', 'गणना सही है।','లెక్కలు సరైనవి.','கணக்குகள் சரியாக உள்ளன.','ಲೆಕ್ಕಗಳು ಸರಿಯಾಗಿವೆ.'],
  recheck: ['Check the marked values against the working.', 'चिह्नित मानों को गणना से मिलाएँ।','గుర్తించిన విలువలను లెక్కలతో పోల్చండి.','குறித்த அளவுகளைக் கணக்குடன் ஒப்பிடவும்.','ಗುರುತಿಸಿದ ಮೌಲ್ಯಗಳನ್ನು ಲೆಕ್ಕಕ್ಕೆ ಹೋಲಿಸಿ.'],
  'zero_error_sign.advice': ['With the jaws closed, right is positive and left is negative. Subtract the signed error.', 'जबड़े बंद हों तो दाएँ धन और बाएँ ऋण है। चिह्न सहित त्रुटि घटाएँ।', 'మూసినప్పుడు కుడికి ధన, ఎడమకు ఋణ గుర్తు. గుర్తుతో సహా దోషం తీసేయండి.', 'மூடியபோது வலப்புறம் நேர்மம், இடப்புறம் எதிர்மம். குறியுடன் பிழையைக் கழிக்கவும்.', 'ಮುಚ್ಚಿದಾಗ ಬಲಕ್ಕೆ ಧನ, ಎಡಕ್ಕೆ ಋಣ. ಚಿಹ್ನೆಯೊಂದಿಗೆ ದೋಷ ಕಳೆಯಿರಿ.'],
  'lc_wrong.advice': ['Divide one main division by the number of vernier divisions.', 'एक मुख्य भाग को वर्नियर भागों की संख्या से भाग दें।','ప్రధాన భాగాన్ని వెర్నియర్ భాగాల సంఖ్యతో భాగించండి.','ஒரு முதன்மைப் பிரிவை வெர்னியர் பிரிவுகளின் எண்ணிக்கையால் வகுக்கவும்.','ಮುಖ್ಯ ವಿಭಾಗವನ್ನು ವರ್ನಿಯರ್ ವಿಭಾಗಗಳ ಸಂಖ್ಯೆಯಿಂದ ಭಾಗಿಸಿ.'],
  'msr_misread.advice': ['Read the last whole millimetre reached by vernier zero.', 'वर्नियर शून्य तक आखिरी पूरा मिलीमीटर पढ़ें।','వెర్నియర్ సున్నా చేరిన చివరి పూర్తి మిల్లీమీటరు చదవండి.','வெர்னியர் பூஜ்ஜியம் எட்டிய கடைசி முழு மில்லிமீட்டரைப் படிக்கவும்.','ವರ್ನಿಯರ್ ಸೊನ್ನೆ ತಲುಪಿದ ಕೊನೆಯ ಪೂರ್ಣ ಮಿಲಿಮೀಟರ್ ಓದಿ.'],
  'vsc_misread.advice': ['Look for one straight line across both scales. Count from vernier zero.', 'दोनों पैमानों पर सीधी रेखा देखें। वर्नियर शून्य से गिनें।','రెండు స్కేళ్లపై ఒకే సరళ గీత చూడండి. వెర్నియర్ సున్నా నుంచి లెక్కించండి.','இரு அளவுகோல்களிலும் நேராகப் பொருந்தும் கோட்டைக் காணவும். வெர்னியர் பூஜ்ஜியத்திலிருந்து எண்ணவும்.','ಎರಡೂ ಮಾಪಕಗಳಲ್ಲಿ ಒಂದೇ ನೇರ ಗೆರೆ ನೋಡಿ. ವರ್ನಿಯರ್ ಸೊನ್ನೆಯಿಂದ ಎಣಿಸಿ.'],
  'no_zero_correction.advice': ['Subtract the zero error from every observed reading.', 'हर पाठ्यांक से शून्य त्रुटि घटाएँ।','ప్రతి రీడింగ్ నుంచి సున్నా దోషం తీసేయండి.','ஒவ்வொரு அளவிலிருந்தும் பூஜ்ஜியப் பிழையைக் கழிக்கவும்.','ಪ್ರತಿ ಓದಿನಿಂದ ಸೊನ್ನೆ ದೋಷ ಕಳೆಯಿರಿ.'],
  'too_few_trials.advice': ['Turn the object. Take at least 3 readings in different directions.', 'वस्तु घुमाएँ। अलग दिशाओं में कम से कम 3 पाठ्यांक लें।','వస్తువును తిప్పండి. వేర్వేరు దిశల్లో కనీసం 3 రీడింగులు తీసుకోండి.','பொருளைத் திருப்பவும். வெவ்வேறு திசைகளில் குறைந்தது 3 அளவுகள் எடுக்கவும்.','ವಸ್ತುವನ್ನು ತಿರುಗಿಸಿ. ಬೇರೆ ದಿಕ್ಕುಗಳಲ್ಲಿ ಕನಿಷ್ಠ 3 ಓದುಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.'],
  principle: ['The scales have different spacings. The matching mark gives the fraction of a millimetre.', 'दोनों पैमानों की दूरियाँ अलग हैं। मिलने वाली रेखा मिलीमीटर का अंश देती है।','స్కేళ్లలో గీతల దూరం వేరు. కలిసే గీత మిల్లీమీటరులో భాగాన్ని ఇస్తుంది.','கோட்டு இடைவெளிகள் வேறுபடும். பொருந்தும் கோடு மில்லிமீட்டரின் பகுதியைக் காட்டும்.','ಗೆರೆಗಳ ಅಂತರ ಬೇರೆ. ಹೊಂದುವ ಗೆರೆ ಮಿಲಿಮೀಟರಿನ ಭಾಗ ತೋರಿಸುತ್ತದೆ.'],
  count: ['Readings','पाठ्यांक','రీడింగులు','அளவுகள்','ಓದುಗಳು'],
  uncertainty: ['Uncertainty','अनिश्चितता','అనిశ్చితి','ஐய அளவு','ಅನಿಶ್ಚಿತತೆ'],
  lc: ['Least count','अल्पतमांक','కనిష్ఠ కొలత','மீச்சிற்றளவு','ಕನಿಷ್ಠ ಅಳತೆ'],
  zero: ['Zero error','शून्य त्रुटि','సున్నా దోషం','பூஜ்ஜியப் பிழை','ಸೊನ್ನೆ ದೋಷ'],
  main: ['Main scale','मुख्य पैमाना','ప్రధాన స్కేలు','முதன்மை அளவுகோல்','ಮುಖ್ಯ ಮಾಪಕ'],
  vernier: ['Vernier scale','वर्नियर पैमाना','వెర్నియర్ స్కేలు','வெர்னியர் அளவுகோல்','ವರ್ನಿಯರ್ ಮಾಪಕ'],
  correction: ['Corrected diameter','शोधित व्यास','సవరించిన వ్యాసం','திருத்திய விட்டம்','ತಿದ್ದಿದ ವ್ಯಾಸ'],
  observedShort: ['Obs.','माप','కొలత','அளவு','ಅಳತೆ'],
  correctedShort: ['Corr.','शुद्ध','సవరణ','திருத்தம்','ತಿದ್ದುಪಡಿ'],
} satisfies Record<string, Words>;

const shared = { ...ui, formula: 'LC = 1 mm ÷ N. R = MSR + VSC × LC. D = R − e.' };
export type VernierKey = keyof typeof shared | keyof typeof local;
export function vernierT(key: VernierKey, lang: Lang = 'en'): string {
  return key in local ? word(local[key as keyof typeof local], lang) : shared[key as keyof typeof shared];
}
export const vernierKeys = Object.keys({ ...shared, ...local }) as VernierKey[];

type AgentResult = {
  meanMm: number; errorMm: number; digits: number; readings: number; zeroErrorMm: number; lcMm: number;
  mistakes: ReadonlyArray<{ id: string }>; hasMismatch: boolean;
};
export const vernierAgent: AgentHooks<AgentResult> = {
  facts(r, lang) {
    if (!r.readings) return [];
    const fact = (key: 'meanMm' | 'errorMm' | 'zeroErrorMm' | 'lcMm', label: VernierKey) =>
      ({ key, label: vernierT(label, lang), value: r[key], unit: ui.unit, digits: r.digits });
    return [fact('meanMm', 'resultLabel'), fact('errorMm', 'uncertainty'), fact('lcMm', 'lc'), fact('zeroErrorMm', 'zero'),
      { key: 'readings', label: vernierT('count', lang), value: r.readings, unit: '', digits: 0 }];
  },
  nextSteps(r, lang) {
    const id = r.mistakes[0]?.id;
    return [{ id: id ?? (r.hasMismatch ? 'recheck' : 'repeat'),
      text: vernierT(id ? `${id}.advice` as VernierKey : r.hasMismatch ? 'recheck' : 'precaution2', lang) }];
  },
  theory(lang) {
    const card = (title: VernierKey, id: VernierKey) => ({ id, title: vernierT(title, lang), body: vernierT(id, lang) });
    return [card('lc', 'principle'), card('zero', 'error1'), card('main', 'precaution1'), card('correction', 'precaution2')];
  },
  apparatus(lang) {
    return (['tool', 'body', 'lens'] as const).map(k => ({ name: vernierT(k, lang), home: vernierT(`${k}Home`, lang) }));
  },
};

export { vernierNarration, vernierPoses } from './reel';
