import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { PageTitle } from '../components/PageTitle';
import { useResidence } from '../contexts/ResidenceContext';
import { POINTS, ranked, tallies, type Criterion } from '../data/ranking';
import { address } from '../utils/floors';

const CRITERIA: { id: Criterion; label: string; unit: [string, string] }[] = [
  { id: 'total', label: 'Tout compris', unit: ['point', 'points'] },
  { id: 'organised', label: 'Organisation', unit: ['événement', 'événements'] },
  { id: 'going', label: 'Présence', unit: ['présence', 'présences'] },
  { id: 'messages', label: 'Forum', unit: ['message', 'messages'] },
];

export function LeaderboardScreen() {
  const { data, resident } = useResidence();
  const [criterion, setCriterion] = useState<Criterion>('total');
  const [selected, setSelected] = useState(data.me);
  const { unit } = CRITERIA.find((c) => c.id === criterion)!;
  const rows = ranked(tallies(data), criterion);
  const amount = (n: number) => `${n} ${unit[n > 1 ? 1 : 0]}`;
  const person = resident(selected);
  const tally = rows.find((r) => r.id === selected);

  return (
    <>
      <PageTitle title="Classement" />

      <div className="filters" role="group" aria-label="Classer par">
        {CRITERIA.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={criterion === id} onClick={() => setCriterion(id)}>{label}</button>
        ))}
      </div>

      <div className="board">
        <ol className="ranks">
          {rows.map((row) => {
            const who = resident(row.id);
            return (
              <li key={row.id}>
                <button type="button" className="rank" aria-pressed={selected === row.id} onClick={() => setSelected(row.id)}>
                  <Avatar resident={who} />
                  <span><strong>{who.name}</strong>{row.id === data.me && ' (vous)'}</span>{' '}
                  <span className="muted">{row.rank === 1 ? '1er' : `${row.rank}e`}, {amount(row[criterion])}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <section className="resident" aria-labelledby="voisin" aria-live="polite">
          <Avatar resident={person} size="large" />
          <h2 id="voisin">{person.name}</h2>
          <p className="muted">{address(person)}{person.isModerator && <><br />Modère la résidence</>}</p>
          {person.bio && <p>{person.bio}</p>}
          {!!person.interests?.length && <p className="muted">{person.interests.join(', ')}</p>}
          {tally && (
            <dl className="points">
              <dt>Événements organisés</dt><dd>{tally.organised}</dd>
              <dt>Présences</dt><dd>{tally.going}</dd>
              <dt>Annonces</dt><dd>{tally.notices}</dd>
              <dt>Photos</dt><dd>{tally.photos}</dd>
              <dt>Messages</dt><dd>{tally.messages}</dd>
              <dt>Points</dt><dd>{tally.total}</dd>
            </dl>
          )}
        </section>
      </div>
      <p className="muted rule">
        Un événement organisé vaut {POINTS.organised} points. Une présence, une annonce ou une photo, {POINTS.going}. Un message, {POINTS.messages}.
      </p>
    </>
  );
}
