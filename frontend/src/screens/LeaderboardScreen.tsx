import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { EventRow } from '../components/EventRow';
import { NoticeRow } from '../components/NoticeRow';
import { PageTitle } from '../components/PageTitle';
import { Back, Missing, Split } from '../components/Split';
import { useResidence } from '../contexts/ResidenceContext';
import { POINTS, ranked, tallies, type Criterion, type Tally } from '../data/ranking';
import type { Resident } from '../data/types';
import { upcoming } from '../utils/dates';
import { address } from '../utils/floors';
import { linkTo } from '../utils/router';

const CRITERIA: { id: Criterion; label: string; unit: [string, string] }[] = [
  { id: 'total', label: 'Points', unit: ['point', 'points'] },
  { id: 'organised', label: 'Organisation', unit: ['événement', 'événements'] },
  { id: 'going', label: 'Présence', unit: ['présence', 'présences'] },
  { id: 'messages', label: 'Forum', unit: ['message', 'messages'] },
];

const COUNTED: { id: keyof typeof POINTS; label: string }[] = [
  { id: 'organised', label: 'Événements organisés' },
  { id: 'going', label: 'Présences' },
  { id: 'notices', label: 'Annonces' },
  { id: 'photos', label: 'Photos' },
  { id: 'messages', label: 'Messages' },
];

export function LeaderboardScreen({ detail }: { detail: string }) {
  const { data, me, resident } = useResidence();
  const [criterion, setCriterion] = useState<Criterion>('total');
  const { unit } = CRITERIA.find((c) => c.id === criterion)!;
  const rows = ranked(tallies(data), criterion);
  const person = detail ? data.residents.find((r) => r.id === detail) : me;
  const tally = rows.find((r) => r.id === person?.id);

  return (
    <Split
      open={detail}
      list={<>
        <PageTitle title="Classement" />
        <div className="filters" role="group" aria-label="Classer par">
          {CRITERIA.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={criterion === id} onClick={() => setCriterion(id)}>{label}</button>
          ))}
        </div>
        <ol className="rows ranks">
          {rows.map((row) => {
            const who = resident(row.id);
            return (
              <li key={row.id}>
                <a {...linkTo(`/classement/${encodeURIComponent(row.id)}`)} aria-current={row.id === person?.id ? 'true' : undefined}>
                  <span className="rank"><span className="sr-only">Rang </span>{row.rank}</span>
                  <Avatar resident={who} />
                  <span className="rank-name">{who.name}{row.id === data.me && ' (vous)'}</span>{' '}
                  <span className="rank-count"><strong>{row[criterion]}</strong> {unit[row[criterion] > 1 ? 1 : 0]}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </>}
      detail={person && tally
        ? <ResidentSheet key={person.id} person={person} tally={tally} />
        : <Missing title="Cette personne est introuvable" to="/classement" back="Voir le classement" />}
    />
  );
}

function ResidentSheet({ person, tally }: { person: Resident; tally: Tally }) {
  const { data } = useResidence();
  const events = upcoming(data.events).filter((e) => e.participants.going.includes(person.id));
  const notices = data.notices.filter((n) => n.authorId === person.id);
  return (
    <article className="resident" aria-labelledby="resident-name">
      <Back to="/classement">Tout le classement</Back>
      <header>
        <Avatar resident={person} size="large" />
        <div>
          <h2 id="resident-name" tabIndex={-1}>{person.name}</h2>
          <p className="muted">{[address(person), person.isModerator && 'modère la résidence'].filter(Boolean).join(', ')}</p>
        </div>
      </header>
      {person.bio && <p>{person.bio}</p>}
      {!!person.interests?.length && <p className="muted">{person.interests.join(', ')}</p>}

      <table className="points">
        <caption>Points</caption>
        <thead className="sr-only"><tr><th scope="col">Participation</th><th scope="col">Nombre</th><th scope="col">Points</th></tr></thead>
        <tbody>
          {COUNTED.map(({ id, label }) => (
            <tr key={id}>
              <th scope="row">{label}</th>
              <td className="muted">{tally[id]} × {POINTS[id]}</td>
              <td>{tally[id] * POINTS[id]}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Total</th><td /><td>{tally.total}</td></tr></tfoot>
      </table>

      {events.length > 0 && (
        <section>
          <h3>Prochains événements</h3>
          <ul className="rows">{events.map((event) => <EventRow key={event.id} event={event} dated />)}</ul>
        </section>
      )}
      {notices.length > 0 && (
        <section>
          <h3>Annonces</h3>
          <ul className="rows">{notices.map((notice) => <NoticeRow key={notice.id} notice={notice} />)}</ul>
        </section>
      )}
    </article>
  );
}
