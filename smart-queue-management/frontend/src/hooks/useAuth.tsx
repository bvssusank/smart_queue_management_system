import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authApi, tokenStore } from '../services/api';
import type { RegisterData } from '../services/api';
import type { User } from '../types';

type Portal = 'customer' | 'staff';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, portal: Portal) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tokenStore.get()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('sq-unauthorized', onUnauthorized);
    return () => window.removeEventListener('sq-unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string, portal: Portal) => {
    const res = await authApi.login(email, password);
    const isCustomer = res.user.role === 'CUSTOMER';
    if (portal === 'customer' && !isCustomer) {
      throw new Error('This is the customer login. Staff and admins should use the Staff / Admin login.');
    }
    if (portal === 'staff' && isCustomer) {
      throw new Error('This is the staff login. Customers should use the Customer login.');
    }
    tokenStore.set(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const res = await authApi.register(data);
    tokenStore.set(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
