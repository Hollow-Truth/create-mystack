// src/common/decorators/roles.decorator.ts
// Decorador @Roles() — marca un endpoint con los roles que pueden accederlo

import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/** Ejemplo de uso: @Roles(Role.ADMIN) */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
