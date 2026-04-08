// src/auth/auth.service.ts — Lógica de autenticación
// Registro, login, logout y renovación de tokens

import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface JwtPayload {
  sub: string;   // User ID
  email: string;
  role: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ── Registro ────────────────────────────────────────────────────────────────
  async register(dto: RegisterDto): Promise<Tokens> {
    // Verificar que el email no esté en uso
    const exists = await this.usersService.findByEmail(dto.email);
    if (exists) {
      throw new ConflictException('El email ya está registrado.');
    }

    // Hashear la contraseña antes de guardar
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
    });

    // Generar y guardar tokens
    const tokens = await this.generateTokens({ sub: user.id, email: user.email, role: user.role });
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  // ── Login ───────────────────────────────────────────────────────────────────
  async login(dto: LoginDto): Promise<Tokens> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    const tokens = await this.generateTokens({ sub: user.id, email: user.email, role: user.role });
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  // ── Logout ──────────────────────────────────────────────────────────────────
  async logout(userId: string): Promise<void> {
    // Invalida el refresh token eliminándolo de la BD
    await this.usersService.update(userId, { refreshToken: null });
  }

  // ── Renovar tokens con refresh token ────────────────────────────────────────
  async refreshTokens(userId: string, refreshToken: string): Promise<Tokens> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Acceso denegado.');
    }

    const tokenValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!tokenValid) {
      throw new UnauthorizedException('Refresh token inválido.');
    }

    const tokens = await this.generateTokens({ sub: user.id, email: user.email, role: user.role });
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  // ── Helpers privados ────────────────────────────────────────────────────────
  private async generateTokens(payload: JwtPayload): Promise<Tokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRATION'),
      }),
    ]);
    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const hash = await bcrypt.hash(refreshToken, 12);
    await this.usersService.update(userId, { refreshToken: hash });
  }
}
