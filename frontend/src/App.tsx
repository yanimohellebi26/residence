import React, { useState } from 'react';
import { Home, MessageSquare, Calendar, Megaphone, User } from 'lucide-react';
import { HomeScreen } from './components/HomeScreen';
import { ForumScreen } from './components/ForumScreen';
import { EventsScreen } from './components/EventsScreen';
import { AnnouncementsScreen } from './components/AnnouncementsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { PhotoWallScreen } from './components/PhotoWallScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { SignupScreen } from './components/SignupScreen';
import { BottomNavigation } from './components/BottomNavigation';
import { Header } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { AuthWrapper } from './components/AuthWrapper';

type Screen = 'home' | 'forum' | 'events' | 'announcements' | 'profile' | 'photos' | 'leaderboard' | 'signup';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');

  // Listen for custom navigation events
  React.useEffect(() => {
    const handleNavigate = (event: CustomEvent) => {
      setCurrentScreen(event.detail);
    };

    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => {
      window.removeEventListener('navigate', handleNavigate as EventListener);
    };
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'forum':
        return <ForumScreen />;
      case 'events':
        return <EventsScreen />;
      case 'announcements':
        return <AnnouncementsScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'photos':
        return <PhotoWallScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'signup':
        return <SignupScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'home':
        return 'Accueil';
      case 'forum':
        return 'Forum';
      case 'events':
        return 'Événements';
      case 'announcements':
        return 'Annonces';
      case 'profile':
        return 'Profil';
      case 'photos':
        return 'Mur de photos';
      case 'leaderboard':
        return 'Classements';
      case 'signup':
        return 'Inscription';
      default:
        return 'Résidences Étudiantes';
    }
  };

  return (
    <AuthProvider>
      <AuthWrapper>
        <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
          <Header title={getScreenTitle()} />
          
          <main className="flex-1 overflow-y-auto pb-16">
            {renderScreen()}
          </main>
          
          <BottomNavigation 
            currentScreen={currentScreen} 
            onScreenChange={setCurrentScreen} 
          />
        </div>
      </AuthWrapper>
    </AuthProvider>
  );
}