import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

declare const puter: any;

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
    // Check if user is already authenticated
    const checkAuth = async () => {
      try {
        if (typeof puter !== 'undefined' && puter.auth) {
          const isSignedIn = puter.auth.isSignedIn();
          if (isSignedIn) {
            const userInfo = await puter.auth.getUser();
            if (userInfo && !userInfo.is_temp) {
              setUser(userInfo);
            }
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
      if (typeof puter !== 'undefined' && puter.auth) {
        await puter.auth.signIn();
        const userInfo = await puter.auth.getUser();
        if (userInfo) {
          setUser(userInfo);
        }
      }
    } catch (e) {
      console.error('Sign in failed:', e);
      throw e;
    }
  }, []);

  const signOut = useCallback(() => {
    try {
      if (typeof puter !== 'undefined' && puter.auth) {
        puter.auth.signOut();
      }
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
