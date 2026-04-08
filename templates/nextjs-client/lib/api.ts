// lib/api.ts — Wrapper de fetch con interceptor de token JWT del backend
// Todas las llamadas a la API del backend deben pasar por aquí

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:{{BACKEND_PORT}}';

// ── Gestión del token en localStorage ────────────────────────────────────────

/** Obtiene el access token almacenado (solo cliente) */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

/** Guarda los tokens tras login/register */
export function saveTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
  // Cookie necesaria para que el middleware del servidor pueda leer el token
  document.cookie = `access_token=${accessToken}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

/** Elimina los tokens al cerrar sesión */
export function clearTokens(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  document.cookie = 'access_token=; path=/; max-age=0; SameSite=Lax';
}

// ── Cliente fetch con refresh automático ─────────────────────────────────────

type FetchOptions = RequestInit & { skipAuth?: boolean };

/**
 * Realiza un fetch a la API del backend.
 * - Añade automáticamente el Authorization: Bearer <token> si existe.
 * - Si recibe 401, intenta renovar el token con /auth/refresh y reintenta.
 */
export async function apiFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  const { skipAuth = false, ...init } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };

  // Añadir token si no es una ruta pública
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...init,
    headers,
  });

  // ── Intentar renovar el token si expiró ────────────────────────────────────
  if (response.status === 401 && !skipAuth) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      // Reintentar la solicitud original con el nuevo token
      headers['Authorization'] = `Bearer ${getAccessToken()}`;
      const retryResponse = await fetch(`${API_URL}${endpoint}`, {
        ...init,
        headers,
      });
      if (!retryResponse.ok) throw new ApiError(retryResponse.status, await retryResponse.text());
      return retryResponse.json() as Promise<T>;
    } else {
      // No se pudo renovar — limpiar tokens y redirigir a login
      clearTokens();
      if (typeof window !== 'undefined') window.location.href = '/login';
      throw new ApiError(401, 'Sesión expirada.');
    }
  }

  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(response.status, body);
  }

  // Si la respuesta es 204 No Content, o el body está vacío, no parsear JSON
  if (response.status === 204) return undefined as unknown as T;
  const text = await response.text();
  if (!text.trim()) return undefined as unknown as T;
  return JSON.parse(text) as T;
}

// ── Helpers de conveniencia ───────────────────────────────────────────────────

export const api = {
  get:    <T>(url: string, opts?: FetchOptions) =>
    apiFetch<T>(url, { method: 'GET', ...opts }),

  post:   <T>(url: string, body: unknown, opts?: FetchOptions) =>
    apiFetch<T>(url, { method: 'POST', body: JSON.stringify(body), ...opts }),

  patch:  <T>(url: string, body: unknown, opts?: FetchOptions) =>
    apiFetch<T>(url, { method: 'PATCH', body: JSON.stringify(body), ...opts }),

  delete: <T>(url: string, opts?: FetchOptions) =>
    apiFetch<T>(url, { method: 'DELETE', ...opts }),
};

// ── Renovación automática del refresh token ───────────────────────────────────

async function tryRefreshToken(): Promise<boolean> {
  const refreshToken = typeof window !== 'undefined'
    ? localStorage.getItem('refresh_token')
    : null;

  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // NestJS espera el token en el header, FastAPI en el body
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!res.ok) return false;

    const data = await res.json();
    // NestJS devuelve { accessToken, refreshToken }
    // FastAPI devuelve { access_token, refresh_token }
    const newAccess  = data.accessToken  ?? data.access_token;
    const newRefresh = data.refreshToken ?? data.refresh_token;

    if (newAccess && newRefresh) {
      saveTokens(newAccess, newRefresh);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ── Clase de error personalizada ──────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
