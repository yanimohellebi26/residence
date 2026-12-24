import { TriangleAlert } from 'lucide-react';
import { AnswerButtons } from '../components/AnswerButtons';
import { names } from '../components/Avatar';
import { EventRow } from '../components/EventRow';
import { Laundry } from '../components/Laundry';
import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';
import { useResidence } from '../contexts/ResidenceContext';
import { IMPORTANT, LAUNDRY } from '../data/channels';
import type { ResidenceEvent } from '../data/types';
import { demoDay, formatDay, hour, since, today, upcoming, weekday } from '../utils/dates';
import { linkTo } from '../utils/router';

const NEXT = 4;
const NOTICES = 4;
const MESSAGES = 3;

export function HomeScreen() {
  const { data } = useResidence();
  const day = demoDay(0);
  const title = `${weekday(day)} ${formatDay(day)}`;
  const events = upcoming(data.events);
  const tonight = events.filter((e) => e.date === today());
  const next = events.filter((e) => e.date !== today()).slice(0, NEXT);

  return (
    <>
      <PageTitle title={title.charAt(0).toUpperCase() + title.slice(1)}>
        <a className="button" {...linkTo('/annonces/nouvelle')}>Publier une annonce</a>
        <a className="button" {...linkTo('/evenements/nouveau')}>Créer un événement</a>
      </PageTitle>

      <Alerts />

      <div className="home">
        <section className="home-tonight" aria-labelledby="aujourdhui">
          <h2 id="aujourdhui">Aujourd’hui</h2>
          {tonight.length === 0 && <p className="empty">Rien de prévu ce soir. <a {...linkTo('/evenements/nouveau')}>Proposer quelque chose</a></p>}
          {tonight.map((event) => <Tonight key={event.id} event={event} />)}
        </section>

        <section className="home-laundry" aria-labelledby="laverie">
          <div className="section-head">
            <h2 id="laverie">Laverie</h2>
            <a {...linkTo('/forum/laverie')}>Signaler un problème</a>
          </div>
          <Laundry />
        </section>

        <section className="home-next" aria-labelledby="prochains">
          <div className="section-head">
            <h2 id="prochains">Prochains événements</h2>
            <a {...linkTo('/evenements')}>Tout voir</a>
          </div>
          {next.length === 0 && <p className="empty">Rien de prévu pour les jours qui viennent.</p>}
          <ul className="rows">{next.map((event) => <EventRow key={event.id} event={event} dated />)}</ul>
        </section>

        <Requests />
        <LatestNotices />
        <LatestMessages />
      </div>
    </>
  );
}

/** Coupures et travaux : les annonces importantes, publiées par les modérateurs. */
function Alerts() {
  const { data, resident } = useResidence();
  return data.notices.filter((n) => n.category === IMPORTANT).map((notice) => (
    <section key={notice.id} className="alert" aria-label="Information importante">
      <TriangleAlert aria-hidden="true" />
      <div>
        <h2>{notice.title}</h2>
        <p>{notice.content}</p>
      </div>
      <p className="alert-by">{resident(notice.authorId).name}, {since(notice.createdAt)}</p>
    </section>
  ));
}

function Tonight({ event }: { event: ResidenceEvent }) {
  const { data, resident } = useResidence();
  const going = event.participants.going.map(resident);
  const poster = !!event.image && LIBRARY[event.image]?.poster;
  return (
    <article className="tonight" data-poster={poster || undefined}>
      {event.image && (
        <a className="tonight-image" {...linkTo(`/evenements/${event.id}`)} tabIndex={-1} aria-hidden="true">
          <Photo name={event.image} sizes="(min-width: 64rem) 22rem, 40vw" eager />
        </a>
      )}
      <div className="tonight-text">
        <p className="tonight-when">{hour(event.time)}{event.location && <span>{event.location}</span>}</p>
        <h3><a {...linkTo(`/evenements/${event.id}`)}>{event.title}</a></h3>
        {event.description && <p className="tonight-about">{event.description}</p>}
        <p className="muted">{going.length ? `${names(going, data.me)} ${going.length > 1 || going[0].id === data.me ? 'viennent' : 'vient'}` : 'Personne pour l’instant'}</p>
        <AnswerButtons event={event} />
      </div>
    </article>
  );
}

function LatestNotices() {
  const { data, resident } = useResidence();
  const notices = data.notices.filter((n) => n.category !== IMPORTANT).slice(0, NOTICES);
  return (
    <section className="home-notices" aria-labelledby="dernieres">
      <div className="section-head">
        <h2 id="dernieres">Annonces</h2>
        <a {...linkTo('/annonces')}>Tout voir</a>
      </div>
      {notices.length === 0 && <p className="empty">Aucune annonce pour l’instant.</p>}
      <ul className="rows">
        {notices.map((notice) => (
          <li key={notice.id} className="notice-row">
            <a {...linkTo('/annonces')}>
              <div>
                <h3>{notice.title}</h3>
                <p className="clip">{notice.content}</p>
                <p className="muted">{notice.category}, {resident(notice.authorId).name}, {since(notice.createdAt)}</p>
              </div>
              {notice.image && <Photo name={notice.image} sizes="6rem" />}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LatestMessages() {
  const { data, resident } = useResidence();
  const messages = data.messages.filter((m) => m.channel !== LAUNDRY).slice(-MESSAGES);
  return (
    <section className="home-messages" aria-labelledby="discussions">
      <div className="section-head">
        <h2 id="discussions">Sur le forum</h2>
        <a {...linkTo('/forum')}>Répondre</a>
      </div>
      {messages.length === 0 && <p className="empty">Personne n’a encore écrit.</p>}
      <ul className="talk">
        {messages.map((message) => (
          <li key={message.id}>
            <p><strong>{resident(message.authorId).name}</strong> <span className="muted">{since(message.createdAt)}</span></p>
            <p>{message.content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pour les modérateurs : les personnes inscrites qui attendent d'être acceptées. */
function Requests() {
  const { data, me, store, run } = useResidence();
  if (!me.isModerator || data.requests.length === 0) return null;
  return (
    <section className="home-requests" aria-labelledby="demandes">
      <h2 id="demandes">Demandes d’accès</h2>
      <ul className="requests">
        {data.requests.map((request) => {
          const name = request.name || 'Une personne inscrite';
          return (
            <li key={request.userId}>
              <p><strong>{name}</strong><span className="muted">{since(request.requestedAt)}</span></p>
              <button type="button" className="button button-small" aria-label={`Accepter ${name}`} onClick={() => run(store.acceptRequest(request.userId), `${name} fait maintenant partie de la résidence.`)}>Accepter</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
