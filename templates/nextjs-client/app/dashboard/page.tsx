// app/dashboard/page.tsx — Dashboard del usuario autenticado

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export default function DashboardPage() {
  const router            = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-300 rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return null;

  const isAdmin = user.role?.toUpperCase() === 'ADMIN';

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-50 tracking-tight">Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-1">
          Bienvenido de nuevo, <span className="text-zinc-300">{user.name ?? user.email}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Perfil */}
        <div className="card-dark p-6 sm:col-span-2">
          <h2 className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-4">
            Tu perfil
          </h2>
          <div className="grid grid-cols-[100px_1fr] gap-y-3 gap-x-4 text-sm">
            <span className="text-zinc-500">Email</span>
            <span className="text-zinc-200">{user.email}</span>

            <span className="text-zinc-500">Nombre</span>
            <span className="text-zinc-200">{user.name ?? <span className="text-zinc-600">—</span>}</span>

            <span className="text-zinc-500">Rol</span>
            <span>
              <span className={isAdmin ? 'badge-admin' : 'badge-user'}>
                {isAdmin ? 'ADMIN' : 'USER'}
              </span>
            </span>
          </div>
        </div>

        {/* Acceso rápido */}
        {isAdmin && (
          <Link
            href="/admin"
            className="card-dark p-6 hover:bg-zinc-800/50 transition-colors group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
                Administración
              </span>
              <span className="text-zinc-600 group-hover:text-zinc-400 transition-colors text-sm">→</span>
            </div>
            <p className="text-zinc-300 text-sm">
              Gestionar usuarios, roles y datos del sistema.
            </p>
          </Link>
        )}

        {/* Info conexión */}
        <div className="card-dark p-6">
          <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide block mb-3">
            API conectada
          </span>
          <p className="text-zinc-500 text-xs font-mono truncate">
            {process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:{{BACKEND_PORT}}'}
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="text-zinc-500 text-xs">Sesión activa</span>
          </div>
        </div>
      </div>
    </div>
  );
}
