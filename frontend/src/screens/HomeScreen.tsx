import { KeyRound } from 'lucide-react';
import { AnswerButtons } from '../components/AnswerButtons';
import { upcoming } from '../components/Building';
import { Doors } from '../components/Door';
import { RoomHeader } from '../components/RoomHeader';
import { useResidence } from '../contexts/ResidenceContext';
import { IMPORTANT } from '../data/channels';
import { demoDay, formatDay, since, weekday, when } from '../utils/dates';
import { linkTo } from '../utils/router';

export function HomeScreen() {
  const { data, me, resident, store, run } = useResidence();
  const day = demoDay(0);
  const title = `${weekday(day)} ${formatDay(day)}`;
  const urgent = data.notices.find((n) => n.category === IMPORTANT);
  const events = upcoming(data.events).slice(0, 2);

  return (
    <>
      <RoomHeader
        room="accueil"
        title={title.charAt(0).toUpperCase() + title.slice(1)}
        place={`Bonjour ${me.name.split(' ')[0]}. Entrez dans une pièce, ou répondez d’ici.`}
      />

      {urgent && (
        <section className="plate" aria-labelledby="urgent">
          <h2 id="urgent">{urgent.title}</h2>
          <p>{urgent.content}</p>
          <p className="meta">{resident(urgent.authorId).name}, {since(urgent.createdAt)}</p>
        </section>
      )}

      <section aria-labelledby="prochains">
        <h2 id="prochains">Prochains événements</h2>
        {events.length === 0 && <p>Rien de prévu. La semaine est à vous.</p>}
        <ul className="agenda">
          {events.map((event) => (
            <li key={event.id}>
              <p className="agenda-when">{when(event)}</p>
              <h3><a {...linkTo(`/evenements/${event.id}`)}>{event.title}</a></h3>
              <Doors residents={event.participants.going.map(resident)} max={6} />
              <AnswerButtons event={event} />
            </li>
          ))}
        </ul>
        <p className="pair">
          <a className="button" {...linkTo('/evenements/nouveau')}>Créer un événement</a>
          <a className="button button-quiet" {...linkTo('/annonces/nouvelle')}>Publier une annonce</a>
        </p>
      </section>

      {me.isModerator && data.requests.length > 0 && (
        <section aria-labelledby="cles">
          <h2 id="cles">Clés à remettre</h2>
          <ul className="requests">
            {data.requests.map((request) => {
              const name = request.name || 'Une personne inscrite';
              return (
                <li key={request.userId}>
                  <p><strong>{name}</strong> demande à rejoindre la résidence, {since(request.requestedAt)}.</p>
                  <button
                    type="button"
                    className="button button-quiet"
                    onClick={() => run(store.acceptRequest(request.userId), `${name} a sa clé et sa boîte aux lettres.`)}
                  >
                    <KeyRound aria-hidden="true" /> Remettre la clé
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
