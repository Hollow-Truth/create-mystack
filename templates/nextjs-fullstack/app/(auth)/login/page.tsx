// app/(auth)/login/page.tsx — Página de login con NextAuth.js v5

'use client';

import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router   = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Llama al credentials provider de NextAuth
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false, // Manejamos la redirección manualmente
    });

    if (result?.error) {
      setError('Email o contraseña incorrectos.');
      setLoading(false);
      return;
    }

    // Redirige al dashboard tras el login exitoso
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div
      style={{
        maxWidth: 400,
        margin: '4rem auto',
        padding: '2rem',
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
        Iniciar sesión
      </h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="email" style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem' }}>
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={{ width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </div>

        <div>
          <label htmlFor="password" style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem' }}>
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{ width: '100%', padding: '0.625rem', border: '1px solid #d1d5db', borderRadius: 6 }}
          />
        </div>

        {error && (
          <p style={{ color: '#dc2626', fontSize: '0.875rem' }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.75rem',
            background: loading ? '#93c5fd' : '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      {/* Usuarios demo para desarrollo */}
      <div
        style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: '#f3f4f6',
          borderRadius: 8,
          fontSize: '0.8rem',
          color: '#6b7280',
        }}
      >
        <p><strong>Demo:</strong></p>
        <p>admin@demo.com / admin123 (rol: admin)</p>
        <p>user@demo.com / user123 (rol: user)</p>
      </div>
    </div>
  );
}
