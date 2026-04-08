// app/admin/page.tsx — Panel de administración (solo rol admin)
// El middleware protege esta ruta; aquí verificamos el rol además

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const session = await auth();

  // Verificar autenticación y rol
  if (!session) redirect('/login');
  const user = session.user as { name?: string; email?: string; role?: string };
  if (user.role !== 'admin') redirect('/dashboard');

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
        Panel de Administración
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Solo los usuarios con rol <strong>admin</strong> pueden ver esta página.
      </p>

      {/* Estadísticas demo */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        {[
          { label: 'Usuarios',       value: '24'  },
          { label: 'Administradores', value: '3'  },
          { label: 'Sesiones activas', value: '11' },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              padding: '1.5rem',
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '2rem', fontWeight: 700 }}>{stat.value}</p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <a href="/dashboard" style={{ color: '#2563eb' }}>← Volver al dashboard</a>
    </div>
  );
}
