// src/main.ts — Bootstrap de la aplicación NestJS
// Configura Swagger, ValidationPipe global y arranca el servidor

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── CORS — ajusta los orígenes permitidos en producción ────────────────────
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // ── Validación global de DTOs con class-validator ─────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,          // Elimina propiedades no decoradas
      forbidNonWhitelisted: true, // Lanza error si llegan propiedades extra
      transform: true,          // Transforma tipos automáticamente
    }),
  );

  // ── Swagger — disponible en /api ──────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('{{PROJECT_NAME}} API')
    .setDescription('Documentación generada automáticamente por create-mystack')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token', // Nombre del esquema de seguridad
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || {{BACKEND_PORT}};
  await app.listen(port);

  console.log(`\n🚀 Servidor corriendo en http://localhost:${port}`);
  console.log(`📖 Swagger docs en    http://localhost:${port}/api\n`);
}

bootstrap();
