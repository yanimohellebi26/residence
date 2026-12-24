import { Shell, type ScreenId } from './components/Shell';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ResidenceProvider } from './contexts/ResidenceContext';
import { AnnouncementsScreen } from './screens/AnnouncementsScreen';
import { CreditsScreen } from './screens/CreditsScreen';
import { EventsScreen } from './screens/EventsScreen';
import { ForumScreen } from './screens/ForumScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { NoResidenceScreen } from './screens/NoResidenceScreen';
import { PhotoWallScreen } from './screens/PhotoWallScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { usePath } from './utils/router';

/** /evenements/abc → l'écran « evenements » et son détail « abc ». */
function useRoute() {
  const [, screen = '', detail = ''] = usePath().split('/');
  return { screen, detail: decodeURIComponent(detail) };
}

function Screens() {
  const { screen, detail } = useRoute();
  const screens: Partial<Record<string, [ScreenId, JSX.Element]>> = {
    evenements: ['evenements', <EventsScreen detail={detail} />],
    annonces: ['annonces', <AnnouncementsScreen composing={detail === 'nouvelle'} />],
    forum: [detail === 'laverie' ? 'laverie' : 'forum', <ForumScreen channel={detail} />],
    photos: ['photos', <PhotoWallScreen adding={detail === 'ajouter'} />],
    classement: ['classement', <LeaderboardScreen />],
    profil: ['profil', <ProfileScreen />],
    credits: ['credits', <CreditsScreen />],
  };
  const [current, content] = screens[screen] ?? ['accueil', <HomeScreen />] as [ScreenId, JSX.Element];

  return <Shell current={current}>{content}</Shell>;
}

function Entrance() {
  const { user, isVisitor, isLoading } = useAuth();
  if (isVisitor) return <ResidenceProvider key="visiteur" userId={null}><Screens /></ResidenceProvider>;
  if (isLoading) return <div className="waiting"><p role="status">Un instant…</p></div>;
  if (!user) return <LandingScreen />;
  if (!user.residenceId) return <NoResidenceScreen />;
  return <ResidenceProvider key={user.id} userId={user.id}><Screens /></ResidenceProvider>;
}

export default function App() {
  return (
    <AuthProvider>
      <Entrance />
    </AuthProvider>
  );
}
