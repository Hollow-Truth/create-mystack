// src/common/guards/roles.guard.ts
// Guardia de roles — bloquea el acceso si el usuario no tiene el rol requerido
// Debe usarse DESPUÉS de JwtAuthGuard

import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Obtiene los roles requeridos del metadata del endpoint
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si no hay roles definidos, el endpoint es público
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Verifica que el usuario tenga alguno de los roles requeridos
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user?.role === role);
  }
}
