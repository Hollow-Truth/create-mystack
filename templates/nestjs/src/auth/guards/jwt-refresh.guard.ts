// src/auth/guards/jwt-refresh.guard.ts — Guardia para el endpoint /auth/refresh
// Usa la estrategia jwt-refresh para validar el refresh token

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {}
