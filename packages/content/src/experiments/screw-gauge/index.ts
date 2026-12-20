// screw-gauge: every word the student reads or hears, from the NCERT kit manual,
// Class XI E2 (pages 7 to 11). The screens stay in English like the rest of the
// app; the record, the mistake advice and the viva follow the student's language.
// NEEDS NATIVE REVIEW (hi, te, ta, kn).
// Keep every number, symbol and unit (LC, PSR, CSR, M, n, mm, div) as it is.
import type { AgentHooks, Lang, VivaQuestion } from '@airlab/contracts';

/** One line in en, hi, te, ta, kn, in that order. */
type L5 = readonly [en: string, hi: string, te: string, ta: string, kn: string];
const AT = { en: 0, hi: 1, te: 2, ta: 3, kn: 4 } as const;

/** Screen text: English only, like the rest of the UI (CONTEXT.md section 10). */
const UI = {
  openModel: 'Explore the 3D screw gauge',
  modelTitle: '3D screw gauge',
  flatTitle: '2D screw gauge',
  flatHint: 'Slide right to open or left to close. Read the circular scale at the centre line.',
  vibration: 'Vibration',
  vibrationHint: 'Feel the divisions and two taps when the ratchet stops.',
  wireContact: 'The spindle touches the wire. Read the scale.',
  modelDemo: 'Screw gauge · Demo',
  modelWire: 'Wire',
  modelSheet: 'Sheet',
  modelZero: 'Empty',
  modelReset: 'Reset view',
  modelScale: 'Magnified scale',
  modelHint: 'Drag the thimble up to open or down to close. Drag the frame to rotate.',
  modelGrip: 'Arrow keys turn the thimble. Hold Shift and use the arrows to rotate the view.',
  modelGap: 'Gap',
  modelZeroed: 'Zero check',
  modelClose: 'Use the ratchet',
  modelOpen: 'Open the screw',
  modelEquation: 'Pitch scale + circular reading × least count',
  modelPlus: '+',
  modelMinus: '−',
  title: 'Screw gauge',
  modeCheck: 'Check my readings',
  modeCheckLine: 'Type the table from your notebook. AirLab redoes every row.',
  modePractise: 'Practise on a drawn screw gauge',
  modePractiseLine: 'Read a drawn gauge, then check each step.',
  objectLabel: 'What did you measure?',
  objectWire: 'Diameter of a wire',
  objectSheet: 'Thickness of a sheet',
  pitchLabel: 'Pitch',
  divisionsLabel: 'Circular divisions',
  closedLabel: 'Circular reading, screw closed',
  closedHint: 'The division on the line when the screw touches the stud',
  lcLabel: 'Least count',
  zeLabel: 'Zero error, with sign',
  zeHint: 'Positive if the circular reading is more than zero, negative if less',
  psrLabel: 'PSR, M',
  csrLabel: 'CSR, n',
  readingLabel: 'Your reading',
  correctedLabel: 'Your corrected value',
  optional: 'optional',
  rangeHint: 'Type a number from {min} to {max} {unit}',
  addRow: 'Add a reading',
  demo: 'Try with demo readings',
  demoMistake: 'Demo with a mistake',
  analyse: 'Work it out',
  resultLabel: 'Result',
  unit: 'mm',
  clean: 'Every row checks out.',
  rowOk: 'Right',
  rowWrong: 'Check this',
  rowBlank: 'Not written',
  rowsTitle: 'Row by row',
  meanLabel: 'Mean corrected value',
  practiseTitle: 'Drawn screw gauge',
  practiseHint: 'Drag the thimble or use the arrow keys. The ratchet stops at the wire.',
  practiseClosed: 'Zero check: the screw is closed. Read the zero error first.',
  practiseOpen: 'Open the screw',
  practiseCloseOnWire: 'Close on the wire',
  practiseCheck: 'Check my answer',
  practiseNext: 'New round',
  magnifier: 'Close-up of the reference line',
  partZero: 'Zero error',
  partPsr: 'PSR',
  partCsr: 'CSR',
  partCorrected: 'Corrected reading',
  markOk: 'Right',
  markWrong: 'Wrong',
  markSign: 'Wrong sign',
  markNoCorrection: 'Zero error not applied',
  markFollows: 'Right working, wrong reading',
  turnLeft: 'Open the screw by one division',
  turnRight: 'Close the screw by one division',
  'working.lc': 'Least count',
  'working.ze': 'Zero error',
  'working.reading': 'Reading, row 1',
  'working.corrected': 'Corrected, row 1',
  'working.mean': 'Mean of the corrected readings',
  'working.error': 'Uncertainty',
  reelTitle: 'How a screw gauge is read',
  interpretationHint: 'Why did the result come out this way? What would you change?',
} as const;

/** Text that follows the student's language: record, advice, mistakes. */
const LOCAL = {
  aim: [
    'Use of a screw gauge to (i) measure the diameter of a given wire, (ii) measure the thickness of a given sheet, and (iii) find the volume of an irregular lamina.',
    'स्क्रू गेज का उपयोग करके (i) दिए गए तार का व्यास मापना, (ii) दी गई चादर की मोटाई मापना, और (iii) अनियमित पटल का आयतन ज्ञात करना।',
    'స్క్రూ గేజ్ ఉపయోగించి (i) ఇచ్చిన తీగ వ్యాసం కొలవడం, (ii) ఇచ్చిన రేకు మందం కొలవడం, (iii) క్రమరహిత పలక ఘనపరిమాణం కనుగొనడం.',
    'திருகு அளவியைப் பயன்படுத்தி (i) கொடுக்கப்பட்ட கம்பியின் விட்டத்தை அளத்தல், (ii) கொடுக்கப்பட்ட தகட்டின் தடிமனை அளத்தல், (iii) ஒழுங்கற்ற தட்டின் கனஅளவைக் கண்டறிதல்.',
    'ಸ್ಕ್ರೂ ಗೇಜ್ ಬಳಸಿ (i) ಕೊಟ್ಟ ತಂತಿಯ ವ್ಯಾಸ ಅಳೆಯುವುದು, (ii) ಕೊಟ್ಟ ಹಾಳೆಯ ದಪ್ಪ ಅಳೆಯುವುದು, (iii) ಅನಿಯಮಿತ ಫಲಕದ ಘನಫಲ ಕಂಡುಹಿಡಿಯುವುದು.',
  ],
  notDone: [
    'AirLab covers (i) and (ii). Part (iii), the volume of an irregular lamina, is not in AirLab yet.',
    'AirLab (i) और (ii) करता है। भाग (iii), अनियमित पटल का आयतन, अभी AirLab में नहीं है।',
    'AirLab (i), (ii) చేస్తుంది. భాగం (iii), క్రమరహిత పలక ఘనపరిమాణం, ఇంకా AirLab లో లేదు.',
    'AirLab (i), (ii) ஐச் செய்கிறது. பகுதி (iii), ஒழுங்கற்ற தட்டின் கனஅளவு, இன்னும் AirLab இல் இல்லை.',
    'AirLab (i), (ii) ಮಾಡುತ್ತದೆ. ಭಾಗ (iii), ಅನಿಯಮಿತ ಫಲಕದ ಘನಫಲ, ಇನ್ನೂ AirLab ನಲ್ಲಿ ಇಲ್ಲ.',
  ],
  apparatus: [
    'Screw gauge, wire, metal sheet, millimetre graph paper, pencil',
    'स्क्रू गेज, तार, धातु की चादर, मिलीमीटर ग्राफ़ पेपर, पेंसिल',
    'స్క్రూ గేజ్, తీగ, లోహపు రేకు, మిల్లీమీటర్ గ్రాఫ్ పేపర్, పెన్సిల్',
    'திருகு அளவி, கம்பி, உலோகத் தகடு, மில்லிமீட்டர் வரைபடத் தாள், பென்சில்',
    'ಸ್ಕ್ರೂ ಗೇಜ್, ತಂತಿ, ಲೋಹದ ಹಾಳೆ, ಮಿಲಿಮೀಟರ್ ಗ್ರಾಫ್ ಕಾಗದ, ಪೆನ್ಸಿಲ್',
  ],
  formula: [
    'Least count = pitch ÷ number of circular divisions. Total reading = M + n × LC. Corrected reading = total reading − zero error, with its sign.',
    'अल्पतमांक = पिच ÷ वृत्ताकार भागों की संख्या। कुल पाठ्यांक = M + n × LC। संशोधित पाठ्यांक = कुल पाठ्यांक − शून्य त्रुटि, उसके चिह्न सहित।',
    'కనిష్ఠ కొలత = పిచ్ ÷ వృత్తాకార భాగాల సంఖ్య. మొత్తం రీడింగ్ = M + n × LC. సవరించిన రీడింగ్ = మొత్తం రీడింగ్ − శూన్య దోషం, దాని గుర్తుతో.',
    'மீச்சிற்றளவு = புரியிடைத் தூரம் ÷ வட்டக் கோல் பிரிவுகளின் எண்ணிக்கை. மொத்த அளவு = M + n × LC. திருத்திய அளவு = மொத்த அளவு − சுழிப் பிழை, அதன் குறியுடன்.',
    'ಕನಿಷ್ಠ ಎಣಿಕೆ = ಪಿಚ್ ÷ ವೃತ್ತಾಕಾರ ವಿಭಾಗಗಳ ಸಂಖ್ಯೆ. ಒಟ್ಟು ಓದು = M + n × LC. ಸರಿಪಡಿಸಿದ ಓದು = ಒಟ್ಟು ಓದು − ಶೂನ್ಯ ದೋಷ, ಅದರ ಚಿಹ್ನೆಯೊಂದಿಗೆ.',
  ],
  tableNo: ['S. No.', 'क्र.सं.', 'క్ర.సం.', 'வ.எண்', 'ಕ್ರ.ಸಂ.'],
  tablePsr: ['M (mm)', 'M (mm)', 'M (mm)', 'M (mm)', 'M (mm)'],
  tableCsr: ['n (div)', 'n (भाग)', 'n (భాగాలు)', 'n (பிரிவு)', 'n (ವಿಭಾಗ)'],
  tableReading: ['M + n × LC (mm)', 'M + n × LC (mm)', 'M + n × LC (mm)', 'M + n × LC (mm)', 'M + n × LC (mm)'],
  tableCorrected: ['Corrected (mm)', 'संशोधित (mm)', 'సవరించినది (mm)', 'திருத்தியது (mm)', 'ಸರಿಪಡಿಸಿದ್ದು (mm)'],
  resultWire: [
    'The diameter of the given wire, measured with the screw gauge, is',
    'स्क्रू गेज से मापा गया दिए गए तार का व्यास है',
    'స్క్రూ గేజ్‌తో కొలిచిన ఇచ్చిన తీగ వ్యాసం',
    'திருகு அளவியால் அளந்த கொடுக்கப்பட்ட கம்பியின் விட்டம்',
    'ಸ್ಕ್ರೂ ಗೇಜ್‌ನಿಂದ ಅಳೆದ ಕೊಟ್ಟ ತಂತಿಯ ವ್ಯಾಸ',
  ],
  resultSheet: [
    'The thickness of the given sheet is',
    'दी गई चादर की मोटाई है',
    'ఇచ్చిన రేకు మందం',
    'கொடுக்கப்பட்ட தகட்டின் தடிமன்',
    'ಕೊಟ್ಟ ಹಾಳೆಯ ದಪ್ಪ',
  ],
  precaution1: [
    'Use the ratchet, so the wire is not squeezed by undue pressure.',
    'रैचेट का उपयोग करें, ताकि अधिक दबाव से तार दबे नहीं।',
    'రాచెట్ వాడండి, అధిక ఒత్తిడితో తీగ నలగకుండా.',
    'அதிக அழுத்தத்தால் கம்பி நசுங்காமல் இருக்க ராட்செட்டைப் பயன்படுத்துங்கள்.',
    'ಹೆಚ್ಚು ಒತ್ತಡದಿಂದ ತಂತಿ ಜಜ್ಜದಂತೆ ರ‍್ಯಾಚೆಟ್ ಬಳಸಿ.',
  ],
  precaution2: [
    'Turn the screw in one direction only, or the screw develops play.',
    'पेंच को एक ही दिशा में घुमाएँ, वरना पेंच में ढीलापन आ जाता है।',
    'స్క్రూను ఒకే దిశలో తిప్పండి, లేకపోతే స్క్రూలో వదులు వస్తుంది.',
    'திருகை ஒரே திசையில் மட்டும் திருப்புங்கள், இல்லையெனில் திருகில் தளர்வு வரும்.',
    'ತಿರುಪನ್ನು ಒಂದೇ ದಿಕ್ಕಿನಲ್ಲಿ ತಿರುಗಿಸಿ, ಇಲ್ಲದಿದ್ದರೆ ತಿರುಪಿನಲ್ಲಿ ಸಡಿಲತೆ ಬರುತ್ತದೆ.',
  ],
  precaution3: [
    'The screw should move freely, with little friction.',
    'पेंच कम घर्षण के साथ आसानी से चले।',
    'స్క్రూ తక్కువ ఘర్షణతో సులభంగా కదలాలి.',
    'திருகு குறைந்த உராய்வுடன் எளிதாக நகர வேண்டும்.',
    'ತಿರುಪು ಕಡಿಮೆ ಘರ್ಷಣೆಯೊಂದಿಗೆ ಸುಲಭವಾಗಿ ಚಲಿಸಬೇಕು.',
  ],
  precaution4: [
    'Take readings at four or more places along the wire, each in two directions at right angles.',
    'तार की लंबाई पर चार या अधिक स्थानों पर, हर बार दो लंबवत दिशाओं में, पाठ्यांक लें।',
    'తీగ పొడవునా నాలుగు లేదా ఎక్కువ చోట్ల, ప్రతిసారీ రెండు లంబ దిశల్లో, రీడింగ్‌లు తీసుకోండి.',
    'கம்பியின் நீளத்தில் நான்கு அல்லது அதற்கு மேற்பட்ட இடங்களில், ஒவ்வொன்றிலும் இரு செங்குத்துத் திசைகளில், அளவுகள் எடுங்கள்.',
    'ತಂತಿಯ ಉದ್ದಕ್ಕೂ ನಾಲ್ಕು ಅಥವಾ ಹೆಚ್ಚು ಕಡೆ, ಪ್ರತಿ ಬಾರಿ ಎರಡು ಲಂಬ ದಿಕ್ಕುಗಳಲ್ಲಿ, ಓದುಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
  ],
  precaution5: [
    'Keep your eye straight in front of the scale to avoid parallax.',
    'लंबन से बचने के लिए आँख पैमाने के ठीक सामने रखें।',
    'దృష్టి భ్రమ రాకుండా కన్ను స్కేలుకు నేరుగా ఎదురుగా ఉంచండి.',
    'இடமாறு தோற்றப் பிழையைத் தவிர்க்கக் கண்ணை அளவுகோலுக்கு நேர் எதிரே வையுங்கள்.',
    'ದೃಷ್ಟಿಭ್ರಮೆ ತಪ್ಪಿಸಲು ಕಣ್ಣನ್ನು ಅಳತೆಪಟ್ಟಿಯ ನೇರ ಎದುರು ಇಡಿ.',
  ],
  error1: [
    'The wire may not have the same cross-section everywhere.',
    'तार का अनुप्रस्थ काट हर जगह एक समान न हो।',
    'తీగ అడ్డుకోత అన్నిచోట్లా ఒకేలా ఉండకపోవచ్చు.',
    'கம்பியின் குறுக்குவெட்டு எல்லா இடத்திலும் ஒரே மாதிரி இல்லாமல் இருக்கலாம்.',
    'ತಂತಿಯ ಅಡ್ಡಕೊಯ್ತ ಎಲ್ಲೆಡೆ ಒಂದೇ ಇಲ್ಲದಿರಬಹುದು.',
  ],
  error2: [
    'Backlash in the screw can be made small but not removed.',
    'पेंच का बैकलैश कम किया जा सकता है, पूरी तरह हटाया नहीं जा सकता।',
    'స్క్రూ బ్యాక్‌లాష్‌ను తగ్గించవచ్చు, పూర్తిగా తొలగించలేము.',
    'திருகின் பின்னடைவைக் குறைக்கலாம், முழுவதும் நீக்க முடியாது.',
    'ತಿರುಪಿನ ಬ್ಯಾಕ್‌ಲ್ಯಾಶ್ ಕಡಿಮೆ ಮಾಡಬಹುದು, ಸಂಪೂರ್ಣ ತೆಗೆಯಲಾಗದು.',
  ],
  error3: [
    'Undue pressure, or a wire that is not straight, changes the reading.',
    'अधिक दबाव, या सीधा न होने वाला तार, पाठ्यांक बदल देता है।',
    'అధిక ఒత్తిడి, లేదా నిటారుగా లేని తీగ, రీడింగ్‌ను మారుస్తుంది.',
    'அதிக அழுத்தம், அல்லது நேராக இல்லாத கம்பி, அளவை மாற்றும்.',
    'ಹೆಚ್ಚು ಒತ್ತಡ, ಅಥವಾ ನೇರವಿಲ್ಲದ ತಂತಿ, ಓದನ್ನು ಬದಲಿಸುತ್ತದೆ.',
  ],
  'zero_error_sign.title': ['Zero error has the wrong sign', 'शून्य त्रुटि का चिह्न गलत', 'శూన్య దోషం గుర్తు తప్పు', 'சுழிப் பிழையின் குறி தவறு', 'ಶೂನ್ಯ ದೋಷದ ಚಿಹ್ನೆ ತಪ್ಪು'],
  'zero_error_sign.advice': [
    'Circular reading more than zero with the screw closed: positive. Less than zero: negative. Then subtract it.',
    'पेंच बंद होने पर वृत्ताकार पाठ्यांक शून्य से अधिक: धनात्मक। कम: ऋणात्मक। फिर उसे घटाएँ।',
    'స్క్రూ మూసినప్పుడు వృత్తాకార రీడింగ్ సున్నా కంటే ఎక్కువ: ధన. తక్కువ: ఋణ. తర్వాత దాన్ని తీసివేయండి.',
    'திருகு மூடியிருக்கும்போது வட்டக் கோல் அளவு சுழிக்கு மேல்: நேர். கீழ்: எதிர். பிறகு அதைக் கழியுங்கள்.',
    'ತಿರುಪು ಮುಚ್ಚಿದಾಗ ವೃತ್ತಾಕಾರ ಓದು ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚು: ಧನ. ಕಡಿಮೆ: ಋಣ. ನಂತರ ಅದನ್ನು ಕಳೆಯಿರಿ.',
  ],
  'lc_wrong.title': ['Least count is off', 'अल्पतमांक गलत', 'కనిష్ఠ కొలత తప్పు', 'மீச்சிற்றளவு தவறு', 'ಕನಿಷ್ಠ ಎಣಿಕೆ ತಪ್ಪು'],
  'lc_wrong.advice': [
    'Least count = pitch ÷ circular divisions. For 0.5 mm and 50 divisions, that is 0.01 mm.',
    'अल्पतमांक = पिच ÷ वृत्ताकार भाग। 0.5 mm और 50 भागों के लिए यह 0.01 mm है।',
    'కనిష్ఠ కొలత = పిచ్ ÷ వృత్తాకార భాగాలు. 0.5 mm, 50 భాగాలకు ఇది 0.01 mm.',
    'மீச்சிற்றளவு = புரியிடைத் தூரம் ÷ வட்டப் பிரிவுகள். 0.5 mm, 50 பிரிவுகளுக்கு இது 0.01 mm.',
    'ಕನಿಷ್ಠ ಎಣಿಕೆ = ಪಿಚ್ ÷ ವೃತ್ತಾಕಾರ ವಿಭಾಗಗಳು. 0.5 mm ಮತ್ತು 50 ವಿಭಾಗಗಳಿಗೆ ಇದು 0.01 mm.',
  ],
  'psr_misread.title': ['Linear scale misread', 'रेखीय पैमाना गलत पढ़ा', 'రేఖీయ స్కేలు తప్పుగా చదివారు', 'நேர்க் கோல் தவறாகப் படிக்கப்பட்டது', 'ರೇಖೀಯ ಅಳತೆ ತಪ್ಪಾಗಿ ಓದಲಾಗಿದೆ'],
  'psr_misread.advice': [
    'One reading is off by a whole pitch. Look for the half-millimetre mark just before the thimble edge.',
    'एक पाठ्यांक पूरी एक पिच से अलग है। थिंबल के किनारे से ठीक पहले आधे मिलीमीटर का चिह्न देखें।',
    'ఒక రీడింగ్ ఒక పిచ్ మేర తేడాగా ఉంది. థింబుల్ అంచుకు ముందు అర మిల్లీమీటర్ గుర్తు చూడండి.',
    'ஒரு அளவு முழு ஒரு புரியிடைத் தூரம் விலகியுள்ளது. திம்பிள் விளிம்புக்கு முன் உள்ள அரை மில்லிமீட்டர் குறியைப் பாருங்கள்.',
    'ಒಂದು ಓದು ಒಂದು ಪೂರ್ಣ ಪಿಚ್‌ನಷ್ಟು ವ್ಯತ್ಯಾಸವಿದೆ. ಥಿಂಬಲ್ ಅಂಚಿನ ಮೊದಲು ಅರ್ಧ ಮಿಲಿಮೀಟರ್ ಗುರುತು ನೋಡಿ.',
  ],
  'csr_misread.title': ['Circular scale misread', 'वृत्ताकार पैमाना गलत पढ़ा', 'వృత్తాకార స్కేలు తప్పుగా చదివారు', 'வட்டக் கோல் தவறாகப் படிக்கப்பட்டது', 'ವೃತ್ತಾಕಾರ ಅಳತೆ ತಪ್ಪಾಗಿ ಓದಲಾಗಿದೆ'],
  'csr_misread.advice': [
    'Read the circular division that sits on the reference line, counting up from zero.',
    'संदर्भ रेखा पर बैठे वृत्ताकार भाग को पढ़ें, शून्य से ऊपर गिनते हुए।',
    'సూచన గీతపై ఉన్న వృత్తాకార భాగాన్ని, సున్నా నుంచి పైకి లెక్కిస్తూ చదవండి.',
    'குறிப்புக் கோட்டின் மேல் உள்ள வட்டப் பிரிவைச் சுழியிலிருந்து மேலே எண்ணிப் படியுங்கள்.',
    'ಉಲ್ಲೇಖ ರೇಖೆಯ ಮೇಲಿರುವ ವೃತ್ತಾಕಾರ ವಿಭಾಗವನ್ನು, ಸೊನ್ನೆಯಿಂದ ಮೇಲಕ್ಕೆ ಎಣಿಸಿ ಓದಿ.',
  ],
  'no_zero_correction.title': ['Zero error not applied', 'शून्य त्रुटि नहीं लगाई', 'శూన్య దోషం వర్తించలేదు', 'சுழிப் பிழை பயன்படுத்தப்படவில்லை', 'ಶೂನ್ಯ ದೋಷ ಅನ್ವಯಿಸಿಲ್ಲ'],
  'no_zero_correction.advice': [
    'Subtract the zero error, with its sign, from every reading.',
    'हर पाठ्यांक से शून्य त्रुटि, उसके चिह्न सहित, घटाएँ।',
    'ప్రతి రీడింగ్ నుంచి శూన్య దోషాన్ని, దాని గుర్తుతో, తీసివేయండి.',
    'ஒவ்வொரு அளவிலிருந்தும் சுழிப் பிழையை, அதன் குறியுடன், கழியுங்கள்.',
    'ಪ್ರತಿ ಓದಿನಿಂದ ಶೂನ್ಯ ದೋಷವನ್ನು, ಅದರ ಚಿಹ್ನೆಯೊಂದಿಗೆ, ಕಳೆಯಿರಿ.',
  ],
  'too_few_trials.title': ['Too few readings', 'बहुत कम पाठ्यांक', 'చాలా తక్కువ రీడింగ్‌లు', 'மிகக் குறைவான அளவுகள்', 'ತುಂಬಾ ಕಡಿಮೆ ಓದುಗಳು'],
  'too_few_trials.advice': [
    'Take at least 3 readings at different places before working it out.',
    'गणना से पहले अलग-अलग स्थानों पर कम से कम 3 पाठ्यांक लें।',
    'లెక్కించే ముందు వేర్వేరు చోట్ల కనీసం 3 రీడింగ్‌లు తీసుకోండి.',
    'கணக்கிடும் முன் வெவ்வேறு இடங்களில் குறைந்தது 3 அளவுகள் எடுங்கள்.',
    'ಲೆಕ್ಕ ಹಾಕುವ ಮೊದಲು ಬೇರೆ ಬೇರೆ ಕಡೆ ಕನಿಷ್ಠ 3 ಓದುಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
  ],
} as const satisfies Record<string, L5>;

export type ScrewGaugeKey = keyof typeof UI | keyof typeof LOCAL;

/** Record, advice and mistake lines follow the student's language; screen text stays English. */
export function screwGaugeT(key: ScrewGaugeKey, lang: Lang = 'en'): string {
  if (key in LOCAL) return LOCAL[key as keyof typeof LOCAL][AT[lang]];
  return UI[key as keyof typeof UI];
}

/** The precautions and sources of error in the manual's order. */
export const SCREW_GAUGE_PRECAUTIONS = ['precaution1', 'precaution2', 'precaution3', 'precaution4', 'precaution5'] as const;
export const SCREW_GAUGE_ERRORS = ['error1', 'error2', 'error3'] as const;

// ---------------------------------------------------------------------------
// Viva: three options, one correct, a one-line reason. Options keep the same
// order in every language, so `correct` is shared.

type Card = { mistake: string; correct: 0 | 1 | 2; question: L5; options: readonly [L5, L5, L5]; reason: L5 };
const same = (s: string): L5 => [s, s, s, s, s];

const VIVA: readonly Card[] = [
  {
    mistake: 'none',
    correct: 0,
    question: [
      'A screw gauge has a pitch of 0.5 mm and 50 circular divisions. What is its least count?',
      'स्क्रू गेज की पिच 0.5 mm है और 50 वृत्ताकार भाग हैं। अल्पतमांक कितना है?',
      'స్క్రూ గేజ్ పిచ్ 0.5 mm, వృత్తాకార భాగాలు 50. కనిష్ఠ కొలత ఎంత?',
      'திருகு அளவியின் புரியிடைத் தூரம் 0.5 mm, வட்டப் பிரிவுகள் 50. மீச்சிற்றளவு என்ன?',
      'ಸ್ಕ್ರೂ ಗೇಜ್‌ನ ಪಿಚ್ 0.5 mm, ವೃತ್ತಾಕಾರ ವಿಭಾಗಗಳು 50. ಕನಿಷ್ಠ ಎಣಿಕೆ ಎಷ್ಟು?',
    ],
    options: [same('0.01 mm'), same('0.1 mm'), same('0.05 mm')],
    reason: [
      'Least count = 0.5 mm ÷ 50 = 0.01 mm.',
      'अल्पतमांक = 0.5 mm ÷ 50 = 0.01 mm।',
      'కనిష్ఠ కొలత = 0.5 mm ÷ 50 = 0.01 mm.',
      'மீச்சிற்றளவு = 0.5 mm ÷ 50 = 0.01 mm.',
      'ಕನಿಷ್ಠ ಎಣಿಕೆ = 0.5 mm ÷ 50 = 0.01 mm.',
    ],
  },
  {
    mistake: 'none',
    correct: 1,
    question: [
      'Why do you turn the ratchet, not the thimble, at the end?',
      'अंत में थिंबल के बजाय रैचेट क्यों घुमाते हैं?',
      'చివర్లో థింబుల్ బదులు రాచెట్ ఎందుకు తిప్పుతారు?',
      'இறுதியில் திம்பிளுக்குப் பதிலாக ராட்செட்டை ஏன் திருப்புகிறோம்?',
      'ಕೊನೆಯಲ್ಲಿ ಥಿಂಬಲ್ ಬದಲು ರ‍್ಯಾಚೆಟ್ ಏಕೆ ತಿರುಗಿಸುತ್ತೇವೆ?',
    ],
    options: [
      ['So the screw moves faster', 'ताकि पेंच तेज़ चले', 'స్క్రూ వేగంగా కదలడానికి', 'திருகு வேகமாக நகர', 'ತಿರುಪು ವೇಗವಾಗಿ ಚಲಿಸಲು'],
      [
        'So it grips with the same light pressure each time',
        'ताकि हर बार एक जैसे हल्के दबाव से पकड़े',
        'ప్రతిసారీ ఒకే తేలికపాటి ఒత్తిడితో పట్టుకోవడానికి',
        'ஒவ்வொரு முறையும் ஒரே லேசான அழுத்தத்துடன் பிடிக்க',
        'ಪ್ರತಿ ಬಾರಿ ಒಂದೇ ಹಗುರ ಒತ್ತಡದಿಂದ ಹಿಡಿಯಲು',
      ],
      ['So the zero error goes away', 'ताकि शून्य त्रुटि हट जाए', 'శూన్య దోషం పోవడానికి', 'சுழிப் பிழை நீங்க', 'ಶೂನ್ಯ ದೋಷ ಹೋಗಲು'],
    ],
    reason: [
      'The ratchet slips once the grip is firm, so the wire is not squeezed.',
      'पकड़ मज़बूत होते ही रैचेट फिसल जाता है, इसलिए तार नहीं दबता।',
      'పట్టు గట్టిపడగానే రాచెట్ జారుతుంది, కాబట్టి తీగ నలగదు.',
      'பிடி உறுதியானதும் ராட்செட் நழுவும், எனவே கம்பி நசுங்காது.',
      'ಹಿಡಿತ ಗಟ್ಟಿಯಾದ ತಕ್ಷಣ ರ‍್ಯಾಚೆಟ್ ಜಾರುತ್ತದೆ, ಹಾಗಾಗಿ ತಂತಿ ಜಜ್ಜುವುದಿಲ್ಲ.',
    ],
  },
  {
    mistake: 'none',
    correct: 2,
    question: [
      'Why measure the wire in two directions at right angles?',
      'तार को दो लंबवत दिशाओं में क्यों मापते हैं?',
      'తీగను రెండు లంబ దిశల్లో ఎందుకు కొలుస్తారు?',
      'கம்பியை இரு செங்குத்துத் திசைகளில் ஏன் அளக்கிறோம்?',
      'ತಂತಿಯನ್ನು ಎರಡು ಲಂಬ ದಿಕ್ಕುಗಳಲ್ಲಿ ಏಕೆ ಅಳೆಯುತ್ತೇವೆ?',
    ],
    options: [
      ['The gauge reads only one way', 'गेज एक ही तरह पढ़ता है', 'గేజ్ ఒకే విధంగా చదువుతుంది', 'அளவி ஒரே விதமாகப் படிக்கும்', 'ಗೇಜ್ ಒಂದೇ ರೀತಿ ಓದುತ್ತದೆ'],
      ['It halves the zero error', 'इससे शून्य त्रुटि आधी होती है', 'శూన్య దోషం సగం అవుతుంది', 'சுழிப் பிழை பாதியாகும்', 'ಶೂನ್ಯ ದೋಷ ಅರ್ಧವಾಗುತ್ತದೆ'],
      ['The wire may not be perfectly round', 'तार पूरी तरह गोल न हो', 'తీగ పూర్తిగా గుండ్రంగా ఉండకపోవచ్చు', 'கம்பி முழுவதும் உருண்டையாக இல்லாமல் இருக்கலாம்', 'ತಂತಿ ಪೂರ್ಣ ದುಂಡಗಿಲ್ಲದಿರಬಹುದು'],
    ],
    reason: [
      'The mean of the two readings allows for a slightly oval wire.',
      'दोनों पाठ्यांकों का माध्य थोड़े अंडाकार तार की भरपाई करता है।',
      'రెండు రీడింగ్‌ల సగటు కొంచెం అండాకార తీగను సరిచేస్తుంది.',
      'இரு அளவுகளின் சராசரி சற்று நீள்வட்டக் கம்பியைச் சரிசெய்கிறது.',
      'ಎರಡು ಓದುಗಳ ಸರಾಸರಿ ಸ್ವಲ್ಪ ಅಂಡಾಕಾರದ ತಂತಿಯನ್ನು ಸರಿದೂಗಿಸುತ್ತದೆ.',
    ],
  },
  {
    mistake: 'none',
    correct: 0,
    question: [
      'What is backlash in a screw gauge?',
      'स्क्रू गेज में बैकलैश क्या है?',
      'స్క్రూ గేజ్‌లో బ్యాక్‌లాష్ అంటే ఏమిటి?',
      'திருகு அளவியில் பின்னடைவு என்றால் என்ன?',
      'ಸ್ಕ್ರೂ ಗೇಜ್‌ನಲ್ಲಿ ಬ್ಯಾಕ್‌ಲ್ಯಾಶ್ ಎಂದರೇನು?',
    ],
    options: [
      [
        'Slack: the thimble turns a little before the spindle moves when you reverse',
        'ढीलापन: दिशा उलटने पर स्पिंडल हिलने से पहले थिंबल थोड़ा घूमता है',
        'వదులు: దిశ మార్చినప్పుడు స్పిండిల్ కదలకముందే థింబుల్ కొంచెం తిరుగుతుంది',
        'தளர்வு: திசை மாற்றும்போது சுழல்தண்டு நகரும் முன் திம்பிள் சற்றுத் திரும்பும்',
        'ಸಡಿಲತೆ: ದಿಕ್ಕು ಬದಲಿಸಿದಾಗ ಸ್ಪಿಂಡಲ್ ಚಲಿಸುವ ಮೊದಲು ಥಿಂಬಲ್ ಸ್ವಲ್ಪ ತಿರುಗುತ್ತದೆ',
      ],
      ['The zero error of a new gauge', 'नए गेज की शून्य त्रुटि', 'కొత్త గేజ్ శూన్య దోషం', 'புதிய அளவியின் சுழிப் பிழை', 'ಹೊಸ ಗೇಜ್‌ನ ಶೂನ್ಯ ದೋಷ'],
      ['The width of the reference line', 'संदर्भ रेखा की चौड़ाई', 'సూచన గీత వెడల్పు', 'குறிப்புக் கோட்டின் அகலம்', 'ಉಲ್ಲೇಖ ರೇಖೆಯ ಅಗಲ'],
    ],
    reason: [
      'Turn the screw one way only while reading, so the slack does not enter the reading.',
      'पढ़ते समय पेंच एक ही दिशा में घुमाएँ, ताकि ढीलापन पाठ्यांक में न आए।',
      'చదివేటప్పుడు స్క్రూను ఒకే దిశలో తిప్పండి, వదులు రీడింగ్‌లో రాకుండా.',
      'படிக்கும்போது திருகை ஒரே திசையில் திருப்புங்கள், தளர்வு அளவில் சேராமல் இருக்க.',
      'ಓದುವಾಗ ತಿರುಪನ್ನು ಒಂದೇ ದಿಕ್ಕಿನಲ್ಲಿ ತಿರುಗಿಸಿ, ಸಡಿಲತೆ ಓದಿಗೆ ಸೇರದಂತೆ.',
    ],
  },
  {
    mistake: 'zero_error_sign',
    correct: 1,
    question: [
      'Screw closed, the circular scale reads 4 divisions past zero. LC = 0.01 mm. What is the zero error?',
      'पेंच बंद है, वृत्ताकार पैमाना शून्य से 4 भाग आगे पढ़ता है। LC = 0.01 mm। शून्य त्रुटि कितनी है?',
      'స్క్రూ మూసి ఉంది, వృత్తాకార స్కేలు సున్నా దాటి 4 భాగాలు చూపుతుంది. LC = 0.01 mm. శూన్య దోషం ఎంత?',
      'திருகு மூடியுள்ளது, வட்டக் கோல் சுழியைத் தாண்டி 4 பிரிவுகள் காட்டுகிறது. LC = 0.01 mm. சுழிப் பிழை என்ன?',
      'ತಿರುಪು ಮುಚ್ಚಿದೆ, ವೃತ್ತಾಕಾರ ಅಳತೆ ಸೊನ್ನೆ ದಾಟಿ 4 ವಿಭಾಗ ತೋರಿಸುತ್ತದೆ. LC = 0.01 mm. ಶೂನ್ಯ ದೋಷ ಎಷ್ಟು?',
    ],
    options: [same('−0.04 mm'), same('+0.04 mm'), same('0.4 mm')],
    reason: [
      'A circular reading more than zero means a positive zero error: +4 × 0.01 = +0.04 mm.',
      'शून्य से अधिक वृत्ताकार पाठ्यांक का अर्थ धनात्मक शून्य त्रुटि: +4 × 0.01 = +0.04 mm।',
      'సున్నా కంటే ఎక్కువ వృత్తాకార రీడింగ్ అంటే ధన శూన్య దోషం: +4 × 0.01 = +0.04 mm.',
      'சுழிக்கு மேல் வட்டக் கோல் அளவு என்றால் நேர் சுழிப் பிழை: +4 × 0.01 = +0.04 mm.',
      'ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚು ವೃತ್ತಾಕಾರ ಓದು ಎಂದರೆ ಧನ ಶೂನ್ಯ ದೋಷ: +4 × 0.01 = +0.04 mm.',
    ],
  },
  {
    mistake: 'zero_error_sign',
    correct: 2,
    question: [
      'The reading is 2.37 mm and the zero error is −0.02 mm. What is the corrected reading?',
      'पाठ्यांक 2.37 mm है और शून्य त्रुटि −0.02 mm है। संशोधित पाठ्यांक कितना है?',
      'రీడింగ్ 2.37 mm, శూన్య దోషం −0.02 mm. సవరించిన రీడింగ్ ఎంత?',
      'அளவு 2.37 mm, சுழிப் பிழை −0.02 mm. திருத்திய அளவு என்ன?',
      'ಓದು 2.37 mm, ಶೂನ್ಯ ದೋಷ −0.02 mm. ಸರಿಪಡಿಸಿದ ಓದು ಎಷ್ಟು?',
    ],
    options: [same('2.35 mm'), same('2.37 mm'), same('2.39 mm')],
    reason: [
      'Corrected = 2.37 − (−0.02) = 2.39 mm. Subtracting a negative error adds it.',
      'संशोधित = 2.37 − (−0.02) = 2.39 mm। ऋणात्मक त्रुटि घटाने पर वह जुड़ जाती है।',
      'సవరించినది = 2.37 − (−0.02) = 2.39 mm. ఋణ దోషాన్ని తీసివేస్తే అది కలుస్తుంది.',
      'திருத்தியது = 2.37 − (−0.02) = 2.39 mm. எதிர்ப் பிழையைக் கழித்தால் அது கூடும்.',
      'ಸರಿಪಡಿಸಿದ್ದು = 2.37 − (−0.02) = 2.39 mm. ಋಣ ದೋಷ ಕಳೆದರೆ ಅದು ಸೇರುತ್ತದೆ.',
    ],
  },
  {
    mistake: 'lc_wrong',
    correct: 1,
    question: [
      'Pitch 1 mm, 100 circular divisions. What is the least count?',
      'पिच 1 mm, 100 वृत्ताकार भाग। अल्पतमांक कितना है?',
      'పిచ్ 1 mm, 100 వృత్తాకార భాగాలు. కనిష్ఠ కొలత ఎంత?',
      'புரியிடைத் தூரம் 1 mm, 100 வட்டப் பிரிவுகள். மீச்சிற்றளவு என்ன?',
      'ಪಿಚ್ 1 mm, 100 ವೃತ್ತಾಕಾರ ವಿಭಾಗಗಳು. ಕನಿಷ್ಠ ಎಣಿಕೆ ಎಷ್ಟು?',
    ],
    options: [same('0.1 mm'), same('0.01 mm'), same('1 mm')],
    reason: [
      'Least count = 1 mm ÷ 100 = 0.01 mm.',
      'अल्पतमांक = 1 mm ÷ 100 = 0.01 mm।',
      'కనిష్ఠ కొలత = 1 mm ÷ 100 = 0.01 mm.',
      'மீச்சிற்றளவு = 1 mm ÷ 100 = 0.01 mm.',
      'ಕನಿಷ್ಠ ಎಣಿಕೆ = 1 mm ÷ 100 = 0.01 mm.',
    ],
  },
  {
    mistake: 'lc_wrong',
    correct: 0,
    question: [
      'How do you find the pitch?',
      'पिच कैसे ज्ञात करते हैं?',
      'పిచ్‌ను ఎలా కనుగొంటారు?',
      'புரியிடைத் தூரத்தை எப்படிக் கண்டறிவது?',
      'ಪಿಚ್ ಅನ್ನು ಹೇಗೆ ಕಂಡುಹಿಡಿಯುತ್ತೀರಿ?',
    ],
    options: [
      [
        'Turn a few full rotations and divide the distance moved by the rotations',
        'कुछ पूरे चक्कर घुमाकर चली दूरी को चक्करों से भाग दें',
        'కొన్ని పూర్తి భ్రమణాలు తిప్పి, కదిలిన దూరాన్ని భ్రమణాలతో భాగించండి',
        'சில முழுச் சுற்றுகள் திருப்பி, நகர்ந்த தூரத்தைச் சுற்றுகளால் வகுக்கவும்',
        'ಕೆಲವು ಪೂರ್ಣ ಸುತ್ತು ತಿರುಗಿಸಿ, ಚಲಿಸಿದ ದೂರವನ್ನು ಸುತ್ತುಗಳಿಂದ ಭಾಗಿಸಿ',
      ],
      ['Count the circular divisions', 'वृत्ताकार भाग गिनें', 'వృత్తాకార భాగాలు లెక్కించండి', 'வட்டப் பிரிவுகளை எண்ணுங்கள்', 'ವೃತ್ತಾಕಾರ ವಿಭಾಗಗಳನ್ನು ಎಣಿಸಿ'],
      ['Read the linear scale with the screw closed', 'पेंच बंद करके रेखीय पैमाना पढ़ें', 'స్క్రూ మూసి రేఖీయ స్కేలు చదవండి', 'திருகை மூடி நேர்க் கோலைப் படியுங்கள்', 'ತಿರುಪು ಮುಚ್ಚಿ ರೇಖೀಯ ಅಳತೆ ಓದಿ'],
    ],
    reason: [
      'Pitch = distance moved ÷ number of full rotations.',
      'पिच = चली दूरी ÷ पूरे चक्करों की संख्या।',
      'పిచ్ = కదిలిన దూరం ÷ పూర్తి భ్రమణాల సంఖ్య.',
      'புரியிடைத் தூரம் = நகர்ந்த தூரம் ÷ முழுச் சுற்றுகளின் எண்ணிக்கை.',
      'ಪಿಚ್ = ಚಲಿಸಿದ ದೂರ ÷ ಪೂರ್ಣ ಸುತ್ತುಗಳ ಸಂಖ್ಯೆ.',
    ],
  },
  {
    mistake: 'psr_misread',
    correct: 1,
    question: [
      'The thimble edge is past the 2 mm mark, and the half-millimetre mark after it also shows. What is the PSR?',
      'थिंबल का किनारा 2 mm चिह्न से आगे है, और उसके बाद का आधा मिलीमीटर चिह्न भी दिखता है। PSR कितना है?',
      'థింబుల్ అంచు 2 mm గుర్తు దాటింది, దాని తర్వాతి అర మిల్లీమీటర్ గుర్తు కూడా కనిపిస్తుంది. PSR ఎంత?',
      'திம்பிள் விளிம்பு 2 mm குறியைத் தாண்டியுள்ளது, அதற்கடுத்த அரை மில்லிமீட்டர் குறியும் தெரிகிறது. PSR என்ன?',
      'ಥಿಂಬಲ್ ಅಂಚು 2 mm ಗುರುತು ದಾಟಿದೆ, ಅದರ ನಂತರದ ಅರ್ಧ ಮಿಲಿಮೀಟರ್ ಗುರುತೂ ಕಾಣುತ್ತದೆ. PSR ಎಷ್ಟು?',
    ],
    options: [same('2.0 mm'), same('2.5 mm'), same('3.0 mm')],
    reason: [
      'The visible half-millimetre mark adds 0.5 mm to the 2 mm.',
      'दिखने वाला आधा मिलीमीटर चिह्न 2 mm में 0.5 mm जोड़ता है।',
      'కనిపించే అర మిల్లీమీటర్ గుర్తు 2 mm కు 0.5 mm కలుపుతుంది.',
      'தெரியும் அரை மில்லிமீட்டர் குறி 2 mm உடன் 0.5 mm சேர்க்கிறது.',
      'ಕಾಣುವ ಅರ್ಧ ಮಿಲಿಮೀಟರ್ ಗುರುತು 2 mm ಗೆ 0.5 mm ಸೇರಿಸುತ್ತದೆ.',
    ],
  },
  {
    mistake: 'psr_misread',
    correct: 2,
    question: [
      'One of your four readings is 0.5 mm lower than the others. What is the likely cause?',
      'आपके चार पाठ्यांकों में से एक बाकी से 0.5 mm कम है। संभावित कारण क्या है?',
      'మీ నాలుగు రీడింగ్‌లలో ఒకటి మిగతావాటి కంటే 0.5 mm తక్కువ. కారణం ఏమై ఉండవచ్చు?',
      'உங்கள் நான்கு அளவுகளில் ஒன்று மற்றவற்றைவிட 0.5 mm குறைவு. காரணம் என்னவாக இருக்கலாம்?',
      'ನಿಮ್ಮ ನಾಲ್ಕು ಓದುಗಳಲ್ಲಿ ಒಂದು ಉಳಿದವುಗಳಿಗಿಂತ 0.5 mm ಕಡಿಮೆ. ಕಾರಣ ಏನಿರಬಹುದು?',
    ],
    options: [
      ['The wire got thinner there', 'वहाँ तार पतला हो गया', 'అక్కడ తీగ సన్నబడింది', 'அங்கே கம்பி மெலிந்தது', 'ಅಲ್ಲಿ ತಂತಿ ತೆಳುವಾಯಿತು'],
      ['The least count changed', 'अल्पतमांक बदल गया', 'కనిష్ఠ కొలత మారింది', 'மீச்சிற்றளவு மாறியது', 'ಕನಿಷ್ಠ ಎಣಿಕೆ ಬದಲಾಯಿತು'],
      [
        'A half-millimetre mark was missed on the linear scale',
        'रेखीय पैमाने पर आधे मिलीमीटर का चिह्न छूट गया',
        'రేఖీయ స్కేలుపై అర మిల్లీమీటర్ గుర్తు చూడలేదు',
        'நேர்க் கோலில் அரை மில்லிமீட்டர் குறி தவறியது',
        'ರೇಖೀಯ ಅಳತೆಯಲ್ಲಿ ಅರ್ಧ ಮಿಲಿಮೀಟರ್ ಗುರುತು ತಪ್ಪಿತು',
      ],
    ],
    reason: [
      'Being off by exactly one pitch, 0.5 mm, in one reading points to the linear scale.',
      'एक पाठ्यांक में ठीक एक पिच, 0.5 mm, का अंतर रेखीय पैमाने की ओर इशारा करता है।',
      'ఒక రీడింగ్‌లో సరిగ్గా ఒక పిచ్, 0.5 mm, తేడా రేఖీయ స్కేలును సూచిస్తుంది.',
      'ஒரு அளவில் சரியாக ஒரு புரியிடைத் தூரம், 0.5 mm, வேறுபாடு நேர்க் கோலைக் காட்டுகிறது.',
      'ಒಂದು ಓದಿನಲ್ಲಿ ಸರಿಯಾಗಿ ಒಂದು ಪಿಚ್, 0.5 mm, ವ್ಯತ್ಯಾಸ ರೇಖೀಯ ಅಳತೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.',
    ],
  },
  {
    mistake: 'csr_misread',
    correct: 0,
    question: [
      'Which circular division do you read?',
      'कौन सा वृत्ताकार भाग पढ़ते हैं?',
      'ఏ వృత్తాకార భాగాన్ని చదువుతారు?',
      'எந்த வட்டப் பிரிவைப் படிக்கிறோம்?',
      'ಯಾವ ವೃತ್ತಾಕಾರ ವಿಭಾಗವನ್ನು ಓದುತ್ತೀರಿ?',
    ],
    options: [
      ['The one on the reference line', 'जो संदर्भ रेखा पर है', 'సూచన గీతపై ఉన్నది', 'குறிப்புக் கோட்டின் மேல் உள்ளது', 'ಉಲ್ಲೇಖ ರೇಖೆಯ ಮೇಲಿರುವುದು'],
      ['The one nearest the thimble edge', 'जो थिंबल के किनारे के पास है', 'థింబుల్ అంచుకు దగ్గరగా ఉన్నది', 'திம்பிள் விளிம்புக்கு அருகில் உள்ளது', 'ಥಿಂಬಲ್ ಅಂಚಿಗೆ ಹತ್ತಿರವಿರುವುದು'],
      ['The largest number you can see', 'सबसे बड़ी दिखने वाली संख्या', 'కనిపించే అతి పెద్ద సంఖ్య', 'தெரியும் மிகப் பெரிய எண்', 'ಕಾಣುವ ಅತಿ ದೊಡ್ಡ ಸಂಖ್ಯೆ'],
    ],
    reason: [
      'The CSR is the circular division that lines up with the reference line.',
      'CSR वह वृत्ताकार भाग है जो संदर्भ रेखा से मिलता है।',
      'CSR అంటే సూచన గీతతో కలిసే వృత్తాకార భాగం.',
      'CSR என்பது குறிப்புக் கோட்டுடன் ஒன்றும் வட்டப் பிரிவு.',
      'CSR ಎಂದರೆ ಉಲ್ಲೇಖ ರೇಖೆಯೊಂದಿಗೆ ಹೊಂದುವ ವೃತ್ತಾಕಾರ ವಿಭಾಗ.',
    ],
  },
  {
    mistake: 'csr_misread',
    correct: 1,
    question: [
      'On a 50-division scale, a student writes 38 where the line shows 12. What went wrong?',
      '50 भागों वाले पैमाने पर रेखा 12 दिखाती है, पर विद्यार्थी 38 लिखता है। क्या गलत हुआ?',
      '50 భాగాల స్కేలుపై గీత 12 చూపుతుంటే విద్యార్థి 38 రాశాడు. ఏం తప్పు జరిగింది?',
      '50 பிரிவு அளவுகோலில் கோடு 12 ஐக் காட்டும்போது மாணவர் 38 என்று எழுதுகிறார். என்ன தவறு?',
      '50 ವಿಭಾಗದ ಅಳತೆಯಲ್ಲಿ ರೇಖೆ 12 ತೋರಿಸಿದಾಗ ವಿದ್ಯಾರ್ಥಿ 38 ಬರೆಯುತ್ತಾರೆ. ಏನು ತಪ್ಪಾಯಿತು?',
    ],
    options: [
      ['They used the wrong pitch', 'गलत पिच ली', 'తప్పు పిచ్ వాడారు', 'தவறான புரியிடைத் தூரம்', 'ತಪ್ಪು ಪಿಚ್ ಬಳಸಿದರು'],
      [
        'They counted the scale from the wrong end',
        'पैमाना उलटी ओर से गिना',
        'స్కేలును తప్పు వైపు నుంచి లెక్కించారు',
        'அளவுகோலைத் தவறான முனையிலிருந்து எண்ணினார்',
        'ಅಳತೆಯನ್ನು ತಪ್ಪು ತುದಿಯಿಂದ ಎಣಿಸಿದರು',
      ],
      ['They forgot the zero error', 'शून्य त्रुटि भूल गए', 'శూన్య దోషం మరిచారు', 'சுழிப் பிழையை மறந்தார்', 'ಶೂನ್ಯ ದೋಷ ಮರೆತರು'],
    ],
    reason: [
      '50 − 12 = 38: the circular scale was read from the wrong end.',
      '50 − 12 = 38: वृत्ताकार पैमाना उलटी ओर से पढ़ा गया।',
      '50 − 12 = 38: వృత్తాకార స్కేలును తప్పు వైపు నుంచి చదివారు.',
      '50 − 12 = 38: வட்டக் கோல் தவறான முனையிலிருந்து படிக்கப்பட்டது.',
      '50 − 12 = 38: ವೃತ್ತಾಕಾರ ಅಳತೆಯನ್ನು ತಪ್ಪು ತುದಿಯಿಂದ ಓದಲಾಗಿದೆ.',
    ],
  },
  {
    mistake: 'no_zero_correction',
    correct: 0,
    question: [
      'Your gauge has a zero error of +0.03 mm. What do you do with each reading?',
      'आपके गेज की शून्य त्रुटि +0.03 mm है। हर पाठ्यांक के साथ क्या करेंगे?',
      'మీ గేజ్ శూన్య దోషం +0.03 mm. ప్రతి రీడింగ్‌తో ఏం చేస్తారు?',
      'உங்கள் அளவியின் சுழிப் பிழை +0.03 mm. ஒவ்வொரு அளவுடனும் என்ன செய்வீர்கள்?',
      'ನಿಮ್ಮ ಗೇಜ್‌ನ ಶೂನ್ಯ ದೋಷ +0.03 mm. ಪ್ರತಿ ಓದಿನೊಂದಿಗೆ ಏನು ಮಾಡುತ್ತೀರಿ?',
    ],
    options: [
      ['Subtract 0.03 mm', '0.03 mm घटाएँ', '0.03 mm తీసివేయండి', '0.03 mm கழியுங்கள்', '0.03 mm ಕಳೆಯಿರಿ'],
      ['Add 0.03 mm', '0.03 mm जोड़ें', '0.03 mm కలపండి', '0.03 mm கூட்டுங்கள்', '0.03 mm ಸೇರಿಸಿ'],
      ['Nothing, it is too small', 'कुछ नहीं, यह बहुत छोटी है', 'ఏమీ లేదు, ఇది చాలా చిన్నది', 'ஒன்றுமில்லை, இது மிகச் சிறியது', 'ಏನೂ ಇಲ್ಲ, ಇದು ತುಂಬಾ ಚಿಕ್ಕದು'],
    ],
    reason: [
      'Corrected = reading − (+0.03 mm). That is three least counts, too big to drop.',
      'संशोधित = पाठ्यांक − (+0.03 mm)। यह तीन अल्पतमांक है, छोड़ने के लिए बहुत बड़ा।',
      'సవరించినది = రీడింగ్ − (+0.03 mm). ఇది మూడు కనిష్ఠ కొలతలు, వదిలేయడానికి పెద్దది.',
      'திருத்தியது = அளவு − (+0.03 mm). இது மூன்று மீச்சிற்றளவுகள், விட முடியாத அளவு பெரியது.',
      'ಸರಿಪಡಿಸಿದ್ದು = ಓದು − (+0.03 mm). ಇದು ಮೂರು ಕನಿಷ್ಠ ಎಣಿಕೆಗಳು, ಬಿಡಲು ದೊಡ್ಡದು.',
    ],
  },
  {
    mistake: 'no_zero_correction',
    correct: 2,
    question: [
      'When do you check the zero error?',
      'शून्य त्रुटि कब जाँचते हैं?',
      'శూన్య దోషాన్ని ఎప్పుడు చూస్తారు?',
      'சுழிப் பிழையை எப்போது சரிபார்க்கிறோம்?',
      'ಶೂನ್ಯ ದೋಷವನ್ನು ಯಾವಾಗ ಪರಿಶೀಲಿಸುತ್ತೀರಿ?',
    ],
    options: [
      ['Only if the readings look odd', 'तभी जब पाठ्यांक अजीब लगें', 'రీడింగ్‌లు వింతగా అనిపిస్తేనే', 'அளவுகள் விசித்திரமாகத் தெரிந்தால் மட்டும்', 'ಓದುಗಳು ವಿಚಿತ್ರ ಅನಿಸಿದರೆ ಮಾತ್ರ'],
      ['After the last reading only', 'केवल आखिरी पाठ्यांक के बाद', 'చివరి రీడింగ్ తర్వాత మాత్రమే', 'கடைசி அளவுக்குப் பிறகு மட்டும்', 'ಕೊನೆಯ ಓದಿನ ನಂತರ ಮಾತ್ರ'],
      [
        'Before measuring, with the screw closed by the ratchet',
        'मापने से पहले, रैचेट से पेंच बंद करके',
        'కొలిచే ముందు, రాచెట్‌తో స్క్రూ మూసి',
        'அளக்கும் முன், ராட்செட்டால் திருகை மூடி',
        'ಅಳೆಯುವ ಮೊದಲು, ರ‍್ಯಾಚೆಟ್‌ನಿಂದ ತಿರುಪು ಮುಚ್ಚಿ',
      ],
    ],
    reason: [
      'Close the screw gently by the ratchet and read the circular scale first.',
      'रैचेट से पेंच धीरे से बंद करें और पहले वृत्ताकार पैमाना पढ़ें।',
      'రాచెట్‌తో స్క్రూను మెల్లగా మూసి ముందుగా వృత్తాకార స్కేలు చదవండి.',
      'ராட்செட்டால் திருகை மெதுவாக மூடி முதலில் வட்டக் கோலைப் படியுங்கள்.',
      'ರ‍್ಯಾಚೆಟ್‌ನಿಂದ ತಿರುಪನ್ನು ನಿಧಾನವಾಗಿ ಮುಚ್ಚಿ ಮೊದಲು ವೃತ್ತಾಕಾರ ಅಳತೆ ಓದಿ.',
    ],
  },
  {
    mistake: 'too_few_trials',
    correct: 1,
    question: [
      'Why take readings at several places along the wire?',
      'तार की लंबाई पर कई स्थानों पर पाठ्यांक क्यों लेते हैं?',
      'తీగ పొడవునా చాలా చోట్ల రీడింగ్‌లు ఎందుకు తీసుకుంటారు?',
      'கம்பியின் நீளத்தில் பல இடங்களில் அளவுகள் ஏன் எடுக்கிறோம்?',
      'ತಂತಿಯ ಉದ್ದಕ್ಕೂ ಹಲವು ಕಡೆ ಓದುಗಳನ್ನು ಏಕೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇವೆ?',
    ],
    options: [
      ['The gauge needs to warm up', 'गेज को गर्म होना होता है', 'గేజ్ వేడెక్కాలి', 'அளவி சூடாக வேண்டும்', 'ಗೇಜ್ ಬಿಸಿಯಾಗಬೇಕು'],
      [
        'The wire may not be the same thickness everywhere',
        'तार हर जगह एक जितना मोटा न हो',
        'తీగ అన్నిచోట్లా ఒకే మందం ఉండకపోవచ్చు',
        'கம்பி எல்லா இடத்திலும் ஒரே தடிமனாக இல்லாமல் இருக்கலாம்',
        'ತಂತಿ ಎಲ್ಲೆಡೆ ಒಂದೇ ದಪ್ಪ ಇಲ್ಲದಿರಬಹುದು',
      ],
      ['To fill the table', 'तालिका भरने के लिए', 'పట్టిక నింపడానికి', 'அட்டவணையை நிரப்ப', 'ಕೋಷ್ಟಕ ತುಂಬಲು'],
    ],
    reason: [
      'The mean of readings at different places allows for a wire that is not uniform.',
      'अलग-अलग स्थानों के पाठ्यांकों का माध्य असमान तार की भरपाई करता है।',
      'వేర్వేరు చోట్ల రీడింగ్‌ల సగటు అసమాన తీగను సరిచేస్తుంది.',
      'வெவ்வேறு இடங்களின் அளவுகளின் சராசரி சீரற்ற கம்பியைச் சரிசெய்கிறது.',
      'ಬೇರೆ ಬೇರೆ ಕಡೆಯ ಓದುಗಳ ಸರಾಸರಿ ಅಸಮಾನ ತಂತಿಯನ್ನು ಸರಿದೂಗಿಸುತ್ತದೆ.',
    ],
  },
  {
    mistake: 'too_few_trials',
    correct: 0,
    question: [
      'How many places along a wire does the manual ask for?',
      'मैनुअल तार पर कितने स्थानों पर पाठ्यांक माँगता है?',
      'మాన్యువల్ తీగపై ఎన్ని చోట్ల రీడింగ్‌లు అడుగుతుంది?',
      'கையேடு கம்பியில் எத்தனை இடங்களில் அளவுகள் கேட்கிறது?',
      'ಕೈಪಿಡಿ ತಂತಿಯ ಮೇಲೆ ಎಷ್ಟು ಕಡೆ ಓದುಗಳನ್ನು ಕೇಳುತ್ತದೆ?',
    ],
    options: [
      ['At least four', 'कम से कम चार', 'కనీసం నాలుగు', 'குறைந்தது நான்கு', 'ಕನಿಷ್ಠ ನಾಲ್ಕು'],
      ['One', 'एक', 'ఒకటి', 'ஒன்று', 'ಒಂದು'],
      ['Two', 'दो', 'రెండు', 'இரண்டு', 'ಎರಡು'],
    ],
    reason: [
      'The manual asks for four or more places, each in two directions at right angles.',
      'मैनुअल चार या अधिक स्थान माँगता है, हर बार दो लंबवत दिशाओं में।',
      'మాన్యువల్ నాలుగు లేదా ఎక్కువ చోట్లు, ప్రతిసారీ రెండు లంబ దిశల్లో, అడుగుతుంది.',
      'கையேடு நான்கு அல்லது அதற்கு மேற்பட்ட இடங்கள், ஒவ்வொன்றிலும் இரு செங்குத்துத் திசைகள், கேட்கிறது.',
      'ಕೈಪಿಡಿ ನಾಲ್ಕು ಅಥವಾ ಹೆಚ್ಚು ಕಡೆ, ಪ್ರತಿ ಬಾರಿ ಎರಡು ಲಂಬ ದಿಕ್ಕುಗಳಲ್ಲಿ, ಕೇಳುತ್ತದೆ.',
    ],
  },
];

/** How many viva questions there are, for the bank size check. */
export const SCREW_GAUGE_VIVA_SIZE = VIVA.length;

/** Questions for the main mistake (or 'none'), in the student's language. Falls back to the 'none' set. */
export function screwGaugeVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  const at = AT[lang];
  const all = VIVA.map((c, i) => ({ c, i }));
  const pick = all.filter(({ c }) => c.mistake === mistake);
  const chosen = pick.length ? pick : all.filter(({ c }) => c.mistake === 'none');
  return chosen.map(({ c, i }) => ({
    id: `screw-gauge-${c.mistake}-${i}`,
    mistake: c.mistake,
    lang,
    question: c.question[at],
    options: [c.options[0][at], c.options[1][at], c.options[2][at]],
    correct: c.correct,
    reason: c.reason[at],
  }));
}

// ---------------------------------------------------------------------------
// Agent hooks: every number comes from physics; these only label it.

/** The parts of the result the agent reads (content does not depend on physics). */
type AgentResult = {
  meanMm: number;
  uncertaintyMm: number;
  decimals: number;
  lcMm: number;
  zeroErrorMm: number;
  trials: number;
  mistakes: ReadonlyArray<{ id: string }>;
};

const ITEMS: ReadonlyArray<{ name: L5; home?: L5 }> = [
  { name: ['Screw gauge', 'स्क्रू गेज', 'స్క్రూ గేజ్', 'திருகு அளவி', 'ಸ್ಕ್ರೂ ಗೇಜ್'] },
  {
    name: ['Wire', 'तार', 'తీగ', 'கம்பி', 'ತಂತಿ'],
    home: ['A paper clip or a guitar string', 'पेपर क्लिप या गिटार का तार', 'పేపర్ క్లిప్ లేదా గిటార్ తీగ', 'காகிதக் கிளிப் அல்லது கிட்டார் கம்பி', 'ಪೇಪರ್ ಕ್ಲಿಪ್ ಅಥವಾ ಗಿಟಾರ್ ತಂತಿ'],
  },
  {
    name: ['Metal sheet', 'धातु की चादर', 'లోహపు రేకు', 'உலோகத் தகடு', 'ಲೋಹದ ಹಾಳೆ'],
    home: [
      'A steel ruler, a coin or a few notebook pages',
      'स्टील का पैमाना, सिक्का या कॉपी के कुछ पन्ने',
      'స్టీల్ స్కేలు, నాణెం లేదా కొన్ని నోట్‌బుక్ పేజీలు',
      'எஃகு அளவுகோல், நாணயம் அல்லது சில நோட்டுப் பக்கங்கள்',
      'ಉಕ್ಕಿನ ಅಳತೆಪಟ್ಟಿ, ನಾಣ್ಯ ಅಥವಾ ಕೆಲವು ನೋಟ್‌ಬುಕ್ ಪುಟಗಳು',
    ],
  },
  {
    name: ['Millimetre graph paper', 'मिलीमीटर ग्राफ़ पेपर', 'మిల్లీమీటర్ గ్రాఫ్ పేపర్', 'மில்லிமீட்டர் வரைபடத் தாள்', 'ಮಿಲಿಮೀಟರ್ ಗ್ರಾಫ್ ಕಾಗದ'],
    home: ['Any squared notebook page', 'कोई भी खानेदार कॉपी का पन्ना', 'ఏదైనా గళ్ల నోట్‌బుక్ పేజీ', 'எந்தக் கட்டமிட்ட நோட்டுப் பக்கமும்', 'ಯಾವುದೇ ಚೌಕದ ನೋಟ್‌ಬುಕ್ ಪುಟ'],
  },
];

const THEORY: ReadonlyArray<{ id: string; title: L5; body: L5 }> = [
  {
    id: 'least-count',
    title: ['Least count', 'अल्पतमांक', 'కనిష్ఠ కొలత', 'மீச்சிற்றளவு', 'ಕನಿಷ್ಠ ಎಣಿಕೆ'],
    body: [
      'One full turn moves the screw by one pitch. One circular division moves it by pitch ÷ divisions, the least count.',
      'एक पूरा चक्कर पेंच को एक पिच आगे बढ़ाता है। एक वृत्ताकार भाग उसे पिच ÷ भाग, यानी अल्पतमांक, बढ़ाता है।',
      'ఒక పూర్తి భ్రమణం స్క్రూను ఒక పిచ్ కదిలిస్తుంది. ఒక వృత్తాకార భాగం పిచ్ ÷ భాగాలు, అంటే కనిష్ఠ కొలత, కదిలిస్తుంది.',
      'ஒரு முழுச் சுற்று திருகை ஒரு புரியிடைத் தூரம் நகர்த்தும். ஒரு வட்டப் பிரிவு புரியிடைத் தூரம் ÷ பிரிவுகள், அதாவது மீச்சிற்றளவு, நகர்த்தும்.',
      'ಒಂದು ಪೂರ್ಣ ಸುತ್ತು ತಿರುಪನ್ನು ಒಂದು ಪಿಚ್ ಚಲಿಸುತ್ತದೆ. ಒಂದು ವೃತ್ತಾಕಾರ ವಿಭಾಗ ಪಿಚ್ ÷ ವಿಭಾಗಗಳು, ಅಂದರೆ ಕನಿಷ್ಠ ಎಣಿಕೆ, ಚಲಿಸುತ್ತದೆ.',
    ],
  },
  {
    id: 'zero-error',
    title: ['Zero error and its sign', 'शून्य त्रुटि और उसका चिह्न', 'శూన్య దోషం, దాని గుర్తు', 'சுழிப் பிழையும் அதன் குறியும்', 'ಶೂನ್ಯ ದೋಷ ಮತ್ತು ಅದರ ಚಿಹ್ನೆ'],
    body: [
      'With the screw closed, a circular reading more than zero is a positive zero error, less than zero a negative one. Corrected reading = reading − zero error.',
      'पेंच बंद होने पर शून्य से अधिक वृत्ताकार पाठ्यांक धनात्मक, कम ऋणात्मक शून्य त्रुटि है। संशोधित पाठ्यांक = पाठ्यांक − शून्य त्रुटि।',
      'స్క్రూ మూసినప్పుడు సున్నా కంటే ఎక్కువ వృత్తాకార రీడింగ్ ధన, తక్కువ ఋణ శూన్య దోషం. సవరించిన రీడింగ్ = రీడింగ్ − శూన్య దోషం.',
      'திருகு மூடியிருக்கும்போது சுழிக்கு மேல் வட்டக் கோல் அளவு நேர், கீழ் எதிர் சுழிப் பிழை. திருத்திய அளவு = அளவு − சுழிப் பிழை.',
      'ತಿರುಪು ಮುಚ್ಚಿದಾಗ ಸೊನ್ನೆಗಿಂತ ಹೆಚ್ಚು ವೃತ್ತಾಕಾರ ಓದು ಧನ, ಕಡಿಮೆ ಋಣ ಶೂನ್ಯ ದೋಷ. ಸರಿಪಡಿಸಿದ ಓದು = ಓದು − ಶೂನ್ಯ ದೋಷ.',
    ],
  },
];

export const screwGaugeAgent: AgentHooks<AgentResult> = {
  facts: (r) => [
    { key: 'mean', label: UI.meanLabel, value: r.meanMm, unit: 'mm', digits: r.decimals },
    { key: 'uncertainty', label: UI['working.error'], value: r.uncertaintyMm, unit: 'mm', digits: r.decimals },
    { key: 'lc', label: UI.lcLabel, value: r.lcMm, unit: 'mm', digits: 3 },
    { key: 'zeroError', label: UI['working.ze'], value: r.zeroErrorMm, unit: 'mm', digits: 3 },
    { key: 'trials', label: 'Readings', value: r.trials, unit: '', digits: 0 },
  ],
  nextSteps: (r, lang) =>
    r.mistakes.slice(0, 2).flatMap((m) => {
      const key = `${m.id}.advice`;
      return key in LOCAL ? [{ id: m.id, text: LOCAL[key as keyof typeof LOCAL][AT[lang]] }] : [];
    }),
  theory: (lang) => THEORY.map((c) => ({ id: c.id, title: c.title[AT[lang]], body: c.body[AT[lang]] })),
  apparatus: (lang) => ITEMS.map((i) => (i.home ? { name: i.name[AT[lang]], home: i.home[AT[lang]] } : { name: i.name[AT[lang]] })),
};

// ---------------------------------------------------------------------------
// Professor reel: pitch, least count, zero error and its sign, PSR, CSR,
// correction, result. Numbers come from physics; these lines only carry them.

export type ScrewGaugeReelFigures = {
  pitchMm: number;
  divisions: number;
  lcMm: number;
  zeroErrorMm: number;
  psrMm: number;
  csrDiv: number;
  readingMm: number;
  correctedMm: number;
  meanMm: number;
  uncertaintyMm: number;
  decimals: number;
};

const REEL: ReadonlyArray<{ label: string; line: string; say: L5 }> = [
  {
    label: 'Pitch',
    line: 'pitch = {pitch} mm',
    say: [
      'One full turn moves the screw {pitch} mm. That is the pitch.',
      'एक पूरा चक्कर पेंच को {pitch} mm आगे बढ़ाता है। यही पिच है।',
      'ఒక పూర్తి భ్రమణం స్క్రూను {pitch} mm కదిలిస్తుంది. అదే పిచ్.',
      'ஒரு முழுச் சுற்று திருகை {pitch} mm நகர்த்துகிறது. அதுவே புரியிடைத் தூரம்.',
      'ಒಂದು ಪೂರ್ಣ ಸುತ್ತು ತಿರುಪನ್ನು {pitch} mm ಚಲಿಸುತ್ತದೆ. ಅದೇ ಪಿಚ್.',
    ],
  },
  {
    label: 'Least count',
    line: 'LC = {pitch} ÷ {div} = {lc} mm',
    say: [
      'The circular scale has {div} divisions, so one division is {pitch} ÷ {div} = {lc} mm. That is the least count.',
      'वृत्ताकार पैमाने पर {div} भाग हैं, इसलिए एक भाग {pitch} ÷ {div} = {lc} mm है। यही अल्पतमांक है।',
      'వృత్తాకార స్కేలుపై {div} భాగాలు ఉన్నాయి, కాబట్టి ఒక భాగం {pitch} ÷ {div} = {lc} mm. అదే కనిష్ఠ కొలత.',
      'வட்டக் கோலில் {div} பிரிவுகள் உள்ளன, எனவே ஒரு பிரிவு {pitch} ÷ {div} = {lc} mm. அதுவே மீச்சிற்றளவு.',
      'ವೃತ್ತಾಕಾರ ಅಳತೆಯಲ್ಲಿ {div} ವಿಭಾಗಗಳಿವೆ, ಹಾಗಾಗಿ ಒಂದು ವಿಭಾಗ {pitch} ÷ {div} = {lc} mm. ಅದೇ ಕನಿಷ್ಠ ಎಣಿಕೆ.',
    ],
  },
  {
    label: 'Zero error',
    line: 'zero error = {ze} mm',
    say: [
      'With the screw closed, the zero error is {ze} mm. It is positive if the circular reading is past zero, negative if it is short of zero.',
      'पेंच बंद होने पर शून्य त्रुटि {ze} mm है। वृत्ताकार पाठ्यांक शून्य से आगे हो तो धनात्मक, पीछे हो तो ऋणात्मक।',
      'స్క్రూ మూసినప్పుడు శూన్య దోషం {ze} mm. వృత్తాకార రీడింగ్ సున్నా దాటితే ధన, సున్నా కంటే తక్కువైతే ఋణ.',
      'திருகு மூடியிருக்கும்போது சுழிப் பிழை {ze} mm. வட்டக் கோல் அளவு சுழியைத் தாண்டினால் நேர், குறைந்தால் எதிர்.',
      'ತಿರುಪು ಮುಚ್ಚಿದಾಗ ಶೂನ್ಯ ದೋಷ {ze} mm. ವೃತ್ತಾಕಾರ ಓದು ಸೊನ್ನೆ ದಾಟಿದರೆ ಧನ, ಕಡಿಮೆಯಿದ್ದರೆ ಋಣ.',
    ],
  },
  {
    label: 'PSR',
    line: 'M = {psr} mm',
    say: [
      'On the linear scale, the last mark before the thimble edge is {psr} mm.',
      'रेखीय पैमाने पर थिंबल के किनारे से पहले का आखिरी चिह्न {psr} mm है।',
      'రేఖీయ స్కేలుపై థింబుల్ అంచుకు ముందు ఉన్న చివరి గుర్తు {psr} mm.',
      'நேர்க் கோலில் திம்பிள் விளிம்புக்கு முன் உள்ள கடைசிக் குறி {psr} mm.',
      'ರೇಖೀಯ ಅಳತೆಯಲ್ಲಿ ಥಿಂಬಲ್ ಅಂಚಿನ ಮೊದಲು ಇರುವ ಕೊನೆಯ ಗುರುತು {psr} mm.',
    ],
  },
  {
    label: 'CSR',
    line: 'n × LC = {csr} × {lc} = {csrmm} mm',
    say: [
      'On the circular scale, division {csr} sits on the reference line. {csr} × {lc} = {csrmm} mm.',
      'वृत्ताकार पैमाने पर भाग {csr} संदर्भ रेखा पर है। {csr} × {lc} = {csrmm} mm।',
      'వృత్తాకార స్కేలుపై భాగం {csr} సూచన గీతపై ఉంది. {csr} × {lc} = {csrmm} mm.',
      'வட்டக் கோலில் பிரிவு {csr} குறிப்புக் கோட்டின் மேல் உள்ளது. {csr} × {lc} = {csrmm} mm.',
      'ವೃತ್ತಾಕಾರ ಅಳತೆಯಲ್ಲಿ ವಿಭಾಗ {csr} ಉಲ್ಲೇಖ ರೇಖೆಯ ಮೇಲಿದೆ. {csr} × {lc} = {csrmm} mm.',
    ],
  },
  {
    label: 'Correction',
    line: '{reading} − ({ze}) = {corrected} mm',
    say: [
      'The reading is {reading} mm. Take away the zero error, {ze} mm, with its sign: {corrected} mm.',
      'पाठ्यांक {reading} mm है। शून्य त्रुटि {ze} mm, उसके चिह्न सहित, घटाएँ: {corrected} mm।',
      'రీడింగ్ {reading} mm. శూన్య దోషం {ze} mm ను, దాని గుర్తుతో, తీసివేయండి: {corrected} mm.',
      'அளவு {reading} mm. சுழிப் பிழை {ze} mm ஐ, அதன் குறியுடன், கழியுங்கள்: {corrected} mm.',
      'ಓದು {reading} mm. ಶೂನ್ಯ ದೋಷ {ze} mm ಅನ್ನು, ಅದರ ಚಿಹ್ನೆಯೊಂದಿಗೆ, ಕಳೆಯಿರಿ: {corrected} mm.',
    ],
  },
  {
    label: 'Result',
    line: '{mean} ± {u} mm',
    say: [
      'The mean of all the corrected readings is {mean} ± {u} mm.',
      'सभी संशोधित पाठ्यांकों का माध्य {mean} ± {u} mm है।',
      'అన్ని సవరించిన రీడింగ్‌ల సగటు {mean} ± {u} mm.',
      'எல்லாத் திருத்திய அளவுகளின் சராசரி {mean} ± {u} mm.',
      'ಎಲ್ಲಾ ಸರಿಪಡಿಸಿದ ಓದುಗಳ ಸರಾಸರಿ {mean} ± {u} mm.',
    ],
  },
];

/** The reel's steps (shown) and narration (spoken), filled from the physics figures. */
export function screwGaugeReel(f: ScrewGaugeReelFigures, lang: Lang): { steps: { label: string; line: string }[]; narration: string[] } {
  const d = f.decimals;
  const sign = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}`;
  const vars: Record<string, string> = {
    pitch: String(f.pitchMm),
    div: String(f.divisions),
    lc: f.lcMm.toFixed(d),
    ze: sign(f.zeroErrorMm),
    psr: f.psrMm.toFixed(2),
    csr: String(f.csrDiv),
    csrmm: (f.csrDiv * f.lcMm).toFixed(d),
    reading: f.readingMm.toFixed(d),
    corrected: f.correctedMm.toFixed(d),
    mean: f.meanMm.toFixed(d),
    u: f.uncertaintyMm.toFixed(d),
  };
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_m, k: string) => vars[k] ?? '');
  return {
    steps: REEL.map((r) => ({ label: r.label, line: fill(r.line) })),
    narration: REEL.map((r) => fill(r.say[AT[lang]])),
  };
}
