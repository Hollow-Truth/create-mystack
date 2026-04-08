// ─────────────────────────────────────────────────────────────────────────────
// generator.ts — Orquesta la generación del proyecto según las respuestas del CLI
// ─────────────────────────────────────────────────────────────────────────────
import path from 'path';
import fs from 'fs-extra';
import ora from 'ora';
import { type CliAnswers } from './questions.js';
import { generateNestJS } from './stacks/nestjs.js';
import { generateFastAPI } from './stacks/fastapi.js';
import { generateNextjsFull } from './stacks/nextjs-full.js';
import { generateNextjsClient } from './stacks/nextjs-client.js';
import { logger } from './utils/logger.js';
import { type TemplateVars } from './utils/replace-vars.js';
import { installDeps, gitInit, type PackageManager } from './utils/install.js';

export async function generate(answers: CliAnswers): Promise<void> {
  const {
    projectName,
    projectType,
    backendFramework,
    dbName,
    backendPort,
    frontendPort,
    packageManager,
    autoInstall,
  } = answers;

  // ── Validar que el directorio destino no exista ───────────────────────────
  const destRoot = path.resolve(process.cwd(), projectName);

  if (await fs.pathExists(destRoot)) {
    logger.error(`El directorio "${projectName}" ya existe. Elige otro nombre o elimínalo primero.`);
    process.exit(1);
  }

  const spinner = ora(`Creando directorio "${projectName}"...`).start();
  await fs.ensureDir(destRoot);
  spinner.succeed(`Directorio "${projectName}" creado.`);

  // ── Variables comunes de template ─────────────────────────────────────────
  const vars: TemplateVars = {
    PROJECT_NAME: projectName,
    DB_NAME: dbName,
    BACKEND_PORT: backendPort || '3000',
    FRONTEND_PORT: frontendPort || '3000',
    DB_PASSWORD: 'supersecret',
  };

  // ── Generar archivos según el tipo de proyecto ────────────────────────────
  if (projectType === 'monorepo') {
    await generateMonorepo(destRoot, vars, backendFramework!, packageManager, autoInstall);
    return;
  }

  if (projectType === 'fullstack-separate') {
    await generateFullstackSeparate(destRoot, vars, backendFramework!, packageManager, autoInstall);
    return;
  }

  if (projectType === 'backend') {
    if (backendFramework === 'NestJS') {
      await generateNestJS(destRoot, vars);
    } else {
      await generateFastAPI(destRoot, vars);
    }
    await writeBackendReadme(destRoot, vars, backendFramework!);
    if (autoInstall && backendFramework === 'NestJS') {
      installDeps(destRoot, packageManager);
    }
    gitInit(destRoot);
    return;
  }

  if (projectType === 'fullstack') {
    await generateNextjsFull(destRoot, vars);
    await writeFrontendReadme(destRoot, vars, 'fullstack');
    if (autoInstall) installDeps(destRoot, packageManager);
    gitInit(destRoot);
    return;
  }

  if (projectType === 'client') {
    await generateNextjsClient(destRoot, vars);
    await writeFrontendReadme(destRoot, vars, 'client');
    if (autoInstall) installDeps(destRoot, packageManager);
    gitInit(destRoot);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Fullstack separado: backend (api/) + frontend (web/) como proyectos independientes
// ─────────────────────────────────────────────────────────────────────────────

async function generateFullstackSeparate(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
  pm: PackageManager,
  autoInstall: boolean,
): Promise<void> {
  const apiDir = path.join(destRoot, 'api');
  const webDir = path.join(destRoot, 'web');

  // Generar backend en api/
  if (backend === 'NestJS') {
    await generateNestJS(apiDir, vars);
  } else {
    await generateFastAPI(apiDir, vars);
  }

  // Generar frontend en web/ (nextjs-client ya tiene auth conectado al backend)
  await generateNextjsClient(webDir, vars);

  // README raíz con instrucciones para ambos proyectos
  await writeSeparatedReadme(destRoot, vars, backend);

  // Instalar dependencias de forma independiente
  if (autoInstall) {
    if (backend === 'NestJS') {
      installDeps(apiDir, pm);
    } else {
      logger.info('Para instalar dependencias Python: cd api && pip install -r requirements.txt');
    }
    installDeps(webDir, pm);
  }

  gitInit(destRoot);
}

async function writeSeparatedReadme(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
): Promise<void> {
  const isNest   = backend === 'NestJS';
  const install  = isNest ? 'npm install' : 'pip install -r requirements.txt';
  const migrate  = isNest ? 'npx prisma migrate dev' : 'alembic upgrade head';
  const start    = isNest
    ? 'npm run start:dev'
    : `uvicorn app.main:app --reload --port ${vars.BACKEND_PORT}`;
  const docsUrl  = isNest
    ? `http://localhost:${vars.BACKEND_PORT}/api`
    : `http://localhost:${vars.BACKEND_PORT}/docs`;

  const content = `# ${vars.PROJECT_NAME}

Fullstack generado con **create-mystack** · ${backend} + Next.js (proyectos independientes).

## Estructura

\`\`\`
${vars.PROJECT_NAME}/
├── api/   # ${backend} + PostgreSQL
└── web/   # Next.js (conectado al backend vía NEXT_PUBLIC_API_URL)
\`\`\`

## Inicio rápido

Abre **dos terminales** desde la carpeta \`${vars.PROJECT_NAME}/\`.

### Terminal 1 — Backend (api/)

\`\`\`bash
cd api
${install}
cp .env.example .env
docker compose up -d
${migrate}
${start}
\`\`\`

### Terminal 2 — Frontend (web/)

\`\`\`bash
cd web
npm install
cp .env.local.example .env.local
# .env.local ya tiene NEXT_PUBLIC_API_URL=http://localhost:${vars.BACKEND_PORT}
npm run dev
\`\`\`

## URLs

| Servicio   | URL                                 |
|------------|-------------------------------------|
| Backend    | http://localhost:${vars.BACKEND_PORT}   |
| Docs API   | ${docsUrl}   |
| Frontend   | http://localhost:${vars.FRONTEND_PORT}  |
| pgAdmin    | http://localhost:5050               |

## Notas

- El frontend usa \`NEXT_PUBLIC_API_URL\` para comunicarse con el backend.
- Los tokens JWT se gestionan automáticamente en \`web/lib/api.ts\` (incluye refresh).
- Rutas protegidas configuradas en \`web/middleware.ts\`.
- Registro de usuarios: \`POST /auth/register\` | Login: \`POST /auth/login\`.
`;
  await fs.writeFile(path.join(destRoot, 'README.md'), content);
}

// ─────────────────────────────────────────────────────────────────────────────
// Monorepo: Turborepo + backend + Next.js cliente
// ─────────────────────────────────────────────────────────────────────────────

async function generateMonorepo(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
  pm: PackageManager,
  autoInstall: boolean,
): Promise<void> {
  const apiDir = path.join(destRoot, 'apps', 'api');
  const webDir = path.join(destRoot, 'apps', 'web');

  // Generar backend en apps/api
  if (backend === 'NestJS') {
    await generateNestJS(apiDir, vars);
  } else {
    await generateFastAPI(apiDir, vars);
  }

  // Generar frontend en apps/web
  await generateNextjsClient(webDir, vars);

  // Archivos raíz del monorepo
  await writeMonorepoCompose(destRoot, vars, backend);
  await writeTurboJson(destRoot);
  await writeMonorepoRootPackageJson(destRoot, vars, backend);

  // Shared types (solo NestJS, ambos son TypeScript)
  if (backend === 'NestJS') {
    await writeSharedTypes(destRoot, vars);
  }

  await writeMonorepoReadme(destRoot, vars, backend);

  // Auto-install desde la raíz (Turborepo instala todo con un solo comando)
  if (autoInstall) {
    installDeps(destRoot, pm);
    // FastAPI: instalar dependencias Python por separado
    if (backend === 'FastAPI') {
      logger.info('Para instalar dependencias Python: cd apps/api && pip install -r requirements.txt');
    }
  }

  gitInit(destRoot);
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers para monorepo
// ─────────────────────────────────────────────────────────────────────────────

async function writeMonorepoCompose(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
): Promise<void> {
  const backendService = backend === 'NestJS'
    ? `  api:
    build: ./apps/api
    ports:
      - "${vars.BACKEND_PORT}:${vars.BACKEND_PORT}"
    environment:
      DATABASE_URL: postgresql://postgres:${vars.DB_PASSWORD}@db:5432/${vars.DB_NAME}
    depends_on:
      db:
        condition: service_healthy`
    : `  api:
    build: ./apps/api
    ports:
      - "${vars.BACKEND_PORT}:${vars.BACKEND_PORT}"
    environment:
      DATABASE_URL: postgresql://postgres:${vars.DB_PASSWORD}@db:5432/${vars.DB_NAME}
    depends_on:
      db:
        condition: service_healthy
    command: uvicorn app.main:app --host 0.0.0.0 --port ${vars.BACKEND_PORT} --reload`;

  const content = `# docker-compose.yml — Monorepo ${vars.PROJECT_NAME}

services:
${backendService}

  web:
    build: ./apps/web
    ports:
      - "${vars.FRONTEND_PORT}:${vars.FRONTEND_PORT}"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:${vars.BACKEND_PORT}

  db:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${vars.DB_PASSWORD}
      POSTGRES_DB: ${vars.DB_NAME}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  pgadmin:
    image: dpage/pgadmin4
    restart: always
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@admin.com
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"
    depends_on:
      - db

volumes:
  pgdata:
`;
  await fs.writeFile(path.join(destRoot, 'docker-compose.yml'), content);
}

async function writeTurboJson(destRoot: string): Promise<void> {
  const content = {
    $schema: 'https://turbo.build/schema.json',
    tasks: {
      build: {
        dependsOn: ['^build'],
        outputs: ['.next/**', '!.next/cache/**', 'dist/**'],
      },
      dev: {
        cache: false,
        persistent: true,
      },
      lint: {},
      'type-check': {
        dependsOn: ['^build'],
      },
    },
  };
  await fs.writeFile(
    path.join(destRoot, 'turbo.json'),
    JSON.stringify(content, null, 2) + '\n',
  );
}

async function writeMonorepoRootPackageJson(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
): Promise<void> {
  const workspaces = backend === 'NestJS'
    ? ['apps/*', 'packages/*']
    : ['apps/web', 'packages/*']; // FastAPI no es workspace de npm

  const content = {
    name: vars.PROJECT_NAME,
    private: true,
    packageManager: 'npm@10.0.0',
    workspaces,
    scripts: {
      dev:    'turbo run dev',
      build:  'turbo run build',
      lint:   'turbo run lint',
      'type-check': 'turbo run type-check',
    },
    devDependencies: {
      turbo: '^2.0.0',
    },
  };
  await fs.writeFile(
    path.join(destRoot, 'package.json'),
    JSON.stringify(content, null, 2) + '\n',
  );
}

async function writeSharedTypes(destRoot: string, vars: TemplateVars): Promise<void> {
  const pkgDir = path.join(destRoot, 'packages', 'types');
  await fs.ensureDir(pkgDir);

  // package.json del paquete shared
  await fs.writeFile(path.join(pkgDir, 'package.json'), JSON.stringify({
    name: `@${vars.PROJECT_NAME}/types`,
    version: '0.0.1',
    private: true,
    main: './src/index.ts',
    types: './src/index.ts',
  }, null, 2) + '\n');

  // Tipos compartidos de ejemplo
  await fs.ensureDir(path.join(pkgDir, 'src'));
  await fs.writeFile(path.join(pkgDir, 'src', 'index.ts'),
`// packages/types/src/index.ts
// Tipos compartidos entre apps/api y apps/web

export interface User {
  id:        string
  email:     string
  name?:     string | null
  role:      'USER' | 'ADMIN'
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T> {
  data:    T
  message: string
}

export interface PaginatedResponse<T> {
  data:  T[]
  total: number
  page:  number
  limit: number
}

export interface AuthTokens {
  accessToken:  string
  refreshToken: string
}
`);
}

async function writeMonorepoReadme(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
): Promise<void> {
  const isNest = backend === 'NestJS';
  const installNote = isNest
    ? '# instala todas las workspaces (api + web + packages)'
    : '# instala workspaces JS (web + packages)\n# para Python: cd apps/api && pip install -r requirements.txt';
  const migrateNote = isNest
    ? 'cd apps/api && npx prisma migrate dev'
    : 'cd apps/api && alembic upgrade head';
  const docsUrl = isNest
    ? `http://localhost:${vars.BACKEND_PORT}/api`
    : `http://localhost:${vars.BACKEND_PORT}/docs`;
  const sharedTypes = isNest ? '\n│   └── types/      # tipos compartidos (TS)' : '';

  const content = `# ${vars.PROJECT_NAME}

Monorepo generado con **create-mystack** — Turborepo + ${backend} + Next.js.

## Estructura

\`\`\`
${vars.PROJECT_NAME}/
├── apps/
│   ├── api/       # ${backend}
│   └── web/       # Next.js
├── packages/${sharedTypes}
├── turbo.json
├── package.json   # workspaces
└── docker-compose.yml
\`\`\`

## Inicio rápido

\`\`\`bash
# 1. Instala dependencias
npm install
${installNote}

# 2. Copia y configura variables de entorno
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.local.example apps/web/.env.local

# 3. Levanta la base de datos
docker compose up -d db pgadmin

# 4. Ejecuta migraciones
${migrateNote}

# 5. Arranca todo en desarrollo (un solo comando gracias a Turborepo)
npm run dev
\`\`\`

## URLs

| Servicio | URL |
|---|---|
| API | http://localhost:${vars.BACKEND_PORT} |
| Docs API | ${docsUrl} |
| Web | http://localhost:${vars.FRONTEND_PORT} |
| pgAdmin | http://localhost:5050 |
`;
  await fs.writeFile(path.join(destRoot, 'README.md'), content);
}

async function writeBackendReadme(
  destRoot: string,
  vars: TemplateVars,
  backend: string,
): Promise<void> {
  const isNest = backend === 'NestJS';
  const install = isNest
    ? 'npm install'
    : 'pip install -r requirements.txt';
  const start = isNest
    ? 'npm run start:dev'
    : `uvicorn app.main:app --reload --port ${vars.BACKEND_PORT}`;
  const migrate = isNest
    ? 'npx prisma migrate dev'
    : 'alembic upgrade head';
  const docsUrl = isNest
    ? `http://localhost:${vars.BACKEND_PORT}/api`
    : `http://localhost:${vars.BACKEND_PORT}/docs`;

  const content = `# ${vars.PROJECT_NAME}

Backend generado con **create-mystack** · ${backend}.

## Inicio rápido

\`\`\`bash
# 1. Instala dependencias
${install}

# 2. Configura variables de entorno
cp .env.example .env
# Edita .env con tus valores

# 3. Levanta la base de datos
docker compose up -d

# 4. Ejecuta migraciones
${migrate}

# 5. Arranca el servidor
${start}
\`\`\`

## URLs

| Servicio | URL |
|---|---|
| Backend API | http://localhost:${vars.BACKEND_PORT} |
| Docs API | ${docsUrl} |
| pgAdmin | http://localhost:5050 |
`;
  await fs.writeFile(path.join(destRoot, 'README.md'), content);
}

async function writeFrontendReadme(
  destRoot: string,
  vars: TemplateVars,
  frontendMode: string,
): Promise<void> {
  const isFullstack = frontendMode === 'fullstack';
  const envNote = isFullstack
    ? `cp .env.local.example .env.local
# Edita .env.local y configura AUTH_SECRET (requerido por NextAuth v5)`
    : `cp .env.local.example .env.local
# Edita .env.local y configura NEXT_PUBLIC_API_URL con la URL de tu backend`;

  const content = `# ${vars.PROJECT_NAME}

Frontend generado con **create-mystack** · Next.js ${isFullstack ? 'fullstack' : '+ backend externo'}.

## Inicio rápido

\`\`\`bash
# 1. Instala dependencias
npm install

# 2. Configura variables de entorno
${envNote}

# 3. Arranca el servidor de desarrollo
npm run dev
\`\`\`

## URLs

| Servicio | URL |
|---|---|
| Frontend | http://localhost:${vars.FRONTEND_PORT} |
`;
  await fs.writeFile(path.join(destRoot, 'README.md'), content);
}
