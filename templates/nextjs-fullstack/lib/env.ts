// lib/env.ts — Validación de variables de entorno con Zod
// Si falta alguna variable requerida, la app falla al arrancar con un mensaje claro

import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL:  z.string().url('DATABASE_URL debe ser una URL válida'),
  AUTH_SECRET:   z.string().min(32, 'AUTH_SECRET debe tener al menos 32 caracteres'),
  NEXTAUTH_URL:  z.string().url('NEXTAUTH_URL debe ser una URL válida'),
  NODE_ENV:      z.enum(['development', 'production', 'test']).default('development'),
})

// Lanza un error descriptivo si alguna variable falta o es inválida
const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Variables de entorno inválidas:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data
