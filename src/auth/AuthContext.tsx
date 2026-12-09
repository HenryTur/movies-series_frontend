import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, onUnauthorized, tokenStore } from "../api/client";
import type { AuthResponse } from "../api/types";

interface AuthUser {
  userId: number;
  username: string;
  role: string;
  expiresAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAdmin: boolean;
  sessionExpired: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const USER_KEY = "kinokaari.user";
const AuthContext = createContext<AuthContextValue | null>(null);

function clearStorage() {
  tokenStore.clear();
  try { localStorage.removeItem(USER_KEY); } catch { /* ei tallennusta */ }
}

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw || !tokenStore.get()) return null;
    const user = JSON.parse(raw) as AuthUser;
    if (new Date(user.expiresAt) <= new Date()) {
      clearStorage();
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser);
  const [sessionExpired, setSessionExpired] = useState(false);

  const logout = useCallback(() => {
    clearStorage();
    setUser(null);
  }, []);

  const store = useCallback((response: AuthResponse) => {
    const next: AuthUser = {
      userId: response.userId,
      username: response.username,
      role: response.role,
      expiresAt: response.expiresAt,
    };
    tokenStore.set(response.token);
    try { localStorage.setItem(USER_KEY, JSON.stringify(next)); } catch { /* ei tallennusta */ }
    setUser(next);
    setSessionExpired(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    store(await api<AuthResponse>("/api/auth/login", { method: "POST", body: { username, password } }));
  }, [store]);

  const register = useCallback(async (username: string, email: string, password: string) => {
    store(await api<AuthResponse>("/api/auth/register", { method: "POST", body: { username, email, password } }));
  }, [store]);

  // Palvelin vastasi 401 tokenin kanssa: kirjaa ulos ja kerro syy
  useEffect(() => {
    onUnauthorized(() => {
      clearStorage();
      setUser(null);
      setSessionExpired(true);
    });
    return () => onUnauthorized(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAdmin: user?.role === "Admin", sessionExpired, login, register, logout }),
    [user, sessionExpired, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth on käytettävä AuthProviderin sisällä.");
  return ctx;
}