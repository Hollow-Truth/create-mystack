// src/app.module.ts — Módulo raíz de la aplicación
// Importa todos los módulos de dominio

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    // ── Variables de entorno disponibles en toda la app ──────────────────────
    ConfigModule.forRoot({ isGlobal: true }),

    // ── Rate limiting global: máx 60 req/minuto por IP ──────────────────────
    // Los endpoints de auth tienen un límite más estricto vía @Throttle()
    ThrottlerModule.forRoot([
      {
        name: 'global',
        ttl: 60_000,   // ventana de 1 minuto
        limit: 60,     // 60 solicitudes por IP
      },
    ]),

    // ── Módulos de dominio ───────────────────────────────────────────────────
    PrismaModule,
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Aplica ThrottlerGuard globalmente a todos los endpoints
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
