// NEEDS NATIVE REVIEW (hi, te, ta, kn)
// What the phone says in "Play the working", one line per step, in the
// student's language. Built only from the run's numbers; nothing here decides
// anything. Units are words so the phone's voice reads them, matching feedback.ts.
import type { Lang, RunResult } from '@airlab/contracts';

/** Local reference g, m/s² (CONTEXT.md section 7). */
const LOCAL_G = 9.78;

type Pend = { n: number; total: string; T: string; T2: string; L: string; g: string; deg: string; agm: string; gc: string; off: string };
type Spr = { n: number; total: string; T: string; m: string; k: string; withSpring: boolean };

type Lines = {
  intro: string;
  pendulum: (v: Pend) => string[];
  spring: (v: Spr) => string[];
};

const LINES: Record<Lang, Lines> = {
  en: {
    intro: 'Here is your swing, as the camera saw it.',
    pendulum: (v) => [
      `The bob made ${v.n} full swings in ${v.total} seconds.`,
      `Divide by ${v.n}. One full swing takes ${v.T} seconds. That is the period, T.`,
      `Square it. T squared is ${v.T2} seconds squared.`,
      `g is 4 pi squared times the length, ${v.L} metres, divided by T squared. That gives ${v.g} metres per second squared.`,
      `You let go at ${v.deg} degrees. Wide swings run slower than the simple formula assumes, so we divide by a correction factor of ${v.agm}.`,
      `So the corrected g is ${v.gc} metres per second squared.`,
      `That is ${v.off} percent off the usual value, 9.78.`,
    ],
    spring: (v) => [
      `The mass made ${v.n} full bobs in ${v.total} seconds.`,
      `Divide by ${v.n}. One full bob takes ${v.T} seconds. That is the period, T.`,
      v.withSpring
        ? `The moving mass is the hanging mass plus a third of the spring's mass: ${v.m} kilograms.`
        : `The moving mass is the hanging mass, ${v.m} kilograms.`,
      `k is 4 pi squared times the mass, divided by T squared. That gives ${v.k} newtons per metre.`,
    ],
  },
  hi: {
    intro: 'यह रहा आपका दोलन, जैसा कैमरे ने देखा।',
    pendulum: (v) => [
      `गोलक ने ${v.total} सेकंड में ${v.n} पूरे दोलन किए।`,
      `${v.n} से भाग दें। एक पूरा दोलन ${v.T} सेकंड लेता है। यही आवर्तकाल T है।`,
      `इसका वर्ग करें। T का वर्ग ${v.T2} सेकंड वर्ग है।`,
      `g बराबर 4 पाई वर्ग गुणा लंबाई, ${v.L} मीटर, भाग T का वर्ग। इससे g ${v.g} मीटर प्रति सेकंड वर्ग आता है।`,
      `आपने गोलक ${v.deg} डिग्री से छोड़ा। चौड़े दोलन सरल सूत्र से धीमे चलते हैं, इसलिए हम ${v.agm} के संशोधन गुणांक से भाग देते हैं।`,
      `तो संशोधित g ${v.gc} मीटर प्रति सेकंड वर्ग है।`,
      `यह सामान्य मान 9.78 से ${v.off} प्रतिशत अलग है।`,
    ],
    spring: (v) => [
      `द्रव्यमान ने ${v.total} सेकंड में ${v.n} पूरे दोलन किए।`,
      `${v.n} से भाग दें। एक पूरा दोलन ${v.T} सेकंड लेता है। यही आवर्तकाल T है।`,
      v.withSpring
        ? `चलने वाला द्रव्यमान है लटका द्रव्यमान और स्प्रिंग के द्रव्यमान का एक तिहाई: ${v.m} किलोग्राम।`
        : `चलने वाला द्रव्यमान लटका हुआ द्रव्यमान ही है, ${v.m} किलोग्राम।`,
      `k बराबर 4 पाई वर्ग गुणा द्रव्यमान, भाग T का वर्ग। इससे k ${v.k} न्यूटन प्रति मीटर आता है।`,
    ],
  },
  te: {
    intro: 'కెమెరా చూసినట్లుగా ఇది మీ డోలనం.',
    pendulum: (v) => [
      `గుండు ${v.total} సెకన్లలో ${v.n} పూర్తి డోలనాలు చేసింది.`,
      `${v.n} తో భాగించండి. ఒక పూర్తి డోలనానికి ${v.T} సెకన్లు పడుతుంది. ఇదే ఆవర్తన కాలం T.`,
      `దాని వర్గం చేయండి. T వర్గం ${v.T2} సెకండ్ స్క్వేర్.`,
      `g అంటే 4 పై స్క్వేర్ గుణించి పొడవు, ${v.L} మీటర్లు, భాగించి T వర్గం. దీనితో g ${v.g} మీటర్స్ పర్ సెకండ్ స్క్వేర్ వస్తుంది.`,
      `మీరు గుండును ${v.deg} డిగ్రీల నుండి వదిలారు. విశాలమైన డోలనాలు సాధారణ సూత్రం కంటే నెమ్మదిగా జరుగుతాయి, అందుకే ${v.agm} అనే సవరణ కారకంతో భాగిస్తాం.`,
      `కాబట్టి సరిచేసిన g విలువ ${v.gc} మీటర్స్ పర్ సెకండ్ స్క్వేర్.`,
      `ఇది సాధారణ విలువ 9.78 నుండి ${v.off} శాతం తేడా.`,
    ],
    spring: (v) => [
      `ద్రవ్యరాశి ${v.total} సెకన్లలో ${v.n} పూర్తి డోలనాలు చేసింది.`,
      `${v.n} తో భాగించండి. ఒక పూర్తి డోలనానికి ${v.T} సెకన్లు పడుతుంది. ఇదే ఆవర్తన కాలం T.`,
      v.withSpring
        ? `కదిలే ద్రవ్యరాశి అంటే వేలాడే ద్రవ్యరాశి, దానికి స్ప్రింగ్ ద్రవ్యరాశిలో మూడో వంతు కలిపి: ${v.m} కిలోగ్రాములు.`
        : `కదిలే ద్రవ్యరాశి వేలాడే ద్రవ్యరాశే, ${v.m} కిలోగ్రాములు.`,
      `k అంటే 4 పై స్క్వేర్ గుణించి ద్రవ్యరాశి, భాగించి T వర్గం. దీనితో k ${v.k} న్యూటన్ పర్ మీటర్ వస్తుంది.`,
    ],
  },
  ta: {
    intro: 'கேமரா பார்த்தபடி இதோ உங்கள் அலைவு.',
    pendulum: (v) => [
      `குண்டு ${v.total} வினாடிகளில் ${v.n} முழு அலைவுகளைச் செய்தது.`,
      `${v.n} ஆல் வகுங்கள். ஒரு முழு அலைவுக்கு ${v.T} வினாடிகள் ஆகிறது. இதுவே அலைவு நேரம் T.`,
      `அதை வர்க்கப்படுத்துங்கள். T இன் வர்க்கம் ${v.T2} செகண்ட் ஸ்கொயர்.`,
      `g என்பது 4 பை ஸ்கொயர் பெருக்கல் நீளம், ${v.L} மீட்டர், வகுத்தல் T இன் வர்க்கம். இதனால் g ${v.g} மீட்டர் பெர் செகண்ட் ஸ்கொயர் வருகிறது.`,
      `நீங்கள் குண்டை ${v.deg} டிகிரியிலிருந்து விட்டீர்கள். அகலமான அலைவுகள் எளிய சூத்திரத்தை விட மெதுவாக நடக்கும், எனவே ${v.agm} என்ற திருத்தக் காரணியால் வகுக்கிறோம்.`,
      `எனவே திருத்திய g மதிப்பு ${v.gc} மீட்டர் பெர் செகண்ட் ஸ்கொயர்.`,
      `இது வழக்கமான மதிப்பு 9.78 இலிருந்து ${v.off} சதவீதம் வேறுபடுகிறது.`,
    ],
    spring: (v) => [
      `நிறை ${v.total} வினாடிகளில் ${v.n} முழு அலைவுகளைச் செய்தது.`,
      `${v.n} ஆல் வகுங்கள். ஒரு முழு அலைவுக்கு ${v.T} வினாடிகள் ஆகிறது. இதுவே அலைவு நேரம் T.`,
      v.withSpring
        ? `நகரும் நிறை என்பது தொங்கும் நிறையுடன் சுருள்வில்லின் நிறையில் மூன்றில் ஒரு பங்கு: ${v.m} கிலோகிராம்.`
        : `நகரும் நிறை தொங்கும் நிறையே, ${v.m} கிலோகிராம்.`,
      `k என்பது 4 பை ஸ்கொயர் பெருக்கல் நிறை, வகுத்தல் T இன் வர்க்கம். இதனால் k ${v.k} நியூட்டன் பெர் மீட்டர் வருகிறது.`,
    ],
  },
  kn: {
    intro: 'ಕ್ಯಾಮೆರಾ ನೋಡಿದಂತೆ ಇದು ನಿಮ್ಮ ತೂಗಾಟ.',
    pendulum: (v) => [
      `ಗುಂಡು ${v.total} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ${v.n} ಪೂರ್ಣ ತೂಗಾಟಗಳನ್ನು ಮಾಡಿತು.`,
      `${v.n} ರಿಂದ ಭಾಗಿಸಿ. ಒಂದು ಪೂರ್ಣ ತೂಗಾಟಕ್ಕೆ ${v.T} ಸೆಕೆಂಡುಗಳು ಬೇಕು. ಇದೇ ಆವರ್ತನ ಕಾಲ T.`,
      `ಅದರ ವರ್ಗ ಮಾಡಿ. T ವರ್ಗ ${v.T2} ಸೆಕೆಂಡ್ ಸ್ಕ್ವೇರ್.`,
      `g ಎಂದರೆ 4 ಪೈ ಸ್ಕ್ವೇರ್ ಗುಣಿಸು ಉದ್ದ, ${v.L} ಮೀಟರ್, ಭಾಗಿಸು T ವರ್ಗ. ಇದರಿಂದ g ${v.g} ಮೀಟರ್ ಪರ್ ಸೆಕೆಂಡ್ ಸ್ಕ್ವೇರ್ ಬರುತ್ತದೆ.`,
      `ನೀವು ಗುಂಡನ್ನು ${v.deg} ಡಿಗ್ರಿಯಿಂದ ಬಿಟ್ಟಿರಿ. ಅಗಲವಾದ ತೂಗಾಟಗಳು ಸರಳ ಸೂತ್ರಕ್ಕಿಂತ ನಿಧಾನವಾಗಿರುತ್ತವೆ, ಆದ್ದರಿಂದ ${v.agm} ಎಂಬ ತಿದ್ದುಪಡಿ ಅಂಶದಿಂದ ಭಾಗಿಸುತ್ತೇವೆ.`,
      `ಆದ್ದರಿಂದ ಸರಿಪಡಿಸಿದ g ಮೌಲ್ಯ ${v.gc} ಮೀಟರ್ ಪರ್ ಸೆಕೆಂಡ್ ಸ್ಕ್ವೇರ್.`,
      `ಇದು ಸಾಮಾನ್ಯ ಮೌಲ್ಯ 9.78 ರಿಂದ ${v.off} ಶೇಕಡಾ ಬೇರೆಯಾಗಿದೆ.`,
    ],
    spring: (v) => [
      `ರಾಶಿ ${v.total} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ${v.n} ಪೂರ್ಣ ತೂಗಾಟಗಳನ್ನು ಮಾಡಿತು.`,
      `${v.n} ರಿಂದ ಭಾಗಿಸಿ. ಒಂದು ಪೂರ್ಣ ತೂಗಾಟಕ್ಕೆ ${v.T} ಸೆಕೆಂಡುಗಳು ಬೇಕು. ಇದೇ ಆವರ್ತನ ಕಾಲ T.`,
      v.withSpring
        ? `ಚಲಿಸುವ ರಾಶಿ ಎಂದರೆ ತೂಗುಹಾಕಿದ ರಾಶಿ ಮತ್ತು ಸ್ಪ್ರಿಂಗ್ ರಾಶಿಯ ಮೂರನೇ ಒಂದು ಭಾಗ: ${v.m} ಕಿಲೋಗ್ರಾಂ.`
        : `ಚಲಿಸುವ ರಾಶಿ ತೂಗುಹಾಕಿದ ರಾಶಿಯೇ, ${v.m} ಕಿಲೋಗ್ರಾಂ.`,
      `k ಎಂದರೆ 4 ಪೈ ಸ್ಕ್ವೇರ್ ಗುಣಿಸು ರಾಶಿ, ಭಾಗಿಸು T ವರ್ಗ. ಇದರಿಂದ k ${v.k} ನ್ಯೂಟನ್ ಪರ್ ಮೀಟರ್ ಬರುತ್ತದೆ.`,
    ],
  },
};

/** The line for the swing replay, in the student's language. */
export function narrationIntro(lang: Lang = 'en'): string {
  return LINES[lang].intro;
}

/** One spoken line per step of workingSteps(), plus the gap from 9.78. */
export function workingNarration(result: RunResult, lengthM: number, lang: Lang = 'en'): string[] {
  if (result.cycles <= 0) return [];
  return LINES[lang].pendulum({
    n: result.cycles,
    total: (result.periodS * result.cycles).toFixed(2),
    T: result.periodS.toFixed(3),
    T2: (result.periodS ** 2).toFixed(3),
    L: lengthM.toFixed(2),
    g: result.gMeasured.toFixed(2),
    deg: result.theta0Deg.toFixed(0),
    agm: result.agmSquared.toFixed(3),
    gc: result.gCorrected.toFixed(2),
    off: ((Math.abs(result.gCorrected - LOCAL_G) / LOCAL_G) * 100).toFixed(1),
  });
}

/** The spring's four steps, spoken. Plain figures so this package needs nothing from physics. */
export function springNarration(
  f: { cycles: number; periodS: number; massKg: number; springMassKg: number; k: number },
  lang: Lang = 'en',
): string[] {
  if (f.cycles <= 0 || f.k <= 0) return [];
  return LINES[lang].spring({
    n: f.cycles,
    total: (f.periodS * f.cycles).toFixed(2),
    T: f.periodS.toFixed(3),
    m: (f.massKg + f.springMassKg / 3).toFixed(3),
    k: f.k.toFixed(1),
    withSpring: f.springMassKg > 0,
  });
}
