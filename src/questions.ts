// ─────────────────────────────────────────────────────────────────────────────
// questions.ts — Preguntas interactivas del CLI usando Inquirer.js v9+
// ─────────────────────────────────────────────────────────────────────────────
import inquirer from 'inquirer';
import { isPortAvailable, findAvailablePort } from './utils/ports.js';
import { logger } from './utils/logger.js';

export interface CliAnswers {
  projectName: string;
  /** backend            → solo backend (NestJS o FastAPI)
   *  fullstack          → Next.js fullstack (Prisma + Auth integrado, sin backend separado)
   *  client             → Next.js que consume una API externa ya existente
   *  fullstack-separate → backend + frontend generados por separado, pre-conectados
   *  monorepo           → Next.js + backend juntos en el mismo repo (Turborepo)
   */
  projectType: 'backend' | 'fullstack' | 'client' | 'fullstack-separate' | 'monorepo';
  backendFramework?: 'NestJS' | 'FastAPI';
  dbName: string;
  backendPort?: string;
  frontendPort?: string;
  packageManager: 'npm' | 'pnpm' | 'yarn' | 'bun';
  autoInstall: boolean;
}

/** Pide un puerto al usuario, valida que esté libre y sugiere uno si no lo está */
async function askPort(
  message: string,
  preferred: number,
): Promise<string> {
  const suggested = await findAvailablePort(preferred);

  if (suggested !== preferred) {
    logger.warn(`Puerto ${preferred} ocupado → usando ${suggested} como sugerencia`);
  }

  const { port } = await inquirer.prompt<{ port: string }>([
    {
      type: 'input',
      name: 'port',
      message,
      default: String(suggested),
      validate: async (value: string) => {
        const num = parseInt(value, 10);
        if (isNaN(num) || num < 1 || num > 65535) {
          return 'Ingresa un puerto válido (1-65535).';
        }
        const free = await isPortAvailable(num);
        if (!free) {
          const alt = await findAvailablePort(num + 1);
          return `Puerto ${num} ya está en uso. Prueba con ${alt}.`;
        }
        return true;
      },
    },
  ]);

  return port;
}

export async function askQuestions(): Promise<CliAnswers> {
  // ── 1. Nombre del proyecto ────────────────────────────────────────────────
  const { projectName } = await inquirer.prompt<{ projectName: string }>([
    {
      type: 'input',
      name: 'projectName',
      message: '¿Cuál es el nombre del proyecto?',
      default: 'mi-proyecto',
      validate: (value: string) => {
        if (!value.trim()) return 'El nombre no puede estar vacío.';
        if (/\s/.test(value)) return 'Sin espacios. Usa kebab-case (ej: mi-proyecto).';
        if (!/^[a-z0-9-]+$/.test(value)) return 'Solo letras minúsculas, números y guiones.';
        return true;
      },
    },
  ]);

  // ── 2. Tipo de proyecto ───────────────────────────────────────────────────
  const { projectType } = await inquirer.prompt<{ projectType: CliAnswers['projectType'] }>([
    {
      type: 'list',
      name: 'projectType',
      message: '¿Qué tipo de proyecto quieres crear?',
      choices: [
        {
          name: 'Solo backend          — NestJS o FastAPI + PostgreSQL',
          value: 'backend',
        },
        {
          name: 'Next.js fullstack     — API routes + Prisma + Auth (sin backend separado)',
          value: 'fullstack',
        },
        {
          name: 'Next.js + API externa — frontend que consume una API ya existente',
          value: 'client',
        },
        {
          name: 'Fullstack separado    — backend + frontend como proyectos independientes',
          value: 'fullstack-separate',
        },
        {
          name: 'Monorepo              — Next.js + backend juntos con Turborepo',
          value: 'monorepo',
        },
      ],
    },
  ]);

  // ── 3. Framework de backend (solo si hay backend) ─────────────────────────
  let backendFramework: CliAnswers['backendFramework'];

  if (projectType === 'backend' || projectType === 'monorepo' || projectType === 'fullstack-separate') {
    const res = await inquirer.prompt<{ backendFramework: CliAnswers['backendFramework'] }>([
      {
        type: 'list',
        name: 'backendFramework',
        message: '¿Qué framework de backend?',
        choices: [
          { name: 'NestJS  (Node.js + TypeScript)', value: 'NestJS'  },
          { name: 'FastAPI (Python)',                value: 'FastAPI' },
        ],
      },
    ]);
    backendFramework = res.backendFramework;
  }

  // ── 4. Nombre de la base de datos ─────────────────────────────────────────
  const { dbName } = await inquirer.prompt<{ dbName: string }>([
    {
      type: 'input',
      name: 'dbName',
      message: '¿Cuál es el nombre de la base de datos?',
      default: `${projectName}_db`,
      validate: (value: string) => value.trim() ? true : 'El nombre de la BD no puede estar vacío.',
    },
  ]);

  // ── 5. Puerto del backend ─────────────────────────────────────────────────
  let backendPort: string | undefined;

  if (projectType === 'backend' || projectType === 'monorepo' || projectType === 'fullstack-separate') {
    const defaultPort = backendFramework === 'FastAPI' ? 8000 : 3000;
    backendPort = await askPort('¿En qué puerto correrá el backend?', defaultPort);
  }

  // ── 6. Puerto del frontend ────────────────────────────────────────────────
  let frontendPort: string | undefined;

  if (projectType === 'fullstack' || projectType === 'client' || projectType === 'monorepo' || projectType === 'fullstack-separate') {
    const defaultFrontend = (projectType === 'monorepo' || projectType === 'fullstack-separate') ? 3001 : 3000;
    frontendPort = await askPort('¿En qué puerto correrá el frontend?', defaultFrontend);
  }

  // ── 7. Package manager ────────────────────────────────────────────────────
  const hasFrontend = projectType !== 'backend';
  const hasNodeBackend = (projectType === 'backend' || projectType === 'monorepo' || projectType === 'fullstack-separate')
    ? backendFramework === 'NestJS'
    : true;

  // Solo preguntamos si hay algo que instalar con un package manager de JS
  const needsPm = hasFrontend || hasNodeBackend;

  let packageManager: CliAnswers['packageManager'] = 'npm';

  if (needsPm) {
    const res = await inquirer.prompt<{ packageManager: CliAnswers['packageManager'] }>([
      {
        type: 'list',
        name: 'packageManager',
        message: '¿Qué package manager usas?',
        choices: [
          { name: 'npm   (incluido con Node.js)', value: 'npm'  },
          { name: 'pnpm  (rápido, eficiente)',    value: 'pnpm' },
          { name: 'yarn  (clásico)',               value: 'yarn' },
          { name: 'bun   (muy rápido)',            value: 'bun'  },
        ],
      },
    ]);
    packageManager = res.packageManager;
  }

  // ── 8. Auto-install ───────────────────────────────────────────────────────
  const { autoInstall } = await inquirer.prompt<{ autoInstall: boolean }>([
    {
      type: 'confirm',
      name: 'autoInstall',
      message: '¿Instalar dependencias automáticamente al terminar?',
      default: true,
    },
  ]);

  return {
    projectName,
    projectType,
    backendFramework,
    dbName,
    backendPort,
    frontendPort,
    packageManager,
    autoInstall,
  };
}
