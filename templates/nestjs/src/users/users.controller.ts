// src/users/users.controller.ts — Endpoints de usuarios con control de roles

import {
  Controller,
  Get,
  Patch,
  Param,
  Delete,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ── GET /users — solo ADMIN puede listar todos ─────────────────────────────
  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Listar todos los usuarios (solo ADMIN)' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios sin passwordHash.' })
  @ApiResponse({ status: 403, description: 'Acceso denegado.' })
  findAll() {
    return this.usersService.findAll();
  }

  // ── GET /users/me — el usuario logueado ve su perfil ──────────────────────
  @Get('me')
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  getMe(@CurrentUser() user: { sub: string }) {
    return this.usersService.findById(user.sub);
  }

  // ── GET /users/:id — ADMIN puede ver cualquier usuario ────────────────────
  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Obtener usuario por ID (solo ADMIN)' })
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  // ── PATCH /users/:id — ADMIN puede actualizar nombre y/o rol ─────────────
  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar nombre o rol de usuario (solo ADMIN)' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado.' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  // ── DELETE /users/:id — solo ADMIN ────────────────────────────────────────
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar usuario (solo ADMIN)' })
  @ApiResponse({ status: 204, description: 'Usuario eliminado.' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
