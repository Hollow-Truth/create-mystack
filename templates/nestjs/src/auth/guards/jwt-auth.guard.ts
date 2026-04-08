// src/auth/guards/jwt-auth.guard.ts — Guardia JWT para proteger endpoints
// Uso: @UseGuards(JwtAuthGuard)

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
