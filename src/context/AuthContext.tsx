import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  AuthUser,
  PendingVerification,
  getStoredAuth,
  loginUser,
  logoutUser,
  registerUser,
  setAuthToken,
  setStoredAuth,
  verificarEmail,
} from '@/services/api';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

type AuthOutcome = { ok: boolean; error?: { code: string; message: string } };
type RegisterOutcome = AuthOutcome & { pending?: PendingVerification };

interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthOutcome>;
  register: (params: { email: string; password: string; timezone: string }) => Promise<RegisterOutcome>;
  verificar: (token: string) => Promise<AuthOutcome>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const initialStored = getStoredAuth();
if (initialStored?.token) {
  setAuthToken(initialStored.token);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => ({
    user: initialStored?.user || null,
    token: initialStored?.token || null,
  }));

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginUser({ email, password });
    if (!result.success || !result.data) {
      return { ok: false, error: result.error };
    }
    const user: AuthUser = {
      userId: result.data.userId,
      email: result.data.email,
      timezone: result.data.timezone,
    };
    setStoredAuth({ token: result.data.token, user });
    setAuthToken(result.data.token);
    setState({ user, token: result.data.token });
    return { ok: true };
  }, []);

  const register = useCallback(async (params: { email: string; password: string; timezone: string }): Promise<RegisterOutcome> => {
    const result = await registerUser(params);
    if (!result.success) {
      return { ok: false, error: result.error };
    }
    /* Verification pending: the account exists but holds no session.
       Report it so the screen can say "check your email" instead of
       signing the learner in. */
    if ('pending' in result) {
      return { ok: true, pending: result.pending };
    }
    const user: AuthUser = {
      userId: result.data.userId,
      email: result.data.email,
      timezone: result.data.timezone,
    };
    setStoredAuth({ token: result.data.token, user });
    setAuthToken(result.data.token);
    setState({ user, token: result.data.token });
    return { ok: true };
  }, []);

  const verificar = useCallback(async (token: string): Promise<AuthOutcome> => {
    const result = await verificarEmail(token);
    if (!result.success || !result.data) {
      return { ok: false, error: result.error };
    }
    const user: AuthUser = {
      userId: result.data.userId,
      email: result.data.email,
      timezone: result.data.timezone,
    };
    setStoredAuth({ token: result.data.token, user });
    setAuthToken(result.data.token);
    setState({ user, token: result.data.token });
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    /* Revoke the refresh token on the server so it cannot be exchanged
       again, then clear the local session regardless of the result. */
    void logoutUser();
    setStoredAuth(null);
    setAuthToken(null);
    setState({ user: null, token: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.token),
      login,
      register,
      verificar,
      logout,
    }),
    [state, login, register, verificar, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
