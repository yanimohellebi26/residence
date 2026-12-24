import { Building2, DoorClosed, Images, Mailbox, Megaphone, MessagesSquare, Sofa, WashingMachine, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useResidence } from '../contexts/ResidenceContext';
import { ranked, tallies } from '../data/ranking';
import { today, when } from '../utils/dates';
import { linkTo } from '../utils/router';
import { BedroomScene, HallScene, LandingScene, LaundryScene, LoungeScene, MailboxScene, StairScene } from './scenes';

export type RoomId = 'accueil' | 'profil' | 'forum' | 'evenements' | 'annonces' | 'classement' | 'laverie' | 'photos';

interface Room { id: RoomId; path: string; name: string; icon: LucideIcon; scene?: ReactNode }

const ROOMS: Room[] = [
  { id: 'profil', path: '/profil', name: 'Profil', icon: DoorClosed, scene: <BedroomScene /> },
  { id: 'forum', path: '/forum', name: 'Forum', icon: MessagesSquare, scene: <LandingScene /> },
  { id: 'evenements', path: '/evenements', name: 'Événements', icon: Sofa, scene: <LoungeScene /> },
  { id: 'annonces', path: '/annonces', name: 'Annonces', icon: Megaphone, scene: <HallScene /> },
  { id: 'classement', path: '/classement', name: 'Classement', icon: Mailbox, scene: <MailboxScene /> },
  { id: 'laverie', path: '/forum/laverie', name: 'Laverie', icon: WashingMachine, scene: <LaundryScene /> },
  { id: 'photos', path: '/photos', name: 'Photos', icon: Images, scene: <StairScene /> },
];

const Roof = ({ name }: { name: string }) => (
  <>
    <svg className="roof-line" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 40V28h22V6h20v22h206V14h36v14h30V2h4v26h60V16h14v12h8v12z" />
    </svg>
    <span className="roof-sign">{name}</span>
  </>
);

/** L'immeuble en coupe. Chaque pièce est un écran de l'application ; celle où l'on est reste allumée. */
export function Building({ current }: { current: RoomId }) {
  const live = useLive();
  const { data } = useResidence();
  return (
    <nav className="building" aria-label="L’immeuble">
      <a className="roof" {...linkTo('/')} aria-label="Accueil" aria-current={current === 'accueil' ? 'page' : undefined}>
        <Building2 className="tab-icon" aria-hidden="true" />
        <span className="tab-name">Accueil</span>
        <Roof name={data.name} />
      </a>
      {ROOMS.map(({ id, path, name, icon: Icon, scene }) => (
        <a
          key={id}
          className="room"
          data-room={id}
          {...linkTo(path)}
          aria-label={name}
          aria-describedby={`live-${id}`}
          aria-current={current === id ? 'page' : undefined}
        >
          {scene}
          <Icon className="tab-icon" aria-hidden="true" />
          <span className="room-name">{name}</span>
          <span className="room-live" id={`live-${id}`}>{live[id]}</span>
        </a>
      ))}
    </nav>
  );
}

/** Ce qui se passe dans chaque pièce, en une ligne. */
function useLive(): Partial<Record<RoomId, string>> {
  const { data, me, resident } = useResidence();
  const first = (id: string) => resident(id).name.split(' ')[0];
  const next = upcoming(data.events)[0];
  const lastIn = (test: (channel: string) => boolean) => data.messages.filter((m) => test(m.channel)).at(-1);
  const chat = lastIn((c) => c !== 'laverie');
  const laundry = lastIn((c) => c === 'laverie');
  const photo = data.photos[0];
  const leaders = ranked(tallies(data), 'total').filter((t) => t.rank === 1 && t.total > 0).map((t) => first(t.id));
  return {
    profil: me.room ? `${me.name}, chambre ${me.room.replace(/^\D+/, '')}` : me.name,
    forum: chat ? `${first(chat.authorId)}\u00a0: «\u00a0${chat.content}\u00a0»` : 'Personne n’a encore écrit.',
    evenements: next ? `${when(next)}, ${next.title.charAt(0).toLowerCase()}${next.title.slice(1)}` : 'Rien de prévu pour l’instant.',
    annonces: data.notices[0]?.title ?? 'Aucune annonce.',
    classement: leaders.length === 1 ? `${leaders[0]} est en tête`
      : leaders.length === 2 ? `${leaders.join(' et ')} à égalité` : 'Plusieurs voisins à égalité',
    laverie: laundry?.content ?? 'Aucun message.',
    photos: photo?.caption ?? 'Le mur est vide.',
  };
}

export function upcoming<T extends { date: string; time?: string }>(events: T[]): T[] {
  const key = (e: T) => `${e.date} ${e.time ?? ''}`;
  return events.filter((e) => e.date >= today()).sort((a, b) => key(a).localeCompare(key(b)));
}

/** Le même immeuble vu de la rue, sur la page d'accueil : un dessin, pas une navigation. */
export function BuildingFacade() {
  return (
    <div className="building facade" aria-hidden="true">
      <div className="roof"><Roof name="Les Pins" /></div>
      {ROOMS.map(({ id, scene }) => <div key={id} className="room" data-room={id}>{scene}</div>)}
    </div>
  );
}
