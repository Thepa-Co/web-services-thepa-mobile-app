/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { api, setApiToken, type RegisterInput, type Session, type User } from '../api';

const STORAGE_KEY = 'thepa.session';

interface AuthValue {
  user: User | null;
  login(email: string, password: string): Promise<User>;
  register(input: RegisterInput): Promise<User>;
  logout(): void;
}

const AuthContext = createContext<AuthValue | null>(null);

const readSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
};

const initial = readSession();
setApiToken(initial?.token ?? null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(initial);

  const persist = useCallback((next: Session | null) => {
    setApiToken(next?.token ?? null);
    setSession(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* stockage indisponible */
    }
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user: session?.user ?? null,
      login: async (email, password) => {
        const next = await api.login(email, password);
        persist(next);
        return next.user;
      },
      register: async (input) => {
        const next = await api.register(input);
        persist(next);
        return next.user;
      },
      logout: () => persist(null),
    }),
    [session, persist],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
};
