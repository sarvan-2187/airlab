import { useCallback, useEffect, useState } from 'react';
import { allVoices, chooseVoice, labelVoice, previewVoice, speak, stopSpeaking, voiceLabels, voiceSex } from '@airlab/ai';
import type { VoiceInfo } from '@airlab/ai';
import { coachLine, modelT, professorName, professorVoice, t } from '@airlab/content';
import type { VoiceSex } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { LANGS } from '../state/settings';

const base = (tag: string) => tag.replace('_', '-').toLowerCase().split('-')[0];

/**
 * Settings card: which voice each professor gets on this phone, and a list to
 * play every stored voice and mark it male or female. Phones never say a
 * voice's sex, so these marks are how Arjun and Kathir get a male voice.
 */
export function ProfessorVoices() {
  const [voices, setVoices] = useState<VoiceInfo[] | null>(null);
  const [labels, setLabels] = useState(voiceLabels);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    void allVoices().then((v) => {
      if (live) setVoices(v.filter((x) => x.local));
    });
    return () => {
      live = false;
      stopSpeaking();
    };
  }, []);

  const mark = useCallback((name: string, sex: VoiceSex | null) => {
    labelVoice(name, sex);
    setLabels(voiceLabels());
    setCopied(false);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(labels, null, 2));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="scard set-list prof-voices" aria-labelledby="set-voices">
      <h2 id="set-voices" className="section-title">
        {modelT('voices.title')}
      </h2>
      <p className="text-muted">{modelT('voices.hint')}</p>
      {voices === null ? (
        <p role="status">{modelT('voices.loading')}</p>
      ) : (
        LANGS.map((lang) => <ProfessorRow key={lang} lang={lang} voices={voices} labels={labels} onMark={mark} />)
      )}
      {voices !== null && Object.keys(labels).length > 0 && (
        <div className="set-row">
          <button type="button" className="btn btn-secondary" onClick={() => void copy()}>
            {modelT('voices.copy')}
          </button>
          {copied && <small role="status">{modelT('voices.copied')}</small>}
        </div>
      )}
    </section>
  );
}

type RowProps = {
  lang: Lang;
  voices: VoiceInfo[];
  labels: Record<string, VoiceSex>;
  onMark(name: string, sex: VoiceSex | null): void;
};

function ProfessorRow({ lang, voices, labels, onMark }: RowProps) {
  const prof = professorName(lang);
  const pick = chooseVoice(voices, lang, professorVoice(lang), labels);
  const mine = voices.filter((v) => base(v.lang) === lang);
  const sample = coachLine('ready', lang);
  const langName = t(`lang.${lang}`, lang);

  return (
    <div className="prof-voice">
      <div className="set-row">
        <span>
          <strong>
            {prof} <span lang={lang}>({langName})</span>
          </strong>
          <small className="set-hint text-muted">
            {!pick
              ? modelT('voices.none', { lang: langName })
              : pick.sex
                ? modelT('voices.uses', { prof, voice: pick.voice.name, sex: modelT(`voices.sex.${pick.sex}`) })
                : modelT('voices.usesUnknown', { prof, voice: pick.voice.name })}
            {pick && pick.pitch < 1 ? ` ${modelT('voices.deeper')}` : ''}
          </small>
        </span>
        {pick && (
          <button type="button" className="btn btn-secondary" onClick={() => void speak(sample, lang)}>
            {modelT('voices.playProf', { prof })}
          </button>
        )}
      </div>
      {mine.length > 0 && (
        <details>
          <summary>{modelT('voices.mark')}</summary>
          <ul className="voice-list">
            {mine.map((v) => {
              const sex = voiceSex(v.name, labels);
              const group = `${v.name} ${v.lang}`;
              return (
                <li key={group}>
                  <span className="voice-name">{v.name}</span>
                  <button type="button" className="link-btn" onClick={() => void previewVoice(sample, v.name)} aria-label={`${modelT('voices.play')} ${v.name}`}>
                    {modelT('voices.play')}
                  </button>
                  <div className="seg seg-paper" role="group" aria-label={v.name}>
                    {(['male', 'female'] as const).map((s) => (
                      <button key={s} type="button" aria-pressed={sex === s} onClick={() => onMark(v.name, s)}>
                        {modelT(`voices.${s}`)}
                      </button>
                    ))}
                    <button type="button" aria-pressed={sex === undefined} onClick={() => onMark(v.name, null)}>
                      {modelT('voices.unsure')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </div>
  );
}
