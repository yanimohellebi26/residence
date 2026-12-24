import { useState } from 'react';
import { Door } from '../components/Door';
import { RoomHeader } from '../components/RoomHeader';
import { MailboxScene } from '../components/scenes';
import { useResidence } from '../contexts/ResidenceContext';
import { POINTS, ranked, tallies, type Criterion } from '../data/ranking';
import { address } from '../utils/floors';

const CRITERIA: { id: Criterion; label: string; unit: [string, string] }[] = [
  { id: 'total', label: 'Tout compris', unit: ['point', 'points'] },
  { id: 'organised', label: 'Organisation', unit: ['événement', 'événements'] },
  { id: 'going', label: 'Présence', unit: ['présence', 'présences'] },
  { id: 'messages', label: 'Forum', unit: ['message', 'messages'] },
];
const MAX_LETTERS = 5;

export function LeaderboardScreen() {
  const { data, resident } = useResidence();
  const [criterion, setCriterion] = useState<Criterion>('total');
  const [selected, setSelected] = useState(data.me);
  const { unit } = CRITERIA.find((c) => c.id === criterion)!;
  const rows = ranked(tallies(data), criterion);
  const best = Math.max(1, rows[0]?.[criterion] ?? 0);
  const amount = (n: number) => `${n} ${unit[n > 1 ? 1 : 0]}`;
  const person = resident(selected);
  const tally = rows.find((r) => r.id === selected);

  return (
    <>
      <RoomHeader room="classement" title="Classement" place="Aux boîtes aux lettres, au rez-de-chaussée" scene={<MailboxScene />} />

      <div className="filters" role="group" aria-label="Classer par">
        {CRITERIA.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={criterion === id} onClick={() => setCriterion(id)}>{label}</button>
        ))}
      </div>

      <div className="mail">
        <ol className="boxes">
          {rows.map((row) => {
            const who = resident(row.id);
            const letters = Math.ceil((row[criterion] / best) * MAX_LETTERS);
            return (
              <li key={row.id}>
                <button type="button" className="box" aria-pressed={selected === row.id} onClick={() => setSelected(row.id)}>
                  <span className="letters" aria-hidden="true">{Array.from({ length: letters }, (_, i) => <i key={i} />)}</span>
                  <span className="slot" aria-hidden="true" />
                  <span className="box-label"><strong>{who.name}</strong>{row.id === data.me && ' (vous)'}</span>{' '}
                  <span className="box-score">{row.rank === 1 ? '1er' : `${row.rank}e`}, {amount(row[criterion])}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <section className="resident" aria-labelledby="voisin" aria-live="polite">
          <Door resident={person} size="large" />
          <h2 id="voisin">{person.name}</h2>
          <p className="meta">{address(person)}{person.isModerator && <><br />Modère la résidence</>}</p>
          {person.bio && <p>{person.bio}</p>}
          {!!person.interests?.length && <p className="meta">{person.interests.join(', ')}</p>}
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
      <p className="meta rule">
        Un événement organisé vaut {POINTS.organised} points. Une présence, une annonce ou une photo, {POINTS.going}. Un message, {POINTS.messages}.
      </p>
    </>
  );
}
