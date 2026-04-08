// ─────────────────────────────────────────────────────────────────────────────
// nestjs.ts — Copia el template de NestJS y reemplaza las variables del proyecto
// ─────────────────────────────────────────────────────────────────────────────
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import ora from 'ora';
import { replaceVarsInDir, type TemplateVars } from '../utils/replace-vars.js';
import { logger } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// El CLI se compila a dist/stacks/nestjs.js, los templates están en ../../templates
const TEMPLATE_DIR = path.resolve(__dirname, '../../templates/nestjs');

export async function generateNestJS(
  destDir: string,
  vars: TemplateVars,
): Promise<void> {
  const spinner = ora('Copiando template NestJS...').start();

  try {
    // 1. Copiar el template completo al destino
    await fs.copy(TEMPLATE_DIR, destDir, { overwrite: false });
    spinner.text = 'Personalizando variables del proyecto...';

    // 2. Reemplazar {{VARIABLE}} en todos los archivos de texto
    await replaceVarsInDir(destDir, vars);

    // 3. Renombrar .gitignore.template → .gitignore (npm ignora .gitignore en publish)
    const gitignoreSrc = path.join(destDir, '.gitignore.template');
    const gitignoreDst = path.join(destDir, '.gitignore');
    if (await fs.pathExists(gitignoreSrc)) {
      await fs.rename(gitignoreSrc, gitignoreDst);
    }

    spinner.succeed('Template NestJS copiado y configurado.');
    logger.info(`Prisma schema en: ${path.join(destDir, 'prisma/schema.prisma')}`);
    logger.info(`Variables de entorno en: ${path.join(destDir, '.env.example')}`);
  } catch (err) {
    spinner.fail('Error al copiar el template NestJS.');
    throw err;
  }
}
