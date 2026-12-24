import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useResidence } from '../contexts/ResidenceContext';
import type { Message } from '../data/types';
import { clock, dayKey, dayLabel } from '../utils/dates';
import { Avatar } from './Avatar';

/** Les messages d'un salon, rangés par jour, et de quoi répondre. */
export function Thread({ channel, name, note }: { channel: string; name: string; note?: ReactNode }) {
  const { data, store, run } = useResidence();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const messages = data.messages.filter((m) => m.channel === channel);
  const day = (m?: Message) => m && dayKey(new Date(m.createdAt));

  // Le dernier message reste visible, comme au bas d'une conversation.
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages.length, channel]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy(true);
    const sent = await run(store.sendMessage({ channel, content }));
    setBusy(false);
    if (sent === null) return;
    setDraft('');
    // Sur téléphone, c'est la page qui défile.
    requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView?.({ block: 'nearest' }));
  };

  return (
    <section className="thread" aria-labelledby="salon">
      <header className="thread-head">
        <h2 id="salon">{name}</h2>
        {note && <p className="muted">{note}</p>}
      </header>
      <ol ref={list} tabIndex={0} aria-label={`Messages, ${name}`}>
        {messages.length === 0 && <li className="empty">Personne n’a encore écrit ici.</li>}
        {messages.map((message, i) => {
          const previous = messages[i - 1];
          const newDay = day(previous) !== day(message);
          const follows = !newDay && !message.machine && !previous?.machine && previous?.authorId === message.authorId;
          return (
            <Fragment key={message.id}>
              {newDay && <li className="thread-day">{dayLabel(day(message)!)}</li>}
              <Line message={message} follows={follows} />
            </Fragment>
          );
        })}
      </ol>
      <form className="composer" onSubmit={send}>
        <label className="sr-only" htmlFor="message">Votre message, {name}</label>
        <input id="message" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} autoComplete="off" placeholder="Votre message" />
        <button type="submit" className="button button-main" disabled={busy}>Envoyer</button>
      </form>
    </section>
  );
}

function Line({ message, follows }: { message: Message; follows: boolean }) {
  const { resident } = useResidence();
  const author = resident(message.authorId);
  const time = clock(new Date(message.createdAt));
  // Lancer ou libérer une machine n'est pas une phrase de quelqu'un : une ligne discrète suffit.
  if (message.machine) {
    return <li className="message-log"><span>{message.content}</span> <span className="muted">{author.name}, {time}</span></li>;
  }
  return (
    <li className="message" data-follows={follows || undefined}>
      {!follows && <Avatar resident={author} />}
      <div>
        <p className={follows ? 'sr-only' : undefined}>
          <strong>{author.name}</strong> <span className="muted">{author.room && `chambre ${author.room}, `}{time}</span>
        </p>
        <p>{message.content}</p>
      </div>
    </li>
  );
}
