// NEEDS NATIVE REVIEW (hi, te, ta, kn)
import type { Lang } from '@airlab/contracts';

const en = {
  title: 'Coached practical',
  hint: 'The coach will tell you when to redo a trial and when you have enough readings.',
  graph: 'Use different lengths for the L–T² graph',
  trial: 'Trial', count: 'Readings logged', rules: 'Rules', model: 'AI',
  ask_redo: 'Repeat this trial', ask_reading: 'Take another reading',
  log_reading: 'Reading logged', start_viva: 'Start the viva',
  skip: 'Do it my way', leave: 'Skip coach', history: 'Trial history',
  spread: 'Relative standard error', repeat: 'Repeat with the same setup.',
  enough: 'Your readings agree. Explain what you found.',
  limit: 'Trial limit reached. Continue with the readings you have.',
  length: 'Set the string to', check: 'I rechecked the length',
  mean: 'Mean', empty: 'No readings logged.', sessions: 'Coached sessions',
  failed: 'This session is only available until you close the app.',
  slope: 'From the graph', question: 'Review your practical.',
};
const words: Record<Lang, typeof en> = {
  en,
  hi: {
    title: 'कोच के साथ प्रयोग', hint: 'कोच बताएगा कि प्रयोग कब दोहराएँ और कब पर्याप्त माप हो गए हैं।',
    graph: 'L–T² ग्राफ के लिए अलग लंबाइयाँ लें', trial: 'प्रयास', count: 'दर्ज माप', rules: 'नियम', model: 'एआई',
    ask_redo: 'फिर से करें', ask_reading: 'एक और माप लें', log_reading: 'माप दर्ज हुआ', start_viva: 'मौखिक परीक्षा शुरू करें',
    skip: 'अपने तरीके से करें', leave: 'कोच छोड़ें', history: 'पिछले प्रयास', spread: 'सापेक्ष मानक त्रुटि',
    repeat: 'उसी व्यवस्था से फिर मापें।', enough: 'माप आपस में मिलते हैं। अपना नतीजा समझाएँ।',
    limit: 'प्रयास पूरे हुए। मिले मापों के साथ आगे बढ़ें।', length: 'धागे की लंबाई रखें', check: 'मैंने लंबाई फिर जाँची',
    mean: 'औसत', empty: 'कोई माप दर्ज नहीं हुआ।', sessions: 'कोच के साथ प्रयोग', failed: 'ऐप बंद करने पर यह सत्र मिट जाएगा।',
    slope: 'ग्राफ से', question: 'अपने प्रयोग पर विचार करें।',
  },
  te: {
    title: 'కోచ్‌తో ప్రయోగం', hint: 'ఎప్పుడు మళ్లీ చేయాలో, ఎప్పుడు కొలతలు సరిపోతాయో కోచ్ చెబుతుంది.',
    graph: 'L–T² గ్రాఫ్ కోసం వేర్వేరు పొడవులు వాడండి', trial: 'ప్రయత్నం', count: 'నమోదైన కొలతలు', rules: 'నియమాలు', model: 'ఏఐ',
    ask_redo: 'మళ్లీ చేయండి', ask_reading: 'మరో కొలత తీసుకోండి', log_reading: 'కొలత నమోదైంది', start_viva: 'మౌఖిక పరీక్ష మొదలుపెట్టండి',
    skip: 'నా పద్ధతిలో చేస్తాను', leave: 'కోచ్‌ను ఆపండి', history: 'గత ప్రయత్నాలు', spread: 'సాపేక్ష ప్రామాణిక దోషం',
    repeat: 'అదే అమరికతో మళ్లీ కొలవండి.', enough: 'కొలతలు దగ్గరగా ఉన్నాయి. ఫలితాన్ని వివరించండి.',
    limit: 'ప్రయత్నాలు పూర్తయ్యాయి. ఉన్న కొలతలతో కొనసాగండి.', length: 'దారం పొడవు ఇలా పెట్టండి', check: 'పొడవు మళ్లీ చూసాను',
    mean: 'సగటు', empty: 'కొలతలు నమోదు కాలేదు.', sessions: 'కోచ్‌తో ప్రయోగాలు', failed: 'యాప్ మూస్తే ఈ ప్రయోగం వివరాలు పోతాయి.',
    slope: 'గ్రాఫ్ నుండి', question: 'మీ ప్రయోగాన్ని సమీక్షించండి.',
  },
  ta: {
    title: 'பயிற்சியுடன் செய்முறை', hint: 'எப்போது மீண்டும் செய்ய வேண்டும், எப்போது அளவுகள் போதும் என்று பயிற்சியாளர் சொல்வார்.',
    graph: 'L–T² வரைபடத்திற்கு வெவ்வேறு நீளங்களைப் பயன்படுத்தவும்', trial: 'முயற்சி', count: 'பதிவான அளவுகள்', rules: 'விதிகள்', model: 'ஏஐ',
    ask_redo: 'மீண்டும் செய்யவும்', ask_reading: 'மீண்டும் அளவிடவும்', log_reading: 'அளவு பதிவானது', start_viva: 'வாய்மொழித் தேர்வைத் தொடங்கவும்',
    skip: 'என் வழியில் செய்கிறேன்', leave: 'பயிற்சியை நிறுத்தவும்', history: 'முந்தைய முயற்சிகள்', spread: 'சார்பு திட்டப் பிழை',
    repeat: 'அதே அமைப்பில் மீண்டும் அளவிடவும்.', enough: 'அளவுகள் நெருக்கமாக உள்ளன. முடிவை விளக்கவும்.',
    limit: 'முயற்சிகள் முடிந்தன. கிடைத்த அளவுகளுடன் தொடரவும்.', length: 'நூலின் நீளத்தை அமைக்கவும்', check: 'நீளத்தை மீண்டும் சரிபார்த்தேன்',
    mean: 'சராசரி', empty: 'அளவுகள் பதிவாகவில்லை.', sessions: 'பயிற்சி அமர்வுகள்', failed: 'செயலியை மூடினால் இந்த அமர்வு மறையும்.',
    slope: 'வரைபடத்திலிருந்து', question: 'செய்முறையை நினைவுகூரவும்.',
  },
  kn: {
    title: 'ತರಬೇತಿಯೊಂದಿಗೆ ಪ್ರಯೋಗ', hint: 'ಯಾವಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬೇಕು ಮತ್ತು ಎಷ್ಟು ಅಳತೆಗಳು ಸಾಕು ಎಂದು ತರಬೇತುದಾರರು ತಿಳಿಸುತ್ತಾರೆ.',
    graph: 'L–T² ನಕ್ಷೆಗೆ ಬೇರೆ ಬೇರೆ ಉದ್ದಗಳನ್ನು ಬಳಸಿ', trial: 'ಪ್ರಯತ್ನ', count: 'ದಾಖಲಾದ ಅಳತೆಗಳು', rules: 'ನಿಯಮಗಳು', model: 'ಎಐ',
    ask_redo: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ', ask_reading: 'ಇನ್ನೊಂದು ಅಳತೆ ತೆಗೆದುಕೊಳ್ಳಿ', log_reading: 'ಅಳತೆ ದಾಖಲಾಗಿದೆ', start_viva: 'ಮೌಖಿಕ ಪರೀಕ್ಷೆ ಆರಂಭಿಸಿ',
    skip: 'ನನ್ನ ರೀತಿಯಲ್ಲಿ ಮಾಡುತ್ತೇನೆ', leave: 'ತರಬೇತಿ ನಿಲ್ಲಿಸಿ', history: 'ಹಿಂದಿನ ಪ್ರಯತ್ನಗಳು', spread: 'ಸಾಪೇಕ್ಷ ಪ್ರಮಾಣಿತ ದೋಷ',
    repeat: 'ಅದೇ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ಅಳೆಯಿರಿ.', enough: 'ಅಳತೆಗಳು ಹತ್ತಿರದಲ್ಲಿವೆ. ಫಲಿತಾಂಶ ವಿವರಿಸಿ.',
    limit: 'ಪ್ರಯತ್ನಗಳು ಮುಗಿದಿವೆ. ಸಿಕ್ಕ ಅಳತೆಗಳೊಂದಿಗೆ ಮುಂದುವರಿಯಿರಿ.', length: 'ದಾರದ ಉದ್ದವನ್ನು ಹೊಂದಿಸಿ', check: 'ಉದ್ದವನ್ನು ಮತ್ತೆ ಪರಿಶೀಲಿಸಿದೆ',
    mean: 'ಸರಾಸರಿ', empty: 'ಅಳತೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.', sessions: 'ತರಬೇತಿ ಅವಧಿಗಳು', failed: 'ಆ್ಯಪ್ ಮುಚ್ಚಿದಾಗ ಈ ಅವಧಿಯ ವಿವರಗಳು ಅಳಿಯುತ್ತವೆ.',
    slope: 'ನಕ್ಷೆಯಿಂದ', question: 'ನಿಮ್ಮ ಪ್ರಯೋಗವನ್ನು ನೆನಪಿಸಿಕೊಳ್ಳಿ.',
  },
};

export const labCoachText = (lang: Lang) => words[lang];

/** Older translated demo banners include a fixed length. */
export const labCoachBanner = (text: string, lengthM: number) => text.replace('1.00 m', lengthM.toFixed(2) + ' m');
