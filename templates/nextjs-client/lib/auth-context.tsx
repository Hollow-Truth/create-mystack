// lib/auth-context.tsx — Context de autenticación para toda la app
// Gestiona el estado del usuario, login, logout y refresh automático

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, saveTokens, clearTokens, getAccessToken } from './api';

// ── Tipos ─────────────────────────────────────────────────────────────────────
interface User {
  id: string;
  email: string;
  name?: string;
  role: 'user' | 'admin';
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Cargar el usuario al montar si hay token guardado
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      // Obtener el perfil del usuario desde el backend
      api.get<User>('/users/me')
        .then(setUser)
        .catch(() => {
          clearTokens();
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  async function login(email: string, password: string): Promise<void> {
    const data = await api.post<{
      accessToken?: string; access_token?: string;
      refreshToken?: string; refresh_token?: string;
    }>('/auth/login', { email, password }, { skipAuth: true });

    const accessToken  = data.accessToken  ?? data.access_token  ?? '';
    const refreshToken = data.refreshToken ?? data.refresh_token ?? '';
    saveTokens(accessToken, refreshToken);

    // Cargar perfil tras login
    const profile = await api.get<User>('/users/me');
    setUser(profile);
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  async function logout(): Promise<void> {
    try {
      await api.post('/auth/logout', {});
    } finally {
      clearTokens();
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook para consumir el contexto de autenticación */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
