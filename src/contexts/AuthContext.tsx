import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/api/client';
import type { User } from '@/types/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string, username: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      console.log('Initializing auth...');
      const token = await apiClient.loadAccessToken();
      console.log('Token loaded:', token ? 'yes' : 'no');
      if (token) {
        try {
          const userData = await apiClient.getMe();
          setUser(userData);
        } catch {
          await apiClient.setAccessToken(null);
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const refreshUser = useCallback(async () => {
    if (apiClient.getAccessToken()) {
      try {
        const userData = await apiClient.getMe();
        setUser(userData);
      } catch {
        // Token might be invalid
      }
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string, username: string) => {
    console.log('Signing in...');
    await apiClient.signIn(email, password, username);
    console.log('Token after signIn:', apiClient.getAccessToken() ? 'yes' : 'no');
    const userData = await apiClient.getMe();
    setUser(userData);
  }, []);

  const signUp = useCallback(async (email: string, password: string, username: string) => {
    console.log('Signing up...');
    await apiClient.signUp(email, password, username);
    console.log('After signUp, now signing in...');
    await apiClient.signIn(email, password, username);
    console.log('Token after signIn:', apiClient.getAccessToken() ? 'yes' : 'no');
    const userData = await apiClient.getMe();
    setUser(userData);
  }, []);

  const signOut = useCallback(async () => {
    await apiClient.setAccessToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signIn,
        signUp,
        signOut,
        refreshUser,
      }}
    >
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
