import { ArrowLeft, Clock, MapPin } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { AnswerButtons } from '../components/AnswerButtons';
import { Avatar } from '../components/Avatar';
import { EventRow } from '../components/EventRow';
import { focusFirstError, readForm, SelectField, TextArea, TextField } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';
import { useResidence } from '../contexts/ResidenceContext';
import { EVENT_CATEGORIES } from '../data/channels';
import type { Resident, ResidenceEvent } from '../data/types';
import { dayKey, dayLabel, demoDay, hour, today, upcoming, weekday } from '../utils/dates';
import { address } from '../utils/floors';
import { linkTo, navigate } from '../utils/router';

const NEW = 'nouveau';
const DAYS = 14;

export function EventsScreen({ detail }: { detail: string }) {
  const { data } = useResidence();
  const [day, setDay] = useState<string | null>(null);
  const next = upcoming(data.events);
  const past = data.events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));
  const shown = day ? next.filter((e) => e.date === day) : next;
  const open = data.events.find((e) => e.id === detail);
  const creating = detail === NEW;
  // Sur grand écran, le panneau de droite montre toujours quelque chose.
  const beside = open ?? shown[0] ?? next[0];
  const current = creating ? undefined : beside?.id;

  return (
    <div className="events" data-open={creating || open ? true : undefined}>
      <div className="events-list">
        <PageTitle title="Événements">
          {!creating && <a className="button" {...linkTo('/evenements/nouveau')}>Créer un événement</a>}
        </PageTitle>
        <DayStrip events={next} day={day} onPick={setDay} />

        {day && (
          <p className="picked">
            <strong>{dayLabel(day)}</strong>
            <button type="button" className="text-button" onClick={() => setDay(null)}>Voir tous les jours</button>
          </p>
        )}
        {shown.length === 0 && (
          <p className="empty">
            {day ? 'Aucun événement prévu pour cette date.' : 'Aucun événement à venir.'} <a {...linkTo('/evenements/nouveau')}>En proposer un</a>
          </p>
        )}
        {[...new Set(shown.map((e) => e.date))].map((date) => (
          <section key={date} className="event-day" aria-label={dayLabel(date)}>
            {!day && <h2>{dayLabel(date)}</h2>}
            <ul className="rows">
              {shown.filter((e) => e.date === date).map((event) => <EventRow key={event.id} event={event} current={event.id === current} />)}
            </ul>
          </section>
        ))}
        {!day && past.length > 0 && (
          <details className="past">
            <summary>Événements passés ({past.length})</summary>
            <ul className="rows">{past.map((event) => <EventRow key={event.id} event={event} dated current={event.id === current} />)}</ul>
          </details>
        )}
      </div>

      <div className="events-detail">
        {creating ? <EventForm key={day} day={day} /> : beside && <EventDetail key={beside.id} event={beside} chosen={beside === open} />}
      </div>
    </div>
  );
}

/** Les quatorze prochains jours ; un point signale un événement. */
function DayStrip({ events, day, onPick }: { events: ResidenceEvent[]; day: string | null; onPick: (day: string | null) => void }) {
  const days = Array.from({ length: DAYS }, (_, i) => demoDay(i));
  return (
    <div className="days" role="group" aria-label="Choisir un jour">
      {days.map((date) => {
        const key = dayKey(date);
        const count = events.filter((e) => e.date === key).length;
        const label = `${dayLabel(key)}, ${count === 0 ? 'rien de prévu' : count === 1 ? '1 événement' : `${count} événements`}`;
        return (
          <button key={key} type="button" aria-pressed={day === key} aria-label={label} data-busy={count > 0 || undefined} onClick={() => onPick(day === key ? null : key)}>
            <span>{weekday(date, 'short')}</span>
            <strong>{date.getDate()}</strong>
          </button>
        );
      })}
    </div>
  );
}

function EventDetail({ event, chosen }: { event: ResidenceEvent; chosen: boolean }) {
  const { resident } = useResidence();
  const author = resident(event.authorId);
  const going = event.participants.going.map(resident);
  const maybe = event.participants.maybe.map(resident);
  const over = event.date < today();
  const poster = !!event.image && LIBRARY[event.image]?.poster;
  return (
    <article className="event" data-poster={poster || undefined} aria-labelledby="event-title">
      {chosen && <a className="back" {...linkTo('/evenements')}><ArrowLeft aria-hidden="true" /> Tous les événements</a>}
      {event.image && <div className="event-image"><Photo name={event.image} described sizes={poster ? '(min-width: 64rem) 17rem, 60vw' : '(min-width: 64rem) 44rem, 100vw'} eager /></div>}
      <div className="event-main">
        <h2 id="event-title">{event.title}</h2>
        <ul className="facts">
          <li><Clock aria-hidden="true" /> {dayLabel(event.date)}{event.time && `, ${hour(event.time)}`}</li>
          {event.location && <li><MapPin aria-hidden="true" /> {event.location}</li>}
        </ul>
        {!over && <AnswerButtons event={event} />}
        <div className="event-about">
          {event.description && <p>{event.description}</p>}
          <p className="muted">Organisé par {author.name}{address(author) && `, ${address(author).toLowerCase()}`}</p>
        </div>
      </div>
      <section className="event-people">
        <h3>{over ? 'Y étaient' : 'Viennent'} ({going.length})</h3>
        {going.length ? <People residents={going} /> : <p className="muted">Personne pour l’instant.</p>}
        {!over && maybe.length > 0 && <><h3>Peut-être ({maybe.length})</h3><People residents={maybe} /></>}
      </section>
    </article>
  );
}

function People({ residents }: { residents: Resident[] }) {
  const { data } = useResidence();
  return (
    <ul className="people">
      {residents.map((r) => (
        <li key={r.id}>
          <Avatar resident={r} />
          <span>{r.name}{r.id === data.me && ' (vous)'}{r.room && <span className="muted">Chambre {r.room}</span>}</span>
        </li>
      ))}
    </ul>
  );
}

function EventForm({ day }: { day: string | null }) {
  const { store, run } = useResidence();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const read = readForm(form);
    const found: Record<string, string> = {};
    if (!read('title')) found.title = 'Donnez un titre à l’événement.';
    if (!read('date')) found.date = 'Choisissez un jour.';
    else if (read('date') < today()) found.date = 'Ce jour est déjà passé.';
    setErrors(found);
    if (Object.keys(found).length) return focusFirstError(form);

    setBusy(true);
    const id = await run(store.createEvent({
      title: read('title'), date: read('date'), time: read('time'), category: read('category'),
      location: read('location'), description: read('description'),
    }), 'Événement créé.');
    setBusy(false);
    if (id !== null) navigate(id ? `/evenements/${id}` : '/evenements');
  };

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="nouvel-evenement">
      <h2 id="nouvel-evenement">Créer un événement</h2>
      <TextField label="Titre" name="title" maxLength={120} error={errors.title} />
      <div className="field-row">
        <TextField label="Jour" name="date" type="date" min={today()} defaultValue={day ?? ''} error={errors.date} />
        <TextField label="Heure" name="time" type="time" defaultValue="20:00" />
      </div>
      <div className="field-row">
        <TextField label="Lieu" name="location" maxLength={120} defaultValue="Salon commun" />
        <SelectField label="Catégorie" name="category" options={EVENT_CATEGORIES} />
      </div>
      <TextArea label="Description" name="description" maxLength={2000} />
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Créer l’événement</button>
        <a className="button button-quiet" {...linkTo('/evenements')}>Annuler</a>
      </p>
    </form>
  );
}
