import { useEffect, useId, useRef, useState } from 'react';
import { askAirLab, speak } from '@airlab/ai';
import type { AskAction, AskChip, AskContext, AskReply } from '@airlab/ai';
import { askT, t } from '@airlab/content';
import { Icon } from '../Icon';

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
  const titleId = useId();
  const inputId = useId();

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

  async function listen(id: number, reply: AskReply) {
    setSpeaking(id);
    await speak(reply.speech.text, reply.speech.lang);
    setSpeaking(null);
  }

  const last = [...messages].reverse().find((m) => m.from === 'airlab');
  const chips = last?.from === 'airlab' ? last.reply.chips : askAirLab('', context).chips;

  return (
    <dialog ref={ref} className="ask-sheet" aria-labelledby={titleId} onCancel={onClose} onClose={onClose}>
      <header className="ask-head">
        <h2 id={titleId}>{askT('ask.title')}</h2>
        <span className="ask-tier">{askT('ask.source')}</span>
        {messages.length > 0 && (
          <button type="button" className="link-btn" onClick={() => setMessages([])}>
            {askT('ask.clear')}
          </button>
        )}
        <button type="button" className="round ask-close" onClick={onClose} aria-label={askT('ask.close')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <div className="ask-list" ref={list} aria-live="polite">
        {messages.length === 0 && <p className="ask-intro">{askT('ask.intro')}</p>}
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
              {m.reply.local && (
                <p className="ask-local" lang={context.lang}>
                  <span>{askT('ask.local')}</span>
                  {m.reply.local}
                </p>
              )}
              <div className="ask-tools">
                <button type="button" className="listen" onClick={() => void listen(m.id, m.reply)} disabled={speaking !== null} aria-busy={speaking === m.id}>
                  <Icon name="speaker" className="" />
                  {t('viva.speak')}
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
        <button type="submit" className="btn btn-primary ask-send" disabled={!draft.trim()}>
          {askT('ask.send')}
        </button>
      </form>
    </dialog>
  );
}
