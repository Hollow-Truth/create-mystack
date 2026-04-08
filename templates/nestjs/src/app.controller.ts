// src/app.controller.ts — Controlador raíz con health check

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health check', description: 'Verifica que el servidor esté activo' })
  getHello(): { status: string; timestamp: string } {
    return this.appService.getHealth();
  }
}
