// src/auth/strategies/jwt-refresh.strategy.ts — Estrategia para refresh token
// Extrae el token y lo inyecta en el payload para verificarlo contra la BD

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true, // Necesario para extraer el token raw
    });
  }

  validate(req: Request, payload: { sub: string; email: string; role: string }) {
    // Extraemos el refresh token del header para compararlo en el servicio
    const authHeader = req.get('Authorization');
    const refreshToken = authHeader?.replace('Bearer', '').trim() ?? '';
    return { ...payload, refreshToken };
  }
}
