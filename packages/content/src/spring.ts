// NEEDS NATIVE REVIEW (hi, te, ta, kn)
// Copy for the spring experiment, kept in its own file so the pendulum's
// StringKey contract does not change. The spring screens are in English like
// the rest of the UI; the record, the advice and the viva follow the student's
// language. Keep every number, symbol and unit (k, T, m, N/m, s, kg) as it is.
import type { Lang, VivaQuestion } from '@airlab/contracts';

const EN = {
  'exp.label': 'Experiment',
  'exp.pendulum': 'Pendulum',
  'exp.spring': 'Spring',
  'spring.mass': 'Hanging mass (g)',
  'spring.massHint': 'Mass with its hanger, from a scale',
  'spring.springMass': 'Spring’s own mass (g)',
  'spring.springMassHint': 'Leave 0 if you do not know it',
  'spring.labHint': 'Plain wall behind. Pull the mass down 2 to 3 cm, let go.',
  'spring.demoBanner': 'Demo: simulated spring, k = 20.0 N/m.',
  'spring.title': 'Your spring',
  'spring.k': 'Spring constant k',
  'spring.kNoMass': 'k with the spring’s mass ignored',
  'spring.period': 'Period',
  'spring.curve': 'Spring motion',
  'spring.cycles': 'Full bobs',
  'spring.mass2': 'Mass',
  'spring.noMistake': 'Clean run. Nothing to fix.',
  'spring.mainMistake': 'What to fix',
  'spring.explanation': 'What happened',
  'spring.chartTitle': 'How the mass bobbed',
  'spring.chartSummary': 'Distance of the mass from its middle point, over the whole run.',
  'spring.chartTime': 'Time (s)',
  'spring.chartMove': 'Movement (px)',
  'spring.viva': 'Start the viva',
  'spring.again': 'Bob again',
  'spring.print': 'Print or save as PDF',
  'spring.back': 'Back',
  'spring.recordTitle': 'Practical record',
  'spring.aim': 'Aim',
  'spring.aimText': 'To find the force constant and effective mass of a helical spring by plotting a T²–m graph, using the method of oscillation. With one mass, AirLab gives the force constant k; bob 3 or more masses for the T²–m graph.',
  'spring.apparatus': 'Apparatus',
  'spring.apparatusText': 'Light helical spring with a pointer and a hook, rigid support, hanger with five slotted masses of 10 g (20 g for a stiff spring), clamp stand, balance, 15 to 30 cm scale. The phone with AirLab times the oscillations in place of a stopwatch.',
  'spring.observations': 'Observations',
  'spring.working': 'Working',
  'spring.wTotal': 'Time for the full bobs',
  'spring.wPeriod': 'Period',
  'spring.wMass': 'Mass that moves',
  'spring.wK': 'Spring constant',
  'spring.wNoMass': 'With the spring’s mass ignored',
  'spring.result': 'Result',
  'spring.precautions': 'Precautions',
  'spring.precaution1': 'The spring hangs straight down, and the pointer is light and level.',
  'spring.precaution2': 'Hold the scale upright.',
  'spring.precaution3': 'Use a stand with a heavy base and a rigid support.',
  'spring.timingTitle': 'How AirLab timed the oscillations',
  'spring.timingText': 'The manual picks n so that n oscillations take more than 10 s on a 0.1 s stopwatch. AirLab times them from the camera, frame by frame, so your reaction time does not enter the reading.',
  'spring.name': 'Name',
  'spring.date': 'Date',
  'spring.bob_lost.title': 'Mass lost',
  'spring.bob_lost.advice': 'Use brighter light and a plain wall behind the mass.',
  'spring.too_few.title': 'Too few bobs',
  'spring.too_few.advice': 'Let it bob at least 10 times before stopping.',
  'spring.too_fast.title': 'Bobbing too fast',
  'spring.too_fast.advice': 'Hang a heavier mass so each bob takes longer than 0.4 s.',
  'spring.sideways.title': 'Swinging sideways',
  'spring.sideways.advice': 'Pull straight down and let go gently.',
  'spring.graphTitle': 'T² against mass',
  'spring.graphIntro': 'Bob 3 or more masses, 100 to 250 g. Each clean run adds a point.',
  'spring.graphNeed': 'Masses still needed:',
  'spring.graphExample': 'Example points, not your runs.',
  'spring.graphK': 'k from the slope',
  'spring.graphMs': 'Spring’s mass from the line',
  'spring.graphMass': 'Mass m (g)',
  'spring.graphT2': 'T² (s²)',
  'spring.graphSummary': 'Graph of T² in s² against the hanging mass in grams. Points:',
  'spring.graphNew': 'New spring: clear today’s points',
  'spring.view3dLabel': 'The demo spring in 3D, bobbing up and down',
  'spring.graphNote': 'The line meets the T² axis above zero because the spring moves too. Three times that mass share is the spring’s own mass.',
} as const;

export type SpringKey = keyof typeof EN;
type Local = Partial<Record<SpringKey, string>>;

const HI: Local = {
  'spring.graphTitle': 'T² और द्रव्यमान का ग्राफ़',
  'spring.graphK': 'ढलान से k',
  'spring.graphMs': 'रेखा से स्प्रिंग का द्रव्यमान',
  'spring.graphT2': 'T² (s²)',
  'spring.recordTitle': 'प्रायोगिक अभिलेख',
  'spring.aim': 'उद्देश्य',
  'spring.aimText': 'दोलन विधि से T²–m ग्राफ़ खींचकर कुंडलित स्प्रिंग का बल नियतांक और प्रभावी द्रव्यमान ज्ञात करना। एक द्रव्यमान से AirLab बल नियतांक k देता है; T²–m ग्राफ़ के लिए 3 या अधिक द्रव्यमान लटकाकर दोलन कराएँ।',
  'spring.apparatus': 'उपकरण',
  'spring.apparatusText': 'संकेतक और हुक वाला हल्का कुंडलित स्प्रिंग, मज़बूत आधार, 10 g के पाँच खाँचेदार भार वाला हैंगर (कड़े स्प्रिंग के लिए 20 g), क्लैम्प स्टैंड, तराज़ू, 15 से 30 cm पैमाना। स्टॉपवॉच की जगह AirLab वाला फ़ोन दोलनों का समय नापता है।',
  'spring.observations': 'प्रेक्षण',
  'spring.working': 'गणना',
  'spring.wTotal': 'पूरे दोलनों का समय',
  'spring.wPeriod': 'आवर्तकाल',
  'spring.wMass': 'गतिमान द्रव्यमान',
  'spring.wK': 'स्प्रिंग नियतांक',
  'spring.wNoMass': 'स्प्रिंग का द्रव्यमान छोड़ने पर',
  'spring.result': 'परिणाम',
  'spring.precautions': 'सावधानियाँ',
  'spring.precaution1': 'स्प्रिंग सीधा नीचे लटके, और संकेतक हल्का तथा क्षैतिज हो।',
  'spring.precaution2': 'पैमाना सीधा खड़ा रखें।',
  'spring.precaution3': 'स्टैंड का आधार भारी और आधार मज़बूत हो।',
  'spring.timingTitle': 'AirLab ने दोलनों का समय कैसे नापा',
  'spring.timingText': 'मैनुअल n ऐसा चुनता है कि 0.1 s वाली स्टॉपवॉच पर n दोलनों में 10 s से अधिक लगे। AirLab कैमरे से, फ़्रेम दर फ़्रेम, समय नापता है, इसलिए आपकी प्रतिक्रिया का समय रीडिंग में नहीं जुड़ता।',
  'spring.name': 'नाम',
  'spring.date': 'दिनांक',
  'spring.k': 'स्प्रिंग नियतांक k',
  'spring.period': 'आवर्तकाल',
  'spring.mass2': 'द्रव्यमान',
  'spring.chartTitle': 'द्रव्यमान कैसे दोलन करता रहा',
  'spring.chartTime': 'समय (s)',
  'spring.chartMove': 'विस्थापन (px)',
  'spring.bob_lost.advice': 'तेज़ रोशनी रखें और द्रव्यमान के पीछे सादी दीवार रखें।',
  'spring.too_few.advice': 'रोकने से पहले इसे कम से कम 10 बार दोलन करने दें।',
  'spring.too_fast.advice': 'भारी द्रव्यमान लटकाएँ ताकि हर दोलन 0.4 s से अधिक ले।',
  'spring.sideways.advice': 'द्रव्यमान को सीधा नीचे खींचें और धीरे से छोड़ें, ताकि वह केवल ऊपर नीचे चले।',
};

const TE: Local = {
  'spring.graphTitle': 'T² మరియు ద్రవ్యరాశి గ్రాఫ్',
  'spring.graphK': 'వాలు నుండి k',
  'spring.graphMs': 'రేఖ నుండి స్ప్రింగ్ ద్రవ్యరాశి',
  'spring.graphT2': 'T² (s²)',
  'spring.recordTitle': 'ప్రయోగ రికార్డు',
  'spring.aim': 'లక్ష్యం',
  'spring.aimText': 'డోలన పద్ధతిలో T²–m గ్రాఫ్ గీసి హెలికల్ స్ప్రింగ్ బల స్థిరాంకం మరియు ప్రభావ ద్రవ్యరాశిని కనుగొనడం. ఒక ద్రవ్యరాశితో AirLab బల స్థిరాంకం k ఇస్తుంది; T²–m గ్రాఫ్ కోసం 3 లేదా ఎక్కువ ద్రవ్యరాశులతో డోలనం చేయించండి.',
  'spring.apparatus': 'పరికరాలు',
  'spring.apparatusText': 'సూచిక, హుక్ ఉన్న తేలికైన హెలికల్ స్ప్రింగ్, గట్టి ఆధారం, 10 g ఐదు స్లాటెడ్ బరువులతో హ్యాంగర్ (గట్టి స్ప్రింగ్‌కు 20 g), క్లాంప్ స్టాండ్, త్రాసు, 15 నుంచి 30 cm స్కేలు. స్టాప్‌వాచ్‌కు బదులుగా AirLab ఉన్న ఫోన్ డోలనాల సమయం కొలుస్తుంది.',
  'spring.observations': 'పరిశీలనలు',
  'spring.working': 'లెక్కింపు',
  'spring.wTotal': 'పూర్తి డోలనాల సమయం',
  'spring.wPeriod': 'ఆవర్తన కాలం',
  'spring.wMass': 'కదిలే ద్రవ్యరాశి',
  'spring.wK': 'స్ప్రింగ్ స్థిరాంకం',
  'spring.wNoMass': 'స్ప్రింగ్ ద్రవ్యరాశి వదిలేస్తే',
  'spring.result': 'ఫలితం',
  'spring.precautions': 'జాగ్రత్తలు',
  'spring.precaution1': 'స్ప్రింగ్ నిటారుగా కిందకు వేలాడాలి, సూచిక తేలికగా, అడ్డంగా ఉండాలి.',
  'spring.precaution2': 'స్కేలును నిలువుగా పట్టుకోండి.',
  'spring.precaution3': 'స్టాండ్ ఆధారం బరువుగా, ఆధారం గట్టిగా ఉండాలి.',
  'spring.timingTitle': 'AirLab డోలనాల సమయం ఎలా కొలిచింది',
  'spring.timingText': '0.1 s స్టాప్‌వాచ్‌పై n డోలనాలకు 10 s కంటే ఎక్కువ పట్టేలా మాన్యువల్ n ఎంచుకుంటుంది. AirLab కెమెరాతో, ఫ్రేమ్ తర్వాత ఫ్రేమ్, సమయం కొలుస్తుంది, కాబట్టి మీ ప్రతిస్పందన సమయం రీడింగ్‌లో కలవదు.',
  'spring.name': 'పేరు',
  'spring.date': 'తేదీ',
  'spring.k': 'స్ప్రింగ్ స్థిరాంకం k',
  'spring.period': 'ఆవర్తన కాలం',
  'spring.mass2': 'ద్రవ్యరాశి',
  'spring.chartTitle': 'ద్రవ్యరాశి ఎలా డోలనం చేసింది',
  'spring.chartTime': 'సమయం (s)',
  'spring.chartMove': 'స్థానభ్రంశం (px)',
  'spring.bob_lost.advice': 'ఎక్కువ వెలుతురు వాడండి, ద్రవ్యరాశి వెనుక సాదా గోడ ఉంచండి.',
  'spring.too_few.advice': 'ఆపే ముందు కనీసం 10 సార్లు డోలనం చేయనివ్వండి.',
  'spring.too_fast.advice': 'ఒక్కో డోలనం 0.4 s కంటే ఎక్కువ పట్టేలా బరువైన ద్రవ్యరాశి వేలాడదీయండి.',
  'spring.sideways.advice': 'ద్రవ్యరాశిని నేరుగా కిందకు లాగి మెల్లగా వదలండి, అది పైకీ కిందకీ మాత్రమే కదలాలి.',
};

const TA: Local = {
  'spring.graphTitle': 'T² மற்றும் நிறை வரைபடம்',
  'spring.graphK': 'சாய்விலிருந்து k',
  'spring.graphMs': 'கோட்டிலிருந்து சுருள்வில்லின் நிறை',
  'spring.graphT2': 'T² (s²)',
  'spring.recordTitle': 'செய்முறைப் பதிவேடு',
  'spring.aim': 'நோக்கம்',
  'spring.aimText': 'அலைவு முறையில் T²–m வரைபடம் வரைந்து சுருள்வில்லின் விசை மாறிலியையும் விளைவு நிறையையும் கண்டறிதல். ஒரு நிறையுடன் AirLab விசை மாறிலி k ஐத் தருகிறது; T²–m வரைபடத்துக்கு 3 அல்லது அதற்கு மேற்பட்ட நிறைகளுடன் அலையவிடுங்கள்.',
  'spring.apparatus': 'கருவிகள்',
  'spring.apparatusText': 'சுட்டியும் கொக்கியும் உள்ள லேசான சுருள்வில், உறுதியான தாங்கி, 10 g கொண்ட ஐந்து துளை நிறைகளுடன் தொங்கி (விறைப்பான சுருள்வில்லுக்கு 20 g), கவ்வித் தாங்கி, தராசு, 15 முதல் 30 cm அளவுகோல். நிறுத்துக் கடிகாரத்திற்குப் பதிலாக AirLab உள்ள கைபேசி அலைவுகளின் நேரத்தை அளக்கிறது.',
  'spring.observations': 'அளவீடுகள்',
  'spring.working': 'கணக்கீடு',
  'spring.wTotal': 'முழு அலைவுகளின் நேரம்',
  'spring.wPeriod': 'அலைவு நேரம்',
  'spring.wMass': 'நகரும் நிறை',
  'spring.wK': 'சுருள்வில் மாறிலி',
  'spring.wNoMass': 'சுருள்வில்லின் நிறையை விட்டால்',
  'spring.result': 'முடிவு',
  'spring.precautions': 'முன்னெச்சரிக்கைகள்',
  'spring.precaution1': 'சுருள்வில் நேராகக் கீழே தொங்க வேண்டும், சுட்டி லேசாகவும் கிடைமட்டமாகவும் இருக்க வேண்டும்.',
  'spring.precaution2': 'அளவுகோலை நேராக நிறுத்திப் பிடியுங்கள்.',
  'spring.precaution3': 'தாங்கியின் அடிப்பகுதி கனமாகவும், தாங்கல் உறுதியாகவும் இருக்க வேண்டும்.',
  'spring.timingTitle': 'AirLab அலைவுகளின் நேரத்தை எப்படி அளந்தது',
  'spring.timingText': '0.1 s நிறுத்துக் கடிகாரத்தில் n அலைவுகளுக்கு 10 s க்கு மேல் ஆகும்படி கையேடு n ஐத் தேர்கிறது. AirLab கேமராவால், சட்டகம் சட்டகமாக, நேரத்தை அளக்கிறது. எனவே உங்கள் எதிர்வினை நேரம் அளவீட்டில் சேராது.',
  'spring.name': 'பெயர்',
  'spring.date': 'தேதி',
  'spring.k': 'சுருள்வில் மாறிலி k',
  'spring.period': 'அலைவு நேரம்',
  'spring.mass2': 'நிறை',
  'spring.chartTitle': 'நிறை எப்படி அலைந்தது',
  'spring.chartTime': 'நேரம் (s)',
  'spring.chartMove': 'இடப்பெயர்ச்சி (px)',
  'spring.bob_lost.advice': 'அதிக வெளிச்சம் வையுங்கள், நிறைக்குப் பின்னால் வெற்றுச் சுவர் இருக்கட்டும்.',
  'spring.too_few.advice': 'நிறுத்தும் முன் குறைந்தது 10 முறை அலைய விடுங்கள்.',
  'spring.too_fast.advice': 'ஒவ்வொரு அலைவும் 0.4 s க்கு மேல் ஆகும்படி கனமான நிறையைத் தொங்க விடுங்கள்.',
  'spring.sideways.advice': 'நிறையை நேராகக் கீழே இழுத்து மெதுவாக விடுங்கள், அது மேலும் கீழும் மட்டும் நகரட்டும்.',
};

const KN: Local = {
  'spring.graphTitle': 'T² ಮತ್ತು ದ್ರವ್ಯರಾಶಿಯ ನಕ್ಷೆ',
  'spring.graphK': 'ಇಳಿಜಾರಿನಿಂದ k',
  'spring.graphMs': 'ರೇಖೆಯಿಂದ ಸ್ಪ್ರಿಂಗ್‌ನ ದ್ರವ್ಯರಾಶಿ',
  'spring.graphT2': 'T² (s²)',
  'spring.recordTitle': 'ಪ್ರಾಯೋಗಿಕ ದಾಖಲೆ',
  'spring.aim': 'ಉದ್ದೇಶ',
  'spring.aimText': 'ಆಂದೋಲನ ವಿಧಾನದಿಂದ T²–m ನಕ್ಷೆ ಎಳೆದು ಸುರುಳಿ ಸ್ಪ್ರಿಂಗ್‌ನ ಬಲ ಸ್ಥಿರಾಂಕ ಮತ್ತು ಪರಿಣಾಮಕಾರಿ ದ್ರವ್ಯರಾಶಿಯನ್ನು ಕಂಡುಹಿಡಿಯುವುದು. ಒಂದು ದ್ರವ್ಯರಾಶಿಯಿಂದ AirLab ಬಲ ಸ್ಥಿರಾಂಕ k ನೀಡುತ್ತದೆ; T²–m ನಕ್ಷೆಗಾಗಿ 3 ಅಥವಾ ಹೆಚ್ಚು ದ್ರವ್ಯರಾಶಿಗಳಿಂದ ಆಂದೋಲಿಸಿ.',
  'spring.apparatus': 'ಉಪಕರಣಗಳು',
  'spring.apparatusText': 'ಸೂಚಕ ಮತ್ತು ಕೊಕ್ಕೆ ಇರುವ ಹಗುರ ಸುರುಳಿ ಸ್ಪ್ರಿಂಗ್, ಗಟ್ಟಿಯಾದ ಆಧಾರ, 10 g ನ ಐದು ಸೀಳು ತೂಕಗಳಿರುವ ಹ್ಯಾಂಗರ್ (ಗಟ್ಟಿ ಸ್ಪ್ರಿಂಗ್‌ಗೆ 20 g), ಕ್ಲ್ಯಾಂಪ್ ಸ್ಟ್ಯಾಂಡ್, ತಕ್ಕಡಿ, 15 ರಿಂದ 30 cm ಅಳತೆಪಟ್ಟಿ. ಸ್ಟಾಪ್‌ವಾಚ್ ಬದಲು AirLab ಇರುವ ಫೋನ್ ಆಂದೋಲನಗಳ ಸಮಯ ಅಳೆಯುತ್ತದೆ.',
  'spring.observations': 'ವೀಕ್ಷಣೆಗಳು',
  'spring.working': 'ಲೆಕ್ಕಾಚಾರ',
  'spring.wTotal': 'ಪೂರ್ಣ ಆಂದೋಲನಗಳ ಸಮಯ',
  'spring.wPeriod': 'ಆವರ್ತನ ಕಾಲ',
  'spring.wMass': 'ಚಲಿಸುವ ದ್ರವ್ಯರಾಶಿ',
  'spring.wK': 'ಸ್ಪ್ರಿಂಗ್ ಸ್ಥಿರಾಂಕ',
  'spring.wNoMass': 'ಸ್ಪ್ರಿಂಗ್‌ನ ದ್ರವ್ಯರಾಶಿ ಬಿಟ್ಟರೆ',
  'spring.result': 'ಫಲಿತಾಂಶ',
  'spring.precautions': 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
  'spring.precaution1': 'ಸ್ಪ್ರಿಂಗ್ ನೇರವಾಗಿ ಕೆಳಗೆ ತೂಗಲಿ, ಸೂಚಕ ಹಗುರವಾಗಿ ಮತ್ತು ಅಡ್ಡವಾಗಿ ಇರಲಿ.',
  'spring.precaution2': 'ಅಳತೆಪಟ್ಟಿಯನ್ನು ನೇರವಾಗಿ ನಿಲ್ಲಿಸಿ.',
  'spring.precaution3': 'ಸ್ಟ್ಯಾಂಡ್‌ನ ಆಧಾರ ಭಾರವಾಗಿರಲಿ, ಆಧಾರ ಗಟ್ಟಿಯಾಗಿರಲಿ.',
  'spring.timingTitle': 'AirLab ಆಂದೋಲನಗಳ ಸಮಯವನ್ನು ಹೇಗೆ ಅಳೆಯಿತು',
  'spring.timingText': '0.1 s ಸ್ಟಾಪ್‌ವಾಚ್‌ನಲ್ಲಿ n ಆಂದೋಲನಗಳಿಗೆ 10 s ಗಿಂತ ಹೆಚ್ಚು ಆಗುವಂತೆ ಕೈಪಿಡಿ n ಆರಿಸುತ್ತದೆ. AirLab ಕ್ಯಾಮೆರಾದಿಂದ, ಫ್ರೇಮ್ ನಂತರ ಫ್ರೇಮ್, ಸಮಯ ಅಳೆಯುತ್ತದೆ. ಹಾಗಾಗಿ ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ಸಮಯ ಅಳತೆಗೆ ಸೇರುವುದಿಲ್ಲ.',
  'spring.name': 'ಹೆಸರು',
  'spring.date': 'ದಿನಾಂಕ',
  'spring.k': 'ಸ್ಪ್ರಿಂಗ್ ಸ್ಥಿರಾಂಕ k',
  'spring.period': 'ಆವರ್ತನ ಕಾಲ',
  'spring.mass2': 'ದ್ರವ್ಯರಾಶಿ',
  'spring.chartTitle': 'ದ್ರವ್ಯರಾಶಿ ಹೇಗೆ ಆಂದೋಲಿಸಿತು',
  'spring.chartTime': 'ಸಮಯ (s)',
  'spring.chartMove': 'ಸ್ಥಾನಪಲ್ಲಟ (px)',
  'spring.bob_lost.advice': 'ಹೆಚ್ಚು ಬೆಳಕು ಇಡಿ, ಮತ್ತು ದ್ರವ್ಯರಾಶಿಯ ಹಿಂದೆ ಸಾದಾ ಗೋಡೆ ಇರಲಿ.',
  'spring.too_few.advice': 'ನಿಲ್ಲಿಸುವ ಮೊದಲು ಕನಿಷ್ಠ 10 ಬಾರಿ ಆಂದೋಲಿಸಲು ಬಿಡಿ.',
  'spring.too_fast.advice': 'ಪ್ರತಿ ಆಂದೋಲನ 0.4 s ಗಿಂತ ಹೆಚ್ಚು ತೆಗೆದುಕೊಳ್ಳುವಂತೆ ಭಾರದ ದ್ರವ್ಯರಾಶಿ ತೂಗುಹಾಕಿ.',
  'spring.sideways.advice': 'ದ್ರವ್ಯರಾಶಿಯನ್ನು ನೇರವಾಗಿ ಕೆಳಗೆ ಎಳೆದು ನಿಧಾನವಾಗಿ ಬಿಡಿ, ಅದು ಮೇಲೆ ಕೆಳಗೆ ಮಾತ್ರ ಚಲಿಸಲಿ.',
};

const LOCAL: Record<Exclude<Lang, 'en'>, Local> = { hi: HI, te: TE, ta: TA, kn: KN };

/** Spring screen text: always English. */
export function springT(key: SpringKey): string {
  return EN[key];
}

/** Spring record and advice text, in the student's language where there is a translation. */
export function springRecordT(key: SpringKey, lang: Lang): string {
  return (lang !== 'en' && LOCAL[lang][key]) || EN[key];
}

/** The spring's numbers that the explanation needs. Plain numbers, so content does not depend on physics. */
export type SpringFigures = { periodS: number; massKg: number; springMassKg: number; k: number; kNoSpringMass: number; cycles: number };

/** One short paragraph, filled from the run. English, like the pendulum explanation. */
export function springExplanation(r: SpringFigures): string {
  if (r.cycles === 0 || r.k <= 0) return 'AirLab could not count any full bobs, so there is no spring constant for this run.';
  const base = `Each bob took ${r.periodS.toFixed(3)} s with ${(r.massKg * 1000).toFixed(0)} g hanging, so k = 4π²m / T² = ${r.k.toFixed(1)} N/m.`;
  if (r.springMassKg <= 0) return `${base} Weigh the spring too: a third of its mass also moves, and adding it makes k a little larger.`;
  const pct = ((r.k - r.kNoSpringMass) / r.k) * 100;
  return `${base} A third of the spring’s ${(r.springMassKg * 1000).toFixed(0)} g moves with the mass. Leaving it out would give ${r.kNoSpringMass.toFixed(1)} N/m, ${pct.toFixed(1)}% too low.`;
}

/** Spring mistakes the viva knows, plus 'none' for a clean run. */
export type SpringVivaKey = 'bob_lost' | 'too_few' | 'too_fast' | 'sideways' | 'none';

type Q = Pick<VivaQuestion, 'question' | 'options' | 'reason'>;
type Bank = Record<string, { mistake: SpringVivaKey; correct: 0 | 1 | 2; text: Record<Lang, Q> }>;

const BANK: Bank = {
  'spring-mass-period': {
    mistake: 'none',
    correct: 2,
    text: {
      en: { question: 'You hang a mass 4 times heavier on the same spring. What happens to the period?', options: ['It stays the same', 'It becomes 4 times longer', 'It becomes 2 times longer'], reason: 'T grows with √m, and √4 = 2.' },
      hi: { question: 'उसी स्प्रिंग पर 4 गुना भारी द्रव्यमान लटकाएँ। आवर्तकाल का क्या होगा?', options: ['वही रहेगा', '4 गुना हो जाएगा', '2 गुना हो जाएगा'], reason: 'T, √m के साथ बढ़ता है, और √4 = 2।' },
      te: { question: 'అదే స్ప్రింగ్‌కు 4 రెట్లు బరువైన ద్రవ్యరాశి వేలాడదీస్తే ఆవర్తన కాలం ఏమవుతుంది?', options: ['అలాగే ఉంటుంది', '4 రెట్లు అవుతుంది', '2 రెట్లు అవుతుంది'], reason: 'T, √m తో పెరుగుతుంది, √4 = 2.' },
      ta: { question: 'அதே சுருள்வில்லில் 4 மடங்கு கனமான நிறையைத் தொங்க விட்டால் அலைவு நேரம் என்ன ஆகும்?', options: ['மாறாது', '4 மடங்கு ஆகும்', '2 மடங்கு ஆகும்'], reason: 'T, √m உடன் வளர்கிறது, √4 = 2.' },
      kn: { question: 'ಅದೇ ಸ್ಪ್ರಿಂಗ್‌ಗೆ 4 ಪಟ್ಟು ಭಾರದ ದ್ರವ್ಯರಾಶಿ ತೂಗುಹಾಕಿದರೆ ಆವರ್ತನ ಕಾಲಕ್ಕೆ ಏನಾಗುತ್ತದೆ?', options: ['ಹಾಗೆಯೇ ಇರುತ್ತದೆ', '4 ಪಟ್ಟಾಗುತ್ತದೆ', '2 ಪಟ್ಟಾಗುತ್ತದೆ'], reason: 'T, √m ಜೊತೆ ಹೆಚ್ಚುತ್ತದೆ, ಮತ್ತು √4 = 2.' },
    },
  },
  'spring-amplitude': {
    mistake: 'none',
    correct: 0,
    text: {
      en: { question: 'You pull the mass down 2 cm instead of 4 cm. What happens to the period?', options: ['It stays the same', 'It gets shorter', 'It gets longer'], reason: 'For a spring within its limit, T does not depend on how far you pull it.' },
      hi: { question: 'द्रव्यमान को 4 cm की जगह 2 cm नीचे खींचें। आवर्तकाल का क्या होगा?', options: ['वही रहेगा', 'घट जाएगा', 'बढ़ जाएगा'], reason: 'सीमा के भीतर स्प्रिंग का T इस पर निर्भर नहीं करता कि आप कितना खींचते हैं।' },
      te: { question: 'ద్రవ్యరాశిని 4 cm బదులు 2 cm కిందకు లాగితే ఆవర్తన కాలం ఏమవుతుంది?', options: ['అలాగే ఉంటుంది', 'తగ్గుతుంది', 'పెరుగుతుంది'], reason: 'పరిమితిలో ఉన్న స్ప్రింగ్‌కు T మీరు ఎంత లాగారన్న దానిపై ఆధారపడదు.' },
      ta: { question: 'நிறையை 4 cm க்குப் பதில் 2 cm கீழே இழுத்தால் அலைவு நேரம் என்ன ஆகும்?', options: ['மாறாது', 'குறையும்', 'அதிகமாகும்'], reason: 'எல்லைக்குள் இருக்கும் சுருள்வில்லுக்கு T நீங்கள் எவ்வளவு இழுத்தீர்கள் என்பதைச் சார்ந்தது அல்ல.' },
      kn: { question: 'ದ್ರವ್ಯರಾಶಿಯನ್ನು 4 cm ಬದಲು 2 cm ಕೆಳಗೆ ಎಳೆದರೆ ಆವರ್ತನ ಕಾಲಕ್ಕೆ ಏನಾಗುತ್ತದೆ?', options: ['ಹಾಗೆಯೇ ಇರುತ್ತದೆ', 'ಕಡಿಮೆಯಾಗುತ್ತದೆ', 'ಹೆಚ್ಚಾಗುತ್ತದೆ'], reason: 'ಮಿತಿಯೊಳಗಿನ ಸ್ಪ್ರಿಂಗ್‌ಗೆ T ನೀವು ಎಷ್ಟು ಎಳೆದಿರಿ ಎಂಬುದನ್ನು ಅವಲಂಬಿಸುವುದಿಲ್ಲ.' },
    },
  },
  'spring-sideways-why': {
    mistake: 'sideways',
    correct: 1,
    text: {
      en: { question: 'Why does a sideways swing spoil the reading of k?', options: ['It makes the mass heavier', 'The mass also swings like a pendulum, mixing two motions', 'It stretches the spring past its limit'], reason: 'k comes from the up-down bob alone; a swing adds a second period.' },
      hi: { question: 'तिरछा झूलना k की माप क्यों बिगाड़ता है?', options: ['द्रव्यमान भारी हो जाता है', 'द्रव्यमान लोलक की तरह भी झूलता है, दो गतियाँ मिल जाती हैं', 'स्प्रिंग सीमा से अधिक खिंच जाती है'], reason: 'k केवल ऊपर नीचे के दोलन से आता है; झूलना दूसरा आवर्तकाल जोड़ देता है।' },
      te: { question: 'పక్కకు ఊగడం k కొలతను ఎందుకు పాడు చేస్తుంది?', options: ['ద్రవ్యరాశి బరువెక్కుతుంది', 'ద్రవ్యరాశి లోలకంలా కూడా ఊగుతుంది, రెండు కదలికలు కలుస్తాయి', 'స్ప్రింగ్ పరిమితి దాటి సాగుతుంది'], reason: 'k పైకీ కిందకీ కదలిక నుండే వస్తుంది; ఊగడం రెండో ఆవర్తనాన్ని కలుపుతుంది.' },
      ta: { question: 'பக்கவாட்டில் ஆடுவது k அளவீட்டை ஏன் கெடுக்கிறது?', options: ['நிறை கனமாகிறது', 'நிறை ஊசல் போலவும் ஆடுகிறது, இரண்டு இயக்கங்கள் கலக்கின்றன', 'சுருள்வில் எல்லையைத் தாண்டி நீள்கிறது'], reason: 'k மேல் கீழ் அலைவிலிருந்து மட்டுமே வருகிறது; ஆட்டம் இரண்டாவது அலைவு நேரத்தைச் சேர்க்கிறது.' },
      kn: { question: 'ಪಕ್ಕಕ್ಕೆ ತೂಗುವುದು k ಅಳತೆಯನ್ನು ಏಕೆ ಕೆಡಿಸುತ್ತದೆ?', options: ['ದ್ರವ್ಯರಾಶಿ ಭಾರವಾಗುತ್ತದೆ', 'ದ್ರವ್ಯರಾಶಿ ಲೋಲಕದಂತೆಯೂ ತೂಗುತ್ತದೆ, ಎರಡು ಚಲನೆಗಳು ಬೆರೆಯುತ್ತವೆ', 'ಸ್ಪ್ರಿಂಗ್ ಮಿತಿ ಮೀರಿ ಹಿಗ್ಗುತ್ತದೆ'], reason: 'k ಮೇಲೆ ಕೆಳಗಿನ ಆಂದೋಲನದಿಂದ ಮಾತ್ರ ಬರುತ್ತದೆ; ತೂಗಾಟ ಎರಡನೇ ಆವರ್ತನ ಕಾಲವನ್ನು ಸೇರಿಸುತ್ತದೆ.' },
    },
  },
  'spring-sideways-fix': {
    mistake: 'sideways',
    correct: 0,
    text: {
      en: { question: 'How do you start a clean up-down bob?', options: ['Pull the mass straight down and let go gently', 'Push the mass to one side', 'Throw the mass upward'], reason: 'A straight pull gives no sideways push, so the mass only bobs.' },
      hi: { question: 'साफ़ ऊपर नीचे का दोलन कैसे शुरू करें?', options: ['द्रव्यमान को सीधा नीचे खींचकर धीरे से छोड़ें', 'द्रव्यमान को एक ओर धकेलें', 'द्रव्यमान को ऊपर उछालें'], reason: 'सीधा खिंचाव कोई तिरछा धक्का नहीं देता, तो द्रव्यमान केवल ऊपर नीचे चलता है।' },
      te: { question: 'శుభ్రమైన పైకీ కిందకీ డోలనం ఎలా మొదలుపెట్టాలి?', options: ['ద్రవ్యరాశిని నేరుగా కిందకు లాగి మెల్లగా వదలాలి', 'ద్రవ్యరాశిని ఒక పక్కకు నెట్టాలి', 'ద్రవ్యరాశిని పైకి విసరాలి'], reason: 'నేరుగా లాగితే పక్క తోపు ఉండదు, ద్రవ్యరాశి పైకీ కిందకీ మాత్రమే కదులుతుంది.' },
      ta: { question: 'சுத்தமான மேல் கீழ் அலைவை எப்படித் தொடங்குவது?', options: ['நிறையை நேராகக் கீழே இழுத்து மெதுவாக விடுவது', 'நிறையை ஒரு பக்கம் தள்ளுவது', 'நிறையை மேலே எறிவது'], reason: 'நேரான இழுப்பு பக்கவாட்டுத் தள்ளல் தராது, நிறை மேல் கீழ் மட்டுமே நகரும்.' },
      kn: { question: 'ಸ್ವಚ್ಛವಾದ ಮೇಲೆ ಕೆಳಗಿನ ಆಂದೋಲನವನ್ನು ಹೇಗೆ ಶುರು ಮಾಡಬೇಕು?', options: ['ದ್ರವ್ಯರಾಶಿಯನ್ನು ನೇರವಾಗಿ ಕೆಳಗೆ ಎಳೆದು ನಿಧಾನವಾಗಿ ಬಿಡಬೇಕು', 'ದ್ರವ್ಯರಾಶಿಯನ್ನು ಒಂದು ಕಡೆಗೆ ತಳ್ಳಬೇಕು', 'ದ್ರವ್ಯರಾಶಿಯನ್ನು ಮೇಲಕ್ಕೆ ಎಸೆಯಬೇಕು'], reason: 'ನೇರವಾಗಿ ಎಳೆದರೆ ಪಕ್ಕದ ತಳ್ಳುವಿಕೆ ಇರುವುದಿಲ್ಲ, ದ್ರವ್ಯರಾಶಿ ಮೇಲೆ ಕೆಳಗೆ ಮಾತ್ರ ಚಲಿಸುತ್ತದೆ.' },
    },
  },
  'spring-fast-why': {
    mistake: 'too_fast',
    correct: 2,
    text: {
      en: { question: 'Why is a very fast bob hard for AirLab to time?', options: ['The spring gets hot', 'The mass gets lighter', 'The camera sees too few frames in each bob'], reason: 'At 30 frames a second, a 0.3 s bob gets only 9 frames.' },
      hi: { question: 'बहुत तेज़ दोलन का समय AirLab के लिए कठिन क्यों है?', options: ['स्प्रिंग गरम हो जाती है', 'द्रव्यमान हल्का हो जाता है', 'हर दोलन में कैमरे को बहुत कम फ़्रेम मिलते हैं'], reason: '30 फ़्रेम प्रति सेकंड पर 0.3 s के दोलन में केवल 9 फ़्रेम आते हैं।' },
      te: { question: 'చాలా వేగమైన డోలనాన్ని AirLab సమయం కొలవడం ఎందుకు కష్టం?', options: ['స్ప్రింగ్ వేడెక్కుతుంది', 'ద్రవ్యరాశి తేలికవుతుంది', 'ప్రతి డోలనంలో కెమెరాకు చాలా తక్కువ ఫ్రేములు వస్తాయి'], reason: 'సెకనుకు 30 ఫ్రేముల వద్ద 0.3 s డోలనానికి 9 ఫ్రేములే వస్తాయి.' },
      ta: { question: 'மிக வேகமான அலைவை AirLab நேரம் அளப்பது ஏன் கடினம்?', options: ['சுருள்வில் சூடாகிறது', 'நிறை இலேசாகிறது', 'ஒவ்வொரு அலைவிலும் கேமராவுக்கு மிகக் குறைந்த சட்டங்கள் கிடைக்கின்றன'], reason: 'நொடிக்கு 30 சட்டங்களில் 0.3 s அலைவுக்கு 9 சட்டங்களே கிடைக்கும்.' },
      kn: { question: 'ತುಂಬಾ ವೇಗದ ಆಂದೋಲನದ ಸಮಯವನ್ನು AirLab ಅಳೆಯುವುದು ಏಕೆ ಕಷ್ಟ?', options: ['ಸ್ಪ್ರಿಂಗ್ ಬಿಸಿಯಾಗುತ್ತದೆ', 'ದ್ರವ್ಯರಾಶಿ ಹಗುರವಾಗುತ್ತದೆ', 'ಪ್ರತಿ ಆಂದೋಲನದಲ್ಲಿ ಕ್ಯಾಮೆರಾಗೆ ತುಂಬಾ ಕಡಿಮೆ ಫ್ರೇಮ್‌ಗಳು ಸಿಗುತ್ತವೆ'], reason: 'ಸೆಕೆಂಡಿಗೆ 30 ಫ್ರೇಮ್‌ಗಳಲ್ಲಿ 0.3 s ಆಂದೋಲನಕ್ಕೆ ಕೇವಲ 9 ಫ್ರೇಮ್‌ಗಳು ಸಿಗುತ್ತವೆ.' },
    },
  },
  'spring-fast-fix': {
    mistake: 'too_fast',
    correct: 1,
    text: {
      en: { question: 'Which change makes each bob slower on the same spring?', options: ['A lighter mass', 'A heavier mass', 'A smaller pull'], reason: 'T = 2π√(m/k): more mass, longer period.' },
      hi: { question: 'उसी स्प्रिंग पर कौन सा बदलाव हर दोलन को धीमा करता है?', options: ['हल्का द्रव्यमान', 'भारी द्रव्यमान', 'कम खिंचाव'], reason: 'T = 2π√(m/k): अधिक द्रव्यमान, लंबा आवर्तकाल।' },
      te: { question: 'అదే స్ప్రింగ్‌పై ఏ మార్పు ప్రతి డోలనాన్ని నెమ్మదిగా చేస్తుంది?', options: ['తేలికైన ద్రవ్యరాశి', 'బరువైన ద్రవ్యరాశి', 'తక్కువ లాగడం'], reason: 'T = 2π√(m/k): ఎక్కువ ద్రవ్యరాశి, ఎక్కువ ఆవర్తన కాలం.' },
      ta: { question: 'அதே சுருள்வில்லில் எந்த மாற்றம் ஒவ்வொரு அலைவையும் மெதுவாக்கும்?', options: ['இலேசான நிறை', 'கனமான நிறை', 'குறைவான இழுப்பு'], reason: 'T = 2π√(m/k): அதிக நிறை, நீண்ட அலைவு நேரம்.' },
      kn: { question: 'ಅದೇ ಸ್ಪ್ರಿಂಗ್‌ನಲ್ಲಿ ಯಾವ ಬದಲಾವಣೆ ಪ್ರತಿ ಆಂದೋಲನವನ್ನು ನಿಧಾನಗೊಳಿಸುತ್ತದೆ?', options: ['ಹಗುರವಾದ ದ್ರವ್ಯರಾಶಿ', 'ಭಾರವಾದ ದ್ರವ್ಯರಾಶಿ', 'ಕಡಿಮೆ ಎಳೆತ'], reason: 'T = 2π√(m/k): ಹೆಚ್ಚು ದ್ರವ್ಯರಾಶಿ, ಹೆಚ್ಚು ಆವರ್ತನ ಕಾಲ.' },
    },
  },
  'spring-few': {
    mistake: 'too_few',
    correct: 0,
    text: {
      en: { question: 'Why time 10 bobs instead of 1?', options: ['The start and stop errors are shared over 10 bobs', 'The spring needs to warm up', 'One bob is always too long'], reason: 'The same timing error divided by 10 makes T ten times more precise.' },
      hi: { question: '1 की जगह 10 दोलनों का समय क्यों नापें?', options: ['शुरू और रुकने की त्रुटि 10 दोलनों में बँट जाती है', 'स्प्रिंग को गरम होना चाहिए', 'एक दोलन हमेशा बहुत लंबा होता है'], reason: 'वही समय त्रुटि 10 से भाग देने पर T दस गुना सटीक होता है।' },
      te: { question: '1 బదులు 10 డోలనాల సమయం ఎందుకు కొలవాలి?', options: ['మొదలు, ఆపు దోషాలు 10 డోలనాలకు పంచబడతాయి', 'స్ప్రింగ్ వేడెక్కాలి', 'ఒక డోలనం ఎప్పుడూ చాలా పొడవు'], reason: 'అదే సమయ దోషం 10 తో భాగిస్తే T పది రెట్లు ఖచ్చితమవుతుంది.' },
      ta: { question: '1 க்குப் பதில் 10 அலைவுகளின் நேரத்தை ஏன் அளக்க வேண்டும்?', options: ['தொடக்க, நிறுத்தப் பிழைகள் 10 அலைவுகளில் பகிரப்படுகின்றன', 'சுருள்வில் சூடாக வேண்டும்', 'ஒரு அலைவு எப்போதும் மிக நீளம்'], reason: 'அதே நேரப் பிழையை 10 ஆல் வகுத்தால் T பத்து மடங்கு துல்லியமாகும்.' },
      kn: { question: '1 ರ ಬದಲು 10 ಆಂದೋಲನಗಳ ಸಮಯವನ್ನು ಏಕೆ ಅಳೆಯಬೇಕು?', options: ['ಶುರು ಮತ್ತು ನಿಲುಗಡೆಯ ದೋಷಗಳು 10 ಆಂದೋಲನಗಳಿಗೆ ಹಂಚಿಹೋಗುತ್ತವೆ', 'ಸ್ಪ್ರಿಂಗ್ ಬಿಸಿಯಾಗಬೇಕು', 'ಒಂದು ಆಂದೋಲನ ಯಾವಾಗಲೂ ತುಂಬಾ ಉದ್ದ'], reason: 'ಅದೇ ಸಮಯದ ದೋಷವನ್ನು 10 ರಿಂದ ಭಾಗಿಸಿದರೆ T ಹತ್ತು ಪಟ್ಟು ನಿಖರವಾಗುತ್ತದೆ.' },
    },
  },
  'spring-lost': {
    mistake: 'bob_lost',
    correct: 1,
    text: {
      en: { question: 'AirLab lost the mass in many frames. What helps most?', options: ['A longer spring', 'Bright light and a plain wall behind the mass', 'Counting the bobs aloud'], reason: 'AirLab finds the mass by its colour, so it needs clear light and a plain background.' },
      hi: { question: 'AirLab कई फ़्रेम में द्रव्यमान खो बैठा। सबसे अधिक क्या मदद करेगा?', options: ['लंबी स्प्रिंग', 'तेज़ रोशनी और द्रव्यमान के पीछे सादी दीवार', 'दोलन ज़ोर से गिनना'], reason: 'AirLab द्रव्यमान को उसके रंग से पहचानता है, इसलिए साफ़ रोशनी और सादी पृष्ठभूमि चाहिए।' },
      te: { question: 'AirLab చాలా ఫ్రేముల్లో ద్రవ్యరాశిని కోల్పోయింది. ఏది ఎక్కువ సాయం చేస్తుంది?', options: ['పొడవైన స్ప్రింగ్', 'ఎక్కువ వెలుతురు, ద్రవ్యరాశి వెనుక సాదా గోడ', 'డోలనాలను గట్టిగా లెక్కించడం'], reason: 'AirLab ద్రవ్యరాశిని దాని రంగుతో కనుగొంటుంది, కాబట్టి స్పష్టమైన వెలుతురు, సాదా నేపథ్యం కావాలి.' },
      ta: { question: 'AirLab பல சட்டங்களில் நிறையை இழந்தது. எது அதிகம் உதவும்?', options: ['நீளமான சுருள்வில்', 'நல்ல வெளிச்சமும் நிறைக்குப் பின் வெற்றுச் சுவரும்', 'அலைவுகளை சத்தமாக எண்ணுவது'], reason: 'AirLab நிறையை அதன் நிறத்தால் கண்டறிகிறது, எனவே தெளிவான வெளிச்சமும் வெற்றுப் பின்னணியும் தேவை.' },
      kn: { question: 'AirLab ಹಲವು ಫ್ರೇಮ್‌ಗಳಲ್ಲಿ ದ್ರವ್ಯರಾಶಿಯನ್ನು ಕಳೆದುಕೊಂಡಿತು. ಯಾವುದು ಹೆಚ್ಚು ಸಹಾಯ ಮಾಡುತ್ತದೆ?', options: ['ಉದ್ದವಾದ ಸ್ಪ್ರಿಂಗ್', 'ಹೆಚ್ಚು ಬೆಳಕು ಮತ್ತು ದ್ರವ್ಯರಾಶಿಯ ಹಿಂದೆ ಸಾದಾ ಗೋಡೆ', 'ಆಂದೋಲನಗಳನ್ನು ಜೋರಾಗಿ ಎಣಿಸುವುದು'], reason: 'AirLab ದ್ರವ್ಯರಾಶಿಯನ್ನು ಅದರ ಬಣ್ಣದಿಂದ ಗುರುತಿಸುತ್ತದೆ, ಆದ್ದರಿಂದ ಸ್ಪಷ್ಟ ಬೆಳಕು ಮತ್ತು ಸಾದಾ ಹಿನ್ನೆಲೆ ಬೇಕು.' },
    },
  },
};

/** Viva questions for a spring run's main mistake; a clean run gets the 'none' questions. */
export function springVivaFor(mistake: SpringVivaKey, lang: Lang): VivaQuestion[] {
  const pick = Object.entries(BANK).filter(([, q]) => q.mistake === mistake);
  const list = pick.length ? pick : Object.entries(BANK).filter(([, q]) => q.mistake === 'none');
  return list.map(([id, q]) => ({ id, mistake: 'none', lang, correct: q.correct, ...q.text[lang] }));
}

/** For tests: every spring key and every local table. */
export const SPRING_TEXT = { EN, LOCAL, BANK };
