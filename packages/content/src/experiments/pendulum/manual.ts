// NEEDS NATIVE REVIEW (hi, te, ta, kn)
// The pendulum record in the words of the NCERT kit manual, E6 (pages 23 to 26):
// its aim, apparatus, effective length, precautions and result. Kept in its own
// key set so the StringKey contract does not change. The record follows the
// student's language; a key missing in a language falls back to English. Keep
// every number, symbol and unit (L, l, r, e, T, T², g, θ, m, cm, s) as it is.
import type { Lang } from '@airlab/contracts';

const EN = {
  'pm.aimText':
    'To plot L–T and L–T² graphs for a simple pendulum, and to find the effective length of a second’s pendulum from the right graph. AirLab also gives g as an extra result.',
  'pm.apparatusText':
    'Clamp stand, split cork, heavy metal bob with a hook, strong thread about 2 m long, metre scale, graph paper. The phone with AirLab times the swings in place of a stopwatch.',
  'pm.lengthTitle': 'Effective length',
  'pm.lengthText':
    'L = l + r + e: the string length l up to the top of the hook, plus the radius r of the bob, plus the length e of the hook. This is the length from the point of support to the centre of the bob, the one you type in AirLab.',
  'pm.timingTitle': 'How AirLab timed the swings',
  'pm.timingText':
    'The manual times 20 to 25 swings with a stopwatch, over 50 s or more. AirLab times 10 swings from the camera, frame by frame, so your reaction time does not enter the reading.',
  'pm.precautions': 'Precautions',
  'pm.precaution1': 'Keep the base of the stand heavy and the split cork level.',
  'pm.precaution2': 'The bob must not spin or move up and down while it swings.',
  'pm.precaution3':
    'Keep the angle small. The manual allows up to 15°, AirLab asks for below 10°, because sin θ ≈ θ holds only for small angles.',
  'pm.precaution4': 'Measure the time period carefully.',
  'pm.precaution5': 'Use a small, heavy bob of iron, steel or brass to cut air drag.',
  'pm.resultCurve': 'The L–T graph is a curve.',
  'pm.resultLine': 'The L–T² graph is a straight line.',
  'pm.resultSeconds': 'Effective length of a second’s pendulum, from the L–T² graph',
  'pm.resultSecondsNeed': 'Swing at 3 or more lengths to find the length of a second’s pendulum.',
  'pm.resultG': 'Extra result: g',
  'pm.ltTitle': 'L–T graph',
  'pm.ltNote': 'The same lengths against T. The points lie on a curve, part of a parabola, so the L–T² graph is the one that gives a straight line. Read the second’s pendulum where T = 2 s.',
  'pm.ltSummary': 'Graph of L in metres against T in seconds, a smooth curve through the points. Points:',
} as const;

export type PendulumManualKey = keyof typeof EN;
type Local = Partial<Record<PendulumManualKey, string>>;

const HI: Local = {
  'pm.aimText':
    'सरल लोलक के लिए L–T और L–T² ग्राफ़ खींचना, और सही ग्राफ़ से सेकंड लोलक की प्रभावी लंबाई ज्ञात करना। AirLab अतिरिक्त परिणाम के रूप में g भी देता है।',
  'pm.apparatusText':
    'क्लैम्प स्टैंड, दो भागों वाला कॉर्क, हुक वाला भारी धातु का गोलक, लगभग 2 m मज़बूत धागा, मीटर पैमाना, ग्राफ़ पेपर। स्टॉपवॉच की जगह AirLab वाला फ़ोन झूलों का समय नापता है।',
  'pm.lengthTitle': 'प्रभावी लंबाई',
  'pm.lengthText':
    'L = l + r + e: हुक के ऊपर तक धागे की लंबाई l, गोलक की त्रिज्या r और हुक की लंबाई e। यह आधार से गोलक के केंद्र तक की लंबाई है, वही जो आप AirLab में लिखते हैं।',
  'pm.timingTitle': 'AirLab ने समय कैसे नापा',
  'pm.timingText':
    'मैनुअल स्टॉपवॉच से 20 से 25 झूलों का समय नापता है, कुल 50 s या अधिक। AirLab कैमरे से, फ़्रेम दर फ़्रेम, 10 झूलों का समय नापता है, इसलिए आपकी प्रतिक्रिया का समय रीडिंग में नहीं जुड़ता।',
  'pm.precautions': 'सावधानियाँ',
  'pm.precaution1': 'स्टैंड का आधार भारी हो और कॉर्क समतल हो।',
  'pm.precaution2': 'झूलते समय गोलक न घूमे और न ऊपर-नीचे हो।',
  'pm.precaution3':
    'कोण छोटा रखें। मैनुअल 15° तक की अनुमति देता है, AirLab 10° से कम माँगता है, क्योंकि sin θ ≈ θ केवल छोटे कोण पर सही है।',
  'pm.precaution4': 'आवर्तकाल सावधानी से नापें।',
  'pm.precaution5': 'हवा का खिंचाव घटाने के लिए लोहे, स्टील या पीतल का छोटा, भारी गोलक लें।',
  'pm.resultCurve': 'L–T ग्राफ़ एक वक्र है।',
  'pm.resultLine': 'L–T² ग्राफ़ एक सीधी रेखा है।',
  'pm.resultSeconds': 'L–T² ग्राफ़ से सेकंड लोलक की प्रभावी लंबाई',
  'pm.resultSecondsNeed': 'सेकंड लोलक की लंबाई के लिए 3 या अधिक लंबाइयों पर झुलाएँ।',
  'pm.resultG': 'अतिरिक्त परिणाम: g',
  'pm.ltTitle': 'L–T ग्राफ़',
  'pm.ltNote': 'वही लंबाइयाँ, T के साथ। बिंदु एक वक्र पर हैं, जो परवलय का भाग है, इसलिए सीधी रेखा L–T² ग्राफ़ से मिलती है। सेकंड लोलक को T = 2 s पर पढ़ें।',
  'pm.ltSummary': 'L (मीटर) का T (सेकंड) के साथ ग्राफ़, बिंदुओं से होकर एक चिकना वक्र। बिंदु:',
};

const TE: Local = {
  'pm.aimText':
    'సరళ లోలకానికి L–T మరియు L–T² గ్రాఫ్‌లు గీయడం, సరైన గ్రాఫ్ నుంచి సెకండ్ల లోలకం ప్రభావ పొడవును కనుగొనడం. AirLab అదనపు ఫలితంగా g ను కూడా ఇస్తుంది.',
  'pm.apparatusText':
    'క్లాంప్ స్టాండ్, రెండు ముక్కల కార్క్, హుక్ ఉన్న బరువైన లోహపు గుండు, సుమారు 2 m గట్టి దారం, మీటర్ స్కేలు, గ్రాఫ్ పేపర్. స్టాప్‌వాచ్‌కు బదులుగా AirLab ఉన్న ఫోన్ ఊగుళ్ల సమయం కొలుస్తుంది.',
  'pm.lengthTitle': 'ప్రభావ పొడవు',
  'pm.lengthText':
    'L = l + r + e: హుక్ పై భాగం వరకు దారం పొడవు l, గుండు వ్యాసార్ధం r, హుక్ పొడవు e. ఇది ఆధారం నుంచి గుండు కేంద్రం వరకు ఉన్న పొడవు, మీరు AirLab లో రాసేది అదే.',
  'pm.timingTitle': 'AirLab సమయం ఎలా కొలిచింది',
  'pm.timingText':
    'మాన్యువల్ స్టాప్‌వాచ్‌తో 20 నుంచి 25 ఊగుళ్ల సమయం కొలుస్తుంది, మొత్తం 50 s లేదా ఎక్కువ. AirLab కెమెరాతో, ఫ్రేమ్ తర్వాత ఫ్రేమ్, 10 ఊగుళ్ల సమయం కొలుస్తుంది, కాబట్టి మీ ప్రతిస్పందన సమయం రీడింగ్‌లో కలవదు.',
  'pm.precautions': 'జాగ్రత్తలు',
  'pm.precaution1': 'స్టాండ్ ఆధారం బరువుగా, కార్క్ సమతలంగా ఉండాలి.',
  'pm.precaution2': 'ఊగేటప్పుడు గుండు తిరగకూడదు, పైకి కిందకు కదలకూడదు.',
  'pm.precaution3':
    'కోణం చిన్నగా ఉంచండి. మాన్యువల్ 15° వరకు అనుమతిస్తుంది, AirLab 10° కంటే తక్కువ అడుగుతుంది, ఎందుకంటే sin θ ≈ θ చిన్న కోణాలకే సరిపోతుంది.',
  'pm.precaution4': 'ఆవర్తన కాలాన్ని జాగ్రత్తగా కొలవండి.',
  'pm.precaution5': 'గాలి నిరోధం తగ్గించడానికి ఇనుము, ఉక్కు లేదా ఇత్తడితో చేసిన చిన్న, బరువైన గుండు వాడండి.',
  'pm.resultCurve': 'L–T గ్రాఫ్ ఒక వక్రం.',
  'pm.resultLine': 'L–T² గ్రాఫ్ ఒక సరళ రేఖ.',
  'pm.resultSeconds': 'L–T² గ్రాఫ్ నుంచి సెకండ్ల లోలకం ప్రభావ పొడవు',
  'pm.resultSecondsNeed': 'సెకండ్ల లోలకం పొడవు కోసం 3 లేదా ఎక్కువ పొడవులతో ఊపండి.',
  'pm.resultG': 'అదనపు ఫలితం: g',
  'pm.ltTitle': 'L–T గ్రాఫ్',
  'pm.ltNote': 'అవే పొడవులు, T తో. బిందువులు ఒక వక్రంపై ఉన్నాయి, ఇది పరావలయంలో భాగం, అందుకే సరళ రేఖ L–T² గ్రాఫ్‌లో వస్తుంది. సెకండ్ల లోలకాన్ని T = 2 s వద్ద చదవండి.',
  'pm.ltSummary': 'L (మీటర్లు) మరియు T (సెకన్లు) గ్రాఫ్, బిందువుల గుండా ఒక నునుపైన వక్రం. బిందువులు:',
};

const TA: Local = {
  'pm.aimText':
    'தனி ஊசலுக்கு L–T, L–T² வரைபடங்களை வரைந்து, சரியான வரைபடத்திலிருந்து வினாடி ஊசலின் விளைவு நீளத்தைக் கண்டறிதல். AirLab கூடுதல் முடிவாக g ஐயும் தருகிறது.',
  'pm.apparatusText':
    'கவ்வித் தாங்கி, பிளந்த தக்கை, கொக்கி உள்ள கனமான உலோகக் குண்டு, சுமார் 2 m உறுதியான நூல், மீட்டர் அளவுகோல், வரைபடத் தாள். நிறுத்துக் கடிகாரத்திற்குப் பதிலாக AirLab உள்ள கைபேசி ஊசலாட்டங்களின் நேரத்தை அளக்கிறது.',
  'pm.lengthTitle': 'விளைவு நீளம்',
  'pm.lengthText':
    'L = l + r + e: கொக்கியின் மேல் வரை நூலின் நீளம் l, குண்டின் ஆரம் r, கொக்கியின் நீளம் e. இது தாங்கியிலிருந்து குண்டின் மையம் வரையிலான நீளம், நீங்கள் AirLab இல் உள்ளிடுவதும் இதுவே.',
  'pm.timingTitle': 'AirLab நேரத்தை எப்படி அளந்தது',
  'pm.timingText':
    'கையேடு நிறுத்துக் கடிகாரத்தால் 20 முதல் 25 ஊசலாட்டங்களின் நேரத்தை அளக்கிறது, மொத்தம் 50 s அல்லது அதற்கு மேல். AirLab கேமராவால், சட்டகம் சட்டகமாக, 10 ஊசலாட்டங்களின் நேரத்தை அளக்கிறது. எனவே உங்கள் எதிர்வினை நேரம் அளவீட்டில் சேராது.',
  'pm.precautions': 'முன்னெச்சரிக்கைகள்',
  'pm.precaution1': 'தாங்கியின் அடிப்பகுதி கனமாகவும், தக்கை சமமாகவும் இருக்க வேண்டும்.',
  'pm.precaution2': 'ஆடும்போது குண்டு சுழலக் கூடாது, மேலும் கீழும் அசையக் கூடாது.',
  'pm.precaution3':
    'கோணத்தைச் சிறியதாக வையுங்கள். கையேடு 15° வரை அனுமதிக்கிறது, AirLab 10° க்குக் கீழ் கேட்கிறது, ஏனெனில் sin θ ≈ θ சிறிய கோணங்களுக்கு மட்டுமே பொருந்தும்.',
  'pm.precaution4': 'அலைவு நேரத்தைக் கவனமாக அளவிடுங்கள்.',
  'pm.precaution5': 'காற்றுத் தடையைக் குறைக்க இரும்பு, எஃகு அல்லது பித்தளையால் ஆன சிறிய, கனமான குண்டைப் பயன்படுத்துங்கள்.',
  'pm.resultCurve': 'L–T வரைபடம் ஒரு வளைவு.',
  'pm.resultLine': 'L–T² வரைபடம் ஒரு நேர்கோடு.',
  'pm.resultSeconds': 'L–T² வரைபடத்திலிருந்து வினாடி ஊசலின் விளைவு நீளம்',
  'pm.resultSecondsNeed': 'வினாடி ஊசலின் நீளத்துக்கு 3 அல்லது அதற்கு மேற்பட்ட நீளங்களில் ஆட்டுங்கள்.',
  'pm.resultG': 'கூடுதல் முடிவு: g',
  'pm.ltTitle': 'L–T வரைபடம்',
  'pm.ltNote': 'அதே நீளங்கள், T உடன். புள்ளிகள் ஒரு வளைவில், பரவளையத்தின் ஒரு பகுதியில், உள்ளன. எனவே நேர்கோடு L–T² வரைபடத்தில் கிடைக்கிறது. வினாடி ஊசலை T = 2 s இல் படியுங்கள்.',
  'pm.ltSummary': 'L (மீட்டர்) மற்றும் T (வினாடி) வரைபடம், புள்ளிகள் வழியே ஒரு மென்மையான வளைவு. புள்ளிகள்:',
};

const KN: Local = {
  'pm.aimText':
    'ಸರಳ ಲೋಲಕಕ್ಕೆ L–T ಮತ್ತು L–T² ನಕ್ಷೆಗಳನ್ನು ಎಳೆದು, ಸರಿಯಾದ ನಕ್ಷೆಯಿಂದ ಸೆಕೆಂಡ್ ಲೋಲಕದ ಪರಿಣಾಮಕಾರಿ ಉದ್ದವನ್ನು ಕಂಡುಹಿಡಿಯುವುದು. AirLab ಹೆಚ್ಚುವರಿ ಫಲಿತಾಂಶವಾಗಿ g ಯನ್ನೂ ನೀಡುತ್ತದೆ.',
  'pm.apparatusText':
    'ಕ್ಲ್ಯಾಂಪ್ ಸ್ಟ್ಯಾಂಡ್, ಎರಡು ಭಾಗದ ಕಾರ್ಕ್, ಕೊಕ್ಕೆ ಇರುವ ಭಾರವಾದ ಲೋಹದ ಗುಂಡು, ಸುಮಾರು 2 m ಗಟ್ಟಿ ದಾರ, ಮೀಟರ್ ಅಳತೆಪಟ್ಟಿ, ಗ್ರಾಫ್ ಕಾಗದ. ಸ್ಟಾಪ್‌ವಾಚ್ ಬದಲು AirLab ಇರುವ ಫೋನ್ ತೂಗಾಟಗಳ ಸಮಯ ಅಳೆಯುತ್ತದೆ.',
  'pm.lengthTitle': 'ಪರಿಣಾಮಕಾರಿ ಉದ್ದ',
  'pm.lengthText':
    'L = l + r + e: ಕೊಕ್ಕೆಯ ಮೇಲ್ಭಾಗದವರೆಗೆ ದಾರದ ಉದ್ದ l, ಗುಂಡಿನ ತ್ರಿಜ್ಯ r, ಕೊಕ್ಕೆಯ ಉದ್ದ e. ಇದು ಆಧಾರದಿಂದ ಗುಂಡಿನ ಕೇಂದ್ರದವರೆಗಿನ ಉದ್ದ, ನೀವು AirLab ನಲ್ಲಿ ನಮೂದಿಸುವುದೂ ಇದೇ.',
  'pm.timingTitle': 'AirLab ಸಮಯವನ್ನು ಹೇಗೆ ಅಳೆಯಿತು',
  'pm.timingText':
    'ಕೈಪಿಡಿ ಸ್ಟಾಪ್‌ವಾಚ್‌ನಿಂದ 20 ರಿಂದ 25 ತೂಗಾಟಗಳ ಸಮಯ ಅಳೆಯುತ್ತದೆ, ಒಟ್ಟು 50 s ಅಥವಾ ಹೆಚ್ಚು. AirLab ಕ್ಯಾಮೆರಾದಿಂದ, ಫ್ರೇಮ್ ನಂತರ ಫ್ರೇಮ್, 10 ತೂಗಾಟಗಳ ಸಮಯ ಅಳೆಯುತ್ತದೆ. ಹಾಗಾಗಿ ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆ ಸಮಯ ಅಳತೆಗೆ ಸೇರುವುದಿಲ್ಲ.',
  'pm.precautions': 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
  'pm.precaution1': 'ಸ್ಟ್ಯಾಂಡ್‌ನ ಆಧಾರ ಭಾರವಾಗಿರಲಿ, ಕಾರ್ಕ್ ಸಮತಟ್ಟಾಗಿರಲಿ.',
  'pm.precaution2': 'ತೂಗುವಾಗ ಗುಂಡು ತಿರುಗಬಾರದು, ಮೇಲೆ ಕೆಳಗೆ ಚಲಿಸಬಾರದು.',
  'pm.precaution3':
    'ಕೋನವನ್ನು ಚಿಕ್ಕದಾಗಿಡಿ. ಕೈಪಿಡಿ 15° ವರೆಗೆ ಅನುಮತಿಸುತ್ತದೆ, AirLab 10° ಗಿಂತ ಕಡಿಮೆ ಕೇಳುತ್ತದೆ, ಏಕೆಂದರೆ sin θ ≈ θ ಚಿಕ್ಕ ಕೋನಗಳಿಗೆ ಮಾತ್ರ ಸರಿ.',
  'pm.precaution4': 'ಆವರ್ತನ ಕಾಲವನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಅಳೆಯಿರಿ.',
  'pm.precaution5': 'ಗಾಳಿಯ ತಡೆ ಕಡಿಮೆ ಮಾಡಲು ಕಬ್ಬಿಣ, ಉಕ್ಕು ಅಥವಾ ಹಿತ್ತಾಳೆಯ ಚಿಕ್ಕ, ಭಾರವಾದ ಗುಂಡು ಬಳಸಿ.',
  'pm.resultCurve': 'L–T ನಕ್ಷೆ ಒಂದು ವಕ್ರರೇಖೆ.',
  'pm.resultLine': 'L–T² ನಕ್ಷೆ ಒಂದು ಸರಳರೇಖೆ.',
  'pm.resultSeconds': 'L–T² ನಕ್ಷೆಯಿಂದ ಸೆಕೆಂಡ್ ಲೋಲಕದ ಪರಿಣಾಮಕಾರಿ ಉದ್ದ',
  'pm.resultSecondsNeed': 'ಸೆಕೆಂಡ್ ಲೋಲಕದ ಉದ್ದಕ್ಕಾಗಿ 3 ಅಥವಾ ಹೆಚ್ಚು ಉದ್ದಗಳಲ್ಲಿ ತೂಗಿಸಿ.',
  'pm.resultG': 'ಹೆಚ್ಚುವರಿ ಫಲಿತಾಂಶ: g',
  'pm.ltTitle': 'L–T ನಕ್ಷೆ',
  'pm.ltNote': 'ಅದೇ ಉದ್ದಗಳು, T ಜೊತೆ. ಬಿಂದುಗಳು ಒಂದು ವಕ್ರರೇಖೆಯ ಮೇಲೆ, ಪರವಲಯದ ಭಾಗದಲ್ಲಿ, ಇವೆ. ಹಾಗಾಗಿ ಸರಳರೇಖೆ L–T² ನಕ್ಷೆಯಲ್ಲಿ ಸಿಗುತ್ತದೆ. ಸೆಕೆಂಡ್ ಲೋಲಕವನ್ನು T = 2 s ನಲ್ಲಿ ಓದಿ.',
  'pm.ltSummary': 'L (ಮೀಟರ್) ಮತ್ತು T (ಸೆಕೆಂಡ್) ನಕ್ಷೆ, ಬಿಂದುಗಳ ಮೂಲಕ ಒಂದು ನಯವಾದ ವಕ್ರರೇಖೆ. ಬಿಂದುಗಳು:',
};

const LOCAL: Record<Exclude<Lang, 'en'>, Local> = { hi: HI, te: TE, ta: TA, kn: KN };

/** The precautions in the manual's order. */
export const PENDULUM_PRECAUTIONS = [
  'pm.precaution1',
  'pm.precaution2',
  'pm.precaution3',
  'pm.precaution4',
  'pm.precaution5',
] as const satisfies readonly PendulumManualKey[];

/** Pendulum record text from the manual, in the student's language; English where a line is missing. */
export function pendulumManualT(key: PendulumManualKey, lang: Lang): string {
  return (lang !== 'en' && LOCAL[lang][key]) || EN[key];
}
