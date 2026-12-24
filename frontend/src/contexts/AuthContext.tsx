import React, { createContext, useContext, useState, useEffect } from 'react';
import { closeSupabase, getSupabase } from '../utils/supabase/client';
import { apiClient, BACKEND_UNAVAILABLE } from '../utils/api';
import { visitorSession, VISITOR_USER } from '../utils/visitorSession';

interface User {
  id: string;
  email: string;
  name?: string;
  residenceId?: string;
  isModerator?: boolean;
  floor?: string;
  room?: string;
  bio?: string;
  interests?: string[];
  socialMedia?: any;
}

type AuthView = 'login' | 'signup';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isVisitor: boolean;
  authView: AuthView;
  setAuthView: (view: AuthView) => void;
  enterVisitorMode: () => void;
  exitVisitorMode: (nextView: AuthView) => void;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, userData: any) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessionUser, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisitor, setIsVisitor] = useState(visitorSession.isActive);
  const [authView, setAuthView] = useState<AuthView>('login');

  const user = isVisitor ? VISITOR_USER : sessionUser;

  useEffect(() => {
    // Pas de client en mode visiteur ni sans base configurée : aucune session à lire.
    const supabase = getSupabase();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Check for existing session
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          apiClient.setAccessToken(session.access_token);
          await loadUserProfile(session.user.id, session.user.email!);
        }
      } catch (error) {
        console.error('Error getting session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.access_token) {
          apiClient.setAccessToken(session.access_token);
          await loadUserProfile(session.user.id, session.user.email!);
        } else {
          apiClient.setAccessToken(null);
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, [isVisitor]);

  const enterVisitorMode = () => {
    visitorSession.start();
    closeSupabase();
    apiClient.setAccessToken(null);
    setUser(null);
    setIsVisitor(true);
  };

  const exitVisitorMode = (nextView: AuthView) => {
    visitorSession.stop();
    setIsVisitor(false);
    setAuthView(nextView);
  };

  const loadUserProfile = async (userId: string, email: string) => {
    try {
      // L'API répond { profile: {...} }, pas le profil directement.
      const { data, error } = await apiClient.getProfile();
      if (error) {
        console.error('Error loading profile:', error);
        // Create basic user object if profile doesn't exist
        setUser({ id: userId, email });
      } else {
        setUser({ id: userId, email, ...data?.profile });
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      setUser({ id: userId, email });
    }
  };

  const signIn = async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      return { error: BACKEND_UNAVAILABLE };
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      return {};
    } catch (error) {
      console.error('Sign in error:', error);
      return { error: 'Erreur lors de la connexion' };
    }
  };

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const { error } = await apiClient.signup(email, password, userData);
      if (error) {
        return { error };
      }

      const connexion = await signIn(email, password);
      // Supabase refuse la première connexion tant que l'adresse n'est pas confirmée.
      return /confirm/i.test(connexion.error ?? '')
        ? { error: 'Compte créé. Ouvrez le lien reçu par email, puis connectez-vous.' }
        : connexion;
    } catch (error) {
      console.error('Sign up error:', error);
      return { error: 'Erreur lors de l\'inscription' };
    }
  };

  const signOut = async () => {
    if (isVisitor) {
      exitVisitorMode('login');
      return;
    }

    try {
      // Serveur injoignable : Supabase renvoie une erreur et garde la session.
      // On la supprime alors de cet appareil, sinon le compte se rouvrirait seul.
      const auth = getSupabase()?.auth;
      const result = await auth?.signOut();
      if (result?.error) {
        await auth?.signOut({ scope: 'local' });
      }
      apiClient.setAccessToken(null);
      setUser(null);
      setAuthView('login');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    try {
      const { data, error } = await apiClient.updateProfile(updates);
      if (error) {
        return { error };
      }

      setUser(prev => prev ? { ...prev, ...data?.profile } : null);
      return {};
    } catch (error) {
      console.error('Update profile error:', error);
      return { error: 'Erreur lors de la mise à jour du profil' };
    }
  };

  const value = {
    user,
    isLoading,
    isVisitor,
    authView,
    setAuthView,
    enterVisitorMode,
    exitVisitorMode,
    signIn,
    signUp,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}