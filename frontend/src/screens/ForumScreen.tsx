import { names } from '../components/Avatar';
import { PageTitle } from '../components/PageTitle';
import { Thread } from '../components/Thread';
import { useResidence } from '../contexts/ResidenceContext';
import { CHANNELS, LAUNDRY } from '../data/channels';
import { since } from '../utils/dates';
import { floorNumber } from '../utils/floors';
import { linkTo } from '../utils/router';

// La laverie a son propre écran, avec ses machines.
const ROOMS = CHANNELS.filter((c) => c.id !== LAUNDRY);

export function ForumScreen({ channel }: { channel: string }) {
  const { data } = useResidence();
  const current = ROOMS.find((c) => c.id === channel) ?? ROOMS[0];
  const floor = floorNumber(current.id);
  const members = floor === null ? data.residents : data.residents.filter((r) => floorNumber(r.floor) === floor);

  return (
    <div className="split split-talk">
      <div className="split-list">
        <PageTitle title="Forum" />
        <ul className="channels" aria-label="Salons">
          {ROOMS.map((c) => {
            const last = data.messages.filter((m) => m.channel === c.id).at(-1);
            return (
              <li key={c.id}>
                <a {...linkTo(`/forum/${c.id}`)} aria-current={c.id === current.id ? 'true' : undefined}>
                  <span className="channel-name">{c.name}</span>{' '}
                  <span className="channel-last clip">{last?.content ?? 'Aucun message'}</span>{' '}
                  {last && <span className="channel-when muted">{since(last.createdAt)}</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="split-detail">
        <Thread key={current.id} channel={current.id} name={current.name} note={floor === null ? `${members.length} résidents` : names(members, data.me, 5)} />
      </div>
    </div>
  );
}
