// middleware.ts — Protección de rutas del lado del servidor
// Redirige a /login si no hay access_token en las cookies

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Rutas que requieren autenticación
const PROTECTED = ['/dashboard', '/admin'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected  = PROTECTED.some((p) => pathname.startsWith(p));

  if (!isProtected) return NextResponse.next();

  // En Next.js con JWT en localStorage no podemos leer el token en el middleware.
  // Para persistencia del lado del servidor, guarda el token en una cookie httpOnly.
  // Este middleware comprueba la cookie 'access_token' si la configuras.
  const token = request.cookies.get('access_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
};
