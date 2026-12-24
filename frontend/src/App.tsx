import { Shell, type ScreenId } from './components/Shell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ResidenceProvider } from './contexts/ResidenceContext';
import { AnnouncementsScreen } from './screens/AnnouncementsScreen';
import { CreditsScreen } from './screens/CreditsScreen';
import { EventsScreen } from './screens/EventsScreen';
import { ForumScreen } from './screens/ForumScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LaundryScreen } from './screens/LaundryScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { NoResidenceScreen } from './screens/NoResidenceScreen';
import { NotFoundScreen } from './screens/NotFoundScreen';
import { PhotoWallScreen } from './screens/PhotoWallScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { LAUNDRY } from './data/channels';
import { usePath } from './utils/router';

/** /evenements/abc → l'écran « evenements » et son détail « abc ». */
function useRoute() {
  const [, screen = '', detail = ''] = usePath().split('/');
  try {
    return { screen, detail: decodeURIComponent(detail) };
  } catch {
    // Adresse mal recopiée, « %E » par exemple.
    return { screen, detail };
  }
}

function Screens() {
  const { screen, detail } = useRoute();
  const screens: Partial<Record<string, [ScreenId, JSX.Element]>> = {
    '': ['accueil', <HomeScreen />],
    evenements: ['evenements', <EventsScreen detail={detail} />],
    annonces: ['annonces', <AnnouncementsScreen detail={detail} />],
    forum: detail === LAUNDRY ? ['laverie', <LaundryScreen />] : ['forum', <ForumScreen channel={detail} />],
    photos: ['photos', <PhotoWallScreen detail={detail} />],
    classement: ['classement', <LeaderboardScreen detail={detail} />],
    profil: ['profil', <ProfileScreen />],
    credits: ['credits', <CreditsScreen />],
  };
  const [current, content] = screens[screen] ?? ['introuvable', <NotFoundScreen />] as [ScreenId, JSX.Element];

  return <Shell current={current}>{content}</Shell>;
}

function Entrance() {
  const { user, isVisitor, isLoading } = useAuth();
  const { screen } = useRoute();
  if (isVisitor) return <ResidenceProvider key="visiteur" userId={null}><Screens /></ResidenceProvider>;
  // Les crédits se lisent sans entrer dans l'application.
  if (!user && screen === 'credits') return <CreditsScreen outside />;
  if (isLoading) return <div className="waiting"><p role="status">Chargement…</p></div>;
  if (!user) return <LandingScreen />;
  if (!user.residenceId) return <NoResidenceScreen />;
  return <ResidenceProvider key={user.id} userId={user.id}><Screens /></ResidenceProvider>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Entrance />
      </AuthProvider>
    </ErrorBoundary>
  );
}
