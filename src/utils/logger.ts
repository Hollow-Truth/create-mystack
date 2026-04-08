#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// logger.ts — Helpers de salida con chalk para mensajes coloreados en terminal
// ─────────────────────────────────────────────────────────────────────────────
import chalk from 'chalk';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { version } = require('../../package.json') as { version: string };

export const logger = {
  success: (msg: string) => console.log(chalk.green('✔ ') + msg),
  info:    (msg: string) => console.log(chalk.cyan('ℹ ') + msg),
  warn:    (msg: string) => console.log(chalk.yellow('⚠ ') + msg),
  error:   (msg: string) => console.log(chalk.red('✖ ') + msg),
  title:   (msg: string) => console.log(chalk.bold.magenta('\n' + msg)),
  step:    (msg: string) => console.log(chalk.blue('→ ') + msg),
  dim:     (msg: string) => console.log(chalk.dim(msg)),
  blank:   ()            => console.log(),
};

/** Imprime el banner de bienvenida */
export function printBanner(): void {
  console.log();
  console.log(chalk.bold.cyan('  ╔═══════════════════════════════════╗'));
  const ver = `v${version}`.padEnd(6);
  console.log(chalk.bold.cyan('  ║') + chalk.bold.white(`       create-mystack  ${ver}       `) + chalk.bold.cyan('║'));
  console.log(chalk.bold.cyan('  ║') + chalk.dim('  NestJS · FastAPI · Next.js CLI    ') + chalk.bold.cyan('║'));
  console.log(chalk.bold.cyan('  ╚═══════════════════════════════════╝'));
  console.log();
}

/** Imprime el resumen final con todos los pasos para arrancar */
export function printSummary(opts: {
  projectName: string;
  projectType: 'backend' | 'fullstack' | 'client' | 'fullstack-separate' | 'monorepo';
  projectLabel: string;
  backend?: string;
  backendPort?: string;
  frontendPort?: string;
  dbName: string;
}): void {
  const { projectName, projectType, projectLabel, backend, backendPort, frontendPort, dbName } = opts;

  console.log();
  console.log(chalk.bold.green('  ════════════════════════════════════'));
  console.log(chalk.bold.green('  ✔  Proyecto generado exitosamente!'));
  console.log(chalk.bold.green('  ════════════════════════════════════'));
  console.log();
  console.log(chalk.bold('  Resumen:'));
  console.log(chalk.dim(`  Nombre:    `) + chalk.white(projectName));
  console.log(chalk.dim(`  Tipo:      `) + chalk.white(projectLabel));
  if (backend) console.log(chalk.dim(`  Backend:   `) + chalk.white(backend));
  console.log(chalk.dim(`  Base de datos: `) + chalk.white(dbName));
  console.log();

  // ── Comandos para arrancar ────────────────────────────────────────────────
  console.log(chalk.bold('  Para empezar:'));
  console.log();
  console.log(chalk.cyan(`  cd ${projectName}`));

  if (projectType === 'monorepo') {
    console.log(chalk.cyan('  npm install'));
    if (backend === 'FastAPI') {
      console.log(chalk.cyan('  cd apps/api && pip install -r requirements.txt && cd ../..'));
    }
    console.log(chalk.cyan('  cp apps/api/.env.example apps/api/.env'));
    console.log(chalk.cyan('  cp apps/web/.env.local.example apps/web/.env.local'));
    console.log(chalk.cyan('  docker compose up -d db pgadmin'));
    if (backend === 'NestJS') {
      console.log(chalk.cyan('  cd apps/api && npx prisma migrate dev && cd ../..'));
    } else if (backend === 'FastAPI') {
      console.log(chalk.cyan('  cd apps/api && alembic upgrade head && cd ../..'));
    }
    console.log(chalk.cyan('  npm run dev'));
    console.log(chalk.dim('  # turbo arranca api + web en paralelo'));
  } else if (projectType === 'backend') {
    if (backend === 'NestJS') {
      console.log(chalk.cyan('  npm install'));
      console.log(chalk.cyan('  cp .env.example .env'));
      console.log(chalk.cyan('  docker compose up -d'));
      console.log(chalk.cyan('  npx prisma migrate dev'));
      console.log(chalk.cyan('  npm run start:dev'));
    } else if (backend === 'FastAPI') {
      console.log(chalk.cyan('  pip install -r requirements.txt'));
      console.log(chalk.cyan('  cp .env.example .env'));
      console.log(chalk.cyan('  docker compose up -d'));
      console.log(chalk.cyan('  alembic upgrade head'));
      console.log(chalk.cyan(`  uvicorn app.main:app --reload --port ${backendPort}`));
    }
  } else if (projectType === 'fullstack') {
    console.log(chalk.cyan('  npm install'));
    console.log(chalk.cyan('  cp .env.local.example .env.local'));
    console.log(chalk.yellow('  # Edita .env.local y configura AUTH_SECRET antes de iniciar'));
    console.log(chalk.cyan('  npm run dev'));
  } else if (projectType === 'client') {
    console.log(chalk.cyan('  npm install'));
    console.log(chalk.cyan('  cp .env.local.example .env.local'));
    console.log(chalk.yellow('  # Edita .env.local y configura NEXT_PUBLIC_API_URL'));
    console.log(chalk.cyan('  npm run dev'));
  } else if (projectType === 'fullstack-separate') {
    console.log(chalk.dim('  # Abre dos terminales en la carpeta del proyecto'));
    console.log();
    console.log(chalk.bold('  → Terminal 1 (backend):'));
    console.log(chalk.cyan('  cd api'));
    if (backend === 'NestJS') {
      console.log(chalk.cyan('  npm install'));
      console.log(chalk.cyan('  cp .env.example .env'));
      console.log(chalk.cyan('  docker compose up -d'));
      console.log(chalk.cyan('  npx prisma migrate dev'));
      console.log(chalk.cyan('  npm run start:dev'));
    } else if (backend === 'FastAPI') {
      console.log(chalk.cyan('  pip install -r requirements.txt'));
      console.log(chalk.cyan('  cp .env.example .env'));
      console.log(chalk.cyan('  docker compose up -d'));
      console.log(chalk.cyan('  alembic upgrade head'));
      console.log(chalk.cyan(`  uvicorn app.main:app --reload --port ${backendPort}`));
    }
    console.log();
    console.log(chalk.bold('  → Terminal 2 (frontend):'));
    console.log(chalk.cyan('  cd web'));
    console.log(chalk.cyan('  npm install'));
    console.log(chalk.cyan('  cp .env.local.example .env.local'));
    console.log(chalk.dim('  # .env.local ya tiene NEXT_PUBLIC_API_URL configurado'));
    console.log(chalk.cyan('  npm run dev'));
  }

  console.log();

  // ── URLs disponibles ──────────────────────────────────────────────────────
  console.log(chalk.bold('  URLs disponibles:'));
  console.log();

  if (backendPort) {
    console.log(chalk.dim('  Backend API:    ') + chalk.underline.blue(`http://localhost:${backendPort}`));
    if (backend === 'NestJS') {
      console.log(chalk.dim('  Swagger:        ') + chalk.underline.blue(`http://localhost:${backendPort}/api`));
    } else if (backend === 'FastAPI') {
      console.log(chalk.dim('  Docs (Swagger): ') + chalk.underline.blue(`http://localhost:${backendPort}/docs`));
      console.log(chalk.dim('  Docs (ReDoc):   ') + chalk.underline.blue(`http://localhost:${backendPort}/redoc`));
    }
    console.log(chalk.dim('  pgAdmin:        ') + chalk.underline.blue('http://localhost:5050'));
  }

  if (frontendPort) {
    console.log(chalk.dim('  Frontend:       ') + chalk.underline.blue(`http://localhost:${frontendPort}`));
  }

  console.log();
  console.log(chalk.bold.green('  ¡Feliz desarrollo! 🚀'));
  console.log();
}
