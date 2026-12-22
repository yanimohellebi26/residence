import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { apiClient } from '../utils/api';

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

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, userData: any) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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
  }, []);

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
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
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

      // After successful signup, sign in the user
      return await signIn(email, password);
    } catch (error) {
      console.error('Sign up error:', error);
      return { error: 'Erreur lors de l\'inscription' };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      apiClient.setAccessToken(null);
      setUser(null);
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