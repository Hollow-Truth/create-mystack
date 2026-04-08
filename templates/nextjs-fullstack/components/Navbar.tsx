// components/Navbar.tsx — Barra de navegación con datos de sesión
// Muestra el nombre, rol del usuario y botón de logout

import { auth, signOut } from '@/lib/auth';
import Link from 'next/link';

export async function Navbar() {
  const session = await auth();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1.5rem',
        background: '#1e293b',
        color: '#f1f5f9',
      }}
    >
      {/* Logo / nombre de la app */}
      <Link href="/" style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '1.1rem' }}>
        {{PROJECT_NAME}}
      </Link>

      {/* Navegación */}
      <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {session ? (
          <>
            <Link href="/dashboard" style={{ color: '#94a3b8' }}>Dashboard</Link>

            {/* Solo admin ve el enlace de admin */}
            {user?.role === 'admin' && (
              <Link href="/admin" style={{ color: '#94a3b8' }}>Admin</Link>
            )}

            {/* Chip con nombre y rol */}
            <span
              style={{
                padding: '0.25rem 0.75rem',
                background: '#334155',
                borderRadius: 999,
                fontSize: '0.8rem',
              }}
            >
              {user?.name ?? user?.email}
              {' · '}
              <span style={{ color: user?.role === 'admin' ? '#fbbf24' : '#60a5fa' }}>
                {user?.role}
              </span>
            </span>

            {/* Logout como Server Action */}
            <form
              action={async () => {
                'use server';
                await signOut({ redirectTo: '/login' });
              }}
            >
              <button
                type="submit"
                style={{
                  padding: '0.375rem 0.875rem',
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                }}
              >
                Salir
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/login"
            style={{
              padding: '0.375rem 0.875rem',
              background: '#2563eb',
              color: '#fff',
              borderRadius: 6,
              fontSize: '0.875rem',
            }}
          >
            Iniciar sesión
          </Link>
        )}
      </nav>
    </header>
  );
}
