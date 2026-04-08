// components/Navbar.tsx — Barra de navegación oscura
// Se oculta automáticamente en las páginas de autenticación

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

const AUTH_ROUTES = ['/login', '/register'];

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  // No mostrar navbar en páginas de auth
  if (AUTH_ROUTES.includes(pathname)) return null;

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  async function handleLogout() {
    await logout();
    window.location.href = '/login';
  }

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="font-semibold text-zinc-50 tracking-tight hover:text-white transition-colors"
        >
          {{PROJECT_NAME}}
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="text-zinc-400 hover:text-zinc-200 text-sm px-3 py-1.5 rounded-md hover:bg-zinc-800 transition-colors"
              >
                Dashboard
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="text-zinc-400 hover:text-zinc-200 text-sm px-3 py-1.5 rounded-md hover:bg-zinc-800 transition-colors"
                >
                  Admin
                </Link>
              )}

              {/* User badge */}
              <div className="flex items-center gap-2 ml-2 pl-2 border-l border-zinc-800">
                <span className="text-sm text-zinc-300 hidden sm:block">
                  {user.name ?? user.email}
                </span>
                <span className={isAdmin ? 'badge-admin' : 'badge-user'}>
                  {isAdmin ? 'ADMIN' : 'USER'}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-zinc-400 hover:text-red-400 px-2 py-1 rounded transition-colors"
                >
                  Salir
                </button>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm bg-zinc-50 text-zinc-900 font-medium px-4 py-1.5 rounded-lg hover:bg-white transition-colors"
            >
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
