// app/dashboard/page.tsx — Página de dashboard (requiere autenticación)
// El middleware redirige a /login si no hay sesión activa

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  // Obtiene la sesión del servidor
  const session = await auth();
  if (!session) redirect('/login');

  const user = session.user as { name?: string; email?: string; role?: string };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Bienvenido, <strong>{user.name ?? user.email}</strong>
      </p>

      {/* Card de perfil */}
      <div
        style={{
          padding: '1.5rem',
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '1.5rem',
        }}
      >
        <h2 style={{ marginBottom: '1rem' }}>Tu perfil</h2>
        <dl style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '0.5rem' }}>
          <dt style={{ color: '#6b7280' }}>Email:</dt>
          <dd>{user.email}</dd>
          <dt style={{ color: '#6b7280' }}>Nombre:</dt>
          <dd>{user.name ?? '—'}</dd>
          <dt style={{ color: '#6b7280' }}>Rol:</dt>
          <dd>
            <span
              style={{
                padding: '0.2rem 0.6rem',
                borderRadius: 999,
                background: user.role === 'admin' ? '#fef3c7' : '#dbeafe',
                color: user.role === 'admin' ? '#92400e' : '#1e40af',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              {user.role}
            </span>
          </dd>
        </dl>
      </div>

      {/* Enlace a panel de admin solo si es admin */}
      {user.role === 'admin' && (
        <a
          href="/admin"
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            background: '#2563eb',
            color: '#fff',
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          Ir al Panel de Administración →
        </a>
      )}
    </div>
  );
}
