import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/**
 * NoAuth Context - Bypass Authentication
 * This replaces Supabase authentication with a mock that always returns "authenticated".
 * Original Supabase auth code is preserved below (commented out) for future use.
 */

// Simplified user type for no-auth mode
interface MockUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: MockUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user that's always "logged in"
const MOCK_USER: MockUser = {
  id: 'local-user-001',
  email: 'local@trampoline-arena.local',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  // NoAuth mode: Always authenticated, no loading state
  const value: AuthContextType = {
    user: MOCK_USER,
    loading: false,
    signIn: async () => {
      // No-op in localStorage mode
      console.log('[NoAuth] signIn called - authentication is disabled');
    },
    signUp: async () => {
      // No-op in localStorage mode
      console.log('[NoAuth] signUp called - authentication is disabled');
    },
    signOut: async () => {
      // No-op in localStorage mode - user stays "authenticated"
      console.log('[NoAuth] signOut called - authentication is disabled');
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/* =============================================================================
 * ORIGINAL SUPABASE AUTH CODE - PRESERVED FOR FUTURE USE
 * Uncomment this section and comment out the NoAuth code above to re-enable
 * Supabase authentication.
 * =============================================================================

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
    } catch (error) {
      console.error('Sign in error:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to sign in. Please check your credentials.');
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error('Sign up error:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to create account. Please try again.');
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

============================================================================= */
