// NEEDS NATIVE REVIEW (hi, te, ta, kn)
import type { AgentHooks, Lang, VivaQuestion } from '@airlab/contracts';
export const issues = ['bead_lost','not_terminal','fast_fall','wall_too_close','too_few_beads','spread'] as const;
export type Issue = typeof issues[number];
const fixes = { bead_lost:'light', not_terminal:'lower', fast_fall:'slow', wall_too_close:'wide', too_few_beads:'repeat', spread:'bubble' } as const;
const words = {
  squareLabel:['Radius squared','त्रिज्या का वर्ग','వ్యాసార్థం వర్గం','ஆரத்தின் வர்க்கம்','ತ್ರಿಜ್ಯದ ವರ್ಗ'],
  dropTitle:['The falling ball','गिरती गेंद','పడే బంతి','விழும் பந்து','ಬೀಳುವ ಚೆಂಡು'],
  terminal:['The ball speeds up, then falls at a steady speed.','गेंद की चाल बढ़ती है, फिर स्थिर हो जाती है।','బంతి వేగం పెరిగి ఆపై స్థిరపడుతుంది.','பந்தின் வேகம் கூடி பின்னர் சீராகிறது.','ಚೆಂಡಿನ ವೇಗ ಹೆಚ್ಚಾಗಿ ನಂತರ ಸ್ಥಿರವಾಗುತ್ತದೆ.'],
  bubbleError:['An air bubble can slow the ball.','हवा का बुलबुला गेंद को धीमा कर सकता है।','గాలి బుడగ బంతి వేగాన్ని తగ్గించవచ్చు.','காற்றுக் குமிழி பந்தின் வேகத்தைக் குறைக்கலாம்.','ಗಾಳಿಯ ಗುಳ್ಳೆ ಚೆಂಡಿನ ವೇಗ ಕಡಿಮೆ ಮಾಡಬಹುದು.'],
  wallError:['A narrow jar slows the fall.','तंग जार में गेंद धीमी गिरती है।','ఇరుకు పాత్రలో బంతి నెమ్మదిగా పడుతుంది.','குறுகிய சாடியில் பந்து மெதுவாக விழும்.','ಕಿರಿದಾದ ಜಾಡಿಯಲ್ಲಿ ಚೆಂಡು ನಿಧಾನವಾಗಿ ಬೀಳುತ್ತದೆ.'],
  tempError:['A temperature change alters viscosity.','तापमान बदलने से श्यानता बदलती है।','ఉష్ణోగ్రతతో స్నిగ్ధత మారుతుంది.','வெப்பநிலை மாறினால் பாகுநிலை மாறும்.','ತಾಪಮಾನ ಬದಲಾದರೆ ಸ್ನಿಗ್ಧತೆ ಬದಲಾಗುತ್ತದೆ.'],
  aim: ["Find the viscosity of a liquid from the steady speed of a small falling ball.","गिरती छोटी गेंद की स्थिर चाल से द्रव की श्यानता ज्ञात करें।","చిన్న బంతి స్థిర పతన వేగంతో ద్రవ స్నిగ్ధతను కనుగొనండి.","விழும் சிறு பந்தின் சீரான வேகத்தால் திரவத்தின் பாகுநிலையைக் காண்க.","ಬೀಳುವ ಸಣ್ಣ ಚೆಂಡಿನ ಸ್ಥಿರ ವೇಗದಿಂದ ದ್ರವದ ಸ್ನಿಗ್ಧತೆ ಕಂಡುಹಿಡಿಯಿರಿ."],
  result: ["At {t} °C the viscosity is {eta} Pa s ({p} poise).","{t} °C पर श्यानता {eta} Pa s ({p} poise) है।","{t} °C వద్ద స్నిగ్ధత {eta} Pa s ({p} poise).","{t} °C இல் பாகுநிலை {eta} Pa s ({p} poise).","{t} °C ನಲ್ಲಿ ಸ್ನಿಗ್ಧತೆ {eta} Pa s ({p} poise)."],
  jar: ["Tall glass jar","लंबा काँच का जार","పొడవైన గాజు జాడీ","உயரமான கண்ணாடிச் சாடி","ಎತ್ತರದ ಗಾಜಿನ ಜಾಡಿ"],
  bottle: ["Clear bottle with straight sides","सीधी दीवार वाली पारदर्शी बोतल","నిటారు పారదర్శక సీసా","நேரான தெளிவான பாட்டில்","ನೇರ ಪಾರದರ್ಶಕ ಬಾಟಲಿ"],
  fluid: ["Glycerine","ग्लिसरीन","గ్లిసరిన్","கிளிசரின்","ಗ್ಲಿಸರಿನ್"],
  oil: ["Castor oil or honey","अरंडी का तेल या शहद","ఆముదం లేదా తేనె","ஆமணக்கு எண்ணெய் அல்லது தேன்","ಹರಳೆಣ್ಣೆ ಅಥವಾ ಜೇನು"],
  beads: ["Coloured glass beads","रंगीन काँच की गोलियाँ","రంగు గాజు పూసలు","வண்ணக் கண்ணாடி மணிகள்","ಬಣ್ಣದ ಗಾಜಿನ ಮಣಿಗಳು"],
  steel: ["Painted steel balls","रंगी हुई इस्पात की गोलियाँ","రంగు వేసిన ఉక్కు బంతులు","வண்ணம் பூசிய எஃகு பந்துகள்","ಬಣ್ಣ ಬಳಿದ ಉಕ್ಕಿನ ಚೆಂಡುಗಳು"],
  gauge: ["Screw gauge","स्क्रू गेज","స్క్రూ గేజ్","திருகு அளவி","ತಿರುಪು ಮಾಪಕ"],
  calipers: ["Vernier calipers","वर्नियर कैलिपर्स","వెర్నియర్ కాలిపర్స్","வெர்னியர் அளவி","ವರ್ನಿಯರ್ ಕ್ಯಾಲಿಪರ್"],
  scale: ["Metre scale","मीटर पैमाना","మీటరు కొలబద్ద","மீட்டர் அளவுகோல்","ಮೀಟರ್ ಮಾಪಕ"],
  ruler: ["School ruler","फुट्टा","స్కేలు","சிறு அளவுகோல்","ಪುಟ್ಟ ಅಳತೆಪಟ್ಟಿ"],
  clock: ["Stopwatch","विराम घड़ी","స్టాప్ వాచ్","நிறுத்துக் கடிகாரம்","ನಿಲ್ಲುಗಡಿಯಾರ"],
  camera: ["Phone camera","फ़ोन का कैमरा","ఫోన్ కెమెరా","கைபேசிக் கேமரா","ಫೋನ್ ಕ್ಯಾಮೆರಾ"],
  therm: ["Thermometer","तापमापी","ఉష్ణమాపకం","வெப்பமானி","ತಾಪಮಾಪಕ"],
  room: ["Room temperature as an estimate","कमरे का अनुमानित तापमान","గది ఉష్ణోగ్రత అంచనా","அறை வெப்பநிலை மதிப்பீடு","ಕೋಣೆಯ ಅಂದಾಜು ತಾಪಮಾನ"],
  eta: ["Viscosity","श्यानता","స్నిగ్ధత","பாகுநிலை","ಸ್ನಿಗ್ಧತೆ"],
  speed: ["Steady speed","स्थिर चाल","స్థిర వేగం","சீரான வேகம்","ಸ್ಥಿರ ವೇಗ"],
  distance: ["Distance","दूरी","దూరం","தொலைவு","ದೂರ"],
  time: ["Time","समय","సమయం","நேரம்","ಸಮಯ"],
  diameter: ["Diameter","व्यास","వ్యాసం","விட்டம்","ವ್ಯಾಸ"],
  radius: ["Radius","त्रिज्या","వ్యాసార్థం","ஆரம்","ತ್ರಿಜ್ಯ"],
  mean: ["Mean","माध्य","సగటు","சராசரி","ಸರಾಸರಿ"],
  error: ["Standard error","मानक त्रुटि","ప్రామాణిక దోషం","திட்டப்பிழை","ಪ್ರಮಾಣಿತ ದೋಷ"],
  balance: ["Force balance","बल संतुलन","బలాల సమతుల్యత","விசைச் சமநிலை","ಬಲ ಸಮತೋಲನ"],
  density: ["Ball and liquid densities","गेंद और द्रव के घनत्व","బంతి, ద్రవ సాంద్రతలు","பந்து, திரவ அடர்த்திகள்","ಚೆಂಡು ಮತ್ತು ದ್ರವದ ಸಾಂದ್ರತೆ"],
  interpretationHint: ["What could change your result?","परिणाम को क्या बदल सकता है?","ఫలితం ఎందుకు మారవచ్చు?","முடிவு ஏன் மாறலாம்?","ಫಲಿತಾಂಶ ಏಕೆ ಬದಲಾಗಬಹುದು?"],
  clean: ["The measured drops pass the checks.","माप जाँच में सही हैं।","కొలతలు తనిఖీలో సరిపోయాయి.","அளவீடுகள் சரியாக உள்ளன.","ಅಳತೆಗಳು ತಪಾಸಣೆಯಲ್ಲಿ ಸರಿಯಾಗಿವೆ."],
  drop: ["Release a clean ball gently in the centre.","साफ गेंद को बीच में धीरे छोड़ें।","శుభ్రమైన బంతిని మధ్యలో మెల్లగా వదలండి.","தூய பந்தை நடுவில் மெதுவாக விடுக.","ಸ್ವಚ್ಛ ಚೆಂಡನ್ನು ಮಧ್ಯದಲ್ಲಿ ನಿಧಾನವಾಗಿ ಬಿಡಿ."],
  warm: ["Keep the temperature steady. A warmer liquid flows more easily.","तापमान स्थिर रखें। गरम द्रव आसानी से बहता है।","ఉష్ణోగ్రత స్థిరంగా ఉంచండి. వేడి ద్రవం సులభంగా ప్రవహిస్తుంది.","வெப்பநிலையை நிலையாக வைக்கவும். சூடான திரவம் எளிதில் பாயும்.","ತಾಪಮಾನ ಸ್ಥಿರವಾಗಿರಲಿ. ಬಿಸಿ ದ್ರವ ಸುಲಭವಾಗಿ ಹರಿಯುತ್ತದೆ."],
  bead_lost: ["Ball lost","गेंद नहीं दिखी","బంతి కనిపించలేదు","பந்து தெரியவில்லை","ಚೆಂಡು ಕಾಣಲಿಲ್ಲ"],
  not_terminal: ["Short steady stretch","स्थिर दूरी कम","స్థిర దూరం తక్కువ","சீரான தொலைவு குறைவு","ಸ್ಥಿರ ದೂರ ಕಡಿಮೆ"],
  fast_fall: ["Fall too fast","बहुत तेज़ गिरावट","ఎక్కువ వేగం","அதிக வேகம்","ಹೆಚ್ಚಿನ ವೇಗ"],
  wall_too_close: ["Jar too narrow","जार संकरा है","సన్నని జాడీ","குறுகிய சாடி","ಕಿರಿದಾದ ಜಾಡಿ"],
  too_few_beads: ["Too few drops","कम बार गिराया","తక్కువ కొలతలు","குறைவான அளவுகள்","ಕಡಿಮೆ ಅಳತೆಗಳು"],
  spread: ["Readings vary","मापों में अंतर","కొలతల్లో తేడా","அளவுகளில் வேறுபாடு","ಅಳತೆಗಳಲ್ಲಿ ವ್ಯತ್ಯಾಸ"],
  light: ["Use a brighter bead and a plain background. Light the jar evenly.","चमकीली गोली और सादी पृष्ठभूमि लें। समान रोशनी रखें।","ముదురు రంగు పూస, సాదా నేపథ్యం వాడండి. సమంగా వెలుగు పడాలి.","பளிச்சான மணியும் எளிய பின்னணியும் பயன்படுத்தவும். சீராக ஒளி கொடுக்கவும்.","ಗಾಢ ಬಣ್ಣದ ಮಣಿ ಹಾಗೂ ಸರಳ ಹಿನ್ನೆಲೆ ಬಳಸಿ. ಸಮವಾಗಿ ಬೆಳಕು ಬೀಳಲಿ."],
  lower: ["Start lower down. The ball needs room to reach steady speed.","नीचे से समय लें। चाल स्थिर होने दें।","కింద నుంచి సమయం కొలవండి. వేగం స్థిరపడాలి.","வேகம் சீரான பின் கீழே நேரம் அளக்கவும்.","ವೇಗ ಸ್ಥಿರವಾದ ಬಳಿಕ ಕೆಳಗಿನಿಂದ ಸಮಯ ಅಳೆಯಿರಿ."],
  slow: ["Try a smaller ball or a thicker liquid. Stokes’ law needs slow flow.","छोटी गेंद या गाढ़ा द्रव लें। स्टोक्स का नियम धीमे बहाव पर लागू होता है।","చిన్న బంతి లేదా చిక్కని ద్రవం వాడండి. స్టోక్స్ నియమానికి నెమ్మది ప్రవాహం అవసరం.","சிறிய பந்து அல்லது அடர்ந்த திரவம் பயன்படுத்தவும். ஸ்டோக்ஸ் விதிக்கு மெதுவான ஓட்டம் தேவை.","ಸಣ್ಣ ಚೆಂಡು ಅಥವಾ ದಪ್ಪ ದ್ರವ ಬಳಸಿ. ಸ್ಟೋಕ್ಸ್ ನಿಯಮಕ್ಕೆ ನಿಧಾನ ಹರಿವು ಬೇಕು."],
  wide: ["Use a wider jar. Nearby walls slow the ball and raise the measured viscosity.","चौड़ा जार लें। पास की दीवारें चाल घटाती हैं और मापी गई श्यानता बढ़ती है।","వెడల్పాటి జాడీ వాడండి. దగ్గరి గోడలు వేగం తగ్గించి స్నిగ్ధత ఎక్కువగా చూపుతాయి.","அகலமான சாடி எடுக்கவும். அருகிலுள்ள சுவர் வேகத்தைக் குறைத்து பாகுநிலையை அதிகமாகக் காட்டும்.","ಅಗಲ ಜಾಡಿ ಬಳಸಿ. ಹತ್ತಿರದ ಗೋಡೆಗಳು ವೇಗ ತಗ್ಗಿಸಿ ಸ್ನಿಗ್ಧತೆ ಹೆಚ್ಚು ತೋರಿಸುತ್ತವೆ."],
  repeat: ["Make at least three drops. Compare them before taking the mean.","कम से कम तीन बार गिराएँ। औसत से पहले माप मिलाएँ।","కనీసం మూడుసార్లు వదలండి. సగటుకు ముందు పోల్చండి.","குறைந்தது மூன்று முறை விடுக. சராசரிக்கு முன் ஒப்பிடுக.","ಕನಿಷ್ಠ ಮೂರು ಬಾರಿ ಬಿಡಿ. ಸರಾಸರಿಗೆ ಮೊದಲು ಹೋಲಿಸಿ."],
  bubble: ["Check each diameter and remove bubbles. A bubble can slow one ball.","हर व्यास जाँचें और बुलबुले हटाएँ। बुलबुला चाल घटा सकता है।","ప్రతి వ్యాసం కొలిచి బుడగలు తొలగించండి. బుడగ వేగం తగ్గించవచ్చు.","விட்டங்களைச் சரிபார்த்து குமிழ்களை அகற்றுக. குமிழ் வேகத்தைக் குறைக்கலாம்.","ಪ್ರತಿ ವ್ಯಾಸ ಪರಿಶೀಲಿಸಿ ಗುಳ್ಳೆ ತೆಗೆದುಹಾಕಿ. ಗುಳ್ಳೆ ವೇಗ ಕಡಿಮೆ ಮಾಡಬಹುದು."],
  friction: ["Liquid layers resist sliding past each other.","द्रव की परतें सरकने का विरोध करती हैं।","ద్రవ పొరలు జారడాన్ని నిరోధిస్తాయి.","திரவ அடுக்குகள் நழுவுவதை எதிர்க்கின்றன.","ದ್ರವದ ಪದರಗಳು ಜಾರುವುದನ್ನು ವಿರೋಧಿಸುತ್ತವೆ."],
  forces: ["At steady speed, weight equals upthrust plus drag.","स्थिर चाल पर भार, उत्प्लावन बल और प्रतिरोध के योग के बराबर है।","స్థిర వేగం వద్ద బరువు ఉత్ప్లావన బలం, నిరోధ బలాల మొత్తానికి సమానం.","சீரான வேகத்தில் எடை மிதப்பு விசை மற்றும் இழுவிசையின் கூட்டுக்குச் சமம்.","ಸ್ಥಿರ ವೇಗದಲ್ಲಿ ತೂಕವು ತೇಲುಬಲ ಮತ್ತು ಎಳೆತದ ಮೊತ್ತಕ್ಕೆ ಸಮ."],
  square: ["Effective weight follows r³. Drag follows r × v. Dividing leaves r².","प्रभावी भार r³ और प्रतिरोध r × v के समानुपाती है। भाग देने पर r² बचता है।","నికర బరువు r³, నిరోధం r × v కు అనులోమం. భాగిస్తే r² వస్తుంది.","நிகர எடை r³, இழுவிசை r × v க்கு நேர்விகிதம். வகுத்தால் r² கிடைக்கும்.","ಪರಿಣಾಮಕಾರಿ ತೂಕ r³, ಎಳೆತ r × v ಗೆ ಅನುಪಾತ. ಭಾಗಿಸಿದಾಗ r² ಉಳಿಯುತ್ತದೆ."],
  drag: ["Stokes’ drag on a slow sphere is 6πηrv.","धीमे गोले पर स्टोक्स प्रतिरोध 6πηrv है।","నెమ్మదిగా కదిలే గోళంపై నిరోధం 6πηrv.","மெதுவான கோளின் இழுவிசை 6πηrv.","ನಿಧಾನ ಗೋಳದ ಎಳೆತ 6πηrv."],
  colour: ["The camera follows pixels of the chosen colour.","कैमरा चुने रंग के पिक्सेल खोजता है।","కెమెరా ఎంచుకున్న రంగును గుర్తిస్తుంది.","கேமரா தேர்ந்த நிறத்தைப் பின்தொடரும்.","ಕ್ಯಾಮೆರಾ ಆಯ್ದ ಬಣ್ಣವನ್ನು ಹಿಂಬಾಲಿಸುತ್ತದೆ."],
  slope: ["The slope of distance against time gives speed.","दूरी और समय के ग्राफ की ढाल चाल देती है।","దూర కాల గ్రాఫ్ వాలు వేగాన్ని ఇస్తుంది.","தொலைவு நேர வரைபடச் சாய்வு வேகத்தைத் தரும்.","ದೂರ ಸಮಯ ನಕ್ಷೆಯ ಇಳಿಜಾರು ವೇಗ ನೀಡುತ್ತದೆ."],
  average: ["A mean reduces the effect of random error.","औसत से यादृच्छिक त्रुटि का असर घटता है।","సగటు యాదృచ్ఛిక దోష ప్రభావాన్ని తగ్గిస్తుంది.","சராசரி சீரற்ற பிழையின் தாக்கத்தைக் குறைக்கும்.","ಸರಾಸರಿ ಯಾದೃಚ್ಛಿಕ ದೋಷದ ಪರಿಣಾಮ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ."],
  units: ["One pascal second equals ten poise.","एक पास्कल सेकंड दस पॉइज़ है।","ఒక పాస్కల్ సెకను పది పాయిజ్.","ஒரு பாஸ்கல் வினாடி பத்து பாய்ஸ்.","ಒಂದು ಪಾಸ್ಕಲ್ ಸೆಕೆಂಡ್ ಹತ್ತು ಪಾಯ್ಸ್."],
  up: ["Increases","बढ़ता है","పెరుగుతుంది","அதிகரிக்கும்","ಹೆಚ್ಚುತ್ತದೆ"],
  down: ["Decreases","घटता है","తగ్గుతుంది","குறையும்","ಕಡಿಮೆಯಾಗುತ್ತದೆ"],
  same: ["Stays the same","समान","మారదు","மாறாது","ಬದಲಾಗದು"],
  bright: ["Bright bead","चमकीली गोली","రంగు పూస","வண்ண மணி","ಬಣ್ಣದ ಮಣಿ"],
  dark: ["Dim light","कम रोशनी","తక్కువ వెలుగు","மங்கிய ஒளி","ಮಂದ ಬೆಳಕು"],
  pattern: ["Striped background","धारीदार पर्दा","చారల నేపథ్యం","வரிப் பின்னணி","ಪಟ್ಟೆ ಹಿನ್ನೆಲೆ"],
  hue: ["Colour","रंग","రంగు","நிறம்","ಬಣ್ಣ"],
  temp: ["Temperature","तापमान","ఉష్ణోగ్రత","வெப்பநிலை","ತಾಪಮಾನ"],
  mass: ["Mass","द्रव्यमान","ద్రవ్యరాశి","நிறை","ದ್ರವ್ಯರಾಶಿ"],
  small: ["Smaller ball","छोटी गेंद","చిన్న బంతి","சிறிய பந்து","ಸಣ್ಣ ಚೆಂಡು"],
  large: ["Larger ball","बड़ी गेंद","పెద్ద బంతి","பெரிய பந்து","ದೊಡ್ಡ ಚೆಂಡು"],
  push: ["Push down","नीचे धक्का","కిందకు తోపు","கீழே தள்ளுதல்","ಕೆಳಕ್ಕೆ ತಳ್ಳುವುದು"],
  air: ["Air bubble","बुलबुला","బుడగ","குமிழ்","ಗುಳ್ಳೆ"],
  q1: ["What measures internal friction in a liquid?","द्रव में आंतरिक घर्षण का माप क्या है?","ద్రవ అంతర్గత ఘర్షణ కొలమానం ఏది?","திரவ உள் உராய்வின் அளவு எது?","ದ್ರವದ ಒಳ ಘರ್ಷಣೆಯ ಅಳತೆ ಯಾವುದು?"],
  q2: ["At terminal speed, what balances weight W? B is upthrust and F is drag.","स्थिर चाल पर भार W को क्या संतुलित करता है? B उत्प्लावन और F प्रतिरोध है।","స్థిర వేగంలో బరువు W కు ఏది సమానం? B ఉత్ప్లావనం, F నిరోధం.","சீரான வேகத்தில் எடை W ஐ எது சமப்படுத்தும்? B மிதப்பு, F இழுவிசை.","ಸ್ಥಿರ ವೇಗದಲ್ಲಿ ತೂಕ W ಗೆ ಸಮ ಯಾವುದು? B ತೇಲುಬಲ, F ಎಳೆತ."],
  q3: ["Which radius term remains after balancing forces?","बल संतुलन के बाद त्रिज्या का कौन सा पद बचता है?","బలాలు సమమైనప్పుడు ఏ పదం మిగులుతుంది?","விசைச் சமநிலையில் எந்த ஆரப் பதம் மீதமாகும்?","ಬಲ ಸಮತೋಲನದ ಬಳಿಕ ಯಾವ ಪದ ಉಳಿಯುತ್ತದೆ?"],
  q4: ["How does warming glycerine change its viscosity?","ग्लिसरीन गरम करने पर श्यानता कैसे बदलती है?","గ్లిసరిన్ వేడిచేస్తే స్నిగ్ధత ఏమవుతుంది?","கிளிசரினைச் சூடாக்கினால் பாகுநிலை என்ன ஆகும்?","ಗ್ಲಿಸರಿನ್ ಬಿಸಿ ಮಾಡಿದಾಗ ಸ್ನಿಗ್ಧತೆ ಏನಾಗುತ್ತದೆ?"],
  q5: ["Which equals one poise?","एक पॉइज़ किसके बराबर है?","ఒక పాయిజ్ ఎంత?","ஒரு பாய்ஸ் எவ்வளவு?","ಒಂದು ಪಾಯ್ಸ್ ಎಷ್ಟು?"],
  q6: ["What improves tracking on a plain background?","सादी पृष्ठभूमि पर क्या सहायक है?","సాదా నేపథ్యంపై ఏది ఉపయోగకరం?","எளிய பின்னணியில் எது உதவும்?","ಸರಳ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಯಾವುದು ಸಹಕಾರಿ?"],
  q7: ["What does tapping the ball sample?","गेंद छूने पर क्या चुना जाता है?","బంతి తాకితే ఏది ఎంపిక అవుతుంది?","பந்தைத் தொட்டால் எது தேர்வாகும்?","ಚೆಂಡು ಮುಟ್ಟಿದಾಗ ಯಾವುದು ಆಯ್ಕೆಯಾಗುತ್ತದೆ?"],
  q8: ["Which quantity stops changing at terminal velocity after rising from zero?","शून्य से बढ़कर सीमांत वेग पर क्या स्थिर होता है?","సున్నా నుంచి పెరిగి ఏది స్థిరపడుతుంది?","பூச்சியத்திலிருந்து உயர்ந்து எது நிலையாகும்?","ಸೊನ್ನೆಯಿಂದ ಹೆಚ್ಚಾಗಿ ಯಾವುದು ಸ್ಥಿರವಾಗುತ್ತದೆ?"],
  q9: ["What does the slope of the straight part of the distance-time graph give?","दूरी समय ग्राफ के सीधे भाग की ढाल क्या देती है?","దూర కాల గ్రాఫ్ సరళ భాగం వాలు ఏమిస్తుంది?","தொலைவு நேர வரைபட நேர்கோட்டுச் சாய்வு எதைத் தரும்?","ದೂರ ಸಮಯ ನಕ್ಷೆಯ ನೇರ ಭಾಗದ ಇಳಿಜಾರು ಏನು ನೀಡುತ್ತದೆ?"],
  q10: ["Which is the Stokes drag force?","स्टोक्स प्रतिरोध बल कौन सा है?","స్టోక్స్ నిరోధ బలం ఏది?","ஸ்டோக்ஸ் இழுவிசை எது?","ಸ್ಟೋಕ್ಸ್ ಎಳೆತ ಯಾವುದು?"],
  q11: ["Which change helps reduce the Reynolds number?","रेनॉल्ड्स संख्या कैसे घटेगी?","రేనాల్డ్స్ సంఖ్య ఎలా తగ్గుతుంది?","ரெனால்ட்ஸ் எண்ணை எப்படிக் குறைக்கலாம்?","ರೆನಾಲ್ಡ್ಸ್ ಸಂಖ್ಯೆ ಹೇಗೆ ಕಡಿಮೆಯಾಗುತ್ತದೆ?"],
  q12: ["How does a nearby wall affect falling speed?","पास की दीवार से चाल क्या होती है?","గోడ దగ్గర వేగం ఏమవుతుంది?","அருகிலுள்ள சுவரால் வேகம் என்ன ஆகும்?","ಹತ್ತಿರದ ಗೋಡೆಯಿಂದ ವೇಗ ಏನಾಗುತ್ತದೆ?"],
  q13: ["How does wall drag affect the calculated viscosity?","दीवार के प्रतिरोध से गणना की श्यानता कैसे बदलती है?","గోడ నిరోధంతో లెక్కించిన స్నిగ్ధత ఏమవుతుంది?","சுவர் தடையால் கணக்கிட்ட பாகுநிலை என்ன ஆகும்?","ಗೋಡೆಯ ತಡೆಯಿಂದ ಲೆಕ್ಕಿಸಿದ ಸ್ನಿಗ್ಧತೆ ಏನಾಗುತ್ತದೆ?"],
  q14: ["How many drops are needed here at minimum?","कम से कम कितनी बार गिराएँ?","కనీసం ఎన్నిసార్లు వదలాలి?","குறைந்தது எத்தனை முறை விட வேண்டும்?","ಕನಿಷ್ಠ ಎಷ್ಟು ಬಾರಿ ಬಿಡಬೇಕು?"],
  q15: ["Which combines several readings to reduce random error?","यादृच्छिक त्रुटि कम करने के लिए क्या लें?","యాదృచ్ఛిక దోషం తగ్గించేందుకు ఏది తీసుకోవాలి?","சீரற்ற பிழையைக் குறைக்க எதை எடுப்பது?","ಯಾದೃಚ್ಛಿಕ ದೋಷ ಕಡಿಮೆ ಮಾಡಲು ಏನು ತೆಗೆದುಕೊಳ್ಳಬೇಕು?"],
  q16: ["What stuck to one bead can slow it down?","गोली से क्या चिपकने पर चाल घट सकती है?","పూసకు ఏది అంటితే వేగం తగ్గవచ్చు?","மணியில் எது ஒட்டினால் வேகம் குறையும்?","ಮಣಿಗೆ ಏನು ಅಂಟಿದರೆ ವೇಗ ಕಡಿಮೆಯಾಗಬಹುದು?"],
  q17: ["Which measurement varies between beads and is halved for the formula?","हर गोली का कौन सा माप सूत्र में आधा करते हैं?","ఏ కొలతను సూత్రంలో సగం చేస్తారు?","எந்த அளவை வாய்பாட்டில் பாதியாக்க வேண்டும்?","ಸೂತ್ರದಲ್ಲಿ ಯಾವ ಅಳತೆಯನ್ನು ಅರ್ಧ ಮಾಡಬೇಕು?"],
} as const;
type Key = keyof typeof words;
const ui = {
  offline:'Offline. Tracking and the demo work on this phone. A voice may need a downloaded language.',
  missing:'No camera found. Try another phone or use the demo.', busy:'Close other apps using the camera and try again.',
  slowVideo:'The camera is too slow. Close other apps and improve the light. Try again or use the demo.',
  lost:'The ball left the track. Use a bright bead and a plain background. Keep the whole fall in view.',
  graph:'Distance and time', band:'Green marks the steady part. Its slope gives speed', ball:'Ball',
  tableValue:'Table value', diff:'Difference', guide:'Use this as a guide. Temperature and water content affect viscosity. Castor oil values are approximate.',
  further:'Going further', wallNote:'The walls slow the ball. R is the jar radius. This wall correction is separate from your result.',
  saveError:'This run could not be saved. You can still read the result.',
  upper:'Tap the upper ruler mark beside the liquid.', bottom:'Tap the lower ruler mark.',
  separate:'Choose a lower mark farther down the ruler.', colourTap:'Hold the ball beside the jar and tap its centre.',
  brightTap:'Use a brighter colour. Tap the centre of the ball again.', remove:'Move the ball out of view. Start, then drop three balls one at a time.',
  arm:'Start tracking', gap:'Distance between marks', reset:'Set marks again', tracking:'Following the ball. Green shows the steady part.',
  again:'Back to setup', blocked:'Camera unavailable. Allow camera access or try the demo.',
  check:'Before you drop', glass:'Coloured glass', custom:'Enter density',
  material:'Ball material', liquid:'Liquid', honey:'Honey', castor:'Castor oil', glycerine:'Glycerine',
  purity:'Glycerine purity (%)', predict:'Expected speed', ratio:'Jar width ÷ ball diameter',
  invalid:'Check the ranges. The ball must be denser than the liquid.',
  steelTip:'Paint the ball or wrap it in coloured tape. Measure it again afterwards.',
  phone:'Stand the phone upright, level with the jar. Show about 15 cm of liquid. Keep the top 5 cm out of view. Place a ruler beside the jar.',
  noRef:'No table value for these conditions. You can still measure the speed.',
  capture:'Track the ball', ranges:'Ball 1 to 8 mm. Jar 1 to 20 cm. Temperature 10 to 40 °C. Purity 90 to 100%. Ball density 1000 to 20000 kg/m³.',
  title: 'Viscosity', unit: 'Pa s', formula: 'η = 2r²(ρ − σ)g / (9v)',
  demo:'Try the demo', analyse:'Work it out', run:'Drop the balls', change:'Change the demo',
  big:'Use a 6 mm painted steel ball', narrow:'Use a 2.5 cm jar', top:'Time from the surface',
  dim:'Dim the light', oneBubble:'Leave a bubble on the last ball', drops:'Drops',
  simulation:'Set the liquid viscosity and bead size. The camera stays off.', simulated:'Simulated liquid',
  tryMistake:'Try a mistake',
  alt2d:'Jar of liquid from the front. A ball falls past three marks, A, B and C, and the time between them is shown.',
  alt3d:'3D model of the jar with a ball falling past three marks, A, B and C. Drag or use the arrow keys to turn it.',
  orbit:'Drag to turn the jar. Double-tap to reset it.', resetView:'Reset view', speedNow:'Speed now',
  shown:'Equal times A to B and B to C mean the speed is steady. The ball is drawn larger, and the fall plays at twice its speed.',
  steadyFirst:'Its speed settles almost at once, long before mark A.', fromTop:'Timed from the surface, A to B takes longer. The ball is still speeding up.', target:'Set viscosity', bead:'Ball diameter', jarWidth:'Inside diameter of jar',
  size:'mm', cm:'cm', seconds:'s', velocity:'m/s', densityUnit:'kg/m³', degrees:'°C',
};
export type ViscosityKey = Key | keyof typeof ui;
export const keys = Object.keys({...words,...ui}) as ViscosityKey[];
export function viscosityT(k: ViscosityKey, lang: Lang = 'en'): string {
  return k in words ? words[k as Key][{en:0,hi:1,te:2,ta:3,kn:4}[lang]]! : ui[k as keyof typeof ui];
}
export function advice(id:Issue,lang:Lang) { return viscosityT(fixes[id],lang); }
type Option = Key | `=${string}`;
const cards: [Issue|'none',Key,Option,Option,Option,Key][] = [
  ['none','q1','eta','mass','speed','friction'],
  ['none','q2','=B + F','=B − F','=F','forces'],
  ['none','q3','=r²','=r','=r³','square'],
  ['none','q4','down','up','same','warm'],
  ['none','q5','=0.1 Pa s','=1 Pa s','=10 Pa s','units'],
  ['bead_lost','q6','bright','dark','pattern','light'],
  ['bead_lost','q7','hue','mass','temp','colour'],
  ['not_terminal','q8','speed','distance','mass','forces'],
  ['not_terminal','q9','speed','time','distance','slope'],
  ['fast_fall','q10','=6πηrv','=6πηr²v','=6πηr/v','drag'],
  ['fast_fall','q11','small','large','push','slow'],
  ['wall_too_close','q12','down','up','same','wide'],
  ['wall_too_close','q13','up','same','down','wide'],
  ['too_few_beads','q14','=3','=1','=2','repeat'],
  ['too_few_beads','q15','mean','radius','mass','average'],
  ['spread','q16','air','hue','temp','bubble'],
  ['spread','q17','diameter','mass','time','square'],
];
export function viscosityVivaFor(mistake:string, lang:Lang): VivaQuestion[] {
  const pick = (x:Option) => x.startsWith('=') ? x.slice(1) : viscosityT(x as Key,lang);
  return cards.filter(c=>c[0]===mistake).map(([id,q,a,b,c,reason],i)=>{
    const correct = ((i+q.length)%3) as 0|1|2;
    const options:[string,string,string] = [pick(a),pick(b),pick(c)];
    if(correct) [options[0],options[correct]]=[options[correct],options[0]];
    return {id:'viscosity-'+q,lang,mistake:id,question:viscosityT(q,lang),options,correct,reason:viscosityT(reason,lang)};
  });
}
const kit: [Key,Key][] = [['jar','bottle'],['fluid','oil'],['beads','steel'],['gauge','calipers'],['scale','ruler'],['therm','room'],['clock','camera']];
type Report = {eta:number; error:number; speed:number; reynolds:number; mistakes:readonly {id:string}[]};
export const viscosityAgent: AgentHooks<Report> = {
  facts:(r,l)=>[
    {key:'eta', label:viscosityT('eta',l), value:r.eta, unit:'Pa s',digits:3},
    {key:'error', label:viscosityT('error',l), value:r.error, unit:'Pa s',digits:3},
    {key:'speed', label:viscosityT('speed',l), value:r.speed, unit:'m/s',digits:4},
    {key:'re',label:'Re',value:r.reynolds,unit:'',digits:2},
  ],
  nextSteps:(r,l)=>{
    const id=issues.find(k=>k===r.mistakes[0]?.id);
    return [{id:id??'repeat',text:id ? advice(id,l) : viscosityT('repeat',l)}];
  },
  apparatus:l=>kit.map(([name,home])=>({name:viscosityT(name,l),home:viscosityT(home,l)})),
  theory:l=>([['eta','friction','warm'],['speed','forces','lower'],['radius','square','drag'],['jar','wide','drop'],['spread','bubble','repeat']] as const)
    .map(([id,a,b])=>({id,title:viscosityT(id,l),body:viscosityT(a,l)+' '+viscosityT(b,l)})),
};
