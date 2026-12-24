import { useState, type FormEvent } from 'react';
import { AnswerButtons } from '../components/AnswerButtons';
import { upcoming } from '../components/Building';
import { Door, Doors } from '../components/Door';
import { focusFirstError, readForm, SelectField, TextArea, TextField } from '../components/Field';
import { eventPicture, Picture } from '../components/pictures';
import { RoomHeader } from '../components/RoomHeader';
import { LoungeScene } from '../components/scenes';
import { useResidence } from '../contexts/ResidenceContext';
import { EVENT_CATEGORIES } from '../data/channels';
import type { ResidenceEvent } from '../data/types';
import { dayKey, dayLabel, demoDay, today, weekday, when } from '../utils/dates';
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
  const beside = open ?? shown[0];

  return (
    <>
      <RoomHeader room="evenements" title="Événements" place="Dans le salon commun, au 1er étage" scene={<LoungeScene />}>
        {!creating && <a className="button button-ink" {...linkTo('/evenements/nouveau')}>Créer un événement</a>}
      </RoomHeader>

      <DayStrip events={next} day={day} onPick={setDay} />

      <div className="split" data-open={creating || open ? true : undefined}>
        <section className="split-list" aria-labelledby="liste">
          <h2 id="liste">{day ? dayLabel(day) : 'À venir'}</h2>
          {shown.length === 0 && (
            <p className="empty">
              Aucun événement prévu pour cette date. <a {...linkTo('/evenements/nouveau')}>Proposer quelque chose</a>
            </p>
          )}
          <EventList events={shown} current={creating ? undefined : beside?.id} />
          {!day && past.length > 0 && (
            <details className="past">
              <summary>Événements passés ({past.length})</summary>
              <EventList events={past} current={open?.id} />
            </details>
          )}
        </section>

        <div className="split-detail">
          {creating ? <EventForm key={day} day={day} /> : beside && <EventDetail event={beside} chosen={beside === open} />}
        </div>
      </div>
    </>
  );
}

/** Les quatorze prochains jours ; un point allumé signale un événement. */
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

function EventList({ events, current }: { events: ResidenceEvent[]; current?: string }) {
  const { data } = useResidence();
  return (
    <ul className="event-list">
      {events.map((event) => (
        <li key={event.id}>
          <a {...linkTo(`/evenements/${event.id}`)} aria-current={event.id === current ? 'true' : undefined}>
            <Picture name={eventPicture(event.category)} />
            <span className="event-line">
              <strong>{event.title}</strong>
              <span>{when(event)}{event.location && `, ${event.location.charAt(0).toLowerCase()}${event.location.slice(1)}`}</span>
              <span className="event-count">
                {event.participants.going.length} {event.participants.going.length > 1 ? 'voisins' : 'voisin'}
                {event.participants.going.includes(data.me) && ', dont vous'}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function EventDetail({ event, chosen }: { event: ResidenceEvent; chosen: boolean }) {
  const { resident } = useResidence();
  const author = resident(event.authorId);
  const going = event.participants.going.map(resident);
  const maybe = event.participants.maybe.map(resident);
  const over = event.date < today();
  return (
    <article className="event" aria-labelledby="event-title">
      {chosen && <a className="back" {...linkTo('/evenements')}>Tous les événements</a>}
      <div className="event-picture"><Picture name={eventPicture(event.category)} /></div>
      <h2 id="event-title">{event.title}</h2>
      <p className="event-when">{when(event)}{event.location && <><br />{event.location}</>}</p>
      {!over && <AnswerButtons event={event} />}
      {event.description && <p>{event.description}</p>}
      <p className="person">
        <Door resident={author} />
        <span>Organisé par {author.name}<br /><span className="meta">{address(author)}</span></span>
      </p>
      <dl className="who">
        <dt>{over ? 'Y étaient' : 'Viennent'} ({going.length})</dt>
        <dd>{going.length ? <Doors residents={going} /> : 'Personne pour l’instant.'}</dd>
        {!over && maybe.length > 0 && <><dt>Peut-être ({maybe.length})</dt><dd><Doors residents={maybe} /></dd></>}
      </dl>
    </article>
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
    }), 'Événement créé. Vous êtes sur la liste.');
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
        <SelectField label="Genre" name="category" options={EVENT_CATEGORIES} />
      </div>
      <TextArea label="Ce qu’il faut savoir" name="description" maxLength={2000} />
      <p className="pair">
        <button type="submit" className="button" disabled={busy}>Créer l’événement</button>
        <a className="button button-quiet" {...linkTo('/evenements')}>Annuler</a>
      </p>
    </form>
  );
}
