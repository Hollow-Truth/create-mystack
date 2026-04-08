#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// index.ts — Entry point del CLI create-mystack
//            Orquesta las preguntas, la generación y el resumen final.
// ─────────────────────────────────────────────────────────────────────────────
import { printBanner, printSummary, logger } from './utils/logger.js';
import { askQuestions } from './questions.js';
import { generate } from './generator.js';

async function main(): Promise<void> {
  printBanner();

  try {
    // 1. Recoger respuestas del usuario
    const answers = await askQuestions();
    logger.blank();

    // 2. Generar el proyecto
    await generate(answers);

    // 3. Mostrar resumen con comandos y URLs
    const projectTypeLabel: Record<string, string> = {
      backend:             'Solo backend',
      fullstack:           'Next.js fullstack (Prisma + Auth integrado)',
      client:              'Next.js + API externa',
      'fullstack-separate': 'Fullstack separado (backend + frontend independientes)',
      monorepo:            'Monorepo (Next.js + backend con Turborepo)',
    };

    printSummary({
      projectName:  answers.projectName,
      projectType:  answers.projectType,
      projectLabel: projectTypeLabel[answers.projectType],
      backend:      answers.backendFramework,
      backendPort:  answers.backendPort,
      frontendPort: answers.frontendPort,
      dbName:       answers.dbName,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes('force closed')) {
      // El usuario presionó Ctrl+C
      logger.blank();
      logger.warn('Operación cancelada por el usuario.');
      process.exit(0);
    }
    logger.error(`Error inesperado: ${String(err)}`);
    process.exit(1);
  }
}

main();
