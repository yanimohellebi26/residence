import { useResidence } from '../contexts/ResidenceContext';
import type { ResidenceEvent } from '../data/types';
import { hour, parseDay, weekday } from '../utils/dates';
import { linkTo } from '../utils/router';
import { names } from './Avatar';
import { Photo } from './Photo';

/** Un événement dans une liste. `dated` montre le jour, inutile quand la liste est déjà rangée par jour. */
export function EventRow({ event, dated, current }: { event: ResidenceEvent; dated?: boolean; current?: boolean }) {
  const { data, resident } = useResidence();
  const { going, maybe } = event.participants;
  const day = parseDay(event.date);
  return (
    <li className="event-row">
      <a {...linkTo(`/evenements/${event.id}`)} aria-current={current ? 'true' : undefined}>
        {dated && day && (
          <span className="date">
            <span>{weekday(day, 'short')}</span>
            <strong>{day.getDate()}</strong>
          </span>
        )}
        <span className="event-text">
          <span className="event-title">{event.title}</span>
          <span className="event-place">{[hour(event.time), event.location].filter(Boolean).join(', ')}</span>
          <span className="muted">
            {going.length ? names(going.map(resident), data.me, 2) : 'Personne pour l’instant'}
            {maybe.includes(data.me) && ', vous peut-être'}
          </span>
        </span>
        {event.image && <Photo name={event.image} sizes="6rem" />}
      </a>
    </li>
  );
}
