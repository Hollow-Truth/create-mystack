// app/page.tsx — Página de inicio pública

import Link from 'next/link';

export default function Home() {
  return (
    <div style={{ maxWidth: 600, margin: '4rem auto', textAlign: 'center' }}>
      <h1>Bienvenido a {{PROJECT_NAME}}</h1>
      <p style={{ marginTop: '1rem', color: '#6b7280' }}>
        Generado con <strong>create-mystack</strong> — Next.js fullstack con NextAuth.js
      </p>
      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link
          href="/login"
          style={{
            padding: '0.75rem 1.5rem',
            background: '#2563eb',
            color: '#fff',
            borderRadius: 8,
          }}
        >
          Iniciar sesión
        </Link>
        <Link
          href="/dashboard"
          style={{
            padding: '0.75rem 1.5rem',
            border: '1px solid #d1d5db',
            borderRadius: 8,
          }}
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}
