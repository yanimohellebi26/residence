import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Door } from '../components/Door';
import { RoomHeader } from '../components/RoomHeader';
import { LandingScene, LaundryScene } from '../components/scenes';
import { useResidence } from '../contexts/ResidenceContext';
import { CHANNELS } from '../data/channels';
import { since } from '../utils/dates';
import { address } from '../utils/floors';
import { linkTo } from '../utils/router';

export function ForumScreen({ channel }: { channel: string }) {
  const { data, resident, store, run } = useResidence();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const thread = useRef<HTMLOListElement>(null);
  const current = CHANNELS.find((c) => c.id === channel) ?? CHANNELS.find((c) => c.id === 'general')!;
  const messages = data.messages.filter((m) => m.channel === current.id);
  const laundry = current.id === 'laverie';

  // Le dernier message reste visible, comme au bas d'une conversation.
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages.length, current.id]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy(true);
    const sent = await run(store.sendMessage({ channel: current.id, content }));
    setBusy(false);
    if (sent !== null) setDraft('');
  };

  return (
    <>
      <RoomHeader
        room={laundry ? 'laverie' : 'forum'}
        title="Forum"
        place={laundry ? 'Dans la laverie, au sous-sol' : 'Sur les paliers, un salon par étage'}
        scene={laundry ? <LaundryScene /> : <LandingScene />}
      />

      <div className="forum">
        <ul className="lift" aria-label="Salons">
          {CHANNELS.map((c) => {
            const last = data.messages.filter((m) => m.channel === c.id).at(-1);
            return (
              <li key={c.id}>
                <a {...linkTo(`/forum/${c.id}`)} aria-label={c.name} aria-current={c.id === current.id ? 'true' : undefined}>
                  <span className="lift-button" aria-hidden="true">{c.button}</span>
                  <span className="lift-name">{c.name}<span className="lift-last">{last?.content ?? 'Aucun message'}</span></span>
                </a>
              </li>
            );
          })}
        </ul>

        <section className="thread" aria-labelledby="salon">
          <h2 id="salon">{current.name}</h2>
          <ol ref={thread} tabIndex={0} aria-label={`Messages, ${current.name}`}>
            {messages.length === 0 && <li className="empty">Personne n’a encore écrit ici.</li>}
            {messages.map((message) => {
              const author = resident(message.authorId);
              return (
                <li key={message.id} data-mine={message.authorId === data.me || undefined}>
                  <Door resident={author} />
                  <div>
                    <p className="message-head"><strong>{author.name}</strong> <span className="meta">{address(author)}, {since(message.createdAt)}</span></p>
                    <p className="message-text">{message.content}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <form className="composer" onSubmit={send}>
            <label className="sr-only" htmlFor="message">Votre message, {current.name}</label>
            <input id="message" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} autoComplete="off" placeholder="Écrire aux voisins" />
            <button type="submit" className="button" disabled={busy}>Envoyer</button>
          </form>
        </section>
      </div>
    </>
  );
}
