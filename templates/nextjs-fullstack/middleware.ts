// middleware.ts — Protección de rutas por autenticación y rol
// Se ejecuta en el Edge Runtime antes de cada request

export { auth as middleware } from '@/lib/auth';

// ── Configuración de rutas protegidas ────────────────────────────────────────
export const config = {
  matcher: [
    // Protege /dashboard y /admin — redirige a /login si no hay sesión
    '/dashboard/:path*',
    '/admin/:path*',
    // Excluye rutas públicas, assets estáticos y API de NextAuth
    '/((?!api/auth|_next/static|_next/image|favicon.ico|login).*)',
  ],
};
