// src/prisma/prisma.module.ts — Módulo global de Prisma
// Exporta PrismaService para que todos los módulos puedan inyectarlo

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Disponible en toda la app sin necesidad de importar
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
