// app/api/auth/[...nextauth]/route.ts — Handler de NextAuth.js v5
// Este archivo expone los endpoints de NextAuth en /api/auth/*

import { handlers } from '@/lib/auth';

// NextAuth v5 usa handlers GET y POST
export const { GET, POST } = handlers;
