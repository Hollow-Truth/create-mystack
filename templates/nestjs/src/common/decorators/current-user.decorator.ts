// src/common/decorators/current-user.decorator.ts
// Decorador @CurrentUser() — extrae el usuario autenticado del request

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extrae el objeto `user` que JWT Strategy inyecta en req.user.
 * Uso: @CurrentUser() user: JwtPayload
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
