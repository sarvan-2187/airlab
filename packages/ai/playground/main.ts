import type { LlmInference } from '@mediapipe/tasks-genai';
import type { Lang } from '@airlab/contracts';
import { detectTier, speak } from '../src/index';
import { clearTierCache } from '../src/detectTier';
import { isCached, loadLlm, measureSpeed, modelUrl, setModelUrl, type ModelId } from '../src/models';
import { listVoices, pickVoice, VOICE_LANG } from '../src/speech';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const out = $<HTMLPreElement>('#out');
const status = $<HTMLParagraphElement>('#status');
const NAMES: Record<ModelId, string> = { mini: 'Gemma 3 270M', lite: 'Gemma 3 1B', full: 'Gemma 4 E2B' };
const LANG_NAMES: Record<Lang, string> = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil', kn: 'Kannada' };
// Dev test lines only, not app copy (that lives in packages/content).
const SAY: Record<Lang, string> = {
  en: 'Release the bob below ten degrees.',
  hi: 'बॉब को दस डिग्री से कम पर छोड़ें।',
  te: 'బాబ్‌ను పది డిగ్రీల కంటే తక్కువ కోణంలో వదలండి.',
  ta: 'பாபைப் பத்து டிகிரிக்குக் குறைவான கோணத்தில் விடுங்கள்.',
  kn: 'ಗುಂಡನ್ನು ಹತ್ತು ಡಿಗ್ರಿಗಿಂತ ಕಡಿಮೆ ಕೋನದಿಂದ ಬಿಡಿ.',
};
const CRASH_KEY = 'airlab.playground.loading';

let llm: LlmInference | undefined;
let loadedName = '';

function log(line: string): void {
  out.textContent += `${line}\n`;
}

const err = (e: unknown) => (e instanceof Error ? e.message : String(e));
const mb = (bytes: number) => (bytes / 1e6).toFixed(0);

// A tab killed for memory reloads with the marker still set.
const crashed = localStorage.getItem(CRASH_KEY);
if (crashed) {
  log(`- ${crashed}: tab did NOT survive loading (page reloaded mid-load)`);
  localStorage.removeItem(CRASH_KEY);
}

void (async () => {
  const nav = navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> }; deviceMemory?: number };
  const adapter = await nav.gpu?.requestAdapter().catch(() => null);
  const info = [
    `Secure context: ${window.isSecureContext}`,
    `WebGPU: ${nav.gpu ? (adapter ? 'adapter found' : 'no adapter') : 'missing'}`,
    `deviceMemory: ${nav.deviceMemory ?? 'not reported'} GB`,
    `User agent: ${navigator.userAgent}`,
  ];
  $('#device').textContent = info.join('\n');
  log(info.map((l) => `- ${l}`).join('\n'));
})();

$('#tier').addEventListener('click', async () => {
  log('Checking tier (loads Lite for the speed test)…');
  const r = await detectTier();
  log(`- Tier: ${r.tier} (${r.reason})`);
});

$('#tier-clear').addEventListener('click', () => {
  clearTierCache();
  log('Saved tier forgotten.');
});

for (const id of ['mini', 'lite', 'full'] as const) {
  const input = $<HTMLInputElement>(`#url-${id}`);
  input.value = modelUrl(id);
  input.addEventListener('change', () => setModelUrl(id, input.value.trim()));

  $(`#load-${id}`).addEventListener('click', async () => {
    const url = input.value.trim();
    setModelUrl(id, url);
    const cached = await isCached(url);
    if (id === 'full' && !cached && !confirm('Download about 2 GB for Gemma 4 E2B?')) return;
    unload();
    const label = NAMES[id];
    status.textContent = `Loading ${label}…`;
    localStorage.setItem(CRASH_KEY, label);
    const start = performance.now();
    try {
      llm = await loadLlm(url, (got, total) => {
        status.textContent = `Downloading ${label}: ${mb(got)}${total ? ` of ${mb(total)}` : ''} MB`;
      });
      loadedName = label;
      const s = ((performance.now() - start) / 1000).toFixed(1);
      status.textContent = `${label} loaded.`;
      log(`- ${label}: loaded in ${s} s (${cached ? 'from cache' : 'download included'}), tab survived`);
    } catch (e) {
      status.textContent = `${label} failed to load.`;
      log(`- ${label}: load failed: ${err(e)}`);
    } finally {
      localStorage.removeItem(CRASH_KEY);
    }
  });
}

function unload(): void {
  llm?.close();
  llm = undefined;
  status.textContent = 'No model loaded.';
}
$('#unload').addEventListener('click', unload);

$<HTMLTextAreaElement>('#prompt').value =
  'A Class 11 student released a pendulum at 45 degrees. String length 1.00 m, period 2.09 s, ' +
  'measured g 9.07 m/s², corrected g 9.81 m/s². In two short sentences, explain in plain words ' +
  'why the wide release made g come out low. Do not add any new numbers.';

$('#generate').addEventListener('click', async () => {
  if (!llm) return log('Load a model first.');
  const lang = $<HTMLSelectElement>('#lang').value as Lang;
  const prompt = `${$<HTMLTextAreaElement>('#prompt').value}\nAnswer in ${LANG_NAMES[lang]}.`;
  const answer = $<HTMLPreElement>('#answer');
  answer.textContent = 'Generating…';
  try {
    const r = await measureSpeed(llm, prompt, 60_000);
    answer.textContent = r.text;
    log(
      `- ${loadedName}, ${LANG_NAMES[lang]}: first token ${r.firstTokenMs.toFixed(0)} ms, ` +
        `${r.tokensPerSec.toFixed(1)} tok/s, ${r.tokens} tokens\n  > ${r.text.replace(/\n+/g, ' ')}`,
    );
  } catch (e) {
    answer.textContent = '';
    log(`- ${loadedName}, ${LANG_NAMES[lang]}: generate failed: ${err(e)}`);
  }
});

$('#voices').addEventListener('click', async () => {
  const voices = await listVoices();
  log(`Voices (${voices.length}):`);
  for (const v of voices) log(`  ${v.lang}  ${v.name}${v.localService ? ' (offline)' : ''}`);
  for (const lang of Object.keys(VOICE_LANG) as Lang[]) {
    const v = pickVoice(voices, lang);
    log(`- ${VOICE_LANG[lang]}: ${v ? `${v.name} (${v.lang})` : 'NO VOICE'}`);
  }
});

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-say]')) {
  btn.addEventListener('click', async () => {
    const lang = btn.dataset.say as Lang;
    const spoke = await speak(SAY[lang], lang);
    log(`- speak ${VOICE_LANG[lang]}: ${spoke ? 'spoke' : 'no voice, text shown instead'}`);
  });
}

$('#copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(out.textContent ?? '');
  log('(log copied)');
});
