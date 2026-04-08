// lib/auth.ts — Configuración de NextAuth.js v5
// Credentials provider con Prisma + bcrypt. JWT strategy (sin sesiones en BD).

import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import type { NextAuthConfig } from 'next-auth'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/login',
  },

  // JWT strategy — requerida para Credentials provider
  session: { strategy: 'jwt' },

  callbacks: {
    // Añade id y role al JWT cuando el usuario inicia sesión
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = (user as { role?: string }).role ?? 'USER'
      }
      return token
    },

    // Expone id y role en la sesión accesible desde el cliente
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id     = token.id as string
        (session.user as { role?: string }).role = token.role as string
      }
      return session
    },
  },

  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',      type: 'email'    },
        password: { label: 'Contraseña', type: 'password' },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        // 1. Buscar usuario en la BD
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })

        if (!user) return null

        // 2. Verificar contraseña con bcrypt
        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password,
        )

        if (!passwordMatch) return null

        // 3. Devolver solo los campos necesarios (nunca el hash)
        return {
          id:    user.id,
          email: user.email,
          name:  user.name ?? undefined,
          role:  user.role,
        }
      },
    }),
  ],
}

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
