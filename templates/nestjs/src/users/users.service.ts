// src/users/users.service.ts — CRUD de usuarios usando Prisma

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Busca un usuario por ID */
  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  /** Busca un usuario por email */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /** Lista todos los usuarios (solo para admins) */
  async findAll(): Promise<Omit<User, 'passwordHash' | 'refreshToken'>[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        passwordHash: false,
        refreshToken: false,
      },
    });
  }

  /** Crea un nuevo usuario */
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  /** Actualiza campos de un usuario */
  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Usuario ${id} no encontrado.`);
    return this.prisma.user.update({ where: { id }, data });
  }

  /** Elimina un usuario */
  async remove(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
