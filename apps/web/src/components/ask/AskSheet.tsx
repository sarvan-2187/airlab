import { useEffect, useId, useRef, useState } from 'react';
import { askAirLab, speak, stopSpeaking } from '@airlab/ai';
import type { AskAction, AskChip, AskContext, AskReply } from '@airlab/ai';
import { askT, modelT, t } from '@airlab/content';
import { Icon } from '../Icon';
import { Mascot } from '../../labCoach/Coach';
import { useVoice } from './useVoice';
import { readLabel } from './readLabel';

type Message = { id: number; from: 'me'; text: string } | { id: number; from: 'airlab'; reply: AskReply };

type Props = {
  open: boolean;
  context: AskContext;
  onClose(): void;
  /** Opens a screen for the student; the app shows Undo. */
  onAction(action: AskAction): void;
};

/** Ask AirLab: a bottom sheet chat. Answers come from the lab rules (packages/ai/src/agent); no model, no server. */
export function AskSheet({ open, context, onClose, onAction }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [speaking, setSpeaking] = useState<number | null>(null);
  /** Answers the phone had no voice for; each shows a note instead. */
  const [silent, setSilent] = useState<ReadonlySet<number>>(new Set());
  const titleId = useId();
  const inputId = useId();
  const voice = useVoice(context.lang, (text) => ask(text));

  function close() {
    voice.cancel();
    hush();
    onClose();
  }

  function hush() {
    stopSpeaking();
    setSpeaking(null);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open && typeof d.showModal === 'function') d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    list.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  function ask(input: string | AskChip) {
    const text = typeof input === 'string' ? input.trim() : input.label;
    if (!text) return;
    const reply = askAirLab(input, context);
    setMessages((m) => [...m, { id: nextId.current++, from: 'me', text }, { id: nextId.current++, from: 'airlab', reply }]);
    setDraft('');
    if (reply.navigate) onAction(reply.navigate);
  }

  /** Read aloud and Stop. Nothing plays until the student taps; a new tap stops the line before it. */
  async function listen(id: number, reply: AskReply) {
    if (speaking === id) return hush();
    setSpeaking(id);
    const spoke = await speak(reply.speech.text, reply.speech.lang);
    if (!spoke) setSilent((s) => new Set(s).add(id));
    setSpeaking((now) => (now === id ? null : now));
  }

  const last = [...messages].reverse().find((m) => m.from === 'airlab');
  const chips = last?.from === 'airlab' ? last.reply.chips : askAirLab('', context).chips;

  return (
    <dialog ref={ref} className="ask-sheet" aria-labelledby={titleId} onCancel={close} onClose={close}>
      <header className="ask-head">
        <Mascot size={36} className="ask-mascot" />
        <h2 id={titleId}>{askT('ask.title')}</h2>
        <span className="ask-tier">{askT('ask.source')}</span>
        {messages.length > 0 && (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              hush();
              setMessages([]);
            }}
          >
            {askT('ask.clear')}
          </button>
        )}
        <button type="button" className="round ask-close" onClick={close} aria-label={askT('ask.close')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div className="ask-list" ref={list} aria-live="polite">
        {messages.length === 0 && (
          <div className="ask-hello">
            <Mascot size={64} />
            <p className="ask-intro">{askT('ask.intro')}</p>
          </div>
        )}
        {messages.map((m) =>
          m.from === 'me' ? (
            <p key={m.id} className="ask-me">
              {m.text}
            </p>
          ) : (
            <article key={m.id} className="ask-reply">
              <p className="ask-text">{m.reply.text}</p>
              {m.reply.lines.length > 0 && (
                <ul className="ask-lines">
                  {m.reply.lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
              {silent.has(m.id) && (
                <p className="ask-voice-note" role="status">
                  {askT('ask.noVoice', { lang: t(`lang.${m.reply.speech.lang}`) })}
                </p>
              )}
              {m.reply.local && (
                <p className="ask-local" lang={context.lang}>
                  <span>{askT('ask.local')}</span>
                  {m.reply.local}
                </p>
              )}
              <div className="ask-tools">
                <button type="button" className="listen" onClick={() => void listen(m.id, m.reply)}>
                  <Icon name="speaker" className="" />
                  {speaking === m.id ? askT('ask.stop') : readLabel(m.reply, context.lang)}
                </button>
                {m.reply.actions.map((a) => (
                  <button key={a.kind} type="button" className="btn btn-secondary ask-action" onClick={() => onAction(a)}>
                    {a.label}
                  </button>
                ))}
              </div>
            </article>
          ),
        )}
      </div>

      <div className="ask-chips" role="group" aria-label={askT('ask.help')}>
        {chips.map((c) => (
          <button key={`${c.intent}-${c.topic ?? ''}`} type="button" className="ask-chip" onClick={() => ask(c)}>
            {c.label}
          </button>
        ))}
      </div>

      {voice.state === 'offer' && (
        <section className="ask-voice" aria-labelledby={`${titleId}-voice`}>
          <h3 id={`${titleId}-voice`}>{modelT('voice.offerTitle')}</h3>
          <p>{modelT('voice.offerBody')}</p>
          <div className="ask-voice-actions">
            <button type="button" className="btn btn-primary" onClick={() => void voice.accept()}>
              {modelT('voice.offerYes')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={voice.decline}>
              {modelT('voice.offerNo')}
            </button>
          </div>
        </section>
      )}

      {voice.status && (
        <p className="ask-voice-note" role="status" data-state={voice.state}>
          {voice.state === 'listening' && <span className="ask-rec" aria-hidden="true" />}
          {voice.status}
        </p>
      )}

      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <label htmlFor={inputId} className="visually-hidden">
          {askT('ask.placeholder')}
        </label>
        <input
          id={inputId}
          className="input ask-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={askT('ask.placeholder')}
          autoComplete="off"
          enterKeyHint="send"
        />
        {voice.supported && (
          <button
            type="button"
            className="round ask-mic"
            onClick={() => void voice.press()}
            disabled={voice.state === 'loading' || voice.state === 'working'}
            aria-pressed={voice.state === 'listening'}
            aria-label={voice.state === 'listening' ? modelT('voice.stop') : modelT('voice.button')}
          >
            {voice.state === 'listening' ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            )}
          </button>
        )}
        <button type="submit" className="btn btn-primary ask-send" disabled={!draft.trim()}>
          {askT('ask.send')}
        </button>
      </form>
    </dialog>
  );
}
