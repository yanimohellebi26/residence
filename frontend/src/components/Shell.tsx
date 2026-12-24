import { CalendarDays, Camera, House, Megaphone, Menu, MessageSquare, Trophy, UserRound, WashingMachine, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useResidence } from '../contexts/ResidenceContext';
import { machines } from '../data/laundry';
import { today, upcoming } from '../utils/dates';
import { floorLabel } from '../utils/floors';
import { linkTo } from '../utils/router';
import { Avatar } from './Avatar';
import { Photo } from './Photo';
import { ThemeButton } from './ThemeButton';

export type ScreenId = 'accueil' | 'evenements' | 'annonces' | 'forum' | 'laverie' | 'photos' | 'classement' | 'profil' | 'credits';

/** Les quatre premières tiennent dans la barre du téléphone, les autres derrière « Plus ». */
const LINKS: { id: ScreenId; path: string; name: string; icon: LucideIcon }[] = [
  { id: 'accueil', path: '/', name: 'Accueil', icon: House },
  { id: 'evenements', path: '/evenements', name: 'Événements', icon: CalendarDays },
  { id: 'annonces', path: '/annonces', name: 'Annonces', icon: Megaphone },
  { id: 'forum', path: '/forum', name: 'Forum', icon: MessageSquare },
  { id: 'laverie', path: '/forum/laverie', name: 'Laverie', icon: WashingMachine },
  { id: 'photos', path: '/photos', name: 'Photos', icon: Camera },
  { id: 'classement', path: '/classement', name: 'Classement', icon: Trophy },
  { id: 'profil', path: '/profil', name: 'Profil', icon: UserRound },
];
const IN_BAR = 4;

export function Shell({ current, children }: { current: ScreenId; children: ReactNode }) {
  const { data, me } = useResidence();
  const [more, setMore] = useState(false);
  const hints = useHints();
  const hidden = LINKS.findIndex(({ id }) => id === current) >= IN_BAR;

  useEffect(() => setMore(false), [current]);
  useEffect(() => {
    if (!more) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMore(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [more]);

  return (
    <div className="app">
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className="bar">
        <a className="bar-name" {...linkTo('/')} aria-label={`${data.name}, accueil`}>{data.name}</a>
        <ThemeButton />
        <a className="bar-me" {...linkTo('/profil')} aria-label="Voir mon profil"><Avatar resident={me} /></a>
      </header>

      <div className="side">
        <div className="side-name">
          <Photo name="facade" sizes="16rem" eager />
          <p>{data.name}</p>
        </div>
        <nav className="nav" aria-label="Menu" data-more={more || undefined}>
          {LINKS.map(({ id, path, name, icon: Icon }, i) => (
            <a
              key={id}
              {...linkTo(path)}
              className={i < IN_BAR ? 'nav-link' : 'nav-link nav-extra'}
              aria-label={name}
              aria-describedby={hints[id] ? `hint-${id}` : undefined}
              aria-current={current === id ? 'page' : undefined}
            >
              <Icon aria-hidden="true" />
              <span className="nav-name">{name}</span>
              {hints[id] && <span className="nav-hint" id={`hint-${id}`}>{hints[id]}</span>}
            </a>
          ))}
          <button type="button" className="nav-link nav-more" aria-expanded={more} data-active={hidden || undefined} onClick={() => setMore(!more)}>
            <Menu aria-hidden="true" />
            <span className="nav-name">Plus</span>
          </button>
        </nav>
        <Account />
      </div>
      {more && <button type="button" className="veil" aria-label="Fermer le menu" onClick={() => setMore(false)} />}

      <main id="contenu" tabIndex={-1} data-screen={current}>
        {children}
      </main>
    </div>
  );
}

/** Ce qui mérite d'être su avant d'ouvrir l'écran. */
function useHints(): Partial<Record<ScreenId, string>> {
  const { data } = useResidence();
  const tonight = upcoming(data.events).filter((e) => e.date === today()).length;
  const free = machines(data.messages).filter((m) => m.status === 'free').length;
  return {
    evenements: tonight ? `${tonight} aujourd’hui` : undefined,
    laverie: free ? `${free} libre${free > 1 ? 's' : ''}` : 'complet',
  };
}

/** Compte connecté, ou ce qu'est la visite et comment en sortir. */
function Account() {
  const { isVisitor, exitVisitorMode, signOut } = useAuth();
  const { me, resetDemo } = useResidence();
  return (
    <div className="account" role="region" aria-label={isVisitor ? 'Mode visiteur' : 'Compte'}>
      <div className="account-me">
        <Avatar resident={me} />
        <p>
          {isVisitor ? <strong>{me.name}</strong> : <><span className="sr-only">Connecté : </span><strong>{me.name}</strong></>}
          <span>{me.room ? `Chambre ${me.room}` : floorLabel(me.floor)}</span>
        </p>
        <ThemeButton />
      </div>
      {isVisitor ? (
        <>
          <p className="account-note">Mode visiteur<span>. Les résidents sont inventés et vos essais restent dans cet onglet.</span></p>
          <p className="account-actions">
            <button type="button" onClick={resetDemo} aria-label="Remettre la démonstration à zéro">Remettre à zéro</button>
            <button type="button" onClick={() => exitVisitorMode('login')}>Quitter</button>
          </p>
        </>
      ) : <p className="account-actions"><button type="button" onClick={signOut}>Se déconnecter</button></p>}
    </div>
  );
}
