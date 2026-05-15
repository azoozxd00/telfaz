import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { getPuter } from '@/lib/puter';

interface User {
  username: string;
  uuid?: string;
  email?: string;
  is_temp?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: () => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const p = await getPuter();
        const isSignedIn = p.auth.isSignedIn();
        if (isSignedIn) {
          const userInfo = await p.auth.getUser();
          if (userInfo && !userInfo.is_temp) {
            setUser(userInfo);
          }
        }
      } catch (e) {
        console.log('Auth check failed:', e);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const signIn = useCallback(async () => {
    try {
      const p = await getPuter();
      await p.auth.signIn();
      const userInfo = await p.auth.getUser();
      if (userInfo) {
        setUser(userInfo);
      }
    } catch (e) {
      console.error('Sign in failed:', e);
      throw e;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const p = await getPuter();
      p.auth.signOut();
      setUser(null);
    } catch (e) {
      console.error('Sign out failed:', e);
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user && !user.is_temp,
      isLoading,
      signIn,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
