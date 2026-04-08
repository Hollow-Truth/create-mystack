// app/admin/page.tsx — Panel de administración con CRUD de usuarios

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name?: string | null;
  role: string;
  createdAt?: string;
}

export default function AdminPage() {
  const router            = useRouter();
  const { user, loading } = useAuth();
  const [users,     setUsers]     = useState<User[]>([]);
  const [fetching,  setFetching]  = useState(true);
  const [actionId,  setActionId]  = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null); // confirm inline

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  useEffect(() => {
    if (!loading && !user)    return void router.push('/login');
    if (!loading && !isAdmin) return void router.push('/dashboard');
  }, [user, loading, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    api.get<User[]>('/users')
      .then(setUsers)
      .catch(() => toast.error('No se pudo cargar la lista de usuarios.'))
      .finally(() => setFetching(false));
  }, [isAdmin]);

  async function toggleRole(u: User) {
    setActionId(u.id);
    const newRole = u.role?.toUpperCase() === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      const updated = await api.patch<User>(`/users/${u.id}`, { role: newRole });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: updated.role } : x)));
      toast.success(`Rol actualizado a ${newRole}`);
    } catch {
      toast.error('No se pudo actualizar el rol.');
    } finally {
      setActionId(null);
    }
  }

  async function deleteUser(id: string) {
    setActionId(id);
    setConfirmId(null);
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((x) => x.id !== id));
      toast.success('Usuario eliminado.');
    } catch {
      toast.error('No se pudo eliminar el usuario.');
    } finally {
      setActionId(null);
    }
  }

  if (loading || fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-300 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50 tracking-tight">Administración</h1>
          <p className="text-zinc-500 text-sm mt-1">Gestión de usuarios del sistema</p>
        </div>
        <Link href="/dashboard" className="btn-ghost">← Dashboard</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="card-dark px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wide">Total</p>
          <p className="text-3xl font-semibold text-zinc-50 mt-1">{users.length}</p>
        </div>
        <div className="card-dark px-5 py-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wide">Admins</p>
          <p className="text-3xl font-semibold text-amber-400 mt-1">
            {users.filter((u) => u.role?.toUpperCase() === 'ADMIN').length}
          </p>
        </div>
        <div className="card-dark px-5 py-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-zinc-500 uppercase tracking-wide">Usuarios</p>
          <p className="text-3xl font-semibold text-zinc-300 mt-1">
            {users.filter((u) => u.role?.toUpperCase() !== 'ADMIN').length}
          </p>
        </div>
      </div>

      {/* Tabla */}
      <div className="card-dark overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-800/30">
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">
                Usuario
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide hidden sm:table-cell">
                Email
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">
                Rol
              </th>
              <th className="text-right px-4 py-3 text-xs font-medium text-zinc-400 uppercase tracking-wide">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {users.map((u) => {
              const isSelf   = u.id === user?.id;
              const uIsAdmin = u.role?.toUpperCase() === 'ADMIN';
              const busy     = actionId === u.id;
              const confirm  = confirmId === u.id;

              return (
                <tr key={u.id} className="hover:bg-zinc-800/20 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="text-zinc-200 font-medium">{u.name ?? '—'}</p>
                    <p className="text-zinc-500 text-xs sm:hidden">{u.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-400 hidden sm:table-cell">{u.email}</td>
                  <td className="px-4 py-3.5">
                    <span className={uIsAdmin ? 'badge-admin' : 'badge-user'}>
                      {uIsAdmin ? 'ADMIN' : 'USER'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {isSelf ? (
                      <span className="flex justify-end text-xs text-zinc-600 italic">Tú</span>
                    ) : confirm ? (
                      /* Confirm inline — sin window.confirm() */
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-zinc-400">¿Eliminar?</span>
                        <button
                          onClick={() => deleteUser(u.id)}
                          disabled={busy}
                          className="btn-danger disabled:opacity-40"
                        >
                          {busy ? '...' : 'Confirmar'}
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="btn-ghost"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleRole(u)}
                          disabled={busy}
                          className="btn-ghost disabled:opacity-40"
                          title={uIsAdmin ? 'Quitar admin' : 'Hacer admin'}
                        >
                          {busy ? '...' : uIsAdmin ? '↓ USER' : '↑ ADMIN'}
                        </button>
                        <button
                          onClick={() => setConfirmId(u.id)}
                          disabled={busy}
                          className="btn-danger disabled:opacity-40"
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-zinc-600 text-sm">
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
